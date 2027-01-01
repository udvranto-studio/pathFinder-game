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
  // Precompute one edge per input. Both portal bits travel together, so
  // the visited mask also identifies every consumed pair.
  const edges=[...board.tiles].map((_,cell)=>neighbors(cell,board.n)
    .filter(i=>board.tiles[i]!=="#")
    .map(entry=>{
      const cells=stepCells(board,entry);
      return {entry,cells,to:cells.at(-1),bits:cells.reduce((m,i)=>m|(1n<<BigInt(i)),0n)};
    }));
  const queue=[{cell:last,visited}];
  const seen=new Set(), stride=BigInt(board.tiles.length);
  for(let cursor=0;cursor<queue.length;cursor++) {
    if(queue.length>maxStates) return null;
    let state=queue[cursor];
    if(state.cell===board.end) {
      if((state.visited&required)!==required) continue;
      const actions=[];
      while(state.parent) {
        actions.push(state.edge.cells);
        state=state.parent;
      }
      // Keep the adjacent entrance first for hints and route playback.
      return [last,...actions.reverse().flat()];
    }
    for(const edge of edges[state.cell]) {
      if(state.visited&edge.bits) continue;
      if(keyBit && keyBlocks(board.tiles[edge.entry],Boolean(state.visited&keyBit))) continue;
      const mask=state.visited|edge.bits;
      const key=mask*stride+BigInt(edge.to);
      if(seen.has(key)) continue;
      seen.add(key);
      queue.push({cell:edge.to,visited:mask,parent:state,edge});
    }
  }
  return null;
}
