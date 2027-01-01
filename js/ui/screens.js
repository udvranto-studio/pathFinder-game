"use strict";

function show(next) {
  cancelPortal();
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
      <li>Keys open gates and sealed items. Cross the tile with four dark posts before picking up the key. An obstacle rises there when you collect it.</li>
      <li>Enter either matching diamond or star portal to jump once per pair. Both tiles count as visited in one move. Start a new drag at the exit. Undo restores the pair.</li>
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
    const terrain=dailyDate?"reef":levelInfo[levelIndex].chapter.terrain;
    const bestTime=store.bestTimes[dailyDate||levelIndex];
    const stars=(dailyDate?store.daily[dailyDate]:store.stars[levelIndex])||0;
    const badge=dailyDate?dailyDate:"Level "+(levelIndex+1)+" · "+levelInfo[levelIndex].chapter.name;
    main.innerHTML=`<section class="game game-layout${puzzle.keyCell>=0 || puzzle.links.size?" key-level":""}">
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
          ${puzzle.keyCell>=0?`<div class="stat-chip">
            <span class="gold-key" aria-hidden="true"></span>
            <span class="sr-only">Keys collected</span>
            <strong><span id="key-count">0</span>/1</strong>
          </div>`:""}
        </div>
        ${puzzle.links.size?`<section class="key-guide portal-guide">
          <h2>Teleport portals</h2>
          <p>Enter either matching portal to jump once per pair.</p>
          <div class="pairs" role="status">
            <span>◆ Purple <b id="pair-P"></b></span>
            ${puzzle.links.size>2?'<span>★ Orange <b id="pair-O"></b></span>':""}
          </div>
          ${puzzle.keyCell>=0?'<p id="gate-status" role="status"></p>':""}
        </section>`:puzzle.keyCell>=0?`<section class="key-guide">
          <div><h2>Key &amp; Lock</h2><p id="gate-status" role="status"></p></div>
          <div class="gate-demo" aria-hidden="true">
            <span>${gateArt()}Locked</span>→<span>${gateArt(true)}Unlocked</span>
          </div>
        </section>`:""}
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
    if(!dailyDate && levelInfo[levelIndex].chapter===mysticPassage && levelInfo[levelIndex].step===0) updateStatus("Enter a diamond portal to jump to its twin. Start a new drag at the exit.");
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
