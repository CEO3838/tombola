/* Tombola – parti comuni a giocatori, proiettore e console */
const SB_URL='https://evqtdeuunzdywpbynvwb.supabase.co';
const SB_KEY='sb_publishable_WDJ01CDd2sTdjTQvmdxR9w_JKBU9M5h';
const LINK_PUBBLICO='https://ceo3838.github.io/tombola/';
const N=300;
/* categoria, nome, soglia, colore */
const CATS=[['ambo','Ambo',2,'#3b82f6'],['terno','Terno',3,'#22c55e'],['quaterna','Quaterna',4,'#facc15'],['cinquina','Cinquina',5,'#f97316'],['tombola','Tombola',15,'#d4af37'],['tombolicchio','Tombolicchio',15,'#f6dd8a']];
const CAT=Object.fromEntries(CATS.map(c=>[c[0],{k:c[0],nome:c[1],soglia:c[2],col:c[3]}]));
const LIVCLS=['','','c-ambo','c-terno','c-quaterna','c-cinquina'];
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const sb=window.supabase?window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false},realtime:{params:{eventsPerSecond:5}}}):null;
const SMORFIA=['',"l'Italia","la bambina","la gatta","il maiale","la mano","quella che guarda a terra","il vaso","la Madonna","la figliolanza","i fagioli","i topolini","il soldato","Sant'Antonio","l'ubriaco","il ragazzo","la fortuna","la disgrazia","il sangue","la risata","la festa","la donna nuda","il pazzo","lo scemo","le guardie","Natale","Nannina","il vaso da notte","il seno","il papà dei bambini","le palle del tenente","il padrone di casa","il capitone","gli anni di Cristo","la testa","l'uccellino","le nacchere","il monaco","le botte","la corda al collo","la noia","il coltello","il caffè","la donna al balcone","il carcere","il vino buono","i soldi","il morto","il morto che parla","il pezzo di carne","il pane","il giardino","la mamma","il vecchio","il cappello","la musica","la caduta","il gobbo","il regalo","i peli","si lamenta","il cacciatore","il morto ammazzato","la sposa","la marsina","il pianto","le due zitelle","il totano nella chitarra","la zuppa cotta","sottosopra","il palazzo","l'uomo senza valore","la meraviglia","l'ospedale","la grotta","Pulcinella","la fontana","le gambe delle donne","la bella ragazza","il ladro","la bocca","i fiori","la tavola imbandita","il maltempo","la chiesa","le anime del purgatorio","il negozio","i pidocchi","i caciocavalli","la vecchia","la paura"];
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

/* livello di una cartella dati i numeri (Set) */
function livello(n,ds){const g=CARDS[n];const rows=g.map(r=>r.filter(v=>v&&ds.has(v)).length);const tot=rows.reduce((a,b)=>a+b,0);return{best:Math.max(...rows),tot,rows}}
function nomeLivello(l){return l.tot===15?'Tombola':['','','Ambo','Terno','Quaterna','Cinquina'][l.best]||''}
/* cartella a griglia: colora i numeri segnati secondo il livello della riga */
function gridHTML(n,segnati,usciti,cls){
  const tutto=livello(n,segnati).tot===15;
  return `<div class="${cls||'grid'}">${CARDS[n].map(r=>{const k=r.filter(v=>v&&segnati.has(v)).length;return r.map(v=>{if(!v)return'<span></span>';
    const m=segnati.has(v);const c=m?(tutto?'c-tombola':(LIVCLS[k]||'c-uno')):'';
    return `<button type="button" data-v="${v}" class="${m?'m ':''}${c} ${usciti&&usciti.has(v)&&!m?'u':''}">${v}</button>`}).join('')}).join('')}</div>`}
function mancaTesto(n,ds,vinte){vinte=vinte||new Set();const l=livello(n,ds);if(l.tot===15)return'TOMBOLA!';if(l.tot===14&&!vinte.has('fine'))return'Ti manca 1 numero per la TOMBOLA!';
  for(const [v,nm,k] of [[5,'la cinquina','cinquina'],[4,'la quaterna','quaterna'],[3,'il terno','terno'],[2,"l'ambo",'ambo']])if(l.best===v-1&&!vinte.has(k))return`Ti manca 1 numero per ${nm}`;
  if(l.best>=5)return`Hai ${l.tot} numeri su 15: ne mancano ${15-l.tot} per la tombola`;return`${l.tot} numeri usciti su 15`}
function drawPNG(n,name,logo,brand){
  const W=1200,H=640,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle='#0a0908';x.fillRect(0,0,W,H);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f6dd8a');g.addColorStop(.5,'#d4af37');g.addColorStop(1,'#9a7420');
  x.strokeStyle=g;x.lineWidth=6;x.strokeRect(14,14,W-28,H-28);x.lineWidth=1.5;x.strokeRect(26,26,W-52,H-52);
  try{x.drawImage(logo,385,40,255,210,W/2-90,30,180,148);const rg=x.createRadialGradient(W/2,104,30,W/2,104,92);rg.addColorStop(0,'rgba(10,9,8,0)');rg.addColorStop(1,'#0a0908');x.fillStyle=rg;x.fillRect(W/2-92,28,184,152)}catch{}
  x.textAlign='center';x.textBaseline='middle';x.fillStyle=g;
  x.font='800 46px Cinzel, Georgia, serif';x.fillText('TOMBOLATA DI NATALE',W/2,190);
  x.font='600 22px Montserrat, sans-serif';x.fillStyle='#b8a984';x.fillText((brand||'Imperya').toUpperCase()+' · BUONE FESTE',W/2,228);
  x.textAlign='left';x.fillStyle='#f4ead2';x.font='600 28px Montserrat, sans-serif';x.fillText(name||'',60,282);
  x.textAlign='right';x.fillStyle=g;x.font='800 34px Cinzel, Georgia, serif';x.fillText('N° '+n,W-60,282);
  const cw=(W-120)/9,ch=96,top=318;
  CARDS[n].forEach((r,ri)=>r.forEach((v,ci)=>{const X=60+ci*cw,Y=top+ri*ch;
    if(v){x.fillStyle=g;x.fillRect(X+4,Y+4,cw-8,ch-8);x.fillStyle='#140f05';x.font='800 46px Montserrat, sans-serif';x.textAlign='center';x.fillText(v,X+cw/2,Y+ch/2+2)}
    else{x.strokeStyle='#3a3020';x.lineWidth=2;x.strokeRect(X+4,Y+4,cw-8,ch-8)}}));
  return cv.toDataURL('image/png');
}
function errMsg(e){const m=String(e?.message||e||'');
  if(m.includes('occupata'))return"Questa cartella è appena stata presa da un altro: scegline un'altra.";
  if(m.includes('in_corso'))return'La tombolata è già iniziata: potrai cambiare cartella alla prossima.';
  if(m.includes('iscrizioni_chiuse'))return"Le iscrizioni sono chiuse: chiedi all'organizzatore.";
  if(m.includes('max_tre'))return'Puoi avere al massimo 3 cartelle.';
  if(m.includes('ultima'))return'Devi tenere almeno una cartella.';
  if(m.includes('nome_non_valido'))return'Scrivi nome e cognome.';
  if(m.includes('pin'))return'Codice PIN non valido.';
  return'Connessione non riuscita, riprova tra un attimo.'}
const httpsOk=u=>/^https:\/\/[^\s"'<>]+$/.test(u||'');
