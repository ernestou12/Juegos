const app=document.getElementById('app');
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e};
const btn=(html,fn,cls='btn')=>{const e=el('button',cls,html);e.onclick=fn;return e};
const fila=(...x)=>{const f=el('div','fila');f.append(...x);return f};
let ses=null,reloj=null,sonido=true;
try{sonido=localStorage.getItem('sonido')!=='no'}catch{}
let audio;function pitido(f=520,d=.07){if(!sonido)return;try{audio=audio||new AudioContext();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.07,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}
const icono=id=>id==='domino'?ficha([6,3],'ficha mesa').outerHTML:JUEGOS[id].ico;
/* ---------- Pantallas ---------- */
function salir(){cerrarReglas();clearTimeout(reloj);RED.cerrar();ses=null}
function inicio(){salir();app.innerHTML='';app.append(el('header','','<h1>🎮 Juegos en Raya</h1><p>12 juegos para jugar solo o con amigos</p>'));
 const m=el('div','menu');for(const[id,g]of Object.entries(JUEGOS)){const b=btn(`<span class="ico">${icono(id)}</span><b>${g.n}</b><small>${g.d}</small>`,()=>opciones(id),'tarjeta');b.style.setProperty('--c',g.col);b.dataset.j=id;m.append(b)}
 const u=btn('🔗 Unirme a la sala de un amigo',()=>unirse(),'btn pri');u.style.marginBottom='12px';
 const s=btn('',()=>{sonido=!sonido;try{localStorage.setItem('sonido',sonido?'si':'no')}catch{}s.textContent='Sonido: '+(sonido?'sí 🔊':'no 🔇')});s.textContent='Sonido: '+(sonido?'sí 🔊':'no 🔇');s.style.marginTop='14px';
 app.append(u,btn('📖 Reglas de los juegos',listaReglas),m,s);u.nextSibling.style.marginBottom='12px'}
function pantalla(titulo,...x){app.innerHTML='';const p=el('div','panel');p.append(el('h2','',titulo),...x);app.append(p)}
const TXT_SOL=['Fácil: sacas de a 1','Medio: sacas de a 3','Difícil: de a 3 y solo 3 vueltas'];
function opciones(id){salir();const g=JUEGOS[id],d=leerGuardada(id);
 const reglas=btn('📖 ¿Cómo se juega?',()=>verReglas(id)),volver=btn('⬅ Volver',inicio),extra=[];
 if(d){extra.push(btn('⏯ Continuar partida guardada',()=>continuar(d),'btn pri'),el('p','nota','Si empiezas otra partida de este juego, reemplazará a la guardada.'))}
 // Antes de reemplazar una partida guardada se pide confirmación
 const nuevaP=fn=>()=>{if(!leerGuardada(id)||confirm('¿Empezar otra? Se borrará la partida guardada.'))fn()};
 if(g.solo)return pantalla(g.n,...extra,el('p','nota','Juego para una persona. Elige un nivel.'),reglas,...[1,2,3].map(n=>btn(id==='sudoku'?NIVELES[n][0]:TXT_SOL[n-1],nuevaP(()=>empezar(id,'solo',0,n)))),volver);
 // En Ludo primero se elige cuántos juegan
 const cuantos=(titulo,fn,texto)=>()=>id==='ludo'?pantalla(titulo,el('p','nota',texto),...[2,3,4].map(n=>btn(n+' jugadores',()=>fn(n),'btn pri')),btn('⬅ Volver',()=>opciones(id))):fn(2);
 const cpu=modo=>cuantos('¿Cuántos en la mesa?',n=>nuevaP(()=>empezar(id,modo,0,n))(),'Tú contra el celular.');
 pantalla(g.n,...extra,reglas,el('p','nota','Contra el celular'),btn('🟢 Fácil',cpu('facil')),btn('🟡 Medio',cpu('medio')),btn('🔴 Difícil',cpu('dificil')),
 el('p','nota','Con amigos'),btn(id==='ludo'?'👥 De 2 a 4 en este celular':'👥 Dos en este celular',cuantos('¿Cuántos van a jugar?',n=>nuevaP(()=>empezar(id,'local',0,n))(),'Se turnan en el mismo celular.')),
 btn('🌐 En línea: crear sala',cuantos('¿Cuántos van a jugar?',n=>crear(id,n),'Cada uno en su celular.'),'btn pri'),volver)}
function mensaje(titulo,texto){salir();pantalla(titulo,el('p','nota',texto),btn('Volver al menú',inicio,'btn pri'))}
function crear(id,n=2){salir();pantalla('Creando sala…',btn('Cancelar',inicio));let codigo='';
 const espera=hay=>{const comp=btn('📤 Enviar invitación',async()=>{const url=location.href.split(/[?#]/)[0]+'?sala='+codigo,text=`Juega ${JUEGOS[id].n} conmigo. Código: ${codigo}`;
    try{if(navigator.share)await navigator.share({text,url});else{await navigator.clipboard.writeText(text+' '+url);comp.textContent='Invitación copiada ✔'}}catch{}},'btn pri');
   pantalla('Tu código de sala',el('div','codigo',codigo),el('p','nota',`Jugadores conectados: ${hay} de ${n}. Tus amigos tocan «Unirme» y escriben este código. Deja la app abierta.`),comp,btn('Cancelar',inicio))};
 RED.crear(n-1,{
  sala(c){codigo=c;espera(1)},
  entra(total){if(total<n)espera(total);else empezar(id,'online',0,n)},
  dato(q,d){if(!ses||!d)return;if(d.k==='accion'&&d.ronda===ses.ronda&&ses.S.t===q&&!ses.S.auto&&d.a!=='auto')aplicar(q,d.a);else if(d.k==='otra'&&ses.S.fin!==null&&d.ronda===ses.ronda)nueva()},
  error:t=>mensaje('Sin conexión',t),cerrado:()=>mensaje('Se cortó la conexión','Un jugador salió o se perdió la señal. Creen una sala nueva.')})}
function unirse(codigo=''){salir();const i=el('input');i.maxLength=5;i.placeholder='CÓDIGO';i.value=codigo;i.autocomplete='off';i.setAttribute('aria-label','Código de sala');
 const ir=()=>{const c=i.value.trim().toUpperCase();if(c.length!==5){i.focus();return}salir();pantalla('Conectando…',btn('Cancelar',inicio));
  RED.unirse(c,{listo(){pantalla('¡Conectado!',el('p','nota','Esperando que entren todos…'),btn('Salir',inicio))},
   dato(d){if(!d||d.k!=='estado'||!JUEGOS[d.id])return;const antes=ses&&JSON.stringify(ses.S);const sel=ses&&antes===JSON.stringify(d.s)?ses.sel:null;ses={id:d.id,modo:'online',yo:d.yo,invitado:true,S:d.s,marcas:d.marcas,ronda:d.ronda,sel};if(antes!==JSON.stringify(d.s))pitido();pintar()},
   error:t=>mensaje('No se pudo entrar',t),cerrado:()=>mensaje('Se cortó la conexión','Tu amigo salió o se perdió la señal. Pidan una sala nueva.')})};
 i.onkeydown=e=>{if(e.key==='Enter')ir()};pantalla('Unirme a una sala',i,btn('Entrar',ir,'btn pri'),btn('⬅ Volver',inicio))}
/* ---------- Partida ---------- */
const invitado=()=>!!ses.invitado;
const contraCPU=()=>ses.modo in NIVEL;
function empezar(id,modo,yo=0,n=2){clearTimeout(reloj);ses={id,modo,yo,n,marcas:[0,0,0,0,0],ronda:0};nueva()}
function nueva(){clearTimeout(reloj);ses.ronda++;ses.S=JUEGOS[ses.id].nuevo(ses.n);ses.sel=null;ses.corona=null;ses.celda=null;ses.apuntes=false;ses.historia=[];ses.pista=null;ses.pistas=0;ses.visto=null;despues()}
function aplicar(q,a){const recordar=(ses.modo==='solo'&&a!=='auto')||(CON_DESHACER.includes(ses.id)&&(ses.modo==='local'||(contraCPU()&&q===0)));const antes=recordar?JSON.stringify(ses.S):null;if(!JUEGOS[ses.id].jugar(ses.S,q,a))return;if(antes)ses.historia.push(antes);ses.sel=null;ses.corona=null;ses.pista=null;pitido(a==='tirar'?330:520);
 if(ses.S.fin!==null){ses.marcas[ses.S.fin<0?4:ses.S.fin]++;pitido(ses.S.fin<0?300:880,.25)}despues()}
function despues(){clearTimeout(reloj);const S=ses.S;if(contraCPU())ses.yo=0;else if(ses.modo==='local')ses.yo=S.t;guardar();
 if(ses.modo==='online')RED.repartir(q=>({k:'estado',yo:q,id:ses.id,s:vista(ses.id,S,q),marcas:ses.marcas,ronda:ses.ronda}));
 pintar();if(S.fin!==null)return;const q=S.t;
 if(S.auto)reloj=setTimeout(()=>aplicar(q,'auto'),S.auto.ms);
 else if(contraCPU()&&S.t!==0)reloj=setTimeout(()=>aplicar(q,JUEGOS[ses.id].bot(ses.S,NIVEL[ses.modo])),ses.id==='ludo'?650:800)}
// Solo se puede tocar cuando es el turno de quien mira
const puedo=()=>ses.S.fin===null&&!ses.S.auto&&ses.S.t===ses.yo;
function jugar(a){if(!puedo())return;if(invitado())RED.enviar({k:'accion',a,ronda:ses.ronda});else aplicar(ses.yo,a)}
const COLORES=['Rojo','Verde','Amarillo','Azul'];
function nombre(q){const col=ses.id==='ludo'?` (${COLORES[ses.S.col[q]]})`:'';
 if(ses.modo==='local')return'Jugador '+(q+1)+col;if(q===ses.yo)return'Tú'+col;
 if(ses.modo==='online')return'Tu amigo'+col;return ses.S.f&&ses.S.f.length>2?COLORES[ses.S.col[q]]:'Celular'+col}
function pintar(){const S=ses.S,g=JUEGOS[ses.id];app.innerHTML='';app.append(el('h2','',g.n));
 const n=ses.modo==='solo'?0:ses.id==='ludo'?S.f.length:2,mk=el('div','marcas');for(let q=0;q<n;q++)mk.append(el('div',S.fin===null&&S.t===q?'act':'',`${nombre(q)}<b>${ses.marcas[q]}</b>`));app.append(mk);
 let t;if(ses.modo==='solo')t=ses.id==='sudoku'?(S.fin!==null?'🏆 ¡Completaste el Sudoku!':'Completa las casillas del 1 al 9'):S.fin!==null?'🏆 ¡Completaste el solitario!':'Ordena las 4 bases desde el As hasta el Rey';else if(S.fin!==null)t=S.fin<0?'🤝 Empate':ses.modo!=='local'&&S.fin===ses.yo?'🏆 ¡Ganaste!':'🏆 Gana '+nombre(S.fin);
 else t=(S.msg?`${nombre(S.msg.q)}: ${S.msg.txt}. `:'')+(ses.modo!=='local'&&S.t===ses.yo?'Tu turno':'Turno: '+nombre(S.t));
 const e=el('div','estado');e.textContent=t;e.setAttribute('aria-live','polite');app.append(e);
 // En el mismo celular, se tapan las cartas o fichas al cambiar de jugador
 if(ses.modo==='local'&&g.oculto&&S.fin===null&&ses.visto!==S.t){const p=el('div','panel tapa',`<h2>Pasa el celular al Jugador ${S.t+1}</h2>`);p.append(btn('Estoy listo, ver mi juego',()=>{ses.visto=ses.S.t;pintar()},'btn pri'));app.append(p)}
 else{const z=el('div');app.append(z);(PINTORES[ses.id]||pintarRaya)(z,S,g)}
 const otra=btn(S.fin===null&&ses.modo==='online'?'En juego':'🔄 Nueva partida',()=>{if(invitado())RED.enviar({k:'otra',ronda:ses.ronda});else if(ses.S.fin!==null||confirm('¿Empezar de nuevo? Se perderá esta partida.'))nueva()},S.fin!==null?'btn pri':'btn');
 if(ses.modo==='online'&&S.fin===null)otra.disabled=true;
 if(ses.pista){const c=el('p','consejo');c.textContent='💡 '+ses.pista.texto;app.append(c);marcarPista()}
 const ayudas=barraAyudas();if(ayudas.length)app.append(fila(...ayudas));
 if(contraCPU())app.append(el('p','nota','Nivel '+({facil:'fácil',medio:'medio',dificil:'difícil'})[ses.modo]));
 app.append(fila(btn('📖 Reglas de este juego',()=>verReglas(ses.id))));
 app.append(fila(btn('🏠 Menú',()=>{if(ses.S.fin!==null||confirm(ses.modo==='online'?'¿Salir de la partida?':'¿Salir? La partida queda guardada.'))inicio()}),otra))}
const X='<svg viewBox="0 0 10 10"><path d="M2 2l6 6M8 2L2 8" stroke="#ff6b81" stroke-width="1.8" stroke-linecap="round"/></svg>';
const O='<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="3.2" fill="none" stroke="#4ee6c1" stroke-width="1.7"/></svg>';
function pintarRaya(z,S,g){const t=el('div','tablero'+(g.cae?' azul':g.k===5?' madera':''));t.style.gridTemplateColumns=`repeat(${g.w},1fr)`;if(g.k===5){t.style.padding='6px'}if(g.cae)t.style.gap='6px';
 S.b.forEach((v,i)=>{const c=btn(g.k===3&&v?(v===1?X:O):'',()=>jugar(g.cae?libres(g,S.b).find(j=>j%g.w===i%g.w):i),'c'+(v?' p'+v:'')+(S.linea.includes(i)?' win':'')+(S.ult===i?' ult'+(g.cae?' disco':''):''));
  if(S.ult===i&&g.k===5&&!S.linea.length)c.style.outline='2px solid #d0143c';
  c.setAttribute('aria-label',`Fila ${(i/g.w|0)+1}, columna ${i%g.w+1}${v?', jugador '+v:''}`);t.append(c)});z.append(t);
 if(g.k<5)z.append(el('p','nota',g.cae?'Rojo empieza. Toca una columna.':'✕ empieza.'));else z.append(el('p','nota','Negras empiezan. Une 5.'))}
function pintarCajas(z,S){const P=i=>25+i*70,col=['#ff6b81','#4ee6c1'];let h='<rect width="330" height="330" fill="#241c52"/>';
 S.d.forEach((d,i)=>{if(d>=0)h+=`<rect x="${P(i%N)+6}" y="${P(i/N|0)+6}" width="58" height="58" rx="10" fill="${col[d]}" opacity=".6"/>`});
 for(const k of todas){const x=+k[1],y=+k[2],H=k[0]==='h',q=S.l[k];
  h+=`<line x1="${P(x)}" y1="${P(y)}" x2="${P(x+(H?1:0))}" y2="${P(y+(H?0:1))}" stroke="${q===undefined?'#4a3f8f':S.ult===k?'#ffd166':col[q]}" stroke-width="9" stroke-linecap="round"/><line data-l="${k}" x1="${P(x)+(H?16:0)}" y1="${P(y)+(H?0:16)}" x2="${P(x)+(H?54:0)}" y2="${P(y)+(H?0:54)}" stroke="transparent" stroke-width="30"/>`}
 for(let y=0;y<=N;y++)for(let x=0;x<=N;x++)h+=`<circle cx="${P(x)}" cy="${P(y)}" r="8" fill="#fff" pointer-events="none"/>`;
 z.innerHTML=`<svg class="lienzo" viewBox="0 0 330 330">${h}</svg>`;z.querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>jugar(e.dataset.l));
 const c=q=>S.d.filter(v=>v===q).length;z.append(el('p','nota',`Cajas — ${nombre(0)}: ${c(0)} · ${nombre(1)}: ${c(1)}`))}
const RUTA=[[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
const TINTA=['#e5484d','#22a865','#f2b705','#3b73e0'],BASES=[[0,0],[9,0],[9,9],[0,9]];
const PASILLO=[0,1,2,3].map(c=>[1,2,3,4,5].map(n=>[[n,7],[7,n],[14-n,7],[7,14-n]][c]));
const PUNTOS={0:[],1:[4],2:[2,6],3:[2,4,6],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const puntitos=n=>Array.from({length:9},(_,i)=>`<i${PUNTOS[n].includes(i)?' class="on"':''}></i>`).join('');
function pintarLudo(z,S){const r=(x,y,w,h,f,x2='')=>`<rect x="${x*20}" y="${y*20}" width="${w*20}" height="${h*20}" fill="${f}" stroke="#8a86a8" stroke-width=".5" ${x2}/>`;
 let s=r(0,0,15,15,'#fffaf0');BASES.forEach(([x,y],c)=>s+=r(x,y,6,6,TINTA[c])+r(x+.9,y+.9,4.2,4.2,'#fff','rx="14"'));
 RUTA.forEach(([x,y],k)=>{const c=SALIDA.indexOf(k);s+=r(x,y,1,1,c>=0?TINTA[c]:'#fffaf0');if(SEGURAS.includes(k))s+=`<text x="${x*20+10}" y="${y*20+15}" font-size="15" text-anchor="middle" fill="${c>=0?'#fff':'#8a86a8'}">★</text>`});
 PASILLO.forEach((a,c)=>a.forEach(([x,y])=>s+=r(x,y,1,1,TINTA[c])));
 ['120,120 150,150 120,180','120,120 150,150 180,120','180,120 150,150 180,180','120,180 150,150 180,180'].forEach((p,c)=>s+=`<polygon points="${p}" fill="${TINTA[c]}" stroke="#fff"/>`);
 const o=puedo()&&S.dado?movibles(S):[],pila={},arriba=[];
 S.f.forEach((fs,q)=>fs.forEach((p,i)=>{const c=S.col[q];let x,y;
  if(p<0){x=BASES[c][0]+2+(i%2)*2;y=BASES[c][1]+2+(i>>1)*2}else{const k=p===56?[[6.5,7.5],[7.5,6.5],[8.5,7.5],[7.5,8.5]][c].map(v=>v-.5):p>50?PASILLO[c][p-51]:RUTA[casilla(c,p)];
   const m=k.join(),j=pila[m]=(pila[m]||0)+1;x=k[0]+.5+((j-1)%4)*.16;y=k[1]+.5-((j-1)%4)*.16}
  const act=q===S.t&&o.includes(i),ficha=`<g ${act?`data-f="${i}"`:'pointer-events="none"'}><circle cx="${x*20}" cy="${y*20}" r="14" fill="transparent"/><circle cx="${x*20}" cy="${y*20+1.5}" r="8" fill="#0005"/><circle cx="${x*20}" cy="${y*20}" r="8" fill="${TINTA[c]}" stroke="${act?'#111':'#fff'}" stroke-width="${act?2.6:2}" ${act?'stroke-dasharray="4 2"':''}/><circle cx="${x*20-2}" cy="${y*20-2}" r="2" fill="#fff9"/></g>`;
  act?arriba.push(ficha):s+=ficha}));
 z.innerHTML=`<svg class="lienzo" viewBox="0 0 300 300">${s}${arriba.join('')}</svg>`;z.querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>jugar(+e.dataset.f));
 const listo=puedo()&&!S.dado,d=btn(puntitos(S.dado||S.ultimo),()=>jugar('tirar'),'dado'+(listo?' listo':''));d.disabled=!listo;d.setAttribute('aria-label','Tirar dado');z.append(d,el('p','nota',listo?'Toca el dado':o.length?'Toca una ficha marcada':'Sales con 6. El 6 o comer te da otro turno.'))}
function ficha(f,cls='ficha',tag='div'){const e=el(tag,cls,`<span class="mitad">${puntitos(f[0])}</span><span class="mitad">${puntitos(f[1])}</span>`);e.setAttribute('aria-label',`Ficha ${f[0]} y ${f[1]}`);return e}
function pintarDomino(z,S){const yo=ses.yo,rival=1-yo;z.append(el('p','nota',`${nombre(rival)}: ${S.manos[rival].length} fichas · Pozo: ${S.pozo.length}`));
 const p=el('div','pano');S.mesa.forEach(f=>p.append(ficha(f,'ficha mesa'+(f[0]===f[1]?'':' h'))));if(!S.mesa.length)p.textContent='Pon la primera ficha';z.append(p);
 if(S.mesa.length)z.append(el('p','nota',`⬅ Punta izquierda: ${S.mesa[0][0]}  ·  Punta derecha: ${S.mesa[S.mesa.length-1][1]} ➡`));
 if(S.fin!==null)z.append(el('p','nota',`Puntos en mano — ${nombre(0)}: ${pips(S.manos[0])} · ${nombre(1)}: ${pips(S.manos[1])}`));
 const m=el('div','mano');S.manos[yo].forEach((f,i)=>{const l=puedo()?ladosDe(S,f):[];const b=ficha(f,'ficha'+(l.length?'':' apagada')+(ses.sel===i?' sel':''),'button');b.disabled=!l.length;
  b.onclick=()=>{if(l.length===2&&S.mesa[0][0]!==S.mesa[S.mesa.length-1][1]){ses.sel=i;pintar()}else jugar({k:'ficha',i,lado:l[l.length-1]})};m.append(b)});z.append(m);
 if(puedo()){if(ses.sel!==null)z.append(fila(...['izq','der'].map(lado=>btn(lado==='izq'?'⬅ Poner a la izquierda':'Poner a la derecha ➡',()=>jugar({k:'ficha',i:ses.sel,lado}),'btn pri'))));
  if(!puedeDom(S,yo))z.append(fila(btn(S.pozo.length?'Robar ficha':'Pasar',()=>jugar({k:S.pozo.length?'robar':'pasar'}),'btn pri')))}}
function carta(c,fn,off){const b=btn(`${c.v}<br>${c.p}`,fn,'carta'+('♥♦'.includes(c.p)?' roja':''));if(off)b.classList.add('apagada');b.disabled=!!off||!fn;return b}
function pintarOcho(z,S){const yo=ses.yo,r=1-yo;z.append(el('p','nota',`${nombre(r)}: ${S.manos[r].length} cartas · Mazo: ${S.mazo.length}`));
 const c=el('div','pano centro');c.append(carta(S.cima),el('div','',`Palo actual<strong>${S.palo}</strong>`));z.append(c);
 if(puedo()&&ses.sel!==null){z.append(el('p','nota','Elige el nuevo palo'),fila(...PALOS.map(palo=>btn(palo,()=>jugar({k:'carta',i:ses.sel,palo}),'btn pri'))))}
 const m=el('div','mano');S.manos[yo].forEach((x,i)=>{const ok=puedo()&&vale(S,x);const b=carta(x,()=>{if(x.v==='8'){ses.sel=i;pintar()}else jugar({k:'carta',i})},!ok);if(ses.sel===i)b.classList.add('sel');m.append(b)});z.append(m);
 if(puedo()&&!S.manos[yo].some(x=>vale(S,x))){const k=!S.robo&&hayRobo(S)?'robar':'pasar';z.append(fila(btn(k==='robar'?'Robar carta':'Pasar turno',()=>jugar({k}),'btn pri')))}
 z.append(el('p','nota','Mismo palo o número. El 8 es comodín.'))}
function pintarMemoria(z,S){const t=el('div','tablero memo');t.style.gridTemplateColumns='repeat(4,1fr)';
 S.c.forEach((v,i)=>{const ver=S.ok[i]>=0||S.ab.includes(i);t.append(btn(ver?v:'❔',()=>jugar(i),'c'+(ver?' ver':'')+(S.ok[i]>=0?' win':'')))});
 z.append(t,el('p','nota',`Parejas — ${nombre(0)}: ${S.pts[0]} · ${nombre(1)}: ${S.pts[1]}`))}
const PINTORES={puntos:pintarCajas,ludo:pintarLudo,domino:pintarDomino,ocho:pintarOcho,memoria:pintarMemoria};
const invitacion=new URLSearchParams(location.search).get('sala');
if(invitacion){history.replaceState(null,'',location.pathname);unirse(invitacion.replace(/[^a-z0-9]/gi,'').slice(0,5).toUpperCase())}else inicio();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
