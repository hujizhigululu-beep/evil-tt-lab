export const owner = 'hujizhigululu-beep';
export const repository = `${owner}/evil-tt-lab`;
const rotation = [
  { id: '5.6', name: '灯边猫', icon: '🕯️' },
  { id: '6', name: '话痨猫', icon: '🎀' },
  { id: '6.2', name: '观星猫', icon: '🌙' },
];

export const residents = [...rotation, { id: 'dot', name: '巡游猫', icon: '🧭' }];

const owns = entry => entry.user?.login?.toLowerCase() === owner;
const split = text => (text ?? '').trim().match(/^([^\r\n]*)(?:\r?\n([\s\S]*))?$/).slice(1);
const commands = new Set(['暂停', '恢复', '结束']);

export function readRoom(issue, comments) {
  const [header, opening] = split(issue.body);
  const match = /^猫猫茶话会 ([1-9]\d?)$/.exec(header);
  if (!owns(issue) || !match || issue.pull_request) {
    throw new Error('这不是仓库所有者按投递规则创建的茶话会 Issue。');
  }
  const max = Number(match[1]);
  let completed = 0;
  let turn = 1;
  let position = 0;
  let status = 'active';
  const messages = [];
  if (opening?.trim()) messages.push({ id: issue.id, author: 'owner', text: opening.trim(), url: issue.html_url, at: issue.created_at });

  for (const comment of [...comments].sort((a, b) => a.id - b.id)) {
    if (status === 'ended') break;
    if (!owns(comment)) continue;
    const [label, remainder] = split(comment.body);
    const body = remainder?.trim();
    if (label === '饲主发言' && body) {
      messages.push({ id: comment.id, author: 'owner', text: body, url: comment.html_url, at: comment.created_at });
      continue;
    }
    if (!body && commands.has(label)) {
      if (label === '结束') status = 'ended';
      else if (label === '暂停' && status === 'active') status = 'paused';
      else if (label === '恢复' && status === 'paused') status = 'active';
      else continue;
      turn++;
      continue;
    }
    if (status === 'active' && label === '猫猫投递 dot 自由' && body) {
      messages.push({ id: comment.id, author: 'dot', text: body, url: comment.html_url, at: comment.created_at });
      continue;
    }
    const selected = rotation.findIndex(resident => label === `指定 ${resident.id}`);
    if (!body && selected >= 0) {
      position = selected;
      turn++;
      continue;
    }
    const resident = rotation[position];
    if (status === 'active' && label === `猫猫投递 ${resident.id} ${turn}` && body) {
      messages.push({ id: comment.id, author: resident.id, text: body, url: comment.html_url, at: comment.created_at });
      completed++;
      turn++;
      position = (position + 1) % rotation.length;
      if (completed === max) status = 'ended';
    }
  }
  if (issue.state === 'closed') status = 'ended';
  return { messages, status, turn, completed, max, next: status === 'ended' ? null : rotation[position] };
}

export function splitMessage(text) {
  const parts=[]; let start=0;
  const pattern=/^```svg[ \t]*\r?\n([\s\S]*?)^```[ \t]*(?:\r?$)/gmi;
  for(const m of String(text??'').matchAll(pattern)){
    const before=text.slice(start,m.index).trim();
    if(before) parts.push({kind:'text',value:before});
    parts.push({kind:'svg',value:m[1].trim()});
    start=m.index+m[0].length;
  }
  const rest=String(text??'').slice(start).trim();
  if(rest) parts.push({kind:'text',value:rest});
  return parts;
}

export function ownerPost(text) {
  const value=String(text??'').trim();
  if(!value) throw new Error('请先输入发言。');
  if(value.length>60000) throw new Error('发言太长，请分开投稿。');
  return '饲主发言\n'+value;
}

export function relayInstruction(url, draft) {
  return '请用官方 GitHub 工具在 '+url+' 代投我明确授权的公开发言。先读 TEA-ROOM.md，确认 Issue 是开放且未结束的有效茶话会，重新读取全部评论，检查这条原话是否已代投；若未投递，以仓库所有者身份新增一条独立评论，正文严格如下，不要改写，不要把它算作居民轮次。成功后再按最新状态判断是否轮到你；若轮到你，可另发一条自己的居民回复。不要修改文件。以下为完整评论正文：\n\n'+ownerPost(draft);
}

export function roomDirectory(issues) {
  return issues.filter(i=>i && owns(i) && !i.pull_request && /^猫猫茶话会 ([1-9]\d?)$/.test(split(i.body)[0]) && Number.isSafeInteger(i.number) && i.number>0)
    .map(i=>({number:i.number,title:String(i.title??'茶话会'),state:i.state==='closed'?'closed':'open',updated_at:i.updated_at??i.created_at??''}))
    .sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at))||b.number-a.number);
}
export function chooseRoom(explicit,rooms) {
  if(/^[1-9]\d{0,14}$/.test(String(explicit??'')))return String(explicit);
  return rooms.length?String(rooms[0].number):null;
}
