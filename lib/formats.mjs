import {months} from './calendar.mjs';
export const formatOf=v=>String(v)==='3'?'3':'6';
export const sideLabels=f=>formatOf(f)==='3'?['JAN–FEB','NOV–DEC','MAR–APR','SEP–OCT','MAY–JUN','JUL–AUG']:months;
export const formatLabel=f=>formatOf(f)+'-page front & back';
export const formatKeys=['table-3','table-6','wall-3','wall-6'];
export const designKey=(type,f)=>type+'-'+formatOf(f);
export const artworkId=(id,slot,type,f='6')=>(formatOf(f)==='3'?'3:':'')+(type==='wall'?'wall:':'')+id+':'+slot;
export const validSlot=(v,f)=>formatOf(f)==='3'?/^[0-5]$/.test(v||''):v==='all'||/^(?:[0-9]|1[01])$/.test(v||'');
export function artworkKeys(id,slot,type,f){return [...new Set([artworkId(id,slot,type,f),...(formatOf(f)==='6'?[artworkId(id,'all',type,f)]:[]),artworkId('default',slot,type,f),...(formatOf(f)==='6'?[artworkId('default','all',type,f)]:[])])]}
export function availableFormats(published,docs,id){return ['table','wall'].flatMap(type=>['3','6'].filter(f=>published?.[designKey(type,f)]!==false&&sideLabels(f).every((_,i)=>artworkKeys(id,String(i),type,f).some(k=>docs.some(d=>d._id===k&&d.approved===true)))).map(format=>({type,format})))}
