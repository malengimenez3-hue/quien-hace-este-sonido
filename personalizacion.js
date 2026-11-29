const CLAVE_PERSONALIZACION = 'quien-hace-ese-sonido-personalizacion';
const CLAVE_TABLERO = 'quien-hace-ese-sonido-tablero';
let numeroAnimalNuevo = 0;
let numeroMensajeNuevo = 0;
const MENSAJES_INICIALES = [
  {id:'baño', pictograma:'🚽', frase:'Quiero ir al baño'},
  {id:'comer', pictograma:'🍽️', frase:'Quiero comer'},
  {id:'acostarme', pictograma:'🛏️', frase:'Quiero acostarme'}
];

function cargarAnimales(){
  const originales = ANIMALES_ORIGINALES.map(animal => ({...animal}));
  try{
    const guardados = localStorage.getItem(CLAVE_PERSONALIZACION);
    if(!guardados) return originales;
    const cambios = JSON.parse(guardados);
    if(!Array.isArray(cambios)) throw new Error('El formato guardado no es válido.');

    const porId = new Map(cambios.map(animal => [animal.id, animal]));
    const editados = originales.map(animal => {
      const cambio = porId.get(animal.id);
      return cambio ? {
        ...animal,
        img: textoValido(cambio.img, 8, animal.img),
        nom: textoValido(cambio.nom, 24, animal.nom),
        voz: textoValido(cambio.voz, 50, animal.voz)
      } : animal;
    });
    cambios.filter(animal => typeof animal.id === 'string' && animal.id.startsWith('personalizado-'))
      .forEach(animal => {
        const nom = textoValido(animal.nom, 24, '');
        const img = textoValido(animal.img, 8, '');
        const voz = textoValido(animal.voz, 50, '');
        if(nom && img && voz && !editados.some(existente => existente.id === animal.id)){
          editados.push({id:animal.id, img, nom, voz});
        }
      });
    return editados;
  }catch(error){
    console.error('No se pudo cargar la personalización guardada:', error);
    return originales;
  }
}

function textoValido(valor, maximo, alternativa){
  return typeof valor === 'string' && valor.trim() && valor.trim().length <= maximo
    ? valor.trim() : alternativa;
}

ANIMALES = cargarAnimales();

function cargarMensajes(){
  try{
    const guardados = localStorage.getItem(CLAVE_TABLERO);
    if(!guardados) return MENSAJES_INICIALES.map(mensaje => ({...mensaje}));
    const mensajes = JSON.parse(guardados);
    if(!Array.isArray(mensajes)) throw new Error('El formato guardado no es válido.');
    return mensajes.filter(mensaje => mensaje && typeof mensaje.id === 'string').map(mensaje => ({
      id: mensaje.id,
      pictograma: textoValido(mensaje.pictograma, 8, ''),
      frase: textoValido(mensaje.frase, 100, '')
    })).filter(mensaje => mensaje.pictograma && mensaje.frase);
  }catch(error){
    console.error('No se pudo cargar el tablero comunicacional:', error);
    return MENSAJES_INICIALES.map(mensaje => ({...mensaje}));
  }
}

let MENSAJES = cargarMensajes();

function campoEditor(etiqueta, valor, clase, maximo){
  const label = document.createElement('label');
  label.textContent = etiqueta;
  const input = document.createElement('input');
  input.type = 'text';
  input.className = clase;
  input.value = valor;
  input.maxLength = maximo;
  input.required = true;
  label.append(input);
  return label;
}

function crearFilaEditor(animal){
  const fila = document.createElement('fieldset');
  fila.className = 'animal-editor';
  fila.dataset.id = animal.id;
  const titulo = document.createElement('legend');
  titulo.textContent = animal.nom;
  fila.append(
    titulo,
    campoEditor('Emoji', animal.img, 'campo-img', 8),
    campoEditor('Nombre', animal.nom, 'campo-nom', 24),
    campoEditor('Voz', animal.voz, 'campo-voz', 50)
  );
  return fila;
}

function pintarEditor(){
  const lista = $('lista-editor');
  lista.replaceChildren();
  ANIMALES.forEach(animal => {
    lista.append(crearFilaEditor(animal));
  });
}

function crearFilaMensaje(mensaje){
  const fila = document.createElement('fieldset');
  fila.className = 'mensaje-editor';
  fila.dataset.id = mensaje.id;
  const titulo = document.createElement('legend');
  titulo.textContent = mensaje.frase;
  fila.append(
    titulo,
    campoEditor('Pictograma', mensaje.pictograma, 'campo-pictograma', 8),
    campoEditor('Frase que se dirá', mensaje.frase, 'campo-frase', 100)
  );
  const eliminar = document.createElement('button');
  eliminar.type = 'button';
  eliminar.className = 'secundario eliminar-mensaje';
  eliminar.textContent = 'Eliminar';
  fila.append(eliminar);
  return fila;
}

