export function clipShareData(clip) {
  if (!clip || !/^[a-z0-9-]{1,128}$/.test(clip.id)) throw new TypeError('Invalid clip');
  const u = new URL('https://aitouchsolutions.com/studio/gallery/');
  u.searchParams.set('clip',clip.id);
  const url=u.href, title=`${String(clip.title||'Video').slice(0,120)} | AI Touch Solutions`;
  const e=encodeURIComponent;
  return {title,url,text:title,links:{
    WhatsApp:'https://wa.me/?text='+e(title+' '+url),
    Telegram:'https://t.me/share/url?url='+e(url)+'&text='+e(title),
    Facebook:'https://www.facebook.com/sharer/sharer.php?u='+e(url),
    X:'https://twitter.com/intent/tweet?url='+e(url)+'&text='+e(title),
    LinkedIn:'https://www.linkedin.com/sharing/share-offsite/?url='+e(url)
  }};
}
