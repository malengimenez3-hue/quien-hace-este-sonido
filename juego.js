/* ============ juego.js ============
   Lógica del juego: rondas, aciertos, errores y pantallas. */

let orden, idx, aciertos, actual, falloAqui, bloqueado, temporizador;

/* --- Pantallas --- */
function mostrar(seccion){
  ['inicio','juego','fin','ayuda','editor'].forEach(s => $(s).hidden = (s !== seccion));
}
function pintarProgreso(){
  $('progreso').innerHTML = orden.map((_,i)=>
    '<i class="'+(i<idx?'ok':i===idx?'ahora':'')+'"></i>').join('');
}

/* --- Flujo --- */
function empezar(){
  audioCtx();
  orden = mezclar(ANIMALES).slice(0, RONDAS);
  idx = 0; aciertos = 0;
  mostrar('juego');
  ronda();
}

function ronda(){
  if(idx >= orden.length) return terminar();
  actual = orden[idx]; falloAqui = false; bloqueado = true;
  pintarProgreso();
  $('opciones').innerHTML = '';
  $('mensaje').textContent = 'Escuchá…';
  escuchar(true);
}

function escuchar(primera){
  $('oir').classList.add('suena');
  reproducir(actual.id).then(()=>{
    $('oir').classList.remove('suena');
    if(primera) setTimeout(mostrarOpciones, 350);
  });
}

function mostrarOpciones(){
  const otros = mezclar(ANIMALES.filter(a=>a.id!==actual.id)).slice(0,2);
  const lista = mezclar([actual, ...otros]);
  $('opciones').innerHTML = lista.map(a =>
    '<button class="op" data-id="'+a.id+'" aria-label="'+a.nom+'">'+
    '<span class="img" aria-hidden="true">'+a.img+'</span><span class="nom">'+a.nom+'</span></button>').join('');
  $('mensaje').textContent = '¿Quién hizo ese sonido?';
  decir('¿Quién hizo ese sonido?');
  bloqueado = false;
}

/* --- Respuesta --- */
function elegir(btn){
  if(bloqueado) return;
  if(btn.dataset.id === actual.id) acierto(btn);
  else error(btn);
}

function acierto(btn){
  bloqueado = true;
  clearTimeout(temporizador);
  btn.classList.add('bien');
  if(!falloAqui) aciertos++;
  $('mensaje').textContent = '¡Muy bien! El ' + actual.nom.toLowerCase() + ' hace "' + actual.voz + '" 🎉';
  decir('¡Muy bien! ' + actual.voz);
  avisarApp('correcto:' + actual.id);
  if(audioCtx()){ [523,659,784].forEach((fr,i)=>nota({f:[fr,fr],d:.18,t:i*.16,type:'triangle',v:.2,lp:3000})); }
  idx++;
  temporizador = setTimeout(ronda, 3200);
}

function error(btn){
  falloAqui = true;
  btn.classList.add('mal');
  $('mensaje').textContent = 'Probá de nuevo 💪';
  decir('Probá de nuevo');
  avisarApp('error:' + actual.id);
  // ayuda: al equivocarse, se vuelve a escuchar el sonido
  clearTimeout(temporizador);
  temporizador = setTimeout(()=>{ if(!bloqueado) escuchar(false); }, 1500);
}

function terminar(){
  mostrar('fin');
  const n = Math.max(1, Math.round(aciertos / orden.length * 5));
  $('estrellas').textContent = '⭐'.repeat(n);
  $('resumen').textContent = 'Acertaste ' + aciertos + ' de ' + orden.length + ' a la primera.';
  decir('¡Terminaste! Muy bien.');
  avisarApp('fin:' + aciertos);
}

/* --- Eventos --- */
$('jugar').addEventListener('click', empezar);
$('otra').addEventListener('click', empezar);
$('oir').addEventListener('click', ()=>{ if(actual){ audioCtx(); escuchar(false); } });
$('opciones').addEventListener('click', e=>{
  const b = e.target.closest('.op'); if(b) elegir(b);
});
