"use strict";

function finishMarker() {
  return `<span class="finish-art" aria-hidden="true">
    <span class="finish-gate"></span>
    <span class="finish-sparks"></span>
    <span class="finish-pole"><span class="finish-flag"></span></span>
  </span>`;
}
function gateArt(open=false) {
  return `<span aria-hidden="true" class="wood-gate${open?" open":""}"><i></i><i></i><b></b></span>`;
}

function drawbridgeArt(board,i) {
  const vertical=neighbors(i,board.n).some(j=>Math.abs(j-i)===board.n && board.tiles[j]!=="#");
  const rail='<svg class="chain" viewBox="0 0 100 15" preserveAspectRatio="none">'+
    '<path d="M8 3 Q50 21 92 3" fill="none" stroke="#975213" stroke-width="4"/>'+
    '<path d="M8 2 Q50 20 92 2" fill="none" stroke="#ffe088" stroke-width="2.5" stroke-dasharray="5 2"/></svg>';
  return `<span class="drawbridge${vertical?" vertical":""}" aria-hidden="true">
    <span class="water"></span>
    <span class="deck"><i></i><i></i></span>
    <span class="rail">${rail}</span><span class="rail">${rail}</span>
  </span>`;
}

function boardMarkup(board) {
  const kinds={P:"portal",O:"portal amber",L:"checkpoint sealed",T:"bridge",K:"key-tile",G:"gate-tile",S:"start",D:"target",C:"checkpoint","#":"block"};
  const {name,items:[prize,wall,goal],terrain}=currentKit();
  const names={P:"Purple diamond portal",O:"Orange star portal",L:prize+" checkpoint",T:"Wooden drawbridge",K:"Golden key",G:"Gate",S:name,D:goal+" finish",C:prize+" checkpoint","#":wall+" (blocked)",".":terrain};

  const cells=[...board.tiles].map((tile,i)=>{
    const position=' data-i="'+i+'"';
    const focus=tile==="#"?'aria-disabled="true"':'tabindex="'+(i===board.start?0:-1)+'"';
    const role=' role="gridcell" '+focus+' aria-label="'+names[tile]+', row '+(Math.floor(i/board.n)+1)+', column '+(i%board.n+1)+'"';
    const turtle=tile==="S"?'<img class="avatar" src="./assets/turtle.svg" alt="" draggable="false">':"";
    return '<div class="cell '+(kinds[tile]||"")+'"'+position+role+'><span class="mark" aria-hidden="true"></span>'+(board.links.has(i)?portalArt(tile):tile==="D"?finishMarker():tile==="G"?gateArt():tile==="L"?'<span class="wood-gate seal" aria-hidden="true"><b></b></span>':tile==="T"?drawbridgeArt(board,i):"")+turtle+'</div>';
  });
  const rows=Array.from({length:board.n},(_,i)=>'<div role="row" style="display:contents">'+cells.slice(i*board.n,(i+1)*board.n).join("")+'</div>');
  return '<div class="board" style="--n:'+board.n+'" role="grid" aria-label="Puzzle grid" aria-describedby="grid-help">'+rows.join("")+'</div>';
}
function paint(boardNode,board,steps,nextHint=-1) {
  const cells=[...boardNode.querySelectorAll(".cell")];
  const turtle=boardNode.querySelector(".avatar"),current=cells[steps.at(-1)];
  if(!portalFlight&&turtle&&current&&turtle.parentElement!==current) current.append(turtle);
  const visited=new Set(steps);
  const ready=board.checkpoints.every(i=>visited.has(i));
  cells[board.end].classList.toggle("finish-ready",ready);
  cells[board.end].setAttribute("aria-disabled",String(!ready));
  cells.forEach((el,i)=>{
    const tile=board.tiles[i];
    if(tile==="L" || tile==="T") {
      const blocked=keyBlocks(tile,visited.has(board.keyCell));
      const label=tile==="T"?"wooden drawbridge":currentKit().items[0]+" checkpoint";
      el.setAttribute("aria-disabled",String(blocked));
      const state=tile==="T"?(blocked?"Raised ":"Walkable "):(blocked?"Locked ":"Open ");
      el.setAttribute("aria-label",state+label+", row "+(Math.floor(i/board.n)+1)+", column "+(i%board.n+1));
    }
    if(tile==="G") {
      const open=visited.has(board.keyCell);
      el.querySelector(".wood-gate").classList.toggle("open",open);
      el.setAttribute("aria-disabled",String(!open));
      el.setAttribute("aria-label",(open?"Open":"Locked")+" gate, row "+(Math.floor(i/board.n)+1)+", column "+(i%board.n+1));
    }
    el.classList.toggle("path",visited.has(i));
    el.classList.toggle("hinted",i===nextHint);
    if(board.tiles[i]!=="#") {
      el.setAttribute("aria-selected",visited.has(i));
      el.tabIndex=i===steps.at(-1)?0:-1;
    }
  });
  boardNode.querySelectorAll(".segment").forEach(el=>el.remove());
  const gap=parseFloat(getComputedStyle(boardNode).gap);
  const side=(boardNode.clientWidth-gap*(board.n+1))/board.n;
  const center=i=>[gap+side/2+(i%board.n)*(gap+side),gap+side/2+Math.floor(i/board.n)*(gap+side)];
  steps.slice(1).forEach((cell,index)=>{
    if(isJump(board,steps[index],cell)) return;
    const [x,y]=center(cell), [prevX,prevY]=center(steps[index]);
    const segment=document.createElement("span");
    const thickness=Math.max(6,side*.18);
    segment.className="segment";
    segment.setAttribute("aria-hidden","true");
    Object.assign(segment.style,{left:(x+prevX)/2+"px",top:(y+prevY)/2+"px",
      width:Math.abs(x-prevX)+thickness+"px",height:Math.abs(y-prevY)+thickness+"px"});
    boardNode.append(segment);
  });
}

