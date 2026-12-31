import test from 'node:test';
import assert from 'node:assert/strict';
import {createSupabaseDownloadHandler,providerConfig} from './supabase-provider.mjs';
const PROJECT='https://abcdefghijklmnopqrst.supabase.co', BUCKET='original-private', SITE='https://aitouchsolutions.com';
const USER_A='12345678-1234-1234-1234-123456789abc', USER_B='abcdefab-abcd-abcd-abcd-abcdefabcdef';
const fakeJWT=claims=>['eyJhbGciOiJIUzI1NiJ9',Buffer.from(JSON.stringify(claims)).toString('base64url'),'fakeSignature'].join('.');
const tokenA=fakeJWT({sub:USER_A,role:'authenticated'}), tokenB=fakeJWT({sub:USER_B,role:'authenticated'});
const env={AITOUCH_DOWNLOADS_ENABLED:'true',AITOUCH_SUPABASE_URL:PROJECT,AITOUCH_ORIGINALS_BUCKET:BUCKET,AITOUCH_SITE_ORIGINS:SITE,
 AITOUCH_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fakeTestingOnly000',AITOUCH_SUPABASE_SECRET_KEY:'sb_secret_fakeTestingOnly000'};
const request=(input={clipId:'c1',requestId:'r1'},token=tokenA,origin=SITE)=>new Request(SITE+'/api/download-original',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',Origin:origin},body:JSON.stringify(input)});
const json=(data,status=200)=>Response.json(data,{status});
function fixture(overrides={}) {
 let t=Date.parse('2026-12-31T12:00:00Z'), fail='', publicBucket=false, anonymous=false, unconfirmed=false, overlongToken=false, otherPath=false, budget=false, catalogKey=null, calls=[];
 const used=new Map(), grants=new Map(), now=()=>t;
 const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));
 const config={...env,...overrides};
 const fetchImpl=async(url,opts)=>{
  const u=new URL(url);assert.equal(u.origin,PROJECT);assert.equal(opts.redirect,'error');assert.equal(opts.cache,'no-store');
  const path=u.pathname, body=opts.body?JSON.parse(opts.body):null, h=opts.headers;
  calls.push({path,body,headers:h});
  if(path==='/auth/v1/user'){
   assert.equal(h.apikey,config.AITOUCH_SUPABASE_PUBLISHABLE_KEY);
   assert.ok(!JSON.stringify(h).includes(config.AITOUCH_SUPABASE_SECRET_KEY));
   if(fail==='auth')return json({},503);
   const who=h.Authorization==='Bearer '+tokenA?USER_A:h.Authorization==='Bearer '+tokenB?USER_B:null;
   return who?json({id:who,role:'authenticated',is_anonymous:anonymous,email_confirmed_at:unconfirmed?null:'2026-01-01T00:00:00Z'}):json({},401);
  }
  assert.equal(h.apikey,config.AITOUCH_SUPABASE_SECRET_KEY);
  if(h.apikey.startsWith('sb_secret_'))assert.equal(h.Authorization,undefined);
  else assert.equal(h.Authorization,'Bearer '+config.AITOUCH_SUPABASE_SECRET_KEY);
  if(path==='/storage/v1/bucket/'+BUCKET)return json({id:BUCKET,public:publicBucket});
  if(path.endsWith('/aitouch_lookup_video_v1')){
   if(body.p_clip!=='c1'&&body.p_clip!=='c2')return json([]);
   return json([{object_key:catalogKey??'originals/'+body.p_clip+'.mp4'}]);
  }
  if(path.endsWith('/aitouch_reserve_video_v2')){
   if(fail==='quota')return json({},503);
   if(budget)return json([{allowed:false,used:0,conflict:false,expires_at_ms:null,budget_exhausted:true}]);
   assert.ok([USER_A,USER_B].includes(body.p_user));
   const countKey=body.p_user+':'+day(), reqKey=countKey+':'+body.p_request, prior=grants.get(reqKey), n=used.get(countKey)||0;
   if(prior)return json([{allowed:prior.clip===body.p_clip,used:n,conflict:prior.clip!==body.p_clip,expires_at_ms:String(prior.exp),budget_exhausted:false}]);
   if(n>=10)return json([{allowed:false,used:n,conflict:false,expires_at_ms:null,budget_exhausted:false}]);
   grants.set(reqKey,{clip:body.p_clip,exp:t+60000});used.set(countKey,n+1);
   return json([{allowed:true,used:n+1,conflict:false,expires_at_ms:String(t+60000),budget_exhausted:false}]);
  }
  if(path.startsWith('/storage/v1/object/sign/')){
   if(fail==='sign')return json({},503);
   const key=path.slice(('/storage/v1/object/sign/'+BUCKET+'/').length);
   const exp=Math.floor(t/1000)+(overlongToken?90:body.expiresIn);
   const jwt=fakeJWT({url:BUCKET+'/'+key,exp});
   return json({signedURL:'/object/sign/'+BUCKET+'/'+(otherPath?'other/file.mp4':key)+'?token='+jwt});
  }
  throw Error('No network outside fake API: '+path);
 };
 return {run:r=>createSupabaseDownloadHandler({env:config,fetchImpl,clock:now})(r),calls,
 now,advance:ms=>{t+=ms},setTime:s=>{t=Date.parse(s)},setFail:s=>{fail=s},setPublic:b=>{publicBucket=b},setAnonymous:b=>{anonymous=b},setUnconfirmed:b=>{unconfirmed=b},setLong:b=>{overlongToken=b},setPath:b=>{otherPath=b},setBudget:b=>{budget=b},setKey:s=>{catalogKey=s}};
}
test('unconfigured, malformed, or wrong-origin settings fail closed without outbound calls',async()=>{
 for(const o of [{AITOUCH_DOWNLOADS_ENABLED:'false'},{AITOUCH_SUPABASE_URL:'https://evil.example'},{AITOUCH_SUPABASE_SECRET_KEY:'sb_publishable_wrong000000000000'},{AITOUCH_SITE_ORIGINS:''}]){
  const f=fixture(o);assert.equal((await f.run(request())).status,503);assert.equal(f.calls.length,0);
 }
});
test('valid provider path: actual Auth lookup, private bucket, RPC and signed URL',async()=>{
 const f=fixture();const r=await f.run(request()), out=await r.json();
 assert.equal(r.status,200);assert.equal(out.remaining,9);assert.ok(out.url.startsWith(PROJECT+'/storage/v1/object/sign/'+BUCKET+'/originals/c1.mp4?'));
 assert.ok(out.url.includes('download=c1.mp4'));assert.ok(out.expiresAtMs<=f.now()+60000);
 assert.match(r.headers.get('Cache-Control'),/no-store/);
 assert.deepEqual(f.calls.map(c=>c.path),['/auth/v1/user','/storage/v1/bucket/'+BUCKET,'/rest/v1/rpc/aitouch_lookup_video_v1','/rest/v1/rpc/aitouch_reserve_video_v2','/storage/v1/object/sign/'+BUCKET+'/originals/c1.mp4']);
});
test('auth failure, anonymous and unconfirmed users never touch privileged APIs',async()=>{
 const f=fixture();
 assert.equal((await f.run(request(undefined,fakeJWT({sub:'forged'})))).status,401);
 f.setAnonymous(true);assert.equal((await f.run(request())).status,401);
 f.setAnonymous(false);f.setUnconfirmed(true);assert.equal((await f.run(request())).status,401);
 f.setUnconfirmed(false);f.setFail('auth');assert.equal((await f.run(request())).status,503);
 assert.ok(f.calls.every(c=>c.path==='/auth/v1/user'));
});
test('malicious user/account, private key or unlisted clip blocked; wrong origin blocked before auth',async()=>{
 const f=fixture();assert.equal((await f.run(request(undefined,tokenA,'https://bad.invalid'))).status,403);assert.equal(f.calls.length,0);
 assert.equal((await f.run(request({clipId:'c1',requestId:'r1',userId:USER_B}))).status,400);
 assert.equal((await f.run(request({clipId:'../private',requestId:'r1'}))).status,400);
 assert.equal((await f.run(request({clipId:'unknown',requestId:'r1'}))).status,404);
 assert.ok(!f.calls.some(c=>c.path.includes('reserve')));
});
test('private bucket or invalid mapping failure blocks quota and signing',async()=>{
 const f=fixture();f.setPublic(true);assert.equal((await f.run(request())).status,503);
 f.setPublic(false);f.setKey('other-secret/path.mp4');assert.equal((await f.run(request())).status,503);
 assert.ok(!f.calls.some(c=>c.path.includes('reserve')||c.path.includes('/object/sign')));
});
test('11 parallel end-to-end fake HTTP requests enforce 10, separate account works',async()=>{
 const f=fixture();const rs=await Promise.all(Array.from({length:11},(_,i)=>f.run(request({clipId:'c1',requestId:'r'+i}))));
 assert.equal(rs.filter(r=>r.status===200).length,10);assert.equal(rs.filter(r=>r.status===429).length,1);
 assert.equal((await f.run(request(undefined,tokenB))).status,200);
});
test('expired replay cannot mint new grant; conflict; midnight reset',async()=>{
 const f=fixture();const first=await(await f.run(request())).json();
 f.advance(20000);const replay=await(await f.run(request())).json();assert.equal(replay.remaining,first.remaining);assert.ok(replay.expiresAtMs<=first.expiresAtMs);
 assert.equal((await f.run(request({clipId:'c2',requestId:'r1'}))).status,409);
 f.advance(41000);assert.equal((await f.run(request())).status,410);
 f.setTime('2026-12-31T19:00:00Z');assert.equal((await(await f.run(request())).json()).remaining,9);
});
test('overlong signed URL or wrong private object is refused',async()=>{
 const f=fixture();f.setLong(true);assert.equal((await f.run(request())).status,503);
 f.setLong(false);f.setPath(true);assert.equal((await f.run(request())).status,503);
 f.setPath(false);assert.equal((await(await f.run(request())).json()).remaining,9);
});
test('database/global budget/signing failure safe and same request id retry consumes one slot',async()=>{
 const f=fixture();f.setFail('quota');assert.equal((await f.run(request())).status,503);
 f.setFail('');f.setBudget(true);assert.equal((await f.run(request())).status,503);
 assert.ok(!f.calls.some(c=>c.path.includes('/object/sign')));
 f.setBudget(false);f.setFail('sign');assert.equal((await f.run(request())).status,503);
 f.setFail('');assert.equal((await(await f.run(request())).json()).remaining,9);
});
test('legacy anon and service_role JWTs are correctly typed',async()=>{
 const config={AITOUCH_SUPABASE_PUBLISHABLE_KEY:fakeJWT({role:'anon'}),AITOUCH_SUPABASE_SECRET_KEY:fakeJWT({role:'service_role'})};
 assert.equal(providerConfig({...env,...config}).secret.legacy,true);
 const f=fixture(config);assert.equal((await f.run(request())).status,200);
 assert.ok(f.calls.slice(1).every(c=>c.headers.Authorization==='Bearer '+config.AITOUCH_SUPABASE_SECRET_KEY));
});
