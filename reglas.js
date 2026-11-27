// Reglas puras. Cada juego: nuevo(n) -> estado; jugar(s,quien,a) -> bool; bot(s,dificil) -> acción
// Estado común: t (turno), fin (null | ganador | -1 empate), msg {q,txt}, auto {ms} (paso automático)
const azar=a=>a[Math.random()*a.length|0];
const mezclar=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const base=o=>Object.assign({t:0,fin:null,msg:null,auto:null},o);
const mejor=(a,f)=>{const n=a.map(f),m=Math.max(...n);return azar(a.filter((_,i)=>n[i]===m))};
const menor=(a,b)=>a<b?0:b<a?1:-1;
/* ---- Juegos de raya ---- */
function linea(g,b,i){const p=b[i],x=i%g.w,y=i/g.w|0;
 for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const L=[i];
  for(const s of[1,-1])for(let n=1;;n++){const a=x+dx*n*s,c=y+dy*n*s;if(a<0||c<0||a>=g.w||c>=g.h||b[c*g.w+a]!==p)break;L.push(c*g.w+a)}
  if(L.length>=g.k)return L}return null}
function libres(g,b){const r=[];if(g.cae){for(let x=0;x<g.w;x++)for(let y=g.h-1;y>=0;y--)if(!b[y*g.w+x]){r.push(y*g.w+x);break}}
 else b.forEach((v,i)=>{if(!v)r.push(i)});return r}
function gana(g,b,i,p){b[i]=p;const r=!!linea(g,b,i);b[i]=0;return r}
function minimax(g,b,p){let m=-2;for(const i of libres(g,b)){let s;if(gana(g,b,i,p))s=1;else{b[i]=p;s=libres(g,b).length?-minimax(g,b,3-p):0;b[i]=0}m=Math.max(m,s)}return m}
function valor(g,b,i,p){const x=i%g.w,y=i/g.w|0;let t=0;
 for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]])for(let o=0;o<g.k;o++){let mio=0,riv=0,ok=true;
  for(let n=0;n<g.k;n++){const a=x+dx*(n-o),c=y+dy*(n-o);if(a<0||c<0||a>=g.w||c>=g.h){ok=false;break}const v=b[c*g.w+a];if(v===p)mio++;else if(v)riv++}
  if(!ok)continue;if(!riv)t+=10**mio;if(!mio&&riv)t+=10**riv*.9}return t}
function raya(g){return Object.assign(g,{
 nuevo:()=>base({b:Array(g.w*g.h).fill(0),linea:[],ult:-1}),
 jugar(s,q,i){if(!libres(g,s.b).includes(i))return false;s.b[i]=q+1;s.ult=i;const L=linea(g,s.b,i);
  if(L){s.linea=L;s.fin=q}else if(!libres(g,s.b).length)s.fin=-1;else s.t=1-q;return true},
 bot(s,dif){const b=s.b.slice(),p=s.t+1,m=libres(g,b);let i=m.find(i=>gana(g,b,i,p));if(i!==undefined)return i;
  if(!dif&&Math.random()<.5)return azar(m);i=m.find(i=>gana(g,b,i,3-p));if(i!==undefined)return i;
  return mejor(m,i=>{if(g.k===3){b[i]=p;const r=libres(g,b).length?-minimax(g,b,3-p):0;b[i]=0;return r}
   let r=valor(g,b,i,p);if(g.cae&&i>=g.w){b[i]=p;if(gana(g,b,i-g.w,3-p))r-=1e6;b[i]=0}return r})}})}
/* ---- Puntos y cajas ---- */
const N=4,todas=[];
for(let y=0;y<=N;y++)for(let x=0;x<N;x++)todas.push('h'+x+y);
for(let y=0;y<N;y++)for(let x=0;x<=N;x++)todas.push('v'+x+y);
const lados=(x,y)=>['h'+x+y,'h'+x+(y+1),'v'+x+y,'v'+(x+1)+y];
const puntos={
 nuevo:()=>base({l:{},d:Array(N*N).fill(-1),ult:null}),
 jugar(s,q,a){if(!todas.includes(a)||a in s.l)return false;s.l[a]=q;s.ult=a;let c=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(s.d[y*N+x]<0&&lados(x,y).every(k=>k in s.l)){s.d[y*N+x]=q;c++}
  if(s.d.every(v=>v>=0)){const n=p=>s.d.filter(v=>v===p).length;s.fin=menor(n(1),n(0))}else if(!c)s.t=1-q;return true},
 bot(s,dif){const l=todas.filter(k=>!(k in s.l));const cuenta=k=>{const r=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const L=lados(x,y);if(L.includes(k))r.push(L.filter(z=>z in s.l).length)}return r};
  const c=l.filter(k=>cuenta(k).includes(3));if(c.length)return c[0];const ok=l.filter(k=>!cuenta(k).includes(2));return azar(dif&&ok.length?ok:l)}};
