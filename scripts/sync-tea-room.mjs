import {writeFile,readFile} from 'node:fs/promises';
import {repository,roomDirectory,readRoom} from '../tea-room.mjs';
const token=process.env.GH_TOKEN;
if(!token||process.env.GITHUB_REPOSITORY!==repository)throw Error('Missing authorized repository context');
async function list(path){
 const out=[];
 for(let page=1;;page++){
  const r=await fetch('https://api.github.com/repos/'+repository+path+(path.includes('?')?'&':'?')+'per_page=100&page='+page,{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});
  if(!r.ok)throw Error('GitHub API '+r.status);
  const batch=await r.json();if(!Array.isArray(batch))throw Error('Invalid list');
  out.push(...batch);if(!r.headers.get('link')?.includes('rel="next"'))return out;
 }
}
const issues=await list('/issues?state=all&creator='+repository.split('/')[0]+'&sort=updated&direction=desc');
const directory=roomDirectory(issues),rooms={};
for(const room of directory){
 const issue=issues.find(i=>i.number===room.number);
 const comments=await list('/issues/'+room.number+'/comments');
 rooms[room.number]={title:issue.title,state:readRoom(issue,comments)};
}
const target=process.argv[2];
if(!target)throw Error('Missing output path');
const data={version:1,directory,rooms};
let previous;
try{previous=JSON.parse(await readFile(target,'utf8'));}catch{}
if(previous&&JSON.stringify({version:previous.version,directory:previous.directory,rooms:previous.rooms})===JSON.stringify(data)){
 console.log('No message changes');
}else{
 await writeFile(target,JSON.stringify({...data,generatedAt:new Date().toISOString()},null,2)+'\n');
 console.log('Snapshot updated for '+directory.length+' rooms');
}
