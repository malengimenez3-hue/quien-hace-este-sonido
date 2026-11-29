

let ctx;
function audioCtx(){
  const AC = window.AudioContext || window.webkitAudioContext;
  if(!ctx && AC) ctx = new AC();
  if(ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

let maestro;
function master(){
  if(!maestro){ maestro = ctx.createGain(); maestro.gain.value = .9; maestro.connect(ctx.destination); }
  return maestro;
}

/* Nota simple (se usa para la musiquita de acierto) */
function nota(o){
  const {f,d,t=0,type='sawtooth',v=.25,lp=2000} = o;
  const osc = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
  const s = ctx.currentTime + t;
  osc.type = type;
  osc.frequency.setValueAtTime(f[0], s);
  for(let i=1;i<f.length;i++) osc.frequency.linearRampToValueAtTime(f[i], s + d*i/(f.length-1));
  fl.type = 'lowpass'; fl.frequency.value = lp;
  g.gain.setValueAtTime(0, s);
  g.gain.linearRampToValueAtTime(v, s+.03);
  g.gain.setValueAtTime(v, s+d-.06);
  g.gain.linearRampToValueAtTime(0, s+d);
  osc.connect(fl); fl.connect(g); g.connect(master());
  osc.start(s); osc.stop(s+d+.02);
  return t+d;
}

/* Ruido blanco (aire, resoplidos, aspereza) */
let ruidoBuf;
function bufferRuido(){
  if(!ruidoBuf){
    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate*2, ctx.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  }
  return ruidoBuf;
}

/* Lleva un parámetro por una lista de valores a lo largo de d segundos */
function curva(param, vals, s, d){
  param.setValueAtTime(vals[0], s);
  for(let i=1;i<vals.length;i++) param.linearRampToValueAtTime(vals[i], s + d*i/(vals.length-1));
}

function voz(o){
  const {f=null, d, t=0, v=.6, f1, f2, q=6, vib=0, vibd=0, am=0, amd=0, aire=null, ataque=.02, suelta=.06} = o;
  const s = ctx.currentTime + t;

  const env = ctx.createGain();
  env.gain.setValueAtTime(0, s);
  env.gain.linearRampToValueAtTime(v, s+ataque);
  env.gain.setValueAtTime(v, Math.max(s+ataque, s+d-suelta));
  env.gain.linearRampToValueAtTime(0, s+d);
  env.connect(master());

  if(f){
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    curva(osc.frequency, f, s, d);

    if(vib){                         // vibrato: la altura tiembla
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = vib; lg.gain.value = vibd;
      l.connect(lg); lg.connect(osc.frequency); l.start(s); l.stop(s+d+.05);
    }

    let fuente = osc;
    if(am){                          // temblor: el volumen vibra rápido
      const ag = ctx.createGain(); ag.gain.value = 1-amd;
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = am; lg.gain.value = amd;
      l.connect(lg); lg.connect(ag.gain); l.start(s); l.stop(s+d+.05);
      osc.connect(ag); fuente = ag;
    }

    [[f1,4],[f2,3]].forEach(([fm,gan])=>{   // formantes = "vocal"
      if(!fm) return;
      const bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = 'bandpass'; bp.Q.value = q; g.gain.value = gan;
      curva(bp.frequency, fm, s, d);
      fuente.connect(bp); bp.connect(g); g.connect(env);
    });

    osc.start(s); osc.stop(s+d+.05);
  }

  if(aire){
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = bufferRuido(); n.loop = true;
    bp.type = 'bandpass'; bp.frequency.value = aire[0]; bp.Q.value = 1.2;
    g.gain.value = aire[1] * 3;
    n.connect(bp); bp.connect(g); g.connect(env);
    n.start(s, Math.random()); n.stop(s+d+.05);
  }
  return t+d;
}
