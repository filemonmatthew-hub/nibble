const $=id=>document.getElementById(id),KEY='nibble',J=Jatah,G=Game,D=Data;
const rp=n=>(n<0?'-':'')+'Rp'+Math.abs(n).toLocaleString('id-ID');
const short=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(1).replace('.',',').replace(',0','')+'jt':Math.abs(n)>=1e3?Math.floor(n/1e3)+'rb':String(n);
let S=null,saveWarned=false,akun=null;
function load(){let raw=null;try{raw=localStorage.getItem(KEY);const v=JSON.parse(raw);S=v?D.sanitize(v):null}
  catch(e){S=null;try{if(raw)localStorage.setItem(KEY+'-rusak',raw)}catch(e2){}}}
load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));if(akun)akun.changed()}catch(e){if(!saveWarned){saveWarned=true;setTimeout(()=>toast('Data gagal disimpan. Cek ruang penyimpanan.'),0)}}};
const today=()=>J.ymd(new Date());
const svg=(body,extra='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${body}</svg>`;
const CATS={makan:['Makan','#ffb38a','<path d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>'],
  minum:['Minum','#8fd8ff','<path d="M6 7h12l-1.5 13h-9zM5 7h14M12 7l3-4"/>'],
  jalan:['Jalan','#9fe8b8','<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-7h6l2 7M14 6h3"/>'],
  jajan:['Jajan','#ffd44d','<circle cx="12" cy="9" r="6"/><path d="M12 15v6M9 8c1-2 3-2 4-1"/>'],
  belanja:['Belanja','#f7a8d8','<path d="M5 8h14l-1 12H6zM9 10V7a3 3 0 0 1 6 0v3"/>'],
  lain:['Lainnya','#c9c5ff','<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>']};
const icon=k=>{const c=CATS[k]||CATS.lain,d=document.createElement('span');d.className='ico';d.style.background=c[1];d.innerHTML=svg(c[2]);return d};
// gambar 3D di img/, posisinya di kamar 390x390: [x,y,lebar,tinggi, lalu kotak benda tanpa bayangan]
const BOX={"bowl":[0.0,0.0,390.0,390.0],"ham-bad":[95.8,124.2,196.7,230.0],"ham-full":[96.2,124.2,195.4,230.0],"ham-low":[97.5,124.6,194.2,229.6],"ham-mid":[97.5,124.2,193.3,230.0],"ham-shut":[142.1,170.8,105.0,41.7],"ham-warn":[95.8,124.6,196.7,229.6],"hoodie-bad":[97.9,218.3,194.2,101.2,98.3,219.2,193.3,99.6],"hoodie-full":[97.9,232.5,194.2,87.1,98.3,232.9,193.3,85.8],"hoodie-low":[97.9,218.8,194.2,100.8,98.3,220.0,193.3,98.8],"hoodie-mid":[97.9,223.8,194.2,95.8,98.3,225.0,193.3,93.8],"hoodie-warn":[97.9,218.3,194.2,101.2,98.3,219.2,193.3,99.6],"jar-0":[0.0,0.4,390.0,389.6],"jar-1":[0.0,0.4,390.0,389.6],"jar-2":[0.0,0.4,390.0,389.6],"jar-3":[0.0,0.4,390.0,389.6],"jar-4":[0.0,0.0,390.0,390.0],"jersey-bad":[99.2,218.8,191.7,95.0,100.0,219.6,190.0,93.8],"jersey-full":[99.2,232.5,191.7,81.2,100.0,234.2,190.0,79.2],"jersey-low":[99.2,219.6,191.7,94.2,100.0,220.4,190.0,92.9],"jersey-mid":[99.2,225.0,191.7,88.8,100.0,225.8,190.0,87.5],"jersey-warn":[99.2,218.8,191.7,95.0,100.0,219.6,190.0,93.8],"lamp":[0.0,0.0,390.0,390.0,0.0,31.7,390.0,32.9],"plant":[0.0,0.0,390.0,390.0,324.6,224.6,65.4,110.0],"poster":[0.0,0.4,390.0,389.6,126.2,60.4,51.2,51.7],"room":[0.0,0.0,390.0,390.0],"rug-biru":[0.0,0.4,322.9,375.0],"rug-hijau":[0.0,0.4,389.6,389.2],"rug-ungu":[0.0,0.4,322.9,389.6],"shadow":[0.0,0.0,390.0,390.0],"sprite-seed":[23.8,152.5,92.9,131.7,24.2,152.9,92.1,130.8],"sprite-bag":[272.9,171.2,86.7,99.2,273.3,171.7,85.8,98.3],"wear-headphone":[97.1,112.5,195.8,107.5,97.5,112.9,195.0,106.7],"wear-hitam":[123.8,174.2,142.5,44.2,124.2,174.6,141.7,43.3],"wear-kacamata":[123.8,174.2,142.5,44.2,124.2,174.6,141.7,43.3],"wear-mahkota":[146.7,95.8,96.7,56.2,147.1,96.2,95.8,55.0],"wear-pesta":[162.9,67.9,64.2,83.3,163.3,68.3,63.3,82.5],"wear-pita":[200.8,123.8,62.5,31.2,201.7,124.2,61.2,30.4],"wear-toga":[134.2,113.8,121.7,52.5,134.6,114.6,120.4,51.2],"wear-topi":[145.8,111.2,98.3,57.9,146.2,111.7,97.5,57.1],"wheel":[18.8,267.9,73.3,73.3],"word":[50.4,213.3,219.6,60.8]};
const pic=(n,cls='')=>{const b=BOX[n];return `<image href="img/${n}.webp" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" class="${cls}"/>`};
const thumb=n=>{const b=BOX[n].slice(-4);return `<svg viewBox="${b.join(' ')}">${pic(n)}</svg>`};
// hamster: mood 'happy' | 'worry' | 'panic'; cheek 0..1 = isi pipi dan sisa koin
const hamKey=(mood,cheek)=>mood==='panic'?'bad':mood==='worry'?'warn':cheek>.85?'full':cheek>.55?'mid':'low';
const hamLayers=(mood,cheek,wear)=>{const k=hamKey(mood,cheek),body=S&&S.body;return ['ham-'+k,body&&body+'-'+k,wear&&'wear-'+wear].filter(Boolean)};
function hamster(mood,cheek,wear){const [base,...on]=hamLayers(mood,cheek,wear);
  const eye=x=>`<g class="look" fill="#fff"><circle cx="${x+3}" cy="185.5" r="3.6"/><circle cx="${x-3.5}" cy="195" r="1.8"/></g>`;
  return `<g id="ham"><g pointer-events="none">${pic(base)}${eye(166.5)}${eye(222.5)}${pic('ham-shut','shut')}${on.map(n=>pic(n)).join('')}</g><path d="M195 124c-60 0-78 45-76 90-22 40-28 90-6 122q82 34 164 0c22-32 16-82-6-122 2-45-16-90-76-90z" fill="#000" opacity="0"/></g>`}
const ART=(mood,cheek,wear)=>`<svg viewBox="85 112 220 250" aria-hidden="true"><ellipse cx="195" cy="350" rx="92" ry="11" fill="url(#shadow)"/>${hamster(mood,cheek,wear)}</svg>`;
Object.keys(BOX).forEach(n=>{const i=new Image();i.src='img/'+n+'.webp';(window.keep=window.keep||[]).push(i)});
// kamar: langit ikut jam, dinding ikut keadaan uang, toples = sisa uang bebas
// [nama, dinding terang, dinding gelap, karpet tepi, karpet, latar game bawah]
const THEMES={ungu:['Ungu','#a79cff','#7f72e8','#5d54c9','#7a70ec','#a99cff'],biru:['Biru malam','#6b93cf','#3d5f9c','#27406b','#3a5c94','#7ea3da'],hijau:['Hijau','#7cc9a6','#3f9478','#23705a','#35906f','#86cfae']};
let pickedTheme;try{pickedTheme=localStorage.getItem(KEY+'-tema')}catch(e){}
const theme=()=>THEMES[pickedTheme]?pickedTheme:'ungu';
function applyTheme(){const k=theme();document.documentElement.dataset.tema=k;document.querySelector('meta[name=theme-color]')?.setAttribute('content',{ungu:'#6c6cf0',biru:'#24436e',hijau:'#1f6f5b'}[k]);
  document.querySelectorAll('[data-themes] button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k))}
function setTheme(k){pickedTheme=k;try{localStorage.setItem(KEY+'-tema',k)}catch(e){}applyTheme();if(S&&$('setup').hidden)render()}
document.querySelectorAll('[data-themes]').forEach(box=>Object.entries(THEMES).forEach(([k,t])=>{const b=el('button'),dot=el('i');b.type='button';b.dataset.k=k;dot.style.background=`linear-gradient(135deg,${t[1]},${t[3]})`;b.append(dot,el('span',t[0]));b.onclick=()=>setTheme(k);box.append(b)}));
applyTheme();
const WALLS={def:['#a79cff','#7f72e8'],mint:['#9fe6cf','#5cbfa6'],persik:['#ffc2a8','#f28d7c'],warn:['#ffc977','#e39235'],bad:['#f09aa8','#c94e68']};
function room(state,mood,cheek,wear,jar){
  const h=new Date().getHours(),night=h<6||h>=18,dusk=h>=15&&h<18;
  const sky=night?['#1c1b4d','#453e8c']:dusk?['#ff9d76','#ffd59a']:['#7fcdff','#d6f2ff'];
  const th=THEMES[theme()],[w1,w2]=WALLS[state||S.wall]||[th[1],th[2]];
  const sx=dusk?300:334,sy=dusk?148:100;
  const light=night?'<circle cx="336" cy="100" r="30" fill="url(#glow)"/><circle cx="336" cy="100" r="13" fill="#fff3c4"/><circle cx="342" cy="96" r="11" fill="#27245c"/><g fill="#fff" class="twinkle"><circle cx="296" cy="92" r="1.8"/><circle cx="350" cy="136" r="1.5"/><circle cx="294" cy="140" r="1.2"/></g>'
    :`<circle cx="${sx}" cy="${sy}" r="34" fill="url(#glow)"/><circle cx="${sx}" cy="${sy}" r="13" fill="#ffdd57"/><g class="cloud" fill="#fff" opacity=".92"><path d="M284 122q3-13 17-9q10-11 20 2q14-1 12 10h-48z"/></g>`;
  const level=jar>0?Math.max(1,Math.round(Math.min(1,jar)*4)):0,deco=S.deco||[];
  const glow=[0,1,2,3,4,5,6,7].map(i=>{const x=10.5+i*51.25,y=41+24*Math.abs(Math.sin((x+10)/102*Math.PI));return `<circle class="twinkle" style="animation-delay:${i*.23}s" cx="${x}" cy="${y}" r="${night?20:13}" fill="url(#glow)"/>`}).join('');
  return `<svg viewBox="0 0 390 390" role="img" aria-label="Kamar hamster">
  <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w2}"/><stop offset=".85" stop-color="${w1}"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
  <rect width="390" height="390" fill="url(#wall)"/>
  <g class="tap" data-hit="window"><rect x="272" y="78" width="92" height="87" rx="30" fill="url(#sky)"/>${light}</g>
  <g pointer-events="none">${pic('room')}${deco.includes('poster')?pic('poster'):''}</g>
  <g class="tap" data-hit="jar"><g pointer-events="none">${pic('jar-'+level)}</g><rect x="30" y="150" width="72" height="90" fill="#000" opacity="0"/></g>
  <g class="tap" data-hit="wheel"><g class="wheel" pointer-events="none">${pic('wheel')}</g><circle cx="56" cy="304" r="36" fill="#000" opacity="0"/></g>
  <g pointer-events="none">${pic(deco.includes('tanaman')?'plant':'bowl')}${deco.includes('lampu')?pic('lamp')+glow:''}${pic('rug-'+theme())}${pic('shadow')}</g>
  <g id="pet" class="tap">${hamster(mood,cheek,wear)}</g>
  ${night?'<rect width="390" height="390" fill="#141046" opacity=".15" pointer-events="none"/><circle cx="195" cy="220" r="190" fill="url(#glow)" opacity=".25" pointer-events="none"/>':''}</svg>`}
// bunyi cicit pendek
let ac;function squeak(notes){if(S&&S.mute)return;try{ac=ac||new AudioContext();notes.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.35,t+.07);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.1)})}catch(e){}}
let shown=0,countId;
function countTo(n){cancelAnimationFrame(countId);const from=shown,t0=performance.now();shown=n;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){$('left').textContent=rp(n);return}
  const step=now=>{const k=Math.min(1,(now-t0)/600);$('left').textContent=rp(Math.round(from+(n-from)*(1-(1-k)**3)));if(k<1)countId=requestAnimationFrame(step)};countId=requestAnimationFrame(step)}
