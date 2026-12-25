"use strict";

// K is the reusable key, G is the gate. Checkpoints are separate from the key.
const lostGates = {
  name:"Expert", title:"The Lost Gates", description:"Find the golden key to open the gate.",
  terrain:"deep",
  timeSeconds: { base:270, perLevel:0 },
  checkpoints: { base:4, every:1 },
  levels: [
    ["First Key", [
      "S..#C.",
      "..C#..",
      "...G..",
      "C#.#.C",
      "...##.",
      "K.###D"
    ]]
  ]
};
