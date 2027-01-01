"use strict";

// Run with node --test tests/campaign.test.js. No browser or packages required.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

function loadGame(saved = {}) {
  const stub = {
    addEventListener() {}, scrollTo() {}, focus() {}, setAttribute() {},
    classList: {toggle() {}, contains() {return false;}},
    querySelector() {return stub;}, querySelectorAll() {return [];},
    matchMedia() {return {matches:true};}
  };
  const localStorage = {
    getItem(key) {assert.equal(key,"pathfinder-web-v1"); return JSON.stringify(saved);},
    setItem(key, value) {saved=JSON.parse(value);}
  };
  const context = vm.createContext({
    document: {...stub, documentElement:stub}, window:stub, localStorage, clearTimeout
  });
  // Use the actual page order so a missing script or broken dependency fails the test.
  for(const [,file] of read("index.html").matchAll(/<script src="\.\/([^"?]+).*? defer>/g)) {
    vm.runInContext(read(file),context,{filename:file});
  }
  return code=>vm.runInContext(code,context);
}

test("campaign boards, hints and progression",()=>{
  const run=loadGame();
  const game=run("({chapters,levels,store,campaignRows,boardData,solution,neighbors,levelTimeLimit,unlocked,campaignIndex,campaignStats})");
  assert.equal(game.chapters.length,6);
  assert.equal(game.levels.length,60);
  for(const [i,[name,rows]] of game.levels.entries()) {
    assert.equal(game.campaignIndex(),i);
    assert.ok(game.unlocked(i));
    const board=game.boardData(game.campaignRows(rows,i));
    const route=game.solution(board,[board.start]);
    assert.ok(route,name);
    assert.equal(route[0],board.start);
    assert.equal(route.at(-1),board.end);
    assert.equal(new Set(route).size,route.length);
    assert.ok(board.checkpoints.every(n=>route.includes(n)));
    assert.ok(route.every((n,k)=>board.tiles[n]!=="#" && (!k||board.links.get(route[k-1])===n||game.neighbors(route[k-1],board.n).includes(n))));
    const prefix=route.slice(0,board.links.has(route[1])?3:2);
    assert.equal(game.solution(board,prefix)[0],prefix.at(-1));
    assert.equal(game.levelTimeLimit(i),1000*([60,120,180,270,300,270][Math.floor(i/10)]+i%10*[5,6,10,0,5,10][Math.floor(i/10)]));
    game.store.stars[i]=3;
  }
  assert.equal(game.campaignStats().stars,180);
  assert.equal(game.campaignIndex(),59);
});

test("existing progress, settings, unlocks and scoring",()=>{
  const stars=Object.fromEntries(Array.from({length:20},(_,i)=>[i,3]));
  const run=loadGame({stars,character:"rabbit",bestTimes:{0:1234},sound:false,contrast:true});
  assert.equal(run("campaignIndex()"),20);
  assert.ok(run('store.character==="rabbit" && canSelect("camel") && !canSelect("panda")'));
  assert.ok(run("!store.sound && store.contrast && store.bestTimes[0]===1234"));
  assert.equal(run("scoreRoute(6,6)"),3);
  assert.equal(run("scoreRoute(8,6)"),2);
  assert.equal(run("scoreRoute(9,6)"),1);
});

test("Lost Gates routes handle alternate entries, shortcuts, seals and bridge timing",()=>{
  const run=loadGame();
  const {levels,boardData,solution,neighbors}=run("({levels,boardData,solution,neighbors})");
  for(const [name,rows,mode] of levels.slice(30,50)) {
    const board=boardData(rows), {tiles,start,n,keyCell}=board;
    assert.ok(rows.every(row=>row.length===n),name);
    const path=solution(board,[start]);
    const gate=tiles.indexOf("G"), keyStep=path.indexOf(keyCell);
    assert.ok(keyStep>0,name);
    if(mode!=="seal") assert.ok(path.indexOf(gate)>keyStep,name);
    const bypass=solution({...board,tiles:tiles.replace("K","#")},[start]);
    if(mode==="shortcut") {
      assert.ok(bypass && bypass.length>=path.length+4,name);
    } else assert.equal(bypass,null,name);
    if(mode==="crossing") {
      const reachable=new Set([start]);
      for(const cell of reachable) for(const next of neighbors(cell,n)) {
        if(!"#KGD".includes(tiles[next])) reachable.add(next);
      }
      assert.ok(neighbors(gate,n).filter(i=>reachable.has(i)).length>=2,name);
    }
    if(mode==="seal") {
      const seals=board.checkpoints.filter(i=>tiles[i]==="L");
      assert.ok(seals.length && seals.every(i=>path.indexOf(i)>keyStep),name);
    }
    if(mode==="trap") {
      const bridge=path.indexOf(tiles.indexOf("T"));
      assert.ok(bridge>0 && bridge<keyStep);
      assert.equal(solution({...board,tiles:tiles.replace("T","#")},[start]),null);
    }
  }
});

