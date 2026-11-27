// Ajedrez, damas y solitario
/* ---- Ajedrez ---- casilla 0 = a8; mayúsculas = blancas (jugador 0) */
const dueno=p=>p?(p===p.toUpperCase()?0:1):-1;
const SALTOS=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],RECTAS=[[1,0],[-1,0],[0,1],[0,-1]],DIAG=[[1,1],[1,-1],[-1,1],[-1,-1]];
const en=(x,y)=>x>=0&&y>=0&&x<8&&y<8;
function atacada(b,i,por){const x=i%8,y=i>>3,es=(a,c,t)=>{if(!en(a,c))return false;const p=b[c*8+a];return p&&dueno(p)===por&&t.includes(p.toLowerCase())};
 const dy=por===0?1:-1;if(es(x-1,y+dy,'p')||es(x+1,y+dy,'p'))return true;
 if(SALTOS.some(([a,c])=>es(x+a,y+c,'n'))||[...RECTAS,...DIAG].some(([a,c])=>es(x+a,y+c,'k')))return true;
 for(const[D,t]of[[RECTAS,'rq'],[DIAG,'bq']])for(const[a,c]of D)for(let n=1;en(x+a*n,y+c*n);n++){if(b[(y+c*n)*8+x+a*n]){if(es(x+a*n,y+c*n,t))return true;break}}
 return false}
const enJaque=(s,q)=>atacada(s.b,s.b.indexOf(q?'k':'K'),1-q);
function seudo(s){const r=[],b=s.b,q=s.t;
 for(let i=0;i<64;i++){const p=b[i];if(dueno(p)!==q)continue;const x=i%8,y=i>>3,t=p.toLowerCase();
  const pon=(j,extra)=>r.push(Object.assign({de:i,a:j},extra));
  if(t==='p'){const d=q?1:-1,fin=q?7:0;const peon=(j,e)=>{if(j>>3===fin)for(const pro of'qrbn')pon(j,{pro});else pon(j,e)};
   if(!b[i+8*d]){peon(i+8*d);if(y===(q?1:6)&&!b[i+16*d])pon(i+16*d)}
   for(const a of[-1,1])if(en(x+a,y+d)){const j=(y+d)*8+x+a;if(dueno(b[j])===1-q)peon(j);else if(j===s.ep)pon(j)}}
  else{const D=t==='n'?SALTOS:t==='r'?RECTAS:t==='b'?DIAG:[...RECTAS,...DIAG],largo='rbq'.includes(t);
   for(const[a,c]of D)for(let n=1;en(x+a*n,y+c*n);n++){const j=(y+c*n)*8+x+a*n;if(dueno(b[j])!==q)pon(j);if(b[j]||!largo)break}
   if(t==='k'){const f=q?0:56;if(i===f+4&&!atacada(b,i,1-q)){
     if(s.c.includes(q?'k':'K')&&!b[f+5]&&!b[f+6]&&b[f+7]===(q?'r':'R')&&!atacada(b,f+5,1-q))pon(f+6);
     if(s.c.includes(q?'q':'Q')&&!b[f+3]&&!b[f+2]&&!b[f+1]&&b[f]===(q?'r':'R')&&!atacada(b,f+3,1-q))pon(f+2)}}}}
 return r}
function aplica(s,m){const b=s.b.slice(),p=b[m.de],t=p.toLowerCase();let c=s.c,ep=-1;const come=!!b[m.a]||(t==='p'&&m.a===s.ep);
 if(t==='p'&&m.a===s.ep)b[m.a+(s.t?-8:8)]='';
 b[m.a]=m.pro?(s.t?m.pro:m.pro.toUpperCase()):p;b[m.de]='';
 if(t==='p'&&Math.abs(m.a-m.de)===16)ep=(m.a+m.de)/2;
 if(t==='k'){c=c.replace(s.t?/[kq]/g:/[KQ]/g,'');if(m.a-m.de===2){b[m.de+1]=b[m.de+3];b[m.de+3]=''}if(m.de-m.a===2){b[m.de-1]=b[m.de-4];b[m.de-4]=''}}
 for(const[k,l]of[[0,'q'],[7,'k'],[56,'Q'],[63,'K']])if(m.de===k||m.a===k)c=c.replace(l,'');
 return{b,c,ep,t:1-s.t,reloj:come||t==='p'?0:(s.reloj||0)+1,come}}
const legales=s=>seudo(s).filter(m=>{const n=aplica(s,m);return !enJaque(n,s.t)});
const clave=s=>s.b.map(p=>p||'.').join('')+s.t+s.c+(legales(s).some(m=>m.a===s.ep&&s.b[m.de].toLowerCase()==='p')?s.ep:'');
function pocoMaterial(b){const r=b.map((p,i)=>[p.toLowerCase(),i]).filter(([p])=>p&&p!=='k');
 if(!r.length)return true;if(r.length===1)return'bn'.includes(r[0][0]);return r.every(([p,i])=>p==='b'&&((i%8)+(i>>3))%2===((r[0][1]%8)+(r[0][1]>>3))%2)}
