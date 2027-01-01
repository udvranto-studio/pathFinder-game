"use strict";

document.addEventListener("click",event=>{
  const btn=event.target.closest("button");
  if(!btn) return;
  prepareAudio();
  if(btn.matches(".kit[data-kit]")) {
    if(!canSelect(btn.dataset.kit)) return;
    store.character=btn.dataset.kit;
    const saved=save();
    playEffect("select");
    for(const card of main.querySelectorAll(".kit:not(:disabled)")) {
      const active=card===btn;
      card.setAttribute("aria-pressed",String(active));
      card.querySelector(".choice").textContent=active?"✓ Selected":"Select";
    }
    main.querySelector('[role="status"]').textContent=kits[store.character].name+" selected."+(saved?"":" This choice only applies to this session.");
    return;
  }
  const go=btn.dataset.go;
  if(go==="daily") {playEffect("play"); const day=dateKey(); start(dailyLevel(day),day); return;}
  if(go) {playEffect(btn.id==="enter-game"?"play":"select"); show(go); return;}
  if(btn.dataset.mapChapter!==undefined) {
    playEffect("select");
    const heading=document.getElementById("coast-chapter-"+btn.dataset.mapChapter);
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:"start"});
    return;
  }
  if(btn.dataset.level!==undefined) {
    const i=Number(btn.dataset.level);
    if(unlocked(i)) {
      if(btn.id==="hero-play") spawnSparks(btn,12);
      playEffect("play");
      start(i);
    }
    return;
  }
  if(btn.id==="sound" || btn.id==="hud-sound") {
    store.sound=!store.sound;
    syncSoundButtons();
    const settingsStatus=document.querySelector("#settings-status");
    if(!save() && settingsStatus) settingsStatus.textContent="This preference applies for the current session.";
    if(store.sound) {
      prepareAudio();
      if(soundOutput && audio) soundOutput.gain.setValueAtTime(.65,audio.currentTime);
      playEffect("start");
      if(onMenu()) startMenuAmbient();
    } else {
      stopMenuAmbient();
      if(soundOutput && audio) soundOutput.gain.setValueAtTime(0,audio.currentTime);
    }
  }
  if(btn.id==="contrast") {
    store.contrast=!store.contrast;
    document.documentElement.classList.toggle("contrast",store.contrast);
    btn.textContent=store.contrast?"On":"Off";
    btn.setAttribute("aria-checked",store.contrast);
    if(!save()) document.querySelector("#settings-status").textContent="This preference applies for the current session.";
  }
  if(btn.id==="replay"||btn.id==="retry") start(levelIndex,dailyDate);
  if(btn.id==="undo" && route.length>1) {
    undoStep();
    if(btn.disabled) document.querySelector('.cell[tabindex="0"]').focus();
  }
  if(btn.id==="undo-all" || btn.id==="restart") resetRoute();
  if(btn.id==="hint" && !portalFlight) {
    const path=solution(puzzle,route);
    hint=path?.[1]??-1; refresh();
    playEffect(path?"hint":"invalid");
    updateStatus(path?"Try the outlined tile in row "+(Math.floor(hint/puzzle.n)+1)+", column "+(hint%puzzle.n+1)+".":"This route is stuck. Undo a move or restart.",!path);
  }
});
main.addEventListener("pointerdown",event=>{
  const cell=event.target.closest("[data-i]");
  if(portalFlight && cell) {event.preventDefault(); return;}
  if(screen!=="game" || !cell || event.button!==0 || drag) return;
  prepareAudio();
  const board=cell.closest(".board");
  const i=Number(cell.dataset.i);
  if(lockedGate(i)) {
    event.preventDefault();
    reject("Collect the golden key to open this gate.",i);
    return;
  }
  if(puzzle.tiles[i]==="#") {
    event.preventDefault();
    // Mouse feedback comes from an active route drag, never a hover or click.
    if(event.pointerType==="mouse") return;
    reject("That tile is blocked. Try another direction.",i);
    return;
  }
  const last=route.at(-1);
  if(i!==last && !neighbors(last,puzzle.n).includes(i)) {
    reject("Start from the end of the route or tap an adjacent tile.",i);
    return;
  }
  if(lockedFinish(i) || puzzle.links.has(i)) event.preventDefault();
  if(i!==last) move(i);
  if(screen!=="game" || route.at(-1)!==i) return;
  board.setPointerCapture(event.pointerId);
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,lastCell:i};
});
main.addEventListener("pointermove",event=>{
  if(!drag || drag.id!==event.pointerId) return;
  const {x,y}=drag;
  const dx=event.clientX-x,dy=event.clientY-y;
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/5));
  for(let t=1;t<=count && drag;t++) {
    const hit=document.elementFromPoint(x+dx*t/count,y+dy*t/count)?.closest("[data-i]");
    if(!hit) continue;
    const i=Number(hit.dataset.i);
    if(i!==drag.lastCell) {drag.lastCell=i; move(i);}
  }
  if(drag) Object.assign(drag,{x:event.clientX,y:event.clientY});
});
for(const type of ["pointerup","pointercancel","lostpointercapture"]) {
  main.addEventListener(type,event=>{if(drag?.id===event.pointerId) drag=null;});
}
// A pressed direction that starts retracing must not draw a new path at a bend.
let reversingKey=null;
const heldAfterJump=new Set();
document.addEventListener("keydown",event=>{
  if(screen!=="game" || drag || event.defaultPrevented || event.isComposing ||
     event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target=event.target;
  if(target!==document.body && !main.contains(target)) return;
  if(target.isContentEditable || target.closest("input, textarea, select, dialog")) return;

  const key=event.key.toLowerCase(), n=puzzle.n, last=route.at(-1);
  const delta={arrowup:-n,w:-n,arrowdown:n,s:n,arrowleft:-1,a:-1,arrowright:1,d:1}[key];
  if(key!=="backspace" && typeof delta!=="number") return;
  event.preventDefault();
  prepareAudio();
  if(event.repeat && (portalFlight || heldAfterJump.has(key))) {
    heldAfterJump.add(key);
    return;
  }
  if(!event.repeat) {
    heldAfterJump.delete(key);
    reversingKey=null;
  }
  if(portalFlight && key!=="backspace") {
    heldAfterJump.add(key);
    return;
  }
  const previousLength=route.length;
  if(key==="backspace") {
    undoStep();
  } else {
    const next=last+delta;
    if(event.repeat && (puzzle.tiles[next]==="#" || lockedGate(next) || lockedFinish(next))) return;
    if(lastStepSize(puzzle,route)===1 && next===route.at(-2)) {
      reversingKey=key;
      undoStep();
    } else if(event.repeat && reversingKey===key) {
      return;
    } else if(neighbors(last,n).includes(next)) {
      move(next);
    } else {
      reject("That direction is outside the grid.",last);
    }
  }
  if(portalFlight || Math.abs(route.length-previousLength)===2) heldAfterJump.add(key);
  if(screen==="game") main.querySelector('.cell[tabindex="0"]').focus();
});
let lastHoveredBtn=null;
document.addEventListener("mouseover",event=>{
  const btn=event.target.closest(".play-cta, .daily-cta, .coast-jump, .hud-card, .nav button, .sound-pill");
  if(!btn) {lastHoveredBtn=null; return;}
  if(btn===lastHoveredBtn) return;
  lastHoveredBtn=btn;
  if(btn.id==="hero-play") spawnSparks(btn,7);
  playEffect("hover");
});
