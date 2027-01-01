// Optional. Run with Playwright and its Chromium binary installed.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");

// Exercise both board sizes and every portal puzzle with a marked tile.
async function checkObstacles(page) {
  const run=source=>page.evaluate(source);
  for(const kit of await run("Object.keys(kits)")) {
    for(const level of [40,41,50,60,67,68,70]) {
      const label=kit+" level "+level;
      const states=await page.evaluate(({kit,level})=>{
        store.character=kit;
        document.documentElement.classList.toggle("contrast",level===50);
        start(level-1);
        const tile=main.querySelector(".marked"), surface=tile.querySelector(".obstacle-surface");
        const posts=[...tile.querySelectorAll(".corner-posts i")];
        const wall=main.querySelector(".cell.block"), normal=main.querySelector('.cell:not(.block,.marked,.path,.target,.checkpoint,.gate-tile,.key-tile,.portal)');
        const rect=tile.getBoundingClientRect(), size=normal.getBoundingClientRect();
        const equal=(a,b,keys)=>keys.every(k=>getComputedStyle(a)[k]===getComputedStyle(b)[k]);
        const open=()=>tile.ariaDisabled==="false" && tile.ariaLabel.includes("Marked tile, walkable") &&
          getComputedStyle(surface).opacity==="0" && getComputedStyle(posts[0].parentElement).opacity==="1" &&
          !main.querySelector(".gate-tile .open");
        const initial=open() && Math.abs(rect.width-size.width)<1 && Math.abs(rect.height-size.height)<1 &&
          posts.length===4 && posts.every((post,i)=>{
            const r=post.getBoundingClientRect(), x=(r.x-rect.x)/rect.width, y=(r.y-rect.y)/rect.height;
            return r.width>=.07*rect.width && r.width<=.1*rect.width &&
              (i%2 ? x>.75 && x<.9 : x>.05 && x<.15) && (i<2 ? y>.05 && y<.15 : y>.75 && y<.9);
          });
        const path=solution(puzzle,route);
        for(let j=1;j<path.length && !route.includes(puzzle.keyCell);j++) {
          move(path[j]);
          if(puzzle.links.has(path[j])) j++;
        }
        const atKey=route.join(), art=surface.querySelector(".mark"), reference=wall.querySelector(".mark");
        const active=tile.ariaDisabled==="true" && tile.ariaLabel.includes(currentKit().items[1]) &&
          tile.classList.contains("path") && main.querySelector(".gate-tile .open")!==null &&
          getComputedStyle(surface).opacity==="1" && getComputedStyle(art).transform==="none" &&
          getComputedStyle(posts[0].parentElement).opacity==="0" &&
          equal(art,reference,["backgroundImage","backgroundSize","backgroundPosition","filter"]) &&
          Math.abs(art.getBoundingClientRect().width-reference.getBoundingClientRect().width)<1 &&
          equal(surface,wall,["backgroundColor"]) &&
          Number(getComputedStyle(surface).zIndex)>Number(getComputedStyle(main.querySelector(".segment")).zIndex) &&
          tile.getAnimations({subtree:true}).length===0;
        move(solution(puzzle,route)[1]);
        undoStep();
        const retained=tile.ariaDisabled==="true" && route.join()===atKey;
        undoStep();
        const reopened=open() && tile.classList.contains("path");
        move(puzzle.keyCell);
        resetRoute();
        return {initial,active,retained,reopened,reset:open() && !tile.classList.contains("path")};
      },{kit,level});
      assert.deepEqual(states,{initial:true,active:true,retained:true,reopened:true,reset:true},label);
    }
  }
  await run('document.documentElement.classList.remove("contrast")');
}

