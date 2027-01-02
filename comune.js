/* Tombola Imperya – parti comuni a giocatori e console */
const SB_URL='https://evqtdeuunzdywpbynvwb.supabase.co';
const SB_KEY='sb_publishable_WDJ01CDd2sTdjTQvmdxR9w_JKBU9M5h';
const N=300;
const CATS=[['ambo','Ambo',2],['terno','Terno',3],['quaterna','Quaterna',4],['cinquina','Cinquina',5],['tombola','Tombola',15]];
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const sb=window.supabase?window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false}}):null;
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(20261229);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const colRange=c=>{const lo=c===0?1:c*10,hi=c===8?90:c*10+9;return Array.from({length:hi-lo+1},(_,i)=>lo+i)};
function makeCard(){
  for(;;){
    const rows=[0,1,2].map(()=>shuffle([0,1,2,3,4,5,6,7,8]).slice(0,5));
    const cnt=Array(9).fill(0);rows.forEach(r=>r.forEach(c=>cnt[c]++));
    if(cnt.some(x=>x===0))continue;
    const g=[[],[],[]].map(()=>Array(9).fill(0));
    for(let c=0;c<9;c++){
      const nums=shuffle(colRange(c)).slice(0,cnt[c]).sort((a,b)=>a-b);let k=0;
      for(let r=0;r<3;r++)if(rows[r].includes(c))g[r][c]=nums[k++];
    }
    return g;
  }
}
const CARDS=[null],seen=new Set();
while(CARDS.length<=N){const g=makeCard();const key=g.flat().filter(Boolean).sort((a,b)=>a-b).join(',');if(!seen.has(key)){seen.add(key);CARDS.push(g)}}

/* livello di una cartella dati i numeri estratti */
function livello(n,ds){const g=CARDS[n];const rows=g.map(r=>r.filter(v=>v&&ds.has(v)).length);const tot=rows.reduce((a,b)=>a+b,0);return{best:Math.max(...rows),tot,rows}}
function nomeLivello(l){return l.tot===15?'Tombola':['','','Ambo','Terno','Quaterna','Cinquina'][l.best]||''}
function gridHTML(n,ds,marks,cls){return `<div class="${cls||'grid'}">${CARDS[n].flat().map(v=>v?`<button type="button" data-v="${v}" class="${marks&&marks.has(v)?'m':''} ${ds&&ds.has(v)?'u':''}">${v}</button>`:'<span></span>').join('')}</div>`}
function drawPNG(n,name,logo){
  const W=1200,H=640,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle='#0a0908';x.fillRect(0,0,W,H);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f6dd8a');g.addColorStop(.5,'#d4af37');g.addColorStop(1,'#9a7420');
  x.strokeStyle=g;x.lineWidth=6;x.strokeRect(14,14,W-28,H-28);x.lineWidth=1.5;x.strokeRect(26,26,W-52,H-52);
  try{x.drawImage(logo,385,40,255,210,W/2-90,30,180,148);const rg=x.createRadialGradient(W/2,104,30,W/2,104,92);rg.addColorStop(0,'rgba(10,9,8,0)');rg.addColorStop(1,'#0a0908');x.fillStyle=rg;x.fillRect(W/2-92,28,184,152)}catch{}
  x.textAlign='center';x.textBaseline='middle';x.fillStyle=g;
  x.font='800 46px Cinzel, Georgia, serif';x.fillText('TOMBOLATA DI NATALE',W/2,190);
  x.font='600 22px Montserrat, sans-serif';x.fillStyle='#b8a984';x.fillText('IMPERYA · BUONE FESTE',W/2,228);
  x.textAlign='left';x.fillStyle='#f4ead2';x.font='600 28px Montserrat, sans-serif';x.fillText(name||'',60,282);
  x.textAlign='right';x.fillStyle=g;x.font='800 34px Cinzel, Georgia, serif';x.fillText('N° '+n,W-60,282);
  const cw=(W-120)/9,ch=96,top=318;
  CARDS[n].forEach((r,ri)=>r.forEach((v,ci)=>{const X=60+ci*cw,Y=top+ri*ch;
    if(v){x.fillStyle=g;x.fillRect(X+4,Y+4,cw-8,ch-8);x.fillStyle='#140f05';x.font='800 46px Montserrat, sans-serif';x.textAlign='center';x.fillText(v,X+cw/2,Y+ch/2+2)}
    else{x.strokeStyle='#3a3020';x.lineWidth=2;x.strokeRect(X+4,Y+4,cw-8,ch-8)}}));
  return cv.toDataURL('image/png');
}
function errMsg(e){const m=String(e?.message||e||'');
  if(m.includes('occupata'))return'Questa cartella è appena stata presa da un altro: scegline un\'altra.';
  if(m.includes('in_corso'))return'La tombolata è già iniziata: potrai cambiare cartella alla prossima.';
  if(m.includes('nome_non_valido'))return'Scrivi nome e cognome.';
  if(m.includes('pin'))return'Codice PIN non valido.';
  return'Connessione non riuscita, riprova tra un attimo.'}
