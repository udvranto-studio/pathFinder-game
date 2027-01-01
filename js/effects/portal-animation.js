"use strict";

function portalArt(symbol) {
  const ornament=symbol==="P"
    ? `<path d="M50 -3 54 5 61 9 54 13 50 21 46 13 39 9 46 5Z"/>
       <path fill="#fffbe2" d="M50 -2 53 6 59 9 50 10 41 9 47 6Z"/>
       <path fill="#ea8108" d="M50 10 59 9 54 12 50 19Z"/>`
    : `<path d="M50 -3 54 5 63 6 56 12 58 21 50 16 42 21 44 12 37 6 46 5Z"/>
       <path fill="#fffbe2" d="M50 0 53 7 60 7 50 10 40 7 47 7Z"/>
       <path fill="#e78008" d="M50 10 60 7 55 12 57 19 50 15 43 19Z"/>`;
  // Taper the five arms into a luminous core. Keep the crest fixed as they turn.
  const arms=[0,72,144,216,288].map(angle=>`
    <g transform="rotate(${angle} 50 50)">
      <path opacity=".22" d="M50 50C58 54 51 66 40 61C19 52 31 17 63 16C39 20 26 48 42 56C50 60 56 53 50 50"/>
      <path d="M50 50C58 54 50 65 40 60C21 51 31 19 61 17C36 21 25 50 42 58C50 62 57 54 50 50"/>
      <path opacity=".7" d="M29 47Q24 19 57 14Q26 20 29 47"/>
    </g>`).join("");
  return `<span class="rift" aria-hidden="true">
    <svg viewBox="0 0 100 100">
      <g class="vortex" fill="currentColor">${arms}</g>
      <g class="motes" fill="currentColor">
        <path d="M16 43l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z
                 M74 22l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z
                 M36 76l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z
                 M73 73l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
        <path stroke="currentColor" stroke-linecap="round" stroke-width="2.3"
          d="M30 22h.1M40 27h.1M62 18h.1M84 52h.1M78 59h.1M21 62h.1M53 85h.1M63 69h.1"/>
        <path stroke="currentColor" stroke-linecap="round" stroke-width="1.2"
          d="M23 33h.1M29 37h.1M32 67h.1M22 58h.1M68 73h.1M79 41h.1M60 24h.1M47 18h.1M43 78h.1M52 72h.1M71 57h.1"/>
      </g>
      <g class="crest" fill="#ffcd30">${ornament}</g>
    </svg>
    <i class="portal-flare"></i>
  </span>`;
}

let portalFlight=null;
function cancelPortal() {
  if(!portalFlight) return;
  portalFlight.animation.cancel();
  portalFlight.tile.classList.remove("casting","emerging");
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
    tile.classList.toggle("emerging",tile.dataset.i===String(exit));
    const animation=avatar.animate(frames,{duration,easing:"ease-in-out"});
    portalFlight={animation,tile,reverse};
    animation.onfinish=()=>{
      if(portalFlight?.animation!==animation) return;
      tile.classList.remove("casting","emerging");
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
