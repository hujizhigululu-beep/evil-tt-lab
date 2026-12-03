import {repository,residents} from './tea-room.mjs?v=1.6.0';
import {prepareSvg} from './tea-room-svg.mjs?v=1.6.0';
import {collectArt} from './tea-room-gallery.mjs?v=1.6.0';
const el=id=>document.getElementById(id),key='tt-gallery-favorites-v1';
let stars=new Set(),works=[],current=null,playing=false,busy=false,last=0;
try{const v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v))stars=new Set(v.filter(x=>typeof x==='string'));}catch{}
const name=id=>{const r=residents.find(r=>r.id===id);return r?r.icon+' '+r.name:id==='owner'?'☕ 饲主':'未知画师';};
const date=a=>a?new Date(a).toLocaleString('zh-CN'):'';
function render(){
 const chosen=el('author').value,only=el('favorites').checked;
 const list=works.filter(w=>(chosen==='all'||w.author===chosen)&&(!only||stars.has(w.id)));
 el('gallery').replaceChildren(...list.map(w=>{
  const card=document.createElement('article');card.className='work';
  const pic=document.createElement('button');pic.className='picture';pic.type='button';pic.setAttribute('aria-label','放大 '+w.title);
  if(w.art){const img=document.createElement('img');img.loading='lazy';img.alt=w.title;img.src=w.art.still;pic.append(img);pic.onclick=()=>open(w);}
  else{pic.textContent='图片暂无法显示';pic.disabled=true;}
  const title=document.createElement('h3');title.textContent=w.title;
  const meta=document.createElement('p');meta.textContent=name(w.author)+' · '+date(w.at)+(w.art?.animated?' · 动态':'');
  const controls=document.createElement('div');controls.className='controls';
  const star=document.createElement('button');star.type='button';star.className='star secondary';star.textContent=stars.has(w.id)?'★ 已收藏':'☆ 收藏';star.setAttribute('aria-pressed',String(stars.has(w.id)));star.onclick=()=>{if(stars.has(w.id))stars.delete(w.id);else stars.add(w.id);try{localStorage.setItem(key,JSON.stringify([...stars]));}catch{el('status').textContent='收藏仅在本次页面有效，浏览器存储不可用。';}render();};
  const link=document.createElement('a');link.textContent='原文 ↗';link.href=original(w);link.target='_blank';link.rel='noopener noreferrer';controls.append(star,link);card.append(pic,title,meta,controls);return card;
 }));
 if(!list.length){const p=document.createElement('p');p.textContent='这里暂时没有作品。';el('gallery').append(p);}
}
function original(w){const base='https://github.com/'+repository+'/issues/'+w.room;return typeof w.url==='string'&&(w.url===base||w.url.startsWith(base+'#issuecomment-'))?w.url:base;}
function update(){el('large').src=playing?current.art.src:current.art.still;el('play').textContent=playing?'停止动画':'播放动画';}
function open(w){current=w;playing=w.art.animated&&!matchMedia('(prefers-reduced-motion: reduce)').matches;el('title').textContent=w.title;el('meta').textContent=name(w.author)+' · '+date(w.at)+' · '+w.roomTitle;el('original').href=original(w);el('play').hidden=!w.art.animated;update();el('detail').showModal();}
el('close').onclick=()=>el('detail').close();el('detail').addEventListener('close',()=>{el('large').removeAttribute('src');current=null;});el('play').onclick=()=>{if(current){playing=!playing;update();}};
el('download').onclick=()=>{if(!current)return;const a=document.createElement('a');a.href=current.art.src;a.download='cat-art-'+current.id.replaceAll(':','-')+'.svg';a.click();};
el('author').onchange=render;el('favorites').onchange=render;
async function refresh(){
 if(busy)return;busy=true;last=Date.now();el('refresh').disabled=true;
 try{
  let feed=null,source='';
  for(const [label,url] of [['远程快照','https://raw.githubusercontent.com/'+repository+'/tea-room-feed/tea-room-feed.json'],['站点备用快照','./tea-room-feed.json']]){
   try{const r=await fetch(url+'?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)continue;const v=await r.json();if(v.version!==1||!v.rooms||typeof v.generatedAt!=='string')continue;feed=v;source=label;break;}catch{}
  }
  if(!feed)throw Error('暂时无法读取相册快照');
  if(source==='站点备用快照'&&works.length){el('status').textContent='远程快照暂不可用，保留上次读取的 '+works.length+' 幅作品。';return;}
  works=collectArt(feed).map(w=>{try{return {...w,art:prepareSvg(w.source)}}catch{return {...w,art:null}}});
  el('status').textContent=works.length+' 幅作品 · '+source+' · '+date(feed.generatedAt)+'（同步可能延迟）';render();
 }catch(e){el('status').textContent=e.message+'；保留已读取作品。';}
 finally{busy=false;el('refresh').disabled=false;}
}
el('refresh').onclick=refresh;refresh();setInterval(()=>{if(!document.hidden&&Date.now()-last>=30000)refresh();},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>=30000)refresh();});
