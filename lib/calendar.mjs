export const months = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
export function calendarRows(year, month) {
 const start = new Date(Date.UTC(year, month, 1)).getUTCDay();
 const count = new Date(Date.UTC(year, month+1, 0)).getUTCDate();
 return Array.from({length: Math.ceil((start+count)/7)}, (_,r) => Array.from({length:7},(_,c)=>{const d=r*7+c-start+1;return d>=1&&d<=count?d:null}));
}
export const emptyDetails = {centerName:'',address:'',phone:'',schoolName:'',schoolAddress:'',schoolPhone:'',footerMode:'center',logo:''};
export function footerOf(d){ return d.footerMode==='school' && d.schoolName.trim() ? {name:d.schoolName,address:d.schoolAddress,phone:d.schoolPhone} : {name:d.centerName,address:d.address,phone:d.phone}; }