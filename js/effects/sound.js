"use strict";

const effects = {
  descend: {notes:[[920,0,.14],[610,.065,.15],[385,.13,.14]],volume:.052},
  emerge: {notes:[[575,0,.14],[865,.055,.19],[1440,.11,.19]],volume:.048},
  rewind: {notes:[[770,0,.16],[480,.08,.22],[720,.19,.18]],volume:.04},
  start: {notes:[[392,0,.14],[523,.065,.17]]},
  play: {notes:[[392,0,.11],[523,.055,.13],[659,.11,.16],[784,.17,.24]], cooldown:.15, waveform:"triangle", volume:.095},
  select: {notes:[[494,0,.06],[659,.035,.09]], cooldown:.06, volume:.065},
  hover: {notes:[[660,0,.045]], cooldown:.07, volume:.028},
  step: {notes:[[440,0,.09]], cooldown:.045, volume:.075},
  checkpoint: {notes:[[587,0,.14],[784,.075,.20]]},
  invalid: {notes:[[196,0,.13]], cooldown:.25, waveform:"triangle", volume:.065},
  undo: {notes:[[392,0,.08],[294,.05,.10]]},
  restart: {notes:[[330,0,.10],[262,.07,.15]]},
  hint: {notes:[[698,0,.11],[880,.06,.16]]},
  complete: {notes:[[523,0,.20],[659,.10,.20],[784,.20,.26],[1047,.32,.38]]}
};
let audio, soundOutput, resumingAudio, ambientTimer=null, ambientGain=null, ambientStep=0;
const lastEffectTimes = new Map();
const ambientChords = [261.63, 329.63, 392.00, 493.88, 523.25, 392.00, 329.63, 293.66];

function syncSoundButtons() {
  const hudBtn=document.querySelector("#hud-sound");
  if(hudBtn) {
    hudBtn.setAttribute("aria-checked",String(store.sound));
    const icon=hudBtn.querySelector(".sound-icon");
    const label=hudBtn.querySelector(".sound-label");
    if(icon) icon.textContent=store.sound?"🔊":"🔇";
    if(label) label.textContent=store.sound?"Sound On":"Muted";
  }
  const settingsBtn=document.querySelector("#sound");
  if(settingsBtn) {
    settingsBtn.textContent=store.sound?"On":"Off";
    settingsBtn.setAttribute("aria-checked",String(store.sound));
  }
}

function onMenu() {return screen==="home" || screen==="levels";}

function stopMenuAmbient() {
  if(ambientTimer) {clearInterval(ambientTimer); ambientTimer=null;}
  if(ambientGain && audio && audio.state!=="closed") {
    try {ambientGain.gain.setTargetAtTime(0.0001, audio.currentTime, 0.08);} catch {}
  }
}

function tickAmbientNote() {
  if(!store.sound || !onMenu() || document.hidden || !audio || audio.state!=="running" || !ambientGain) return;
  const now=audio.currentTime;
  const freq=ambientChords[ambientStep % ambientChords.length];
  ambientStep++;
  const osc=audio.createOscillator();
  const env=audio.createGain();
  osc.type="sine";
  osc.frequency.setValueAtTime(freq, now);
  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(0.032, now+0.06);
  env.gain.exponentialRampToValueAtTime(0.0001, now+0.78);
  osc.connect(env);
  env.connect(ambientGain);
  osc.start(now);
  osc.stop(now+0.82);
}

function startMenuAmbient() {
  if(!store.sound || !onMenu() || document.hidden || !audio || audio.state!=="running") return;
  if(!ambientGain) {
    ambientGain=audio.createGain();
    ambientGain.gain.value=0.0001;
    const filter=audio.createBiquadFilter();
    filter.type="lowpass";
    filter.frequency.value=1200;
    ambientGain.connect(filter);
    filter.connect(soundOutput);
  }
  ambientGain.gain.setTargetAtTime(0.75, audio.currentTime, 0.25);
  if(!ambientTimer) {
    tickAmbientNote();
    ambientTimer=setInterval(tickAmbientNote, 820);
  }
}

function prepareAudio() {
  if(!store.sound) return;
  const AudioEngine=window.AudioContext || window.webkitAudioContext;
  if(!AudioEngine) return;
  if(!audio) {
    try {
      audio=new AudioEngine();
    } catch {
      return;
    }
    soundOutput=audio.createGain();
    soundOutput.gain.value=.65;
    soundOutput.connect(audio.destination);
  }
  if(audio.state!=="running" && audio.state!=="closed" && !resumingAudio) {
    resumingAudio=audio.resume().then(()=>{
      if(store.sound && onMenu()) startMenuAmbient();
    }).catch(()=>{}).finally(()=>{resumingAudio=null;});
  } else if(audio.state==="running" && screen==="home") {
    startMenuAmbient();
  }
}
function playEffect(name) {
  if(!store.sound || !audio || audio.state==="closed") return;
  if(name==="hover" && audio.state!=="running") return;
  const {notes,cooldown=0,waveform="sine",volume=.095}=effects[name];
  const now=audio.currentTime;
  const previous=lastEffectTimes.get(name);
  if(previous!==undefined && now-previous<cooldown) return;
  lastEffectTimes.set(name,now);
  for(const [frequency,offset,duration] of notes) {
    const from=now+offset, end=from+duration;
    const tone=audio.createOscillator(), envelope=audio.createGain();
    tone.type=waveform;
    tone.frequency.setValueAtTime(frequency,from);
    envelope.gain.setValueAtTime(.0001,from);
    envelope.gain.exponentialRampToValueAtTime(volume,from+.012);
    envelope.gain.exponentialRampToValueAtTime(.0001,end);
    tone.connect(envelope);
    envelope.connect(soundOutput);
    tone.start(from);
    tone.stop(end+.012);
  }
}
