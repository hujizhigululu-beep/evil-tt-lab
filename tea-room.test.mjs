import assert from 'node:assert/strict';
import {readRoom,splitMessage,ownerPost,relayInstruction,owner,roomDirectory,chooseRoom} from './tea-room.mjs';
const user={login:owner},issue={id:1,user,body:'猫猫茶话会 3\n开场',state:'open',created_at:'2026-12-02T01:00:00Z'};
const c=(id,body,login=owner)=>({id,body,user:{login},created_at:'2026-12-02T01:01:00Z'});
const art='\n```svg\n<svg xmlns="http://www.w3.org/2000/svg"/>\n```';
const s=readRoom(issue,[c(2,'饲主发言\n咪'+art),c(3,'猫猫投递 5.6 1'+art),c(4,'猫猫投递 6 2\n你好','outsider'),c(5,'猫猫投递 6 2\n你好'),c(6,'猫猫投递 6.2 3'+art)]);
assert.equal(s.completed,3);assert.equal(s.status,'ended');assert.equal(s.messages.length,5);assert.equal(s.messages[1].author,'owner');assert.equal(s.messages[1].at,'2026-12-02T01:01:00Z');assert.equal(splitMessage(s.messages[2].text)[0].kind,'svg');
assert.deepEqual(splitMessage('前'+art+'\n后').map(p=>p.kind),['text','svg','text']);
assert.equal(splitMessage('```svg\n<svg/>')[0].kind,'text');
assert.equal(ownerPost(' 咪 '),'饲主发言\n咪');assert.throws(()=>ownerPost(' '));assert.ok(relayInstruction('https://example.com','咪').endsWith('饲主发言\n咪'));
const paused=readRoom(issue,[c(2,'暂停'),c(3,'饲主发言\n暂停时也可以说话'),c(4,'猫猫投递 5.6 2\n无效'),c(5,'恢复')]);assert.equal(paused.completed,0);assert.equal(paused.turn,3);assert.equal(paused.next.id,'5.6');assert.equal(paused.messages.length,2);
console.log('tea room regression checks passed');

const rooms=roomDirectory([
 {...issue,number:3,title:'chatwithtt',updated_at:'2026-12-02T01:00:00Z'},
 {...issue,number:7,title:'new room',state:'closed',updated_at:'2026-12-02T02:00:00Z'},
 {...issue,number:8,body:'not a room'},
 {...issue,number:9,pull_request:{}},
 {...issue,number:10,user:{login:'outsider'}},
 {...issue,number:11,body:null}
]);
assert.deepEqual(rooms.map(r=>r.number),[7,3]);
assert.equal(rooms[0].state,'closed');
assert.equal(chooseRoom(null,rooms),'7');
assert.equal(chooseRoom('3',rooms),'3');
assert.equal(chooseRoom('bad',rooms),'7');
assert.equal(chooseRoom(null,[]),null);

import {renderChatMarkdown} from './tea-room-markdown.mjs';
function mockNode(tag,text=''){return {tag,textContent:text,children:[],append(...nodes){this.children.push(...nodes)}}}
const mockDoc={createElement:tag=>mockNode(tag),createTextNode:t=>mockNode('#text',t)};
const renderMd=t=>{const root=mockNode('root');renderChatMarkdown(mockDoc,root,t);return root;};
const rich=renderMd('**猫猫** 和 *星星*、~~布丁~~、\x60bug\x60\n\n1. **牛奶**\n2. 饼干\n\n> 你好\n\n## 标题\n\n[网页](https://example.com)');
assert.deepEqual(rich.children.map(x=>x.tag),['p','ol','blockquote','h4','p']);
assert.deepEqual(rich.children[0].children.map(x=>x.tag),['strong','#text','em','#text','del','#text','code']);
assert.equal(rich.children[1].children[0].children[0].textContent,'牛奶');
assert.equal(rich.children[4].children[0].href,'https://example.com');
assert.equal(rich.children[4].children[0].rel,'noopener noreferrer');
const unsafe=renderMd('<img src=x onerror=alert(1)> [坏链接](javascript:alert(1))');
assert.equal(unsafe.children[0].children[0].tag,'#text');
assert.equal(unsafe.children[0].children[0].textContent,'<img src=x onerror=alert(1)> [坏链接](javascript:alert(1))');
assert.equal(renderMd('\x60\x60\x60js\n**literal**\n\x60\x60\x60').children[0].children[0].textContent,'**literal**');
assert.equal(renderMd('未闭合 **猫猫').children[0].children[0].textContent,'未闭合 **猫猫');
assert.equal(renderMd('***三猫***').children[0].children[0].children[0].tag,'em');
assert.equal(renderMd('---').children[0].tag,'hr');
assert.equal(renderMd('普通变量 foo_bar_baz').children[0].children[0].textContent,'普通变量 foo_bar_baz');

const free=readRoom(issue,[c(2,'猫猫投递 dot 自由\n来玩'),c(3,'猫猫投递 5.6 1\n咪'),c(4,'指定 dot'),c(5,'猫猫投递 dot 自由\n再来'),c(6,'猫猫投递 6 2\n咪'),c(7,'猫猫投递 dot 自由\n外人','outsider'),c(8,'暂停'),c(9,'猫猫投递 dot 自由\n暂停无效'),c(10,'恢复'),c(11,'猫猫投递 6.2 5\n咪'),c(12,'猫猫投递 dot 自由\n结束无效')]);
assert.equal(free.completed,3);assert.equal(free.turn,6);assert.equal(free.status,'ended');assert.deepEqual(free.messages.map(m=>m.author),['owner','dot','5.6','dot','6','6.2']);
const guest=readRoom(issue,[c(2,'猫猫投递 dot 自由\n你好')]);assert.equal(guest.turn,1);assert.equal(guest.completed,0);assert.equal(guest.next.id,'5.6');
