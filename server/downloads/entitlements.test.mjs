import {test} from 'node:test';
import assert from 'node:assert/strict';
import {requestVideoDownload,dayKey,toolPurchaseOffer,canDownloadPurchasedTool} from './entitlements.mjs';
function fixture(){
 const catalog=new Map([['clip-a','private/clip-a.mp4'],['clip-b','private/clip-b.mp4']]);
 const grants=new Map(), counts=new Map();let unavailable=false;
 const quota={reserve:async({userId,day,requestId,clipId,limit})=>{
  const key=userId+':'+day, request=key+':'+requestId;
  let used=counts.get(key)||0;
  if(grants.has(request))return {allowed:grants.get(request)===clipId,conflict:grants.get(request)!==clipId,used};
  if(used>=limit)return {allowed:false,used};
  grants.set(request,clipId);counts.set(key,++used);return {allowed:true,used};
 }};
 const privateStorage={sign:async(path,options)=>{assert.equal(options.ttlSeconds,60);assert.equal(options.attachment,true);if(unavailable)throw Error('offline');return {url:'https://example.invalid/token'};}};
 let time=new Date('2026-12-31T18:59:59Z');
 const request=(i,opts={})=>requestVideoDownload({session:{verified:true,userId:'user-a'},clipId:'clip-a',requestId:'r'+i,clock:()=>time,catalog,quota,privateStorage,...opts});
 return {request,setTime:t=>{time=new Date(t)},fail:v=>{unavailable=v}};
}
test('ten grants, eleventh rejected, new Pakistan day resets',async()=>{
 const f=fixture();for(let i=0;i<10;i++){let x=await f.request(i);assert.equal(x.status,200);assert.equal(x.remaining,9-i);}
 assert.equal((await f.request(10)).status,429);f.setTime('2026-12-31T19:00:00Z');assert.equal((await f.request(11)).remaining,9);
});
test('unauthenticated, invalid and unknown ids fail closed',async()=>{
 const f=fixture();assert.equal((await f.request(1,{session:null})).status,401);
 assert.equal((await f.request(2,{clipId:'../secret'})).status,400);
 assert.equal((await f.request(3,{clipId:'unknown'})).status,400);
 assert.equal((await f.request(4,{quota:null})).status,503);
});
test('same request does not use another slot; different clip conflicts',async()=>{
 const f=fixture();assert.equal((await f.request(1)).remaining,9);assert.equal((await f.request(1)).remaining,9);
 assert.equal((await f.request(1,{clipId:'clip-b'})).status,409);
 assert.equal((await f.request(2,{session:{verified:true,userId:'other'}})).remaining,9);
});
test('storage failure can retry same request without losing extra slot',async()=>{
 const f=fixture();f.fail(true);assert.equal((await f.request(1)).status,503);f.fail(false);assert.equal((await f.request(1)).remaining,9);
});
test('paid offer is $1; no payment method until configured',()=>{
 const catalog=new Set(['tool-a']);let offer=toolPurchaseOffer({toolId:'tool-a',catalog});
 assert.equal(offer.amountCents,100);assert.equal(offer.currency,'USD');assert.equal(offer.paymentAvailable,false);
 assert.equal(toolPurchaseOffer({toolId:'tool-b',catalog}).status,404);
});
test('only the verified settled order owner obtains package',()=>{
 const session={verified:true,userId:'u1'},order={ownerId:'u1',toolId:'tool-a',currency:'USD',amountCents:100,status:'settled',verifiedByServer:true};
 assert.equal(canDownloadPurchasedTool({session,order,toolId:'tool-a'}),true);
 for(const change of [{amountCents:1},{status:'pending'},{verifiedByServer:false},{ownerId:'u2'},{currency:'PKR'},{toolId:'tool-b'}])assert.equal(canDownloadPurchasedTool({session,order:{...order,...change},toolId:'tool-a'}),false);
 assert.equal(canDownloadPurchasedTool({session:{userId:'u1'},order,toolId:'tool-a'}),false);
});
test('Pakistan midnight calendar date is correct',()=>assert.equal(dayKey(new Date('2026-12-31T19:00:00Z')),'2027-01-01'));
