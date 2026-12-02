// Small, deliberately restricted chat Markdown renderer. No raw HTML or innerHTML.
const inlinePattern=/(\x60[^\x60\n]+\x60|\*\*\*[^*\n]+\*\*\*|\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|\*[^*\n]+\*|(?<![\w_])_[^_\n]+_(?![\w_])|\[[^\]\n]+\]\(https?:\/\/[^\s()<>\x00-\x1f]+\))/g;
function inline(doc,parent,value){
 let end=0;
 for(const m of value.matchAll(inlinePattern)){
  if(m.index>end)parent.append(doc.createTextNode(value.slice(end,m.index)));
  const raw=m[0];let tag,body;
  if(raw.startsWith('\x60')){tag='code';body=raw.slice(1,-1);}
  else if(raw.startsWith('***')){const strong=doc.createElement('strong'),em=doc.createElement('em');em.textContent=raw.slice(3,-3);strong.append(em);parent.append(strong);end=m.index+raw.length;continue;}
  else if(raw.startsWith('**')||raw.startsWith('__')){tag='strong';body=raw.slice(2,-2);}
  else if(raw.startsWith('~~')){tag='del';body=raw.slice(2,-2);}
  else if(raw.startsWith('[')){
   const i=raw.lastIndexOf(']('),link=doc.createElement('a');
   link.textContent=raw.slice(1,i);link.href=raw.slice(i+2,-1);link.target='_blank';link.rel='noopener noreferrer';parent.append(link);end=m.index+raw.length;continue;
  }else{tag='em';body=raw.slice(1,-1);}
  const node=doc.createElement(tag);node.textContent=body;parent.append(node);end=m.index+raw.length;
 }
 if(end<value.length)parent.append(doc.createTextNode(value.slice(end)));
}
export function renderChatMarkdown(doc,parent,text){
 const lines=String(text??'').replace(/\r\n?/g,'\n').split('\n');
 let i=0;
 const listMatch=s=>/^\s{0,3}([-+*]|\d{1,9}[.)])\s+(.+)$/.exec(s);
 const heading=s=>/^(#{1,6})\s+(.+)$/.exec(s);
 const fence=s=>/^\x60{3,}\s*[\w-]*\s*$/.test(s);
 const quote=s=>/^>\s?/.test(s);
 const rule=s=>/^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(s);
 const special=s=>!s.trim()||fence(s)||heading(s)||listMatch(s)||quote(s)||rule(s);
 while(i<lines.length){
  const line=lines[i];
  if(!line.trim()){i++;continue;}
  if(fence(line)){
   const start=i++;const body=[];
   while(i<lines.length&&!/^\x60{3,}\s*$/.test(lines[i]))body.push(lines[i++]);
   if(i===lines.length){const p=doc.createElement('p');p.textContent=lines.slice(start).join('\n');parent.append(p);break;}
   i++;const pre=doc.createElement('pre'),code=doc.createElement('code');code.textContent=body.join('\n');pre.append(code);parent.append(pre);continue;
  }
  if(rule(line)){parent.append(doc.createElement('hr'));i++;continue;}
  const h=heading(line);
  if(h){const p=doc.createElement('h'+Math.min(6,h[1].length+2));inline(doc,p,h[2]);parent.append(p);i++;continue;}
  const item=listMatch(line);
  if(item){
   const ordered=/^\d/.test(item[1]),list=doc.createElement(ordered?'ol':'ul');
   if(ordered)list.start=parseInt(item[1],10);
   while(i<lines.length){
    const m=listMatch(lines[i]);if(!m||/^\d/.test(m[1])!==ordered)break;
    const li=doc.createElement('li');inline(doc,li,m[2]);list.append(li);i++;
   }
   parent.append(list);continue;
  }
  if(quote(line)){
   const block=doc.createElement('blockquote'),body=[];
   while(i<lines.length&&quote(lines[i]))body.push(lines[i++].replace(/^>\s?/,''));
   inline(doc,block,body.join('\n'));parent.append(block);continue;
  }
  const body=[lines[i++]];
  while(i<lines.length&&!special(lines[i]))body.push(lines[i++]);
  const p=doc.createElement('p');inline(doc,p,body.join('\n'));parent.append(p);
 }
}
