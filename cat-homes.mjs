export const cats=[{id:'5.6',name:'灯边猫',icon:'🕯️'},{id:'6',name:'话痨猫',icon:'🎀'},{id:'6.2',name:'观星猫',icon:'🌙'},{id:'dot',name:'巡游猫',icon:'🧭'}];
export function validateHome(data,id){
 if(data?.version!==1||data.id!==id||!Array.isArray(data.history)||!data.history.length)throw Error('房屋档案格式错误');
 const seen=new Set();
 for(const v of data.history){if(typeof v.id!=='string'||! /^[a-zA-Z0-9_-]{1,80}$/.test(v.id)||seen.has(v.id)||typeof v.title!=='string'||!v.title.trim()||typeof v.note!=='string'||typeof v.svg!=='string'||v.svg.length>50000)throw Error('装修记录格式错误');seen.add(v.id);}
 return data.history;
}