/* ---- Ludo ---- posición: -1 casa, 0..50 recorrido, 51..55 pasillo, 56 meta */
const SALIDA=[0,13,26,39],SEGURAS=[0,8,13,21,26,34,39,47];
const casilla=(c,p)=>(SALIDA[c]+p)%52,puede=(p,d)=>p<0?d===6:p+d<=56;
const movibles=s=>s.f[s.t].map((_,i)=>i).filter(i=>puede(s.f[s.t][i],s.dado));
function sigue(s,repite){if(!repite)s.t=(s.t+1)%s.f.length;s.dado=0;s.espera=false}
const ludo={
 // colores: con 2 jugadores se usan esquinas opuestas
 nuevo:(n=2)=>{const col=n===2?[0,2]:[0,1,2,3].slice(0,n);return base({col,f:col.map(()=>[-1,-1,-1,-1]),dado:0,ultimo:0,espera:false})},
 jugar(s,q,a){
  if(a==='auto'){if(!s.espera)return false;s.auto=null;sigue(s,false);return true}
  if(s.espera)return false;
  if(a==='tirar'){if(s.dado)return false;s.dado=s.ultimo=1+(Math.random()*6|0);s.msg={q,txt:'sacó '+s.dado};
   if(!movibles(s).length){s.msg.txt+=' y no puede mover';s.espera=true;s.auto={ms:1100}}return true}
  if(!s.dado||!movibles(s).includes(a))return false;
  const c=s.col[q],p=s.f[q][a],n=p<0?0:p+s.dado;s.f[q][a]=n;let comio=false;
  if(n<=50){const k=casilla(c,n);if(!SEGURAS.includes(k))s.f.forEach((fs,o)=>{if(o!==q)s.f[o]=fs.map(z=>z>=0&&z<=50&&casilla(s.col[o],z)===k?(comio=true,-1):z)})}
  if(comio)s.msg={q,txt:'comió una ficha'};
  if(s.f[q].every(z=>z===56)){s.fin=q;s.dado=0}else sigue(s,s.dado===6||comio);return true},
 bot(s,dif){if(!s.dado)return 'tirar';const o=movibles(s);if(!dif)return azar(o);const q=s.t,c=s.col[q];
  const otros=f=>s.f.some((fs,i)=>i!==q&&fs.some(z=>z>=0&&z<=50&&f(casilla(s.col[i],z))));
  const riesgo=k=>otros(r=>{const d=(k-r+52)%52;return d>0&&d<=6});
  return mejor(o,i=>{const p=s.f[q][i],n=p<0?0:p+s.dado;let v=n;if(p<0)v+=50;if(n===56)v+=100;if(n>50&&p<=50)v+=30;
   if(n<=50){const k=casilla(c,n);if(SEGURAS.includes(k))v+=20;else{if(otros(r=>r===k))v+=200;if(riesgo(k))v-=60}}
   if(p>=0&&p<=50&&!SEGURAS.includes(casilla(c,p))&&riesgo(casilla(c,p)))v+=40;return v})}};