let toastT;function toast(t,label,fn){const box=$('toast'),b=$('toastBtn');$('toastText').textContent=t;b.hidden=!label;b.textContent=label||'';b.onclick=()=>{box.classList.remove('on','act');fn()};
  box.classList.add('on');box.classList.toggle('act',!!label);clearTimeout(toastT);toastT=setTimeout(()=>box.classList.remove('on','act'),label?5000:2200)}
const hideToast=()=>$('toast').classList.remove('on','act');
let askDone,askCancel=null;function closeAsk(){$('ask').hidden=true;$('askAlt')?.remove();const c=askCancel;askCancel=null;if(c)c()}
function ask(title,text,yes,fn){closeAsk();$('askTitle').textContent=title;$('askText').textContent=text;$('askYes').textContent=yes;askDone=fn;$('ask').hidden=false;$('askNo').focus()}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function row(list,cat,title,sub,amount,buttons){const li=el('li'),w=el('span',title,'who');if(sub)w.append(el('small',sub));li.append(icon(cat),w,el('b',amount));
  buttons.forEach(([t,fn,aria,cls])=>{const b=el('button',t,'mini '+(cls||''));b.type='button';if(aria)b.setAttribute('aria-label',aria);b.onclick=fn;li.append(b)});list.append(li)}

