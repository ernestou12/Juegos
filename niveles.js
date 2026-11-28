// Tres niveles: bot(estado, nivel) con 1 fácil, 2 medio, 3 difícil
const PENSAR={ms:1200}; // tiempo máximo de cálculo en ajedrez y damas
const FIN_TIEMPO={};
// Profundiza poco a poco y se queda con el último cálculo completo
function profundizar(movs,maxima,puntuar){let orden=mezclar(movs.slice()),mejorM=orden[0];const tope=Date.now()+PENSAR.ms;
 for(let d=1;d<=maxima;d++){try{let al=-Infinity,m=null;const notas=new Map();for(const j of orden){const v=puntuar(j,d,al,d===1?Infinity:tope);notas.set(j,v);if(v>al){al=v;m=j}}
   mejorM=m;orden.sort((a,b)=>notas.get(b)-notas.get(a));if(al>5e4)break}catch(e){if(e!==FIN_TIEMPO)throw e;break}}
 return mejorM}
const viejo={};for(const id in JUEGOS)if(JUEGOS[id].bot)viejo[id]=JUEGOS[id].bot.bind(JUEGOS[id]);
const poner=(id,f)=>{JUEGOS[id].bot=(s,n)=>n<=1?viejo[id](s,false):f(s,n)};
/* 3 en raya: medio ataca y bloquea, pero a veces se equivoca; difícil es perfecto */
poner('tres',(s,n)=>{if(n===3||Math.random()<.5)return viejo.tres(s,true);const g=JUEGOS.tres,b=s.b.slice(),m=libres(g,b),p=s.t+1;
 return m.find(i=>gana(g,b,i,p))??m.find(i=>gana(g,b,i,3-p))??azar(m)});
/* 4 en línea: difícil calcula varias jugadas por delante */
const VENTANAS=[];for(let y=0;y<6;y++)for(let x=0;x<7;x++)for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const w=[0,1,2,3].map(k=>[x+dx*k,y+dy*k]);if(w.every(([a,c])=>a>=0&&a<7&&c>=0&&c<6))VENTANAS.push(w.map(([a,c])=>c*7+a))}
function evalua4(b,p){let t=0;for(const w of VENTANAS){let a=0,r=0;for(const i of w){if(b[i]===p)a++;else if(b[i])r++}if(!r)t+=[0,1,8,40,0][a];if(!a)t-=[0,1,8,40,0][r]}for(let y=0;y<6;y++){if(b[y*7+3]===p)t+=4;else if(b[y*7+3])t-=4}return t}
function nega4(b,p,d,al,be){const g=JUEGOS.cuatro,m=libres(g,b);if(!m.length)return 0;for(const i of m)if(gana(g,b,i,p))return 1e5+d;if(!d)return evalua4(b,p);
 m.sort((a,c)=>Math.abs(a%7-3)-Math.abs(c%7-3));for(const i of m){b[i]=p;const v=-nega4(b,3-p,d-1,-be,-al);b[i]=0;if(v>=be)return v;if(v>al)al=v}return al}
poner('cuatro',(s,n)=>{if(n===2)return viejo.cuatro(s,true);const g=JUEGOS.cuatro,b=s.b.slice(),p=s.t+1,m=libres(g,b);const ya=m.find(i=>gana(g,b,i,p));if(ya!==undefined)return ya;
 return mejor(m,i=>{b[i]=p;const v=-nega4(b,3-p,6,-Infinity,Infinity);b[i]=0;return v})});
/* 5 en raya: difícil además revisa la mejor respuesta del rival */
function candidatas(g,b,p,k){return libres(g,b).map(i=>[i,valor(g,b,i,p)+(Math.abs(i%11-5)+Math.abs((i/11|0)-5))*-.01]).sort((a,c)=>c[1]-a[1]).slice(0,k)}
poner('cinco',(s,n)=>{const g=JUEGOS.cinco,b=s.b.slice(),p=s.t+1,m=libres(g,b);const urgente=m.find(i=>gana(g,b,i,p))??m.find(i=>gana(g,b,i,3-p));if(urgente!==undefined)return urgente;
 if(n===2)return Math.random()<.25?viejo.cinco(s,true):azar(candidatas(g,b,p,9))[0];
 // fuerzas: ¿en cuántas casillas se podría completar 5 en la jugada siguiente?
 const remates=q=>libres(g,b).filter(i=>gana(g,b,i,q));
 const forzadas=q=>libres(g,b).filter(i=>{b[i]=q;const r=remates(q).length>=2;b[i]=0;return r});
 const dobles=forzadas(p);if(dobles.length)return azar(dobles);
 return mejor(candidatas(g,b,p,10),([i,v])=>{b[i]=p;let nota=v;const mias=remates(p).length;if(!mias&&forzadas(3-p).length)nota-=5e5;nota-=candidatas(g,b,3-p,1)[0]?.[1]*.5||0;b[i]=0;return nota})[0]});
