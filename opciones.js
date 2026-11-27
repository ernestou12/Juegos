// Partida guardada, deshacer y pistas
const NIVEL={facil:1,medio:2,dificil:3};
const llave=id=>'partida-'+id;
function leerGuardada(id){try{const d=JSON.parse(localStorage.getItem(llave(id)));if(d&&d.v===1&&d.id===id&&d.S&&d.S.fin===null)return d}catch{}return null}
function guardar(){if(!ses||ses.modo==='online')return;try{if(ses.S.fin!==null)localStorage.removeItem(llave(ses.id));
 else localStorage.setItem(llave(ses.id),JSON.stringify({v:1,id:ses.id,modo:ses.modo,n:ses.n,S:ses.S,marcas:ses.marcas,historia:ses.historia.slice(-60),pistas:ses.pistas}))}catch{}}
function continuar(d){salir();ses={id:d.id,modo:d.modo,n:d.n,yo:0,S:d.S,marcas:d.marcas,historia:d.historia||[],pistas:d.pistas||0,ronda:1,sel:null,celda:null,corona:null,apuntes:false,visto:null,pista:null};despues()}
const CON_DESHACER=['tres','cuatro','cinco','puntos','damas','ajedrez'];
function deshacer(){if(!ses.historia.length||ses.S.fin!==null)return;clearTimeout(reloj);ses.S=JSON.parse(ses.historia.pop());ses.sel=ses.corona=ses.pista=null;despues()}
const hayPista=()=>ses.id!=='memoria'&&(contraCPU()||ses.modo==='solo');
function pedirPista(){const S=ses.S;if(S.fin!==null||!puedo())return;
 if(ses.id==='sudoku'){let i=ses.celda;if(i===null||S.fijas[i]||S.b[i]===S.sol[i])i=S.b.findIndex((v,j)=>v!==S.sol[j]);ses.celda=i;ses.pistas++;aplicar(0,{k:'poner',i,v:S.sol[i]});return}
 if(ses.id==='ludo'&&!S.dado){ses.pista={texto:'Toca el dado.'};pintar();return}
 const a=ses.id==='solitario'?pistaSolitario(S):JUEGOS[ses.id].bot(S,3);
 ses.pista={a,texto:textoPista(a,S)};ses.sel=null;pintar()}
function textoPista(a,S){if(a===null)return'No encontré más movimientos. Puedes deshacer o empezar otra partida.';
 const cas=i=>'abcdefgh'[i%8]+(8-(i>>3));
 switch(ses.id){case'tres':case'cinco':return'Juega en la casilla marcada.';case'cuatro':return`Prueba la columna ${a%7+1}.`;case'puntos':return'Traza la línea que parpadea.';case'ludo':return'Mueve la ficha que parpadea.';case'ajedrez':case'damas':return`Mueve de ${cas(a.de)} a ${cas(a.a)}${a.pro?' y corona '+NOMBREP[a.pro]:''}.`;
  case'domino':return a.k==='ficha'?`Pon la ficha ${S.manos[0][a.i].join('|')}${S.mesa.length?(a.lado==='izq'?' a la izquierda':' a la derecha'):''}.`:a.k==='robar'?'Roba una ficha.':'Pasa el turno.';
  case'ocho':{if(a.k!=='carta')return a.k==='robar'?'Roba una carta.':'Pasa el turno.';const c=S.manos[0][a.i];return`Juega ${c.v}${c.p}${c.v==='8'?' y pide '+a.palo:''}.`}
  case'solitario':{if(a.k==='robar')return'Toca el mazo.';const c=tomaS(S,a.de)[0];return`Lleva ${NUM[c.v]}${PALOS_S[c.p]} a ${a.a.z==='f'?'una base':'la columna '+(a.a.i+1)}.`}}return''}
// Resalta en pantalla lo que dice la pista
function marcarPista(){const a=ses.pista&&ses.pista.a;if(a===null||a===undefined)return;const m=e=>e&&e.classList.add('parpadea'),q=s=>app.querySelector(s);
 if(['tres','cuatro','cinco'].includes(ses.id))m(app.querySelectorAll('.tablero .c')[a]);else if(ses.id==='puntos'){const l=q(`[data-l="${a}"]`);if(l){l.setAttribute('stroke','#ffd166');m(l)}}
 else if(ses.id==='ludo')m(q(`[data-f="${a}"]`));else if(ses.id==='ajedrez'||ses.id==='damas'){m(q(`.q[data-i="${a.de}"]`));m(q(`.q[data-i="${a.a}"]`))}
 else if((ses.id==='domino'||ses.id==='ocho')&&a.i!==undefined)m(app.querySelectorAll('.mano>*')[a.i])}
function barraAyudas(){const x=[];
 if(CON_DESHACER.includes(ses.id)&&ses.modo!=='online'){const b=btn('↩ Deshacer',deshacer);b.dataset.ay='deshacer';b.disabled=!ses.historia.length||ses.S.fin!==null;x.push(b)}
 if(hayPista()){const b=btn('💡 Pista',pedirPista);b.dataset.ay='pista';b.disabled=!puedo();x.push(b)}return x}
