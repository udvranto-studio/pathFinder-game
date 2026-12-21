"use strict";

function launchFireworks(panel) {
  if(reducedMotion?.matches) return;
  const layer=document.createElement("div");
  layer.className="fireworks";
  layer.setAttribute("aria-hidden","true");
  panel.prepend(layer);
  const radius=Math.min(96,panel.clientWidth*.16);
  const bursts=[
    [16,32,200,"#65ffcf"],[84,24,470,"#ffcf60"],
    [12,52,850,"#ff8da8"],[87,49,1120,"#7be8ff"],
    [23,15,1440,"#ffe083"],[76,15,1510,"#8bffcf"]
  ];
  for(const [x,y,delay,color] of bursts) {
    for(let i=0;i<18;i++) {
      const angle=i*Math.PI/9;
      const reach=radius*(i%2 ? .62 : 1);
      const ray=document.createElement("i");
      ray.style.left=x+"%";
      ray.style.top=y+"%";
      ray.style.color=i%5===0?"#fff":color;
      layer.append(ray);
      // Spread quickly, slow down, then fall as the glow fades.
      const frame=(distance,drop,scale,opacity)=>({
        transform:`translate(${Math.cos(angle)*reach*distance}px,${Math.sin(angle)*reach*distance+radius*drop}px) rotate(${angle}rad) scale(${scale})`,
        opacity
      });
      ray.animate([
        frame(0,0,.25,0),
        {...frame(.32,0,1,1),offset:.12},
        {...frame(.83,.07,.75,.98),offset:.45},
        frame(1,.41,.12,0)
      ],{duration:950,delay,fill:"both"});
    }
  }
  setTimeout(()=>layer.remove(),2600);
}
function rewardStars(count) {
  return [...starText(count)].map((star,i)=>
    `<span aria-hidden="true" class="${i<count?"earned":"empty"}" style="--order:${i}">${star}</span>`
  ).join("");
}
function starText(count) {return "★".repeat(count)+"☆".repeat(3-count);}

function spawnSparks(el, count=8) {
  if(!el || reducedMotion?.matches) return;
  const rect=el.getBoundingClientRect();
  const colors=["#6af7bc","#ffd87d","#7de4f2","#ffffff"];
  for(let k=0;k<count;k++) {
    const dot=document.createElement("span");
    dot.className="spark-dot";
    const angle=(Math.PI*2*k)/count+(Math.random()-.5)*.45;
    const dist=26+Math.random()*34;
    dot.style.left=rect.left+rect.width*(0.2+Math.random()*0.6)+"px";
    dot.style.top=rect.top+rect.height*(0.2+Math.random()*0.6)+"px";
    dot.style.background=colors[k%colors.length];
    dot.style.setProperty("--sx",Math.round(Math.cos(angle)*dist)+"px");
    dot.style.setProperty("--sy",Math.round(Math.sin(angle)*dist-10)+"px");
    document.body.append(dot);
    dot.addEventListener("animationend",()=>dot.remove(),{once:true});
  }
}

function flashBlockedCell(cell) {
  cell.querySelector(".blocked-cross")?.remove();
  const cross=document.createElement("span");
  cross.className="blocked-cross";
  cross.setAttribute("aria-hidden","true");
  cell.append(cross);
  setTimeout(()=>cross.remove(),700);
}

const checkpointFlights=new Map();
function pulseCheckpointCount() {
  const count=main.querySelector(".checkpoint-count");
  count.animate([
    {transform:"scale(1)"},
    {transform:"scale(1.06)",boxShadow:"0 0 16px #ffd87daa",borderColor:"#ffd87d",offset:.35},
    {transform:"scale(1)"}
  ],{duration:480,easing:"ease-out"});
}

function renderCollected() {
  // Credit items on arrival and deduct them as soon as they leave the counter.
  document.querySelector("#collected").textContent=puzzle.checkpoints.filter(
    i=>route.includes(i) && !checkpointFlights.has(i)
  ).length;
}
function clearCheckpointFlights() {
  for(const {animation,sprite,cell} of checkpointFlights.values()) {
    animation.cancel();
    sprite.remove();
    cell.classList.remove("in-flight");
  }
  checkpointFlights.clear();
}
function flyCheckpoint(i,collecting,delay=0) {
  const active=checkpointFlights.get(i);
  if(active) {
    active.animation.reverse();
    return;
  }
  const cell=main.querySelector('[data-i="'+i+'"]');
  const mark=cell.querySelector(".mark");
  const counter=main.querySelector(".checkpoint-count .piece-1");
  if(reducedMotion?.matches || !mark.animate) return;

  const a=mark.getBoundingClientRect(), b=counter.getBoundingClientRect();
  if(!a.width || !b.width) return;
  const dx=b.left+b.width/2-a.left-a.width/2;
  const dy=b.top+b.height/2-a.top-a.height/2;
  const lift=Math.min(28,Math.max(12,a.height*.32));
  const sprite=document.createElement("span");
  sprite.className="checkpoint-flight";
  sprite.setAttribute("aria-hidden","true");
  Object.assign(sprite.style,{
    left:a.left+window.scrollX+"px",top:a.top+window.scrollY+"px",
    width:a.width+"px",height:a.height+"px",
    backgroundImage:getComputedStyle(mark).backgroundImage
  });
  main.append(sprite);
  cell.classList.add("in-flight");

  // Lift at full size, then fly straight to the counter. Undo reverses both phases.
  const liftMs=420, travelMs=240, duration=liftMs+travelMs;
  const frames=[
    {transform:"translate(0px,0px) scale(1)",opacity:1,easing:"ease-in-out"},
    {transform:`translate(0px,${-lift}px) scale(1)`,opacity:1,
      offset:liftMs/duration,easing:"cubic-bezier(.35,0,.85,.65)"},
    {transform:`translate(${dx}px,${dy}px) scale(.2)`,opacity:0}
  ];
  const animation=sprite.animate(frames,{
    duration,delay,direction:collecting?"normal":"reverse",fill:"both"
  });
  checkpointFlights.set(i,{animation,sprite,cell});
  animation.onfinish=()=>{
    if(checkpointFlights.get(i)?.animation!==animation) return;
    checkpointFlights.delete(i);
    sprite.remove();
    cell.classList.remove("in-flight");
    renderCollected();
    if(route.includes(i)) pulseCheckpointCount();
  };
}
