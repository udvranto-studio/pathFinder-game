"use strict";
const chapters = [
  {name:"Easy", title:"First Trails", description:"Start with short routes, then keep more checkpoints in mind.", levels:[
    ["First steps", ["S...", ".##.", "....", "...D"]],
    ["The little loop", ["S...", "##..", "....", "D.#."]],
    ["Across the field", ["S.#.", "....", ".##.", "...D"]],
    ["Around the bend", ["S.#..", "#.#..", "...#.", ".#...", "...#D"]],
    ["Pick a lane", ["S.#..", ".....", "##.##", ".....", "..#.D"]],
    ["Hedge maze", ["S....", ".###.", ".#...", ".#.##", "....D"]],
    ["Narrow passage", ["..#S.", ".#...", "...#.", "##...", "D..#."]],
    ["Fence line", ["S#...", ".#.#.", "...#.", ".###.", "....D"]],
    ["The shortcut", ["S..#.", ".....", "#.#..", "..#D.", "....."]],
    ["Winding trail", ["S.#..", "...#.", "#....", ".###.", "D...."]]
  ]},
  {name:"Medium", title:"Marked Routes", description:"More checkpoints and longer routes reward careful planning.", levels:[
    ["Make a stop", ["S....", ".###.", "...C.", ".#.#.", "...#D"]],
    ["A little detour", ["S....", "..#..", "..#..", ".C#..", "...#D"]],
    ["The lookout", ["S....", ".#.#.", "...#.", ".#.C.", "...#D"]],
    ["River crossing", ["..S..", ".#.#.", "...C.", "##.#.", "D...."]],
    ["Two stops", ["S..#.", ".C...", ".#.#C", "...#.", "..#.D"]],
    ["Through the gate", ["S.#..", "...C.", "##...", "C....", "....D"]],
    ["Scenic route", ["S.#..", "..#C.", ".#...", "...#.", "C...D"]],
    ["Double back", ["S.....", ".###..", ".C.#..", "##.#C.", "......", "..###D"]],
    ["Across the ridge", ["S..#..", ".C...#", "###...", "...#..", ".##.C.", ".....D"]],
    ["A diamond in the rough", ["S.....", "...#C#", ".#....", ".C###.", "...#..", "##...D"]]
  ]},
  {name:"Hard", title:"Deep Terrain", description:"Dense routes, many checkpoints, and dead ends demand focus.", levels:[
    ["Crossroads", ["S..#..", ".#...C", ".#.#..", "C...#.", ".###..", ".....D"]],
    ["The long way", ["S.....", ".###.C", ".C.#..", "##.#..", "...#C.", ".#...D"]],
    ["Switchbacks", ["S.#..C", "....#.", "#.....", "C.###.", ".#....", "...#.D"]],
    ["Canyon walls", ["S.....", "..##C.", "....#.", ".##.#C", "C...#.", "###..D"]],
    ["Out and back", ["S.....", "###.#C", "C...#.", ".##...", "....C.", ".#...D"]],
    ["Fault lines", ["S..#C.", ".#....", ".###..", "C...#.", ".##...", "..C..D"]],
    ["Triple turn", ["S....C", ".####.", "C...#.", ".#....", ".#C...", "...#.D"]],
    ["Long shadows", ["S.#..C", "...#..", "#.C#..", "...#..", ".##..C", ".....D"]],
    ["Deep passage", ["S....C", "..##..", ".C#.#.", "....#.", ".#.#C.", "C....D"]],
    ["The summit", ["S..#.C", ".#....", ".#.#..", "C...#C", ".##...", "C....D"]]
  ]}
];
const levels = chapters.flatMap(chapter=>chapter.levels);
const demo = ["S....", ".##..", "...#.", ".#...", "....D"];
const demoRoute = [0,5,10,11,12,17,18,19,24];
const chapterSize = 10;
const storageKey = "pathfinder-web-v1";
const main = document.querySelector("#main");
let store = {stars:{},daily:{},sound:true,drafts:{},contrast:false,bestTimes:{},draftRemaining:{}};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) store = {...store,...saved};
} catch {}
store.bestTimes ??= {};
store.draftRemaining ??= {};
if(store.challengeVersion!==3) {
  store.drafts={};
  store.draftRemaining={};
  store.challengeVersion=3;
  try {localStorage.setItem(storageKey,JSON.stringify(store));} catch {}
}
let screen = "home", puzzle, levelIndex, dailyDate, route, hint, optimal, result, drag, selectedChapter;
let remainingMs=0,levelTimeLimitMs=60000,timerStartedAt=0,timerInterval=null;
document.documentElement.classList.toggle("contrast",store.contrast);