function pintarTablero(){
  const tablero = $('tablero-comunicacion');
  tablero.replaceChildren();
  MENSAJES.forEach(mensaje => {
    const tarjeta = document.createElement('button');
    tarjeta.type = 'button';
    tarjeta.className = 'tarjeta-comunicacion';
    tarjeta.dataset.id = mensaje.id;
    tarjeta.setAttribute('aria-label', mensaje.frase);
    const pictograma = document.createElement('span');
    pictograma.className = 'pictograma';
    pictograma.setAttribute('aria-hidden', 'true');
    pictograma.textContent = mensaje.pictograma;
    const frase = document.createElement('span');
    frase.className = 'frase';
    frase.textContent = mensaje.frase;
    tarjeta.append(pictograma, frase);
    tablero.append(tarjeta);
  });
  if(!MENSAJES.length){
    const vacio = document.createElement('p');
    vacio.className = 'tablero-vacio';
    vacio.textContent = 'Todavía no hay mensajes. La familia puede agregarlos abajo.';
    tablero.append(vacio);
  }
}

function leerMensajesEditor(){
  return Array.from(document.querySelectorAll('.mensaje-editor')).map(fila => ({
    id: fila.dataset.id,
    pictograma: fila.querySelector('.campo-pictograma').value.trim(),
    frase: fila.querySelector('.campo-frase').value.trim()
  }));
}

function guardarMensajes(mensajes){
  if(mensajes.some(mensaje => !mensaje.pictograma || !mensaje.frase)){
    $('estado-tablero').textContent = 'Completá el pictograma y la frase de cada tarjeta.';
    return false;
  }
  try{
    localStorage.setItem(CLAVE_TABLERO, JSON.stringify(mensajes));
    MENSAJES = mensajes;
    pintarListaMensajes();
    pintarTablero();
    $('estado-tablero').textContent = '¡Mensajes guardados en este dispositivo!';
    return true;
  }catch(error){
    console.error('No se pudo guardar el tablero comunicacional:', error);
    $('estado-tablero').textContent = 'No se pudieron guardar los mensajes. Revisá el espacio disponible del dispositivo.';
    return false;
  }
}

function pintarListaMensajes(){
  const lista = $('lista-mensajes');
  lista.replaceChildren();
  MENSAJES.forEach(mensaje => lista.append(crearFilaMensaje(mensaje)));
}

function mostrarSeccionEditor(seccion){
  const tablero = seccion === 'tablero';
  $('editor-animales').hidden = tablero;
  $('editor-tablero').hidden = !tablero;
  $('ver-animales').classList.toggle('seccion-activa', !tablero);
  $('ver-tablero').classList.toggle('seccion-activa', tablero);
  $('ver-animales').setAttribute('aria-pressed', String(!tablero));
  $('ver-tablero').setAttribute('aria-pressed', String(tablero));
  if(tablero){
    pintarListaMensajes();
    pintarTablero();
  }
}

function guardarPersonalizacion(){
  const animales = Array.from(document.querySelectorAll('.animal-editor')).map(fila => ({
    id: fila.dataset.id,
    img: fila.querySelector('.campo-img').value.trim(),
    nom: fila.querySelector('.campo-nom').value.trim(),
    voz: fila.querySelector('.campo-voz').value.trim()
  }));
  if(animales.some(animal => !animal.img || !animal.nom || !animal.voz)){
    $('estado-editor').textContent = 'Completá el emoji, el nombre y la voz de cada animal.';
    return;
  }
  try{
    localStorage.setItem(CLAVE_PERSONALIZACION, JSON.stringify(animales));
    ANIMALES = animales;
    $('estado-editor').textContent = '¡Cambios guardados en este dispositivo!';
    pintarEditor();
  }catch(error){
    console.error('No se pudo guardar la personalización:', error);
    $('estado-editor').textContent = 'No se pudieron guardar los cambios. Revisá el espacio disponible del dispositivo.';
  }
}

$('abrir-ayuda').addEventListener('click', ()=>mostrar('ayuda'));
$('abrir-editor').addEventListener('click', ()=>{
  pintarEditor();
  $('estado-editor').textContent = '';
  mostrarSeccionEditor('animales');
  mostrar('editor');
});
$('ver-animales').addEventListener('click', ()=>mostrarSeccionEditor('animales'));
$('ver-tablero').addEventListener('click', ()=>mostrarSeccionEditor('tablero'));
document.querySelectorAll('.volver-inicio').forEach(boton =>
  boton.addEventListener('click', ()=>mostrar('inicio'))
);