let tab='home';
function show(t){tab=t;month=null;$('search').value='';['home','history','shop','plan'].forEach(v=>$('v-'+v).hidden=v!==t);
  document.querySelectorAll('nav [data-tab]').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===t?'page':'false'));scrollTo(0,0)}
function setup(editing){(editing?$('akunRumah'):$('akunAwal')).append($('akun'));$('app').hidden=true;$('setup').hidden=false;$('cancelSetup').hidden=!editing;$('restore0').hidden=editing;$('startBtn').textContent=editing?'Simpan':'Mulai';$('setupTitle').textContent=editing?'Ubah data':'Kenalan dulu';$('setupArt').innerHTML=ART('happy',.4);
  $('sPay').min=J.addDays(today(),1);$('sPay').value=S&&S.payday>today()?S.payday:'';$('sBal').value=S?S.balance.toLocaleString('id-ID'):'';$('sSave').value=S&&S.save?S.save.toLocaleString('id-ID'):'';scrollTo(0,0)}
let drawn='';
function render(){
  if(!S)return setup(false);
  G.init(S);
  $('akunRumah').append($('akun'));$('setup').hidden=true;$('app').hidden=false;$('setupArt').textContent='';
  const t=today(),r=J.hitung(S,t),ratio=r.jatah?Math.min(1,Math.max(0,r.left)/r.jatah):0;
  if(S.log[t]!==r.jatah){S.log[t]=r.jatah;save()}
  const state=r.left<0||r.jatah===0?'bad':ratio<.3?'warn':'',streak=J.streak(S,t);
  if(streak>(S.best||0)){S.best=streak;save()}
  const art=room(state,state==='bad'?'panic':state==='warn'?'worry':'happy',ratio,S.wear,S.balance>0?r.free/S.balance:0);if(art!==drawn)$('scene').innerHTML=drawn=art;
  $('money').className='card money '+state;
  $('say').textContent=r.expired?'Tanggalnya udah lewat. Mulai periode baru, ya.':r.jatah===0?'Lumbungku kosong… tahan dulu jajannya.':r.left<0?'Waduh, kebablasan. Besok kita irit ya.':r.left===0?'Jatah hari ini pas habis.':ratio<.3?'Pelan-pelan, tinggal dikit.':r.spent?'Masih aman. Pinter.':'Pipiku penuh! Jatah hari ini masih utuh.';
  $('leftLbl').textContent=r.left<0?'Lewat jatah hari ini':'Masih boleh dipakai hari ini';
  countTo(Math.abs(r.left));
  $('meter').style.width=ratio*100+'%';
  $('leftSub').textContent='Terpakai '+rp(r.spent)+' dari jatah '+rp(r.jatah);
  $('streakPill').innerHTML=FLAME;$('streakPill').append(String(streak));$('streakPill').title=streak+' hari hemat berturut-turut';$('streakPill').setAttribute('aria-label','Streak '+streak+' hari');
  $('sound').setAttribute('aria-checked',!S.mute);$('music').setAttribute('aria-checked',!!S.music);
  hud();quests();shop();reminder();$('payCard').hidden=!r.expired;backupInfo();
  const a=$('alert');a.hidden=!r.short;a.textContent='Uangmu kurang '+rp(r.short)+' buat nutup tagihan dan sisihan.';
  $('days').textContent=r.expired?'0':r.days;$('free').textContent=short(r.free);$('tomorrow').textContent=r.tomorrow===null?'gajian':short(r.tomorrow);
  const tl=$('today');tl.textContent='';
  S.spend.filter(x=>x.date===t).reverse().forEach(x=>spendRow(tl,x));
  if(!tl.children.length)tl.append(el('li','Belum ada. Tekan tombol kuning buat nyatat.','empty'));

  $('streakBig').textContent=streak+' hari';
  $('streakText').textContent=streak?'Berturut-turut ga lewat jatah. Jangan putus!':'Buka tiap hari dan jangan lewat jatah, streak-nya mulai besok.';
  const days=[...Array(7)].map((_,i)=>J.addDays(t,i-6)),vals=days.map(d=>S.spend.filter(x=>x.date===d).reduce((s,x)=>s+x.amount,0)),max=Math.max(1,...vals),w=$('week');w.textContent='';
  days.forEach((d,i)=>{const c=el('div'),bar=el('i');bar.style.height=vals[i]/max*85+'px';if(vals[i]>(S.log[d]??Infinity))bar.className='over';
    c.append(el('span',vals[i]?short(vals[i]):''),bar,el('span',new Date(d+'T12:00').toLocaleDateString('id-ID',{weekday:'short'})));w.append(c)});
  drawHistory();

  const bl=$('bills');bl.textContent='';
  S.bills.forEach((b,i)=>{if(b.paid)return;row(bl,'belanja',b.name,'disisihkan',rp(b.amount),[['Bayar',()=>{b.paid=true;S.balance-=b.amount;save();render();toast(b.name+' lunas','Urungkan',()=>{b.paid=false;S.balance+=b.amount;save();render()})},'Bayar '+b.name,'pay'],['✕',()=>{S.bills.splice(i,1);save();render();toast(b.name+' dihapus','Urungkan',()=>{S.bills.splice(i,0,b);save();render()})},'Hapus '+b.name]])});
  if(!bl.children.length)bl.append(el('li','Belum ada tagihan.','empty'));
  $('planInfo').textContent='Saldo '+rp(S.balance)+', uang berikutnya '+new Date(S.payday+'T12:00').toLocaleDateString('id-ID',{day:'numeric',month:'long'})+', disisihkan '+rp(S.save)+'.';
}

