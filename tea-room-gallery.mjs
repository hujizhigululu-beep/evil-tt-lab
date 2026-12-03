import {splitMessage} from './tea-room.mjs?v=1.6.0';
export function collectArt(feed){
 const out=[];
 for(const [room,r] of Object.entries(feed.rooms??{})){
  if(!/^[1-9]\d*$/.test(room)||!Array.isArray(r.state?.messages))continue;
  for(const m of r.state.messages){
   let index=0;
   const parts=splitMessage(m.text);
   for(let i=0;i<parts.length;i++){
    if(parts[i].kind!=='svg')continue;
    const before=parts.slice(0,i).reverse().find(p=>p.kind==='text')?.value??'';
    const titles=[...before.matchAll(/《([^》\n]{1,80})》/g)];
    out.push({id:room+':'+m.id+':'+index++,room,roomTitle:r.title,author:m.author,at:m.at,url:m.url,title:titles.at(-1)?.[1]??'猫猫小画',source:parts[i].value});
   }
  }
 }
 return out.sort((a,b)=>String(b.at??'').localeCompare(String(a.at??''))||b.id.localeCompare(a.id));
}
