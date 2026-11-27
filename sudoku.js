// Sudoku: tableros nuevos con una sola solución
const vecinas=Array.from({length:81},(_,i)=>{const f=i/9|0,c=i%9;return Array.from({length:81},(_,j)=>j).filter(j=>j!==i&&((j/9|0)===f||j%9===c||(((j/27|0)===(f/3|0))&&((j%9/3|0)===(c/3|0)))))});
const posibles=(b,i)=>[1,2,3,4,5,6,7,8,9].filter(v=>!vecinas[i].some(j=>b[j]===v));
// Cuenta soluciones (se detiene en el límite); empieza por la casilla con menos opciones
function soluciones(b,limite,alHallar){let mi=-1,op=null;for(let i=0;i<81;i++)if(!b[i]){const p=posibles(b,i);if(!op||p.length<op.length){mi=i;op=p;if(p.length<2)break}}
 if(mi<0){if(alHallar)alHallar(b.slice());return 1}let n=0;if(alHallar)mezclar(op);
 for(const v of op){b[mi]=v;n+=soluciones(b,limite-n,alHallar);b[mi]=0;if(n>=limite)break}return n}
const NIVELES={1:['Fácil',42],2:['Medio',34],3:['Difícil',28]};
function crearSudoku(nivel){let sol;soluciones(Array(81).fill(0),1,s=>sol=s);const p=sol.slice();let pistas=81;
 for(const i of mezclar(Array.from({length:81},(_,i)=>i))){if(pistas<=NIVELES[nivel][1])break;const v=p[i];p[i]=0;if(soluciones(p.slice(),2)!==1)p[i]=v;else pistas--}
 return{p,sol}}
const repetida=(b,i)=>!!b[i]&&vecinas[i].some(j=>b[j]===b[i]);
const sudoku={n:'Sudoku',d:'Números, para uno',ico:'🔢',col:'#2563eb',solo:true,
 nuevo(n){const nivel=NIVELES[n]?n:1,{p,sol}=crearSudoku(nivel);return base({nivel,fijas:p.map(v=>!!v),b:p,sol,notas:p.map(()=>[])})},
 jugar(s,q,a){if(s.fin!==null||!a||!Number.isInteger(a.i)||a.i<0||a.i>80||s.fijas[a.i]||!Number.isInteger(a.v)||a.v<0||a.v>9)return false;const i=a.i,v=a.v;
  if(a.k==='nota'){if(!v||s.b[i])return false;s.notas[i]=s.notas[i].includes(v)?s.notas[i].filter(x=>x!==v):[...s.notas[i],v].sort();return true}
  if(a.k!=='poner'||(s.b[i]===v&&!(v===0&&s.notas[i].length)))return false;s.b[i]=v;s.notas[i]=[];
  if(v)vecinas[i].forEach(j=>s.notas[j]=s.notas[j].filter(x=>x!==v));
  if(s.b.every((x,j)=>x===s.sol[j]))s.fin=0;return true}};
JUEGOS.sudoku=sudoku;
if(typeof module!=='undefined')Object.assign(module.exports,{sudoku,soluciones,NIVELES});
