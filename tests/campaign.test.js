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
  assert.equal(game.chapters.length,4);
  assert.equal(game.levels.length,31);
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
    assert.ok(route.every((n,k)=>board.tiles[n]!=="#" && (!k||game.neighbors(route[k-1],board.n).includes(n))));
    assert.equal(game.solution(board,route.slice(0,2))[0],route[1]);
    assert.equal(game.levelTimeLimit(i),1000*([60,120,180,270][Math.floor(i/10)]+i%10*[5,6,10,0][Math.floor(i/10)]));
    game.store.stars[i]=3;
  }
  assert.equal(game.campaignStats().stars,93);
  assert.equal(game.campaignIndex(),30);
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

test("First Key unlocks after The summit, with a working hint at each step",()=>{
  const stars=Object.fromEntries(Array.from({length:29},(_,i)=>[i,3]));
  const run=loadGame({stars});
  assert.equal(run("unlocked(30)"),false);
  run("store.stars[29]=3");
  assert.ok(run('unlocked(30) && campaignIndex()===30 && canSelect("panda")'));
  const board=run("puzzle=boardData(campaignRows(levels[30][1],30))");
  assert.equal(board.checkpoints.length,4);
  const solve=run("solution");
  const path=solve(board,[board.start]);
  assert.equal(path.length-1,24);
  assert.ok(path.includes(board.keyCell));
  assert.ok(path.indexOf(board.keyCell)<path.indexOf(board.tiles.indexOf("G")));
  for(let i=1;i<path.length;i++) assert.equal(solve(board,path.slice(0,i))[1],path[i]);
  assert.equal(solve({...board,keyCell:-1},[board.start]),null);
});

test("locked moves do not advance, and undo across the key relocks the gate",()=>{
  const run=loadGame();
  run(`
    puzzle=boardData(levels[30][1]);
    route=[0,1,2,8,14];
    let rejected;
    reject=(text,i)=>{rejected=i;};
    refresh=()=>{};
    playEffect=()=>{};
    move(15);
  `);
  assert.ok(run("rejected===15 && route.length===5 && lockedGate(15)"));
  run("route=[0,6,12,18,24]; move(30)");
  assert.equal(run("lockedGate(15)"),false);
  run("undoStep()");
  assert.equal(run("lockedGate(15)"),true);
  run("move(30); [31,25,26,20,14,15].forEach(move)");
  assert.ok(run("route.at(-1)===15 && lockedFinish(puzzle.end)"));
});

test("Daily Challenge stays on its original 30-level cycle",()=>{
  const run=loadGame();
  const daily=run("dailyLevel");
  for(let i=0;i<240;i++) {
    const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
    assert.equal(daily(day),i*7%30);
  }
});
