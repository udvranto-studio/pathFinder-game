"use strict";

// K opens G and sealed checkpoints (L), but blocks the marked tile (T).
const lostGates = {
  name:"Expert", title:"The Lost Gates", description:"Keys open gates and sealed checkpoints. Watch for four posts in the final puzzle.",
  terrain:"deep",
  timeSeconds: { base:270, perLevel:0 },
  checkpoints: { base:4, every:1 },
  levels: [
    ["First Key", [
      "S.....",
      "...C##",
      ".C.G..",
      ".##.#.",
      "C.#.#C",
      "K....D"
    ], "crossing"],
    ["Crossed Paths", [
      "##S...",
      "....#.",
      ".#.GDC",
      ".C#C.#",
      "...KC.",
      "..C##."
    ], "crossing"],
    ["Two Shores", [
      "D...#.#",
      "..#CK..",
      "#.#.##.",
      "#G.C#..",
      "#.#.C..",
      ".CCC#S.",
      "......."
    ], "crossing"],
    ["The Shortcut", [
      "SC..##",
      "..C#.C",
      "..##C.",
      "#.KG..",
      "#.#...",
      ".....D"
    ], "shortcut"],
    ["Hidden Passage", [
      ".#...##",
      "S..#C..",
      ".C##...",
      "C.#.#K.",
      "CC...G.",
      "#D.#...",
      "....#.#"
    ], "shortcut"],
    ["Long Way Around", [
      "C.C...C",
      "..####C",
      "#..GK..",
      "#S.C...",
      ".C.#...",
      "#.#..#.",
      "#....#D"
    ], "shortcut"],
    ["Sealed Treasure", [
      "...C.#",
      "#..#.#",
      "S.#..C",
      "..##..",
      "C..DL.",
      "CK..#."
    ], "seal"],
    ["Twin Seals", [
      ".#..###",
      ".#C.L.#",
      ".CL...#",
      "#....D.",
      ".S.#..K",
      "#.C..#.",
      "##.#.C."
    ], "seal"],
    ["Triple Lock", [
      "#..#.C.",
      "#..#.L#",
      "...L..D",
      "....###",
      "L.#KCC#",
      "##.#..C",
      "##S...."
    ], "seal"],
    ["The Gatekeeper", [
      "..##D#.",
      "#.#.C#.",
      ".CCG...",
      "C.K..#.",
      "..CS##C",
      ".#..T..",
      ".C..##."
    ], "trap"]
  ]
};