const effects = {
  start: {notes:[[392,0,.14],[523,.065,.17]]},
  step: {notes:[[440,0,.09]], cooldown:.045, volume:.075},
  checkpoint: {notes:[[587,0,.14],[784,.075,.20]]},
  invalid: {notes:[[196,0,.13]], cooldown:.25, waveform:"triangle", volume:.065},
  undo: {notes:[[392,0,.08],[294,.05,.10]]},
  restart: {notes:[[330,0,.10],[262,.07,.15]]},
  hint: {notes:[[698,0,.11],[880,.06,.16]]},
  complete: {notes:[[523,0,.20],[659,.10,.20],[784,.20,.26],[1047,.32,.38]]}
};
let audio, soundOutput, resumingAudio;
const lastEffectTimes = new Map();

function prepareAudio() {
  if(!store.sound) return;
  const AudioEngine=window.AudioContext || window.webkitAudioContext;
  if(!AudioEngine) return;
  if(!audio) {
    try {
      audio=new AudioEngine();
    } catch {
      return;
    }
    soundOutput=audio.createGain();
    soundOutput.gain.value=.65;
    soundOutput.connect(audio.destination);
  }
  if(audio.state!=="running" && audio.state!=="closed" && !resumingAudio) {
    resumingAudio=audio.resume().catch(()=>{}).finally(()=>{resumingAudio=null;});
  }
}
function playEffect(name) {
  if(!store.sound || !audio || audio.state==="closed") return;
  const {notes,cooldown=0,waveform="sine",volume=.095}=effects[name];
  const now=audio.currentTime;
  const previous=lastEffectTimes.get(name);
  if(previous!==undefined && now-previous<cooldown) return;
  lastEffectTimes.set(name,now);
  for(const [frequency,offset,duration] of notes) {
    const from=now+offset, end=from+duration;
    const tone=audio.createOscillator(), envelope=audio.createGain();
    tone.type=waveform;
    tone.frequency.setValueAtTime(frequency,from);
    envelope.gain.setValueAtTime(.0001,from);
    envelope.gain.exponentialRampToValueAtTime(volume,from+.012);
    envelope.gain.exponentialRampToValueAtTime(.0001,end);
    tone.connect(envelope);
    envelope.connect(soundOutput);
    tone.start(from);
    tone.stop(end+.012);
  }
}