const FLAME='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 1.500-5 3-6 0 2 1 3 2 3 0-4 0-7 2-10z" fill="#ffb02e"/><path d="M12 13c3 3 3 4 3 5.500a3 3 0 0 1-6 0c0-1.500 1-2.500 3-5.500z" fill="#ffe27a"/></svg>';
const SEEDICON='<img class="ic3" src="img/sprite-seed.webp" alt="">';
const longDate=d=>new Date(d+'T12:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'});
function spendRow(list,x){const li=el('li'),b=el('button',undefined,'row'),name=(CATS[x.cat]||CATS.lain)[0],w=el('span',x.note||name,'who');b.type='button';if(x.note)w.append(el('small',name));
  b.append(icon(x.cat),w,el('b',rp(x.amount)));b.setAttribute('aria-label','Ubah '+(x.note||name)+' '+rp(x.amount));b.onclick=()=>sheet(true,x.id);li.append(b);list.append(li)}
let month=null;
function drawHistory(){const t=today(),now=t.slice(0,7),m=month||now,first=S.spend.concat(S.incomes).reduce((a,x)=>x.date.slice(0,7)<a?x.date.slice(0,7):a,now);
  $('monthName').textContent=new Date(m+'-15T12:00').toLocaleDateString('id-ID',{month:'long',year:'numeric'});$('prevM').disabled=m<=first;$('nextM').disabled=m>=now;
  const all=D.byDay(S,m),out=all.reduce((s,d)=>s+d.total,0),inc=S.incomes.filter(x=>x.date.startsWith(m)).reduce((s,x)=>s+x.amount,0);
  $('mOut').textContent=rp(out);$('mIn').textContent=rp(inc);$('mAvg').textContent=rp(all.length?Math.round(out/all.length):0);
  const tot={};all.forEach(d=>d.items.forEach(x=>tot[x.cat]=(tot[x.cat]||0)+x.amount));
  const bc=$('byCat'),top=Math.max(1,...Object.values(tot));bc.textContent='';
  Object.entries(tot).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>{const li=el('li'),who=el('span',CATS[k][0],'who'),bar=el('div',undefined,'bar'),f=el('i');who.append(el('small',Math.round(v/out*100)+'% dari bulan ini'));f.style.width=v/top*100+'%';f.style.background=CATS[k][1];bar.append(f);who.append(bar);li.append(icon(k),who,el('b',rp(v)));bc.append(li)});
  if(!bc.children.length)bc.append(el('li','Belum ada pengeluaran di bulan ini.','empty'));
  const q=$('search').value,box=$('all');box.textContent='';
  D.byDay(S,m,q).forEach(d=>{const g=el('div',undefined,'daygroup'),head=el('div',undefined,'dayhead'),ul=el('ul');head.append(el('span',longDate(d.date)),el('span',rp(d.total)));d.items.forEach(x=>spendRow(ul,x));g.append(head,ul);box.append(g)});
  if(!box.children.length)box.append(el('p',q?'Ga ada yang cocok.':'Belum ada transaksi di bulan ini.','empty'))}
const stepMonth=n=>{const d=new Date((month||today().slice(0,7))+'-15T12:00');d.setMonth(d.getMonth()+n);month=J.ymd(d).slice(0,7);drawHistory()};
$('prevM').onclick=()=>stepMonth(-1);$('nextM').onclick=()=>stepMonth(1);$('search').oninput=drawHistory;

// ---- backup, pulihkan, ekspor
function backupInfo(){let last;try{last=localStorage.getItem(KEY+'-backup')}catch(e){}
  $('backupInfo').textContent=(last?'Backup terakhir '+longDate(last)+'.':'Belum pernah backup.')+' Simpan filenya di Drive atau kirim ke diri sendiri.'}
function download(name,type,content){if(window.Android&&Android.saveFile)return Android.saveFile(name,type,content);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function savedBackup(){try{localStorage.setItem(KEY+'-backup',today())}catch(e){}backupInfo();toast('Backup tersimpan')}
$('backup').onclick=()=>{download('nibble-backup-'+today()+'.json','application/json',D.toBackup(S,theme()));if(!(window.Android&&Android.saveFile))savedBackup()};
window.fileSaved=name=>{if(name.endsWith('.json'))savedBackup();else toast('File tersimpan')};
$('csv').onclick=()=>download('nibble-transaksi-'+today()+'.csv','text/csv','\ufeff'+D.toCSV(S));
$('restore').onclick=$('restore0').onclick=()=>$('file').click();
$('file').onchange=()=>{const f=$('file').files[0];$('file').value='';if(!f)return;if(f.size>5e6)return toast('File terlalu besar');
  f.text().then(t=>{const b=D.fromBackup(t);if(!b)return toast('Ini bukan file backup Nibble');
    const apply=()=>{const remind=S&&S.remind;hideToast();S=b.data;S.remind=remind||null;save();if(THEMES[b.theme])setTheme(b.theme);show('home');render();toast('Data dipulihkan')};
    if(S)ask('Ganti data sekarang?','Semua data di perangkat ini diganti dengan isi file backup.','Pulihkan',apply);else apply()})};
$('wipe').onclick=()=>ask('Hapus semua data?',akun.aktif()?'Catatan di perangkat ini dihapus dan kamu keluar dari akun. Data online tetap ada.':'Catatan, tagihan, biji, dan barang hamster hilang permanen. Simpan backup dulu kalau masih butuh.','Hapus',()=>{
  akun.keluar();wipeLocal()});
function wipeLocal(){
  if(S&&S.remind&&window.Android)Android.cancelReminder();hideToast();S=null;try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'-backup');localStorage.removeItem(KEY+'-rusak')}catch(e){}clearInterval(musicT);musicT=0;render()}