const VALOR={p:100,n:320,b:330,r:500,q:900,k:0};
function evalua(s){let v=0;for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const t=p.toLowerCase(),q=dueno(p),x=i%8,y=i>>3;
  let u=VALOR[t];if(t!=='k'&&t!=='r')u+=14-(Math.abs(x-3.5)+Math.abs(y-3.5))*4;if(t==='p')u+=(q?y-1:6-y)*6;v+=q===s.t?u:-u}return v}
function busca(s,d,al,be){const m=legales(s);if(!m.length)return enJaque(s,s.t)?-100000-d:0;if(s.reloj>=100)return 0;if(!d)return evalua(s);
 m.sort((a,c)=>VALOR[(s.b[c.a]||'k').toLowerCase()]-VALOR[(s.b[a.a]||'k').toLowerCase()]);
 for(const j of m){const v=-busca(aplica(s,j),d-1,-be,-al);if(v>=be)return v;if(v>al)al=v}return al}
const ajedrez={
 nuevo(){const b=[...'rnbqkbnr','pppppppp'].join('').split('');while(b.length<48)b.push('');b.push(...'PPPPPPPPRNBQKBNR');
  const s=base({b,c:'KQkq',ep:-1,reloj:0,vistas:{},ult:null,jaque:false,razon:''});s.vistas[clave(s)]=1;return s},
 jugar(s,q,a){if(!a||typeof a!=='object')return false;const m=legales(s).find(m=>m.de===a.de&&m.a===a.a&&(!m.pro||m.pro===(a.pro||'q')));if(!m)return false;
  const n=aplica(s,m);Object.assign(s,{b:n.b,c:n.c,ep:n.ep,reloj:n.reloj,t:n.t,ult:[m.de,m.a]});
  s.jaque=enJaque(s,s.t);s.msg=s.jaque?{q,txt:'dio jaque'}:null;const k=clave(s);s.vistas[k]=(s.vistas[k]||0)+1;
  if(!legales(s).length){s.fin=s.jaque?q:-1;s.razon=s.jaque?'Jaque mate':'Rey ahogado: tablas'}
  else if(s.reloj>=100||s.vistas[k]>=3||pocoMaterial(s.b)){s.fin=-1;s.razon=s.reloj>=100?'Tablas por 50 jugadas':s.vistas[k]>=3?'Tablas por repetición':'Tablas: faltan piezas para dar mate'}
  return true},
 bot(s,dif){const m=mezclar(legales(s));
  if(!dif){const c=m.filter(j=>s.b[j.a]);return azar(c.length&&Math.random()<.5?c:m)}
  let top=null,al=-1e9;for(const j of m){const n=aplica(s,j);let v=-busca(n,2,-1e9,-al+1);if(s.vistas[clave(n)])v-=60;if(v>al){al=v;top=j}}return top}};
/* ---- Damas ---- 1/2 peones, 3/4 damas (reyes). Jugador 0 sube */
const duenoD=p=>p?(p-1)%2:-1;
function pasosD(s,i){const b=s.b,p=b[i],q=duenoD(p),x=i%8,y=i>>3,dama=p>2,mov=[],cap=[];
 for(const[a,c]of DIAG){const adelante=c===(q?1:-1);if(!dama&&!adelante)continue;let visto=-1;
  for(let n=1;en(x+a*n,y+c*n);n++){const j=(y+c*n)*8+x+a*n;
   if(!b[j]){if(visto>=0)cap.push({de:i,a:j,come:visto});else if(dama||n===1)mov.push({de:i,a:j})}
   else{if(visto>=0||duenoD(b[j])===q)break;if(!dama&&n>1)break;visto=j;continue}
   if(!dama&&(visto>=0||n>=1))break}}
 return{mov,cap}}
