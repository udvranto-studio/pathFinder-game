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
const chapterSize = 10;
const storageKey = "pathfinder-web-v1";
const main = document.querySelector("#main");
const mast = document.querySelector(".mast");
let store = {stars:{},daily:{},sound:true,contrast:false,bestTimes:{}};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) store = {...store,...saved};
} catch {}
const kits = {
  turtle:  {name:"Turtle",  at:0,  items:["Diamond","Hill","Portal"], terrain:"Sandy ground"},
  penguin: {name:"Penguin", at:0,  items:["Fish","Iceberg","Igloo"], terrain:"Snow"},
  camel:   {name:"Camel",   at:10, items:["Water","Cactus","Oasis"], terrain:"Desert sand"},
  rabbit:  {name:"Rabbit",  at:20, items:["Carrot","Stump","Burrow"], terrain:"Forest trail"},
  panda:   {name:"Panda",   at:30, items:["Bamboo","Boulder","Hut"], terrain:"Bamboo trail"}
};

function canSelect(id) {
  return Object.hasOwn(kits,id) && campaignStats().total>=kits[id].at;
}
if(!canSelect(store.character)) store.character="turtle";
const currentKit=()=>kits[store.character];
function characterCard(id) {
  const kit=kits[id], active=store.character===id, locked=!canSelect(id);
  const label=locked?"🔒 Locked":active?"✓ Selected":"Select";
  return `<button type="button" class="kit" data-kit="${id}" aria-pressed="${active}" ${locked?"disabled":""}>
    <span class="kit-scene" aria-hidden="true"></span>
    <span class="kit-title">${kit.name}<span class="choice">${label}</span></span>
    <span class="kit-items">${kit.items.map(item=>"<span>"+item+"</span>").join("")}</span>
    ${locked?`<span class="kit-progress">${campaignStats().total} / ${kit.at} levels complete
      <progress value="${campaignStats().total}" max="${kit.at}" aria-label="Unlock ${kit.name}"></progress></span>`:""}
  </button>`;
}

store.bestTimes ??= {};
// Keep earned progress and preferences, but discard unfinished attempts from older saves.
if("drafts" in store || "draftRemaining" in store) {
  delete store.drafts;
  delete store.draftRemaining;
  save();
}
let screen = "home", puzzle, levelIndex, dailyDate, route, hint, optimal, result, drag;
let remainingMs=0,levelTimeLimitMs=60000,timerStartedAt=0,timerInterval=null;
const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
document.documentElement.classList.toggle("contrast",store.contrast);

const effects = {
  start: {notes:[[392,0,.14],[523,.065,.17]]},
  play: {notes:[[392,0,.11],[523,.055,.13],[659,.11,.16],[784,.17,.24]], cooldown:.15, waveform:"triangle", volume:.095},
  select: {notes:[[494,0,.06],[659,.035,.09]], cooldown:.06, volume:.065},
  hover: {notes:[[660,0,.045]], cooldown:.07, volume:.028},
  step: {notes:[[440,0,.09]], cooldown:.045, volume:.075},
  checkpoint: {notes:[[587,0,.14],[784,.075,.20]]},
  invalid: {notes:[[196,0,.13]], cooldown:.25, waveform:"triangle", volume:.065},
  undo: {notes:[[392,0,.08],[294,.05,.10]]},
  restart: {notes:[[330,0,.10],[262,.07,.15]]},
  hint: {notes:[[698,0,.11],[880,.06,.16]]},
  complete: {notes:[[523,0,.20],[659,.10,.20],[784,.20,.26],[1047,.32,.38]]}
};
let audio, soundOutput, resumingAudio, ambientTimer=null, ambientGain=null, ambientStep=0;
const lastEffectTimes = new Map();
const ambientChords = [261.63, 329.63, 392.00, 493.88, 523.25, 392.00, 329.63, 293.66];

function syncSoundButtons() {
  const hudBtn=document.querySelector("#hud-sound");
  if(hudBtn) {
    hudBtn.setAttribute("aria-checked",String(store.sound));
    const icon=hudBtn.querySelector(".sound-icon");
    const label=hudBtn.querySelector(".sound-label");
    if(icon) icon.textContent=store.sound?"🔊":"🔇";
    if(label) label.textContent=store.sound?"Sound On":"Muted";
  }
  const settingsBtn=document.querySelector("#sound");
  if(settingsBtn) {
    settingsBtn.textContent=store.sound?"On":"Off";
    settingsBtn.setAttribute("aria-checked",String(store.sound));
  }
}

function onMenu() {return screen==="home" || screen==="levels";}

function stopMenuAmbient() {
  if(ambientTimer) {clearInterval(ambientTimer); ambientTimer=null;}
  if(ambientGain && audio && audio.state!=="closed") {
    try {ambientGain.gain.setTargetAtTime(0.0001, audio.currentTime, 0.08);} catch {}
  }
}

function tickAmbientNote() {
  if(!store.sound || !onMenu() || document.hidden || !audio || audio.state!=="running" || !ambientGain) return;
  const now=audio.currentTime;
  const freq=ambientChords[ambientStep % ambientChords.length];
  ambientStep++;
  const osc=audio.createOscillator();
  const env=audio.createGain();
  osc.type="sine";
  osc.frequency.setValueAtTime(freq, now);
  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(0.032, now+0.06);
  env.gain.exponentialRampToValueAtTime(0.0001, now+0.78);
  osc.connect(env);
  env.connect(ambientGain);
  osc.start(now);
  osc.stop(now+0.82);
}

