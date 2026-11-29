
function decir(txt){
  try{
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = 'es-AR'; u.rate = .9; u.pitch = 1.1;
    speechSynthesis.speak(u);
  }catch(e){}
}

function avisarApp(msg){
  try{ if(window.AppInventor) window.AppInventor.setWebViewString(msg); }catch(e){}
}

/* Atajo para buscar elementos por id */
const $ = id => document.getElementById(id);

/* Mezcla una lista al azar */
const mezclar = a => a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