$('askNo').onclick=()=>closeAsk();$('askYes').onclick=()=>{const fn=askDone;askCancel=null;closeAsk();fn()};
// dialog dengan satu atau dua pilihan; hasilnya nomor pilihan, atau null kalau batal
function pilih(title,text,labels){return new Promise(ok=>{closeAsk();ask(title,text,labels[0],()=>ok(0));askCancel=()=>ok(null);
  if(labels[1]){const b=el('button',labels[1],'btn quiet press');b.type='button';b.id='askAlt';b.onclick=()=>{askCancel=null;closeAsk();ok(1)};$('askYes').closest('.card').append(b)}})}

$('cancelSetup').onclick=()=>render();$('newPeriod').onclick=()=>setup(true);
addEventListener('storage',e=>{if(e.key===KEY){load();if($('setup').hidden||!S)render()}});

function burst(glyphs,n,y,colors){const sc=$('scene');for(let i=0;i<n;i++){const f=el('span',glyphs,'fx');f.style.left=(30+Math.random()*40)+'%';f.style.top=y+'%';f.style.color=colors[i%colors.length];f.style.setProperty('--x',(Math.random()*90-45)+'px');f.style.animationDelay=i*50+'ms';sc.append(f);setTimeout(()=>f.remove(),1600)}}
function confetti(){const c=['#ffd44d','#ff5f96','#6ee0c4','#8f86f5','#fff'];for(let i=0;i<36;i++){const p=document.createElement('i');p.className='confetti';p.style.left=Math.random()*100+'vw';p.style.background=c[i%5];p.style.animationDelay=Math.random()*.4+'s';p.style.setProperty('--x',(Math.random()*120-60)+'px');document.body.append(p);setTimeout(()=>p.remove(),2200)}}
function say(t){$('say').textContent=t}
function earn(key,msg,quiet){const n=G.reward(S,today(),key);if(!n)return 0;save();hud();quests();if(!quiet)toast('+'+n+' biji. '+msg);squeak([800,1000,1300]);
  if(['catat','elus','suap'].every(k=>S.daily.done[k])&&!S.daily.party){S.daily.party=true;S.seeds+=5;save();hud();confetti();setTimeout(()=>toast('Semua misi beres! Bonus +5 biji'),900)}return n}
function hud(){$('seedPill').innerHTML=SEEDICON;$('seedPill').append(String(S.seeds));$('seedPill').setAttribute('aria-label',S.seeds+' biji, buka toko');$('lv').textContent=G.level(S);$('lvbar').style.width=(S.love%10)*10+'%';$('purse').textContent=S.seeds+' biji'}
function quests(){const d=G.day(S,today()).done,box=$('quests');box.textContent='';
  [['catat','Catat satu pengeluaran','Tombol kuning di bawah'],['elus','Elus hamstermu','Usap badannya pakai jari'],['suap','Suapin satu biji','Tombol Suapin di kamar']].forEach(([k,t,h])=>{
    const li=el('li',undefined,d[k]?'done':''),tick=el('span',d[k]?'✓':'','tick'),who=el('span',t,'who');who.append(el('small',h));li.append(tick,who,el('b','+'+G.REWARD[k]));box.append(li)})}
function replay(node,cls){node.classList.remove(cls);node.getBoundingClientRect();node.classList.add(cls)}
const pick=a=>a[Math.random()*a.length|0];
function pet(){replay($('ham'),'hop');squeak([900,1200]);burst('✦',4,45,['#ffd44d','#fff']);burst('♥',1,45,['#ff5f96']);
  say(pick(['Hihi, geli!','Aku lagi jagain dompetmu.','Udah minum air belum?','Simpan bijinya buat besok ya.','Kamu pasti bisa hemat hari ini.']))}
let purrT;function stroke(){$('ham').classList.add('bliss');clearTimeout(purrT);purrT=setTimeout(()=>$('ham')?.classList.remove('bliss'),600)}
function feed(){if(!G.feed(S))return toast('Bijimu habis. Selesaikan misi buat dapet lagi.');save();
  const sc=$('scene'),seed=el('i',undefined,'seed fly');sc.append(seed);setTimeout(()=>{seed.remove();replay($('ham'),'chomp');squeak([500,420,520,440]);burst('+1',1,45,['#ffd44d']);burst('✦',3,45,['#fff','#ffd44d']);say(pick(['Nyam!','Enak banget!','Makasih ya!','Satu lagi dong?']));
    if(S.love%10===0){confetti();toast('Naik ke level '+G.level(S)+'!')}},550);hud();earn('suap','Hamstermu kenyang.')}
function shop(){const boxes={topi:$('shop-topi'),baju:$('shop-baju'),kamar:$('shop-kamar'),dinding:$('shop-dinding')};Object.values(boxes).forEach(b=>b.textContent='');
  Object.entries(G.ITEMS).forEach(([k,[name,kind,price,need]])=>{const own=G.owns(S,k),on=S.wear===k||S.body===k||S.wall===k||S.deco.includes(k),b=el('button',undefined,own?'':'lock');b.type='button';
    const art=kind==='topi'?thumb('wear-'+k):kind==='baju'?thumb(k+'-bad'):kind==='kamar'?thumb({poster:'poster',tanaman:'plant',lampu:'lamp'}[k]):`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="${WALLS[k][0]}" stroke="${WALLS[k][1]}" stroke-width="4"/></svg>`;
    b.innerHTML=art;b.append(el('b',name),el('small',own?(on?'Dipakai':'Pakai'):price+' biji'));if(!own&&need)b.append(el('small','atau hemat '+need+' hari'));
    b.setAttribute('aria-pressed',on);b.onclick=()=>{const fresh=!G.owns(S,k);if(!G.buy(S,k))return toast('Kurang '+(price-S.seeds)+' biji lagi');G.use(S,k);save();render();squeak([700,900,1200]);if(fresh){confetti();toast(name+' jadi milikmu!')}};boxes[kind].append(b)})}
// ---- musik latar: lagu kotak musik pendek, dibuat langsung oleh app
const TUNE=[523,659,784,659,880,784,659,0,587,698,880,698,784,659,523,0],BASS=[131,0,0,0,175,0,0,0,147,0,0,0,196,0,0,0];
let beat=0,musicT=0;
function note(f,dur,vol,type){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur)}
function music(){clearInterval(musicT);musicT=0;if(!S||!S.music||document.hidden)return;
  try{ac=ac||new AudioContext();ac.resume();musicT=setInterval(()=>{const i=beat++%16;if(TUNE[i])note(TUNE[i],.55,.04,'sine');if(BASS[i])note(BASS[i],1.3,.05,'triangle')},300)}catch(e){}}
