"use strict";

function portalArt(symbol) {
  const ornament=symbol==="P"?"M50 0 61 12 50 24 39 12Z":"M50 0 54 8 64 9 57 16 59 25 50 20 41 25 43 16 36 9 46 8Z";
  return `<span class="rift" aria-hidden="true">
    <svg viewBox="0 0 100 100">
      <g class="vortex" fill="none" stroke="currentColor" stroke-linecap="round">
        <path stroke-width="5" d="M19 51C18 14 81 10 81 50S24 84 30 48C34 25 72 32 63 54Q57 66 48 56"/>
        <path stroke-width="2" d="M18 63Q37 99 72 76M42 29Q69 18 78 48M37 46Q32 67 58 67"/>
      </g>
      <g class="motes" fill="#fff5ac">
        <circle cx="12" cy="25" r="3"/><circle cx="90" cy="74" r="3"/><circle cx="23" cy="87" r="2"/>
        <path d="M79 6l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
      </g>
      <path d="${ornament}" stroke="#82410b" stroke-width="2" fill="#ffda55"/>
      <path d="${ornament}" transform="translate(20 5) scale(.6)" fill="#fffbd2"/>
    </svg>
  </span>`;
}

let portalFlight=null;
function cancelPortal() {
  if(!portalFlight) return;
  portalFlight.animation.cancel();
  portalFlight.tile.classList.remove("casting");
  portalFlight=null;
}

// Route state has already committed. Only the sprite travels, so cancelling
// never leaves a half-consumed pair or schedules a delayed gameplay move.
function animatePortal(entry,exit,reverse=false) {
  drag=null;
  const board=main.querySelector(".board");
  const avatar=board.querySelector(".avatar");
  const current=board.querySelector('.cell[tabindex="0"]');
  current.focus({preventScroll:true});
  playEffect(reverse?"rewind":"descend");
  if(reducedMotion?.matches) return;
  function phase(tile,frames,duration,next) {
    tile.append(avatar);
    tile.classList.add("casting");
    const animation=avatar.animate(frames,{duration,easing:"ease-in-out"});
    portalFlight={animation,tile,reverse};
    animation.onfinish=()=>{
      if(portalFlight?.animation!==animation) return;
      tile.classList.remove("casting");
      portalFlight=null;
      next?.();
    };
  }
  const cell=i=>board.querySelector('[data-i="'+i+'"]');
  const small={scale:"0",rotate:"-155deg",opacity:0};
  const normal={scale:"1",rotate:"0deg",opacity:1};
  phase(cell(entry),[normal,small],275,()=>{
    if(!reverse) playEffect("emerge");
    phase(cell(exit),[small,{...normal,scale:"1.12",offset:.8},normal],325,()=>{
      if(reverse) {
        const from=avatar.getBoundingClientRect();
        current.append(avatar);
        const to=avatar.getBoundingClientRect();
        phase(current,[{translate:`${from.x-to.x}px ${from.y-to.y}px`},{translate:"0 0"}],115);
      }
    });
  });
}
