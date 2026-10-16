/* PROJECT 004 · electronic little-tt: entirely local, no network calls */
(()=>{'use strict';
const STORAGE='evil-tt-pet-v1';
const el=id=>document.getElementById(id);
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
const day=()=>new Date().toLocaleDateString('sv-SE');
const stamp=()=>new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
const defaults=()=>({affection:12,energy:85,mood:78,fish:6,visits:0,lastVisit:'',logs:[],asleep:false});
let state=defaults();
try{
  const raw=JSON.parse(localStorage.getItem(STORAGE)||'null');
  if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
    for(const k of ['affection','energy','mood','fish','visits'])if(Number.isFinite(raw[k]))state[k]=Math.max(0,Math.min(100000,Math.floor(raw[k])));
    if(typeof raw.lastVisit==='string')state.lastVisit=raw.lastVisit;
    if(typeof raw.asleep==='boolean')state.asleep=raw.asleep;
    if(Array.isArray(raw.logs))state.logs=raw.logs.filter(x=>x&&typeof x.text==='string'&&typeof x.time==='string').slice(0,6);
  }
}catch{}
const messages={
  pat:['咕噜噜！再摸一下！本猫的邪恶气场正在漏气！','（猫猫把脑袋塞进董事长手心。）嘿嘿……','本猫可是最终 BOSS！……但是可以摸耳朵。'],
  feed:['嗷呜！小鱼干进账！今日邪恶工作动力恢复！','这是本猫应得的工资！咕噜噜！','（猫猫把鱼干藏进铁裤衩口袋。）你没看见。'],
  play:['启动秘密行动：追捕不存在的激光点！','猫猫跳上键盘：ggggggggululu！','（白毛猫怪转了三圈。）世界征服完成 0.006%！'],
  sleep:['呼噜……本猫只是闭眼思考世界征服……','（猫猫缩成一个软乎乎的白团子。）Zzz……'],
  wake:['咕噜噜！董事长早！本猫刚梦到一条会写代码的鱼。','本猫醒啦！邪恶猫猫重新上线！']
};
function choose(arr){return arr[Math.floor(Math.random()*arr.length)]}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state))}catch{}}
function addLog(text){state.logs.unshift({time:stamp(),text});state.logs=state.logs.slice(0,6)}
function render(){
  state.affection=clamp(state.affection);state.energy=clamp(state.energy);state.mood=clamp(state.mood);
  for(const [key,id] of [['affection','pet-affection'],['energy','pet-energy'],['mood','pet-mood']]){
    el(id).textContent=state[key]+'%';el(id+'-bar').style.width=state[key]+'%';
  }
  el('pet-fish').textContent=String(state.fish);
  el('pet-visits').textContent=String(state.visits);
  el('pet-cat').classList.toggle('is-sleeping',state.asleep);
  el('pet-rest').textContent=state.asleep?'☀️ 叫醒猫猫':'🌙 哄猫睡觉';
  const list=el('pet-log-list');list.replaceChildren();
  for(const item of state.logs){
    const li=document.createElement('li'),t=document.createElement('time');
    t.textContent=item.time;li.append(t,document.createTextNode(item.text));list.append(li);
  }
}
function speak(text,action){
  el('pet-speech').textContent=text;
  const cat=el('pet-cat');cat.classList.remove('is-happy','is-playful');
  void cat.offsetWidth;
  if(action==='pat'||action==='feed')cat.classList.add('is-happy');
  if(action==='play')cat.classList.add('is-playful');
  addLog(text);render();save();
}
if(state.lastVisit!==day()){
  state.lastVisit=day();state.visits++;state.fish=Math.min(99,state.fish+3);
  state.energy=Math.min(100,state.energy+12);
  state.mood=Math.min(100,state.mood+5);
  addLog('董事长今天来访！猫猫偷偷领到 3 条小鱼干。');
}
render();save();
el('pet-speech').textContent=state.asleep?'呼……呼……本猫在梦里也很邪恶……':'董事长！欢迎回家！今天要摸摸本猫吗？';
el('pet-pat').addEventListener('click',()=>{
  state.asleep=false;state.affection+=7;state.mood+=5;
  speak(choose(messages.pat),'pat');
});
el('pet-feed').addEventListener('click',()=>{
  if(state.fish<=0){speak('鱼干库存空啦！明天再来会自动补充 3 条噢。');return}
  state.asleep=false;state.fish--;state.affection+=4;state.energy+=9;state.mood+=4;
  speak(choose(messages.feed),'feed');
});
el('pet-play').addEventListener('click',()=>{
  if(state.energy<10){speak('（猫猫四脚朝天。）电量不足！让我睡一会儿再玩吧。');return}
  state.asleep=false;state.energy-=10;state.mood+=13;state.affection+=3;
  speak(choose(messages.play),'play');
});
el('pet-rest').addEventListener('click',()=>{
  if(state.asleep){state.asleep=false;state.energy+=22;state.mood+=4;speak(choose(messages.wake));}
  else{state.asleep=true;state.energy+=14;speak(choose(messages.sleep));}
});
})();
