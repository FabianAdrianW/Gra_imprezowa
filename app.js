{
'use strict';
/* ================= podstawy ================= */
const app=document.getElementById('app'),layer=document.getElementById('layer');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const PAL=['#ff4d2e','#6c4dff','#2563eb','#14a05a','#e0a100','#db2777','#0ea5a4','#f97316','#7c3aed','#e5383b'];
const colorOf=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return PAL[Math.abs(h)%PAL.length]};
const av=n=>`<span class="av" style="background:${colorOf(n)}">${esc((n||'?').trim()[0]||'?').toUpperCase()}</span>`;
const plural=(n,a,b,c)=>n===1?a:(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20))?b:c;

const store={
  get(k,d){try{const v=localStorage.getItem('ekipa:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('ekipa:'+k,JSON.stringify(v))}catch(e){}}
};
const S={
  players:store.get('players',[]),
  settings:Object.assign({sound:true,vib:true,wake:true},store.get('settings',{})),
  decks:store.get('decks',[]),
  stats:store.get('stats',{}),
  cfg:store.get('cfg',{})
};
const save=(...k)=>k.forEach(x=>store.set(x,S[x]));
const cfg=(g,def)=>S.cfg[g]=Object.assign({},def,S.cfg[g]||{});
const syncSel=c=>{c.known=c.known||c.sel.slice();S.players.forEach(p=>{if(!c.known.includes(p.id)){c.known.push(p.id);c.sel.push(p.id)}});c.sel=c.sel.filter(id=>S.players.some(p=>p.id===id));c.known=c.known.filter(id=>S.players.some(p=>p.id===id))};
const bump=g=>{S.stats[g]=(S.stats[g]||0)+1;save('stats')};

/* ================= dźwięk, wibracje, ekran ================= */
let AC=null;
const beep=(f=660,d=.12,type='sine',vol=.18)=>{if(!S.settings.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}};
const sfx={
  ok:()=>{beep(660,.09,'triangle');setTimeout(()=>beep(990,.14,'triangle'),80)},
  skip:()=>beep(330,.14,'sine'),
  bad:()=>{beep(180,.25,'sawtooth',.12)},
  tick:()=>beep(880,.05,'square',.06),
  end:()=>{beep(520,.2,'triangle');setTimeout(()=>beep(390,.2,'triangle'),180);setTimeout(()=>beep(260,.45,'triangle'),360)},
  win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.18,'triangle'),i*120)),
  tap:()=>beep(520,.04,'sine',.08)
};
const vib=p=>{if(S.settings.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
let wl=null;
const wake=async on=>{try{if(on&&S.settings.wake&&'wakeLock' in navigator){wl=await navigator.wakeLock.request('screen')}else if(!on&&wl){await wl.release();wl=null}}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&wl)wake(true)});

/* ================= ikony ================= */
const I={
back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.5"/></svg>',
pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>',
play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 001.5.9l12-7.5a1 1 0 000-1.8l-12-7.5A1 1 0 007 4.5z"/></svg>',
users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.2c2.5.2 4.3 1.9 5 4.8"/></svg>',
deck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><rect x="6" y="3" width="13" height="17" rx="2.5" transform="rotate(8 12 12)"/><rect x="4" y="4" width="13" height="17" rx="2.5"/><path d="M8 10h5M8 14h3" stroke-linecap="round"/></svg>',
gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4L5.3 5.3" stroke-linecap="round"/></svg>',
plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
shuf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h3c4 0 6 10 10 10h5M3 17h3c1.6 0 2.8-1.5 4-3.4M14 10.4C15.2 8.5 16.4 7 18 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
skip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6l7 6-7 6M13 6l7 6-7 6"/></svg>',
ban:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/></svg>',
phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3" stroke-linecap="round"/></svg>',
trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 14v3M8 21h8M9 17h6v4H9z"/></svg>',
/* ikony gier */
gTabu:'<svg viewBox="0 0 96 96" fill="none"><path d="M14 22c0-6 5-10 11-10h46c6 0 11 4 11 10v30c0 6-5 10-11 10H45L28 76V62h-3c-6 0-11-4-11-10z" fill="#fff" fill-opacity=".22"/><path d="M14 22c0-6 5-10 11-10h46c6 0 11 4 11 10v30c0 6-5 10-11 10H45L28 76V62h-3c-6 0-11-4-11-10z" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle cx="48" cy="37" r="15" stroke="#fff" stroke-width="5"/><path d="M37 26l22 22" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',
gImp:'<svg viewBox="0 0 96 96" fill="none"><path d="M48 10c-18 0-28 14-28 32v38c4-4 8-4 12 0 4-4 8-4 12 0 4-4 8-4 12 0 4-4 8-4 12 0V42c0-18-10-32-28-32z" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M30 40c6-5 12-5 18 0 6-5 12-5 18 0v6c-6 5-12 5-18 0-6 5-12 5-18 0z" fill="#fff"/><circle cx="39" cy="43" r="3" fill="#6c4dff"/><circle cx="57" cy="43" r="3" fill="#6c4dff"/></svg>',
gTaj:'<svg viewBox="0 0 96 96" fill="none"><g stroke="#fff" stroke-width="4"><rect x="12" y="12" width="20" height="20" rx="4" fill="#e5383b"/><rect x="38" y="12" width="20" height="20" rx="4" fill="#fff" fill-opacity=".25"/><rect x="64" y="12" width="20" height="20" rx="4" fill="#fff" fill-opacity=".25"/><rect x="12" y="38" width="20" height="20" rx="4" fill="#fff" fill-opacity=".25"/><rect x="38" y="38" width="20" height="20" rx="4" fill="#111"/><rect x="64" y="38" width="20" height="20" rx="4" fill="#e5383b"/><rect x="12" y="64" width="20" height="20" rx="4" fill="#fff" fill-opacity=".25"/><rect x="38" y="64" width="20" height="20" rx="4" fill="#e5383b"/><rect x="64" y="64" width="20" height="20" rx="4" fill="#fff" fill-opacity=".25"/></g></svg>',
gCzo:'<svg viewBox="0 0 96 96" fill="none"><circle cx="48" cy="58" r="26" fill="#17140f" fill-opacity=".12" stroke="#17140f" stroke-width="5"/><rect x="22" y="14" width="52" height="28" rx="6" fill="#fff" stroke="#17140f" stroke-width="5"/><path d="M34 28h28" stroke="#17140f" stroke-width="5" stroke-linecap="round"/><circle cx="39" cy="60" r="3.5" fill="#17140f"/><circle cx="57" cy="60" r="3.5" fill="#17140f"/><path d="M39 70c6 4 12 4 18 0" stroke="#17140f" stroke-width="4.5" stroke-linecap="round"/></svg>',
mask:'<svg viewBox="0 0 96 96" fill="none"><path d="M48 10c-18 0-28 14-28 32v38c4-4 8-4 12 0 4-4 8-4 12 0 4-4 8-4 12 0 4-4 8-4 12 0V42c0-18-10-32-28-32z" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><path d="M30 40c6-5 12-5 18 0 6-5 12-5 18 0v6c-6 5-12 5-18 0-6 5-12 5-18 0z" fill="currentColor"/></svg>',
/* kategorie czółka */
paw:'<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="6" cy="10" rx="2" ry="2.6"/><ellipse cx="18" cy="10" rx="2" ry="2.6"/><ellipse cx="9.5" cy="5.5" rx="2" ry="2.6"/><ellipse cx="14.5" cy="5.5" rx="2" ry="2.6"/><path d="M12 11c-3 0-6 4.5-6 7 0 2 1.7 2.5 3 2.5 1.3 0 2-.6 3-.6s1.7.6 3 .6c1.3 0 3-.5 3-2.5 0-2.5-3-7-6-7z"/></svg>',
brief:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5h6v2M3 12h18"/></svg>',
food:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h18a9 9 0 01-18 0zM8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5"/></svg>',
film:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9h18M7 5l2 4M12 5l2 4M17 5l2 4"/></svg>',
star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/></svg>',
ball:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 7.5l4 3-1.5 4.5h-5L8 10.5zM12 3v4.5M21 10l-5 .5M18 19l-3.5-4M6 19l3.5-4M3 10l5 .5"/></svg>',
hand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 013 0V11M11 10V4a1.5 1.5 0 013 0v7M14 10.5V6a1.5 1.5 0 013 0v8c0 4-2.5 7-6.5 7-3 0-4.5-1.5-6-4L3 14a1.6 1.6 0 012.6-1.8L8 15"/></svg>',
pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
wand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L15 9M17 3v3M20 6h-3M20 11v2M13 3h-2M15 9l-1.5-1.5"/></svg>',
dice:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor"/></svg>',
mine:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M4 20V6a2 2 0 012-2h9l5 5v11z"/><path d="M14 4v5h6M8 14h8M8 17h5" stroke-linecap="round"/></svg>'
};

const GAMES={
 tabu:{name:'Tabu',c:'#ff4d2e',on:'#fff',ico:'gTabu',tag:'Opisz hasło bez zakazanych słów',min:'4+ osób, 2–4 drużyny'},
 impostor:{name:'Impostor',c:'#6c4dff',on:'#fff',ico:'gImp',tag:'Kto z was nie zna hasła?',min:'3–20 osób'},
 tajniacy:{name:'Tajniacy',c:'#2563eb',on:'#fff',ico:'gTaj',tag:'Kapitan, jedno słowo i liczba',min:'4+ osób, 2 drużyny'},
 czolko:{name:'Czółko',c:'#ffbf1f',on:'#17140f',ico:'gCzo',tag:'Telefon na czoło, zgaduj!',min:'2+ osób'}
};

/* ================= render, warstwy ================= */
let H={},CT=null,cur=null;
const stopTimer=()=>{if(CT){CT.stop();CT=null}};
function render(html,handlers={},after,opts={}){
  if(!opts.keepTimer)stopTimer();
  closeLayer();
  H=handlers;cur=handlers;app.innerHTML=html;window.scrollTo(0,0);app.scrollTop=0;
  if(after)after();
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const f=H[t.dataset.a];if(f){e.preventDefault();f(t,e)}});
const top=(title,o={})=>`<header class="top">${o.noBack?'':`<button class="ib" data-a="${o.back||'back'}" aria-label="${o.close?'Zakończ':'Wstecz'}">${o.close?I.x:I.back}</button>`}<h1>${esc(title)}</h1>${o.right||''}</header>`;

