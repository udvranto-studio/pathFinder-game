"use strict";

const deepTerrain = {
  name:"Hard", title:"Deep Terrain", description:"Dense routes, many checkpoints, and dead ends demand focus.",
  terrain:"deep",
  timeSeconds: { base:180, perLevel:10 },
  checkpoints: { base:4, every:3 },
  levels: [
    ["Crossroads", ["S..#..", ".#...C", ".#.#..", "C...#.", ".###..", ".....D"]],
    ["The long way", ["S.....", ".###.C", ".C.#..", "##.#..", "...#C.", ".#...D"]],
    ["Switchbacks", ["S.#..C", "....#.", "#.....", "C.###.", ".#....", "...#.D"]],
    ["Canyon walls", ["S.....", "..##C.", "....#.", ".##.#C", "C...#.", "###..D"]],
    ["Out and back", ["S.....", "###.#C", "C...#.", ".##...", "....C.", ".#...D"]],
    ["Fault lines", ["S..#C.", ".#....", ".###..", "C...#.", ".##...", "..C..D"]],
    ["Triple turn", ["S....C", ".####.", "C...#.", ".#....", ".#C...", "...#.D"]],
    ["Long shadows", ["S.#..C", "...#..", "#.C#..", "...#..", ".##..C", ".....D"]],
    ["Deep passage", ["S....C", "..##..", ".C#.#.", "....#.", ".#.#C.", "C....D"]],
    ["The summit", ["S..#.C", ".#....", ".#.#..", "C...#C", ".##...", "C....D"]]
  ]
};
