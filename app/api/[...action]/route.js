import {NextResponse} from 'next/server';
import {ObjectId} from 'mongodb';
import ExcelJS from 'exceljs';
import {Readable} from 'node:stream';
import {centers,customer,linkToken,adminCookie,isAdmin,equal,publicOrigin,year} from '../../../lib/server.mjs';
import {emptyDetails,normalizeDetails,MAX_SCHOOLS,MAX_HEADERS} from '../../../lib/calendar.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const reply=(data,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
const fail=(error,status=400)=>reply({error},status);
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const phone=v=>{let n=String(v??'').replace(/\D/g,'');if(n.length===10)n='91'+n;return /^[1-9]\d{7,14}$/.test(n)?n:''};
const baseline=source=>({...emptyDetails,centerName:source.name,address:source.address,phone:source.phone});
function details(doc){return normalizeDetails({...baseline(doc.source),...(doc.details||{})})}
function validated(body){
 if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Invalid details.');
 const d={...emptyDetails};
 for(const [key,max] of Object.entries({centerName:100,address:180,phone:60}))d[key]=clean(body[key],max);
 if(!d.centerName)throw Error('Centre name is required.');
 d.language=body.language==='hi'?'hi':'en';
 d.footerMode=['school','blank'].includes(body.footerMode)?body.footerMode:'center';
 const input=normalizeDetails(body);
 d.headerMode=['custom','blank'].includes(body.headerMode)?body.headerMode:'center';
 if(Array.isArray(body.headers)&&body.headers.length>MAX_HEADERS)throw Error('A maximum of '+MAX_HEADERS+' header entries can be saved.');
 d.headers=input.headers.map(h=>({name:clean(h.name,140),address:clean(h.address,180),phone:clean(h.phone,60)}));
 if(d.headers.some(h=>!h.name))throw Error('Enter a name for every header entry or remove empty entries.');
 d.headerSelection=input.headerSelection;
 if(d.headerMode==='custom'&&!d.headers.length)throw Error('Add a header entry or select a different header option.');
 if(Array.isArray(body.schools)&&body.schools.length>MAX_SCHOOLS)throw Error('A maximum of '+MAX_SCHOOLS+' schools can be saved.');
 d.schools=input.schools.map(s=>({name:clean(s.name,140),address:clean(s.address,180),phone:clean(s.phone,60)}));
 if(d.schools.some(s=>!s.name))throw Error('Enter a name for every school or remove empty school entries.');
 d.schoolSelection=input.schoolSelection;
 if(d.footerMode==='school'&&!d.schools.length)throw Error('Add a school or select blank footer.');
 if(body.logo){if(typeof body.logo!=='string'||body.logo.length>700000||!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(body.logo))throw Error('Invalid logo or logo too large.');d.logo=body.logo}
 return d;
}
function rowText(cell){return String(cell?.text??'').trim()}
function header(s){return s.toLowerCase().replace(/[^a-z0-9]/g,'')}
const aliases={name:['centrename','centername','title','titlename','name','alcname','institute','institutename'],phone:['phone','phoneno','phonenumber','mobile','mobileno','mobile number','whatsapp','whatsappnumber','contactnumber','contactno'].map(header),code:['centrecode','centercode','alccode','code','id'],address:['address','centreaddress','centeraddress','adress']};
const attempts=new Map();
async function handler(req,context){const {action}=await context.params;const path=action.join('/');const method=req.method;try{
 if(method!=='GET'&&req.headers.get('x-sk-action')!=='1')return fail('Invalid request.',403);
 if(method!=='GET'&&req.headers.get('origin')&&req.headers.get('origin')!==publicOrigin(req))return fail('Invalid origin.',403);
 if(path==='admin/login'&&method==='POST'){if(!process.env.ADMIN_PASSWORD||process.env.ADMIN_PASSWORD.length<12)return fail('Admin password not configured.',503);const ip=(req.headers.get('x-forwarded-for')||'local').split(',').at(-1).trim();const now=Date.now();if(attempts.size>10000)attempts.clear();let a=attempts.get(ip);if(!a||a.until<now){a={count:0,until:now+15*60*1000};attempts.set(ip,a)}if(a.count>=10)return fail('Too many attempts. Try again later.',429);const {password}=await req.json();if(!equal(password,process.env.ADMIN_PASSWORD)){a.count++;return fail('Incorrect password.',401)}attempts.delete(ip);const res=reply({ok:true});res.cookies.set('sk_admin',adminCookie(),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:28800});return res}
 if(path==='customer'){const doc=await customer(req.headers.get('authorization')?.replace(/^Bearer /,''));if(!doc)return fail('This private link is invalid or has been revoked. Contact SK Digital.',401);if(method==='GET')return reply({details:details(doc),year:year()});if(method==='PUT'||method==='DELETE'){let d;try{d=method==='DELETE'?baseline(doc.source):validated(await req.json())}catch(e){return fail(e.message)}const c=await centers();const r=await c.updateOne({_id:doc._id,linkVersion:doc.linkVersion||0},method==='DELETE'?{$unset:{details:'',updatedAt:''}}:{$set:{details:d,updatedAt:new Date()}});if(!r.matchedCount)return fail('Link revoked.',401);return reply({details:d})}return fail('Method not allowed.',405)}
 if(!path.startsWith('admin/')||!isAdmin(req))return fail('Administrator sign-in required.',401);
 if(path==='admin/logout'&&method==='POST'){const res=reply({ok:true});res.cookies.set('sk_admin','',{path:'/',maxAge:0,httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production'});return res}
 const c=await centers();
 if(path==='admin/centers'&&method==='GET'){const list=await c.find({},{projection:{source:1,linkVersion:1,updatedAt:1,whatsappSentAt:1}}).sort({'source.name':1}).limit(10000).toArray();return reply({centers:list.map(d=>({id:String(d._id),name:d.source.name,code:d.source.code,phone:d.source.phone,updated:d.updatedAt||null,sent:d.whatsappSentAt||null,url:publicOrigin(req)+'/c/'+linkToken(d)}))})}
 if(path==='admin/centers'&&method==='POST'){const body=await req.json();if(!body||typeof body!=='object'||Array.isArray(body))return fail('Invalid centre details.');const name=clean(body.name,100),number=phone(body.phone),code=clean(body.code,100),address=clean(body.address,180);if(!name||!number)return fail('Enter a centre name and valid mobile number.');const importKey=code?'code:'+code.toLowerCase():'phone:'+number;const doc={importKey,source:{name,phone:number,code,address},linkVersion:0,createdAt:new Date(),importedAt:new Date()};let result;try{result=await c.insertOne(doc)}catch(e){if(e.code===11000)return fail('A centre with this code or phone already exists. Search the centre list instead.',409);throw e}const url=publicOrigin(req)+'/c/'+linkToken({...doc,_id:result.insertedId});return reply({id:String(result.insertedId),url},201)}
 if(path==='admin/import'&&method==='POST'){const form=await req.formData();const file=form.get('file');if(!file||typeof file.arrayBuffer!=='function'||file.size>5*1024*1024||!(/\.(xlsx|csv)$/i.test(file.name)))return fail('Upload an XLSX or CSV file up to 5 MB.');const wb=new ExcelJS.Workbook();const buf=Buffer.from(await file.arrayBuffer());try{if(/\.csv$/i.test(file.name))await wb.csv.read(Readable.from([buf]),{map:v=>v});else await wb.xlsx.load(buf)}catch{return fail('Unable to read spreadsheet. Use a valid XLSX or CSV file.')}const sheet=wb.worksheets[0];if(!sheet||sheet.rowCount>10001)return fail('Use a spreadsheet with up to 10,000 centres.');const cols={};sheet.getRow(1).eachCell((cell,i)=>{const h=header(rowText(cell));for(const [k,a] of Object.entries(aliases))if(a.includes(h))cols[k]=i});if(!cols.name||!cols.phone)return fail('Missing required Centre Name and Phone columns.');let imported=0;const skipped=[],seen=new Set();for(let i=2;i<=sheet.rowCount;i++){const row=sheet.getRow(i);if(!row.hasValues)continue;const get=k=>cols[k]?rowText(row.getCell(cols[k])):'';const name=clean(get('name'),100),number=phone(get('phone')),code=clean(get('code'),100),address=clean(get('address'),180);if(!name||!number){skipped.push('Row '+i+': missing name or valid phone');continue}const importKey=code?'code:'+code.toLowerCase():'phone:'+number;if(seen.has(importKey)){skipped.push('Row '+i+': duplicate centre code or phone');continue}seen.add(importKey);const previous=await c.findOne({importKey},{projection:{source:1,linkVersion:1}});if(previous&&previous.source.phone!==number){await c.updateOne({_id:previous._id},{$set:{source:{name,phone:number,code,address},importedAt:new Date()},$inc:{linkVersion:1},$unset:{details:'',updatedAt:'',whatsappSentAt:'',whatsappMessageId:''}})}else{await c.updateOne({importKey},{$set:{source:{name,phone:number,code,address},importedAt:new Date()},$setOnInsert:{linkVersion:0,createdAt:new Date()}},{upsert:true})}imported++}return reply({imported,skipped})}
 if(['admin/send','admin/rotate'].includes(path)&&method==='POST'){const {id}=await req.json();if(typeof id!=='string'||!ObjectId.isValid(id))return fail('Invalid centre.');const doc=await c.findOne({_id:new ObjectId(id)});if(!doc)return fail('Centre not found.',404);if(path==='admin/rotate'){await c.updateOne({_id:doc._id},{$inc:{linkVersion:1}});return reply({ok:true})}const {WHATSAPP_ACCESS_TOKEN:access,WHATSAPP_PHONE_NUMBER_ID:pid,WHATSAPP_TEMPLATE_NAME:template,WHATSAPP_TEMPLATE_LANGUAGE:lang='en',WHATSAPP_GRAPH_VERSION:version}=process.env;if(!access||!pid||!template||!/^v\d+\.\d+$/.test(version||'')||!/^\d+$/.test(pid))return fail('Configure the WhatsApp Cloud API and approved template first.',503);const response=await fetch('https://graph.facebook.com/'+version+'/'+pid+'/messages',{method:'POST',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to:doc.source.phone,type:'template',template:{name:template,language:{code:lang},components:[{type:'body',parameters:[{type:'text',text:doc.source.name}]},{type:'button',sub_type:'url',index:'0',parameters:[{type:'text',text:linkToken(doc)}]}]}}),signal:AbortSignal.timeout(20000)});if(!response.ok)return fail('WhatsApp rejected the request. Check template approval, language, permissions and recipient.',502);const data=await response.json();await c.updateOne({_id:doc._id},{$set:{whatsappSentAt:new Date(),whatsappMessageId:data.messages?.[0]?.id||''}});return reply({ok:true})}
 return fail('Not found.',404);
 }catch(e){console.error('SK Calendar API error',e.name);return fail('Service unavailable. Check configuration or contact the administrator.',503)}}
export const GET=handler;export const POST=handler;export const PUT=handler;export const DELETE=handler;