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
