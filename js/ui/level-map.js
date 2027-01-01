"use strict";

function menuActions() {
  const progress=campaignStats();
  const nextIndex=campaignIndex();
  const nextLevelTitle=levels[nextIndex][0];
  const isFinished=progress.total===levels.length;
  const isContinuing=!isFinished && progress.total>0;
  const playHeading=isFinished?"Replay Finale":isContinuing?"Continue":"Play Now";
  const playSub=isFinished?`All ${levels.length} levels unlocked`:"Level "+String(nextIndex+1).padStart(2,"0")+" · "+nextLevelTitle;
  const day=dateKey(), solvedToday=!!store.daily[day], dayStreak=streak();
  const bestRecord=fastestBestTime();
  const pct=Math.round((progress.total/levels.length)*100);
  return `<div class="map-actions">
    <div class="cta-cluster">
      <button type="button" id="hero-play" class="play-cta" data-level="${nextIndex}">
        <span aria-hidden="true">▶</span>
        <span>${playHeading}<small>${playSub}</small></span>
      </button>
      <button type="button" class="daily-cta" data-go="daily">
        <span aria-hidden="true">☀</span>
        <span>Daily Challenge<small>${solvedToday?"Solved · "+dayStreak+"-day streak":dayStreak?dayStreak+"-day streak active":"New puzzle today"}</small></span>
      </button>
    </div>

    <details class="map-progress"${window.matchMedia("(max-width: 690px)").matches?"":" open"}>
      <summary>Progress &amp; records</summary>
      <section class="hud-strip" aria-label="Player progress summary">
        <button type="button" class="hud-card" data-map-chapter="${levelInfo[nextIndex].chapterIndex}">
          <span class="hud-ico mint" aria-hidden="true">★</span>
          <span class="hud-meta">
            <span>Campaign Progress</span>
            <strong>${progress.total} / ${levels.length} Levels · ${progress.stars} ★</strong>
            <small>${pct}% cleared across ${chapters.length} chapters</small>
            <span class="mini-meter" aria-hidden="true"><i style="width:${pct}%"></i></span>
          </span>
        </button>
        <button type="button" class="hud-card" data-go="daily">
          <span class="hud-ico gold" aria-hidden="true">☀</span>
          <span class="hud-meta">
            <span>Daily Tide Quest</span>
            <strong>${solvedToday?"Completed Today":"Ready to Play"}</strong>
            <small>${dayStreak?dayStreak+"-day active streak":"Start your daily streak today"}</small>
          </span>
        </button>
        <button type="button" class="hud-card" data-level="${nextIndex}">
          <span class="hud-ico aqua" aria-hidden="true">⏱</span>
          <span class="hud-meta">
            <span>Speedrun &amp; Records</span>
            <strong>Best Time: ${bestRecord}</strong>
            <small>Next: ${nextLevelTitle}</small>
          </span>
        </button>
      </section>
    </details>
  </div>`;
}

function coastalMap(nextIndex) {
  const bends=[34,64,73,53,27,36,65,73,55,33,28,51,72,62];
  return chapters.map((chapter,chapterIndex)=>{
    const firstLevel=levelInfo.findIndex(info=>info.chapterIndex===chapterIndex);
    const spacing=82, height=116+spacing*(chapter.levels.length-1);
    const stops=chapter.levels.map((level,j)=>({
      level,
      i:firstLevel+j,
      x:chapter.levels.length===1?50:bends[j%bends.length],
      y:100*(58+j*spacing)/height
    }));
    const points=[{x:50,y:0},...stops,{x:50,y:100}];
    const line=points.slice(1).reduce((path,{x,y},i)=>{
      const previous=points[i], mid=(previous.y+y)/2;
      return path+` C ${previous.x} ${mid}, ${x} ${mid}, ${x} ${y}`;
    },"M 50 0");
    return `<section class="coast-region" aria-labelledby="coast-chapter-${chapterIndex}">
      <header class="coast-region-head">
        <h2 id="coast-chapter-${chapterIndex}" tabindex="-1">${chapter.title}</h2>
        <p>${chapter.name} · ${chapter.description}</p>
        <p>${formatTime(levelTimeLimit(firstLevel))}${stops.length>1?"–"+formatTime(levelTimeLimit(firstLevel+stops.length-1)):""} per level</p>
      </header>
      <div class="coast-stops" style="height:${height}px">
        <svg class="coast-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path class="coast-line-shadow" d="${line}"></path>
          <path class="coast-line-trail" d="${line}"></path>
        </svg>
        ${stops.map(({level,i,x,y})=>{
          const open=unlocked(i), stars=open ? store.stars[i]||0 : 0;
          const next=i===nextIndex && open && !stars;
          const state=stars?stars+" of 3 stars":open?(next?"Next":"Play"):"Locked";
          return `<div class="coast-stop" style="--x:${x}%;--y:${y}%">
            <button type="button" class="${stars?"cleared":next?"next-stop":""}" data-level="${i}" ${open?"":"disabled"}
              aria-label="Level ${i+1}, ${level[0]}, ${state}">
              ${String(i+1).padStart(2,"0")}<small>${stars?starText(stars):state}</small>
            </button>
          </div>`;
        }).join("")}
      </div>
    </section>`;
  }).join("");
}