$('music').onclick=()=>{S.music=!S.music;save();render();music()};
// browser baru mengizinkan suara setelah disentuh
addEventListener('pointerdown',()=>{if(S&&S.music){if(!musicT)music();else ac.resume()}});

// ---- mini game: geser hamster, tangkap biji, hindari tas belanja
const gm={on:false},cv=$('cv'),cx=cv.getContext('2d');
let hamImgs=[];const sprite=n=>Object.assign(new Image(),{src:'img/sprite-'+n+'.webp'}),seedImg=sprite('seed'),bagImg=sprite('bag');
function hamPicture(){hamImgs=hamLayers('happy',1,S.wear).map(n=>{const i=new Image();i.onload=()=>{if(!gm.on)draw2()};i.src='img/'+n+'.webp';i.box=BOX[n];return i})}
function fit(){const r=$('game').getBoundingClientRect(),d=devicePixelRatio||1;gm.w=r.width;gm.h=r.height;cv.width=r.width*d;cv.height=r.height*d;cx.setTransform(d,0,0,d,0,0)}
function openGame(){$('game').hidden=false;hamPicture();fit();const left=G.PLAY_CAP-(G.day(S,today()).play||0);
  $('gTitle').textContent='Tangkap biji';$('gText').textContent='Geser buat gerakin hamster. Biji +1, biji emas +5, tas belanja -3. '+(left?'Masih bisa dapet '+left+' biji hari ini.':'Jatah biji dari game udah penuh, main buat seru aja.');
  $('gStart').textContent='Mulai';$('gPanel').hidden=false;$('gScore').textContent='Skor 0';$('gTime').textContent='30 dtk';gm.x=gm.w/2;gm.items=[];gm.pops=[];draw2()}
function closeGame(){gm.on=false;cancelAnimationFrame(gm.raf);$('game').hidden=true;render()}
function startGame(){Object.assign(gm,{on:true,score:0,time:30,items:[],pops:[],next:0,last:performance.now(),x:gm.w/2});$('gPanel').hidden=true;squeak([700,900,1200]);gm.raf=requestAnimationFrame(tick)}
function tick(now){if(!gm.on)return;const dt=Math.min(.05,(now-gm.last)/1000);gm.last=now;gm.time-=dt;gm.next-=dt;
  const fast=1+(30-gm.time)/30;
  if(gm.next<=0){const r=Math.random();gm.items.push({x:30+Math.random()*(gm.w-60),y:-30,kind:r<.08?'gold':r<.3?'bag':'seed',v:(170+Math.random()*90)*fast,a:Math.random()*6});gm.next=.55/fast}
  const hy=gm.h-90;
  gm.items=gm.items.filter(it=>{it.y+=it.v*dt;it.a+=dt*3;
    if(it.y>hy-55&&it.y<hy+20&&Math.abs(it.x-gm.x)<52){const p=it.kind==='gold'?5:it.kind==='bag'?-3:1;gm.score=Math.max(0,gm.score+p);gm.pops.push({x:it.x,y:hy-70,t:(p>0?'+':'')+p,life:.7,c:p>0?'#fff':'#ffd0d8'});
      squeak(p<0?[220,160]:p>1?[900,1200,1500]:[1000]);if(p<0&&navigator.vibrate)navigator.vibrate(60);return false}
    return it.y<gm.h+40});
  gm.pops=gm.pops.filter(p=>{p.life-=dt;p.y-=50*dt;return p.life>0});
  $('gScore').textContent='Skor '+gm.score;$('gTime').textContent=Math.max(0,Math.ceil(gm.time))+' dtk';
  draw2();if(gm.time<=0)return endGame();gm.raf=requestAnimationFrame(tick)}
function draw2(){const {w,h}=gm,g=cx.createLinearGradient(0,0,0,h);g.addColorStop(0,THEMES[theme()][3]);g.addColorStop(1,THEMES[theme()][5]);cx.fillStyle=g;cx.fillRect(0,0,w,h);
  cx.fillStyle='#e0a56e';cx.fillRect(0,h-40,w,40);cx.fillStyle='#b9774a';cx.fillRect(0,h-40,w,6);
  for(const it of gm.items){cx.save();cx.translate(it.x,it.y);cx.rotate(Math.sin(it.a)*.5);
    const im=it.kind==='bag'?bagImg:seedImg,h=it.kind==='gold'?50:it.kind==='bag'?48:34;if(it.kind==='gold'){cx.shadowColor='#fff6b0';cx.shadowBlur=22}
    if(im.complete&&im.naturalWidth){const w2=h*im.naturalWidth/im.naturalHeight;cx.drawImage(im,-w2/2,-h/2,w2,h)}
    cx.restore()}
  for(const i of hamImgs)if(i.complete&&i.naturalWidth){const k=.68,[x,y,bw,bh]=i.box;cx.drawImage(i,gm.x+(x-195)*k,h-14+(y-356)*k,bw*k,bh*k);
    if(i===hamImgs[0]){cx.fillStyle='#fff';for(const ex of[166.5,222.5]){cx.beginPath();cx.arc(gm.x+(ex+3-195)*k,h-14+(185.5-356)*k,3.6*k,0,7);cx.arc(gm.x+(ex-3.5-195)*k,h-14+(195-356)*k,1.8*k,0,7);cx.fill()}}}
  cx.font='700 24px Fredoka,system-ui';cx.textAlign='center';for(const p of gm.pops){cx.fillStyle=p.c;cx.fillText(p.t,p.x,p.y)}}
function endGame(){gm.on=false;const n=G.playReward(S,today(),gm.score);save();hud();
  $('gTitle').textContent='Skor '+gm.score;S.high=Math.max(S.high||0,gm.score);save();
  $('gText').textContent=(n?'Dapet '+n+' biji. ':'Ga dapet biji kali ini. ')+'Rekormu '+S.high+'.';$('gStart').textContent='Main lagi';$('gPanel').hidden=false;if(n)confetti()}
function steer(e){const r=cv.getBoundingClientRect();gm.x=Math.max(50,Math.min(gm.w-50,e.clientX-r.left));if(!gm.on)draw2()}
cv.addEventListener('pointerdown',steer);cv.addEventListener('pointermove',steer);
addEventListener('keydown',e=>{if($('game').hidden)return;if(e.key==='ArrowLeft')gm.x=Math.max(50,gm.x-36);if(e.key==='ArrowRight')gm.x=Math.min(gm.w-50,gm.x+36);if(e.key==='Escape')closeGame()});
addEventListener('resize',()=>{if(!$('game').hidden){fit();draw2()}});
$('play').onclick=openGame;$('gStart').onclick=startGame;$('gClose').onclick=closeGame;

