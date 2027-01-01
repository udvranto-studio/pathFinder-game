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

function unlocked(i) {
  if(i===0) return true;
  if(!store.stars[i-1]) return false;
  // Migrated portal wins cannot open later nodes across a gap in the campaign.
  return levelInfo[i]?.chapter!==mysticPassage || i<=campaignIndex();
}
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

// Old campaign scores in reused slots must not pre-clear a new chapter.
function archiveLegacyScores(version,first,last) {
  if(store[version]) return;

  const previous={stars:{},bestTimes:{}};
  for(const field of ["stars","bestTimes"]) {
    for(let i=first-1;i<last;i++) {
      if(store[field][i]===undefined) continue;
      previous[field][i]=store[field][i];
      delete store[field][i];
    }
  }
  store[version]={previous};
  return true;
}

function restoreProgress() {
  store.bestTimes ??= {};
  let changed=archiveLegacyScores("lostGatesV1",32,40);
  changed=archiveLegacyScores("tidalBridgesV1",41,50) || changed;
  if(!store.campaign70V1) {
    // Only saves already marked by the portal release own slots 50–59.
    // Archive older campaigns at both ranges before moving any records.
    archiveLegacyScores("mysticPassageV1",51,60);
    archiveLegacyScores("campaign70V1",61,70);
    for(const field of ["stars","bestTimes"]) {
      for(let i=50;i<60;i++) {
        if(store[field][i]===undefined) continue;
        store[field][i+10]=store[field][i];
        delete store[field][i];
      }
    }
    changed=true;
  }
  // Keep earned progress and preferences, but discard unfinished attempts from older saves.
  if("drafts" in store || "draftRemaining" in store) {
    delete store.drafts;
    delete store.draftRemaining;
    changed=true;
  }
  if(changed) save();
}
