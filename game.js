"use strict";

// Browser lifecycle and startup. The deferred scripts in index.html load first.
restoreProgress();

const unlockMenuAudio=()=>{
  prepareAudio();
  if(store.sound && onMenu() && audio?.state==="running") startMenuAmbient();
};
document.addEventListener("pointerdown",unlockMenuAudio,{once:true,passive:true});
document.addEventListener("keydown",unlockMenuAudio,{once:true});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden) stopMenuAmbient();
  else if(onMenu() && store.sound && audio?.state==="running") startMenuAmbient();
});
window.addEventListener("pagehide",()=>{cancelPortal(); pauseTimer(); stopMenuAmbient();});
window.addEventListener("pageshow",event=>{
  if(event.persisted && screen==="game") start(levelIndex,dailyDate);
  if(onMenu()&&store.sound&&audio?.state==="running") startMenuAmbient();
});
window.addEventListener("resize",()=>{
  const board=main.querySelector(".board");
  if(screen==="game") {
    clearCheckpointFlights();
    renderCollected();
    paint(board,puzzle,route,hint);
  }
});
syncSoundButtons();
show("home");