// ---- pengingat harian (hanya di app Android)
function reminder(){const can=!!window.Android;$('remRow').hidden=!can;
  $('remBtn').textContent=S.remind?'Matikan':'Nyalakan';if(S.remind)$('remTime').value=S.remind;
  $('remInfo').textContent=!can?'Pengingat cuma ada di app Android (APK).':S.remind?'Hamster bakal ngingetin tiap hari sekitar jam '+S.remind+'.':'Pilih jam, nanti muncul notifikasi tiap hari.'}
$('remBtn').onclick=()=>{if(S.remind){Android.cancelReminder();S.remind=null}else{const t=$('remTime').value||'20:00',[h,m]=t.split(':').map(Number);Android.setReminder(h,m);S.remind=t;toast('Pengingat jam '+t+' nyala')}save();reminder()};

$('sound').onclick=()=>{S.mute=!S.mute;save();render();squeak([900])};
$('feed').onclick=feed;$('seedPill').onclick=()=>{show('shop');render()};

// sentuhan di kamar: elus, colek, dan mata yang ngikutin jari
let down=null;
const sceneBox=$('scene');
sceneBox.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,hit:e.target.closest('#pet')?'pet':e.target.closest('[data-hit]')?.dataset.hit,dist:0}});
sceneBox.addEventListener('pointermove',e=>{if(!down||down.hit!=='pet')return;down.dist+=Math.hypot(e.clientX-down.x,e.clientY-down.y);down.x=e.clientX;down.y=e.clientY;
  if(down.dist>60){stroke();if(Math.random()<.12){burst('✦',1,45,['#ffd44d']);squeak([1100])}}
  if(down.dist>220&&!down.done){down.done=true;say('Mmm… enak dielus.');S.love++;save();hud();earn('elus','Dia senang.')}});
addEventListener('pointerup',()=>{if(!down)return;const d=down;down=null;
  if(d.hit==='pet'&&d.dist<15)pet();
  else if(d.hit==='jar'){const r=J.hitung(S,today());say('Uang bebasmu '+rp(r.free)+' buat '+r.days+' hari.')}
  else if(d.hit==='wheel'){const w=document.querySelector('.wheel');w.classList.add('fast');squeak([600,700,800,900]);say('Wiiii!');setTimeout(()=>w.classList.remove('fast'),2500)}
  else if(d.hit==='window'){const h=new Date().getHours();say(h<11?'Pagi! Jangan lupa sarapan.':h<15?'Siang. Masak sendiri lebih irit loh.':h<18?'Sore. Jajannya direm dulu ya.':'Udah malam. Yuk catat sebelum tidur.')}});
addEventListener('pointermove',e=>{const h=document.getElementById('ham');if(!h)return;const b=h.getBoundingClientRect(),dx=e.clientX-(b.x+b.width/2),dy=e.clientY-(b.y+b.height*.4),d=Math.hypot(dx,dy)||1;
  document.querySelectorAll('.look').forEach(l=>l.setAttribute('transform',`translate(${(dx/d*3.5).toFixed(1)} ${(dy/d*3.5).toFixed(1)})`))});

// lembar catat: keypad sendiri, efeknya langsung kelihatan. editing = id transaksi yang diubah
let typed='',cat='makan',date='',editing=null;
function sheet(open,id){$('shade').hidden=!open;if(!open)return;hideToast();const x=id&&S.spend.find(i=>i.id===id);editing=x?x.id:null;
  typed=x?String(x.amount):'';cat=x?x.cat:cat;date=x?x.date:today();$('note').value=x?x.note:'';$('dPick').max=today();
  $('sheetTitle').textContent=x?'Ubah transaksi':'Mau gigit berapa?';$('ok').textContent=x?'Simpan':'Catat';$('del').hidden=!x;draw();$('close').focus()}
function draw(){const n=Number(typed)||0,p=$('preview'),t=today();$('typed').textContent=rp(n);
  document.querySelectorAll('.cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===cat));
  $('dToday').setAttribute('aria-pressed',date===t);$('dYest').setAttribute('aria-pressed',date===J.addDays(t,-1));$('dPick').value=date;
  p.className='';if(!n){p.textContent='Ketik nominalnya, efeknya langsung kelihatan.';return}
  if(date!==t){p.textContent='Dicatat untuk '+longDate(date)+'. Saldo ikut disesuaikan.';return}
  const old=editing&&S.spend.find(i=>i.id===editing),base=old?{...S,balance:S.balance+old.amount,spend:S.spend.filter(i=>i!==old)}:S,r=J.coba(base,t,n);
  if(r.free<0){p.className='bad';p.textContent='Ini bakal makan uang tagihan/sisihan sebesar '+rp(Math.min(n,-r.free))+'.'}
  else if(r.left<0){p.className='warn';p.textContent='Lewat jatah '+rp(-r.left)+(r.tomorrow===null?'.':'. Jatah besok jadi '+rp(r.tomorrow)+'.')}
  else{p.className='ok';p.textContent='Aman. Sisa jatah hari ini '+rp(r.left)+'.'}}
function press(k){typed=k==='del'?typed.slice(0,-1):(typed+k).replace(/^0+/,'').slice(0,9);draw()}
['1','2','3','4','5','6','7','8','9','000','0','del'].forEach(k=>{const b=el('button',k==='del'?'⌫':k,'press');b.type='button';if(k==='del')b.setAttribute('aria-label','Hapus angka');b.onclick=()=>press(k);$('keys').append(b)});
Object.keys(CATS).forEach(k=>{const b=el('button');b.type='button';b.dataset.k=k;b.append(icon(k),el('span',CATS[k][0]));b.onclick=()=>{cat=k;draw()};$('cats').append(b)});
$('dToday').onclick=()=>{date=today();draw()};$('dYest').onclick=()=>{date=J.addDays(today(),-1);draw()};
$('dPick').onchange=()=>{const v=$('dPick').value;if(v&&v<=today())date=v;draw()};
$('ok').onclick=()=>{const n=Number(typed);if(!n)return toast('Ketik nominalnya dulu');const data={date,amount:n,cat,note:$('note').value};
  if(editing){D.editSpend(S,editing,data);save();sheet(false);render();return toast('Perubahan disimpan')}
  const x=D.addSpend(S,data);save();sheet(false);if(tab!=='history')show('home');render();
  const sc=$('scene');replay($('ham'),'chomp');squeak([500,420,520,440]);for(let i=0;i<5;i++){const s=el('i',undefined,'seed');s.style.setProperty('--x',(i-2)*34+'px');s.style.animationDelay=i*60+'ms';sc.append(s);setTimeout(()=>s.remove(),1100)}
  if(navigator.vibrate)navigator.vibrate(30);const got=date===today()?earn('catat','',true):0;toast(rp(n)+' dicatat'+(got?' · +'+got+' biji':''),'Urungkan',()=>{D.removeSpend(S,x.id);save();render()})};
$('del').onclick=()=>{const undo=D.removeSpend(S,editing);save();sheet(false);render();toast('Transaksi dihapus','Urungkan',()=>{undo();save();render()})};
$('add').onclick=()=>sheet(true);$('close').onclick=()=>sheet(false);$('shade').onclick=e=>{if(e.target===$('shade'))sheet(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('ask').hidden)closeAsk();else if(!$('shade').hidden)sheet(false);return}
  if($('shade').hidden||e.target.tagName==='INPUT')return;if(/^\d$/.test(e.key))press(e.key);else if(e.key==='Backspace')press('del')});