/* ---- Ocho loco ---- */
const PALOS=['♠','♥','♦','♣'],VAL=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const vale=(s,c)=>c.v==='8'||c.p===s.palo||c.v===s.cima.v;
const hayRobo=s=>s.mazo.length+s.pila.length>0;
const ocho={
 nuevo(){const m=mezclar(PALOS.flatMap(p=>VAL.map(v=>({p,v}))));const manos=[m.splice(0,7),m.splice(0,7)];const cima=m.splice(m.findIndex(c=>c.v!=='8'),1)[0];
  return base({mazo:m,pila:[],manos,cima,palo:cima.p,robo:false,pases:0,turnos:0})},
 jugar(s,q,a){const h=s.manos[q];if(!a)return false;
  if(a.k==='robar'){if(s.robo||h.some(c=>vale(s,c))||!hayRobo(s))return false;if(!s.mazo.length)s.mazo=mezclar(s.pila.splice(0));h.push(s.mazo.pop());s.robo=true;s.pases=0;return true}
  if(a.k==='pasar'){if(h.some(c=>vale(s,c))||(!s.robo&&hayRobo(s)))return false;s.msg={q,txt:'pasó'};if(!s.robo)s.pases++;return this.cambia(s,q)}
  const c=h[a.i];if(a.k!=='carta'||!c||!vale(s,c)||(c.v==='8'&&!PALOS.includes(a.palo)))return false;
  h.splice(a.i,1);s.pila.push(s.cima);s.cima=c;s.palo=c.v==='8'?a.palo:c.p;s.pases=0;s.msg={q,txt:'jugó '+c.v+c.p+(c.v==='8'?' y pide '+a.palo:'')};
  if(!h.length){s.fin=q;return true}return this.cambia(s,q)},
 cambia(s,q){s.t=1-q;s.robo=false;if(s.pases>=2||++s.turnos>=400)s.fin=menor(s.manos[0].length,s.manos[1].length);return true},
 bot(s,dif){const h=s.manos[s.t],v=h.map((_,i)=>i).filter(i=>vale(s,h[i]));
  if(!v.length)return{k:!s.robo&&hayRobo(s)?'robar':'pasar'};
  const n=p=>h.filter(c=>c.p===p&&c.v!=='8').length;const sin=v.filter(i=>h[i].v!=='8');
  const i=dif?mejor(sin.length?sin:v,i=>n(h[i].p)):azar(v);return{k:'carta',i,palo:dif?mejor(PALOS,n):azar(PALOS)}}};
/* ---- Dominó doble seis ---- */
// mesa: fichas orientadas [a,b] de izquierda a derecha
function ladosDe(s,f){if(!s.mesa.length)return['der'];const r=[],I=s.mesa[0][0],D=s.mesa[s.mesa.length-1][1];if(f.includes(I))r.push('izq');if(f.includes(D))r.push('der');return r}
const puedeDom=(s,q)=>s.manos[q].some(f=>ladosDe(s,f).length);
const pips=h=>h.reduce((a,f)=>a+f[0]+f[1],0);
const domino={
 nuevo(){const m=[];for(let a=0;a<7;a++)for(let b=a;b<7;b++)m.push([a,b]);mezclar(m);const manos=[m.splice(0,7),m.splice(0,7)];
  // sale quien tiene el doble más alto
  let t=Math.random()*2|0;for(let d=6;d>=0;d--){const q=manos.findIndex(h=>h.some(f=>f[0]===d&&f[1]===d));if(q>=0){t=q;break}}
  return base({t,pozo:m,manos,mesa:[],pases:0})},
 jugar(s,q,a){const h=s.manos[q];if(!a)return false;
  if(a.k==='robar'){if(puedeDom(s,q)||!s.pozo.length)return false;h.push(s.pozo.pop());s.msg={q,txt:'robó una ficha'};return true}
  if(a.k==='pasar'){if(puedeDom(s,q)||s.pozo.length)return false;s.msg={q,txt:'pasó'};s.t=1-q;if(++s.pases>=2)s.fin=menor(pips(s.manos[0]),pips(s.manos[1]));return true}
  const f=h[a.i];if(a.k!=='ficha'||!f||!ladosDe(s,f).includes(a.lado))return false;
  let[x,y]=f;if(s.mesa.length){if(a.lado==='izq'){if(y!==s.mesa[0][0])[x,y]=[y,x];s.mesa.unshift([x,y])}else{if(x!==s.mesa[s.mesa.length-1][1])[x,y]=[y,x];s.mesa.push([x,y])}}else s.mesa.push([x,y]);
  h.splice(a.i,1);s.pases=0;s.msg={q,txt:`puso ${f[0]}|${f[1]}`};if(!h.length)s.fin=q;else s.t=1-q;return true},
 bot(s,dif){const h=s.manos[s.t],o=[];h.forEach((f,i)=>ladosDe(s,f).forEach(lado=>o.push({k:'ficha',i,lado})));
  if(!o.length)return{k:s.pozo.length?'robar':'pasar'};if(!dif)return azar(o);
  return mejor(o,a=>{const f=h[a.i];return f[0]+f[1]+(f[0]===f[1]?5:0)+h.filter((g,j)=>j!==a.i&&(g.includes(f[0])||g.includes(f[1]))).length*2})}};
