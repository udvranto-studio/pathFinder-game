"use strict";

function boardData(rows) {
  const tiles = rows.join("");
  return {n:rows.length,tiles,links:portalLinks(tiles),keyCell:tiles.indexOf("K"),start:tiles.indexOf("S"),end:tiles.indexOf("D"),
    checkpoints:[...tiles].flatMap((tile,i)=>tile==="C" || tile==="L" ? [i] : [])};
}
// The trap bridge closes as the gate opens. Undo derives both from the route.
function keyBlocks(tile,hasKey) {
  return tile==="T" ? hasKey : (tile==="G" || tile==="L") && !hasKey;
}
function neighbors(i,n) {
  const cells = [];
  if (i>=n) cells.push(i-n);
  if (i%n>0) cells.push(i-1);
  if (i%n<n-1) cells.push(i+1);
  if (i<n*(n-1)) cells.push(i+n);
  return cells;
}
function solution(board, prefix, maxStates=Infinity) {
  const last = prefix.at(-1);
  const visited = prefix.reduce((mask,i)=>mask|(1n<<BigInt(i)),0n);
  const required = board.checkpoints.reduce((mask,i)=>mask|(1n<<BigInt(i)),0n);
  const keyBit = board.keyCell>=0 ? 1n<<BigInt(board.keyCell) : 0n;
  const queue = [{path:[last],visited}];
  const seen = new Set();
  for (let cursor=0; cursor<queue.length; cursor++) {
    if(queue.length>maxStates) return null;
    const state=queue[cursor], cell=state.path.at(-1);
    if (cell===board.end) {
      if ((state.visited&required)===required) return state.path;
      continue;
    }
    for (const next of neighbors(cell,board.n)) {
      const bit=1n<<BigInt(next);
      if (board.tiles[next]==="#" || (state.visited&bit)) continue;
      if (keyBit && keyBlocks(board.tiles[next],Boolean(state.visited&keyBit))) continue;
      const mask=state.visited|bit;
      const key=mask*64n+BigInt(next);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({path:[...state.path,next],visited:mask});
    }
  }
  return null;
}
