

const ANIMALES_ORIGINALES = [
  {id:'perro',   img:'🐶', nom:'Perro',   voz:'guau guau'},
  {id:'gato',    img:'🐱', nom:'Gato',    voz:'miau'},
  {id:'vaca',    img:'🐮', nom:'Vaca',    voz:'muuu'},
  {id:'pato',    img:'🦆', nom:'Pato',    voz:'cuac cuac'},
  {id:'cerdo',   img:'🐷', nom:'Chancho', voz:'oinc oinc'},
  {id:'gallo',   img:'🐓', nom:'Gallo',   voz:'quiquiriquí'},
  {id:'oveja',   img:'🐑', nom:'Oveja',   voz:'beee'},
  {id:'caballo', img:'🐴', nom:'Caballo', voz:'iiijuuu'}
];

let ANIMALES = ANIMALES_ORIGINALES.map(animal => ({...animal}));
const RONDAS = 8;