$('form-editor').addEventListener('submit', evento=>{
  evento.preventDefault();
  guardarPersonalizacion();
});

$('agregar-animal').addEventListener('click', ()=>{
  const img = $('nuevo-img').value.trim();
  const nom = $('nuevo-nom').value.trim();
  const voz = $('nuevo-voz').value.trim();
  if(!img || !nom || !voz){
    $('estado-editor').textContent = 'Completá el emoji, el nombre y la voz para agregar un animal.';
    return;
  }
  numeroAnimalNuevo++;
  ANIMALES.push({
    id: 'personalizado-' + Date.now() + '-' + numeroAnimalNuevo,
    img: img.slice(0,8),
    nom: nom.slice(0,24),
    voz: voz.slice(0,50)
  });
  $('nuevo-img').value = '';
  $('nuevo-nom').value = '';
  $('nuevo-voz').value = '';
  $('lista-editor').append(crearFilaEditor(ANIMALES[ANIMALES.length - 1]));
  $('estado-editor').textContent = 'Animal agregado. Guardá los cambios para conservarlo.';
});

$('restablecer').addEventListener('click', ()=>{
  try{
    localStorage.removeItem(CLAVE_PERSONALIZACION);
    ANIMALES = ANIMALES_ORIGINALES.map(animal => ({...animal}));
    pintarEditor();
    $('estado-editor').textContent = 'Se restauraron los animales originales.';
  }catch(error){
    console.error('No se pudo restablecer la personalización:', error);
    $('estado-editor').textContent = 'No se pudieron restablecer los animales.';
  }
});

$('guardar-mensajes').addEventListener('click', ()=>{
  guardarMensajes(leerMensajesEditor());
});

$('agregar-mensaje').addEventListener('click', ()=>{
  const pictograma = $('nuevo-pictograma').value.trim();
  const frase = $('nueva-frase').value.trim();
  if(!pictograma || !frase){
    $('estado-tablero').textContent = 'Completá el pictograma y la frase para agregar una tarjeta.';
    return;
  }
  const mensajes = leerMensajesEditor();
  if(mensajes.some(mensaje => !mensaje.pictograma || !mensaje.frase)){
    $('estado-tablero').textContent = 'Completá o corregí los mensajes actuales antes de agregar otro.';
    return;
  }
  numeroMensajeNuevo++;
  mensajes.push({
    id:'mensaje-' + Date.now() + '-' + numeroMensajeNuevo,
    pictograma:pictograma.slice(0,8),
    frase:frase.slice(0,100)
  });
  if(guardarMensajes(mensajes)){
    $('nuevo-pictograma').value = '';
    $('nueva-frase').value = '';
  }
});

$('lista-mensajes').addEventListener('click', evento=>{
  const boton = evento.target.closest('.eliminar-mensaje');
  if(!boton) return;
  const fila = boton.closest('.mensaje-editor');
  const mensajes = leerMensajesEditor();
  if(mensajes.some(mensaje => !mensaje.pictograma || !mensaje.frase)){
    $('estado-tablero').textContent = 'Completá o corregí los mensajes actuales antes de eliminar uno.';
    return;
  }
  guardarMensajes(mensajes.filter(mensaje => mensaje.id !== fila.dataset.id));
});

$('tablero-comunicacion').addEventListener('click', evento=>{
  const tarjeta = evento.target.closest('.tarjeta-comunicacion');
  if(!tarjeta) return;
  const mensaje = MENSAJES.find(item => item.id === tarjeta.dataset.id);
  if(!mensaje) return;
  $('estado-tablero').textContent = 'Diciendo: ' + mensaje.frase;
  if(!window.speechSynthesis || !window.SpeechSynthesisUtterance){
    $('estado-tablero').textContent = 'Este dispositivo no permite decir el mensaje en voz alta.';
    return;
  }
  speechSynthesis.cancel();
  const voz = new SpeechSynthesisUtterance(mensaje.frase);
  voz.lang = 'es-AR';
  voz.rate = .9;
  voz.onerror = error=>{
    console.error('No se pudo decir el mensaje:', error);
    $('estado-tablero').textContent = 'No se pudo reproducir el mensaje en voz alta.';
  };
  speechSynthesis.speak(voz);
});

$('restablecer-mensajes').addEventListener('click', ()=>{
  if(guardarMensajes(MENSAJES_INICIALES.map(mensaje => ({...mensaje}))))
    $('estado-tablero').textContent = 'Se restauraron los mensajes iniciales.';
});
