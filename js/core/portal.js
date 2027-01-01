"use strict";

// A route lists visited cells in order. Only the internal edge of a pair is free.
function portalLinks(tiles) {
  const links=new Map();
  for(const symbol of ["P","O"]) {
    const cells=[...tiles].flatMap((tile,i)=>tile===symbol?[i]:[]);
    if(!cells.length) continue;
    if(cells.length!==2) throw new Error("Expected two endpoints for "+symbol);
    const [a,b]=cells;
    links.set(a,b);
    links.set(b,a);
  }
  return links;
}

// Callers check the adjacent input tile first. Resolve exactly one hop, even
// when the two endpoints are neighbors. Undo needs no separate inventory.
function stepCells(board,entry) {
  const exit=board.links.get(entry);
  return exit===undefined?[entry]:[entry,exit];
}
function isJump(board,from,to) {
  return board.links.get(from)===to;
}
function moveCount(board,steps) {
  return steps.length-1-steps.filter((cell,i)=>i && isJump(board,steps[i-1],cell)).length;
}
function lastStepSize(board,steps) {
  return steps.length>2 && isJump(board,steps.at(-2),steps.at(-1))?2:1;
}
