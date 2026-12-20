// Shared demo logic. All data stays in this browser (localStorage); nothing is sent anywhere.
const CFG={clinic:'Nalam Online Clinic',doctor:'Dr. Your Name',services:[
 {id:'first',name:'First consultation',min:30,fee:500,text:'A full conversation about your concern, history and current medicines.'},
 {id:'follow',name:'Follow-up',min:30,fee:300,text:'Review progress, reports and treatment after an earlier consultation.'},
 {id:'long',name:'Extended consultation',min:60,fee:800,text:'More time for long-standing or complex concerns.'}]};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rs=n=>'₹'+Number(n).toLocaleString('en-IN');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const day=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return iso(d)};
const nice=s=>new Date(s+'T12:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const mins=t=>+t.slice(0,2)*60+ +t.slice(3);
const hhmm=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const t12=t=>{const h=+t.slice(0,2);return (h%12||12)+':'+t.slice(3)+(h<12?' am':' pm')};
const svc=id=>CFG.services.find(s=>s.id===id);
const KEY='clinic-demo-v1';
function seed(){
 const p=[['Sample Patient A','first',0,'10:00','Website'],['Sample Patient B','follow',0,'11:30','WhatsApp'],['Sample Patient C','long',0,'17:00','Instagram'],['Sample Patient D','first',1,'10:30','WhatsApp'],['Sample Patient E','first',2,'18:00','Instagram'],['Sample Patient F','follow',-1,'10:00','WhatsApp'],['Sample Patient G','first',-2,'17:30','Website'],['Sample Patient H','first',-3,'11:00','WhatsApp']];
 return{hours:[0,1,2,3,4,5,6].map(d=>({on:d>0,am:['10:00','13:00'],pm:['17:00','20:00']})),blocked:[],appts:p.map((a,i)=>({id:'DEMO-'+(101+i),name:a[0],service:a[1],date:day(a[2]),time:a[3],source:a[4],phone:'555 010'+i,email:'patient'+i+'@example.com',age:30+i*4,fee:svc(a[1]).fee,status:a[2]<0?'completed':'paid',concern:'Sample case-history entry',history:'None reported',meds:'None',allergy:'None known',log:[]}))}}
let DB;const load=()=>{try{DB=JSON.parse(localStorage.getItem(KEY))}catch{}if(!DB){DB=seed();save()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch{}};load();
// Free slots: inside working hours, not blocked, not past, not overlapping another booking.
function slots(date,id){
 load();const h=DB.hours[new Date(date+'T12:00').getDay()],len=svc(id).min,now=new Date();
 if(!h.on||DB.blocked.includes(date))return[];
 const busy=DB.appts.filter(a=>a.date===date&&a.status!=='cancelled').map(a=>[mins(a.time),mins(a.time)+svc(a.service).min]);
 const out=[];for(const[s,e]of[h.am,h.pm])for(let m=mins(s);m+len<=mins(e);m+=30){
  if(date===iso(now)&&m<now.getHours()*60+now.getMinutes()+30)continue;
  if(!busy.some(b=>m<b[1]&&m+len>b[0]))out.push(hhmm(m))}
 return out}
function nextSlot(){for(let i=0;i<30;i++){const s=slots(day(i),'first');if(s.length)return{date:day(i),time:s[0]}}}
// Sikku kolam: one line looping around a diamond of dots.
function kolam(r,c='#fff',dot='#ffc93c'){
 const inn=(x,y)=>Math.abs(x)+Math.abs(y)<=r,D=[[0,-1],[1,0],[0,1],[-1,0]];let p='',d='';
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(inn(x,y)){
  d+=`<circle cx="${x}" cy="${y}" r=".085"/>`;
  D.forEach((a,i)=>{const b=D[(i+1)%4],k=.28,
   ta=inn(x+a[0],y+a[1])?[(b[0]-a[0])*.6,(b[1]-a[1])*.6]:b,tb=inn(x+b[0],y+b[1])?[(b[0]-a[0])*.6,(b[1]-a[1])*.6]:[-a[0],-a[1]],
   A=[x+a[0]*.5,y+a[1]*.5],B=[x+b[0]*.5,y+b[1]*.5];
   p+=`M${A}C${A[0]+ta[0]*k},${A[1]+ta[1]*k} ${B[0]-tb[0]*k},${B[1]-tb[1]*k} ${B}`})}
 const v=r+.8;return`<svg viewBox="${-v} ${-v} ${2*v} ${2*v}" role="img" aria-label="Kolam pattern"><path d="${p}" fill="none" stroke="${c}" stroke-width=".085" stroke-linecap="round"/><g fill="${dot}">${d}</g></svg>`}
// Shared header and footer
{const page=document.body.dataset.page,L=[['index.html','Home','home'],['channels.html','WhatsApp & Instagram','channels'],['admin.html','Doctor dashboard','admin']];
 document.body.insertAdjacentHTML('afterbegin',`<div class="note">Concept demo. Doctor, fees and patients are samples. Payments and messages are simulated.</div><header><div class="wrap"><a class="logo" href="index.html">${CFG.clinic}</a>${L.map(l=>`<a href="${l[0]}" ${l[2]===page?'aria-current="page"':''}>${l[1]}</a>`).join('')}<a class="btn hot" href="book.html">Book</a></div></header>`);
 document.body.insertAdjacentHTML('beforeend',`<footer><div class="wrap"><p><b>${CFG.clinic}</b><br>Online consultations are not for emergencies. In an emergency in India, call 108 or 112.</p><a href="policies.html#privacy">Privacy</a><a href="policies.html#consent">Telemedicine consent</a><a href="policies.html#terms">Terms</a><a href="policies.html#refunds">Cancellation and refunds</a></div></footer>`)}