function startMenuAmbient() {
  if(!store.sound || !onMenu() || document.hidden || !audio || audio.state!=="running") return;
  if(!ambientGain) {
    ambientGain=audio.createGain();
    ambientGain.gain.value=0.0001;
    const filter=audio.createBiquadFilter();
    filter.type="lowpass";
    filter.frequency.value=1200;
    ambientGain.connect(filter);
    filter.connect(soundOutput);
  }
  ambientGain.gain.setTargetAtTime(0.75, audio.currentTime, 0.25);
  if(!ambientTimer) {
    tickAmbientNote();
    ambientTimer=setInterval(tickAmbientNote, 820);
  }
}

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
    resumingAudio=audio.resume().then(()=>{
      if(store.sound && onMenu()) startMenuAmbient();
    }).catch(()=>{}).finally(()=>{resumingAudio=null;});
  } else if(audio.state==="running" && screen==="home") {
    startMenuAmbient();
  }
}
function playEffect(name) {
  if(!store.sound || !audio || audio.state==="closed") return;
  if(name==="hover" && audio.state!=="running") return;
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
  const bar=document.querySelector("#time-bar");
  if(!bar) return;
  const left=remainingTime();
  bar.value=left;
  bar.setAttribute("aria-valuetext",formatTime(left));
  bar.closest(".timer-chip").classList.toggle("urgent",left<=15000);
}
function pauseTimer() {
  if(timerInterval) {clearInterval(timerInterval);timerInterval=null;}
  if(timerStartedAt) {remainingMs=remainingTime();timerStartedAt=0;}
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
  pauseTimer();
  remainingMs=0;
  playEffect("invalid");
  show("timeout");
}
function unlocked(i) {return i===0 || !!store.stars[i-1];}
function campaignIndex() {
  const next=levels.findIndex((_,i)=>!store.stars[i]);
  return next<0?levels.length-1:next;
}
function campaignStats() {
  const ratings=levels.map((_,i)=>store.stars[i]).filter(n=>Number.isInteger(n)&&n>=1&&n<=3);
  return {total:ratings.length,stars:ratings.reduce((sum,n)=>sum+n,0)};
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
function launchFireworks(panel) {
  if(reducedMotion?.matches) return;
  const layer=document.createElement("div");
  layer.className="fireworks";
  layer.setAttribute("aria-hidden","true");
  panel.prepend(layer);
  const radius=Math.min(96,panel.clientWidth*.16);
  const bursts=[
    [16,32,200,"#65ffcf"],[84,24,470,"#ffcf60"],
    [12,52,850,"#ff8da8"],[87,49,1120,"#7be8ff"],
    [23,15,1440,"#ffe083"],[76,15,1510,"#8bffcf"]
  ];
  for(const [x,y,delay,color] of bursts) {
    for(let i=0;i<18;i++) {
      const angle=i*Math.PI/9;
      const reach=radius*(i%2 ? .62 : 1);
      const ray=document.createElement("i");
      ray.style.left=x+"%";
      ray.style.top=y+"%";
      ray.style.color=i%5===0?"#fff":color;
      layer.append(ray);
      // Spread quickly, slow down, then fall as the glow fades.
      const frame=(distance,drop,scale,opacity)=>({
        transform:`translate(${Math.cos(angle)*reach*distance}px,${Math.sin(angle)*reach*distance+radius*drop}px) rotate(${angle}rad) scale(${scale})`,
        opacity
      });
      ray.animate([
        frame(0,0,.25,0),
        {...frame(.32,0,1,1),offset:.12},
        {...frame(.83,.07,.75,.98),offset:.45},
        frame(1,.41,.12,0)
      ],{duration:950,delay,fill:"both"});
    }
  }
  setTimeout(()=>layer.remove(),2600);
}
function rewardStars(count) {
  return [...starText(count)].map((star,i)=>
    `<span aria-hidden="true" class="${i<count?"earned":"empty"}" style="--order:${i}">${star}</span>`
  ).join("");
}
function starText(count) {return "★".repeat(count)+"☆".repeat(3-count);}
function dateKey(now=new Date()) {
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
}
function finishMarker() {
  return `<span class="finish-art" aria-hidden="true">
    <span class="finish-gate"></span>
    <span class="finish-sparks"></span>
    <span class="finish-pole"><span class="finish-flag"></span></span>
  </span>`;
}
function boardMarkup(board) {
  const kinds={S:"start",D:"target",C:"checkpoint","#":"block"};
  const {name,items:[prize,wall,goal],terrain}=currentKit();
  const names={S:name,D:goal+" finish",C:prize+" checkpoint","#":wall+" (blocked)",".":terrain};

  const cells=[...board.tiles].map((tile,i)=>{
    const position=' data-i="'+i+'"';
    const focus=tile==="#"?'aria-disabled="true"':'tabindex="'+(i===board.start?0:-1)+'"';
    const role=' role="gridcell" '+focus+' aria-label="'+names[tile]+', row '+(Math.floor(i/board.n)+1)+', column '+(i%board.n+1)+'"';
    const turtle=tile==="S"?'<img class="avatar" src="./assets/turtle.svg" alt="" draggable="false">':"";
    return '<div class="cell '+(kinds[tile]||"")+'"'+position+role+'><span class="mark" aria-hidden="true"></span>'+(tile==="D"?finishMarker():"")+turtle+'</div>';
  });
  const rows=Array.from({length:board.n},(_,i)=>'<div role="row" style="display:contents">'+cells.slice(i*board.n,(i+1)*board.n).join("")+'</div>');
  return '<div class="board" style="--n:'+board.n+'" role="grid" aria-label="Puzzle grid" aria-describedby="grid-help">'+rows.join("")+'</div>';
}
function paint(boardNode,board,steps,nextHint=-1) {
  const cells=[...boardNode.querySelectorAll(".cell")];
  const turtle=boardNode.querySelector(".avatar"),current=cells[steps.at(-1)];
  if(turtle&&current&&turtle.parentElement!==current) current.append(turtle);
  const visited=new Set(steps);
  const ready=board.checkpoints.every(i=>visited.has(i));
  cells[board.end].classList.toggle("finish-ready",ready);
  cells[board.end].setAttribute("aria-disabled",String(!ready));
  cells.forEach((el,i)=>{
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
function spawnSparks(el, count=8) {
  if(!el || reducedMotion?.matches) return;
  const rect=el.getBoundingClientRect();
  const colors=["#6af7bc","#ffd87d","#7de4f2","#ffffff"];
  for(let k=0;k<count;k++) {
    const dot=document.createElement("span");
    dot.className="spark-dot";
    const angle=(Math.PI*2*k)/count+(Math.random()-.5)*.45;
    const dist=26+Math.random()*34;
    dot.style.left=rect.left+rect.width*(0.2+Math.random()*0.6)+"px";
    dot.style.top=rect.top+rect.height*(0.2+Math.random()*0.6)+"px";
    dot.style.background=colors[k%colors.length];
    dot.style.setProperty("--sx",Math.round(Math.cos(angle)*dist)+"px");
    dot.style.setProperty("--sy",Math.round(Math.sin(angle)*dist-10)+"px");
    document.body.append(dot);
    dot.addEventListener("animationend",()=>dot.remove(),{once:true});
  }
}
function fastestBestTime() {
  const times=Object.values(store.bestTimes).filter(v=>Number.isFinite(v));
  return times.length ? formatTime(Math.min(...times)) : "—";
}
function menuActions() {
  const progress=campaignStats();
  const nextIndex=campaignIndex();
  const nextLevelTitle=levels[nextIndex][0];
  const isFinished=progress.total===levels.length;
  const isContinuing=!isFinished && progress.total>0;
  const playHeading=isFinished?"Replay Finale":isContinuing?"Continue":"Play Now";
  const playSub=isFinished?"All 30 levels unlocked":"Level "+String(nextIndex+1).padStart(2,"0")+" · "+nextLevelTitle;
  const day=dateKey(), solvedToday=!!store.daily[day], dayStreak=streak();
  const bestRecord=fastestBestTime();
  const pct=Math.round((progress.total/levels.length)*100);
  return `<div class="map-actions">
    <div class="cta-cluster">
      <button type="button" id="hero-play" class="play-cta" data-level="${nextIndex}">
        <span aria-hidden="true">▶</span>
        <span>${playHeading}<small>${playSub}</small></span>
      </button>
      <button type="button" class="daily-cta" data-go="daily">
        <span aria-hidden="true">☀</span>
        <span>Daily Challenge<small>${solvedToday?"Solved · "+dayStreak+"-day streak":dayStreak?dayStreak+"-day streak active":"New puzzle today"}</small></span>
      </button>
    </div>

    <details class="map-progress"${window.matchMedia("(max-width: 690px)").matches?"":" open"}>
      <summary>Progress &amp; records</summary>
      <section class="hud-strip" aria-label="Player progress summary">
        <button type="button" class="hud-card" data-map-chapter="${Math.floor(nextIndex/chapterSize)}">
          <span class="hud-ico mint" aria-hidden="true">★</span>
          <span class="hud-meta">
            <span>Campaign Progress</span>
            <strong>${progress.total} / ${levels.length} Levels · ${progress.stars} ★</strong>
            <small>${pct}% cleared across 3 chapters</small>
            <span class="mini-meter" aria-hidden="true"><i style="width:${pct}%"></i></span>
          </span>
        </button>
        <button type="button" class="hud-card" data-go="daily">
          <span class="hud-ico gold" aria-hidden="true">☀</span>
          <span class="hud-meta">
            <span>Daily Tide Quest</span>
            <strong>${solvedToday?"Completed Today":"Ready to Play"}</strong>
            <small>${dayStreak?dayStreak+"-day active streak":"Start your daily streak today"}</small>
          </span>
        </button>
        <button type="button" class="hud-card" data-level="${nextIndex}">
          <span class="hud-ico aqua" aria-hidden="true">⏱</span>
          <span class="hud-meta">
            <span>Speedrun &amp; Records</span>
            <strong>Best Time: ${bestRecord}</strong>
            <small>Next: ${nextLevelTitle}</small>
          </span>
        </button>
      </section>
    </details>
  </div>`;
}

function coastalMap(nextIndex) {
  const stopsX=[34, 64, 73, 53, 27, 36, 65, 73, 55, 33];
  return chapters.map((chapter,chapterIndex)=>{
    const firstLevel=chapterIndex*chapterSize;
    const stops=chapter.levels.map((level,j)=>({
      level,
      i:firstLevel+j,
      x:stopsX[j],
      y:7+j*9.5
    }));
    const points=[{x:50,y:0},...stops,{x:50,y:100}];
    const line=points.slice(1).reduce((path,{x,y},i)=>{
      const previous=points[i], mid=(previous.y+y)/2;
      return path+` C ${previous.x} ${mid}, ${x} ${mid}, ${x} ${y}`;
    },"M 50 0");
    return `<section class="coast-region" aria-labelledby="coast-chapter-${chapterIndex}">
      <header class="coast-region-head">
        <h2 id="coast-chapter-${chapterIndex}" tabindex="-1">${chapter.title}</h2>
        <p>${chapter.name} · ${chapter.description}</p>
        <p>${formatTime(levelTimeLimit(firstLevel))}–${formatTime(levelTimeLimit(firstLevel+stops.length-1))} per level</p>
      </header>
      <div class="coast-stops">
        <svg class="coast-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path class="coast-line-shadow" d="${line}"></path>
          <path class="coast-line-trail" d="${line}"></path>
        </svg>
        ${stops.map(({level,i,x,y})=>{
          const stars=store.stars[i]||0, open=unlocked(i);
          const next=i===nextIndex && open && !stars;
          const state=stars?stars+" of 3 stars":open?(next?"Next":"Play"):"Locked";
          return `<div class="coast-stop" style="--x:${x}%;--y:${y}%">
            <button type="button" class="${stars?"cleared":next?"next-stop":""}" data-level="${i}" ${open?"":"disabled"}
              aria-label="Level ${i+1}, ${level[0]}, ${state}">
              ${String(i+1).padStart(2,"0")}<small>${stars?starText(stars):state}</small>
            </button>
          </div>`;
        }).join("")}
      </div>
    </section>`;
  }).join("");
}
function show(next) {
  clearCheckpointFlights();
  clearTimeout(noticeTimer);
  pendingNotice=null;
  if(screen==="game"&&next!=="game") pauseTimer();
  screen=next; drag=null;
  if(!onMenu()) stopMenuAmbient();
  mast.hidden=next==="home";
  syncSoundButtons();
  document.querySelectorAll(".nav button").forEach(btn=>{
    if (btn.dataset.go===next || (btn.dataset.go==="levels" && ["game","complete","timeout"].includes(next) && !dailyDate)) btn.setAttribute("aria-current","page");
    else btn.removeAttribute("aria-current");
  });
  if(next==="home") {
    main.innerHTML=`<section class="entrance" aria-labelledby="home-title">
      <div class="home-hero">
        <h1 id="home-title" class="sr-only">PathFinder</h1>
        <img class="hero-art" src="./assets/hero-banner.jpg" alt="" width="1344" height="756">
        <div class="hero-menu">
          <button type="button" class="play-cta" id="enter-game" data-go="levels">Enter the Game <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </section>`;
  }
  if(next==="levels") {
    const {total,stars}=campaignStats();
    main.innerHTML=`<section class="world-map"><header class="map-head"><div><h1 class="page-title">Choose a level</h1>
      <p class="copy">${total} of ${levels.length} levels complete · ${stars} of ${levels.length*3} stars earned</p></div>
      <progress max="${levels.length}" value="${total}" aria-label="Campaign progress"></progress></header>
      ${menuActions()}
      <nav class="coast-jumps" aria-label="Campaign chapters">
        ${chapters.map((chapter,i)=>`<button type="button" class="secondary coast-jump" data-map-chapter="${i}">
          ${chapter.title}<small>${chapter.name}</small>
        </button>`).join("")}
      </nav>
      <div class="coast-route">${coastalMap(campaignIndex())}</div>
    </section>`;
  }
  if(next==="guide") {
    main.innerHTML=`<section class="inner"><h1 class="page-title">How to play</h1><div class="panel"><ol class="rules">
      <li>Guide ${currentKit().name} to the ${currentKit().items[2].toLowerCase()}. Drag, tap adjacent tiles or move with the arrow keys or WASD.</li>
      <li>Move toward the previous tile to retrace one step, or press Backspace to undo even around a corner.</li>
      <li>Move along tile edges and visit each tile at most once. Avoid tiles marked with ${currentKit().items[1].toLowerCase()} obstacles.</li>
      <li>Collect all the ${currentKit().items[0].toLowerCase()} checkpoints before reaching the destination.</li>
      <li>Use Undo to remove your last step, Undo all or Restart to clear the route, or Hint to see a possible next step.</li>
      <li>The countdown starts when a level opens. Finish before it runs out; your best completion time is saved for each level.</li>
    </ol><p class="copy">Earn three stars with a shortest valid route, two within two moves of it, or one for any other valid route. Checkpoints steadily increase as you progress.</p><button class="action" data-go="levels">Choose a level</button></div></section>`;
  }
  if(next==="customize") {
    main.innerHTML=`<section class="chooser">
      <h1 class="page-title">Customize</h1>
      <p class="copy">Choose your character for all levels and the Daily Challenge. Complete 10, 20 and 30 different campaign levels to unlock Camel, Rabbit and Panda.</p>
      <div class="kits" role="group" aria-label="Character">${Object.keys(kits).map(characterCard).join("")}</div>
      <p role="status"></p>
      <button class="action" data-go="levels">Back to Home</button>
    </section>`;
  }
  if(next==="settings") {
    main.innerHTML=`<section class="inner"><h1 class="page-title">Settings</h1><div class="panel setting"><span><strong>Sound effects</strong><br>Play sounds for moves, checkpoints, controls, and completed puzzles.</span><button class="secondary" id="sound" role="switch" aria-label="Sound effects" aria-checked="${store.sound}">${store.sound?"On":"Off"}</button></div><div class="panel setting"><span><strong>High contrast</strong><br>Make tile boundaries and the route easier to see.</span><button class="secondary" id="contrast" role="switch" aria-label="High contrast" aria-checked="${store.contrast}">${store.contrast?"On":"Off"}</button></div><p id="settings-status" role="status"></p>
      <h2 class="settings-heading">Help &amp; information</h2>
      <nav class="settings-guide" aria-label="Player guide"></nav></section>`;
    const shortcuts=main.querySelector(".settings-guide");
    for(const item of guideMenu.children) {
      const button=item.cloneNode(true);
      button.className="secondary";
      button.setAttribute("aria-haspopup","dialog");
      shortcuts.append(button);
    }
    shortcuts.addEventListener("click",openGuide);
  }
  if(next==="game") {
    const terrain=dailyDate?"reef":["sand","reef","deep"][Math.floor(levelIndex/chapterSize)];
    const bestTime=store.bestTimes[dailyDate||levelIndex];
    const stars=(dailyDate?store.daily[dailyDate]:store.stars[levelIndex])||0;
    const badge=dailyDate?dailyDate:"Level "+(levelIndex+1)+" · "+chapters[Math.floor(levelIndex/chapterSize)].name;
    main.innerHTML=`<section class="game game-layout">
      <header class="game-head">
        <button class="back" data-go="levels" aria-label="Back to levels">‹</button>
        <div class="level-heading">
          <h1>${dailyDate?"Daily Challenge":levels[levelIndex][0]}</h1>
          <span class="level-badge">${badge}</span>
        </div>
      </header>
      <p class="sr-only" id="grid-help" role="status"></p>
      <div class="notice-slot"><p class="game-notice" aria-hidden="true" hidden></p></div>
      <div class="island-stage terrain-${terrain}" data-kit="${store.character}">
        <div class="water-ripples" aria-hidden="true"></div>
        <div class="island-keel" aria-hidden="true"></div>
        ${boardMarkup(puzzle)}
      </div>
      <aside class="game-tools" aria-label="Puzzle controls" data-kit="${store.character}">
        <div class="stat-chip timer-chip">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l5 3"/></svg>
          <progress id="time-bar" aria-label="Time remaining" max="${levelTimeLimitMs}" value="${levelTimeLimitMs}"></progress>
        </div>
        <div class="counter">
          <div class="stat-chip">
            <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
              <g transform="rotate(-14 9 18)"><rect x="4" y="11" width="10" height="17" rx="5"/><circle cx="5" cy="9" r="1.5"/><circle cx="9" cy="7" r="1.8"/><circle cx="13.5" cy="7" r="2.1"/></g>
              <g transform="rotate(14 23 13)"><rect x="18" y="7" width="10" height="17" rx="5"/><circle cx="18" cy="3.5" r="2.1"/><circle cx="22.5" cy="3.5" r="1.8"/><circle cx="26.5" cy="5" r="1.5"/></g>
            </svg>
            <span class="sr-only">Moves</span><strong id="moves">0</strong>
          </div>
          <div class="stat-chip checkpoint-count">
            <b class="legend-piece piece-1" aria-hidden="true"></b>
            <span class="sr-only">Checkpoints collected</span>
            <strong><span id="collected">0</span>/${puzzle.checkpoints.length}</strong>
          </div>
        </div>
        <div class="game-meta">
          <span>Personal Best<strong class="rating" aria-label="${stars} of 3 stars">${starText(stars)}</strong></span>
          <span>Best Time<strong>${bestTime===undefined?"—":formatTime(bestTime)}</strong></span>
          <span>Shortest Move<strong>${optimal}</strong></span>
        </div>
        <div class="controls">
          <button id="undo" class="secondary"><span aria-hidden="true">↶</span>Undo</button>
          <button id="undo-all" class="secondary"><span aria-hidden="true">⟲</span>Undo all</button>
          <button id="hint" class="secondary"><span aria-hidden="true">✦</span>Hint</button>
          <button id="restart" class="secondary"><span aria-hidden="true">↺</span>Restart</button>
        </div>
        <div class="legend">${[currentKit().name,...currentKit().items].map((label,i)=>`<span><b aria-hidden="true" class="legend-piece piece-${i}"></b>${label}</span>`).join("")}</div>
      </aside>
    </section>`;
    refresh();
    beginTimer();
  }
  if(next==="timeout") {
    main.innerHTML=`<section class="game panel completion timeout"><p class="eyebrow">${dailyDate?dailyDate:"Level "+(levelIndex+1)}</p><h1 class="page-title">Time is up</h1>
      <p class="result-line">The countdown ran out before the route was complete. Try again with a fresh clock.</p>
      <div class="actions"><button class="action" id="retry">Retry level</button><button class="secondary" data-go="levels">Level select</button></div></section>`;
  }
  if(next==="complete") {
    const canAdvance=!dailyDate && levelIndex+1<levels.length;
    const text=dailyDate?"Daily puzzle complete":levelIndex===levels.length-1?"All levels complete":"Level complete";
    main.innerHTML=`<section class="game panel completion"><p class="eyebrow">${dailyDate?dailyDate:"Level "+(levelIndex+1)}</p><h1 class="page-title">${text}</h1>
      <div class="rating big-stars" role="img" aria-label="${result.stars} of 3 stars">${rewardStars(result.stars)}</div>
      <p class="result-line">${result.moves} moves · Time used ${formatTime(result.time)} · Shortest route ${optimal} moves</p>
      <p class="best-result ${result.newBest?"new-best":""}">${result.newBest?"✦ New personal best":"Personal best · "+formatTime(result.bestTime)}</p>
      ${result.unlockedKit?`<button class="secondary reward" data-go="customize">✦ ${result.unlockedKit.name} unlocked · Customize →</button>`:""}
      ${result.saved?"":'<p role="status">Progress is available for this session. Your browser blocked local saving.</p>'}
      <div class="actions completion-actions">
        <button class="${canAdvance?"secondary":"action"}" data-go="levels">Back</button>
        <button class="secondary" id="replay">Play Again</button>
        ${canAdvance?`<button class="action" data-level="${levelIndex+1}">Next Level</button>`:""}
      </div></section>`;
    launchFireworks(main.querySelector(".completion"));
  }
  if(onMenu() && store.sound && audio?.state==="running") startMenuAmbient();
  const heading=main.querySelector("h1");
  heading.tabIndex=-1;
  window.scrollTo(0,0);
  heading.focus({preventScroll:true});
}
function start(i,day=null) {
  levelIndex=i; dailyDate=day;
  puzzle=boardData(campaignRows(day?dailyRows(day):levels[i][1],i));
  levelTimeLimitMs=levelTimeLimit(i);
  route=[puzzle.start];
  remainingMs=levelTimeLimitMs;
  timerStartedAt=0; hint=-1;
  optimal=solution(puzzle,[puzzle.start]).length-1;
  show("game");
  playEffect("start");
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
  document.querySelector("#moves").textContent=route.length-1;
  renderTimer();
  document.querySelector("#undo").disabled=route.length===1;
  document.querySelector("#undo-all").disabled=route.length===1;
  document.querySelector("#restart").disabled=route.length===1;
  const left=puzzle.checkpoints.filter(i=>!route.includes(i)).length;
  renderCollected();
  const instruction=route.length===1?"Drag from Start or tap an adjacent tile.":"Keep drawing from the end of the route.";
  updateStatus(left?instruction+" "+left+(store.character==="penguin"?" fish left.":left===1?" checkpoint left.":" checkpoints left."):instruction,false,true);
}
function lockedFinish(i) {
  return i===puzzle.end && puzzle.checkpoints.some(cell=>!route.includes(cell));
}
function flashBlockedCell(cell) {
  cell.querySelector(".blocked-cross")?.remove();
  const cross=document.createElement("span");
  cross.className="blocked-cross";
  cross.setAttribute("aria-hidden","true");
  cell.append(cross);
  setTimeout(()=>cross.remove(),700);
}
function reject(text,cell) {
  const board=main.querySelector(".board");
  board.querySelector('[aria-invalid="true"]')?.removeAttribute("aria-invalid");
  const tile=board.querySelector('[data-i="'+cell+'"]');
  if(tile && (tile.classList.contains("block") || lockedFinish(cell))) {
    flashBlockedCell(tile);
    board.querySelector('.cell[tabindex="0"]').focus({preventScroll:true});
  } else {
    tile?.setAttribute("aria-invalid","true");
  }
  updateStatus(text,true);
  playEffect("invalid");
}
function undoStep() {
  if(route.length<=1) return;
  route.pop();
  hint=-1;
  refresh();
  playEffect("undo");
}
const checkpointFlights=new Map();
function pulseCheckpointCount() {
  const count=main.querySelector(".checkpoint-count");
  count.animate([
    {transform:"scale(1)"},
    {transform:"scale(1.06)",boxShadow:"0 0 16px #ffd87daa",borderColor:"#ffd87d",offset:.35},
    {transform:"scale(1)"}
  ],{duration:480,easing:"ease-out"});
}

function renderCollected() {
  // Credit items on arrival and deduct them as soon as they leave the counter.
  document.querySelector("#collected").textContent=puzzle.checkpoints.filter(
    i=>route.includes(i) && !checkpointFlights.has(i)
  ).length;
}
function clearCheckpointFlights() {
  for(const {animation,sprite,cell} of checkpointFlights.values()) {
    animation.cancel();
    sprite.remove();
    cell.classList.remove("in-flight");
  }
  checkpointFlights.clear();
}
function flyCheckpoint(i,collecting,delay=0) {
  const active=checkpointFlights.get(i);
  if(active) {
    active.animation.reverse();
    return;
  }
  const cell=main.querySelector('[data-i="'+i+'"]');
  const mark=cell.querySelector(".mark");
  const counter=main.querySelector(".checkpoint-count .piece-1");
  if(reducedMotion?.matches || !mark.animate) return;

  const a=mark.getBoundingClientRect(), b=counter.getBoundingClientRect();
  if(!a.width || !b.width) return;
  const dx=b.left+b.width/2-a.left-a.width/2;
  const dy=b.top+b.height/2-a.top-a.height/2;
  const lift=Math.min(28,Math.max(12,a.height*.32));
  const sprite=document.createElement("span");
  sprite.className="checkpoint-flight";
  sprite.setAttribute("aria-hidden","true");
  Object.assign(sprite.style,{
    left:a.left+window.scrollX+"px",top:a.top+window.scrollY+"px",
    width:a.width+"px",height:a.height+"px",
    backgroundImage:getComputedStyle(mark).backgroundImage
  });
  main.append(sprite);
  cell.classList.add("in-flight");

  // Lift at full size, then fly straight to the counter. Undo reverses both phases.
  const liftMs=420, travelMs=240, duration=liftMs+travelMs;
  const frames=[
    {transform:"translate(0px,0px) scale(1)",opacity:1,easing:"ease-in-out"},
    {transform:`translate(0px,${-lift}px) scale(1)`,opacity:1,
      offset:liftMs/duration,easing:"cubic-bezier(.35,0,.85,.65)"},
    {transform:`translate(${dx}px,${dy}px) scale(.2)`,opacity:0}
  ];
  const animation=sprite.animate(frames,{
    duration,delay,direction:collecting?"normal":"reverse",fill:"both"
  });
  checkpointFlights.set(i,{animation,sprite,cell});
  animation.onfinish=()=>{
    if(checkpointFlights.get(i)?.animation!==animation) return;
    checkpointFlights.delete(i);
    sprite.remove();
    cell.classList.remove("in-flight");
    renderCollected();
    if(route.includes(i)) pulseCheckpointCount();
  };
}
function move(i) {
  const last=route.at(-1);
  if(i===last) return;
  if(!neighbors(last,puzzle.n).includes(i)) return reject("Choose an adjacent tile. Diagonal moves are blocked.",i);
  if(puzzle.tiles[i]==="#") return reject("That tile is blocked. Try another direction.",i);
  if(route.includes(i)) return reject("You already visited that tile. Retrace your last step or use Undo.",i);
  if(lockedFinish(i)) return reject(`Collect all the ${currentKit().items[0].toLowerCase()} checkpoints before reaching the ${currentKit().items[2].toLowerCase()}.`,i);
  route.push(i); hint=-1;
  if(i===puzzle.end) return complete();
  if(i===puzzle.end) {
    if(remainingTime()<=0) return expireLevel();
    pauseTimer();
    refresh();
    screen="finishing"; drag=null;
    setTimeout(()=>{if(screen==="finishing") complete();},320);
    return;
  }
  const collected=puzzle.tiles[i]==="C";
  playEffect(collected?"checkpoint":"step");
  refresh();
}
function complete() {
  if(remainingTime()<=0) {expireLevel();return;}
  pauseTimer();
  const time=Math.max(0,levelTimeLimitMs-remainingMs);
  const moves=route.length-1;
  const stars=moves===optimal?3:moves<=optimal+2?2:1;
  const records=dailyDate?store.daily:store.stars, key=dailyDate||levelIndex;
  const firstClear=!dailyDate && !records[key];
  records[key]=Math.max(records[key]||0,stars);
  const previousBest=store.bestTimes[key];
  const newBest=previousBest===undefined||time<previousBest;
  if(newBest) store.bestTimes[key]=time;
  const unlockedKit=firstClear && Object.values(kits).find(kit=>kit.at===campaignStats().total);
  result={unlockedKit,moves,stars,time,bestTime:store.bestTimes[key],newBest,saved:save()}; playEffect("complete"); show("complete");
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
  if(btn.matches(".kit[data-kit]")) {
    if(!canSelect(btn.dataset.kit)) return;
    store.character=btn.dataset.kit;
    const saved=save();
    playEffect("select");
    for(const card of main.querySelectorAll(".kit:not(:disabled)")) {
      const active=card===btn;
      card.setAttribute("aria-pressed",String(active));
      card.querySelector(".choice").textContent=active?"✓ Selected":"Select";
    }
    main.querySelector('[role="status"]').textContent=kits[store.character].name+" selected."+(saved?"":" This choice only applies to this session.");
    return;
  }
  const go=btn.dataset.go;
  if(go==="daily") {playEffect("play"); const day=dateKey(); start(dailyLevel(day),day); return;}
  if(go) {playEffect(btn.id==="enter-game"?"play":"select"); show(go); return;}
  if(btn.dataset.mapChapter!==undefined) {
    playEffect("select");
    const heading=document.getElementById("coast-chapter-"+btn.dataset.mapChapter);
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:"start"});
    return;
  }
  if(btn.dataset.level!==undefined) {
    const i=Number(btn.dataset.level);
    if(unlocked(i)) {
      if(btn.id==="hero-play") spawnSparks(btn,12);
      playEffect("play");
      start(i);
    }
    return;
  }
  if(btn.id==="sound" || btn.id==="hud-sound") {
    store.sound=!store.sound;
    syncSoundButtons();
    const settingsStatus=document.querySelector("#settings-status");
    if(!save() && settingsStatus) settingsStatus.textContent="This preference applies for the current session.";
    if(store.sound) {
      prepareAudio();
      if(soundOutput && audio) soundOutput.gain.setValueAtTime(.65,audio.currentTime);
      playEffect("start");
      if(onMenu()) startMenuAmbient();
    } else {
      stopMenuAmbient();
      if(soundOutput && audio) soundOutput.gain.setValueAtTime(0,audio.currentTime);
    }
  }
  if(btn.id==="contrast") {
    store.contrast=!store.contrast;
    document.documentElement.classList.toggle("contrast",store.contrast);
    btn.textContent=store.contrast?"On":"Off";
    btn.setAttribute("aria-checked",store.contrast);
    if(!save()) document.querySelector("#settings-status").textContent="This preference applies for the current session.";
  }
  if(btn.id==="replay"||btn.id==="retry") start(levelIndex,dailyDate);
  if(btn.id==="undo" && route.length>1) {
    undoStep();
    if(btn.disabled) document.querySelector('.cell[tabindex="0"]').focus();
  }
  if(btn.id==="undo-all" && route.length>1) {
    route=[puzzle.start]; hint=-1; refresh(); playEffect("restart");
    document.querySelector('.cell[tabindex="0"]').focus();
  }
  if(btn.id==="restart") {
    route=[puzzle.start]; hint=-1; refresh(); playEffect("restart"); document.querySelector('.cell[tabindex="0"]').focus();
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
  if(puzzle.tiles[i]==="#") {
    event.preventDefault();
    // Mouse feedback comes from an active route drag, never a hover or click.
    if(event.pointerType==="mouse") return;
    reject("That tile is blocked. Try another direction.",i);
    return;
  }
  const last=route.at(-1);
  if(i!==last && !neighbors(last,puzzle.n).includes(i)) {
    reject("Start from the end of the route or tap an adjacent tile.",i);
    return;
  }
  if(lockedFinish(i)) event.preventDefault();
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
// A pressed direction that starts retracing must not draw a new path at a bend.
let reversingKey=null;
document.addEventListener("keydown",event=>{
  if(screen!=="game" || drag || event.defaultPrevented || event.isComposing ||
     event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target=event.target;
  if(target!==document.body && !main.contains(target)) return;
  if(target.isContentEditable || target.closest("input, textarea, select, dialog")) return;

  const key=event.key.toLowerCase(), n=puzzle.n, last=route.at(-1);
  const delta={arrowup:-n,w:-n,arrowdown:n,s:n,arrowleft:-1,a:-1,arrowright:1,d:1}[key];
  if(key!=="backspace" && typeof delta!=="number") return;
  event.preventDefault();
  prepareAudio();
  if(!event.repeat) reversingKey=null;
  if(key==="backspace") {
    undoStep();
  } else {
    const next=last+delta;
    if(event.repeat && (puzzle.tiles[next]==="#" || lockedFinish(next))) return;
    if(next===route.at(-2)) {
      reversingKey=key;
      undoStep();
    } else if(event.repeat && reversingKey===key) {
      return;
    } else if(neighbors(last,n).includes(next)) {
      move(next);
    } else {
      reject("That direction is outside the grid.",last);
    }
  }
  if(screen==="game") main.querySelector('.cell[tabindex="0"]').focus();
});
let lastHoveredBtn=null;
document.addEventListener("mouseover",event=>{
  const btn=event.target.closest(".play-cta, .daily-cta, .coast-jump, .hud-card, .nav button, .sound-pill");
  if(!btn) {lastHoveredBtn=null; return;}
  if(btn===lastHoveredBtn) return;
  lastHoveredBtn=btn;
  if(btn.id==="hero-play") spawnSparks(btn,7);
  playEffect("hover");
});
const unlockMenuAudio=()=>{
  prepareAudio();
  if(store.sound && onMenu() && audio?.state==="running") startMenuAmbient();
};
document.addEventListener("pointerdown",unlockMenuAudio,{once:true,passive:true});
document.addEventListener("keydown",unlockMenuAudio,{once:true});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden) stopMenuAmbient();
  else if(onMenu() && store.sound && audio?.state==="running") startMenuAmbient();
});
window.addEventListener("pagehide",()=>{pauseTimer(); stopMenuAmbient();});
window.addEventListener("pageshow",event=>{
  if(event.persisted && screen==="game") start(levelIndex,dailyDate);
  if(onMenu()&&store.sound&&audio?.state==="running") startMenuAmbient();
});
window.addEventListener("resize",()=>{
  const board=main.querySelector(".board");
  if(screen==="game") {
    clearCheckpointFlights();
    renderCollected();
    paint(board,puzzle,route,hint);
  }
});
syncSoundButtons();
show("home");