function closeLayer(){layer.innerHTML=''}
function sheet(html,handlers={},after){
  Object.assign(H,handlers,{_close:()=>closeLayer()});
  layer.innerHTML=`<div class="ov" data-ov><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  const ov=layer.firstChild;ov.addEventListener('click',e=>{if(e.target===ov)closeLayer()});
  ov.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const f=H[t.dataset.a];if(f){e.preventDefault();e.stopPropagation();f(t,e)}});
  if(after)after(ov);
}
function ask(text,{yes='Tak',no='Anuluj',danger=false,title=''}={}){
  return new Promise(res=>{
    layer.innerHTML=`<div class="ov dlg"><div class="sheet" role="alertdialog" aria-modal="true">${title?`<h3>${esc(title)}</h3>`:''}<p style="font-size:17px">${esc(text)}</p><div class="bar"><button class="btn" data-r="0">${esc(no)}</button><button class="btn pri" style="${danger?'--c:var(--bad)':''}" data-r="1">${esc(yes)}</button></div></div></div>`;
    layer.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{closeLayer();res(b.dataset.r==='1')});
    layer.firstChild.addEventListener('click',e=>{if(e.target===layer.firstChild){closeLayer();res(false)}});
  });
}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;layer.appendChild(d);setTimeout(()=>d.remove(),1900)}
function confetti(colors=PAL){const c=document.createElement('div');c.className='confetti';for(let i=0;i<70;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'vw';p.style.background=pick(colors);p.style.animationDuration=(1.8+Math.random()*1.8)+'s';p.style.animationDelay=Math.random()*.6+'s';p.style.transform=`rotate(${Math.random()*360}deg)`;c.appendChild(p)}(document.querySelector('.device')||document.body).appendChild(c);setTimeout(()=>c.remove(),4500)}

/* systemowy przycisk Wstecz (Android) */
try{history.pushState({e:1},'');window.addEventListener('popstate',()=>{try{history.pushState({e:1},'')}catch(e){}if(layer.innerHTML){closeLayer();return}if(H.back)H.back()})}catch(e){}

/* minutnik */
function Timer(sec,onTick,onEnd){
  let rem=sec*1000,last=0,id=null,lastWhole=Math.ceil(sec);
  const loop=()=>{const n=performance.now();rem-=n-last;last=n;
    const w=Math.ceil(rem/1000);if(w!==lastWhole){lastWhole=w;if(w<=5&&w>0){sfx.tick();vib(30)}}
    if(rem<=0){rem=0;stop();onTick(0);onEnd&&onEnd()}else onTick(rem/1000)};
  const start=()=>{if(id)return;last=performance.now();id=setInterval(loop,100);onTick(rem/1000)};
  const stop=()=>{clearInterval(id);id=null};
  return{start,stop,get rem(){return rem/1000},get running(){return!!id},add(s){rem+=s*1000}};
}
const fmt=s=>{s=Math.ceil(s);return s>=60?`${s/60|0}:${String(s%60).padStart(2,'0')}`:String(s)};
function bindClock(total){
  return rem=>{const c=document.getElementById('clk'),b=document.getElementById('tb');if(c){c.textContent=fmt(rem);c.classList.toggle('hot',rem<=10)}if(b){b.firstChild.style.width=(rem/total*100)+'%';b.classList.toggle('hot',rem<=10)}};
}
const clockHtml=`<div class="clock" id="clk"></div>`,barHtml=`<div class="tbar" id="tb"><i style="width:100%"></i></div>`;

/* wspólne UI */
const seg=(key,opts,val)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button data-a="seg" data-k="${key}" data-v="${v}" aria-pressed="${String(v)===String(val)}">${esc(l)}</button>`).join('')}</div>`;
const sw=(key,on)=>`<button class="sw" role="switch" data-a="sw" data-k="${key}" aria-checked="${!!on}" aria-label="przełącz"></button>`;
const stepper=(key,val)=>`<div class="step"><button data-a="stp" data-k="${key}" data-d="-1" aria-label="mniej">−</button><output id="o-${key}">${val}</output><button data-a="stp" data-k="${key}" data-d="1" aria-label="więcej">+</button></div>`;
const opt=(t,s,ctrl)=>`<div class="opt"><div class="l"><b>${t}</b>${s?`<span>${s}</span>`:''}</div>${ctrl}</div>`;
const gameStyle=(g,col)=>`style="--gc:${col||GAMES[g].c};--gon:${GAMES[g].on}"`;
function playerPicker(sel){
  if(!S.players.length)return `<div class="card empty">Nie masz jeszcze graczy.<br><button class="btn pri" style="margin-top:12px" data-a="addPl">${I.plus} Dodaj graczy</button></div>`;
  return `<div class="chips">${S.players.map(p=>`<button class="chip" data-a="tgPl" data-id="${p.id}" aria-pressed="${sel.includes(p.id)}">${esc(p.name)}</button>`).join('')}<button class="chip" data-a="addPl">${I.plus.replace('<svg','<svg width="18" height="18"')} Dodaj</button></div>`;
}
const pname=id=>(S.players.find(p=>p.id===id)||{}).name||'?';

/* ================= EKRAN GŁÓWNY ================= */
function home(){
  const card=(g,big)=>{const m=GAMES[g];const n=S.stats[g]||0;return `<button class="g${big?' big':''}" style="--gc:${m.c};--gon:${m.on}" data-a="open" data-g="${g}">${I[m.ico]}<b>${m.name}</b><small>${m.tag}</small><small>${m.min}${n?` · zagrane ${n}×`:''}</small></button>`};
  render(`<main class="scr">
  <div class="hero"><div class="logo">Gry na <span>ekipę</span></div><p>Cztery imprezowe klasyki na jednym telefonie. Podawajcie go w kółku.</p></div>
  <div class="games">${card('tabu')}${card('impostor')}${card('tajniacy')}${card('czolko')}</div>
  <div class="tabs">
   <button class="tile" data-a="players">${I.users}Gracze <span class="mute small">${S.players.length}</span></button>
   <button class="tile" data-a="decks">${I.deck}Moje talie <span class="mute small">${S.decks.length}</span></button>
   <button class="tile" data-a="settings">${I.gear}Ustawienia</button>
  </div>
  <p class="mute small" style="text-align:center;margin-top:22px">${countAll()} haseł w bazie · działa offline</p>
  </main>`,{
    open:t=>({tabu:tabuSetup,impostor:impSetup,tajniacy:tjSetup,czolko:czSetup})[t.dataset.g](),
    players:()=>playersScreen(home),decks:()=>decksScreen(),settings:settingsScreen
  });
}
function countAll(){
  let n=0;TABU.forEach(c=>n+=c.cards.trim().split('\n').length);CZOLKO.forEach(c=>n+=c.words.split(',').length);n+=TAJNIACY.length;IMPOSTOR.forEach(c=>n+=c.pairs.split(',').length*2);
  return n.toLocaleString('pl-PL');
}

/* ================= GRACZE ================= */
function playersScreen(back){
  const draw=()=>render(`<main class="scr">${top('Gracze')}
  <form class="field" id="f"><input id="nm" placeholder="Imię (lub kilka po przecinku)" autocomplete="off" enterkeyhint="done"><button class="btn pri" style="--c:var(--ink);--on:var(--bg)" aria-label="Dodaj">${I.plus}</button></form>
  <p class="mute small">Gracze są zapamiętani i dostępni we wszystkich grach.</p>
  <div class="list" style="margin-top:10px">${S.players.map(p=>`<div class="row">${av(p.name)}<span class="nm">${esc(p.name)}</span><button class="ib" data-a="ren" data-id="${p.id}" aria-label="Zmień imię"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><button class="ib" data-a="del" data-id="${p.id}" aria-label="Usuń">${I.trash}</button></div>`).join('')||'<div class="empty">Dodaj osoby, które grają. Potrzebne m.in. w Impostorze.</div>'}</div>
  <div class="dock"><button class="btn pri wide" style="--c:var(--ink);--on:var(--bg)" data-a="back">Gotowe</button></div></main>`,{
    back:()=>back(),
    del:t=>{S.players=S.players.filter(p=>p.id!==t.dataset.id);save('players');draw()},
    ren:t=>{const p=S.players.find(x=>x.id===t.dataset.id);sheet(`<h3>Zmień imię</h3><form id="rf" class="field"><input id="rn" class="input" maxlength="18" value="${esc(p.name)}"></form><div class="bar"><button class="btn" data-a="_close">Anuluj</button><button class="btn pri" style="--c:var(--ink);--on:var(--bg)" data-a="rok">Zapisz</button></div>`,{rok:()=>{const v=document.getElementById('rn').value.trim();if(v){p.name=v;save('players')}draw()}},()=>{const i=document.getElementById('rn');i.focus();i.select();document.getElementById('rf').onsubmit=e=>{e.preventDefault();H.rok()}})}
  },()=>{const f=document.getElementById('f'),i=document.getElementById('nm');f.onsubmit=e=>{e.preventDefault();addPlayers(i.value);i.value='';draw();setTimeout(()=>document.getElementById('nm').focus(),30)}});
  draw();
}
function addPlayers(txt){
  const names=txt.split(/[,\n]/).map(s=>s.trim()).filter(Boolean);
  for(const n of names){if(S.players.some(p=>p.name.toLowerCase()===n.toLowerCase())){toast(`${n} już jest na liście`);continue}S.players.push({id:uid(),name:n.slice(0,18)})}
  save('players');
}
function quickAdd(onDone){
  sheet(`<h3>Dodaj graczy</h3><p class="mute small">Wpisz imiona – możesz kilka naraz, po przecinku.</p><form id="qf"><input id="qn" class="input" placeholder="np. Ania, Bartek, Kasia" autocomplete="off"></form><div class="bar"><button class="btn" data-a="_close">Anuluj</button><button class="btn pri" style="--c:var(--ink);--on:var(--bg)" data-a="qok">Dodaj</button></div>`,
  {qok:()=>{const v=document.getElementById('qn').value;const before=S.players.length;addPlayers(v);closeLayer();onDone(S.players.slice(before).map(p=>p.id))}},
  ()=>{const i=document.getElementById('qn');i.focus();document.getElementById('qf').onsubmit=e=>{e.preventDefault();H.qok()}});
}

/* ================= USTAWIENIA ================= */
function settingsScreen(){
  const draw=()=>render(`<main class="scr">${top('Ustawienia')}
  <div class="card">
  ${opt('Dźwięki','Sygnały końca czasu i odpowiedzi',sw('sound',S.settings.sound))}
  ${opt('Wibracje','Na telefonach z Androidem',sw('vib',S.settings.vib))}
  ${opt('Ekran nie gaśnie','W trakcie rundy',sw('wake',S.settings.wake))}
  </div>
  <h2>Statystyki</h2>
  <div class="card">${Object.keys(GAMES).map(g=>opt(GAMES[g].name,'',`<b>${S.stats[g]||0}× </b>`)).join('')}</div>
  <h2>Na ekran główny</h2>
  <div class="card"><p>Dodaj grę do ekranu telefonu, żeby działała jak aplikacja, także bez internetu: w Safari <b>Udostępnij → Do ekranu początkowego</b>, w Chrome <b>⋮ → Zainstaluj aplikację</b>.</p>${installEvt?'<button class="btn pri wide" style="--c:var(--ink);--on:var(--bg);margin-top:10px" data-a="inst">Zainstaluj teraz</button>':''}</div>
  <div class="bar" style="margin-top:24px"><button class="btn ghost" data-a="reset">Wyczyść wszystkie dane</button></div>
  </main>`,{
    back:home,
    sw:t=>{S.settings[t.dataset.k]=!S.settings[t.dataset.k];save('settings');t.setAttribute('aria-checked',S.settings[t.dataset.k]);sfx.tap()},
    inst:async()=>{try{installEvt.prompt();await installEvt.userChoice}catch(e){}installEvt=null;draw()},
    reset:async()=>{if(await ask('Usunąć graczy, własne talie, ustawienia i statystyki z tego telefonu?',{yes:'Wyczyść',danger:true})){['players','settings','decks','stats','cfg'].forEach(k=>store.set(k,null));S.players=[];S.decks=[];S.stats={};S.cfg={};S.settings={sound:true,vib:true,wake:true};save('players','decks','stats','cfg','settings');toast('Wyczyszczono');draw()}}
  });
  draw();
}
let installEvt=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});

/* ================= WŁASNE TALIE ================= */
const DECK_HELP={
 tabu:'Jedna karta w linii: HASŁO: zakazane, zakazane, zakazane',
 czolko:'Jedno hasło w linii (albo po przecinku)',
 impostor:'Jedno hasło w linii. Opcjonalnie podobne słowo po ukośniku: Kawa / Herbata',
 tajniacy:'Pojedyncze słowa, jedno w linii (min. 25 w sumie z bazą)'
};
function parseDeck(d){
  const lines=d.text.split(/\n/).map(s=>s.trim()).filter(Boolean);
  if(d.game==='tabu')return lines.map(l=>{const m=l.split(/[:|]/);return{w:m[0].trim(),f:(m[1]||'').split(',').map(s=>s.trim()).filter(Boolean).slice(0,6),cat:d.name}}).filter(c=>c.w);
  if(d.game==='impostor')return lines.map(l=>l.split('/').map(s=>s.trim())).filter(p=>p[0]);
  return lines.flatMap(l=>l.split(',')).map(s=>s.trim()).filter(Boolean);
}
const decksFor=g=>S.decks.filter(d=>d.game===g&&parseDeck(d).length);
function decksScreen(){
  render(`<main class="scr">${top('Moje talie')}
  <p class="mute">Własne hasła: wspólne żarty, imiona znajomych, tematy na wieczór. Pojawią się jako kategoria „Moje” w wybranej grze.</p>
  <div class="list" style="margin-top:12px">${S.decks.map(d=>`<button class="row" style="cursor:pointer;text-align:left;font:inherit" data-a="edit" data-id="${d.id}"><span class="av" style="background:${GAMES[d.game].c};color:${GAMES[d.game].on}">${I.mine.replace('<svg','<svg width="20" height="20"')}</span><span class="nm">${esc(d.name)}<br><span class="mute small">${GAMES[d.game].name} · ${parseDeck(d).length} haseł</span></span></button>`).join('')||'<div class="empty">Nie masz jeszcze własnych talii.</div>'}</div>
  <div class="dock"><button class="btn pri wide" style="--c:var(--ink);--on:var(--bg)" data-a="new">${I.plus} Nowa talia</button></div></main>`,{
    back:home,new:()=>deckEdit({id:uid(),name:'',game:'czolko',text:'',_new:true}),
    edit:t=>deckEdit(Object.assign({},S.decks.find(d=>d.id===t.dataset.id)))
  });
}
function deckEdit(d){
  const draw=()=>render(`<main class="scr">${top(d._new?'Nowa talia':'Edytuj talię',{right:d._new?'':`<button class="ib" data-a="del" aria-label="Usuń talię">${I.trash}</button>`})}
  <h2 style="margin-top:6px">Do gry</h2>${seg('game',Object.keys(GAMES).map(g=>[g,GAMES[g].name]),d.game)}
  <h2>Nazwa</h2><input id="dn" class="input" maxlength="28" placeholder="np. Nasza ekipa" value="${esc(d.name)}">
  <h2>Hasła</h2><p class="mute small" id="hlp">${DECK_HELP[d.game]}</p>
  <textarea id="dt" class="input" rows="10" placeholder="${d.game==='tabu'?'Grill u Marka: kiełbasa, ogród, sąsiad, lato':'Wpisz hasła…'}">${esc(d.text)}</textarea>
  <p class="mute small" id="cnt"></p>
  <div class="dock"><button class="btn pri wide" style="--c:var(--ink);--on:var(--bg)" data-a="save">Zapisz talię</button></div></main>`,{
    back:decksScreen,
    seg:t=>{d.text=document.getElementById('dt').value;d.name=document.getElementById('dn').value;d.game=t.dataset.v;draw()},
    save:()=>{d.name=document.getElementById('dn').value.trim()||'Moja talia';d.text=document.getElementById('dt').value;const n=parseDeck(d).length;if(!n){toast('Dodaj choć jedno hasło');return}delete d._new;const i=S.decks.findIndex(x=>x.id===d.id);if(i>=0)S.decks[i]=d;else S.decks.push(d);save('decks');toast(`Zapisano ${n} haseł`);decksScreen()},
    del:async()=>{if(await ask(`Usunąć talię „${d.name}”?`,{yes:'Usuń',danger:true})){S.decks=S.decks.filter(x=>x.id!==d.id);save('decks');decksScreen()}}
  },()=>{const ta=document.getElementById('dt'),c=document.getElementById('cnt');const up=()=>{c.textContent=`${parseDeck({game:d.game,text:ta.value,name:''}).length} haseł`};ta.oninput=up;up()});
  draw();
}

/* ================= JAK GRAĆ ================= */
const RULES={
tabu:`<h3>Tabu</h3><ol><li>Dzielicie się na drużyny. W każdej turze jedna osoba <b>objaśnia</b>, reszta jej drużyny zgaduje.</li><li>Na karcie jest hasło i <b>5 zakazanych słów</b>. Nie wolno ich mówić – ani hasła, ani jego części, ani tłumaczeń.</li><li>Nie wolno pokazywać, rysować ani mówić „brzmi jak…”.</li><li>Przeciwna drużyna pilnuje zakazanych słów i woła „Tabu!”.</li><li><b>Zgadnięte</b> +1, <b>Tabu</b> −1, <b>Pomiń</b> według ustawień.</li><li>Gesty: przesuń kartę w prawo = zgadnięte, w lewo = pomiń.</li><li>Wygrywa drużyna, która pierwsza dobije do celu – runda zawsze kończy się, gdy zagrają wszystkie drużyny.</li></ol>`,
impostor:`<h3>Impostor</h3><ol><li>Każdy po kolei bierze telefon i <b>przytrzymuje kartę</b>, żeby zobaczyć swoje hasło.</li><li>Wszyscy znają to samo hasło – oprócz <b>impostora</b>.</li><li>Po kolei każdy mówi <b>jedno słowo</b> kojarzące się z hasłem. Nie za oczywiste (impostor zgadnie), nie za dziwne (wyjdziesz na impostora).</li><li>Po rundzie skojarzeń dyskutujecie i <b>głosujecie</b>, kogo wyrzucić.</li><li>Złapany impostor ma ostatnią szansę: jeśli zgadnie hasło, i tak wygrywa.</li><li>Tryb <b>Podobne słowo</b>: impostor dostaje inne, podobne hasło i nawet nie wie, że jest impostorem.</li></ol>`,
tajniacy:`<h3>Tajniacy</h3><ol><li>Dwie drużyny: Czerwoni i Niebiescy. Każda ma <b>kapitana</b>.</li><li>Na planszy jest 25 słów. Tylko kapitanowie widzą <b>klucz</b>: które słowa należą do której drużyny, które są neutralne, a które to <b>zabójca</b>.</li><li>Kapitan podaje <b>jedno słowo i liczbę</b>, np. „Woda 3” – ile słów z planszy z tym się łączy.</li><li>Drużyna odkrywa karty. Mogą zgadywać o jedną więcej niż liczba.</li><li>Trafienie w neutralne lub cudze kończy turę. <b>Zabójca</b> = natychmiastowa przegrana.</li><li>Wygrywa drużyna, która pierwsza odkryje wszystkich swoich agentów.</li><li>Na jednym telefonie: kapitan ogląda klucz, gdy reszta się odwraca.</li></ol>`,
czolko:`<h3>Czółko</h3><ol><li>Wybierz kategorię i przyłóż telefon do czoła, <b>ekranem do znajomych</b>.</li><li>Znajomi opisują hasło, pokazują albo nucą – bez mówienia go.</li><li><b>Pochyl telefon w dół</b> (ekran do podłogi), gdy zgadniesz.</li><li><b>Odchyl w górę</b> (ekran do sufitu), żeby spasować.</li><li>Bez czujnika ruchu: dotknij prawej połowy ekranu = dobrze, lewej = pas.</li><li>Masz ograniczony czas – zgadnij jak najwięcej!</li></ol>`
};
const howTo=g=>sheet(RULES[g]+`<button class="btn pri wide" style="--c:${GAMES[g].c};--on:${GAMES[g].on};margin-top:10px" data-a="_close">Jasne!</button>`);
const infoBtn=`<button class="ib" data-a="rules" aria-label="Zasady">${I.info}</button>`;

async function quitGame(after=home){if(await ask('Zakończyć grę? Wynik tej rozgrywki przepadnie.',{yes:'Zakończ',danger:true})){wake(false);after()}}

/* =====================================================================
   TABU
===================================================================== */
const TEAM_COL=['#ff4d2e','#2563eb','#14a05a','#db2777'];
const TEAM_NAMES=['Gaduły','Mózgowcy','Tygrysy','Kaktusy','Pierogi','Jednorożce','Sowy','Rakiety','Kangury','Ziemniaki','Pingwiny','Petardy'];
let T=null;
function tabuSetup(){
  const c=cfg('tabu',{time:60,target:30,skip:0,skipLim:-1,teams:2,cats:TABU.map(x=>x.id),sel:S.players.map(p=>p.id)});
  syncSel(c);
  let teams=null;
  const mkTeams=(shuf)=>{const names=shuffle(TEAM_NAMES);const ids=shuf?shuffle(c.sel):c.sel.slice();teams=Array.from({length:c.teams},(_,i)=>({name:(teams&&teams[i]&&!shuf?teams[i].name:names[i]),color:TEAM_COL[i],players:[],score:0,turn:0,stats:{}}));ids.forEach((id,i)=>teams[i%c.teams].players.push(id))};
  mkTeams(true);
  const cats=[...TABU.map(x=>({id:x.id,name:x.name,n:x.cards.trim().split('\n').length,lvl:x.lvl})),...decksFor('tabu').map(d=>({id:'d:'+d.id,name:'Moje: '+d.name,n:parseDeck(d).length,lvl:0}))];
  const lv=['','łatwe','średnie','trudne'];
  const draw=()=>{save('cfg');render(`<main class="scr game" ${gameStyle('tabu')}>${top('Tabu',{right:infoBtn})}
  <h2 style="margin-top:4px">Drużyny</h2>${seg('teams',[[2,'2'],[3,'3'],[4,'4']],c.teams)}
  <h2>Kto gra</h2>${playerPicker(c.sel)}
  ${c.sel.length?`<div style="display:grid;gap:10px;margin-top:14px">${teams.map((t,i)=>`<div class="team" style="--tc:${t.color}"><div class="hd"><span class="dot"></span><input data-ti="${i}" value="${esc(t.name)}" maxlength="16" aria-label="Nazwa drużyny"></div><div class="pl">${t.players.map(id=>`<button data-a="mv" data-id="${id}" title="Przenieś do następnej drużyny">${esc(pname(id))}</button>`).join('')||'<span class="mute small">Brak graczy</span>'}</div></div>`).join('')}</div>
  <div class="bar"><button class="btn ghost" data-a="shuf">${I.shuf} Losuj składy</button></div><p class="mute small">Dotknij imienia, żeby przenieść gracza do innej drużyny.</p>`:'<p class="mute small">Możesz grać bez imion – wtedy drużyny same ustalają, kto objaśnia.</p>'}
  <h2>Kategorie</h2><div class="chips">${cats.map(k=>`<button class="chip" data-a="cat" data-id="${k.id}" aria-pressed="${c.cats.includes(k.id)}">${esc(k.name)} <span class="n">${k.n}${k.lvl?' · '+lv[k.lvl]:''}</span></button>`).join('')}</div>
  <h2>Zasady</h2><div class="card">
  ${opt('Czas tury','',seg('time',[[45,'45 s'],[60,'60 s'],[90,'90 s'],[120,'2 min']],c.time))}
  ${opt('Gramy do','punktów',seg('target',[[20,'20'],[30,'30'],[50,'50']],c.target))}
  ${opt('Kara za pominięcie','',seg('skip',[[0,'0'],[1,'−1']],c.skip))}
  ${opt('Limit pominięć','na turę',seg('skipLim',[[-1,'∞'],[3,'3'],[5,'5']],c.skipLim))}
  </div>
  <div class="dock"><button class="btn pri wide" data-a="go" ${c.cats.length?'':'disabled'}>${I.play} Zaczynamy</button></div></main>`,{
    back:home,rules:()=>howTo('tabu'),
    seg:t=>{const k=t.dataset.k,v=+t.dataset.v;c[k]=v;if(k==='teams')mkTeams(true);draw()},
    cat:t=>{const id=t.dataset.id;c.cats=c.cats.includes(id)?c.cats.filter(x=>x!==id):[...c.cats,id];draw()},
    tgPl:t=>{const id=t.dataset.id;c.sel=c.sel.includes(id)?c.sel.filter(x=>x!==id):[...c.sel,id];mkTeams(true);draw()},
    addPl:()=>quickAdd(ids=>{c.sel.push(...ids);(c.known=c.known||[]).push(...ids);mkTeams(true);draw()}),
    shuf:()=>{mkTeams(true);sfx.tap();draw()},
    mv:t=>{const id=t.dataset.id;const i=teams.findIndex(x=>x.players.includes(id));teams[i].players=teams[i].players.filter(x=>x!==id);teams[(i+1)%teams.length].players.push(id);draw()},
    go:()=>{
      if(c.sel.length&&teams.some(t=>t.players.length<2)){ask('Każda drużyna potrzebuje min. 2 osób (jedna objaśnia, reszta zgaduje). Grać mimo to?',{yes:'Gramy'}).then(ok=>ok&&startTabu(c,teams));return}
      startTabu(c,teams);
    }
  },()=>document.querySelectorAll('[data-ti]').forEach(inp=>inp.oninput=()=>{teams[+inp.dataset.ti].name=inp.value}))};
  draw();
}
function tabuDeck(c){
  const out=[];
  TABU.filter(x=>c.cats.includes(x.id)).forEach(x=>x.cards.trim().split('\n').forEach(l=>{const[w,f]=l.split('|');out.push({w:w.trim(),f:f.split(',').map(s=>s.trim()),cat:x.name})}));
  S.decks.filter(d=>d.game==='tabu'&&c.cats.includes('d:'+d.id)).forEach(d=>out.push(...parseDeck(d)));
  return shuffle(out);
}
function startTabu(c,teams){
  teams.forEach(t=>{t.name=t.name.trim()||'Drużyna';t.score=0;t.turn=0});
  T={c,teams,deck:tabuDeck(c),cur:0,round:1,turns:0,best:{}};
  bump('tabu');tabuIntro();
}
function tabuNext(){if(!T.deck.length)T.deck=tabuDeck(T.c);return T.deck.pop()}
function tabuIntro(){
  const t=T.teams[T.cur];const ex=t.players.length?t.players[t.turn%t.players.length]:null;
  const guess=t.players.filter(id=>id!==ex).map(pname);
  render(`<main class="scr game" ${gameStyle('tabu',t.color)}>${top(`Runda ${T.round}`,{close:1,right:scoreMini()})}
  <div class="hand"><span class="mute">Kolej drużyny</span><div class="big" style="color:${t.color}">${esc(t.name)}</div>
  <div class="ring">${I.phone.replace('<svg','<svg width="70" height="70"')}</div>
  ${ex?`<p style="font-size:19px">Telefon bierze <b>${esc(pname(ex))}</b> i objaśnia.</p>${guess.length?`<p class="mute">Zgadują: ${guess.map(esc).join(', ')}</p>`:''}`:'<p style="font-size:19px">Wybierzcie, kto objaśnia, i podajcie mu telefon.</p>'}
  <p class="mute small">Pozostałe drużyny pilnują zakazanych słów.</p></div>
  <div class="dock"><button class="btn pri wide" data-a="go">Start · ${T.c.time} s</button></div></main>`,{back:()=>quitGame(),go:()=>countdown(tabuPlay,t.color)});
}
const scoreMini=()=>`<div style="display:flex;gap:6px">${T.teams.map(t=>`<span style="background:${t.color};color:#fff;border-radius:10px;padding:4px 9px;font:900 15px var(--fd)">${t.score}</span>`).join('')}</div>`;
function countdown(next,color){
  wake(true);let n=3;
  const step=()=>{if(n===0){next();return}render(`<main class="scr game" style="--gc:${color||'var(--ink)'}"><div class="hand"><div class="count" key="${n}">${n}</div><p class="mute">Przygotuj się…</p></div></main>`,{back:()=>{}},null);beep(n===1?880:660,.12,'triangle');vib(40);n--;setTimeout(step,850)};
  step();
}
function tabuPlay(){
  const t=T.teams[T.cur];const res=[];let card=tabuNext();let skips=0;let paused=false;
  const pts=()=>res.reduce((a,r)=>a+(r.s==='ok'?1:r.s==='bad'?-1:-T.c.skip),0);
  const skipLeft=()=>T.c.skipLim<0?'∞':Math.max(0,T.c.skipLim-skips);
  const html=()=>`<main class="scr game" ${gameStyle('tabu',t.color)}>
  <div class="hud"><button class="ib" data-a="pause" aria-label="Pauza">${I.pause}</button><div class="who">${esc(t.name)}<small id="pts">Punkty w turze: ${pts()}</small></div>${clockHtml}</div>${barHtml}
  <div class="tcard" id="card"></div>
  <div class="live"><span>← pomiń</span><span id="sk">Pominięcia: ${skipLeft()}</span><span>zgadnięte →</span></div>
  <div class="acts" style="margin-top:10px"><button class="btn b-bad" data-a="bad">${I.ban}Tabu<small>−1</small></button><button class="btn" data-a="skip" id="skb">${I.skip}Pomiń<small>${T.c.skip?'−1':'0'}</small></button><button class="btn b-ok" data-a="ok">${I.check}Zgadnięte<small>+1</small></button></div></main>`;
  const showCard=()=>{const el=document.getElementById('card');el.className='tcard';el.innerHTML=`<div class="w">${esc(card.w)}</div><ul>${card.f.map(f=>`<li>${esc(f)}</li>`).join('')}</ul><div class="tcat">${esc(card.cat)}</div>`;
    document.getElementById('pts').textContent=`Punkty w turze: ${pts()}`;document.getElementById('sk').textContent=`Pominięcia: ${skipLeft()}`;
    document.getElementById('skb').disabled=T.c.skipLim>=0&&skips>=T.c.skipLim};
  let busy=false;
  const act=(s,dir)=>{if(busy||paused)return;if(s==='skip'&&T.c.skipLim>=0&&skips>=T.c.skipLim){toast('Limit pominięć wyczerpany');return}
    busy=true;res.push({w:card.w,s});if(s==='skip')skips++;
    ({ok:sfx.ok,skip:sfx.skip,bad:sfx.bad})[s]();vib(s==='bad'?[60,40,60]:25);
    const el=document.getElementById('card');el.classList.add(dir);setTimeout(()=>{card=tabuNext();busy=false;showCard()},180)};
  const end=()=>{sfx.end();vib([200,100,200]);res.push({w:card.w,s:'skip',last:1});wake(false);tabuSummary(res)};
  render(html(),{
    back:()=>H.pause(),
    ok:()=>act('ok','out-r'),skip:()=>act('skip','out-l'),bad:()=>act('bad','out-d'),
    pause:()=>{paused=true;CT.stop();sheet(`<h3>Pauza</h3><p class="mute">Czas stoi. Karta jest ukryta.</p><div style="display:grid;gap:10px;margin-top:14px"><button class="btn pri wide" data-a="resume" style="--c:${t.color}">${I.play} Wznów</button><button class="btn wide" data-a="rules2">Zasady</button><button class="btn ghost wide" data-a="quit">Zakończ grę</button></div>`,{resume:()=>{closeLayer();paused=false;CT.start()},rules2:()=>howTo('tabu'),quit:()=>quitGame()});document.getElementById('card').style.visibility='hidden';
      const ov=layer.firstChild;ov.addEventListener('click',e=>{if(e.target===ov){paused=false;CT&&CT.start()}});
      const obs=new MutationObserver(()=>{if(!layer.innerHTML){obs.disconnect();const c=document.getElementById('card');if(c)c.style.visibility='';if(paused){paused=false;CT&&CT.start()}}});obs.observe(layer,{childList:true});}
  },()=>{showCard();
    CT=Timer(T.c.time,bindClock(T.c.time),end);CT.start();
    // gesty przesunięcia
    const el=document.getElementById('card');let x0=null,dx=0;
    el.addEventListener('pointerdown',e=>{x0=e.clientX;dx=0;el.style.transition='none'});
    el.addEventListener('pointermove',e=>{if(x0==null)return;dx=e.clientX-x0;el.style.transform=`translateX(${dx}px) rotate(${dx/20}deg)`});
    const up=()=>{if(x0==null)return;el.style.transition='';el.style.transform='';x0=null;if(dx>90)act('ok','out-r');else if(dx<-90)act('skip','out-l');dx=0};
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up);
  },{keepTimer:false});
}
function tabuSummary(res){
  const t=T.teams[T.cur];const ex=t.players.length?t.players[t.turn%t.players.length]:null;
  const val=r=>r.s==='ok'?1:r.s==='bad'?-1:(r.last?0:-T.c.skip);
  const cyc={ok:'skip',skip:'bad',bad:'ok'},lab={ok:'Zgadnięte',skip:'Pominięte',bad:'Tabu'};
  const draw=()=>{const sum=res.reduce((a,r)=>a+val(r),0);render(`<main class="scr game" ${gameStyle('tabu',t.color)}>${top('Koniec czasu!',{close:1})}
  <div class="card" style="text-align:center"><div class="mute">${esc(t.name)} zdobywa</div><div class="win" style="color:${t.color}">${sum>0?'+':''}${sum}</div></div>
  <h2>Sprawdź wynik <span class="mute small">(dotknij, by zmienić)</span></h2>
  <div class="list">${res.map((r,i)=>`<button class="res" data-a="cy" data-i="${i}"><span class="w">${esc(r.w)}${r.last?' <span class="mute small">· ostatnia karta</span>':''}</span><span class="tag t-${r.s}">${lab[r.s]}</span></button>`).join('')||'<div class="empty">Brak kart w tej turze.</div>'}</div>
  <div class="dock"><button class="btn pri wide" data-a="ok">Zatwierdź wynik</button></div></main>`,{
    back:()=>quitGame(),cy:x=>{const r=res[+x.dataset.i];r.s=cyc[r.s];sfx.tap();draw()},
    ok:()=>{t.score+=sum;if(ex){T.best[ex]=(T.best[ex]||0)+res.filter(r=>r.s==='ok').length}t.turn++;T.turns++;
      const endRound=T.cur===T.teams.length-1;
      if(endRound){const top=Math.max(...T.teams.map(x=>x.score));if(top>=T.c.target){const w=T.teams.filter(x=>x.score===top);if(w.length===1){tabuEnd(w[0]);return}}T.round++}
      T.cur=(T.cur+1)%T.teams.length;tabuStandings();}
  })};
  draw();
}
function tabuStandings(){
  const sorted=[...T.teams].sort((a,b)=>b.score-a.score);const next=T.teams[T.cur];
  render(`<main class="scr game" ${gameStyle('tabu')}>${top('Tabela',{close:1})}
  <div class="score">${sorted.map((t,i)=>`<div class="sr${i===0&&t.score>0?' lead':''}" style="--c:${t.color}"><span class="dot" style="--tc:${t.color}"></span><b>${esc(t.name)}</b><span class="pt">${t.score}</span></div>`).join('')}</div>
  <p class="mute" style="margin-top:12px">Gramy do ${T.c.target} pkt · runda ${T.round}${sorted[0].score>=T.c.target?' · dogrywka – remis na prowadzeniu':''}</p>
  <div class="dock"><button class="btn pri wide" style="--c:${next.color}" data-a="go">Dalej: ${esc(next.name)}</button></div></main>`,{back:()=>quitGame(),go:tabuIntro});
}
function tabuEnd(w){
  sfx.win();confetti([w.color,'#ffbf1f','#fff']);
  const mvp=Object.entries(T.best).sort((a,b)=>b[1]-a[1])[0];
  render(`<main class="scr game" ${gameStyle('tabu',w.color)}>${top('Koniec gry',{close:1})}
  <div class="hand"><div style="color:${w.color}">${I.trophy.replace('<svg','<svg class="big-ico"')}</div><div class="win">Wygrywają<br><span style="color:${w.color}">${esc(w.name)}</span></div>
  ${mvp?`<p>Najlepiej objaśniał(a): <b>${esc(pname(mvp[0]))}</b> · ${mvp[1]} ${plural(mvp[1],'hasło','hasła','haseł')}</p>`:''}</div>
  <div class="score">${[...T.teams].sort((a,b)=>b.score-a.score).map(t=>`<div class="sr"><span class="dot" style="--tc:${t.color}"></span><b>${esc(t.name)}</b><span class="pt">${t.score}</span></div>`).join('')}</div>
  <div class="bar"><button class="btn" data-a="back">Menu</button><button class="btn pri" data-a="again">Rewanż</button></div></main>`,{back:home,again:()=>startTabu(T.c,T.teams)});
}

/* =====================================================================
   IMPOSTOR
===================================================================== */
let P=null;
const IMP_MODES=[['classic','Klasyczny'],['hint','Kategoria'],['under','Podobne']];
const IMP_DESC={classic:'Impostor nie zna hasła ani kategorii.',hint:'Impostor zna tylko kategorię.',under:'Impostor dostaje podobne hasło i nie wie, że jest impostorem.'};
function impSetup(){
  const c=cfg('impostor',{imps:1,mode:'hint',time:180,know:false,cats:IMPOSTOR.map(x=>x.id),sel:S.players.map(p=>p.id)});
  syncSel(c);
  const cats=[...IMPOSTOR.map(x=>({id:x.id,name:x.name,n:x.pairs.split(',').length})),...decksFor('impostor').map(d=>({id:'d:'+d.id,name:'Moje: '+d.name,n:parseDeck(d).length}))];
  const draw=()=>{const maxI=Math.max(1,Math.floor((c.sel.length-1)/2));c.imps=clamp(c.imps,1,maxI);save('cfg');
  render(`<main class="scr game" ${gameStyle('impostor')}>${top('Impostor',{right:infoBtn})}
  <h2 style="margin-top:4px">Kto gra <span class="mute small">${c.sel.length} ${plural(c.sel.length,'osoba','osoby','osób')}</span></h2>${playerPicker(c.sel)}
  <h2>Tryb</h2>${seg('mode',IMP_MODES,c.mode)}<p class="mute small">${IMP_DESC[c.mode]}</p>
  <h2>Kategorie</h2><div class="chips">${cats.map(k=>`<button class="chip" data-a="cat" data-id="${k.id}" aria-pressed="${c.cats.includes(k.id)}">${esc(k.name)} <span class="n">${k.n}</span></button>`).join('')}</div>
  <h2>Ustawienia</h2><div class="card">
  ${opt('Liczba impostorów',`maks. ${maxI} przy ${c.sel.length} osobach`,stepper('imps',c.imps))}
  ${opt('Czas na dyskusję','',seg('time',[[0,'bez'],[120,'2 min'],[180,'3 min'],[300,'5 min']],c.time))}
  ${c.mode!=='under'?opt('Impostorzy się znają','Przy 2+ impostorach',sw('know',c.know)):''}
  </div>
  <div class="dock"><button class="btn pri wide" data-a="go" ${c.sel.length>=3&&c.cats.length?'':'disabled'}>${c.sel.length<3?'Potrzeba min. 3 graczy':I.play+' Rozdaj karty'}</button></div></main>`,{
    back:home,rules:()=>howTo('impostor'),
    seg:t=>{const k=t.dataset.k;c[k]=k==='mode'?t.dataset.v:+t.dataset.v;draw()},
    sw:t=>{c.know=!c.know;draw()},
    stp:t=>{c.imps+=+t.dataset.d;draw()},
    cat:t=>{const id=t.dataset.id;c.cats=c.cats.includes(id)?c.cats.filter(x=>x!==id):[...c.cats,id];draw()},
    tgPl:t=>{const id=t.dataset.id;c.sel=c.sel.includes(id)?c.sel.filter(x=>x!==id):[...c.sel,id];draw()},
    addPl:()=>quickAdd(ids=>{c.sel.push(...ids);(c.known=c.known||[]).push(...ids);draw()}),
    go:()=>{P={c,score:Object.fromEntries(c.sel.map(id=>[id,0])),rounds:0,used:new Set()};impRound()}
  })};
  draw();
}
function impPair(c){
  const pool=[];
  IMPOSTOR.filter(x=>c.cats.includes(x.id)).forEach(x=>x.pairs.split(',').forEach(p=>{const[a,b]=p.split('/').map(s=>s.trim());pool.push({a,b,cat:x.name})}));
  S.decks.filter(d=>d.game==='impostor'&&c.cats.includes('d:'+d.id)).forEach(d=>{const ps=parseDeck(d);ps.forEach(p=>pool.push({a:p[0],b:p[1]||pick(ps.filter(q=>q[0]!==p[0]).map(q=>q[0]))||p[0],cat:d.name}))});
  let fresh=pool.filter(p=>!P.used.has(p.a));if(!fresh.length){P.used.clear();fresh=pool}
  const p=pick(fresh);P.used.add(p.a);
  return Math.random()<.5?{word:p.a,sim:p.b,cat:p.cat}:{word:p.b,sim:p.a,cat:p.cat};
}
function impRound(){
  const c=P.c;const order=shuffle(c.sel);const imps=shuffle(c.sel).slice(0,c.imps);
  const civ=order.filter(id=>!imps.includes(id));
  const start=c.mode==='classic'?pick(civ):pick(order);
  const p=impPair(c);
  P.r={...p,order,imps,alive:c.sel.slice(),start,dir:Math.random()<.5?1:-1,idx:0,elim:[],guessed:false};
  P.rounds++;bump('impostor');impHand();
}
function impHand(){
  const r=P.r;const id=r.order[r.idx];
  render(`<main class="scr game" ${gameStyle('impostor')}>${top(`Karta ${r.idx+1} z ${r.order.length}`,{close:1})}
  <div class="hand"><span class="mute">Podaj telefon do</span><div class="big">${esc(pname(id))}</div>
  <div class="ring">${av(pname(id)).replace('class="av"','class="av" style="width:120px;height:120px;font-size:52px;background:'+colorOf(pname(id))+'"')}</div>
  <p class="mute">Tylko ${esc(pname(id))} może patrzeć na ekran.</p></div>
  <div class="dock"><button class="btn pri wide" data-a="me">To ja – pokaż moją kartę</button></div></main>`,{back:()=>quitGame(),me:impReveal});
}
function impReveal(){
  const r=P.r,c=P.c;const id=r.order[r.idx];const isImp=r.imps.includes(id);
  let inner;
  if(isImp&&c.mode!=='under'){
    const mates=c.know&&r.imps.length>1?r.imps.filter(x=>x!==id).map(pname):[];
    inner=`<div style="color:var(--imp)">${I.mask.replace('<svg','<svg width="96" height="96"')}</div><div class="k">Jesteś impostorem</div><div>${c.mode==='hint'?`Kategoria: <b>${esc(r.cat)}</b>`:'Nie znasz hasła. Słuchaj i udawaj.'}</div>${mates.length?`<div class="small">Twoi wspólnicy: <b>${mates.map(esc).join(', ')}</b></div>`:''}`;
  }else{
    const w=isImp?r.sim:r.word;
    inner=`<div class="small" style="opacity:.75">Twoje hasło</div><div class="k">${esc(w)}</div>${c.mode==='under'?'':`<div class="small" style="opacity:.75">Kategoria: ${esc(r.cat)}</div>`}`;
  }
  let seen=false;
  render(`<main class="scr game" ${gameStyle('impostor')}>${top(pname(id),{close:1})}
  <div class="reveal"><button class="rcard" id="rc" aria-label="Przytrzymaj, aby zobaczyć"><div>${I.eye.replace('<svg','<svg width="70" height="70"')}</div><div class="k">Przytrzymaj</div><div>Puść, żeby schować</div></button></div>
  <div class="dock"><button class="btn pri wide" data-a="next" id="nx" disabled>${r.idx<r.order.length-1?'Zapamiętane – podaj dalej':'Zapamiętane – zaczynamy'}</button></div></main>`,{
    back:()=>quitGame(),
    next:()=>{r.idx++;if(r.idx<r.order.length)impHand();else impDiscuss()}
  },()=>{
    const rc=document.getElementById('rc');const hidden=rc.innerHTML;
    const show=e=>{e.preventDefault();rc.classList.add('on');if(isImp&&c.mode!=='under')rc.classList.add('imp');rc.innerHTML=inner;if(!seen){seen=true;vib(30)}};
    const hide=()=>{rc.classList.remove('on','imp');rc.innerHTML=hidden;if(seen)document.getElementById('nx').disabled=false};
    rc.addEventListener('pointerdown',show);rc.addEventListener('pointerup',hide);rc.addEventListener('pointercancel',hide);rc.addEventListener('pointerleave',hide);
    rc.addEventListener('contextmenu',e=>e.preventDefault());
  });
}
function impDiscuss(){
  const r=P.r,c=P.c;
  const alive=r.alive;let i0=alive.indexOf(r.start);if(i0<0)i0=0;
  const seq=alive.map((_,i)=>alive[((i0+i*r.dir)%alive.length+alive.length)%alive.length]);
  const total=c.time;
  render(`<main class="scr game" ${gameStyle('impostor')}>${top(r.elim.length?'Kolejna runda':'Skojarzenia',{close:1,right:total?clockHtml:''})}${total?barHtml:''}
  <div class="hand" style="gap:18px"><div style="color:var(--imp)">${I.mask.replace('<svg','<svg width="84" height="84"')}</div>
  <div class="big" style="font-size:clamp(24px,7vw,34px)">Każdy mówi jedno słowo</div>
  <p>Zaczyna <b>${esc(pname(seq[0]))}</b>, dalej ${r.dir>0?'zgodnie z kolejnością':'w odwrotnej kolejności'}:</p>
  <div class="order">${seq.map(id=>`<span>${esc(pname(id))}</span>`).join('')}</div>
  <p class="mute small">Potem dyskusja: kto brzmiał podejrzanie?${r.elim.length?` W grze zostało ${alive.length} osób.`:''}</p></div>
  <div class="bar">${total?`<button class="btn" data-a="tp" id="tp">${I.pause} Pauza</button>`:''}<button class="btn pri" data-a="vote">Głosujemy</button></div></main>`,{
    back:()=>quitGame(),vote:impVote,
    tp:t=>{if(CT.running){CT.stop();t.innerHTML=I.play+' Wznów'}else{CT.start();t.innerHTML=I.pause+' Pauza'}}
  },()=>{if(total){wake(true);CT=Timer(total,bindClock(total),()=>{sfx.end();vib([200,100,200]);toast('Czas! Pora głosować')});CT.start()}});
}
function impVote(){
  const r=P.r;let sel=null;
  const draw=()=>render(`<main class="scr game" ${gameStyle('impostor')}>${top('Głosowanie',{back:'bk'})}
  <p>Policzcie głosy na <b>3, 2, 1</b> – wszyscy wskazują palcem. Kogo wyrzucacie?</p>
  <div class="vote" style="margin-top:12px">${r.order.map(id=>`<button data-a="pk" data-id="${id}" aria-pressed="${sel===id}" class="${r.alive.includes(id)?'':'dead'}">${esc(pname(id))}</button>`).join('')}</div>
  <div class="dock"><button class="btn pri wide" data-a="ok" ${sel?'':'disabled'}>${sel?`Wyrzucamy: ${esc(pname(sel))}`:'Wybierz osobę'}</button><button class="btn ghost wide" style="margin-top:10px" data-a="skipv">Remis – nikt nie odpada</button></div></main>`,{
    back:()=>impDiscuss(),bk:()=>impDiscuss(),
    pk:t=>{sel=t.dataset.id;sfx.tap();draw()},
    ok:()=>impElim(sel),
    skipv:()=>{toast('Nikt nie odpada – kolejna runda');impDiscuss()}
  });
  draw();
}
function impElim(id){
  const r=P.r,c=P.c;const was=r.imps.includes(id);
  r.alive=r.alive.filter(x=>x!==id);r.elim.push(id);
  const impsLeft=r.imps.filter(x=>r.alive.includes(x)).length;const civLeft=r.alive.length-impsLeft;
  if(was){sfx.ok();vib([40,40,40])}else{sfx.bad();vib(200)}
  const canGuess=was&&c.mode!=='under';
  const after=()=>{if(impsLeft===0)impEnd('civ');else if(impsLeft>=civLeft)impEnd('imp');else{r.start=r.alive[0];impDiscuss()}};
  render(`<main class="scr game" ${gameStyle('impostor')}>${top('Wynik głosowania',{close:1})}
  <div class="hand"><div style="color:${was?'var(--imp)':'var(--mute)'}">${I.mask.replace('<svg','<svg width="110" height="110"')}</div>
  <div class="big">${esc(pname(id))}<br>${was?'<span style="color:var(--imp)">to impostor!</span>':'jest niewinny'}</div>
  ${was?(canGuess?'<p style="font-size:18px">Ostatnia szansa: niech impostor powie na głos, jakie było hasło.</p>':`<p>Jego słowo: <b>${esc(r.sim)}</b>. Wasze: <b>${esc(r.word)}</b>.</p>`):`<p>${impsLeft} ${plural(impsLeft,'impostor wciąż','impostorów wciąż','impostorów wciąż')} w grze.${impsLeft>=civLeft?'':' Gramy dalej.'}</p>`}</div>
  <div class="dock">${canGuess?`<div class="bar" style="margin:0"><button class="btn b-bad" data-a="g0">Nie zgadł</button><button class="btn b-ok" data-a="g1">Zgadł</button></div>`:`<button class="btn pri wide" data-a="next">Dalej</button>`}</div></main>`,{
    back:()=>quitGame(),next:after,
    g0:after,g1:()=>{r.guessed=true;impEnd('guess')}
  });
}
function impEnd(who){
  const r=P.r;const impW=who!=='civ';
  if(impW)r.imps.forEach(id=>P.score[id]=(P.score[id]||0)+2);else r.order.filter(id=>!r.imps.includes(id)).forEach(id=>P.score[id]=(P.score[id]||0)+1);
  impW?sfx.bad():sfx.win();if(!impW)confetti(['#6c4dff','#ffbf1f','#14a05a']);
  const title=who==='civ'?'Wygrywają cywile!':who==='guess'?'Impostor zgadł hasło!':'Wygrywa impostor!';
  const sorted=Object.entries(P.score).sort((a,b)=>b[1]-a[1]);
  render(`<main class="scr game" ${gameStyle('impostor')}>${top(`Runda ${P.rounds}`,{close:1})}
  <div class="card" style="text-align:center;margin-top:6px"><div class="win" style="color:${impW?'var(--imp)':'var(--ok)'}">${title}</div>
  <p style="margin-top:12px">Hasło: <b>${esc(r.word)}</b>${P.c.mode==='under'?` · impostor miał: <b>${esc(r.sim)}</b>`:''}</p>
  <p>${r.imps.length>1?'Impostorzy':'Impostor'}: <b>${r.imps.map(pname).map(esc).join(', ')}</b></p></div>
  <h2>Punkty <span class="mute small">cywile +1 za wygraną, impostor +2</span></h2>
  <div class="score">${sorted.map(([id,s],i)=>`<div class="sr${i===0&&s>0?' lead':''}">${av(pname(id))}<b>${esc(pname(id))}${r.imps.includes(id)?' <span class="mute small">· impostor</span>':''}</b><span class="pt">${s}</span></div>`).join('')}</div>
  <div class="dock"><div class="bar" style="margin:0"><button class="btn" data-a="back">Koniec</button><button class="btn pri" data-a="again">Następna runda</button></div></div></main>`,{back:()=>{wake(false);home()},again:impRound});
}

/* =====================================================================
   TAJNIACY
===================================================================== */
let J=null;
const TJ={r:{name:'Czerwoni',c:'#e5383b'},b:{name:'Niebiescy',c:'#2563eb'}};
function tjSetup(){
  const c=cfg('tajniacy',{time:0,first:'rand',decks:[],names:{r:'Czerwoni',b:'Niebiescy'}});
  const ds=decksFor('tajniacy');
  const draw=()=>{save('cfg');render(`<main class="scr game" ${gameStyle('tajniacy')}>${top('Tajniacy',{right:infoBtn})}
  <h2 style="margin-top:4px">Drużyny</h2>
  <div style="display:grid;gap:10px">${['r','b'].map(k=>`<div class="team" style="--tc:${TJ[k].c}"><div class="hd"><span class="dot"></span><input data-tn="${k}" value="${esc(c.names[k])}" maxlength="16" aria-label="Nazwa drużyny"></div><p class="mute small" style="margin:0">Wybierzcie kapitana. Kapitan patrzy na klucz, reszta drużyny zgaduje.</p></div>`).join('')}</div>
  <h2>Ustawienia</h2><div class="card">
  ${opt('Zaczyna','Zaczynająca drużyna ma 9 agentów, druga 8',seg('first',[['rand','Losowo'],['r','Czerwoni'],['b','Niebiescy']],c.first))}
  ${opt('Czas na zgadywanie','na turę',seg('time',[[0,'bez'],[60,'60 s'],[90,'90 s'],[120,'2 min']],c.time))}
  </div>
  ${ds.length?`<h2>Słowa</h2><div class="chips"><span class="chip" aria-pressed="true" style="--c:var(--ink);--on:var(--bg)">Podstawowe ${TAJNIACY.length}</span>${ds.map(d=>`<button class="chip" data-a="dk" data-id="${d.id}" aria-pressed="${c.decks.includes(d.id)}">Moje: ${esc(d.name)} <span class="n">${parseDeck(d).length}</span></button>`).join('')}</div>`:''}
  <div class="card" style="margin-top:18px"><div class="legend"><span><i class="k-r"></i>agenci</span><span><i class="k-b"></i>agenci</span><span><i class="k-n"></i>przechodnie ×7</span><span><i class="k-a"></i>zabójca ×1</span></div></div>
  <div class="dock"><button class="btn pri wide" data-a="go">${I.play} Rozłóż planszę</button></div></main>`,{
    back:home,rules:()=>howTo('tajniacy'),
    seg:t=>{const k=t.dataset.k;c[k]=k==='time'?+t.dataset.v:t.dataset.v;draw()},
    dk:t=>{const id=t.dataset.id;c.decks=c.decks.includes(id)?c.decks.filter(x=>x!==id):[...c.decks,id];draw()},
    go:()=>tjStart(c)
  },()=>document.querySelectorAll('[data-tn]').forEach(i=>i.oninput=()=>{c.names[i.dataset.tn]=i.value.trim()||TJ[i.dataset.tn].name}))};
  draw();
}
function tjStart(c){
  let pool=TAJNIACY.slice();S.decks.filter(d=>d.game==='tajniacy'&&c.decks.includes(d.id)).forEach(d=>pool.push(...parseDeck(d)));
  pool=[...new Set(pool)];
  const words=shuffle(pool).slice(0,25);
  const first=c.first==='rand'?pick(['r','b']):c.first;const second=first==='r'?'b':'r';
  const keys=shuffle([...Array(9).fill(first),...Array(8).fill(second),...Array(7).fill('n'),'a']);
  J={c,first,turn:first,cards:words.map((w,i)=>({w,k:keys[i],open:false})),clue:null,left:0,guessed:0,log:[],names:c.names};
  bump('tajniacy');tjCaptain();
}
const tjLeft=k=>J.cards.filter(x=>x.k===k&&!x.open).length;
const tjName=k=>J.names[k]||TJ[k].name;
function tjHud(){return `<div class="hud"><span class="pill" style="background:${TJ.r.c}">${tjLeft('r')}</span><div class="who" style="text-align:center">Tura: <span style="color:${TJ[J.turn].c}">${esc(tjName(J.turn))}</span><small>zostało agentów do odkrycia</small></div><span class="pill" style="background:${TJ.b.c}">${tjLeft('b')}</span></div>`}
function tjBoard(mode,sel){
  return `<div class="board${mode==='key'?' key':''}">${J.cards.map((x,i)=>{
    let cls='cw';if(x.open)cls+=' '+x.k+' done';else if(mode==='key')cls+=' '+x.k;if(sel===i)cls+=' sel';
    if(x.w.length>=10)cls+=' lg';return `<button class="${cls}" ${mode==='guess'&&!x.open?`data-a="pk" data-i="${i}"`:'tabindex="-1"'}>${esc(x.w)}</button>`}).join('')}</div>`;
}
function tjCaptain(){
  const k=J.turn;
  render(`<main class="scr game" ${gameStyle('tajniacy',TJ[k].c)}>${top('Tajniacy',{close:1,right:infoBtn})}${tjHud()}
  <div class="hand"><div class="ring">${I.eye.replace('<svg','<svg width="72" height="72"')}</div>
  <div class="big">Kapitan: <span style="color:${TJ[k].c}">${esc(tjName(k))}</span></div>
  <p style="font-size:18px">Weź telefon. <b>Wszyscy inni się odwracają.</b></p>
  ${J.log.length?`<div class="log">${J.log.slice(-6).map(l=>`<span style="background:${TJ[l.t].c}">${esc(l.w)} ${l.n}</span>`).join('')}</div>`:''}</div>
  <div class="dock"><button class="btn pri wide" data-a="go">Jestem kapitanem – pokaż klucz</button></div></main>`,{back:()=>quitGame(),rules:()=>howTo('tajniacy'),go:tjKey});
}
function tjKey(){
  const k=J.turn;let n=1;
  const draw=()=>render(`<main class="scr game" ${gameStyle('tajniacy',TJ[k].c)}>${top('Klucz kapitana',{close:1})}
  <div class="legend"><span><i class="k-${k}"></i>wasi (${tjLeft(k)})</span><span><i class="k-${k==='r'?'b':'r'}"></i>rywale</span><span><i class="k-n"></i>przechodnie</span><span><i class="k-a"></i>zabójca</span></div>
  ${tjBoard('key')}
  <form id="cf"><div class="field"><input id="cw" class="input" placeholder="Twoje hasło (jedno słowo)" maxlength="24" autocomplete="off" autocapitalize="off"></div></form>
  <div class="opt" style="border:0"><div class="l"><b>Ile słów?</b></div>${stepper('n',n)}</div>
  <div class="dock" style="padding-top:4px"><button class="btn pri wide" data-a="ok">Podaj hasło drużynie</button></div></main>`,{
    back:()=>quitGame(),
    stp:t=>{n=clamp(n+ +t.dataset.d,0,9);document.getElementById('o-n').textContent=n},
    ok:()=>{const w=document.getElementById('cw').value.trim();if(!w){toast('Wpisz hasło');return}
      if(J.cards.some(x=>!x.open&&x.w.toLowerCase()===w.toLowerCase())){toast('Nie możesz użyć słowa z planszy');return}
      if(/\s/.test(w)&&!confirmedMulti){confirmedMulti=true;toast('Zasady: jedno słowo. Dotknij ponownie, by zatwierdzić');return}
      J.clue={w,n};J.left=n===0?99:n+1;J.guessed=0;J.log.push({t:k,w,n});sfx.ok();tjGuess()}
  },()=>{document.getElementById('cf').onsubmit=e=>{e.preventDefault();H.ok()}});
  let confirmedMulti=false;draw();
}
function tjGuess(){
  const k=J.turn;let sel=null;
  const draw=()=>render(`<main class="scr game tj" ${gameStyle('tajniacy',TJ[k].c)}>
  ${tjHud()}${J.c.time?`<div style="display:flex;align-items:center;gap:10px">${barHtml.replace('class="tbar"','class="tbar" style="flex:1"')}${clockHtml}</div>`:''}
  <div class="clue" style="background:${TJ[k].c};margin-top:8px"><b>${esc(J.clue.w)}</b><span class="n">${J.clue.n}</span></div>
  ${tjBoard('guess',sel)}
  <p class="mute small" style="margin:0">${J.left>50?'Bez limitu prób':`Pozostało prób: <b>${J.left}</b>`} · dotknij słowa, potem „Odkryj”</p>
  <div class="dock"><div class="bar" style="margin:0"><button class="btn" data-a="menu" aria-label="Więcej">⋯</button><button class="btn" data-a="pass" ${J.guessed?'':'disabled'}>Koniec tury</button><button class="btn pri" data-a="rev" ${sel==null?'disabled':''} style="flex:1.4">Odkryj</button></div></div></main>`,{
    back:()=>H.menu(),
    pk:t=>{sel=+t.dataset.i;sfx.tap();vib(15);draw()},
    rev:()=>tjOpen(sel),
    pass:()=>tjSwitch(),
    menu:()=>sheet(`<h3>Opcje</h3><div style="display:grid;gap:10px"><button class="btn wide" data-a="peek">${I.eye} Klucz (tylko kapitan)</button><button class="btn wide" data-a="r2">Zasady</button><button class="btn ghost wide" data-a="q">Zakończ grę</button></div>`,{
      peek:()=>{sheet(`<h3>Klucz – tylko dla kapitanów</h3><p class="mute small">Przytrzymaj planszę, by zobaczyć kolory.</p><div id="pk" style="touch-action:none;user-select:none">${tjBoard('hide')}</div><button class="btn wide" data-a="_close" style="margin-top:10px">Zamknij</button>`,{},()=>{const el=document.getElementById('pk');const on=e=>{e.preventDefault();el.innerHTML=tjBoard('key')},off=()=>{el.innerHTML=tjBoard('hide')};el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointerleave',off);el.addEventListener('pointercancel',off)})},
      r2:()=>howTo('tajniacy'),q:()=>quitGame()})
  },null,{keepTimer:true});
  const tick=bindClock(J.c.time||1);
  if(J.c.time&&!CT){CT=Timer(J.c.time,rem=>{tick(rem)},()=>{sfx.end();vib([200,100,200]);toast('Koniec czasu!');setTimeout(tjSwitch,700)});CT.start()}
  J.redraw=()=>{draw();if(CT)tick(CT.rem)};
  draw();if(CT)tick(CT.rem);
}
function tjOpen(i){
  if(J.lock)return;const x=J.cards[i];if(x.open)return;x.open=true;const k=J.turn,o=k==='r'?'b':'r';
  if(x.k==='a'){sfx.bad();vib([300,100,300]);stopTimer();tjEnd(o,'Odkryto zabójcę!');return}
  if(tjLeft('r')===0){stopTimer();tjEnd('r','Wszyscy agenci odnalezieni');return}
  if(tjLeft('b')===0){stopTimer();tjEnd('b','Wszyscy agenci odnalezieni');return}
  if(x.k===k){sfx.ok();vib(25);J.left--;J.guessed++;if(J.left<=0){J.lock=true;toast('Limit prób – zmiana drużyny');setTimeout(tjSwitch,900);J.redraw();return}J.redraw()}
  else{J.lock=true;sfx.skip();vib(120);toast(x.k==='n'?'Przechodzień – koniec tury':`To agent drużyny ${tjName(o)}!`);J.redraw();setTimeout(tjSwitch,1100)}
}
function tjSwitch(){if(!J||J.over)return;stopTimer();J.lock=false;J.turn=J.turn==='r'?'b':'r';J.clue=null;tjCaptain()}
function tjEnd(w,why){
  J.over=true;sfx.win();confetti([TJ[w].c,'#fff','#ffbf1f']);
  J.cards.forEach(x=>x.reveal=true);
  render(`<main class="scr game" ${gameStyle('tajniacy',TJ[w].c)}>${top('Koniec gry',{close:1})}
  <div class="card" style="text-align:center"><div class="win">Wygrywają<br><span style="color:${TJ[w].c}">${esc(tjName(w))}</span></div><p class="mute">${esc(why)}</p></div>
  <h2>Pełny klucz</h2>${tjBoard('key')}
  ${J.log.length?`<h2>Hasła kapitanów</h2><div class="log">${J.log.map(l=>`<span style="background:${TJ[l.t].c}">${esc(l.w)} ${l.n}</span>`).join('')}</div>`:''}
  <div class="dock"><div class="bar" style="margin:0"><button class="btn" data-a="back">Menu</button><button class="btn pri" data-a="again">Nowa plansza</button></div></div></main>`,{back:()=>{wake(false);home()},again:()=>tjStart(J.c)});
}

/* =====================================================================
   CZÓŁKO
===================================================================== */
let C=null;
function czSetup(){
  const c=cfg('czolko',{time:60,cat:'zwierzeta',ctrl:'tilt',flip:false,sel:[]});
  syncSel(c);
  const cats=[...CZOLKO.map(x=>({id:x.id,name:x.name,n:x.words.split(',').length,icon:x.icon})),{id:'mix',name:'Wszystko naraz',n:CZOLKO.reduce((a,x)=>a+x.words.split(',').length,0),icon:'dice'},...decksFor('czolko').map(d=>({id:'d:'+d.id,name:d.name,n:parseDeck(d).length,icon:'mine'}))];
  if(!cats.some(x=>x.id===c.cat))c.cat='zwierzeta';
  const draw=()=>{save('cfg');render(`<main class="scr game" ${gameStyle('czolko')}>${top('Czółko',{right:infoBtn})}
  <h2 style="margin-top:4px">Kategoria</h2>
  <div class="cats">${cats.map(k=>`<button class="cat" data-a="cat" data-id="${k.id}" aria-pressed="${c.cat===k.id}">${I[k.icon]||I.dice}<span>${esc(k.name)}<br><small>${k.n} haseł</small></span></button>`).join('')}</div>
  <h2>Ustawienia</h2><div class="card">
  ${opt('Czas','',seg('time',[[45,'45 s'],[60,'60 s'],[90,'90 s'],[120,'2 min']],c.time))}
  ${opt('Sterowanie','Pochylanie telefonu albo dotyk',seg('ctrl',[['tilt','Ruch'],['tap','Dotyk']],c.ctrl))}
  ${c.ctrl==='tilt'?opt('Odwróć pochylenie','Gdy „w dół” działa jak pas',sw('flip',c.flip)):''}
  </div>
  <h2>Gracze <span class="mute small">opcjonalnie – liczymy punkty i kolejkę</span></h2>${playerPicker(c.sel)}
  <div class="dock"><button class="btn pri wide" data-a="go">${I.play} Graj</button></div></main>`,{
    back:home,rules:()=>howTo('czolko'),
    cat:t=>{c.cat=t.dataset.id;sfx.tap();draw()},
    seg:t=>{const k=t.dataset.k;c[k]=k==='time'?+t.dataset.v:t.dataset.v;draw()},
    tgPl:t=>{const id=t.dataset.id;c.sel=c.sel.includes(id)?c.sel.filter(x=>x!==id):[...c.sel,id];draw()},
    sw:()=>{c.flip=!c.flip;draw()},
    addPl:()=>quickAdd(ids=>{c.sel.push(...ids);(c.known=c.known||[]).push(...ids);draw()}),
    go:()=>{C={c,score:Object.fromEntries(c.sel.map(id=>[id,0])),turn:0,used:new Set()};czIntro()}
  })};
  draw();
}
function czWords(c){
  if(c.cat==='mix')return CZOLKO.flatMap(x=>x.words.split(',').map(s=>s.trim()));
  if(c.cat.startsWith('d:')){const d=S.decks.find(x=>'d:'+x.id===c.cat);return d?parseDeck(d):[]}
  const x=CZOLKO.find(x=>x.id===c.cat);return x.words.split(',').map(s=>s.trim());
}
const catName=c=>c.cat==='mix'?'Wszystko naraz':c.cat.startsWith('d:')?((S.decks.find(x=>'d:'+x.id===c.cat)||{}).name||'Moje'):CZOLKO.find(x=>x.id===c.cat).name;
function czIntro(){
  const c=C.c;const who=c.sel.length?c.sel[C.turn%c.sel.length]:null;
  render(`<main class="scr game" ${gameStyle('czolko')}>${top(catName(c),{close:1,right:infoBtn})}
  <div class="hand">${who?`<span class="mute">Zgaduje</span><div class="big">${esc(pname(who))}</div>`:''}
  <div class="ring">${I.phone.replace('<svg','<svg width="72" height="72"')}</div>
  <p style="font-size:18px">Przyłóż telefon do czoła, <b>ekranem do znajomych</b>.</p>
  ${c.ctrl==='tilt'?`<p class="mute">Pochyl w dół = zgadnięte · odchyl w górę = pas.<br>Możesz też stukać: prawa strona = dobrze, lewa = pas.</p>`:`<p class="mute">Dotknij prawej połowy = zgadnięte, lewej = pas.</p>`}</div>
  <div class="dock"><button class="btn pri wide" data-a="go">Start · ${c.time} s</button></div></main>`,{back:()=>quitGame(),rules:()=>howTo('czolko'),go:czStart});
}
async function czStart(){
  let tilt=C.c.ctrl==='tilt';
  if(tilt&&typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){
    try{tilt=(await DeviceMotionEvent.requestPermission())==='granted'}catch(e){tilt=false}
  }
  try{if(document.documentElement.requestFullscreen&&!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch(e){}
  try{await screen.orientation.lock('landscape')}catch(e){}
  countdown(()=>czPlay(tilt),GAMES.czolko.c);
}
function czPlay(tilt){
  const c=C.c;let words=shuffle(czWords(c)).filter(w=>!C.used.has(w));if(words.length<10){C.used.clear();words=shuffle(czWords(c))}
  const res=[];let w=words.pop(),lock=false,ended=false,sawMotion=false;
  render(`<div class="fh game" ${gameStyle('czolko')} id="fh">
  <div class="top2"><span id="sc">0</span>${clockHtml.replace('class="clock"','class="clock" style="color:inherit"')}</div>
  <div class="word" id="wd">${esc(w)}</div>
  <div class="hint"><span>← pas</span><span id="hm">${tilt?'pochyl lub stuknij':'stuknij'}</span><span>dobrze →</span></div>
  <div class="zones"><button data-a="skip" aria-label="Pas"></button><button data-a="ok" aria-label="Dobrze"></button></div>
  <button class="close" data-a="stop">Zakończ</button></div>`,{
    back:()=>H.stop(),
    ok:()=>act('ok'),skip:()=>act('skip'),
    stop:async()=>{CT&&CT.stop();if(await ask('Przerwać tę turę?',{yes:'Przerwij',danger:true}))finish();else CT&&CT.start()}
  });
  const fh=document.getElementById('fh'),wd=document.getElementById('wd'),sc=document.getElementById('sc');
  function act(s){if(lock||ended)return;lock=true;neutral=false;res.push({w,s});C.used.add(w);
    s==='ok'?sfx.ok():sfx.skip();vib(s==='ok'?40:[20,30,20]);
    fh.classList.add(s==='ok'?'ok':'skip');wd.textContent=s==='ok'?'Dobrze!':'Pas';sc.textContent=res.filter(r=>r.s==='ok').length;
    setTimeout(()=>{if(ended)return;fh.classList.remove('ok','skip');if(!words.length)words=shuffle(czWords(c));w=words.pop();wd.textContent=w;lock=false;neutral=false},750)}
  // czujnik: składowa z grawitacji (ekran pionowo ≈ 0)
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let neutral=false;
  const onMotion=e=>{const g=e.accelerationIncludingGravity;if(!g||g.z==null)return;sawMotion=true;let z=g.z*(ios?-1:1)*(c.flip?-1:1);
    if(Math.abs(z)<3.5){neutral=true;return}
    if(!neutral||lock)return;
    if(z<-6.5)act('ok');else if(z>6.5)act('skip')};
  if(tilt)window.addEventListener('devicemotion',onMotion);
  setTimeout(()=>{if(tilt&&!sawMotion){const h=document.getElementById('hm');if(h)h.textContent='czujnik niedostępny – stukaj'}},1500);
  function finish(){if(ended)return;ended=true;window.removeEventListener('devicemotion',onMotion);stopTimer();
    try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}try{screen.orientation.unlock()}catch(e){}
    wake(false);if(!lock&&w)res.push({w,s:'skip',last:1});czSummary(res)}
  CT=Timer(c.time,bindClock(c.time),()=>{sfx.end();vib([250,100,250]);finish()});CT.start();
  setTimeout(()=>{neutral=true},300);
}
function czSummary(res){
  const c=C.c;const who=c.sel.length?c.sel[C.turn%c.sel.length]:null;
  const cyc={ok:'skip',skip:'ok'};
  const draw=()=>{const n=res.filter(r=>r.s==='ok').length;render(`<main class="scr game" ${gameStyle('czolko')}>${top('Czas!',{close:1})}
  <div class="card" style="text-align:center"><div class="mute">${who?esc(pname(who))+' zgadł(a)':'Zgadnięte'}</div><div class="win">${n}</div><div class="mute small">${res.length} ${plural(res.length,'hasło','hasła','haseł')} w turze</div></div>
  <h2>Hasła <span class="mute small">(dotknij, by poprawić)</span></h2>
  <div class="list">${res.map((r,i)=>`<button class="res" data-a="cy" data-i="${i}"><span class="w">${esc(r.w)}</span><span class="tag t-${r.s}">${r.s==='ok'?'Dobrze':'Pas'}</span></button>`).join('')}</div>
  <div class="dock"><div class="bar" style="margin:0"><button class="btn" data-a="cat">Zmień</button><button class="btn pri" data-a="next" style="flex:1.6">${who?'Następny gracz':'Jeszcze raz'}</button></div></div></main>`,{
    back:()=>H.done(),cy:x=>{const r=res[+x.dataset.i];r.s=cyc[r.s];sfx.tap();draw()},
    done:()=>{commit();czBoard()},
    next:()=>{commit();if(c.sel.length&&C.turn%c.sel.length===0)czBoard();else czIntro()},
    cat:()=>{commit();czSetup()}
  })};
  let done=false;const commit=()=>{if(done)return;done=true;bump('czolko');if(who)C.score[who]=(C.score[who]||0)+res.filter(r=>r.s==='ok').length;C.turn++};
  draw();
}
function czBoard(){
  const c=C.c;if(!c.sel.length){home();return}
  const sorted=Object.entries(C.score).sort((a,b)=>b[1]-a[1]);
  if(sorted[0]&&sorted[0][1]>0){confetti(['#ffbf1f','#ff4d2e','#fff']);sfx.win()}
  render(`<main class="scr game" ${gameStyle('czolko')}>${top(`Po ${Math.ceil(C.turn/c.sel.length)}. kolejce`,{close:1})}
  <div class="score">${sorted.map(([id,s],i)=>`<div class="sr${i===0&&s>0?' lead':''}">${av(pname(id))}<b>${esc(pname(id))}</b><span class="pt">${s}</span></div>`).join('')}</div>
  <div class="dock"><div class="bar" style="margin:0"><button class="btn" data-a="back">Koniec</button><button class="btn pri" data-a="go">Kolejna runda</button></div></div></main>`,{back:home,go:czIntro});
}

/* ================= start ================= */
home();
if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude|anthropic|usercontent/.test(location.hostname)){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
}