test("play all twenty key puzzles with hints, undo the key and advance to Mystic Passage",()=>{
  const run=loadGame({stars:{29:3}});
  run("refresh=()=>{}; beginTimer=()=>{}; playEffect=()=>{}; launchFireworks=()=>{}");
  for(let i=30;i<50;i++) {
    assert.ok(run("unlocked("+i+")"));
    run("start("+i+")");
    const path=run("solution(puzzle,route)");
    const key=run("puzzle.keyCell");
    const locks=run('[...puzzle.tiles].flatMap((t,i)=>"GLT".includes(t)?[i]:[])');
    for(const step of path.slice(1)) {
      assert.equal(run("solution(puzzle,route)[1]"),step);
      run("move("+step+")");
      if(step!==key) continue;
      for(const cell of locks) assert.equal(run("lockedGate("+cell+")"),run("puzzle.tiles["+cell+']==="T"'));
      run("undoStep()");
      for(const cell of locks) assert.equal(run("lockedGate("+cell+")"),run("puzzle.tiles["+cell+']!=="T"'));
      run("move("+step+")");
    }
    assert.ok(run('screen==="complete" && store.stars[levelIndex]===3'));
    assert.equal(run('main.innerHTML.includes("Next Level")'),true);
  }
});

test("legacy slots cannot skip the new puzzles or erase later wins",()=>{
  const run=loadGame({stars:{29:3,30:2,31:1,39:3},bestTimes:{31:500}});
  assert.ok(run('unlocked(31) && !unlocked(32) && store.stars[30]===2 && !store.stars[39]'));
  assert.equal(run("store.lostGatesV1.previous.bestTimes[31]"),500);
  run("store.stars[31]=3; restoreProgress()");
  assert.ok(run("unlocked(32)"));
});

test("Tidal Bridges preserves real progress and archives only old chapter scores",()=>{
  const run=loadGame({lostGatesV1:{},stars:{39:2,40:3,49:1},bestTimes:{39:111,49:222}});
  assert.ok(run("unlocked(40) && !unlocked(41) && store.stars[39]===2 && store.bestTimes[39]===111"));
  assert.equal(run("store.tidalBridgesV1.previous.bestTimes[49]"),222);
  assert.equal(run("store.stars[49]"),undefined);
  run("store.stars[40]=3; restoreProgress()");
  assert.ok(run("unlocked(41)"));
});

test("each drawbridge spans its path and the new routes grow in length",()=>{
  const run=loadGame();
  const {levels,boardData,solution,neighbors,boardMarkup}=run("({levels,boardData,solution,neighbors,boardMarkup})");
  let moves=0;
  for(const [name,rows] of levels.slice(39,50)) {
    const board=boardData(rows), {tiles,n,start}=board;
    const span=tiles.indexOf("T");
    const exits=neighbors(span,n).filter(i=>tiles[i]!=="#");
    assert.equal(exits.length,2,name);
    assert.equal(exits[0]+exits[1],2*span,name);
    const markup=boardMarkup(board);
    assert.ok(markup.includes("drawbridge"),name);
    assert.equal(markup.includes("drawbridge vertical"),Math.abs(span-exits[0])===n,name);
    const path=solution(board,[start]);
    assert.ok(path.length-1>moves,name);
    moves=path.length-1;
  }
});

test("Daily Challenge stays on its original 30-level cycle",()=>{
  const run=loadGame();
  const daily=run("dailyLevel");
  for(let i=0;i<240;i++) {
    const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
    assert.equal(daily(day),i*7%30);
  }
});

test("portal pairs are bidirectional, independent, single-use actions",()=>{
  const run=loadGame();
  assert.throws(()=>run('portalLinks("P...")'),/two endpoints/);
  assert.throws(()=>run('portalLinks("OO.O")'),/two endpoints/);
  run(`refresh=()=>{}; playEffect=()=>{}; reject=()=>{};
    screen="game"; puzzle=boardData(["PSP","O.O","..D"]); route=[1]`);
  for(const entry of [0,2]) {
    run(`move(${entry})`);
    assert.equal(run("route.join()"),[1,entry,2-entry].join());
    assert.equal(run("moveCount(puzzle,route)"),1);
    run("move(route.at(-1)+3)");
    assert.equal(run("new Set(route).size"),5);
    assert.equal(run("moveCount(puzzle,route)"),2);
    run("move(route.at(-1)-3)"); // Adjacent consumed entrance.
    assert.equal(run("route.length"),5);
    run("undoStep(); undoStep()");
    assert.equal(run("route.join()"),"1");
  }
  run("move(2); move(3); resetRoute()");
  assert.equal(run("route.join()"),"1");
});

