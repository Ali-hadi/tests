/**
 * Provider-neutral request handler for an explicitly enabled server endpoint.
 * All adapters must be constructed server-side. No browser-supplied identity,
 * storage key, price, or settlement state is accepted.
 */
export const GRANT_SECONDS = 60;
export const LIMIT = 10;
const ID = /^[A-Za-z0-9_-]{1,128}$/;
const noStore = {'Cache-Control':'no-store, private','Pragma':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
function response(status, body) {
 return new Response(JSON.stringify(body), {status,headers:{...noStore,'Content-Type':'application/json; charset=utf-8'}});
}
function allowedURL(value, allowedOrigins) {
 if(typeof value!=='string') return false;
 try {const u=new URL(value); return u.protocol==='https:' && !u.username && !u.password && allowedOrigins.has(u.origin);} catch {return false;}
}
async function bodyJSON(request) {
 // Avoid request.json() alone, which buffers an unbounded hostile request body.
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new Error('Content type');
 const declared=request.headers.get('content-length');
 if(declared!==null && (!/^\d+$/.test(declared)||Number(declared)>4096)) throw new Error('Length');
 const reader=request.body?.getReader();
 if(!reader)throw new Error('Empty');
 let n=0;const parts=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>4096){await reader.cancel();throw new Error('Length');}parts.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(n);let off=0;for(const p of parts){bytes.set(p,off);off+=p.byteLength;}
 const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 if(!data || typeof data!=='object'||Array.isArray(data))throw new Error('Body');
 return data;
}

/** verifyUser must validate auth issuer, audience, signature, exp, and verified account identity. It can return null for an invalid session or throw on upstream failure.
 * quota.reserve must commit atomically and return {allowed,conflict,used,expiresAtMs} with an absolute UTC deadline from the original DB reservation, not NOW on idempotent retries.
 * sign must produce a private HTTPS signed GET URL with expiry bounded by the absolute deadline.
 * lookupClip must be a server-owned allowlist, not public metadata supplied by the request.
 * Optionally integrate application-wide byte budgets and per-account/IP anti-abuse at the gateway.
 */
export function createVideoDownloadHandler({enabled=false,verifyUser,lookupClip,quota,sign,siteOrigins=[],storageOrigins=[],clock=()=>Date.now()}) {
 const origins=new Set(siteOrigins), stores=new Set(storageOrigins);
 return async function handle(request) {
  if(!enabled||!verifyUser||!lookupClip||!quota||!sign||stores.size===0)return response(503,{error:'Downloads are not configured'});
  if(request.method!=='POST')return response(405,{error:'POST required'});
  const origin=request.headers.get('origin');if(origin&&!origins.has(origin))return response(403,{error:'Origin not allowed'});
  const authorization=request.headers.get('authorization');
  if(!authorization||authorization.length>16384)return response(401,{error:'Sign in to download'});
  const match=/^Bearer ([A-Za-z0-9._~-]+)$/i.exec(authorization);
  if(!match)return response(401,{error:'Sign in to download'});
  let session;
  try{session=await verifyUser(match[1]);}catch{return response(503,{error:'Authentication temporarily unavailable'});}
  if(!session || session.verified!==true || typeof session.userId!=='string' || !ID.test(session.userId))return response(401,{error:'Sign in to download'});
  let input;
  try{input=await bodyJSON(request);}catch{return response(400,{error:'Invalid JSON request'});}
  if(Object.keys(input).length!==2||!Object.hasOwn(input,'clipId')||!Object.hasOwn(input,'requestId')||typeof input.clipId!=='string'||!ID.test(input.clipId)||typeof input.requestId!=='string'||!ID.test(input.requestId)){
    return response(400,{error:'Invalid clip or request'});
  }
  let key;
  try{key=await lookupClip(input.clipId);}catch{return response(503,{error:'Catalog unavailable'});}
  if(typeof key!=='string'||!key||!key.startsWith('originals/')||key.includes('..')||key.includes('\\'))return response(404,{error:'Unknown video'});
  let reservation;
  try{reservation=await quota.reserve({userId:session.userId,requestId:input.requestId,clipId:input.clipId,limit:LIMIT});}catch{return response(503,{error:'Quota temporarily unavailable'});}
  if(!reservation||typeof reservation.allowed!=='boolean'||!Number.isInteger(reservation.used)||reservation.used<0||reservation.used>LIMIT)return response(503,{error:'Invalid quota response'});
  if(reservation.conflict===true)return response(409,{error:'Request already used for another clip'});
  if(!reservation.allowed)return response(429,{error:'Daily download limit reached',remaining:0,resetZone:'Asia/Karachi'});
  const now=clock(), expires=reservation.expiresAtMs;
  if(!Number.isFinite(now)||!Number.isFinite(expires)||expires>now+GRANT_SECONDS*1000+1000)return response(503,{error:'Invalid grant expiry'});
  // Reserve a little room for clock/network overhead; providers must additionally cap
  // the signing operation to expiresAtMs, so a replay cannot refresh an expired grant.
  const ttlSeconds=Math.min(GRANT_SECONDS,Math.floor((expires-now)/1000));
  if(ttlSeconds<1)return response(410,{error:'Download grant has expired; request a new one'});
  try{
    const signed=await sign(key,{ttlSeconds,expiresAtMs:expires,attachment:true});
    if(!signed||!allowedURL(signed.url,stores)||!Number.isFinite(signed.expiresAtMs)||signed.expiresAtMs>expires||signed.expiresAtMs<=clock())throw new Error('Signer failed expiry or origin validation');
    return response(200,{url:signed.url,remaining:LIMIT-reservation.used,expiresAtMs:signed.expiresAtMs});
  }catch{return response(503,{error:'Download temporarily unavailable; retry the same request before the grant expires'});}
 };
}
