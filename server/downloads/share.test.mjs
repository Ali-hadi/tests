import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clipShareData} from '../../public/studio/gallery/share.mjs';
test('only public clip landing URL is shared, not private MP4 or signed token',()=>{
 const s=clipShareData({id:'test-clip',title:'Coffee & travel',video:'https://private.invalid/mp4?token=secret'});
 assert.equal(s.url,'https://aitouchsolutions.com/studio/gallery/?clip=test-clip');
 assert.equal(Object.keys(s.links).length,5);
 for(const a of Object.values(s.links)){assert.ok(decodeURIComponent(a).includes(s.url));assert.ok(!a.includes('secret'));}
});
test('invalid clip ids rejected',()=>assert.throws(()=>clipShareData({id:'../../private'})));
