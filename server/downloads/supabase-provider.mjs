/**
 * Supabase integration for a private original download endpoint. Uses only server
 * environment variables and the project's own HTTPS APIs. No external calls at import.
 */
import { createVideoDownloadHandler } from './secure-download-handler.mjs';
const SAFE_ID=/^[a-zA-Z0-9_-]{1,128}$/;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ID_KEY=/^[a-zA-Z0-9_-]{1,128}$/;
const KEY_LENGTH=2048;
function jwtPayload(value){
 try {
  if(typeof value!=='string'||value.length>16384)return null;
  const parts=value.split('.');
  if(parts.length!==3||!parts.every(x=>/^[A-Za-z0-9_-]+$/.test(x)))return null;
  return JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'));
 }catch{return null;}
}
function acceptableUrl(str){
 if(typeof str!=='string')throw Error('URL required');
 const u=new URL(str);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/'||u.port)throw Error('Invalid HTTPS origin');
 return u.origin;
}
function apiKey(v,type){
 if(typeof v!=='string'||v.length>KEY_LENGTH||v.trim()!==v||/[\s\x00-\x1f]/.test(v))throw Error('Invalid API key');
 const prefix=type==='secret'?'sb_secret_':'sb_publishable_';
 const role=type==='secret'?'service_role':'anon';
 if(v.startsWith(prefix)&&v.length>prefix.length+10&&/^[A-Za-z0-9_-]+$/.test(v))return {key:v,legacy:false};
 if(jwtPayload(v)?.role===role)return {key:v,legacy:true};
 throw Error('Incorrect API key type');
}
export function providerConfig(env){
 if(env.AITOUCH_DOWNLOADS_ENABLED!=='true')return null;
 const url=acceptableUrl(env.AITOUCH_SUPABASE_URL);
 if(!/^https:\/\/[a-z0-9]{15,30}\.supabase\.co$/.test(url))throw Error('Expected assigned Supabase project origin');
 const bucket=env.AITOUCH_ORIGINALS_BUCKET;
 if(typeof bucket!=='string'||!ID_KEY.test(bucket))throw Error('Invalid bucket');
 const siteOrigins=(env.AITOUCH_SITE_ORIGINS||'').split(',').filter(Boolean).map(x=>acceptableUrl(x.trim()));
 if(!siteOrigins.length)throw Error('Site origin required');
 return {url,bucket,siteOrigins,publishable:apiKey(env.AITOUCH_SUPABASE_PUBLISHABLE_KEY,'publishable'),secret:apiKey(env.AITOUCH_SUPABASE_SECRET_KEY,'secret')};
}
function headers(credential,token){
 return {apikey:credential.key,'Content-Type':'application/json','Accept':'application/json',
 ...(token?{Authorization:'Bearer '+token}:credential.legacy?{Authorization:'Bearer '+credential.key}:{} )};
}
function exactKey(clipId,key){return SAFE_ID.test(clipId)&&key==='originals/'+clipId+'.mp4';}
function oneRow(data){
 if(!Array.isArray(data)||data.length>1)throw Error('Invalid RPC response');
 return data[0]??null;
}
function integerMs(value){
 // PostgREST may return bigint as JSON number or string; reject unsafe conversion.
 const n=typeof value==='number'?value:typeof value==='string'&&/^\d+$/.test(value)?Number(value):NaN;
 return Number.isSafeInteger(n)?n:null;
}
function signedUrl(response,config,key,now,deadline){
 let raw=response?.signedURL;
 if(typeof raw!=='string'||raw.length>32768)throw Error('Missing signed URL');
 // Official storage API returns /object/sign/... relative to /storage/v1.
 if(raw.startsWith('/object/sign/'))raw='/storage/v1'+raw;
 const u=new URL(raw,config.url);
 if(u.origin!==config.url||u.username||u.password||u.hash||u.pathname!=='/storage/v1/object/sign/'+config.bucket+'/'+key)throw Error('Unexpected signed object');
 const params=[...u.searchParams.entries()];
 if(params.length!==1||params[0][0]!=='token')throw Error('Unexpected signed token query');
 // These claims came from our trusted HTTPS storage service. Not used for authentication,
 // only to reject an incorrectly extended token before giving it to the customer.
 const payload=jwtPayload(params[0][1]);
 const exp=payload?.exp;
 if(!Number.isSafeInteger(exp)||exp*1000>deadline||exp*1000<=now)throw Error('Signed URL expiry invalid');
 if(payload.url!==undefined&&payload.url!==config.bucket+'/'+key)throw Error('Signed URL for different object');
 u.searchParams.set('download',key.split('/').at(-1));
 return {url:u.href,expiresAtMs:exp*1000};
}
export function createSupabaseDownloadHandler({env={},fetchImpl=globalThis.fetch,clock=()=>Date.now()}={}){
 let config;try{config=providerConfig(env);}catch{return createVideoDownloadHandler({enabled:false});}
 if(!config||typeof fetchImpl!=='function')return createVideoDownloadHandler({enabled:false});
 const call=async(path,{method='GET',credential=config.secret,token,body}={})=>{
  if(!path.startsWith('/')||path.startsWith('//'))throw Error('Invalid upstream path');
  return fetchImpl(config.url+path,{method,headers:headers(credential,token),...(body!==undefined?{body:JSON.stringify(body)}:{}),redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4000)});
 };
 const data=async(path,opts)=>{const r=await call(path,opts);if(!r.ok)throw Error('Supabase request failed');return r.json();};
 const rpc=(name,body)=>data('/rest/v1/rpc/'+name,{method:'POST',body});
 return createVideoDownloadHandler({
  enabled:true,siteOrigins:config.siteOrigins,storageOrigins:[config.url],clock,
  async verifyUser(token){
   // Supabase Auth getUser validates the live JWT on its own Auth server; do not decode a
   // caller's JWT for authorization. Require a non-anonymous, confirmed user account.
   if(!jwtPayload(token))return null;
   const r=await call('/auth/v1/user',{credential:config.publishable,token});
   if([400,401,403].includes(r.status))return null;
   if(!r.ok)throw Error('Auth unavailable');
   const user=await r.json();
   if(!user||!UUID.test(user.id||'')||user.role!=='authenticated'||user.is_anonymous!==false||
       !(user.email_confirmed_at||user.phone_confirmed_at))return null;
   return {verified:true,userId:user.id};
  },
  async lookupClip(clipId){
   // Refuse to issue any signed grants when the bucket is unexpectedly public or absent.
   const b=await data('/storage/v1/bucket/'+config.bucket);
   if(!b||b.id!==config.bucket||b.public!==false)throw Error('Originals bucket not private');
   const row=oneRow(await rpc('aitouch_lookup_video_v1',{p_clip:clipId}));
   if(!row)return null;
   if(!exactKey(clipId,row.object_key))throw Error('Invalid clip object key');
   return row.object_key;
  },
  quota:{async reserve({userId,requestId,clipId,limit}){
   if(limit!==10||!UUID.test(userId)||!SAFE_ID.test(clipId)||!SAFE_ID.test(requestId))throw Error('Invalid reservation parameters');
   const row=oneRow(await rpc('aitouch_reserve_video_v2',{p_user:userId,p_request:requestId,p_clip:clipId}));
   if(!row||typeof row.allowed!=='boolean'||typeof row.conflict!=='boolean'||typeof row.budget_exhausted!=='boolean'||!Number.isInteger(row.used))throw Error('Invalid grant row');
   if(row.budget_exhausted)throw Error('Global download budget exhausted');
   const expiry=integerMs(row.expires_at_ms);
   if(row.allowed&&expiry===null)throw Error('Missing grant expiry');
   return {allowed:row.allowed,used:row.used,conflict:row.conflict,expiresAtMs:expiry};
  }},
  async sign(key,{ttlSeconds,expiresAtMs,attachment}){
   if(!/^originals\/[A-Za-z0-9_-]{1,128}\.mp4$/.test(key)||attachment!==true)throw Error('Not a private original');
   // Account for transit plus provider clock skew. Interpreting the signed JWT's actual
   // trusted exp after response is the definitive ceiling, not the requested duration.
   const expiresIn=Math.min(ttlSeconds,Math.floor((expiresAtMs-clock())/1000))-2;
   if(expiresIn<1||expiresIn>60)throw Error('Insufficient grant lifetime');
   const row=await data('/storage/v1/object/sign/'+config.bucket+'/'+key,{method:'POST',body:{expiresIn}});
   return signedUrl(row,config,key,clock(),expiresAtMs);
  }
 });
}