function save() {
  try {localStorage.setItem(storageKey,JSON.stringify(store)); return true;}
  catch {return false;}
}
function boardData(rows) {
  const tiles = rows.join("");
  return {n:rows.length,tiles,start:tiles.indexOf("S"),end:tiles.indexOf("D"),
    checkpoints:[...tiles].flatMap((tile,i)=>tile==="C" ? [i] : [])};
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
      const mask=state.visited|bit;
      const key=mask*64n+BigInt(next);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({path:[...state.path,next],visited:mask});
    }
  }
  return null;
}
function campaignRows(rows,index) {
  const board=boardData(rows);
  const chapter=Math.floor(index/chapterSize), step=index%chapterSize;
  const target=chapter===0?1+Math.floor(step/3):chapter===1?3+Math.floor(step/4):4+Math.floor(step/3);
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
function levelTimeLimit(index) {
  const chapter=Math.floor(index/chapterSize),step=index%chapterSize;
  const base=chapter===0?60:chapter===1?120:180;
  const ramp=chapter===0?5:chapter===1?6:10;
  return (base+step*ramp)*1000;
}
function formatTime(milliseconds) {
  const total=Math.floor(Math.max(0,milliseconds)/1000);
  const minutes=Math.floor(total/60),seconds=total%60;
  return minutes>=60?Math.floor(minutes/60)+":"+String(minutes%60).padStart(2,"0")+":"+String(seconds).padStart(2,"0"):String(minutes).padStart(2,"0")+":"+String(seconds).padStart(2,"0");
}
function remainingTime() {return Math.max(0,remainingMs-(timerStartedAt?Date.now()-timerStartedAt:0));}
function renderTimer() {
  const left=remainingTime(),output=document.querySelector("#timer");
  if(output) {
    output.textContent=formatTime(left);
    output.closest(".stat-chip")?.classList.toggle("urgent",left<=15000);
  }
}
function pauseTimer(saveDraft=false) {
  if(timerInterval) {clearInterval(timerInterval);timerInterval=null;}
  if(timerStartedAt) {remainingMs=remainingTime();timerStartedAt=0;}
  if(saveDraft&&route?.length>1) {store.draftRemaining[draftKey()]=remainingMs;save();}
}
function beginTimer() {
  if(timerInterval) {clearInterval(timerInterval);timerInterval=null;}
  if(screen!=="game") return;
  if(remainingMs<=0) {expireLevel();return;}
  timerStartedAt=Date.now();
  renderTimer();
  if(screen==="game") timerInterval=setInterval(()=>{renderTimer();if(remainingTime()<=0&&screen==="game") expireLevel();},250);
}
function expireLevel() {
  if(screen!=="game") return;
  pauseTimer(false);
  remainingMs=0;
  delete store.drafts[draftKey()];
  delete store.draftRemaining[draftKey()];
  save();
  playEffect("invalid");
  show("timeout");
}
function unlocked(i) {return i===0 || !!store.stars[i-1];}
function campaignIndex() {
  const next=levels.findIndex((_,i)=>!store.stars[i]);
  return next<0?levels.length-1:next;
}
function draftKey() {return dailyDate ? "daily:"+dailyDate : "level:"+levelIndex;}
function rememberRoute() {
  const key=draftKey();
  if(route.length>1) store.drafts[key]=route;
  else delete store.drafts[key];
  save();
}
function campaignStats() {
  return {total:Object.keys(store.stars).length,stars:Object.values(store.stars).reduce((sum,n)=>sum+n,0)};
}
function streak() {
  const date=new Date();
  if(!store.daily[dateKey(date)]) date.setDate(date.getDate()-1);
  let count=0;
  while(store.daily[dateKey(date)]) {
    count++;
    date.setDate(date.getDate()-1);
  }
  return count;
}
function starText(count) {return "★".repeat(count)+"☆".repeat(3-count);}
function dateKey(now=new Date()) {
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
}
function boardMarkup(board, decoration=false) {
  const kinds={S:"start",D:"target",C:"checkpoint","#":"block"};
  const names={S:"Sea turtle",D:"Open sea",C:"Required checkpoint","#":"Blocked",".":"Sandy ground"};
  const marks={S:"",D:"🌊",C:"◆","#":"×"};
  const cells=[...board.tiles].map((tile,i)=>{
    const position=decoration?"":' data-i="'+i+'"';
    const role=decoration?"":' role="gridcell" tabindex="'+(i===board.start?0:-1)+'" aria-label="'+names[tile]+', row '+(Math.floor(i/board.n)+1)+', column '+(i%board.n+1)+'"';
    const turtle=tile==="S"?'<span class="avatar" aria-hidden="true">🐢</span>':"";
    return '<div class="cell '+(kinds[tile]||"")+'"'+position+role+'><span class="mark" aria-hidden="true">'+(marks[tile]||"")+'</span>'+turtle+'</div>';
  });
  const rows=Array.from({length:board.n},(_,i)=>'<div role="row" style="display:contents">'+cells.slice(i*board.n,(i+1)*board.n).join("")+'</div>');
  return '<div class="board" style="--n:'+board.n+'" '+(decoration?'aria-hidden="true"':'role="grid" aria-label="Puzzle grid" aria-describedby="grid-help"')+'>'+rows.join("")+'</div>';
}
function paint(boardNode,board,steps,nextHint=-1) {
  const cells=[...boardNode.querySelectorAll(".cell")];
  const turtle=boardNode.querySelector(".avatar"),current=cells[steps.at(-1)];
  if(turtle&&current&&turtle.parentElement!==current) current.append(turtle);
  const visited=new Set(steps);
  cells.forEach((el,i)=>{
    el.classList.toggle("path",visited.has(i));
    el.classList.toggle("hinted",i===nextHint);
    if(el.hasAttribute("data-i")) {
      el.setAttribute("aria-selected",visited.has(i));
      el.tabIndex=i===steps.at(-1)?0:-1;
    }
  });
  boardNode.querySelectorAll(".segment").forEach(el=>el.remove());
  const gap=parseFloat(getComputedStyle(boardNode).gap);
  const side=(boardNode.clientWidth-gap*(board.n+1))/board.n;
  const center=i=>[gap+side/2+(i%board.n)*(gap+side),gap+side/2+Math.floor(i/board.n)*(gap+side)];
  steps.slice(1).forEach((cell,index)=>{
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
function show(next, focusHeading=true) {
  if(screen==="game"&&next!=="game") pauseTimer(next!=="complete"&&next!=="timeout");
  screen=next; drag=null;
  document.querySelectorAll(".nav button").forEach(btn=>{
    if (btn.dataset.go===next || (btn.dataset.go==="levels" && ["game","complete","timeout"].includes(next) && !dailyDate)) btn.setAttribute("aria-current","page");
    else btn.removeAttribute("aria-current");
  });
  if(next==="home") {
    const progress=campaignStats();
    const nextIndex=campaignIndex();
    main.innerHTML=`<section class="hero">
      <div><p class="eyebrow">Offline logic puzzle</p><h1>PathFinder</h1>
      <p class="tag">Connect. Think. Complete.</p>
      <p class="copy">Find a route from start to finish. Go around obstacles and make every required stop along the way.</p>
      <div class="actions"><button class="action" data-level="${nextIndex}">${progress.total===levels.length?"Replay finale":progress.total||store.drafts["level:0"]?"Continue":"Play"}</button><button class="secondary" data-go="guide">How to play</button></div></div>
      <figure class="cover" aria-label="A solved PathFinder puzzle">${boardMarkup(boardData(demo),true)}</figure>
    </section><div class="cards">
      <button class="card" data-go="daily"><span class="card-icon warm" aria-hidden="true">◷</span><span><strong>Daily puzzle</strong><small>${store.daily[dateKey()]?"Solved today · "+streak()+"-day streak":streak()?streak()+"-day streak":"A new route every day"}</small></span></button>
      <button class="card" data-go="levels"><span class="card-icon" aria-hidden="true">★</span><span><strong>Your progress</strong><small>${progress.total} / ${levels.length} levels · ${progress.stars} / ${levels.length*3} stars</small></span></button>
    </div>`;
    paint(main.querySelector(".board"),boardData(demo),demoRoute);
  }
  if(next==="levels") {
    const {total,stars}=campaignStats();
    selectedChapter ??= Math.floor(campaignIndex()/chapterSize);
    const chapter=chapters[selectedChapter];
    main.innerHTML=`<section class="inner"><h1 class="page-title">Choose a level</h1>
      <p class="copy">${total} of ${levels.length} levels complete · ${stars} of ${levels.length*3} stars earned</p>
      <progress max="${levels.length}" value="${total}" aria-label="Campaign progress"></progress>
      <nav class="chapter-nav" aria-label="Difficulty">${chapters.map((entry,i)=>`<button class="secondary" data-chapter="${i}" aria-pressed="${i===selectedChapter}">${entry.name}</button>`).join("")}</nav>
      <section class="panel group"><h2>${chapter.title}</h2><p class="chapter-description">${chapter.description}</p>
      <p class="time-limit-note">TIME LIMIT · ${formatTime(levelTimeLimit(selectedChapter*chapterSize))}–${formatTime(levelTimeLimit(selectedChapter*chapterSize+chapter.levels.length-1))} per level</p>
      <div class="level-list">${chapter.levels.map((level,j)=>{
        const i=selectedChapter*chapterSize+j, stars=store.stars[i]||0;
        return `<button class="level ${!stars&&unlocked(i)?"current":""}" data-level="${i}" ${unlocked(i)?"":"disabled"} aria-label="Level ${i+1}, ${level[0]}, ${unlocked(i)?stars+" of 3 stars":"locked"}">${String(i+1).padStart(2,"0")}<small class="${stars?"rating":""}">${stars?starText(stars):unlocked(i)?store.drafts["level:"+i]?"Resume":"Play":"Locked"}</small></button>`;
      }).join("")}</div></section></section>`;
  }
  if(next==="guide") {
    main.innerHTML=`<section class="inner"><h1 class="page-title">How to play</h1><div class="panel"><ol class="rules">
      <li>Drag from the round Start tile to the flag. You can also tap adjacent tiles or use the arrow keys.</li>
      <li>Move up, down, left, or right. Avoid striped blockers and visit each tile at most once.</li>
      <li>Pass through every diamond checkpoint before reaching the flag.</li>
      <li>Use Undo to remove your last step, Undo all or Restart to clear the route, or Hint to see a possible next step.</li>
      <li>The countdown starts when a level opens. Finish before it runs out; your best completion time is saved for each level.</li>
    </ol><p class="copy">Earn three stars with a shortest valid route, two within two moves of it, or one for any other valid route. Checkpoints steadily increase as you progress.</p><button class="action" data-go="levels">Choose a level</button></div></section>`;
  }
  if(next==="settings") {
    main.innerHTML=`<section class="inner"><h1 class="page-title">Settings</h1><div class="panel setting"><span><strong>Sound effects</strong><br>Play sounds for moves, checkpoints, controls, and completed puzzles.</span><button class="secondary" id="sound" role="switch" aria-label="Sound effects" aria-checked="${store.sound}">${store.sound?"On":"Off"}</button></div><div class="panel setting"><span><strong>High contrast</strong><br>Make tile boundaries and the route easier to see.</span><button class="secondary" id="contrast" role="switch" aria-label="High contrast" aria-checked="${store.contrast}">${store.contrast?"On":"Off"}</button></div><button data-go="guide" class="secondary">How to play</button><p id="settings-status" class="status" role="status"></p></section>`;
  }
  if(next==="game") {
    main.innerHTML=`<section class="game"><div class="game-head"><button class="back" data-go="${dailyDate?"home":"levels"}" aria-label="${dailyDate?"Back to home":"Back to levels"}">‹</button>
      <div><p class="eyebrow">${dailyDate?"Daily puzzle · "+dailyDate:chapters[Math.floor(levelIndex/chapterSize)].name+" · Level "+(levelIndex+1)}</p><h1>${dailyDate?"Daily challenge":levels[levelIndex][0]}</h1></div><div class="counter"><div class="stat-chip timer-chip"><span>TIME LEFT</span><strong id="timer" aria-live="off">01:00</strong></div><div class="stat-chip"><span>MOVES</span><strong id="moves">0</strong></div></div></div>
      <div class="game-meta"><span>PERSONAL BEST <strong>${store.bestTimes[dailyDate||levelIndex]!==undefined?formatTime(store.bestTimes[dailyDate||levelIndex]):"—"}</strong></span><span>SHORTEST ROUTE <strong>${optimal} moves</strong></span></div>
      ${boardMarkup(puzzle)}
      <div class="legend"><span><b>🐢</b>Sea turtle</span><span><b class="destination">🌊</b>Open sea</span><span><b>▧</b>Blocked</span>${puzzle.checkpoints.length?'<span><b class="diamond">◆</b>Checkpoint</span>':""}</div>
      <p class="status" id="grid-help" role="status"></p>
      <p class="game-tip">Beat the clock while planning a clean route through every checkpoint.</p>
      <div class="controls"><button id="undo" class="secondary"><span aria-hidden="true">↶</span>Undo</button><button id="undo-all" class="secondary"><span aria-hidden="true">⟲</span>Undo all</button><button id="hint" class="secondary"><span aria-hidden="true">✦</span>Hint</button><button id="restart" class="secondary"><span aria-hidden="true">↺</span>Restart</button></div></section>`;
    refresh();
    beginTimer();
  }
  if(next==="timeout") {
    main.innerHTML=`<section class="game panel completion timeout"><p class="eyebrow">${dailyDate?dailyDate:"Level "+(levelIndex+1)}</p><h1 class="page-title">Time is up</h1>
      <p class="result-line">The countdown ran out before the route was complete. Try again with a fresh clock.</p>
      <div class="actions"><button class="action" id="retry">Retry level</button><button class="secondary" data-go="${dailyDate?"home":"levels"}">${dailyDate?"Back to home":"Level select"}</button></div></section>`;
  }
  if(next==="complete") {
    const canAdvance=!dailyDate && levelIndex+1<levels.length;
    const text=dailyDate?"Daily puzzle complete":levelIndex===levels.length-1?"All levels complete":"Level complete";
    main.innerHTML=`<section class="game panel completion"><p class="eyebrow">${dailyDate?dailyDate:"Level "+(levelIndex+1)}</p><h1 class="page-title">${text}</h1>
      <div class="rating big-stars" aria-label="${result.stars} of 3 stars">${starText(result.stars)}</div>
      <p class="result-line">${result.moves} moves · Time used ${formatTime(result.time)} · Shortest route ${optimal} moves</p>
      <p class="best-result ${result.newBest?"new-best":""}">${result.newBest?"✦ New personal best":"Personal best · "+formatTime(result.bestTime)}</p>
      ${result.saved?"":'<p role="status">Progress is available for this session. Your browser blocked local saving.</p>'}
      <div class="actions">${canAdvance?`<button class="action" data-level="${levelIndex+1}">Next level </button>`:`<button class="action" data-go="${dailyDate?"home":"levels"}">${dailyDate?"Back to home":"Level select"}</button>`}
      <button class="secondary" id="replay">Replay</button></div></section>`;
  }
  const heading=main.querySelector("h1");
  heading.tabIndex=-1;
  if(focusHeading) {
    window.scrollTo(0,0);
    heading.focus({preventScroll:true});
  }
}
function start(i,day=null) {
  levelIndex=i; dailyDate=day;
  if(!day) selectedChapter=Math.floor(i/chapterSize);
  puzzle=boardData(campaignRows(day?dailyRows(day):levels[i][1],i));
  levelTimeLimitMs=levelTimeLimit(i);
  const saved=store.drafts[draftKey()];
  route=saved?[...saved]:[puzzle.start];
  remainingMs=saved?Number(store.draftRemaining[draftKey()]??levelTimeLimitMs):levelTimeLimitMs;
  timerStartedAt=0; hint=-1;
  optimal=solution(puzzle,[puzzle.start]).length-1;
  show("game");
  playEffect("start");
}
function updateStatus(text,error=false) {
  const el=document.querySelector("#grid-help");
  el.textContent=text;
  el.classList.toggle("error",error);
}
function refresh() {
  const board=main.querySelector(".board");
  paint(board,puzzle,route,hint);
  board.querySelector('[aria-invalid="true"]')?.removeAttribute("aria-invalid");
  document.querySelector("#moves").textContent=route.length-1;
  renderTimer();
  document.querySelector("#undo").disabled=route.length===1;
  document.querySelector("#undo-all").disabled=route.length===1;
  document.querySelector("#restart").disabled=route.length===1;
  const left=puzzle.checkpoints.filter(i=>!route.includes(i)).length;
  const instruction=route.length===1?"Drag from Start or tap an adjacent tile.":"Keep drawing from the end of the route.";
  updateStatus(left?instruction+" "+left+(left===1?" checkpoint left.":" checkpoints left."):instruction);
}
function reject(text,cell) {
  const board=main.querySelector(".board");
  board.querySelector('[aria-invalid="true"]')?.removeAttribute("aria-invalid");
  board.querySelector('[data-i="'+cell+'"]')?.setAttribute("aria-invalid","true");
  updateStatus(text,true);
  playEffect("invalid");
}
function move(i) {
  const last=route.at(-1);
  if(i===last) return;
  if(!neighbors(last,puzzle.n).includes(i)) return reject("Choose an adjacent tile. Diagonal moves are blocked.",i);
  if(puzzle.tiles[i]==="#") return reject("That tile is blocked. Try another direction.",i);
  if(route.includes(i)) return reject("You already visited that tile. Use Undo to go back.",i);
  if(i===puzzle.end && puzzle.checkpoints.some(cell=>!route.includes(cell))) return reject("Visit the remaining checkpoints before the flag.",i);
  if(i===puzzle.end && puzzle.checkpoints.some(cell=>!route.includes(cell))) return reject("Visit the remaining checkpoints before the flag.",i);
  route.push(i); hint=-1;
  if(i===puzzle.end) return complete();
  if(i===puzzle.end) {
    if(remainingTime()<=0) return expireLevel();
    pauseTimer(false);
    refresh();
    screen="finishing"; drag=null;
    setTimeout(()=>{if(screen==="finishing") complete();},320);
    return;
  }
  playEffect(puzzle.tiles[i]==="C"?"checkpoint":"step");
  rememberRoute();
  refresh();
}
function complete() {
  if(remainingTime()<=0) {expireLevel();return;}
  pauseTimer(false);
  const time=Math.max(0,levelTimeLimitMs-remainingMs);
  const moves=route.length-1;
  const stars=moves===optimal?3:moves<=optimal+2?2:1;
  const records=dailyDate?store.daily:store.stars, key=dailyDate||levelIndex;
  records[key]=Math.max(records[key]||0,stars);
  delete store.drafts[draftKey()];
  delete store.draftRemaining[draftKey()];
  const previousBest=store.bestTimes[key];
  const newBest=previousBest===undefined||time<previousBest;
  if(newBest) store.bestTimes[key]=time;
  result={moves,stars,time,bestTime:store.bestTimes[key],newBest,saved:save()}; playEffect("complete"); show("complete");
}
function dailyIndex(day) {
  return Math.round((Date.parse(day+"T00:00:00Z")-Date.UTC(2026,0,1))/86400000);
}
function dailyLevel(day) {
  return ((dailyIndex(day)*7%levels.length)+levels.length)%levels.length;
}
function dailyRows(day) {
  const rows=levels[dailyLevel(day)][1];
  const cycle=Math.floor(dailyIndex(day)/levels.length);
  const transform=((cycle%8)+8)%8;
  let grid=rows.map(row=>[...row]);
  if(transform>=4) grid=grid.map(row=>row.reverse());
  for(let turn=0;turn<transform%4;turn++) grid=grid.map((row,y)=>row.map((_,x)=>grid[grid.length-1-x][y]));
  return grid.map(row=>row.join(""));
}
document.addEventListener("click",event=>{
  const btn=event.target.closest("button");
  if(!btn) return;
  prepareAudio();
  const go=btn.dataset.go;
  if(go==="daily") {const day=dateKey(); start(dailyLevel(day),day); return;}
  if(go) {show(go); return;}
  if(btn.dataset.chapter!==undefined) {
    selectedChapter=Number(btn.dataset.chapter);
    show("levels",false);
    main.querySelector('[aria-pressed="true"]').focus();
    return;
  }
  if(btn.dataset.level!==undefined) {
    const i=Number(btn.dataset.level);
    if(unlocked(i)) start(i);
    return;
  }
  if(btn.id==="sound") {
    store.sound=!store.sound;
    btn.textContent=store.sound?"On":"Off";
    btn.setAttribute("aria-checked",store.sound);
    if(!save()) document.querySelector("#settings-status").textContent="This preference applies for the current session.";
    prepareAudio();
    if(soundOutput) soundOutput.gain.setValueAtTime(store.sound ? .65 : 0,audio.currentTime);
    playEffect("start");
  }
  if(btn.id==="contrast") {
    store.contrast=!store.contrast;
    document.documentElement.classList.toggle("contrast",store.contrast);
    btn.textContent=store.contrast?"On":"Off";
    btn.setAttribute("aria-checked",store.contrast);
    if(!save()) document.querySelector("#settings-status").textContent="This preference applies for the current session.";
  }
  if(btn.id==="replay") start(levelIndex,dailyDate);
  if(btn.id==="replay"||btn.id==="retry") start(levelIndex,dailyDate);
  if(btn.id==="undo" && route.length>1) {
    route.pop(); hint=-1; rememberRoute(); refresh(); playEffect("undo");
    if(btn.disabled) document.querySelector('.cell[tabindex="0"]').focus();
  }
  if(btn.id==="undo-all" && route.length>1) {
    route=[puzzle.start]; hint=-1; rememberRoute(); refresh(); playEffect("restart");
    document.querySelector('.cell[tabindex="0"]').focus();
  }
  if(btn.id==="restart") {
    route=[puzzle.start]; hint=-1; rememberRoute(); refresh(); playEffect("restart"); document.querySelector('.cell[tabindex="0"]').focus();
  }
  if(btn.id==="hint") {
    const path=solution(puzzle,route);
    hint=path?.[1]??-1; refresh();
    playEffect(path?"hint":"invalid");
    updateStatus(path?"Try the outlined tile in row "+(Math.floor(hint/puzzle.n)+1)+", column "+(hint%puzzle.n+1)+".":"This route is stuck. Undo a move or restart.",!path);
  }
});
main.addEventListener("pointerdown",event=>{
  const cell=event.target.closest("[data-i]");
  if(screen!=="game" || !cell || event.button!==0 || drag) return;
  prepareAudio();
  const board=cell.closest(".board");
  const i=Number(cell.dataset.i);
  const last=route.at(-1);
  if(i!==last && !neighbors(last,puzzle.n).includes(i)) {
    reject("Start from the end of the route or tap an adjacent tile.",i);
    return;
  }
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
main.addEventListener("keydown",event=>{
  if(screen!=="game" || !event.target.matches(".cell") || !["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key)) return;
  event.preventDefault(); prepareAudio();
  const last=route.at(-1), n=puzzle.n;
  const delta={ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}[event.key];
  if(neighbors(last,n).includes(last+delta)) move(last+delta);
  else reject("That direction is outside the grid.",last+delta);
  if(screen==="game") main.querySelector('.cell[tabindex="0"]').focus();
});
window.addEventListener("pagehide",()=>pauseTimer(true));
window.addEventListener("pageshow",()=>{if(screen==="game"&&!timerStartedAt) beginTimer();});
window.addEventListener("resize",()=>{
  const board=main.querySelector(".board");
  if(screen==="home") paint(board,boardData(demo),demoRoute);
  if(screen==="game") paint(board,puzzle,route,hint);
});
show("home");