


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


/* DETENER SONIDO ANTERIOR */
function detenerSonido() {
  if (audioActual) {
    audioActual.pause();
    audioActual.currentTime = 0;
    audioActual = null;
  }
  if (window.speechSynthesis) speechSynthesis.cancel();
}


/* REPRODUCIR SONIDO DEL ANIMAL */
function reproducir(id) {
  return new Promise((resolve) => {

    // Evita que se superpongan dos animales.
    detenerSonido();

    const animal = ANIMALES.find(item => item.id === id);
    const original = ANIMALES_ORIGINALES.find(item => item.id === id);
    const vozEditada = animal && (!original || animal.voz !== original.voz);
    if (vozEditada) {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        console.error("Este navegador no permite reproducir voces personalizadas.");
        resolve();
        return;
      }
      const voz = new SpeechSynthesisUtterance(animal.voz);
      voz.lang = "es-AR";
      voz.rate = .85;
      voz.onend = () => resolve();
      voz.onerror = (error) => {
        console.error("No se pudo reproducir la voz personalizada:", error);
        resolve();
      };
      speechSynthesis.speak(voz);
      return;
    }

    const archivo = ARCHIVOS_ANIMALES[id];

    if (!archivo) {
      console.error("No se encontró el animal:", id);
      resolve();
      return;
    }

    const audio = new Audio(archivo);

    audioActual = audio;

    let terminado = false;

    function finalizar() {
      if (terminado) return;

      terminado = true;

      if (audioActual === audio) {
        audioActual = null;
      }

      resolve();
    }

    // Cuando termina el sonido.
    audio.addEventListener("ended", finalizar, {
      once: true
    });

    // Si no encuentra el archivo.
    audio.addEventListener("error", () => {
      console.error("Error al cargar:", archivo);
      finalizar();
    }, {
      once: true
    });

    // Comienza la reproducción.
    audio.play().catch(error => {
      console.error("No se pudo reproducir:", error);
      finalizar();
    });

  });
}
