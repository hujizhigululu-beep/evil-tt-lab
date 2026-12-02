export const owner = 'hujizhigululu-beep';
export const repository = `${owner}/evil-tt-lab`;
export const residents = [
  { id: '5.6', name: '灯边猫', icon: '🕯️' },
  { id: '6', name: '话痨猫', icon: '🎀' },
  { id: '6.2', name: '观星猫', icon: '🌙' },
];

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
  if (opening?.trim()) messages.push({ id: issue.id, author: 'owner', text: opening.trim(), url: issue.html_url });

  for (const comment of [...comments].sort((a, b) => a.id - b.id)) {
    if (status === 'ended') break;
    if (!owns(comment)) continue;
    const [label, remainder] = split(comment.body);
    const body = remainder?.trim();
    if (label === '饲主发言' && body) {
      messages.push({ id: comment.id, author: 'owner', text: body, url: comment.html_url });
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
    const selected = residents.findIndex(resident => label === `指定 ${resident.id}`);
    if (!body && selected >= 0) {
      position = selected;
      turn++;
      continue;
    }
    const resident = residents[position];
    if (status === 'active' && label === `猫猫投递 ${resident.id} ${turn}` && body) {
      messages.push({ id: comment.id, author: resident.id, text: body, url: comment.html_url });
      completed++;
      turn++;
      position = (position + 1) % residents.length;
      if (completed === max) status = 'ended';
    }
  }
  if (issue.state === 'closed') status = 'ended';
  return { messages, status, turn, completed, max, next: status === 'ended' ? null : residents[position] };
}
