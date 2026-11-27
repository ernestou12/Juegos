function pintarSudoku(z,S){const sel=ses.celda,valor=sel===null?0:S.b[sel];
 const t=el('div','sud');S.b.forEach((v,i)=>{const mal=!S.fijas[i]&&repetida(S.b,i);
  const c=btn(v?String(v):S.notas[i].length?`<span class="apuntes">${[1,2,3,4,5,6,7,8,9].map(n=>`<i>${S.notas[i].includes(n)?n:''}</i>`).join('')}</span>`:'',()=>{ses.celda=i;pintar()},
   'sc'+(S.fijas[i]?' fija':'')+(sel!==null&&vecinas[sel].includes(i)?' zona':'')+(valor&&v===valor?' mismo':'')+(sel===i?' sel':'')+(mal?' mal':'')+(i%9===2||i%9===5?' bd':'')+((i/9|0)===2||(i/9|0)===5?' bb':''));
  c.dataset.i=i;c.setAttribute('aria-label',`Fila ${(i/9|0)+1}, columna ${i%9+1}, ${v||'vacía'}`);t.append(c)});z.append(t);
 const libre=sel!==null&&!S.fijas[sel]&&S.fin===null;
 const nums=el('div','nums');for(let v=1;v<=9;v++){const b=btn(String(v),()=>jugar({k:ses.apuntes?'nota':'poner',i:ses.celda,v}),'btn');b.dataset.v=v;b.disabled=!libre||(ses.apuntes&&!!S.b[sel]);nums.append(b)}z.append(nums);
 const ap=btn('✏️ Apuntes: '+(ses.apuntes?'sí':'no'),()=>{ses.apuntes=!ses.apuntes;pintar()},'btn'+(ses.apuntes?' pri':''));
 const borrar=btn('⌫ Borrar',()=>jugar({k:'poner',i:ses.celda,v:0}));borrar.disabled=!libre||(!S.b[sel]&&!S.notas[sel].length);
 const des=btn('↩ Deshacer',()=>{if(ses.historia.length){ses.S=JSON.parse(ses.historia.pop());ses.pista=null;guardar();pintar()}});des.disabled=!ses.historia.length||S.fin!==null;
 z.append(fila(ap,borrar,des),el('p','nota',`Nivel ${NIVELES[S.nivel][0].toLowerCase()}. Los números en rojo se repiten. Pistas usadas: ${ses.pistas}.`))}
PINTORES.sudoku=pintarSudoku;
AYUDA.sudoku={meta:'Completar el tablero de 9 × 9 con números del 1 al 9.',pasos:['En cada fila, cada número aparece una sola vez.','En cada columna, cada número aparece una sola vez.','En cada cuadro de 3 × 3, cada número aparece una sola vez.','Toca una casilla vacía y luego un número. Los números que vienen al inicio no se pueden cambiar.','Con «Apuntes» puedes anotar posibles números en pequeño.','Un número en rojo está repetido. Que no esté en rojo no significa que sea el correcto.','Usa «Borrar» o «Deshacer» para corregir. Ganas al completar todo correctamente.']};