/* Puntos y cajas: difícil regala la menor cantidad posible de cajas */
const llenos=(l,x,y)=>lados(x,y).filter(k=>k in l).length;
function regala(l,k){const c=Object.assign({},l,{[k]:1});let total=0,sigue=true;while(sigue){sigue=false;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(llenos(c,x,y)===3){c[lados(x,y).find(z=>!(z in c))]=1;sigue=true;total=0;for(let b=0;b<N;b++)for(let a=0;a<N;a++)if(llenos(c,a,b)===4&&llenos(l,a,b)<4)total++}}return total}
poner('puntos',(s,n)=>{if(n===2)return viejo.puntos(s,true);const l=todas.filter(k=>!(k in s.l));const tres=[],dos=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=llenos(s.l,x,y);if(c===3)tres.push(lados(x,y).find(z=>!(z in s.l)))}
 if(tres.length)return tres[0];const segura=k=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(lados(x,y).includes(k)&&llenos(s.l,x,y)===2)return false;return true};
 const ok=l.filter(segura);return ok.length?azar(ok):mejor(l,k=>-regala(s.l,k))});
/* Ludo: la suerte pesa mucho; medio usa la estrategia solo parte del tiempo */
poner('ludo',(s,n)=>!s.dado?'tirar':n===3||Math.random()<.5?viejo.ludo(s,true):azar(movibles(s)));
/* Dominó: medio suelta las fichas pesadas; difícil además cuida sus números y busca dejar sin jugada al rival */
poner('domino',(s,n)=>{const h=s.manos[s.t],o=[];h.forEach((f,i)=>ladosDe(s,f).forEach(lado=>o.push({k:'ficha',i,lado})));if(!o.length)return{k:s.pozo.length?'robar':'pasar'};
 if(n===2)return mejor(o,a=>h[a.i][0]+h[a.i][1]);
 return mejor(o,a=>{const f=h[a.i],resto=h.filter((_,j)=>j!==a.i);let[x,y]=f,puntas;
  if(!s.mesa.length)puntas=[x,y];else{const I=s.mesa[0][0],D=s.mesa[s.mesa.length-1][1];puntas=a.lado==='izq'?[x===I?y:x,D]:[I,x===D?y:x]}
  const mias=resto.filter(g=>g.includes(puntas[0])||g.includes(puntas[1])).length;
  // fichas que no se ven con esos números: cuantas menos, más difícil para el rival
  const vistas=[...s.mesa,...h];const ocultas=puntas.reduce((t,v)=>t+7-vistas.filter(g=>g.includes(v)).length,0);
  return(f[0]+f[1])+(f[0]===f[1]?6:0)+mias*4-ocultas*1.5})});
/* Ocho loco: difícil guarda los ochos y ataca cuando al rival le quedan pocas cartas */
poner('ocho',(s,n)=>{const h=s.manos[s.t];if(!h.some(c=>vale(s,c)))return viejo.ocho(s,false);
 // medio juega bien solo la mitad de las veces
 return viejo.ocho(s,n===3||Math.random()<.5)});
/* Memoria: cambia cuánto recuerda la máquina */
JUEGOS.memoria.bot=(s,n)=>{const l=s.c.map((_,i)=>i).filter(i=>s.ok[i]<0&&!s.ab.includes(i));let i;
 if(Math.random()<[.2,.55,.95][n-1]){const k=l.filter(j=>j in s.vistas);i=s.ab.length?k.find(j=>s.vistas[j]===s.vistas[s.ab[0]]):k.find(a=>k.some(b=>a!==b&&s.vistas[a]===s.vistas[b]))}
 if(i===undefined){const nuevas=l.filter(j=>!(j in s.vistas));i=azar(nuevas.length?nuevas:l)}return i};
/* Ajedrez: también calcula las capturas pendientes para no regalar piezas */
function quieta(s,al,be,hondo,tope){if(Date.now()>tope)throw FIN_TIEMPO;const e=evalua(s);if(e>=be||!hondo)return e;if(e>al)al=e;
 for(const m of seudo(s)){if(!s.b[m.a])continue;const x=aplica(s,m);if(enJaque(x,s.t))continue;const v=-quieta(x,-be,-al,hondo-1,tope);if(v>=be)return v;if(v>al)al=v}return al}
function busca2(s,d,al,be,tope){if(Date.now()>tope)throw FIN_TIEMPO;const m=legales(s);if(!m.length)return enJaque(s,s.t)?-100000-d:0;if(s.reloj>=100)return 0;if(!d)return quieta(s,al,be,4,tope);
 const peso=j=>s.b[j.a]?1e4+VALOR[s.b[j.a].toLowerCase()]*10-VALOR[s.b[j.de].toLowerCase()]:j.pro?9e3:0;m.sort((a,c)=>peso(c)-peso(a));
 for(const j of m){const v=-busca2(aplica(s,j),d-1,-be,-al,tope);if(v>=be)return v;if(v>al)al=v}return al}
const nota2=(s,j,d,al,tope)=>{const x=aplica(s,j);let v=-busca2(x,d-1,-Infinity,-al+61,tope);if(s.vistas&&s.vistas[clave(x)])v-=60;return v};
poner('ajedrez',(s,n)=>{const m=legales(s);if(n===2){if(Math.random()<.15)return azar(m);return mejor(m,j=>nota2(s,j,1,-Infinity,Infinity)+Math.random()*30)}
 return profundizar(m,4,(j,d,al,tope)=>nota2(s,j,d,al,tope))});
