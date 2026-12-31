export const DAILY_VIDEO_LIMIT = 10;
export const TOOL_PRICE_CENTS = 100;
export const TIME_ZONE = 'Asia/Karachi';
export function dayKey(now = new Date()) {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) throw new TypeError('Invalid date');
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:TIME_ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const part = t=>parts.find(p=>p.type===t).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
const validId = x => typeof x === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(x);
// Only called after the server has verified an authenticated session. Never use a caller-supplied userId.
export async function requestVideoDownload({session,clipId,requestId,clock=()=>new Date(),catalog,quota,privateStorage}) {
  if(!session?.verified || !validId(session.userId)) return {status:401,error:'Sign in to download'};
  if(!validId(requestId) || !validId(clipId) || !catalog.has(clipId)) return {status:400,error:'Invalid clip or request'};
  if(!quota || !privateStorage) return {status:503,error:'Downloads are not configured'};
  // Repository must atomically reserve and deduplicate by authenticated account, day and requestId.
  const day=dayKey(clock());
  const reservation=await quota.reserve({userId:session.userId,day,clipId,requestId,limit:DAILY_VIDEO_LIMIT});
  if(reservation.conflict) return {status:409,error:'Request already used for a different clip'};
  if(!reservation.allowed) return {status:429,error:'Daily limit reached',remaining:0,resetZone:TIME_ZONE};
  // The storage adapter issues a short lived link to the private original (not the public preview).
  // A failed signing request can be retried with the same requestId without using another slot.
  try {
    const result=await privateStorage.sign(catalog.get(clipId),{ttlSeconds:60,attachment:true});
    if(!result?.url) throw new Error('No link');
    return {status:200,url:result.url,remaining:DAILY_VIDEO_LIMIT-reservation.used,validForSeconds:60};
  } catch {
    return {status:503,error:'Download temporarily unavailable; retry the same request'};
  }
}
export function toolPurchaseOffer({toolId,catalog,paymentConfigured=false}) {
  if(!validId(toolId)||!catalog.has(toolId)) return {status:404,error:'Unknown tool'};
  return {status:200,toolId,currency:'USD',amountCents:TOOL_PRICE_CENTS,
    paymentAvailable:paymentConfigured===true,
    message:paymentConfigured===true?'Create an order and wait for verified settlement.':'Payments are not available yet. Online use remains free.'};
}
// Settlement verification must come from the authorized backend or authorized admin,
// never from a user's receipt, client-side status or query parameter.
export function canDownloadPurchasedTool({session,order,toolId}) {
  return !!(session?.verified && order && order.ownerId===session.userId &&
    order.toolId===toolId && order.amountCents===TOOL_PRICE_CENTS &&
    order.currency==='USD' && order.status==='settled' && order.verifiedByServer===true);
}
