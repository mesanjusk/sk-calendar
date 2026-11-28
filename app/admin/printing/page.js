
'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {request,Preview,getArtwork} from '../../editor';
import {months} from '../../../lib/calendar.mjs';
import {papers,defaultPrint,printGeometry,buildItems,paginate} from '../../../lib/print.mjs';
const mm=n=>Number(n.toFixed(3))+'mm';
const pretty=n=>Number(n.toFixed(2));
function ArtworkManager({rows,type}){
 const [scope,setScope]=useState('default'),[month,setMonth]=useState('all'),[mode,setMode]=useState('panel'),[list,setList]=useState([]),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[thumb,setThumb]=useState(null),[refresh,setRefresh]=useState(0);
 useEffect(()=>{let active=true,objectUrl;setList([]);setThumb(null);request('admin/artwork?scope='+scope+'&type='+type).then(x=>{if(active)setList(x.artwork)}).catch(e=>{if(active)setStatus(e.message)});getArtwork('admin/artwork?scope='+scope+'&month='+month+'&image=1&type='+type).then(a=>{if(!a)return;objectUrl=a.url;if(active)setThumb(a);else URL.revokeObjectURL(objectUrl)}).catch(e=>{if(active)setStatus(e.message)});return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl)}},[scope,month,refresh,type]);
 async function save(e){e.preventDefault();const form=e.currentTarget,data=new FormData(form);data.set('scope',scope);data.set('type',type);data.set('month',month);data.set('mode',mode);setBusy(true);setStatus('');try{const x=await request('admin/artwork',{method:'POST',body:data});setStatus('Artwork saved: '+x.width+' × '+x.height+' px.');form.reset();setRefresh(v=>v+1)}catch(err){setStatus(err.message)}finally{setBusy(false)}}
 async function remove(slot){if(!confirm('Remove this artwork? The default design will be used if available.'))return;setBusy(true);try{await request('admin/artwork',{method:'DELETE',body:{scope,month:slot,type}});setRefresh(v=>v+1);setStatus('Artwork removed.')}catch(e){setStatus(e.message)}finally{setBusy(false)}}
 return <section className="panel"><h2>{type==='wall'?'Wall':'Table'} calendar artwork manager</h2><p className="hint">Upload a high-resolution PNG, JPEG or WebP (up to 10 MB). A centre-specific design takes priority over the default. Month-specific design takes priority over an all-month design within that scope.</p><div className="print-fields"><label>Assign artwork<select value={scope} onChange={e=>setScope(e.target.value)}><option value="default">Default for all centres</option>{rows.map(r=><option key={r.id} value={r.id}>{r.name} ({r.code||r.phone})</option>)}</select></label><label>Month<select value={month} onChange={e=>setMonth(e.target.value)}><option value="all">All months</option>{months.map((m,i)=><option key={m} value={String(i)}>{m}</option>)}</select></label><label>Artwork type<select value={mode} onChange={e=>setMode(e.target.value)}><option value="panel">Replace left advertisement panel</option><option value="template">Full background + generated dates</option><option value="complete">Full month artwork with dates already printed</option></select></label></div>
 <p className="hint">Full background: use the {type==='wall'?'1038:1536 portrait':'1536:1038 landscape'} aspect ratio; leave the editable header and footer regions clear. With generated dates, leave the right date area clear as well. For complete month artwork, select the correct month.</p>
 <form onSubmit={save}><input name="file" required type="file" accept="image/png,image/jpeg,image/webp"/><button disabled={busy||mode==='complete'&&month==='all'}>Save artwork</button></form><p role="status">{status}</p>{thumb&&<div className="art-thumb"><img src={thumb.url} alt="Effective artwork"/><small>Effective artwork: {thumb.width} × {thumb.height} pixels · {thumb.mode}</small></div>}
 {list.length>0&&<div className="tablewrap"><table className="admin-table"><thead><tr><th>Saved slot</th><th>Image</th><th>Action</th></tr></thead><tbody>{list.map(a=><tr key={a._id}><td>{a.month==='all'?'All months':months[Number(a.month)]}</td><td>{a.width} × {a.height} · {a.mode}</td><td><button className="secondary" disabled={busy} onClick={()=>remove(a.month)}>Remove</button></td></tr>)}</tbody></table></div>}</section>
}
export default function Printing(){
 const [rows,setRows]=useState([]),[selected,setSelected]=useState([]),[q,setQ]=useState(''),[tab,setTab]=useState('print'),[s,setS]=useState({...defaultPrint,calendarType:'table'}),[month,setMonth]=useState('all'),[variant,setVariant]=useState('saved'),[job,setJob]=useState(null),[status,setStatus]=useState(''),[auth,setAuth]=useState(false),[busy,setBusy]=useState(false),[pageFrom,setPageFrom]=useState(1),[pageTo,setPageTo]=useState(1);
 const urls=useRef([]),jobRef=useRef(null);
 useEffect(()=>{request('admin/centers').then(x=>{setRows(x.centers);setAuth(true);const id=new URLSearchParams(location.search).get('center');if(id&&x.centers.some(r=>r.id===id))setSelected([id])}).catch(e=>setStatus(e.message));return()=>{urls.current.forEach(URL.revokeObjectURL)}},[]);
 const set=(k,v)=>{setS(old=>({...old,[k]:v}));setJob(null)};
 let g,error;try{g=printGeometry(s)}catch(e){error=e.message}
 const filtered=rows.filter(r=>[r.name,r.code,r.phone].join(' ').toLowerCase().includes(q.toLowerCase()));
 const toggle=id=>{setJob(null);setSelected(old=>old.includes(id)?old.filter(x=>x!==id):old.length>=50?old:[...old,id])};
 async function prepare(){
  setBusy(true);setStatus('');setJob(null);urls.current.forEach(URL.revokeObjectURL);urls.current=[];
  const created=[];
  try{
   const geo=printGeometry(s);
   if(!selected.length)throw Error('Select at least one centre.');
   const x=await request('admin/print-data',{method:'POST',body:{ids:selected,type:s.calendarType}});
   if(x.centers.length!==selected.length)throw Error('Some selected centres no longer exist.');
   const items=buildItems(x.centers,month==='all'?Array.from({length:12},(_,i)=>i):[Number(month)],variant,geo);
   if(!items.length)throw Error('No calendars to print.');
   const keys=[...new Set(items.map(i=>i.id+':'+i.month))];
   if(keys.length>120)throw Error('Select at most 120 centre/month combinations per job.');
   const images={};
   for(let i=0;i<keys.length;i+=4)await Promise.all(keys.slice(i,i+4).map(async k=>{const [id,m]=k.split(':');const a=await getArtwork('admin/artwork?scope='+id+'&month='+m+'&image=1&type='+s.calendarType);if(a){created.push(a.url);images[k]=a}}));
   urls.current=created;
   const pages=paginate(items,geo.capacity);setJob({geo,year:x.year,images,pages,items:items.length,crop:s.crop,type:s.calendarType});setPageFrom(1);setPageTo(pages.length);setStatus('Preview ready. Review paper and artwork before exporting.');
  }catch(e){created.forEach(URL.revokeObjectURL);setStatus(e.message)}finally{setBusy(false)}
 }
 async function printPDF(){if(!jobRef.current)return;setBusy(true);try{await document.fonts.ready;await Promise.all(Array.from(jobRef.current.querySelectorAll('img')).map(img=>img.decode().catch(()=>{throw Error('A print image failed to load. Rebuild preview.')})));await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));window.print()}catch(e){setStatus(e.message)}finally{setBusy(false)}}
 if(!auth)return <main className="shell"><h1>Print studio</h1><p>{status||'Loading administrator session…'}</p><a href="/admin">Back to admin login</a></main>;
 const num=(k,label,min,max,step=1)=><label>{label}<input type="number" min={min} max={max} step={step} value={s[k]} onChange={e=>set(k,e.target.value)}/></label>;
 const start=Math.max(1,Math.min(job?.pages.length||1,Number(pageFrom)||1)),end=Math.max(start,Math.min(job?.pages.length||1,Number(pageTo)||1));
 return <main className="shell print-studio"><div className="print-controls"><header className="apphead"><div><small>SK CALENDAR · ADMIN ONLY</small><h1>Artwork & print studio</h1></div><a href="/admin/printing/duplex" className="admin-print-link">12 × 18 Duplex Table Calendars</a><a href="/admin">← Centre management</a></header><div className="previewtools"><label>Calendar type <select value={s.calendarType} disabled={busy} onChange={e=>set('calendarType',e.target.value)}><option value="table">Table Calendar</option><option value="wall">Wall Calendar</option></select></label><button className={tab==='print'?'':'secondary'} onClick={()=>setTab('print')}>Print setup</button><button className={tab==='artwork'?'':'secondary'} onClick={()=>setTab('artwork')}>Artwork manager</button></div>
 {tab==='artwork'?<ArtworkManager key={s.calendarType} rows={rows} type={s.calendarType}/>:<>
 <section className="panel"><h2>1. Select centres</h2><input placeholder="Search centres" value={q} onChange={e=>setQ(e.target.value)}/><div className="previewtools"><p>{selected.length} selected · maximum 50</p><button className="secondary" onClick={()=>{setSelected(old=>[...new Set([...old,...filtered.map(r=>r.id)])].slice(0,50));setJob(null)}}>Select visible (max 50)</button><button className="secondary" onClick={()=>{setSelected([]);setJob(null)}}>Clear</button></div><div className="centre-picks">{filtered.map(r=><label key={r.id}><input type="checkbox" checked={selected.includes(r.id)} onChange={()=>toggle(r.id)}/><span>{r.name} <small>{r.code||r.phone} · {(s.calendarType==='wall'?r.wallUpdated:r.updated)?'Saved':'Not edited'}</small></span></label>)}</div></section>
 <section className="panel"><h2>2. Print settings</h2><div className="print-fields">
 <label>Paper size<select value={s.paper} onChange={e=>set('paper',e.target.value)}>{Object.keys(papers).map(p=><option key={p} value={p}>{p.includes('x')?p+' inch':p}</option>)}<option value="custom">Custom (mm)</option></select></label>
 <label>Orientation<select value={s.orientation} onChange={e=>set('orientation',e.target.value)}><option value="landscape">Landscape</option><option value="portrait">Portrait</option></select></label>
 {s.paper==='custom'&&<>{num('customW','Paper width (mm)',50,1200,.1)}{num('customH','Paper height (mm)',50,1200,.1)}</>}
 {num('rows','Rows per sheet',1,12)}{num('cols','Columns per sheet',1,12)}{num('margin','All-side margin (mm)',0,100,.1)}{num('gapX','Horizontal gap (mm)',0,100,.1)}{num('gapY','Vertical gap (mm)',0,100,.1)}{num('finishedW','Finished width (mm) · 0 = auto',0,1200,.1)}{num('copies','Copies per calendar',1,500)}
 <label>Month<select value={month} onChange={e=>{setMonth(e.target.value);setJob(null)}}><option value="all">All 12 months</option>{months.map((m,i)=><option key={m} value={String(i)}>{m}</option>)}</select></label>
 <label>School printing<select value={variant} onChange={e=>{setVariant(e.target.value);setJob(null)}}><option value="saved">Use saved header and footer</option><option value="schools">Separate calendar for each saved school</option></select></label>
 <label className="inline-check"><input type="checkbox" checked={s.crop} onChange={e=>set('crop',e.target.checked)}/>Crop / cut marks</label>
 </div>{error?<p role="alert">{error}</p>:<p className="print-summary">Paper: {pretty(g.w)} × {pretty(g.h)} mm · Finished: {pretty(g.itemW)} × {pretty(g.itemH)} mm · {g.capacity} per sheet</p>}
 <button disabled={busy||!!error||!selected.length} onClick={prepare}>{busy?'Preparing…':'Generate sheet preview'}</button><p role="status">{status}</p></section>
 {job&&<section className="panel"><h2>3. Sheet preview & PDF</h2><p><strong>{job.items} calendars · {job.pages.length} sheets</strong> · {job.geo.capacity} per sheet</p><div className="print-fields"><label>Print from sheet<input type="number" min={1} max={job.pages.length} value={pageFrom} onChange={e=>setPageFrom(e.target.value)}/></label><label>Through sheet<input type="number" min={1} max={job.pages.length} value={pageTo} onChange={e=>setPageTo(e.target.value)}/></label></div><p>{end-start+1} sheets selected for output. In the print dialog choose Save as PDF, scale 100%, margins none, headers/footers off, and background graphics on.</p><button disabled={busy} onClick={printPDF}>Print / Save as PDF</button><p className="hint">Use the matching physical paper size in your printer settings. Inspect PDF dimensions before production.</p></section>}
 </>}</div>
 {tab==='print'&&job&&<div className="print-sheet-scroll" ref={jobRef}><style>{'@media print{@page{size:'+mm(job.geo.w)+' '+mm(job.geo.h)+';margin:0}}'}</style>{job.pages.slice(start-1,end).map((items,index)=><section className="sheet-wrap" key={index}><p className="sheet-label">Sheet {index+start} of {job.pages.length}</p><div className="print-sheet" style={{width:mm(job.geo.w),height:mm(job.geo.h),padding:mm(job.geo.margin)}}><div className="print-grid" style={{width:mm(job.geo.gridW),height:mm(job.geo.gridH),gridTemplateColumns:'repeat('+job.geo.cols+','+mm(job.geo.itemW)+')',gridTemplateRows:'repeat('+job.geo.rows+','+mm(job.geo.itemH)+')',columnGap:mm(job.geo.gx),rowGap:mm(job.geo.gy)}}>{items.map((item,j)=><div className={'print-item'+(job.crop?' crop':'')} key={j}><Preview d={item.details} year={job.year} month={item.month} artwork={job.images[item.id+':'+item.month]||null} type={job.type}/>{job.crop&&<><i className="cut tl"/><i className="cut tr"/><i className="cut bl"/><i className="cut br"/></>}</div>)}</div></div></section>)}</div>}
 </main>
}
