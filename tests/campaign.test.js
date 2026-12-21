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
  assert.equal(game.chapters.length,3);
  assert.equal(game.levels.length,30);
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
    assert.equal(game.levelTimeLimit(i),1000*([60,120,180][Math.floor(i/10)]+i%10*[5,6,10][Math.floor(i/10)]));
    game.store.stars[i]=3;
  }
  assert.equal(game.campaignStats().stars,90);
  assert.equal(game.campaignIndex(),29);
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
