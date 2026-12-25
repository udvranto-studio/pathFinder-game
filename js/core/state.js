"use strict";

const storageKey = "pathfinder-web-v1";
const main = document.querySelector("#main");
const mast = document.querySelector(".mast");
let store = {stars:{},daily:{},sound:true,contrast:false,bestTimes:{}};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) store = {...store,...saved};
} catch {}

let screen = "home", puzzle, levelIndex, dailyDate, route, hint, optimal, result, drag;

const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
document.documentElement.classList.toggle("contrast",store.contrast);

function save() {
  try {localStorage.setItem(storageKey,JSON.stringify(store)); return true;}
  catch {return false;}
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

function fastestBestTime() {
  const times=Object.values(store.bestTimes).filter(v=>Number.isFinite(v));
  return times.length ? formatTime(Math.min(...times)) : "—";
}

function restoreProgress() {
  store.bestTimes ??= {};
  // Older campaigns reused slots 32–40. Keep their records separately so
  // they cannot pre-clear the new puzzles. First Key retains its progress.
  if(!store.lostGatesV1) {
    const previous={stars:{},bestTimes:{}};
    for(const field of ["stars","bestTimes"]) {
      for(let i=31;i<40;i++) {
        if(store[field][i]===undefined) continue;
        previous[field][i]=store[field][i];
        delete store[field][i];
      }
    }
    store.lostGatesV1={previous};
    save();
  }
  // Keep earned progress and preferences, but discard unfinished attempts from older saves.
  if("drafts" in store || "draftRemaining" in store) {
    delete store.drafts;
    delete store.draftRemaining;
    save();
  }
}