/* Damas */
const copiaD=(x,j)=>{const n={b:x.b.slice(),t:x.t,seg:x.seg,quieto:x.quieto,fin:null,msg:null,ult:null};JUEGOS.damas.jugar(n,n.t,j);return n};
function valD(x,yo,d,al,be,tope,extra){if(Date.now()>tope)throw FIN_TIEMPO;if(x.fin!==null)return x.fin<0?0:(x.fin===yo?1e5+d:-1e5-d);const m=legalesD(x);
 if(d<=0&&x.seg<0&&(m[0].come===undefined||extra<=0))return evaluaD(x,yo);const max=x.t===yo;
 for(const j of m){const v=valD(copiaD(x,j),yo,d-1,al,be,tope,d<=0?extra-1:extra);if(max)al=Math.max(al,v);else be=Math.min(be,v);if(al>=be)break}return max?al:be}
poner('damas',(s,n)=>{const m=legalesD(s);if(n===2){if(Math.random()<.1)return azar(m);return mejor(m,j=>valD(copiaD(s,j),s.t,1,-Infinity,Infinity,Infinity,4))}
 return profundizar(m,9,(j,d,al,tope)=>valD(copiaD(s,j),s.t,d-1,al,Infinity,tope,6))});
/* Solitario: 1 saca de a una; 2 de a tres; 3 de a tres con solo 3 vueltas al mazo */
{const nuevo=solitario.nuevo,jugar=solitario.jugar;
 solitario.nuevo=function(n){const s=nuevo.call(this);s.nivel=[1,2,3].includes(n)?n:1;s.vueltas=1;return s};
 solitario.jugar=function(s,q,a){if(!a||a.k!=='robar'||(s.nivel||1)===1)return jugar.call(this,s,q,a);
  if(s.mazo.length){for(let k=0;k<3&&s.mazo.length;k++){const c=s.mazo.pop();c.u=true;s.w.push(c)}}else{if(!s.w.length||(s.nivel===3&&s.vueltas>=3))return false;s.mazo=s.w.reverse();s.mazo.forEach(c=>c.u=false);s.w=[];s.vueltas++}s.jugadas++;return true}}
// «Armar todo»: cuando no quedan cartas tapadas en las columnas, suben solas una por una
// En Difícil (vueltas limitadas) además deben haberse sacado y usado las cartas del mazo
const puedeArmar=s=>s.fin===null&&!s.auto&&s.col.every(c=>c.every(x=>x.u))&&(s.nivel!==3||(!s.mazo.length&&!s.w.length));
function subirUna(s){
 // primero la carta más baja que ya pueda subir, esté en una columna o en el mazo
 let op=null;const ver=(lista,i)=>{const c=lista[i];for(let f=0;f<4;f++)if(cabe(s,[c],{z:'f',i:f})&&(!op||c.v<op.c.v))op={lista,i,c,f}};
 s.col.forEach(c=>{if(c.length)ver(c,c.length-1)});for(const l of[s.w,s.mazo])l.forEach((_,i)=>ver(l,i));
 if(!op)return false;op.lista.splice(op.i,1);op.c.u=true;s.f[op.f].push(op.c);if(s.f.every(f=>f.length===13))s.fin=0;return true}
{const jugar=solitario.jugar;
 solitario.jugar=function(s,q,a){
  if(a==='auto'){if(!s.auto)return false;if(!subirUna(s)){s.auto=null;return true}if(s.fin!==null)s.auto=null;return true}
  if(s.auto)return false;
  if(a&&a.k==='armar'){if(!puedeArmar(s))return false;s.auto={ms:110};return true}
  return jugar.call(this,s,q,a)}}
// Pista del solitario: primero subir a bases, luego destapar cartas, luego usar el mazo
function pistaSolitario(s){const origenes=[{z:'w'},...s.col.map((c,i)=>({z:'t',i,j:c.length-1}))];
 for(const de of origenes){const c=tomaS(s,de);if(c)for(let i=0;i<4;i++)if(cabe(s,c,{z:'f',i}))return{k:'mover',de,a:{z:'f',i}}}
 for(let i=0;i<7;i++){const j=s.col[i].findIndex(c=>c.u);if(j<0)continue;const c=s.col[i].slice(j);for(let d=0;d<7;d++)if(d!==i&&cabe(s,c,{z:'t',i:d})&&(j>0||c[0].v!==13))return{k:'mover',de:{z:'t',i,j},a:{z:'t',i:d}}}
 const w=tomaS(s,{z:'w'});if(w)for(let d=0;d<7;d++)if(cabe(s,w,{z:'t',i:d}))return{k:'mover',de:{z:'w'},a:{z:'t',i:d}};
 if(s.mazo.length||(s.w.length&&!(s.nivel===3&&s.vueltas>=3)))return{k:'robar'};return null}
if(typeof module!=='undefined')Object.assign(module.exports,{PENSAR,pistaSolitario,puedeArmar});
