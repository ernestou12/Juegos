// Conexión entre dos celulares (WebRTC mediante la librería PeerJS y su servidor público gratuito)
const RED={peer:null,relojes:[],espera:null,
 cargar(){if(window.Peer)return Promise.resolve();
  const probar=src=>new Promise((ok,mal)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{e.remove();mal()};document.head.append(e)});
  return probar('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js').catch(()=>probar('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'))},
 cons:[],turno:0,
 LETRAS:'ABCDEFGHJKMNPQRSTUVWXYZ23456789',PREF:'juegosenraya-v4-',
 async preparar(ev){this.cerrar();const turno=this.turno;
  try{await this.cargar()}catch{if(turno===this.turno)ev.error('No se pudo conectar. Revisa tu internet.');return null}
  return turno===this.turno?turno:null},
 // Mantiene vivo el enlace y avisa si el otro lado desaparece
 vigilar(c,turno,alAbrir,alDato,alCaer){let visto=Date.now();const caida=()=>{if(turno===this.turno)alCaer()};
  c.on('open',()=>{if(turno!==this.turno)return;visto=Date.now();this.relojes.push(setInterval(()=>{if(Date.now()-visto>45000)caida();else this.mandar(c,{k:'ping'})},3000));alAbrir()});
  c.on('data',d=>{if(turno!==this.turno)return;visto=Date.now();if(d&&d.k==='adios')caida();else if(d&&d.k!=='ping')alDato(d)});
  c.on('close',caida);c.on('error',caida)},
 // ev: {sala(codigo), entra(total), dato(asiento,d), error(texto), cerrado()}
 async crear(invitados,ev){const turno=await this.preparar(ev);if(turno===null)return;
  const codigo=Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>this.LETRAS[n%this.LETRAS.length]).join('');
  const p=this.peer=new Peer(this.PREF+codigo);let empezado=false;const pendientes=new Set();
  p.on('open',()=>{if(turno===this.turno)ev.sala(codigo)});
  p.on('connection',c=>{if(turno!==this.turno)return;if(empezado||this.cons.length+pendientes.size>=invitados){c.on('open',()=>{this.mandar(c,{k:'llena'});setTimeout(()=>c.close(),500)});return}
   pendientes.add(c);let asiento=0;
   this.vigilar(c,turno,()=>{pendientes.delete(c);this.cons.push(c);asiento=this.cons.length;if(asiento===invitados)empezado=true;ev.entra(asiento+1)},
    d=>{if(asiento)ev.dato(asiento,d)},()=>{if(!asiento){pendientes.delete(c);return}this.cerrar();ev.cerrado()})});
  p.on('error',()=>{if(turno===this.turno&&!this.cons.length){this.cerrar();ev.error('No se pudo crear la sala. Revisa tu internet e inténtalo otra vez.')}})},
 // ev: {listo(), dato(d), error(texto), cerrado()}
 async unirse(codigo,ev){const turno=await this.preparar(ev);if(turno===null)return;
  const p=this.peer=new Peer();let abierto=false;const fallo=t=>{if(turno===this.turno){this.cerrar();ev.error(t)}};
  p.on('open',()=>{if(turno!==this.turno)return;const c=p.connect(this.PREF+codigo,{reliable:true,serialization:'json'});
   this.vigilar(c,turno,()=>{abierto=true;clearTimeout(this.espera);this.cons=[c];ev.listo()},d=>{if(d.k==='llena')fallo('Esa sala ya está completa.');else ev.dato(d)},()=>{this.cerrar();ev.cerrado()})});
  p.on('error',e=>{if(!abierto)fallo(e.type==='peer-unavailable'?'No existe esa sala. Revisa el código y que tu amigo siga con la app abierta.':'No se pudo conectar. Revisa tu internet e inténtalo otra vez.')});
  this.espera=setTimeout(()=>fallo('La conexión tardó demasiado. Prueben con la misma red Wi-Fi o con otra red.'),20000)},
 mandar(c,d){try{if(c&&c.open)c.send(d)}catch{}},
 enviar(d){this.mandar(this.cons[0],d)},
 repartir(f){this.cons.forEach((c,i)=>this.mandar(c,f(i+1)))},
 cerrar(){this.turno++;this.relojes.forEach(clearInterval);this.relojes=[];clearTimeout(this.espera);const p=this.peer,cs=this.cons;this.peer=null;this.cons=[];
  cs.forEach(c=>this.mandar(c,{k:'adios'}));if(p)setTimeout(()=>{try{p.destroy()}catch{}},300)}};
