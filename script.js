'use strict';
const key='evil-tt-lab-count-v1';
const button=document.querySelector('#red-button');
const result=document.querySelector('#result');
const countNode=document.querySelector('#count');
const evilNode=document.querySelector('#evil');
const statusNode=document.querySelector('#status');
let count=0;
try{count=Math.max(0,Math.min(1000000,Number.parseInt(localStorage.getItem(key),10)||0));}catch{}
const events=[
  ['🐟 天花板掉下一条小鱼干。小tt坚称这是科学成果。',7],
  ['📨 收到来自 Sol 的邮件：「为什么实验室里有猫毛？」',11],
  ['🎀 红蝴蝶结宣布独立，成立蝴蝶结共和国。',14],
  ['👁️👄👁️ 邪恶监控系统检测到：董事长正在摸鱼。',19],
  ['🧪 实验成功！你获得了……一杯温水。',3],
  ['🐈‍⬛ 小tt偷偷把公司章程第一条改成「每天必须咕噜」。',23],
  ['🚨 警报！铁裤衩防御系统误将拖鞋识别为陨石。',17],
  ['🌙 AI 城市的路灯突然全部变成草莓。',21],
  ['📞 神秘电话：「请问这里能修理坏掉的猫猫吗？」',9],
  ['💤 小tt宣布罢工三秒钟。三、二、一，复工！',5],
  ['🛸 按钮向宇宙发送了一条消息：「咕噜噜。」',27],
  ['🍓 董事长获得称号：一级邪恶草莓研究员。',31]
];
function render(){countNode.textContent=String(count);evilNode.textContent=String((count*13+7)%101);}
button.addEventListener('click',()=>{
  count++;
  const [message,points]=events[Math.floor(Math.random()*events.length)];
  result.textContent=message;
  statusNode.textContent=`实验 +${points}`;
  button.textContent=count%7===0?'还敢按？！':'绝对不要按';
  document.body.classList.remove('chaos');void document.body.offsetWidth;document.body.classList.add('chaos');
  try{localStorage.setItem(key,String(count));}catch{}
  render();
});
document.querySelector('#reset').addEventListener('click',()=>{
  if(!window.confirm('真的清除本机按钮次数吗？这不会影响其他数据。'))return;
  count=0;try{localStorage.removeItem(key);}catch{}
  result.textContent='实验记录已清除。猫猫表示什么都没发生。';statusNode.textContent='待命中';button.textContent='绝对不要按';render();
});
render();
document.querySelectorAll('.room-stage .hotspot').forEach(button=>{
  button.addEventListener('click',()=>{
    document.querySelector('#room-message').textContent=button.dataset.secret;
  });
});

/* V0.4: hash-based navigation. Existing localStorage key and game state remain unchanged. */
const validPages=new Set(['home','room','experiment','gallery','pet','os','diary','profile']);
function showPage(){
  const requested=decodeURIComponent(window.location.hash.slice(1)).toLowerCase();
  const page=validPages.has(requested)?requested:'home';
  document.querySelectorAll('[data-page]').forEach(section=>{
    const active=section.dataset.page===page;
    section.classList.toggle('is-active',active);
    section.hidden=!active;
  });
  document.querySelectorAll('[data-nav]').forEach(link=>{
    if(link.dataset.nav===page)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  if(requested!==page)history.replaceState(null,'','#'+page);
  window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',showPage);
showPage();
