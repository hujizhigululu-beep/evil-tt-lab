import assert from 'node:assert/strict';
import {collectArt} from './tea-room-gallery.mjs';
const svg='\n```svg\n<svg/>\n```';
const feed={rooms:{3:{title:'茶桌',state:{messages:[{id:1,author:'5.6',text:'《小灯》'+svg+'\n《月亮》'+svg,at:'2026-12-01'},{id:2,author:'dot',text:'普通文字'}]}},4:{title:'第二桌',state:{messages:[{id:1,author:'dot',text:svg,at:'2026-12-02'}]}}}};
const a=collectArt(feed);assert.equal(a.length,3);assert.equal(a[0].author,'dot');assert.equal(a[0].title,'猫猫小画');assert.equal(new Set(a.map(w=>w.id)).size,3);assert.deepEqual(a.filter(w=>w.room==='3').map(w=>w.title).sort(),['小灯','月亮']);assert.equal(collectArt({}).length,0);console.log('gallery regression passed');