function legalesD(s){if(s.seg>=0)return pasosD(s,s.seg).cap;const m=[],c=[];s.b.forEach((p,i)=>{if(duenoD(p)===s.t){const r=pasosD(s,i);m.push(...r.mov);c.push(...r.cap)}});return c.length?c:m}
function evaluaD(s,q){let v=0;s.b.forEach((p,i)=>{if(p){const d=duenoD(p),u=p>2?260:100+(d?i>>3:7-(i>>3))*5+(i%8===0||i%8===7?6:0);v+=d===q?u:-u}});return v}
const damas={
 nuevo(){const b=Array(64).fill(0);for(let i=0;i<64;i++)if(((i%8)+(i>>3))%2){if(i<24)b[i]=2;if(i>=40)b[i]=1}return base({b,seg:-1,quieto:0,ult:null})},
 jugar(s,q,a){if(!a||typeof a!=='object')return false;const m=legalesD(s).find(m=>m.de===a.de&&m.a===a.a);if(!m)return false;
  const p=s.b[m.de];s.b[m.a]=p;s.b[m.de]=0;s.ult=[m.de,m.a];s.msg=null;s.quieto=(m.come!==undefined||p<3)?0:s.quieto+1;
  const corona=p<3&&(m.a>>3)===(q?7:0);if(corona){s.b[m.a]=p+2;s.msg={q,txt:'coronó una dama'}}
  if(m.come!==undefined){s.b[m.come]=0;if(!corona&&pasosD(s,m.a).cap.length){s.seg=m.a;s.msg={q,txt:'sigue comiendo'};return true}}
  s.seg=-1;s.t=1-q;if(!legalesD(s).length)s.fin=q;else if(s.quieto>=80)s.fin=-1;return true},
 bot(s,dif){const m=legalesD(s);if(!dif)return azar(m);const yo=s.t;
  const copia=(x,j)=>{const n=JSON.parse(JSON.stringify(x));this.jugar(n,n.t,j);return n};
  const val=(x,d,al,be)=>{if(x.fin!==null)return x.fin<0?0:(x.fin===yo?1e5+d:-1e5-d);if(d<=0&&x.seg<0&&!(d>-4&&legalesD(x)[0].come!==undefined))return evaluaD(x,yo);
   const max=x.t===yo;for(const j of legalesD(x)){const v=val(copia(x,j),d-1,al,be);if(max)al=Math.max(al,v);else be=Math.min(be,v);if(al>=be)break}return max?al:be};
  return mejor(m,j=>val(copia(s,j),4,-1e9,1e9))}};
/* ---- Solitario (Klondike, se roba de a una) ---- carta: {p:0..3, v:1..13, u:boca arriba} */
const rojo=c=>c.p===1||c.p===2;
function tomaS(s,de){if(!de)return null;
 if(de.z==='w')return s.w.length?[s.w[s.w.length-1]]:null;
 if(de.z==='f'){const f=s.f[de.i];return f&&f.length?[f[f.length-1]]:null}
 if(de.z==='t'){const col=s.col[de.i];if(!col||!col[de.j]||!col[de.j].u)return null;return col.slice(de.j)}return null}
function cabe(s,cartas,a){const c=cartas[0];
 if(a.z==='f'){const f=s.f[a.i];return !!f&&cartas.length===1&&(f.length?f[f.length-1].p===c.p&&c.v===f[f.length-1].v+1:c.v===1)}
 if(a.z==='t'){const col=s.col[a.i];if(!col)return false;const u=col[col.length-1];return u?u.u&&rojo(u)!==rojo(c)&&c.v===u.v-1:c.v===13}return false}
const solitario={
 nuevo(){const m=mezclar([0,1,2,3].flatMap(p=>Array.from({length:13},(_,i)=>({p,v:i+1,u:false}))));
  const col=Array.from({length:7},(_,i)=>{const c=m.splice(0,i+1);c[i].u=true;return c});return base({col,mazo:m,w:[],f:[[],[],[],[]],jugadas:0})},
 jugar(s,q,a){if(!a||typeof a!=='object')return false;
  if(a.k==='robar'){if(s.mazo.length){const c=s.mazo.pop();c.u=true;s.w.push(c)}else{if(!s.w.length)return false;s.mazo=s.w.reverse();s.mazo.forEach(c=>c.u=false);s.w=[]}s.jugadas++;return true}
  const cartas=tomaS(s,a.de);if(a.k!=='mover'||!cartas||!a.a||(a.de.z===a.a.z&&a.de.i===a.a.i)||!cabe(s,cartas,a.a))return false;
  const origen=a.de.z==='w'?s.w:a.de.z==='f'?s.f[a.de.i]:s.col[a.de.i];origen.splice(origen.length-cartas.length);
  if(a.de.z==='t'&&origen.length)origen[origen.length-1].u=true;
  (a.a.z==='f'?s.f:s.col)[a.a.i].push(...cartas);s.jugadas++;if(s.f.every(f=>f.length===13))s.fin=0;return true}};
const insertar={
 ajedrez:Object.assign(ajedrez,{n:'Ajedrez',d:'El juego de reyes',ico:'♞',col:'#64748b'}),
 damas:Object.assign(damas,{n:'Damas',d:'Come todas las fichas',ico:'🔴⚫',col:'#c2410c'}),
 solitario:Object.assign(solitario,{n:'Solitario',d:'Cartas, para uno',ico:'♠️',col:'#0e7490',solo:true})};
Object.assign(JUEGOS,insertar);
if(typeof module!=='undefined')Object.assign(module.exports,{legales,aplica,legalesD,tomaS,cabe});
