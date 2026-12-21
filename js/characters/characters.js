"use strict";

const kits = {
  turtle:  {name:"Turtle",  at:0,  items:["Diamond","Hill","Portal"], terrain:"Sandy ground"},
  penguin: {name:"Penguin", at:0,  items:["Fish","Iceberg","Igloo"], terrain:"Snow"},
  camel:   {name:"Camel",   at:10, items:["Water","Cactus","Oasis"], terrain:"Desert sand"},
  rabbit:  {name:"Rabbit",  at:20, items:["Carrot","Stump","Burrow"], terrain:"Forest trail"},
  panda:   {name:"Panda",   at:30, items:["Bamboo","Boulder","Hut"], terrain:"Bamboo trail"}
};

function canSelect(id) {
  return Object.hasOwn(kits,id) && campaignStats().total>=kits[id].at;
}
if(!canSelect(store.character)) store.character="turtle";
const currentKit=()=>kits[store.character];
function characterCard(id) {
  const kit=kits[id], active=store.character===id, locked=!canSelect(id);
  const label=locked?"🔒 Locked":active?"✓ Selected":"Select";
  return `<button type="button" class="kit" data-kit="${id}" aria-pressed="${active}" ${locked?"disabled":""}>
    <span class="kit-scene" aria-hidden="true"></span>
    <span class="kit-title">${kit.name}<span class="choice">${label}</span></span>
    <span class="kit-items">${kit.items.map(item=>"<span>"+item+"</span>").join("")}</span>
    ${locked?`<span class="kit-progress">${campaignStats().total} / ${kit.at} levels complete
      <progress value="${campaignStats().total}" max="${kit.at}" aria-label="Unlock ${kit.name}"></progress></span>`:""}
  </button>`;
}