async function check(browser,mobile) {
  const page=await browser.newPage({
    viewport:mobile?{width:360,height:780}:{width:1366,height:900},
    hasTouch:mobile,isMobile:mobile
  });
  const errors=[];
  page.on("console",msg=>{if(msg.type()==="error") errors.push(msg.text());});
  page.on("pageerror",e=>errors.push(e.message));
  page.on("requestfailed",r=>errors.push([r.url(),r.failure().errorText]));
  await page.goto(process.env.PF_URL || pathToFileURL("index.html").href);
  const run=source=>page.evaluate(source);
  // Simulate a portal-era player in this page's isolated browser context.
  await run(`for(let i=0;i<52;i++) store.stars[i]=3;
    store.bestTimes[50]=12345;
    delete store.campaign70V1;
    store.sound=false; save()`);
  await page.reload();
  assert.ok(await run("store.bestTimes[60]===12345 && !store.stars[50] && !unlocked(62)"));
  await run('show("levels")');
  page.setDefaultTimeout(4000);
  const fit=async()=>assert.ok(await run("document.documentElement.scrollWidth<=innerWidth"));
  await fit();
  assert.equal(await page.locator(".coast-jump").count(),6);
  for(const j of [4,5]) {
    await page.click('.coast-jump[data-map-chapter="'+j+'"]');
    await page.waitForFunction(j=>{
      const title=document.querySelector("#coast-chapter-"+j);
      return document.activeElement===title && Math.abs(title.getBoundingClientRect().top)<innerHeight/3;
    },j);
  }
  assert.ok(await run(`(()=>{
    const region=document.querySelectorAll(".coast-region")[4];
    const box=region.querySelector(".coast-stops").getBoundingClientRect();
    const buttons=[...region.querySelectorAll(".coast-stop button")];
    const d=region.querySelector(".coast-line-trail").getAttribute("d");
    let bottom=box.top;
    return buttons.length===20 && !/undefined|NaN/.test(d) && d.split(" C ").length===22 &&
      buttons.every((el,i)=>{
        const r=el.getBoundingClientRect(), gap=r.top-bottom;
        bottom=r.bottom;
        return Number(el.dataset.level)===40+i && gap>0 && r.bottom<=box.bottom &&
          r.left>=box.left && r.right<=box.right;
      });
  })()`));
  await page.click(".daily-cta",{force:true});
  assert.ok(await run("dailyDate===dateKey()"));
  await page.click(".back");
  await page.click("#hero-play",{force:true});
  assert.equal(await run("levelIndex"),50);
  await page.click("#hint");
  assert.ok(await run("hint>=0"));
  await run(`const trail=solution(puzzle,route);
    for(const i of trail.slice(1,trail.indexOf(puzzle.keyCell))) move(i)`);
  assert.ok(await run('!!main.querySelector(".checkpoint.path")'));
  await run("move(puzzle.keyCell)");
  assert.ok(await run(`main.querySelector(".marked").ariaDisabled==="true" &&
    main.querySelector(".key-tile.path") && !!main.querySelector(".wood-gate.open")`));
  await page.waitForFunction('getComputedStyle(main.querySelector(".key-tile .mark")).opacity==="0"');
  const raised='getComputedStyle(main.querySelector(".marked .mark")).transform==="none"';
  await page.waitForFunction(raised);
  await page.locator(".marked").hover();
  assert.ok(await run('!main.querySelector(".blocked-cross")'));
  if(mobile) await page.tap(".marked",{force:true});
  else await page.click(".marked",{force:true});
  assert.ok(await run('!!main.querySelector(".marked .blocked-cross") && document.activeElement===main.querySelector(".avatar").parentElement'));
  await page.click("#hint");
  assert.ok(await run(raised+' && !main.querySelector(".marked .mark").getAnimations().length'));
  await page.click("#undo");
  assert.ok(await run('main.querySelector(".marked").ariaDisabled==="false"'));
  await page.waitForFunction('getComputedStyle(main.querySelector(".corner-posts")).opacity==="1"');
  await run("move(puzzle.keyCell)");
  await page.waitForFunction('main.querySelector(".marked .mark").getAnimations().some(a=>a.currentTime>130)');
  await page.keyboard.press("Backspace");
  await run("move(puzzle.keyCell)");
  await page.waitForFunction(raised);
  await page.click("#undo-all");
  assert.ok(await run("route.length===1 && remainingTime()<levelTimeLimitMs"));
  await run(`for(const i of solution(puzzle,route).slice(1)) { move(i); if(i===puzzle.keyCell) break; }`);
  await page.click("#restart");
  await page.waitForFunction('getComputedStyle(main.querySelector(".corner-posts")).opacity==="1"');
  assert.ok(await run('route.length===1 && hint===-1 && main.querySelector(".marked").ariaDisabled==="false"'));
  await page.emulateMedia({reducedMotion:"reduce"});
  // An early key also blocks an unvisited tile. Retrace using the keyboard.
  const back=await run(`start(51); move(puzzle.keyCell);
    const delta=puzzle.start-puzzle.keyCell;
    delta===1?"ArrowRight":delta===-1?"ArrowLeft":delta>0?"ArrowDown":"ArrowUp"`);
  assert.ok(await run(`!!main.querySelector('.marked:not(.path)[aria-disabled="true"]')`));
  await page.keyboard.press(back);
  assert.ok(await run('route.length===1 && main.querySelector(".marked").ariaDisabled==="false"'));
  for(const index of [39,49,59,68]) {
    await run(`for(let i=0;i<${index};i++) store.stars[i]=3;
      start(${index})`);
    await run('main.querySelector(".avatar").decode()');
    await run(`for(let m=0;m<64 && screen==="game";m++) move(solution(puzzle,route)[1])`);
    assert.ok(await run('screen==="complete" && result.stars===3'));
    await page.click('.completion [data-level]');
    assert.equal(await run("levelIndex"),index+1);
    await run('main.querySelector(".avatar").decode()');
    if(index===59) assert.ok(await run('main.textContent.includes("Enter a diamond portal")'));
    await fit();
  }
  await page.reload();
  assert.ok(await run("campaignIndex()===69 && store.bestTimes[59]>=0"));
  await page.emulateMedia({reducedMotion:"no-preference"});
  await run(`window.setupJump=()=>{
    start(60);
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
  await checkObstacles(page);
  const times=await run(`levels.slice(50).map(([,rows])=>{
    const b=boardData(rows), t=performance.now();
    solution(b,[b.start]);
    return performance.now()-t;
  })`);
  console.log(mobile?"Mobile":"Desktop","solver ms",times.map(Math.round));
  const hints=await run(`levels.slice(50,60).map(([,rows])=>{
    const b=boardData(rows), path=solution(b,[b.start]);
    let worst=0;
    for(let k=2;k<path.length;k++) {
      const start=performance.now();
      if(!solution(b,path.slice(0,k))) throw Error("Missing hint");
      worst=Math.max(worst,performance.now()-start);
    }
    return worst;
  })`);
  console.log("Slowest intermediate hint (ms)",Math.max(...hints).toFixed(1));
  await run("start(69)");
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