/* ---- Memoria ---- */
const FIG=['🍎','🐶','⚽','🌙','🚗','🎸','🌵','🐟'];
const memoria={
 nuevo:()=>base({c:mezclar([...FIG,...FIG]),ok:Array(16).fill(-1),ab:[],pts:[0,0],vistas:{}}),
 jugar(s,q,a){
  if(a==='auto'){if(s.ab.length!==2)return false;const[x,y]=s.ab;s.auto=null;s.ab=[];
   if(s.c[x]===s.c[y]){s.ok[x]=s.ok[y]=q;s.pts[q]++}else s.t=1-q;if(s.ok.every(v=>v>=0))s.fin=menor(s.pts[1],s.pts[0]);return true}
  if(!Number.isInteger(a)||a<0||a>15||s.ab.length>1||s.ok[a]>=0||s.ab.includes(a))return false;
  s.ab.push(a);s.vistas[a]=s.c[a];if(s.ab.length===2)s.auto={ms:1100};return true},
 bot(s,dif){const l=s.c.map((_,i)=>i).filter(i=>s.ok[i]<0&&!s.ab.includes(i));let i;
  if(Math.random()<(dif?.85:.25)){const k=l.filter(j=>j in s.vistas);i=s.ab.length?k.find(j=>s.vistas[j]===s.vistas[s.ab[0]]):k.find(a=>k.some(b=>a!==b&&s.vistas[a]===s.vistas[b]))}
  if(i===undefined){const n=l.filter(j=>!(j in s.vistas));i=azar(n.length?n:l)}return i}};
const JUEGOS={
 tres:raya({n:'3 en raya',d:'El clásico: une 3',ico:'⭕',col:'#ff6b81',w:3,h:3,k:3}),
 cuatro:raya({n:'4 en línea',d:'Deja caer y une 4',ico:'🔴',col:'#4f7cff',w:7,h:6,k:4,cae:true}),
 cinco:raya({n:'5 en raya',d:'Gomoku: une 5',ico:'⚫',col:'#c98a3d',w:11,h:11,k:5}),
 puntos:Object.assign(puntos,{n:'Puntos y cajas',d:'Cierra más cuadros',ico:'🔲',col:'#16b8a6'}),
 ludo:Object.assign(ludo,{n:'Ludo',d:'De 2 a 4 jugadores',ico:'🎲',col:'#f2a51a'}),
 domino:Object.assign(domino,{n:'Dominó',d:'Doble seis, 1 contra 1',ico:'🁫',col:'#8b5cf6',oculto:true}),
 ocho:Object.assign(ocho,{n:'Ocho loco',d:'Cartas: quédate sin ninguna',ico:'🃏',col:'#e0457b',oculto:true}),
 memoria:Object.assign(memoria,{n:'Memoria',d:'Encuentra las parejas',ico:'🧠',col:'#22a865'})};
// Lo que se envía al otro celular: sin cartas ni fichas ocultas
function vista(id,s,yo){const v=JSON.parse(JSON.stringify(s));
 if(id==='ocho'){v.manos[1-yo]=v.manos[1-yo].map(()=>null);v.mazo=v.mazo.map(()=>null);v.pila=v.pila.map(()=>null)}
 if(id==='domino'){if(v.fin===null)v.manos[1-yo]=v.manos[1-yo].map(()=>null);v.pozo=v.pozo.map(()=>null)}
 if(id==='memoria'){v.c=v.c.map((c,i)=>v.ok[i]>=0||v.ab.includes(i)?c:null);v.vistas={}}
 return v}
if(typeof module!=='undefined')module.exports={JUEGOS,vista,movibles,vale,hayRobo,ladosDe,puedeDom};
