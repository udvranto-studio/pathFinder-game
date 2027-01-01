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
