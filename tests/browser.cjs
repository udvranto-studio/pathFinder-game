// Optional. Run with Playwright and its Chromium binary installed.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");

async function check(browser,mobile) {
  const page=await browser.newPage({
    viewport:mobile?{width:360,height:780}:{width:1366,height:900},
    hasTouch:mobile,isMobile:mobile
  });
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("requestfailed",r=>errors.push(r.url()));
  await page.goto(pathToFileURL("index.html").href);
  const run=source=>page.evaluate(source);
  await run(`for(let i=0;i<50;i++) store.stars[i]=3;
    store.sound=false; show("levels")`);
  page.setDefaultTimeout(4000);
  await page.click("#hero-play",{force:true});
  assert.equal(await run("levelIndex"),50);
  const fit=async()=>assert.ok(await run("document.documentElement.scrollWidth<=innerWidth"));
  await fit();
  await run(`window.setupJump=()=>{
    start(50);
    const path=solution(puzzle,route);
    const at=path.findIndex(i=>puzzle.links.has(i));
    for(const i of path.slice(1,at)) move(i);
    const entry=path[at],delta=entry-route.at(-1);
    return {entry,exit:path[at+1],prev:route.at(-1),key:delta===1?"ArrowRight":delta===-1?"ArrowLeft":delta>0?"ArrowDown":"ArrowUp"};
  }`);
  const {entry,exit,prev,key}=await run("setupJump()");
  const point=async i=>{
    const {x,y,width,height}=await page.locator('[data-i="'+i+'"]').boundingBox();
    return {x:x+width/2,y:y+height/2};
  };
  const a=await point(prev),b=await point(entry),c=await point(exit);
  if(mobile) {
    const session=await page.context().newCDPSession(page);
    for(const [type,touchPoints] of [["touchStart",[a]],["touchMove",[b]],["touchMove",[c]],["touchEnd",[]]]) {
      await session.send("Input.dispatchTouchEvent",{type,touchPoints});
    }
  } else {
    await page.mouse.move(a.x,a.y);
    await page.mouse.down();
    await page.mouse.move(b.x,b.y,{steps:4});
    await page.mouse.move(c.x,c.y);
    await page.mouse.up();
  }
  assert.ok(await run("!!portalFlight && drag===null"));
  await page.keyboard.press(key);
  await page.waitForFunction("!portalFlight");
  assert.equal(await run("route.at(-1)"),exit);
  assert.ok(await run('document.activeElement===main.querySelector(".avatar").parentElement'));
  assert.ok(await run('main.querySelectorAll(".segment").length===Number(document.querySelector("#moves").textContent)'));
  await page.keyboard.press("Backspace");
  assert.ok(await run("portalFlight.reverse"));
  await page.waitForFunction("!portalFlight");
  assert.equal(await run("route.at(-1)"),prev);
  if(mobile) await page.touchscreen.tap(b.x,b.y);
  else await page.mouse.click(b.x,b.y);
  assert.ok(await run("!!portalFlight"));
  await page.click("#restart");
  assert.ok(await run("!portalFlight && route.length===1"));
  await run("setupJump()");
  await page.keyboard.down(key);
  await page.keyboard.down(key);
  await page.keyboard.up(key);
  assert.ok(await run("!!portalFlight"));
  await page.click(".back");
  assert.ok(await run('screen==="levels" && !portalFlight'));
  await run("setupJump()");
  await page.keyboard.press({ArrowRight:"d",ArrowLeft:"a",ArrowUp:"w",ArrowDown:"s"}[key]);
  assert.ok(await run("!!portalFlight"));
  await run("remainingMs=1");
  await page.waitForFunction('screen==="timeout"');
  assert.ok(await run("!portalFlight && !audio"));
  await page.click("#hud-sound");
  await run("setupJump()");
  await page.click("#hint");
  assert.equal(await run("hint"),entry);
  await page.keyboard.press(key);
  await page.waitForFunction("!portalFlight");
  assert.ok(await run('lastEffectTimes.has("descend") && lastEffectTimes.has("emerge")'));
  await page.click("#hint");
  assert.ok(await run("neighbors(route.at(-1),puzzle.n).includes(hint)"));
  await page.click("#undo");
  await page.waitForFunction("!portalFlight");
  assert.ok(await run('lastEffectTimes.has("rewind")'));
  await page.emulateMedia({reducedMotion:"reduce"});
  for(const kit of ["turtle","penguin","camel","rabbit","panda"]) {
    await run(`store.character="${kit}"; setupJump(); move(${entry})`);
    assert.ok(await run(`!portalFlight && route.at(-1)===${exit} && getComputedStyle(main.querySelector(".avatar")).content.includes("data:image") && main.querySelector(".island-stage").dataset.kit==="${kit}"`),kit);
    await page.click("#undo-all");
    assert.ok(await run("route.length===1 && !main.querySelector('.portal.path')"));
  }
  const times=await run(`levels.slice(50).map(([,rows])=>{
    const b=boardData(rows), t=performance.now();
    solution(b,[b.start]);
    return performance.now()-t;
  })`);
  console.log(mobile?"Mobile":"Desktop","solver ms",times.map(Math.round));
  await run("start(59)");
  await fit();
  if(process.env.PF_SCREEN) await page.screenshot({path:process.env.PF_SCREEN+(mobile?"mobile":"desktop")+".png",fullPage:true});
  await run(`for(let i=0;i<40 && screen==="game";i++) move(solution(puzzle,route)[1])`);
  assert.ok(await run('screen==="complete" && result.moves===40 && result.stars===3'));
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch();
  try {
    await check(browser,false);
    await check(browser,true);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