const NAV={home:['Hari ini','<path d="M3 11l9-8 9 8M5 10v10h14V10"/>'],history:['Riwayat','<path d="M5 20V11M12 20V4M19 20v-6"/>'],shop:['Toko','<path d="M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>'],plan:['Atur','<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>']};
document.querySelectorAll('nav [data-tab]').forEach(b=>{const [label,path]=NAV[b.dataset.tab];b.innerHTML=svg(path)+label;b.onclick=()=>{show(b.dataset.tab);render()}});
$('add').innerHTML=svg('<path d="M12 5v14M5 12h14"/>','stroke-width="3.5"');

$('setupForm').onsubmit=e=>{e.preventDefault();const bal=J.parseRp($('sBal').value),pay=$('sPay').value;
  if(!bal&&$('sBal').value.trim()!=='0')return toast('Isi uang kamu, mis. 600rb');
  if(!(pay>today()))return toast('Pilih tanggal setelah hari ini');
  const newPeriod=S&&S.payday<=today();
  S=Object.assign(S||D.sanitize({log:{}}),{balance:bal,payday:pay,save:J.parseRp($('sSave').value)});
  if(newPeriod)S.bills=S.bills.filter(b=>!b.paid);
  save();show('home');render();hello()};
$('billForm').onsubmit=e=>{e.preventDefault();const n=J.parseRp($('bAmt').value);if(!n)return toast('Isi nominal tagihannya');
  S.bills.push({id:D.newId(),name:$('bName').value.trim()||'Tagihan',amount:n,paid:false});$('bName').value=$('bAmt').value='';save();render()};
$('inForm').onsubmit=e=>{e.preventDefault();const n=J.parseRp($('inAmt').value);if(!n)return toast('Isi nominalnya');S.balance+=n;const inc={id:D.newId(),date:today(),amount:n};S.incomes.push(inc);$('inAmt').value='';save();render();toast(rp(n)+' masuk. Nyam!','Urungkan',()=>{const i=S.incomes.indexOf(inc);if(i<0)return;S.incomes.splice(i,1);S.balance-=n;save();render()})};
$('edit').onclick=()=>setup(true);
function backStep(){if(!$('ask').hidden){closeAsk();return true}if(!$('game').hidden){closeGame();return true}if(!$('shade').hidden){sheet(false);return true}if(S&&!$('setup').hidden){render();return true}if(tab!=='home'){show('home');return true}return false}
// hadiah buka app, plus bonus kalau kemarin tidak lewat jatah
function hello(){if(!S||!$('setup').hidden)return;const got=G.reward(S,today(),'datang'),good=J.streak(S,today())>0?G.reward(S,today(),'hemat'):0;
  if(got||good){save();hud();setTimeout(()=>{toast('+'+(got+good)+(good?' biji. Kemarin kamu hemat!':' biji karena mampir hari ini'));if(good)confetti()},500)}}
document.addEventListener('visibilitychange',()=>{music();if(document.hidden&&gm.on){gm.on=false;$('gTitle').textContent='Jeda';$('gText').textContent='Ronde dihentikan.';$('gStart').textContent='Main lagi';$('gPanel').hidden=false}if(!document.hidden&&$('setup').hidden){render();hello()}});
if(window.Android)document.querySelectorAll('.webonly').forEach(e=>e.remove());
// pasang sebagai aplikasi (web)
else{let prompt2;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt2=e;const c=$('installCard');if(c)c.hidden=false});
  $('install').onclick=()=>{prompt2?.prompt();$('installCard').hidden=true};
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})}
// hitung jumlah pengunjung web (Vercel Web Analytics), cuma alamat halaman tanpa isi data; tidak jalan di APK
if(!window.Android&&location.protocol==='https:'){window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
  va('beforeSend',e=>({...e,url:e.url.split(/[?#]/)[0]}));const s=document.createElement('script');s.defer=true;s.src='/_vercel/insights/script.js';document.head.append(s)}
show('home');render();hello();
akun=Akun({nama:'nibble',label:'Nibble',balik:'com.filemon.nibble://login',
  baca:()=>S?D.toDoc(S):null,
  tulis(doc){if(!doc)return wipeLocal();const next=D.fromDoc(doc,S);localStorage.setItem(KEY,JSON.stringify(next));S=next;render()},
  rapikan:D.toDoc,gabung:D.merge,kosong:()=>false,
  async pertama(a,h){if(a.balance===h.balance&&a.payday===h.payday)return D.combine(a,h);
    const n=await pilih('Pakai saldo yang mana?','Akunmu sudah punya catatan. Riwayat keduanya digabung, tapi saldo, tagihan, dan tanggalnya cuma bisa satu.',['Akun: '+rp(a.balance),'Perangkat ini: '+rp(h.balance)]);
    return n===null?null:n?D.combine(h,a):D.combine(a,h)},
  sibuk:()=>!$('shade').hidden||!$('ask').hidden||!$('game').hidden||(S&&!$('setup').hidden)||($('toast').classList.contains('act')&&$('toast').classList.contains('on'))||!!down||['INPUT','TEXTAREA'].includes(document.activeElement?.tagName),
  pilih,toast});
akun.start($('akun'),{teks:'empty',utama:'btn press',biasa:'btn quiet press',bahaya:'danger'});