test("Mystic Passage requires each pair and its key mechanics",()=>{
  const {levels,boardData,solution,moveCount,neighbors}=loadGame()("({levels,boardData,solution,moveCount,neighbors})");
  for(const [j,[name,rows]] of levels.slice(50).entries()) {
    const b=boardData(rows);
    assert.equal(b.n,j<3?7:8);
    assert.ok(rows.every(row=>row.length===b.n));
    assert.equal(b.links.size,j<8?2:4);
    const path=solution(b,[b.start]);
    assert.equal(moveCount(b,path),[13,20,21,28,29,29,29,34,35,40][j],name);
    assert.equal(path.length-1-b.links.size/2,moveCount(b,path));
    for(const symbol of "POKTG") {
      if(!b.tiles.includes(symbol)) continue;
      const blocked=boardData(rows.map(row=>row.replaceAll(symbol,"#")));
      assert.equal(solution(blocked,[b.start]),null,name+" without "+symbol);
    }
    const bridge=b.tiles.indexOf("T");
    if(bridge>=0) {
      const span=neighbors(bridge,b.n).filter(i=>b.tiles[i]!=="#");
      assert.equal(span.length,2);
      assert.equal(span[0]+span[1],2*bridge);
      assert.ok(path.indexOf(bridge)<path.indexOf(b.keyCell));
    }
    for(const i of b.checkpoints) {
      if(b.tiles[i]==="L") assert.ok(path.indexOf(i)>path.indexOf(b.keyCell));
    }
    if(j===9) {
      for(const i of b.checkpoints) {
        const blocked={...b,tiles:b.tiles.slice(0,i)+"#"+b.tiles.slice(i+1)};
        assert.equal(solution(blocked,[b.start]),null);
      }
    }
  }
});

test("play Mystic Passage with adjacent hints, restore locks and replay the finale",()=>{
  const stars=Object.fromEntries(Array.from({length:50},(_,i)=>[i,3]));
  const run=loadGame({stars,lostGatesV1:{},tidalBridgesV1:{}});
  run("refresh=()=>{}; beginTimer=()=>{}; playEffect=()=>{}; launchFireworks=()=>{}; updateStatus=()=>{}");
  for(let i=50;i<60;i++) {
    assert.ok(run(`unlocked(${i}) && campaignIndex()===${i}`));
    run(`start(${i})`);
    const moves=run("optimal");
    for(let k=0;k<moves;k++) {
      assert.ok(run("screen==='game' && (hint=solution(puzzle,route)[1],neighbors(route.at(-1),puzzle.n).includes(hint))"));
      const before=run("route.join()");
      const next=run("hint");
      const jump=run("puzzle.links.has(hint)");
      const key=run("hint===puzzle.keyCell");
      run("move(hint)");
      assert.equal(run("moveCount(puzzle,route)"),k+1);
      if(jump || key) {
        if(key) assert.ok(run('[...puzzle.tiles].every((t,i)=>!"GLT".includes(t)||lockedGate(i)===(t==="T"))'));
        run("undoStep()");
        assert.equal(run("route.join()"),before);
        if(key) assert.ok(run('[...puzzle.tiles].every((t,i)=>!"GLT".includes(t)||lockedGate(i)===(t!=="T"))'));
        run(`move(${next})`);
      }
    }
    assert.ok(run('screen==="complete" && result.stars===3 && result.moves===optimal'));
    assert.equal(run('main.innerHTML.includes("Next Level")'),i<59);
  }
  assert.ok(run('main.innerHTML.includes("All levels complete") && menuActions().includes("Replay Finale") && campaignIndex()===59'));
});

test("old slots are archived once without touching daily records or earned progress",()=>{
  const run=loadGame({stars:{49:2,50:3,59:1},bestTimes:{49:100,50:200,59:300},
    daily:{"2026-01-01":3},sound:false,contrast:true,lostGatesV1:{},tidalBridgesV1:{}});
  assert.ok(run('unlocked(50) && !unlocked(51) && !store.stars[59] && store.bestTimes[49]===100'));
  assert.ok(run('store.mysticPassageV1.previous.stars[50]===3 && store.mysticPassageV1.previous.bestTimes[59]===300'));
  run("store.stars[50]=2; store.bestTimes[50]=400; save()");
  const reload=loadGame(run("store"));
  assert.ok(reload('unlocked(51) && store.bestTimes[50]===400 && store.daily["2026-01-01"]===3 && store.contrast && !store.sound'));
});

test("all 60 optimal routes play through the engine with three stars",()=>{
  const run=loadGame();
  run("refresh=()=>{}; beginTimer=()=>{}; playEffect=()=>{}; launchFireworks=()=>{}; updateStatus=()=>{}");
  for(let i=0;i<60;i++) {
    run(`start(${i})`);
    const path=run("solution(puzzle,route)");
    const links=run("puzzle.links");
    for(let j=1;j<path.length;j++) {
      run(`move(${path[j]})`);
      if(links.has(path[j])) j++;
      assert.equal(run("route.at(-1)"),path[j]);
    }
    assert.ok(run('screen==="complete" && result.stars===3 && result.moves===optimal'),i+1);
  }
  assert.equal(run("campaignStats().stars"),180);
});
