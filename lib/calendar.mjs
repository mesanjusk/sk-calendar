export const months = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
export function calendarRows(year, month) {
 const start = new Date(Date.UTC(year, month, 1)).getUTCDay();
 const count = new Date(Date.UTC(year, month+1, 0)).getUTCDate();
 return Array.from({length: Math.ceil((start+count)/7)}, (_,r) => Array.from({length:7},(_,c)=>{const d=r*7+c-start+1;return d>=1&&d<=count?d:null}));
}

export const hindiMonths=['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'];
export const weekdays=['SUN','MON','TUE','WED','THU','FRI','SAT'];
export const hindiWeekdays=['रवि','सोम','मंगल','बुध','गुरु','शुक्र','शनि'];
export const MAX_SCHOOLS=10;
export const emptySchool={name:'',address:'',phone:''};
export const MAX_HEADERS=10;
export const emptyHeader={name:'',address:'',phone:''};
export const emptyDetails={headers:[],headerSelection:'0',headerMode:'center',centerName:'',address:'',phone:'',schools:[],schoolSelection:'0',footerMode:'center',language:'en',logo:''};
export function normalizeDetails(input={}){
 const {schoolName,schoolAddress,schoolPhone,...rest}=input;
 const schools=Array.isArray(rest.schools)&&rest.schools.length?rest.schools.slice(0,MAX_SCHOOLS).map(s=>({...emptySchool,...s})):schoolName?[{name:schoolName,address:schoolAddress||'',phone:schoolPhone||''}]:[];
 const selection=rest.schoolSelection==='all'?'all':String(Math.min(Math.max(0,Number.parseInt(rest.schoolSelection,10)||0),Math.max(0,schools.length-1)));
 const headers=Array.isArray(rest.headers)?rest.headers.slice(0,MAX_HEADERS).map(h=>({...emptyHeader,...h})):[];
 const headerSelection=rest.headerSelection==='all'?'all':String(Math.min(Math.max(0,Number.parseInt(rest.headerSelection,10)||0),Math.max(0,headers.length-1)));
 return {...emptyDetails,...rest,headers,headerSelection,headerMode:['center','custom','blank'].includes(rest.headerMode)?rest.headerMode:'center',schools,schoolSelection:selection,footerMode:['center','school','blank'].includes(rest.footerMode)?rest.footerMode:'center',language:rest.language==='hi'?'hi':'en'};
}
export function footerEntries(input){
 const d=normalizeDetails(input);
 if(d.footerMode==='blank')return [];
 if(d.footerMode==='school')return (d.schoolSelection==='all'?d.schools:[d.schools[Number(d.schoolSelection)]]).filter(s=>s&&s.name.trim());
 return [{name:d.centerName,address:d.address,phone:d.phone}];
}
export function removeSchool(input,index){
 const d=normalizeDetails(input);
 if(index<0||index>=d.schools.length)return d;
 const schools=d.schools.filter((_,i)=>i!==index);
 let selection=d.schoolSelection;
 if(selection!=='all'){const i=Number(selection);selection=String(Math.max(0,Math.min(i>index?i-1:i,schools.length-1)))}
 return {...d,schools,schoolSelection:selection};
}

export function headerEntries(input){
 const d=normalizeDetails(input);
 if(d.headerMode==='blank')return [];
 if(d.headerMode==='custom')return (d.headerSelection==='all'?d.headers:[d.headers[Number(d.headerSelection)]]).filter(h=>h&&typeof h.name==='string'&&h.name.trim());
 return [{name:d.centerName,address:d.address,phone:d.phone}];
}
export function removeHeader(input,index){
 const d=normalizeDetails(input);
 if(index<0||index>=d.headers.length)return d;
 const headers=d.headers.filter((_,i)=>i!==index);
 let selection=d.headerSelection;
 if(selection!=='all'){const i=Number(selection);selection=String(Math.max(0,Math.min(i>index?i-1:i,headers.length-1)))}
 return {...d,headers,headerSelection:selection};
}
