"use strict";

let remainingMs=0,levelTimeLimitMs=60000,timerStartedAt=0,timerInterval=null;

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
