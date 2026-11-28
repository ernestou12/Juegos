const PIEZA={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const NOMBREP={k:'rey',q:'dama',r:'torre',b:'alfil',n:'caballo',p:'peón'};
// Tablero 8x8 para ajedrez y damas; cada jugador ve sus piezas abajo
function tablero8(z,S,esAj){const movs=puedo()?(esAj?legales(S):legalesD(S)):[];
 let sel=esAj?ses.sel:(S.seg>=0&&puedo()?S.seg:ses.sel);if(!movs.some(m=>m.de===sel))sel=null;
 const t=el('div','ocho-x');const giro=ses.yo===1;
 for(let n=0;n<64;n++){const i=giro?63-n:n,p=S.b[i],destino=movs.find(m=>m.de===sel&&m.a===i);
  let h='';if(p)h=esAj?`<span class="pz ${dueno(p)?'negra':'blanca'}">${PIEZA[p.toLowerCase()]}\uFE0E</span>`:`<span class="dm ${duenoD(p)?'neg':'roj'}">${p>2?'♛\uFE0E':''}</span>`;
  const c=btn(h,()=>{if(destino){if(destino.pro){ses.corona={de:sel,a:i};pintar()}else jugar({de:sel,a:i})}else if(movs.some(m=>m.de===i)){ses.sel=i;ses.corona=null;pintar()}},
   'q'+(((i%8)+(i>>3))%2?' osc':'')+(S.ult&&S.ult.includes(i)?' ult':'')+(sel===i?' sel':'')+(destino?' destino':'')+(!esAj&&sel===null&&movs.some(m=>m.de===i&&m.come!==undefined)?' debe':''));
  c.dataset.i=i;c.setAttribute('aria-label','abcdefgh'[i%8]+(8-(i>>3))+(p&&esAj?' '+NOMBREP[p.toLowerCase()]:''));t.append(c)}
 z.append(t)}
function pintarAjedrez(z,S){tablero8(z,S,true);
 if(ses.corona&&puedo())z.append(el('p','nota','Elige la pieza para coronar'),fila(...[...'qrbn'].map(pro=>btn(PIEZA[pro]+'\uFE0E<br><small>'+NOMBREP[pro]+'</small>',()=>{const c=ses.corona;ses.corona=null;jugar({...c,pro})},'btn pri'))));
 z.append(el('p','nota',S.fin!==null?S.razon:(S.jaque?'⚠️ ¡Jaque! ':'')+'Blancas empiezan. Toca una pieza y luego el destino.'))}
function pintarDamas(z,S){tablero8(z,S,false);z.append(el('p','nota','Rojas empiezan. Comer es obligatorio. La dama avanza y retrocede en diagonal.'))}
const PALOS_S=['♠','♥','♦','♣'],NUM=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function pintarSolitario(z,S){const sel=ses.sel;
 const igual=(a,b)=>a&&b&&a.z===b.z&&a.i===b.i&&a.j===b.j;
 const tocar=(origen,destino)=>{if(sel&&destino){const c=tomaS(S,sel);if(c&&!(sel.z===destino.z&&sel.i===destino.i)&&cabe(S,c,destino)){jugar({k:'mover',de:sel,a:destino});return}}
  if(sel&&igual(sel,origen)){const c=tomaS(S,sel);const i=S.f.findIndex((_,i)=>c&&cabe(S,c,{z:'f',i}));if(i>=0&&sel.z!=='f'){jugar({k:'mover',de:sel,a:{z:'f',i}});return}ses.sel=null}
  else ses.sel=origen&&tomaS(S,origen)?origen:null;pintar()};
 const naipe=(c,origen,destino,marca='')=>{const b=btn(!c?marca:c.u?`<span>${NUM[c.v]}${PALOS_S[c.p]}\uFE0E</span><em>${PALOS_S[c.p]}\uFE0E</em>`:'',()=>tocar(origen,destino),'np'+(!c?' hueco':!c.u?' dorso':rojo(c)?' roja':'')+(origen&&igual(sel,origen)?' sel':''));return b};
 const arriba=el('div','sol');const mz=btn(S.mazo.length?String(S.mazo.length):'↻',()=>{ses.sel=null;jugar({k:'robar'})},'np '+(S.mazo.length?'dorso':'hueco'));mz.dataset.z='mazo';arriba.append(mz);
 const w=S.w[S.w.length-1];arriba.append(naipe(w,w?{z:'w'}:null,null),el('div'));
 S.f.forEach((f,i)=>{const c=f[f.length-1],b=naipe(c,c?{z:'f',i}:null,{z:'f',i},'A');b.dataset.d='f'+i;arriba.append(b)});
 const abajo=el('div','sol');S.col.forEach((col,i)=>{const d=el('div','pila');
  if(!col.length){const b=naipe(null,null,{z:'t',i},'K');b.dataset.d='t'+i;d.append(b)}
  col.forEach((c,j)=>{const b=naipe(c,c.u?{z:'t',i,j}:null,{z:'t',i});if(j===col.length-1)b.dataset.d='t'+i;d.append(b)});abajo.append(d)});
 z.append(arriba,abajo);
 if(puedeArmar(S)){const b=btn('✨ Armar todo',()=>jugar({k:'armar'}),'btn pri');b.dataset.ay='armar';z.append(fila(b))}
 if(S.auto)z.append(el('p','consejo','✨ Armando las cartas…'))
 const des=btn('↩ Deshacer',()=>{if(ses.historia.length){ses.S=JSON.parse(ses.historia.pop());ses.sel=null;ses.pista=null;guardar();pintar()}});des.disabled=!ses.historia.length||S.fin!==null||!!S.auto;z.append(fila(des));
 z.append(el('p','nota',`${TXT_SOL[(S.nivel||1)-1]}${S.nivel===3?' (vuelta '+S.vueltas+' de 3)':''}. Jugadas: ${S.jugadas}. Toca una carta y luego su destino. Tócala dos veces para subirla a las bases.`))}
Object.assign(PINTORES,{ajedrez:pintarAjedrez,damas:pintarDamas,solitario:pintarSolitario});
