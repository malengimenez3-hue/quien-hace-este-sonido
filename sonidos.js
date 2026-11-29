


const ARCHIVOS_ANIMALES = {
  perro: "perros.mp3",
  gato: "gato.mp3",
  vaca: "vaca.mp3",
  pato: "pato.mp3",
  cerdo: "chancho.mp3",
  gallo: "gallina.mp3",
  oveja: "oveja.mp3",
  caballo: "caballo.mp3"
};


let audioActual = null;
let urlAudioTemporal = null;
let solicitudReproduccion = 0;


/* DETENER SONIDO ANTERIOR */
function detenerSonido() {
  if (audioActual) {
    audioActual.pause();
    audioActual.currentTime = 0;
    audioActual = null;
  }
  if (urlAudioTemporal) {
    URL.revokeObjectURL(urlAudioTemporal);
    urlAudioTemporal = null;
  }
  if (window.speechSynthesis) speechSynthesis.cancel();
}

function reproducirArchivo(origen, temporal){
  return new Promise(resolve=>{
    const audio = new Audio(origen);
    audioActual = audio;
    if(temporal) urlAudioTemporal = origen;
    let terminado = false;
    function finalizar(){
      if(terminado) return;
      terminado = true;
      if(audioActual === audio) audioActual = null;
      if(urlAudioTemporal === origen){
        URL.revokeObjectURL(origen);
        urlAudioTemporal = null;
      }
      resolve();
    }
    audio.addEventListener('ended', finalizar, {once:true});
    audio.addEventListener('error', ()=>{
      console.error('Error al cargar el sonido:', origen);
      finalizar();
    }, {once:true});
    audio.play().catch(error=>{
      console.error('No se pudo reproducir el sonido:', error);
      finalizar();
    });
  });
}

/* REPRODUCIR SONIDO DEL ANIMAL */
function reproducir(id) {
  detenerSonido();
  const solicitud = ++solicitudReproduccion;
  const animal = ANIMALES.find(item => item.id === id);
  const original = ANIMALES_ORIGINALES.find(item => item.id === id);
  return obtenerAudioPersonalizado(id).then(audioPersonalizado=>{
    if(solicitud !== solicitudReproduccion) return;
    if(audioPersonalizado){
      return reproducirArchivo(URL.createObjectURL(audioPersonalizado), true);
    }

    const vozEditada = animal && (!original || animal.voz !== original.voz);
    if (vozEditada) {
      return new Promise(resolve=>{
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
          console.error("Este navegador no permite reproducir voces personalizadas.");
          resolve();
          return;
        }
        const voz = new SpeechSynthesisUtterance(animal.voz);
        voz.lang = "es-AR";
        voz.rate = .85;
        voz.onend = resolve;
        voz.onerror = error => {
          console.error("No se pudo reproducir la voz personalizada:", error);
          resolve();
        };
        speechSynthesis.speak(voz);
      });
    }

    const archivo = ARCHIVOS_ANIMALES[id];
    if (!archivo) {
      console.error("No se encontró el animal:", id);
      return;
    }
    return reproducirArchivo(archivo, false);
  }).catch(error=>{
    console.error('No se pudo consultar el audio personalizado:', error);
  });
}
