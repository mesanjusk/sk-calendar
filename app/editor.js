'use client';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {calendarRows,months,hindiMonths,weekdays,hindiWeekdays,emptyDetails,emptySchool,normalizeDetails,footerEntries,removeSchool,MAX_SCHOOLS,headerEntries,removeHeader,MAX_HEADERS,emptyHeader} from '../lib/calendar.mjs';
const join=(a,b)=>[a,b].filter(Boolean).join(' • ');
const t=(hi,en,hindi)=>hi?hindi:en;
function FitBlock({className,children,maxFactor,fitKey}){
 const box=useRef(null),inner=useRef(null);
 useLayoutEffect(()=>{
  const outer=box.current,content=inner.current;if(!outer||!content)return;
  const fit=()=>{
   const calendar=outer.closest('.calendar');if(!calendar||!outer.clientWidth||!outer.clientHeight)return;
   const max=calendar.clientWidth*maxFactor;
   const fits=size=>{content.style.fontSize=size+'px';return content.scrollHeight<=outer.clientHeight+0.5&&content.scrollWidth<=outer.clientWidth+0.5};
   if(fits(max))return;
   let lo=.1,high=max;
   for(let i=0;i<18;i++){const mid=(lo+high)/2;if(fits(mid))lo=mid;else high=mid}
   content.style.fontSize=lo+'px';
  };
  fit();const observer=new ResizeObserver(fit);observer.observe(outer);
  let active=true;document.fonts?.ready.then(()=>{if(active)fit()});
  window.addEventListener('beforeprint',fit);window.addEventListener('afterprint',fit);
  return()=>{active=false;observer.disconnect();window.removeEventListener('beforeprint',fit);window.removeEventListener('afterprint',fit)};
 },[fitKey,maxFactor]);
 return <div ref={box} className={className+' fit-box'}><div ref={inner} className="fit-inner">{children}</div></div>;
}
export function Preview({d,year,month,artwork=null}){
 const h=headerEntries(d),f=footerEntries(d),rows=calendarRows(year,month),hi=d.language==='hi';
 return <div className={"calendar"+(artwork&&artwork.mode!=="panel"?" artwork-template":"")+(artwork?.mode==="complete"?" artwork-complete":"")} lang={d.language}>
 {artwork&&artwork.mode!=="panel"&&<img className="uploaded-template" src={artwork.url} alt="Calendar artwork"/>}
 <div className="cal-top"><div className="mkcl"><img src="/mkcl.svg" alt="MKCL"/></div><div className="year">{year}</div>
 <div className="branding">{d.headerMode!=='blank'&&<>{d.logo&&<div className="round-logo"><img src={d.logo} alt="Centre logo"/></div>}<FitBlock className={'brandtext'+(h.length>1?' multiple':'')} maxFactor={h.length>1?.027:.034} fitKey={JSON.stringify([h,d.logo,d.language])}>{h.map((entry,i)=><div className="header-entry" key={i}><strong>{entry.name}</strong>{join(entry.address,entry.phone)&&<span>{join(entry.address,entry.phone)}</span>}</div>)}</FitBlock></>}</div></div>
 <div className="cal-footer"><FitBlock className={'footer-fit'+(f.length>1?' multiple':'')} maxFactor={f.length>1?.027:.036} fitKey={JSON.stringify([f,d.language])}>{f.map((s,i)=><div className="footer-entry" key={i}><strong>{s.name}</strong>{join(s.address,s.phone)&&<span>{join(s.address,s.phone)}</span>}</div>)}</FitBlock></div>
 <img className="fixed-art" src={artwork?.mode==="panel"?artwork.url:"/calendar-art.svg"} alt="MS-CIT course artwork"/>
 <div className="datearea"><div className="month"><span>{(hi?hindiMonths:months)[month]}</span><span>{String(month+1).padStart(2,'0')}</span></div><table className="dates"><thead><tr>{(hi?hindiWeekdays:weekdays).map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((n,j)=><td key={j}>{n}</td>)}</tr>)}</tbody></table><div className="marathi">करिअरच्या प्रवासात आम्ही आपल्या सोबतच आहोत. • 265 कोर्सेस<br/>• ऑनलाईन माध्यमातून सुद्धा उपलब्ध • आंतरराष्ट्रीय दर्जाचे ई-लर्निंग कंटेंट</div></div>
 </div>
}
export async function getArtwork(path,{token}={}){const headers={};if(token)headers.Authorization='Bearer '+token;const response=await fetch('/api/'+path,{headers,cache:'no-store'});if(response.status===204)return null;if(!response.ok)throw Error('Artwork could not be loaded');return {url:URL.createObjectURL(await response.blob()),mode:response.headers.get('X-Artwork-Mode'),width:Number(response.headers.get('X-Artwork-Width')),height:Number(response.headers.get('X-Artwork-Height'))}}
export async function request(path,{method='GET',body,token}={}){const headers={'X-SK-Action':'1'};if(token)headers.Authorization='Bearer '+token;if(body&&!(body instanceof FormData))headers['Content-Type']='application/json';const r=await fetch('/api/'+path,{method,headers,body:body instanceof FormData?body:body?JSON.stringify(body):undefined,cache:'no-store'});const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed');return data}

const fields=[['centerName','Centre name','केंद्र का नाम',100],['address','Centre address','केंद्र का पता',180],['phone','Display phone number','फोन नंबर',60]];
const schoolFields=[['name','School name','विद्यालय का नाम',140],['address','School address','विद्यालय का पता',180],['phone','School phone','विद्यालय का फोन नंबर',60]];
export default function Editor({token}){
 const [d,setD]=useState(emptyDetails),[year,setYear]=useState(2027),[month,setMonth]=useState(0),[status,setStatus]=useState(''),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[artwork,setArtwork]=useState(null);
 const hi=d.language==='hi',tr=(en,hindi)=>t(hi,en,hindi);
 useEffect(()=>{request('customer',{token}).then(x=>{setD(normalizeDetails(x.details));setYear(x.year);setReady(true)}).catch(e=>setStatus(e.message))},[token]);
 useEffect(()=>{let active=true,objectUrl;setArtwork(null);getArtwork('customer/artwork?month='+month,{token}).then(a=>{if(!a)return;objectUrl=a.url;if(active)setArtwork(a);else URL.revokeObjectURL(objectUrl)}).catch(()=>{if(active)setStatus('Artwork could not be loaded; showing sample artwork.')});return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl)}},[token,month]);
 const update=(k,v)=>setD(old=>({...old,[k]:v}));
 const editSchool=(i,k,v)=>setD(old=>({...old,schools:old.schools.map((s,n)=>n===i?{...s,[k]:v}:s)}));
 const editHeader=(i,k,v)=>setD(old=>({...old,headers:old.headers.map((h,n)=>n===i?{...h,[k]:v}:h)}));
 const addHeader=()=>setD(old=>old.headers.length>=MAX_HEADERS?old:{...old,headers:[...old.headers,{...emptyHeader}],headerSelection:old.headers.length?old.headerSelection:'0'});
 const addSchool=()=>setD(old=>old.schools.length>=MAX_SCHOOLS?old:{...old,schools:[...old.schools,{...emptySchool}],schoolSelection:old.schools.length?old.schoolSelection:'0'});
 async function save(reset=false){setBusy(true);try{const x=await request('customer',{token,method:reset?'DELETE':'PUT',body:reset?undefined:d});setD(normalizeDetails(x.details));setStatus(reset?tr('Personalisation cleared; imported details restored.','मूल विवरण बहाल कर दिए गए हैं।'):tr('Your calendar details have been saved.','आपके कैलेंडर का विवरण सहेज लिया गया है।'))}catch(e){setStatus(e.message)}finally{setBusy(false)}}
 async function upload(e){const file=e.target.files?.[0];if(!file)return;try{if(file.size>10*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Choose a PNG, JPEG or WebP up to 10 MB.');const bmp=await createImageBitmap(file);const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d'),scale=360/Math.max(bmp.width,bmp.height),w=bmp.width*scale,h=bmp.height*scale;ctx.drawImage(bmp,(512-w)/2,(512-h)/2,w,h);bmp.close();const data=c.toDataURL('image/webp',.9);update('logo',data);setStatus('Logo ready. Save to keep it.')}catch(e){setStatus(e.message)}e.target.value=''}
 if(!ready)return <main className="shell"><h1>SK Calendar</h1><p role="status">{status||'Opening your private calendar…'}</p></main>;
 return <main className="shell customer-editor" lang={d.language}><header className="apphead"><div><small>SK DIGITAL · CALENDAR</small><h1>{tr('Personalise your calendar','अपना कैलेंडर तैयार करें')}</h1></div><label className="language-choice">{tr('Language','भाषा')}<select aria-label="Language / भाषा" value={d.language} onChange={e=>update('language',e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option></select></label></header>
 <div className="editor-layout"><section className="panel controls"><h2>{tr('Centre details','केंद्र का विवरण')}</h2><p className="hint">{tr('You can type in English, Hindi or Marathi using your device keyboard.','हिन्दी, मराठी या अंग्रेज़ी में लिखने के लिए अपने फ़ोन या कंप्यूटर का कीबोर्ड चुनें।')}</p>
 {fields.map(([k,en,hindi,max])=><label key={k}>{tr(en,hindi)}<input maxLength={max} value={d[k]} onChange={e=>update(k,e.target.value)} lang={d.language} dir="auto"/></label>)}
 <label>{tr('Round centre logo','केंद्र का गोल लोगो')}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload}/></label>{d.logo&&<button className="secondary" onClick={()=>update('logo','')}>{tr('Remove logo','लोगो हटाएँ')}</button>}
 <h2>{tr('Header details','ऊपर का विवरण')}</h2><label>{tr('What should appear in the header?','ऊपर क्या दिखाना है?')}<select value={d.headerMode} onChange={e=>update('headerMode',e.target.value)}><option value="center">{tr('Use my centre name and contact','केंद्र का नाम और संपर्क')}</option><option value="custom">{tr('Use other centre / school details','अन्य केंद्र / विद्यालय का विवरण')}</option><option value="blank">{tr('Leave header blank','ऊपर खाली रखें')}</option></select></label>
 {d.headerMode==='custom'&&<div className="school-controls"><p className="hint">{tr('Save a list of centres or schools for the header. Select one or all.','ऊपर के लिए केंद्रों या विद्यालयों की सूची सहेजें। एक या सभी चुनें।')}</p>
 {d.headers.map((h,i)=><fieldset key={i} className="school-card"><legend>{tr('Header entry','ऊपर का विवरण')} {i+1}</legend>{[['name','Centre / school name','केंद्र / विद्यालय का नाम',140],['address','Address','पता',180],['phone','Phone number','फोन नंबर',60]].map(([k,en,hindi,max])=><label key={k}>{tr(en,hindi)}<input maxLength={max} value={h[k]} onChange={e=>editHeader(i,k,e.target.value)} lang={d.language} dir="auto"/></label>)}<button className="secondary" onClick={()=>setD(old=>removeHeader(old,i))}>{tr('Remove entry','विवरण हटाएँ')}</button></fieldset>)}
 <button className="secondary" disabled={d.headers.length>=MAX_HEADERS} onClick={addHeader}>{tr('+ Add header entry','+ ऊपर का विवरण जोड़ें')}</button>
 {d.headers.length>0&&<label>{tr('Header to display','ऊपर दिखाने के लिए विवरण')}<select value={d.headerSelection} onChange={e=>update('headerSelection',e.target.value)}>{d.headers.map((h,i)=><option value={String(i)} key={i}>{h.name||tr('Entry','विवरण')+' '+(i+1)}</option>)}<option value="all">{tr('All entries together','सभी विवरण एक साथ')}</option></select></label>}
 {d.headerSelection==='all'&&d.headers.length>2&&<p className="hint">{tr('More entries reduce the text size. Select one entry for easier reading.','अधिक विवरण होने पर अक्षर छोटे होंगे। स्पष्ट छपाई के लिए एक विवरण चुनें।')}</p>}</div>}
 {d.headerMode==='blank'&&<p className="hint">{tr('The editable header text and logo are hidden. Calendar year and MKCL artwork remain.','ऊपर का बदला जाने वाला विवरण और लोगो छिपे रहेंगे। वर्ष और MKCL का चित्र यथावत रहेगा।')}</p>}
 <h2>{tr('Footer details','नीचे का विवरण')}</h2><label>{tr('What should appear in the footer?','नीचे क्या दिखाना है?')}<select value={d.footerMode} onChange={e=>update('footerMode',e.target.value)}><option value="center">{tr('Use my centre name and contact','केंद्र का नाम और संपर्क')}</option><option value="school">{tr('Use school details','विद्यालय का विवरण')}</option><option value="blank">{tr('Leave footer blank','नीचे खाली रखें')}</option></select></label>
 {d.footerMode==='school'&&<div className="school-controls"><p className="hint">{tr('Save a list of schools and choose one or all for printing.','विद्यालयों की सूची सहेजें और छपाई के लिए एक या सभी चुनें।')}</p>
 {d.schools.map((s,i)=><fieldset key={i} className="school-card"><legend>{tr('School','विद्यालय')} {i+1}</legend>{schoolFields.map(([k,en,hindi,max])=><label key={k}>{tr(en,hindi)}<input maxLength={max} value={s[k]} onChange={e=>editSchool(i,k,e.target.value)} lang={d.language} dir="auto"/></label>)}<button className="secondary" onClick={()=>setD(old=>removeSchool(old,i))}>{tr('Remove school','विद्यालय हटाएँ')}</button></fieldset>)}
 <button className="secondary" disabled={d.schools.length>=MAX_SCHOOLS} onClick={addSchool}>{tr('+ Add school','+ विद्यालय जोड़ें')}</button>
 {d.schools.length>0&&<label>{tr('School to display','दिखाने के लिए विद्यालय')}<select value={d.schoolSelection} onChange={e=>update('schoolSelection',e.target.value)}>{d.schools.map((s,i)=><option value={String(i)} key={i}>{s.name||tr('School','विद्यालय')+' '+(i+1)}</option>)}<option value="all">{tr('All schools together','सभी विद्यालय एक साथ')}</option></select></label>}
 {d.schoolSelection==='all'&&d.schools.length>2&&<p className="hint">{tr('Many schools will reduce the text size. For easier reading, select one school at a time.','अधिक विद्यालय होने पर अक्षर छोटे होंगे। स्पष्ट छपाई के लिए एक विद्यालय चुनें।')}</p>}</div>}
 <button disabled={busy} onClick={()=>save()}>{tr('Save details','विवरण सहेजें')}</button><button className="secondary" disabled={busy} onClick={()=>{if(confirm(tr('Clear all custom details and restore the original imported centre details?','सभी बदले गए विवरण हटाकर मूल केंद्र का विवरण बहाल करें?')))save(true)}}>{tr('Reset / delete custom details','मूल विवरण बहाल करें')}</button><p role="status">{status}</p></section>
 <section className="preview"><div className="previewtools"><h2>{tr('Live preview','लाइव पूर्वावलोकन')}</h2><select aria-label={tr('Preview month','महीना चुनें')} value={month} onChange={e=>setMonth(Number(e.target.value))}>{(hi?hindiMonths:months).map((m,i)=><option key={m} value={i}>{m}</option>)}</select></div><Preview d={d} year={year} month={month} artwork={artwork}/><p className="hint">{tr('Changes appear here immediately. Save before closing your link.','बदलाव तुरंत दिखाई देंगे। लिंक बंद करने से पहले सहेजें।')}</p></section></div></main>
}
