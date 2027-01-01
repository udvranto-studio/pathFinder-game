"use strict";

// Keep chapter order stable: saves and daily puzzles use zero-based level indices.
const originalChapters = [firstTrails, markedRoutes, deepTerrain];
const chapters = [...originalChapters, lostGates, tidalBridges, mysticPassage];
// Preserve the original daily schedule when the campaign grows.
const dailyCount = originalChapters.reduce((sum,chapter)=>sum+chapter.levels.length,0);
const levels = chapters.flatMap(chapter=>chapter.levels);
const levelInfo = chapters.flatMap((chapter,chapterIndex)=>
  chapter.levels.map((_,step)=>({chapter,chapterIndex,step}))
);

function levelTimeLimit(index) {
  const {chapter,step}=levelInfo[index];
  const {base,perLevel}=chapter.timeSeconds;
  return (base+step*perLevel)*1000;
}

function campaignRows(rows,index) {
  const board=boardData(rows);
  const {chapter,step}=levelInfo[index];
  if(board.keyCell>=0 || board.links.size) return rows; // Hand-authored special routes have fixed checkpoints.
  const {base,every}=chapter.checkpoints;
  const target=base+Math.floor(step/every);
  if(board.checkpoints.length>=target) return rows;
  const distancesFrom=source=>{
    const distances=Array(board.tiles.length).fill(Infinity),queue=[source];
    distances[source]=0;
    for(let cursor=0;cursor<queue.length;cursor++) {
      const cell=queue[cursor];
      for(const next of neighbors(cell,board.n)) {
        if(board.tiles[next]==="#"||distances[next]!==Infinity) continue;
        distances[next]=distances[cell]+1;
        queue.push(next);
      }
    }
    return distances;
  };
  let path=solution(board,[board.start]);
  if(!path) return rows;
  const fromStart=distancesFrom(board.start),fromEnd=distancesFrom(board.end);
  while(board.checkpoints.length<target) {
    const candidates=[...board.tiles].flatMap((tile,cell)=>{
      if(tile==="#"||tile==="S"||tile==="D"||tile==="C"||path.includes(cell)||!Number.isFinite(fromStart[cell]+fromEnd[cell])) return [];
      const openNeighbors=neighbors(cell,board.n).filter(next=>board.tiles[next]!=="#").length;
      return openNeighbors<2?[]:[{cell,score:fromStart[cell]+fromEnd[cell]}];
    }).sort((a,b)=>b.score-a.score);
    let choice=-1,nextPath=null;
    for(const candidate of candidates.slice(0,3)) {
      const cell=candidate.cell;
      const test={...board,tiles:board.tiles.slice(0,cell)+"C"+board.tiles.slice(cell+1),checkpoints:[...board.checkpoints,cell]};
      const candidatePath=solution(test,[board.start],2000);
      if(candidatePath&&(!nextPath||candidatePath.length>nextPath.length)) {choice=cell;nextPath=candidatePath;}
    }
    if(choice<0) {
      const fallback=path.find(cell=>cell!==board.start&&cell!==board.end&&board.tiles[cell]!=="C");
      if(fallback===undefined) break;
      choice=fallback;
    }
    board.tiles=board.tiles.slice(0,choice)+"C"+board.tiles.slice(choice+1);
    board.checkpoints.push(choice);
    path=nextPath||path;
  }
  return Array.from({length:board.n},(_,row)=>board.tiles.slice(row*board.n,(row+1)*board.n));
}

function dateKey(now=new Date()) {
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
}

function dailyIndex(day) {
  return Math.round((Date.parse(day+"T00:00:00Z")-Date.UTC(2026,0,1))/86400000);
}
function dailyLevel(day) {
  return ((dailyIndex(day)*7%dailyCount)+dailyCount)%dailyCount;
}
function dailyRows(day) {
  const rows=levels[dailyLevel(day)][1];
  const cycle=Math.floor(dailyIndex(day)/dailyCount);
  const transform=((cycle%8)+8)%8;
  let grid=rows.map(row=>[...row]);
  if(transform>=4) grid=grid.map(row=>row.reverse());
  for(let turn=0;turn<transform%4;turn++) grid=grid.map((row,y)=>row.map((_,x)=>grid[grid.length-1-x][y]));
  return grid.map(row=>row.join(""));
}