let noticeTimer, pendingNotice;
function animateNotice(el,leaving) {
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return el.animate([
    {opacity:0,transform:"translateY("+(leaving?"-6px":"6px")+")"},
    {opacity:1,transform:"translateY(0)"}
  ],{duration:reduced?0:180,direction:leaving?"reverse":"normal",easing:"ease-out"});
}
function hideNotice(el) {
  el.classList.add("leaving");
  animateNotice(el,true).onfinish=()=>{
    if(!el.isConnected) return;
    el.hidden=true;
    el.classList.remove("leaving");
    if(pendingNotice) showNotice(el);
  };
}
function showNotice(el) {
  el.textContent=pendingNotice.text;
  el.classList.toggle("error",pendingNotice.error);
  pendingNotice=null;
  el.hidden=false;
  animateNotice(el,false);
  noticeTimer=setTimeout(()=>hideNotice(el),4000);
}
function updateStatus(text,error=false,announceOnly=false) {
  document.querySelector("#grid-help").textContent=text;
  if(announceOnly) return;
  const el=document.querySelector(".game-notice");
  clearTimeout(noticeTimer);
  // While the old message exits, keep only the latest replacement.
  pendingNotice={text,error};
  if(el.hidden) showNotice(el);
  else if(!el.classList.contains("leaving")) hideNotice(el);
}
const keyGuides={
  crossing:["Key & Lock","Find the key. Leave a path back to the gate.","Gate open. Collect the remaining checkpoints."],
  shortcut:["Shortcut","The gate is optional. Use the key for a shorter route.","Shortcut open. Aim for three stars."],
  seal:["Sealed checkpoints","One key unlocks every padlocked item.","Seals lifted. Collect every checkpoint."],
  trap:["Key or Trap","The key opens the gate and raises the drawbridge.","Gate open, bridge raised. Undo past the key to lower it."]
};

function refresh() {
  const board=main.querySelector(".board");
  let delay=0;
  for(const i of puzzle.checkpoints) {
    const collected=route.includes(i);
    if(board.querySelector('[data-i="'+i+'"]').classList.contains("path")!==collected) {
      flyCheckpoint(i,collected,delay);
      delay+=65;
    }
  }
  paint(board,puzzle,route,hint);
  board.querySelector('[aria-invalid="true"]')?.removeAttribute("aria-invalid");
  document.querySelector("#moves").textContent=moveCount(puzzle,route);
  renderTimer();
  document.querySelector("#undo").disabled=route.length===1;
  document.querySelector("#undo-all").disabled=route.length===1;
  document.querySelector("#restart").disabled=route.length===1;
  const left=puzzle.checkpoints.filter(i=>!route.includes(i)).length;
  renderCollected();
  for(const symbol of ["P","O"]) {
    const indicator=main.querySelector("#pair-"+symbol);
    if(indicator) indicator.textContent=route.includes(puzzle.tiles.indexOf(symbol))?"Used":"Available";
  }
  if(puzzle.keyCell>=0) {
    const open=route.includes(puzzle.keyCell);
    document.querySelector("#key-count").textContent=open?"1":"0";
    const mode=levels[levelIndex][2];
    const guide=document.querySelector(".key-guide");
    guide.classList.toggle("unlocked",open);
    guide.dataset.mode=mode;
    const [heading,before,after]=keyGuides[mode];
    if(!puzzle.links.size) guide.querySelector("h2").textContent=heading;
    document.querySelector("#gate-status").textContent=open?after:before;
  }
  const instruction=route.length===1?"Drag from Start or tap an adjacent tile.":"Keep drawing from the end of the route.";
  updateStatus(left?instruction+" "+left+(store.character==="penguin"?" fish left.":left===1?" checkpoint left.":" checkpoints left."):instruction,false,true);
}
