"use strict";

function start(i,day=null) {
  levelIndex=i; dailyDate=day;
  puzzle=boardData(campaignRows(day?dailyRows(day):levels[i][1],i));
  levelTimeLimitMs=levelTimeLimit(i);
  route=[puzzle.start];
  remainingMs=levelTimeLimitMs;
  timerStartedAt=0; hint=-1;
  optimal=moveCount(puzzle,solution(puzzle,route));
  show("game");
  playEffect("start");
}

// The route is the inventory, so undo and restart automatically restore the lock.
function lockedGate(i) {
  return keyBlocks(puzzle.tiles[i],route.includes(puzzle.keyCell));
}

function lockedFinish(i) {
  return i===puzzle.end && puzzle.checkpoints.some(cell=>!route.includes(cell));
}

function reject(text,cell) {
  if(lockedGate(cell)) {
    if(puzzle.tiles[cell]==="L") text="Find the key to unlock this checkpoint.";
    if(puzzle.tiles[cell]==="T") text="This tile is blocked. Undo past the key to reopen it.";
  }
  const board=main.querySelector(".board");
  board.querySelector('[aria-invalid="true"]')?.removeAttribute("aria-invalid");
  const tile=board.querySelector('[data-i="'+cell+'"]');
  if(tile && (tile.classList.contains("block") || lockedGate(cell) || lockedFinish(cell))) {
    flashBlockedCell(tile);
    board.querySelector('.cell[tabindex="0"]').focus({preventScroll:true});
  } else {
    tile?.setAttribute("aria-invalid","true");
  }
  updateStatus(text,true);
  playEffect("invalid");
}
function undoStep() {
  if(route.length<=1 || portalFlight?.reverse) return;
  cancelPortal();
  const removed=route.splice(-lastStepSize(puzzle,route));
  hint=-1;
  refresh();
  if(removed.length===2) animatePortal(removed[1],removed[0],true);
  else playEffect("undo");
}

function resetRoute() {
  cancelPortal();
  drag=null;
  route=[puzzle.start];
  hint=-1;
  refresh();
  playEffect("restart");
  main.querySelector('.cell[tabindex="0"]').focus();
}

function move(i) {
  if(portalFlight || screen!=="game") return;
  const last=route.at(-1);
  if(i===last) return;
  if(!neighbors(last,puzzle.n).includes(i)) return reject("Choose an adjacent tile. Diagonal moves are blocked.",i);
  if(puzzle.tiles[i]==="#") return reject("That tile is blocked. Try another direction.",i);
  if(lockedGate(i)) return reject("Collect the golden key to open this gate.",i);
  if(route.includes(i)) return reject("You already visited that tile. Retrace your last step or use Undo.",i);
  if(lockedFinish(i)) return reject(`Collect all the ${currentKit().items[0].toLowerCase()} checkpoints before reaching the ${currentKit().items[2].toLowerCase()}.`,i);
  const cells=stepCells(puzzle,i);
  route.push(...cells); hint=-1;
  if(cells.length===2) {
    refresh();
    animatePortal(...cells);
    return;
  }
  if(i===puzzle.end) return complete();
  if(i===puzzle.end) {
    if(remainingTime()<=0) return expireLevel();
    pauseTimer();
    refresh();
    screen="finishing"; drag=null;
    setTimeout(()=>{if(screen==="finishing") complete();},320);
    return;
  }
  const collected=puzzle.checkpoints.includes(i) || i===puzzle.keyCell;
  playEffect(collected?"checkpoint":"step");
  refresh();
}

function scoreRoute(moves,shortest) {
  return moves===shortest?3:moves<=shortest+2?2:1;
}

function complete() {
  if(remainingTime()<=0) {expireLevel();return;}
  pauseTimer();
  const time=Math.max(0,levelTimeLimitMs-remainingMs);
  const moves=moveCount(puzzle,route);
  const stars=scoreRoute(moves,optimal);
  const records=dailyDate?store.daily:store.stars, key=dailyDate||levelIndex;
  const firstClear=!dailyDate && !records[key];
  records[key]=Math.max(records[key]||0,stars);
  const previousBest=store.bestTimes[key];
  const newBest=previousBest===undefined||time<previousBest;
  if(newBest) store.bestTimes[key]=time;
  const unlockedKit=firstClear && Object.values(kits).find(kit=>kit.at===campaignStats().total);
  result={unlockedKit,moves,stars,time,bestTime:store.bestTimes[key],newBest,saved:save()}; playEffect("complete"); show("complete");
}
