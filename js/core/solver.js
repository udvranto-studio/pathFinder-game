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
// Long drawbridge paths can fill nearly the entire grid. Keep just the
// current path and best finish instead of a breadth-first queue of masks.
// Portals retain their action-based BFS below.
function bridgeSolution(board,prefix) {
  const {tiles,n,end,keyCell,checkpoints}=board;
  const edges=[...tiles].map((_,i)=>neighbors(i,n).filter(j=>tiles[j]!=="#"));
  const used=new Uint8Array(tiles.length);
  for(const i of prefix) used[i]=1;
  const path=[prefix.at(-1)];
  let best=null;
  const seen=new Uint32Array(tiles.length), queue=new Uint8Array(tiles.length);
  let stamp=0;

  // Each remaining checkpoint needs distinct entrance and exit cells.
  // Flood through all unused tiles (even locked gates) as an optimistic
  // connectivity check. The finish can never serve as a through tile.
  function connected(cell) {
    for(const c of checkpoints) {
      if(used[c]) continue;
      let degree=0;
      for(const j of edges[c]) if(!used[j] || j===cell) degree++;
      if(degree<2) return false;
    }
    stamp++;
    seen[cell]=stamp;
    queue[0]=cell;
    let count=1;
    for(let i=0;i<count;i++) {
      for(const j of edges[queue[i]]) {
        if(used[j] || seen[j]===stamp) continue;
        seen[j]=stamp;
        if(j!==end) queue[count++]=j;
      }
    }
    return seen[end]===stamp && checkpoints.every(c=>used[c] || seen[c]===stamp);
  }

  function visit(cell,left) {
    if(cell===end) {
      if(!left && (!best || path.length<best.length)) best=path.slice();
      return;
    }
    if(best && path.length+left+1>=best.length) return;
    if(!connected(cell)) return;
    for(const j of edges[cell]) {
      if(used[j] || (j===end && left) || keyBlocks(tiles[j],used[keyCell])) continue;
      used[j]=1;
      path.push(j);
      visit(j,left-Number(tiles[j]==="C" || tiles[j]==="L"));
      path.pop();
      used[j]=0;
    }
  }
  visit(path[0],checkpoints.filter(c=>!used[c]).length);
  return best;
}

function solution(board, prefix, maxStates=Infinity) {
  if(board.n===8 && !board.links.size && (board.tiles.includes("T") || board.checkpoints.length>=9) && maxStates===Infinity) {
    return bridgeSolution(board,prefix);
  }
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
      if(keyBlocks(board.tiles[edge.entry],Boolean(state.visited&keyBit))) continue;
      const mask=state.visited|edge.bits;
      const key=mask*stride+BigInt(edge.to);
      if(seen.has(key)) continue;
      seen.add(key);
      queue.push({cell:edge.to,visited:mask,parent:state,edge});
    }
  }
  return null;
}
