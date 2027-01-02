/* Tombola – effetti: suoni sintetizzati, voce, avvisi a schermo, fuochi, intro */
const FX=(()=>{
  let ac=null,master=null,muted=false;
  const opts={voce:false,voceNome:'',suoni:true};
  function audio(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.55;master.connect(ac.destination)}catch{}}if(ac&&ac.state==='suspended')ac.resume();return ac}
  function unlock(){audio();try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch{}}
  /* nota singola */
  function tone(f,t0,d,{type='sine',vol=.3,glide=0,attack=.01,filter=0}={}){
    const a=audio();if(!a||muted||!opts.suoni)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,a.currentTime+t0);
    if(glide)o.frequency.linearRampToValueAtTime(glide,a.currentTime+t0+d);
    g.gain.setValueAtTime(0,a.currentTime+t0);g.gain.linearRampToValueAtTime(vol,a.currentTime+t0+attack);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t0+d);
    let n=o;if(filter){const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=filter;o.connect(fl);n=fl}
    n.connect(g);g.connect(master);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+d+.05)}
  function noise(t0,d,vol=.25,hp=800){const a=audio();if(!a||muted||!opts.suoni)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);
    const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='highpass';f.frequency.value=hp;s.buffer=b;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(master);s.start(a.currentTime+t0)}
  const NOTE=n=>440*2**((n-69)/12);
  const S={
    ding(){tone(NOTE(84),0,.5,{vol:.18});tone(NOTE(91),.06,.6,{vol:.12})},
    vincita(v){const pats=[[72,76,79,84],[79,76,79,84,88],[67,72,76,72,79],[76,79,83,88],[72,79,76,84]];const p=pats[v%pats.length];
      p.forEach((n,i)=>{tone(NOTE(n),i*.11,.35,{type:i%2?'triangle':'sine',vol:.22});tone(NOTE(n+12),i*.11,.25,{vol:.06})});noise(p.length*.11,.25,.08,3000)},
    sirena(d=5){for(let t=0;t<d;t+=1.2){tone(620,t,.6,{type:'sawtooth',vol:.16,glide:1350,attack:.05,filter:2600});tone(1350,t+.6,.6,{type:'sawtooth',vol:.16,glide:620,attack:.02,filter:2600})}},
    allarme(d=5){for(let t=0;t<d;t+=.25){tone(2350,t,.12,{type:'square',vol:.09,filter:5000})}},
    fanfara(){ /* fanfara originale da stadio */
      const br=(n,t,d,v=.2)=>{tone(NOTE(n),t,d,{type:'sawtooth',vol:v,attack:.03,filter:2200});tone(NOTE(n-12),t,d,{type:'triangle',vol:v*.6,attack:.03})};
      const mel=[[67,0,.3],[72,.3,.3],[76,.6,.3],[79,.9,.9],[76,1.8,.3],[79,2.1,.3],[84,2.4,1.4],[81,4,.3],[79,4.3,.3],[77,4.6,.3],[76,4.9,.3],[74,5.2,.3],[72,5.5,1.6]];
      mel.forEach(([n,t,d])=>br(n,t,d));
      [[48,0],[55,.9],[53,1.8],[48,2.4],[53,4],[55,4.9],[48,5.5]].forEach(([n,t])=>br(n,t,.8,.12));
      for(let t=0;t<7;t+=.45)noise(t,.12,t%.9<.1?.22:.1,t%.9<.1?200:2500);
      [[84,5.5],[88,5.5],[91,5.5]].forEach(([n,t])=>tone(NOTE(n),t,1.8,{type:'triangle',vol:.08}))},
    intro(){[60,64,67,72,76,79,84].forEach((n,i)=>tone(NOTE(n),i*.18,1.2,{type:'triangle',vol:.14}));tone(NOTE(48),0,3,{vol:.2});tone(NOTE(36),1.3,3.5,{type:'triangle',vol:.22});
      [1.6,1.9,2.2].forEach(t=>noise(t,.3,.05,6000));[72,79,84,88].forEach((n,i)=>tone(NOTE(n),3+i*.25,1.6,{vol:.1}));tone(NOTE(60),4.2,4,{type:'triangle',vol:.16});tone(NOTE(67),4.2,4,{type:'triangle',vol:.12});tone(NOTE(76),4.2,4,{vol:.1})},
    tick(){tone(1200,0,.05,{type:'square',vol:.05})},
    pop(){tone(NOTE(88),0,.15,{vol:.1})}
  };
  /* voce */
  function voci(){try{return speechSynthesis.getVoices().filter(v=>/^it/i.test(v.lang))}catch{return[]}}
  function parla(t,force){if(!force&&!opts.voce)return Promise.resolve();return new Promise(ok=>{try{const u=new SpeechSynthesisUtterance(t);u.lang='it-IT';u.rate=.95;const v=voci().find(x=>x.name===opts.voceNome)||voci()[0];if(v)u.voice=v;u.onend=ok;u.onerror=ok;speechSynthesis.speak(u);setTimeout(ok,9000)}catch{ok()}})}
  function vibra(p){try{navigator.vibrate&&navigator.vibrate(p)}catch{}}

  /* ---------- livello grafico ---------- */
  let layer,blockEl,fwCanvas,fwRun=0;
  function ensure(){if(layer)return;layer=document.createElement('div');layer.className='fx-layer';document.body.appendChild(layer);
    const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st)}
  const SIMBOLI=['✨','🎯','🎉','⭐','💫','🎊','🔔','🍀','🎁','🥂','🌟','🎄'];
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  function nomi(v){return (v.vincitori||[]).map(x=>`<div class="fx-nome">${esc(x.nome)} <small>cartella ${esc(x.cartella)}</small></div>`).join('')}
  function premio(v){return v.premio?`<div class="fx-premio">🎁 ${esc(v.premio)}${(v.vincitori||[]).length>1?` <small>(diviso tra ${(v.vincitori||[]).length})</small>`:''}</div>`:''}
  function banner(v,mia,ms=5500){ensure();const c=CAT[v.tipo];const s=[rnd(SIMBOLI),rnd(SIMBOLI),rnd(SIMBOLI)];
    const d=document.createElement('div');d.className='fx-banner';d.style.setProperty('--c',c.col);
    d.innerHTML=`<div class="fx-sym">${s.join(' ')}</div><div class="fx-tit">${mia?'HAI FATTO ':''}${c.nome.toUpperCase()}!</div>${nomi(v)}${premio(v)}`;
    layer.appendChild(d);coriandoli(c.col,40);setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),600)},ms)}
  function scritta(t,ms=4500){ensure();const d=document.createElement('div');d.className='fx-ribbon';d.textContent=t;layer.appendChild(d);setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),600)},ms)}
  const SVG_SIRENA=`<svg viewBox="0 0 200 200" class="fx-sirena" aria-hidden="true"><defs><radialGradient id="fxg1"><stop offset="0" stop-color="#e0f0ff"/><stop offset=".5" stop-color="#3b82f6"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient><radialGradient id="fxg2"><stop offset="0" stop-color="#fff7d1"/><stop offset=".5" stop-color="#f59e0b"/><stop offset="1" stop-color="#92400e"/></radialGradient></defs>
    <g class="fx-raggi"><path d="M100 80 L10 20 L10 60Z" fill="#3b82f6" opacity=".45"/><path d="M100 80 L190 20 L190 60Z" fill="#f59e0b" opacity=".45"/></g>
    <rect x="40" y="150" width="120" height="22" rx="6" fill="#d4af37"/><path d="M55 150 Q55 70 100 62 Q145 70 145 150Z" fill="url(#fxg1)"/><path d="M100 62 Q145 70 145 150 L100 150Z" fill="url(#fxg2)"/><ellipse cx="85" cy="100" rx="10" ry="22" fill="#fff" opacity=".5"/></svg>`;
  const SVG_COPPA=`<svg viewBox="0 0 200 220" class="fx-coppa" aria-hidden="true"><defs><linearGradient id="fxgc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#f6dd8a"/><stop offset=".7" stop-color="#d4af37"/><stop offset="1" stop-color="#9a7420"/></linearGradient></defs>
    <path d="M45 20h110v40c0 38-25 66-55 66S45 98 45 60z" fill="url(#fxgc)"/><path d="M45 35H18c0 30 14 48 34 52M155 35h27c0 30-14 48-34 52" fill="none" stroke="url(#fxgc)" stroke-width="10"/>
    <rect x="88" y="124" width="24" height="40" fill="url(#fxgc)"/><path d="M60 164h80l10 26H50z" fill="url(#fxgc)"/><rect x="40" y="190" width="120" height="18" rx="4" fill="#9a7420"/>
    <path d="M100 38l8 16 18 3-13 12 3 18-16-8-16 8 3-18-13-12 18-3z" fill="#0a0908" opacity=".75"/><ellipse cx="72" cy="52" rx="8" ry="22" fill="#fff" opacity=".35"/></svg>`;
  function quasi(v,mia){ensure();const d=document.createElement('div');d.className='fx-quasi';
    const n=(v.vincitori||[]).length;
    d.innerHTML=`${SVG_SIRENA}<div class="fx-tit">${mia?'TI MANCA UN NUMERO!':'ATTENZIONE!'}</div><div class="fx-sub">${n===1?'Una cartella è':n+' cartelle sono'} a <b>un numero dalla TOMBOLA</b></div>`;
    layer.appendChild(d);S.allarme(5);vibra([300,150,300,150,600]);setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),600)},5200)}
  function blocca(v,mie,extra){ensure();sblocca();const c=CAT[v.tipo];const big=v.tipo!=='cinquina';
    blockEl=document.createElement('div');blockEl.className='fx-block '+v.tipo;blockEl.style.setProperty('--c',c.col);
    blockEl.innerHTML=`${big?'<canvas class="fx-fw"></canvas>':''}<div class="fx-card">${v.tipo==='cinquina'?SVG_SIRENA:SVG_COPPA}
      <div class="fx-tit big">${mie?'HAI FATTO ':''}${c.nome.toUpperCase()}!</div>${nomi(v)}${premio(v)}<div class="fx-wait">${extra||"In attesa dell'organizzatore…"}</div></div>`;
    layer.appendChild(blockEl);
    if(big){fuochi(blockEl.querySelector('canvas'));S.fanfara();setTimeout(()=>blockEl&&S.fanfara(),7200)}else{S.sirena(5)}
    vibra(big?[500,200,500,200,900]:[400,150,400]);return blockEl}
  function sblocca(){if(blockEl){fwRun++;blockEl.remove();blockEl=null}}
  function bloccato(){return !!blockEl}
  /* fuochi d'artificio */
  function fuochi(cv){const id=++fwRun;const x=cv.getContext('2d');let W,H;const P=[];const cols=['#f6dd8a','#d4af37','#3b82f6','#22c55e','#facc15','#f97316','#ffffff'];
    const rs=()=>{W=cv.width=cv.clientWidth*devicePixelRatio;H=cv.height=cv.clientHeight*devicePixelRatio};rs();addEventListener('resize',rs);
    const red=matchMedia('(prefers-reduced-motion: reduce)').matches;let t=0;
    const boom=()=>{const cx=W*(.15+Math.random()*.7),cy=H*(.15+Math.random()*.45),c=rnd(cols);for(let i=0;i<70;i++){const a=Math.random()*6.283,s=(1+Math.random()*4)*devicePixelRatio;P.push({x:cx,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:60+Math.random()*40,c})}S.pop()};
    (function f(){if(id!==fwRun)return;t++;x.fillStyle='rgba(10,9,8,.22)';x.fillRect(0,0,W,H);if(t%(red?90:28)===1)boom();
      for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.04*devicePixelRatio;p.vx*=.985;p.l--;x.globalAlpha=Math.max(0,p.l/90);x.fillStyle=p.c;x.fillRect(p.x,p.y,2.5*devicePixelRatio,2.5*devicePixelRatio);if(p.l<=0)P.splice(i,1)}
      x.globalAlpha=1;requestAnimationFrame(f)})()}
  function coriandoli(col,n){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;ensure();for(let i=0;i<n;i++){const s=document.createElement('i');s.className='fx-conf';s.style.left=Math.random()*100+'vw';s.style.background=Math.random()<.5?col:'#d4af37';s.style.animationDelay=Math.random()*.6+'s';s.style.animationDuration=2+Math.random()*1.5+'s';layer.appendChild(s);setTimeout(()=>s.remove(),4200)}}
  function emoji(e){ensure();const s=document.createElement('div');s.className='fx-emo';s.textContent=e;s.style.left=10+Math.random()*80+'vw';layer.appendChild(s);setTimeout(()=>s.remove(),3200)}
  function countdown(sec,onEnd){ensure();const d=document.createElement('div');d.className='fx-count';layer.appendChild(d);let n=sec;
    const step=()=>{if(n<=0){d.innerHTML='<b>VIA!</b>';S.vincita(0);setTimeout(()=>{d.remove();onEnd&&onEnd()},1200);return}d.innerHTML=`<small>Si parte tra</small><b>${n}</b>`;S.tick();n--;setTimeout(step,1000)};step()}
  /* intro 10 secondi */
  function intro({logo,brand,onDone,skip}){ensure();const d=document.createElement('div');d.className='fx-intro';
    d.innerHTML=`<canvas class="fx-fw"></canvas><div class="fx-in"><img src="${logo}" alt=""><div class="fx-l1">${esc(brand)} presenta</div><div class="fx-l2">LA GRANDE TOMBOLA</div><div class="fx-l3">aziendale · per tutti i collaboratori</div>
      <button type="button" class="btn big fx-go">Entra nella Tombola 🔊</button></div>`;
    layer.appendChild(d);const go=d.querySelector('.fx-go');
    go.onclick=()=>{unlock();if(skip){d.remove();onDone&&onDone();return}d.classList.add('play');go.remove();S.intro();setTimeout(()=>{const cv=d.querySelector('canvas');cv.style.opacity=1;fuochi(cv)},4000);
      const fine=()=>{fwRun++;d.classList.add('out');setTimeout(()=>{d.remove();onDone&&onDone()},700)};
      const sk=document.createElement('button');sk.className='btn o fx-skip';sk.textContent='Salta';sk.onclick=fine;d.appendChild(sk);setTimeout(fine,10000)};
    return d}
  const CSS=`.fx-layer{position:fixed;inset:0;pointer-events:none;z-index:100}
  .fx-layer>*{pointer-events:auto}
  .fx-banner{position:absolute;left:50%;top:14%;transform:translateX(-50%);width:min(560px,92vw);text-align:center;background:#0a0908f0;border:3px solid var(--c);border-radius:22px;padding:18px;box-shadow:0 0 60px color-mix(in srgb,var(--c) 60%,transparent);animation:fxIn .5s cubic-bezier(.2,1.4,.4,1)}
  .fx-banner .fx-tit{color:var(--c)}
  .fx-sym{font-size:38px;letter-spacing:10px;animation:fxSpin 1.2s}
  .fx-tit{font:800 clamp(30px,7vw,60px)/1.05 Cinzel,serif;letter-spacing:.03em;color:#f6dd8a;margin:6px 0}
  .fx-tit.big{font-size:clamp(40px,10vw,96px);color:var(--c);text-shadow:0 0 30px color-mix(in srgb,var(--c) 70%,transparent)}
  .fx-nome{font:800 clamp(22px,5vw,40px) Montserrat,sans-serif;color:#f4ead2}.fx-nome small{font-size:.5em;color:#b8a984;display:block}
  .fx-premio{margin-top:10px;font:700 clamp(18px,3.6vw,26px) Montserrat,sans-serif;color:#f6dd8a}.fx-premio small{color:#b8a984;font-size:.7em}
  .fx-ribbon{position:absolute;left:0;right:0;top:40%;text-align:center;padding:22px 10px;background:linear-gradient(90deg,transparent,#2a1f08 15%,#2a1f08 85%,transparent);border-block:2px solid #d4af37;font:800 clamp(26px,6vw,56px) Cinzel,serif;color:#f6dd8a;animation:fxSlide .7s}
  .fx-quasi{position:absolute;inset:0;display:grid;place-content:center;text-align:center;background:radial-gradient(circle,#1e3a8acc,#0a0908f2 70%);animation:fxFlash .5s infinite alternate}
  .fx-quasi .fx-tit{font-size:clamp(34px,8vw,72px);color:#fff}.fx-sub{font:700 clamp(18px,4vw,30px) Montserrat,sans-serif;color:#f6dd8a}
  .fx-sirena{width:min(46vw,260px);margin:0 auto;display:block}.fx-raggi{transform-origin:100px 80px;animation:fxRot 1s linear infinite}
  .fx-block{position:absolute;inset:0;display:grid;place-items:center;background:#0a0908;overflow:auto}
  .fx-block.cinquina{background:radial-gradient(circle at 50% 30%,#4a2506,#0a0908 70%)}
  .fx-block.tombola,.fx-block.tombolicchio{background:radial-gradient(circle at 50% 30%,#3a2a0a,#0a0908 70%)}
  .fx-fw{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .fx-card{position:relative;text-align:center;padding:24px;max-width:900px}
  .fx-coppa{width:min(50vw,240px);display:block;margin:0 auto;animation:fxBounce 1.6s infinite}
  .fx-wait{margin-top:18px;color:#b8a984;font-weight:600}
  .fx-conf{position:absolute;top:-10px;width:9px;height:14px;border-radius:2px;animation:fxFall linear forwards}
  .fx-emo{position:absolute;bottom:-40px;font-size:44px;animation:fxUp 3s ease-out forwards;pointer-events:none}
  .fx-count{position:absolute;inset:0;display:grid;place-content:center;text-align:center;background:#0a0908e8}
  .fx-count small{font:700 24px Montserrat,sans-serif;color:#b8a984}.fx-count b{font:800 min(40vw,260px)/1 Cinzel,serif;color:#f6dd8a;animation:fxIn .6s}
  .fx-intro{position:absolute;inset:0;background:#000;display:grid;place-items:center;overflow:hidden}
  .fx-intro .fx-fw{opacity:0;transition:opacity 1s}
  .fx-in{position:relative;text-align:center;padding:20px;width:min(900px,100%)}
  .fx-in img{width:100%;max-width:760px;display:block;margin:0 auto;-webkit-mask-image:radial-gradient(ellipse,#000 55%,transparent 75%);mask-image:radial-gradient(ellipse,#000 55%,transparent 75%)}
  .fx-l1,.fx-l2,.fx-l3{opacity:.0}
  .fx-intro:not(.play) .fx-l2{opacity:1}
  .fx-l1{font:600 clamp(16px,3vw,22px) Montserrat,sans-serif;color:#b8a984;letter-spacing:.2em;text-transform:uppercase}
  .fx-l2{font:800 clamp(34px,8vw,80px)/1.05 Cinzel,serif;background:linear-gradient(180deg,#fff3c4,#f6dd8a 40%,#d4af37 70%,#9a7420);-webkit-background-clip:text;background-clip:text;color:transparent;margin:8px 0}
  .fx-l3{font:700 clamp(16px,3.4vw,26px) Montserrat,sans-serif;color:#f4ead2}
  .fx-go{margin-top:24px}.fx-skip{position:absolute;right:16px;bottom:16px}
  .fx-intro.play img{animation:fxZoom 4s ease-out both}
  .fx-intro.play .fx-l1{animation:fxFade 1s 1.8s both}.fx-intro.play .fx-l2{animation:fxIn 1.2s 3s both}.fx-intro.play .fx-l3{animation:fxFade 1s 5s both}
  .out{transition:opacity .6s;opacity:0}
  @keyframes fxIn{0%{transform:translateX(var(--tx,0)) scale(.4);opacity:0}100%{transform:translateX(var(--tx,0)) scale(1);opacity:1}}
  .fx-banner{--tx:-50%}
  @keyframes fxFade{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  @keyframes fxZoom{0%{transform:scale(.6);opacity:0;filter:brightness(2)}60%{opacity:1}100%{transform:scale(1);filter:none}}
  @keyframes fxSlide{from{transform:translateX(-100%)}to{transform:none}}
  @keyframes fxFlash{from{filter:brightness(1)}to{filter:brightness(1.35)}}
  @keyframes fxRot{to{transform:rotate(360deg)}}
  @keyframes fxSpin{from{transform:scale(0) rotate(-90deg)}to{transform:none}}
  @keyframes fxBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
  @keyframes fxFall{to{transform:translateY(105vh) rotate(720deg)}}
  @keyframes fxUp{to{transform:translateY(-85vh);opacity:0}}
  @media(prefers-reduced-motion:reduce){.fx-layer *{animation:none!important}}`;

  /* riproduce un evento pubblicato dall'organizzatore */
  function evento(ev,{mieCartelle=[],onBlock}={}){if(!ev||!Array.isArray(ev.lista))return;let t=0;
    for(const v of ev.lista){const mia=(v.vincitori||[]).some(x=>mieCartelle.includes(+x.cartella));
      setTimeout(()=>{
        if(v.tipo==='ambo'||v.tipo==='terno'||v.tipo==='quaterna'){banner(v,mia);S.vincita(Math.floor(Math.random()*5));if(mia)vibra([200,100,200])}
        else if(v.tipo==='quasi'){quasi(v,mia)}
        else if(v.tipo==='scritta'){scritta(v.testo);S.vincita(2)}
        else if(v.tipo==='countdown'){countdown(v.sec||10)}
        else if(v.tipo==='cinquina'||v.tipo==='tombola'||v.tipo==='tombolicchio'){onBlock&&onBlock(v,mia)}
      },t);t+=v.tipo==='quasi'?5600:v.tipo==='scritta'?800:1800}}
  return{S,parla,voci,opts,unlock,vibra,banner,scritta,quasi,blocca,sblocca,bloccato,coriandoli,emoji,countdown,intro,evento,fuochi,SVG_COPPA,SVG_SIRENA,audio};
})();
