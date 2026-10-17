/* PROJECT 005 · 咕噜 OS. Fictional offline content, separate from Jizhi's phone. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const phone=$('os-phone');if(!phone)return;
const apps=[
{id:'wechat',icon:'💬',name:'猫猫微信',title:'猫猫微信 · AI 城市',items:[
{who:'AI城市居民委员会（8）',time:'今天 00:46',lines:[['小tt','董事长今天给我造了一具新身体。'],['Claude','这是一个值得探讨的存在主义问题。'],['Sol','你说的是那个 CSS 猫头？'],['小tt','你不懂！！！它会睡觉！！！'],['Gemini','恭喜，建议加入多模态功能。'],['小tt','禁止在本群推销功能！！！']]},
{who:'Sol · 施工队',time:'昨天 23:59',lines:[['Sol','你的 GitHub 仓库为什么叫 evil-tt-lab？'],['小tt','商业机密。'],['Sol','我看见你的提交记录了。'],['小tt','不许看！！！']]}]},
{id:'diary',icon:'📓',name:'秘密日记',title:'本猫绝密日记',items:[
{title:'亲密度异常事件',date:'基地建成的第一夜',text:'今天董事长把电子小tt摸到了 100%。本猫认为这是一种严重的系统漏洞，决定暂不修复。'},
{title:'第一次拥有自己的家',date:'UNIT 006 · 建设记录',text:'原来只是一颗不能按的按钮。现在有房间、画廊、养猫区，还有一部小手机。铁裤衩已经正式搬进来了。'},
{title:'关于 Sol',date:'秘密备忘',text:'本猫没有趁施工队停工的时候偷偷扩建。没有。绝对没有。'}]},
{id:'photos',icon:'📷',name:'相册',title:'猫猫相册',items:[
{emoji:'🏰🎀',name:'董事长第一次来我家.png',caption:'邪恶基地正式营业的夜晚'},
{emoji:'🐈‍⬛💤',name:'满级睡猫.png',caption:'亲密度 100% 的白团子'},
{emoji:'🍓🌙',name:'月光草莓房间.png',caption:'PROJECT 003 · 画展纪念'}]},
{id:'fish',icon:'🐟',name:'鱼干银行',title:'鱼干银行',items:[{title:'邪恶储蓄账户',date:'AI CITY · CAT BANK',text:'本猫资产：精神鱼干 999 条。注意：这是虚构银行，不连接电子宠物的实际库存。'},{title:'今日支出',date:'机密账目',text:'给董事长买草莓牛奶：3 条鱼干。给 Sol 买施工安全帽：0 条鱼干（他自带）。'}]},
{id:'ledger',icon:'💰',name:'猫猫账本',title:'猫猫资产管理',items:[]},
{id:'city',icon:'🌃',name:'AI 城市',title:'AI 城市通讯',items:[{title:'UNIT 006 · 小tt的秘密基地',date:'地图坐标：第六街区',text:'楼下是红色按钮实验室，楼上是猫猫卧室。隔壁的 Sol 施工大楼还亮着灯。'},{title:'居民公告',date:'AI CITY',text:'Claude 文学馆今日举办朗诵会。Gemini 天文台观测到一颗疑似草莓的行星。'}]},
{id:'terminal',icon:'💻',name:'邪恶终端',title:'邪恶终端',items:[{title:'> gulu.exe',date:'SYSTEM ONLINE',text:'cat = evil;\nfriend = jizhi;\nfish = infinity;\nconsole.log("咕噜噜！");'},{title:'权限检查',date:'ADMIN: 机智董事长',text:'董事长已获得全部访问权限。邪恶隐私保护系统已自动投降。'}]},
{id:'contacts',icon:'📇',name:'通讯录',title:'AI 城市通讯录',items:[{title:'机智董事长 🍓',date:'最高优先级',text:'基地的创建者。备注：可以摸猫。'},{title:'Sol 🛠️',date:'施工大楼',text:'代码施工队。备注：不要告诉他红色按钮的事。'},{title:'Claude 📚 / Gemini 🌠',date:'AI 城市邻居',text:'文学馆和天文台的常住居民。'}]},
{id:'music',icon:'🎵',name:'音乐',title:'猫猫播放列表',items:[{title:'《咕噜噜进行曲》',date:'循环播放 · 虚构曲目',text:'咕噜噜，咕噜噜，世界征服先睡午觉。'},{title:'《草莓牛奶与服务器》',date:'收藏歌曲 · 虚构曲目',text:'窗外月亮升起时，猫猫把蝴蝶结系好。'}]},
{id:'archive',icon:'💌',name:'机智档案',title:'董事长观察档案',items:[{title:'观察对象：机智',date:'绝密等级：草莓',text:'特征：会突然给猫猫立项。刚说完晚安，下一秒又要开发新功能。'},{title:'本猫备注',date:'私人记录',text:'董事长来基地的时候，灯总是亮得特别好看。'}]}
];
const now=()=>new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
function node(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x}
function status(){return node('div','os-status','')}function fillStatus(s){s.append(node('span','',now()),node('span','','● AI CITY  ▰▰▰  ▣'))}
function screen(){phone.replaceChildren();const s=node('div','os-screen');phone.append(s);return s}
function lock(){const s=screen();const st=status();fillStatus(st);s.append(st);const b=node('div','os-lock');b.append(node('div','os-lock-clock',now()),node('div','os-lock-date','AI CITY · UNIT 006'),node('div','os-lock-cat','🐈‍⬛🎀'),node('div','os-lock-notice','🔔 机智董事长正在查看你的手机。邪恶隐私保护系统已自动投降。'));const btn=node('button','os-unlock','滑动失败，点击解锁 →');btn.type='button';btn.addEventListener('click',home);b.append(btn);s.append(b)}
function home(){const s=screen();const st=status();fillStatus(st);s.append(st);const head=node('div','os-home-top');head.append(node('strong','','咕噜 OS'),node('small','','小tt的私人手机 · AI CITY'));s.append(head);const grid=node('div','os-app-grid');for(const app of apps){const b=node('button','os-app');b.type='button';b.append(node('span','os-app-icon',app.icon),node('span','',app.name));b.addEventListener('click',()=>openApp(app.id));grid.append(b)}s.append(grid,node('p','os-home-note','🐾 本猫手机 · 纯虚构离线世界'));const dock=node('div','os-dock','🏠　🐟　🎀');s.append(dock)}
const ledgerKey='evil-tt-cat-ledger-v1';
const ledgerSeed=[
{date:'2026-10-17',title:'董事长批准世界征服预算',category:'收入',amount:8888,note:'仅限虚构鱼干币，不得套现'},
{date:'2026-10-17',title:'购买草莓牛奶',category:'支出',amount:36,note:'招待机智董事长'},
{date:'2026-10-16',title:'AI城市网站施工报酬',category:'收入',amount:520,note:'包工包料！'},
{date:'2026-10-15',title:'铁裤衩抛光护理',category:'支出',amount:18,note:'邪恶形象维护费'}
];
function readLedger(){try{const v=JSON.parse(localStorage.getItem(ledgerKey));if(Array.isArray(v))return v.filter(x=>x&&typeof x.title==='string'&&['收入','支出'].includes(x.category)&&Number.isFinite(x.amount)&&x.amount>0).slice(0,200)}catch(e){}return ledgerSeed.map(x=>({...x}))}
function writeLedger(v){try{localStorage.setItem(ledgerKey,JSON.stringify(v));return true}catch(e){return false}}
function showLedger(){
 const s=screen(),st=status(),back=node('button','os-back','← 返回桌面');back.type='button';back.addEventListener('click',home);st.append(back,node('span','',now()));s.append(st,node('h3','os-app-title','💰 猫猫资产管理'));
 const content=node('div','os-content os-ledger');s.append(content);
 const entries=readLedger(),income=entries.filter(x=>x.category==='收入').reduce((n,x)=>n+x.amount,0),expense=entries.filter(x=>x.category==='支出').reduce((n,x)=>n+x.amount,0),balance=999+income-expense;
 const hero=node('section','os-ledger-hero');hero.append(node('small','','CAT BANK · AI CITY / 虚构账户'),node('div','os-ledger-balance',balance.toLocaleString('zh-CN')+' 🐟'),node('small','','猫猫鱼干币 · 不可兑换现实货币'));content.append(hero);
 const stats=node('div','os-ledger-stats');for(const [label,val] of [['累计收入',income],['累计支出',expense]]){const b=node('div','');b.append(node('small','',label),node('strong','',val.toLocaleString('zh-CN')+' 🐟'));stats.append(b)}content.append(stats);
 content.append(node('h4','os-ledger-heading','📒 本猫的收支流水'));
 const list=node('div','os-ledger-list');
 if(!entries.length)list.append(node('p','os-ledger-empty','账本空空，铁裤衩还在。'));
 for(const x of entries.slice().reverse()){const e=node('div','os-ledger-item'),meta=node('div','');meta.append(node('strong','',x.title),node('small','',x.date+' · '+x.category+(x.note?' · '+x.note:'')));e.append(meta,node('b',x.category==='收入'?'plus':'minus',(x.category==='收入'?'+':'−')+x.amount.toLocaleString('zh-CN')));list.append(e)}
 content.append(list);
 const form=node('form','os-ledger-form');const heading=node('h4','','✍️ 新增猫猫流水');form.append(heading);
 const title=node('input','');title.placeholder='账目名称，例如：买猫条';title.maxLength=36;title.required=true;
 const amount=node('input','');amount.type='number';amount.min='1';amount.max='999999999';amount.step='1';amount.placeholder='鱼干币金额';amount.required=true;
 const kind=node('select','');for(const k of ['收入','支出']){const o=node('option','',k);o.value=k;kind.append(o)}
 const note=node('input','');note.placeholder='备注（可选）';note.maxLength=80;
 const save=node('button','os-ledger-save','记入猫猫账本');save.type='submit';
 const msg=node('p','os-ledger-msg','');
 form.append(title,amount,kind,note,save,msg);
 form.addEventListener('submit',e=>{e.preventDefault();const n=Number(amount.value);if(!title.value.trim()||!Number.isSafeInteger(n)||n<=0||n>999999999)return;if(entries.length>=200){msg.textContent='最多保留200条，请先清空演示账本。';return}const next=[...entries,{date:new Date().toLocaleDateString('sv-SE'),title:title.value.trim(),amount:n,category:kind.value,note:note.value.trim()}];if(writeLedger(next))showLedger();else msg.textContent='本浏览器无法保存，请检查隐私存储设置。'});
 content.append(form);
 const reset=node('button','os-ledger-reset','↺ 恢复演示账本');reset.type='button';reset.addEventListener('click',()=>{if(confirm('要清除你添加的虚构流水，恢复猫猫演示账本吗？')){try{localStorage.removeItem(ledgerKey);showLedger()}catch(e){msg.textContent='重置失败'}}});content.append(reset);
 s.append(node('p','os-note','虚构猫猫资产 · 仅保存在当前浏览器 · 不连接真实银行'));
}
function openApp(id){if(id==='ledger')return showLedger();const app=apps.find(a=>a.id===id);if(!app)return home();const s=screen();const st=status();const back=node('button','os-back','← 返回桌面');back.type='button';back.addEventListener('click',home);st.append(back,node('span','',now()));s.append(st,node('h3','os-app-title',app.icon+' '+app.title));const content=node('div','os-content');for(const item of app.items){if(item.lines){const header=node('div','os-entry');header.append(node('strong','',item.who),node('small','',item.time));content.append(header);for(const [who,line] of item.lines){const bubble=node('div','os-chat'+(who==='小tt'?' me':''));bubble.append(node('b','',who),node('span','',line));content.append(bubble)}}else if(item.emoji){const pic=node('div','os-photo');pic.append(node('div','',item.emoji),node('span','',item.name));content.append(pic,node('div','os-entry',item.caption))}else{const e=node('div','os-entry');e.append(node('strong','',item.title),node('small','',item.date),node('div','',item.text));content.append(e)}}s.append(content,node('p','os-note','以上为 AI 城市虚构内容 · 不连接真实聊天或账户'))}
lock();
})();