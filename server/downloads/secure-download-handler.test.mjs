import test from 'node:test';
import assert from 'node:assert/strict';
import {createVideoDownloadHandler} from './secure-download-handler.mjs';
const DAY='Asia/Karachi';
function fixture() {
 let t=Date.parse('2026-12-31T18:59:59Z'), failSign=false, failQuota=false, signCalls=0;
 const grants=new Map(), counts=new Map();
 const now=()=>t;
 const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:DAY,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));
 const opts={enabled:true,siteOrigins:['https://aitouchsolutions.com'],storageOrigins:['https://private.example'],clock:now,
 verifyUser:async token=>['user-a','user-b'].includes(token)?{userId:token,verified:true}:null,
 lookupClip:async id=>['clip-a','clip-b'].includes(id)?'originals/'+id+'.mp4':null,
 // Synchronous map mutation simulates atomically committed reservation. Production must
 // prove the PostgreSQL implementation's behavior under parallel connections.
 quota:{async reserve({userId,requestId,clipId,limit}) {
  if(failQuota)throw Error('db error');const counter=userId+':'+day(), id=counter+':'+requestId, prev=grants.get(id), used=counts.get(counter)||0;
  if(prev)return {allowed:prev.clipId===clipId,conflict:prev.clipId!==clipId,used,expiresAtMs:prev.expiresAtMs};
  if(used===limit)return {allowed:false,used};
  const expiresAtMs=t+60000;grants.set(id,{clipId,expiresAtMs});counts.set(counter,used+1);return {allowed:true,used:used+1,expiresAtMs};
 }},
 sign:async(key,{ttlSeconds,expiresAtMs})=>{signCalls++;if(failSign)throw Error('store error');return {url:'https://private.example/'+key+'?sig=secret',expiresAtMs:Math.min(expiresAtMs,t+ttlSeconds*1000)};}};
 const call=(o={})=>{const {token='user-a',origin='https://aitouchsolutions.com',data={clipId:'clip-a',requestId:'r1'},method='POST',type='application/json',extraHeaders={},raw}=o;return new Request('https://aitouchsolutions.com/api/download/original',{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(origin?{Origin:origin}:{}),'Content-Type':type,...extraHeaders},...(method==='POST'?{body:raw??JSON.stringify(data)}:{})});};
 return {opts,call,run:(r)=>createVideoDownloadHandler(opts)(r),time:ms=>{t+=ms;},setT:val=>{t=Date.parse(val);},failSign:b=>{failSign=b},failQuota:b=>{failQuota=b},signCalls:()=>signCalls};
}
test('requires real bearer, separately denies cross-origin, GET and malformed JSON',async()=>{
 const f=fixture();
 assert.equal((await f.run(f.call({token:null}))).status,401);
 assert.equal((await f.run(f.call({token:'fake'}))).status,401);
 assert.equal((await f.run(f.call({origin:'https://bad.example'}))).status,403);
 assert.equal((await f.run(f.call({method:'GET'}))).status,405);
 assert.equal((await f.run(f.call({raw:'{'}))).status,400);
 assert.equal((await f.run(f.call({type:'text/plain'}))).status,400);
 assert.equal(f.signCalls(),0);
});
test('rejects forged identity, key, price, and unauthorized clip',async()=>{
 const f=fixture();
 for(const data of [{clipId:'clip-a',requestId:'r1',userId:'user-b'},{clipId:'clip-a',requestId:'r1',key:'private'},{clipId:'clip-a',requestId:'r1',price:0},{clipId:'../hidden',requestId:'r1'}]){
 assert.equal((await f.run(f.call({data}))).status,400);}
 assert.equal((await f.run(f.call({data:{clipId:'unlisted',requestId:'r1'}}))).status,404);assert.equal(f.signCalls(),0);
});
test('rejects oversized declared and streamed bodies',async()=>{
 const f=fixture();
 assert.equal((await f.run(f.call({extraHeaders:{'Content-Length':'5000'}}))).status,400);
 assert.equal((await f.run(f.call({raw:'x'.repeat(5000)}))).status,400);
});
test('parallel requests: ten distinct grants, eleventh blocked, separate user unaffected',async()=>{
 const f=fixture();
 const rs=await Promise.all(Array.from({length:11},(_,i)=>f.run(f.call({data:{clipId:'clip-a',requestId:'r'+i}}))));
 assert.equal(rs.filter(r=>r.status===200).length,10);assert.equal(rs.filter(r=>r.status===429).length,1);
 assert.equal((await f.run(f.call({token:'user-b'}))).status,200);
});
test('idempotent same request does not reset grant, clip conflict, expiration and Pakistan reset',async()=>{
 const f=fixture();f.setT('2026-12-31T12:00:00Z');
 const first=await (await f.run(f.call())).json();f.time(20000);
 const second=await(await f.run(f.call())).json();assert.equal(first.remaining,second.remaining);assert.equal(first.expiresAtMs,second.expiresAtMs);
 assert.equal((await f.run(f.call({data:{clipId:'clip-b',requestId:'r1'}}))).status,409);
 f.time(41000);assert.equal((await f.run(f.call())).status,410);
 f.setT('2026-12-31T19:00:00Z');assert.equal((await(await f.run(f.call())).json()).remaining,9);
});
test('private signed URL cache controls; reject offsite or extended token',async()=>{
 const f=fixture(), success=await f.run(f.call());
 assert.equal(success.status,200);assert.match(success.headers.get('Cache-Control'),/no-store/);assert.equal(success.headers.get('Referrer-Policy'),'no-referrer');
 const over=fixture();over.opts.sign=async()=>({url:'https://private.example/x',expiresAtMs:over.opts.clock()+90000});assert.equal((await over.run(over.call())).status,503);
 const wrong=fixture();wrong.opts.sign=async()=>({url:'https://evil.example/x',expiresAtMs:wrong.opts.clock()+10000});assert.equal((await wrong.run(wrong.call())).status,503);
});
test('failed DB/storage retry within grant never double counts; fail closed',async()=>{
 const f=fixture();f.setT('2026-12-31T12:00:00Z');f.failQuota(true);
 assert.equal((await f.run(f.call())).status,503);assert.equal(f.signCalls(),0);
 f.failQuota(false);f.failSign(true);assert.equal((await f.run(f.call())).status,503);
 f.failSign(false);const x=await(await f.run(f.call())).json();assert.equal(x.remaining,9);
 f.opts.enabled=false;assert.equal((await f.run(f.call())).status,503);
});
