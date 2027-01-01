"use strict";

// Hand-authored checkpoints. P links the violet diamonds, O the amber stars.
const mysticPassage = {
  name:"Legendary", title:"Mystic Passage", terrain:"mystic",
  description:"Step through matching portals. Each pair works once.",
  timeSeconds:{base:270,perLevel:10},
  levels:[
    ["First Passage", [
      "S.C.###",
      "#..####",
      "##.CP#D",
      "#####C.",
      "##.C..#",
      "##..#.#",
      "###P..#"
    ]],
    ["Across the Rift", [
      "..C..##",
      ".#...##",
      "C.S#P##",
      "##.####",
      "##..C..",
      "#.C.#.C",
      "P..###D"
    ]],
    ["Twisted Passage", [
      "#.C..##",
      "..#..P#",
      "C...C.#",
      "S####.#",
      "##C..##",
      ".#.#..#",
      "DC.#C.P"
    ]],
    ["The Hidden Route", [
      "..C...C#",
      ".#.###..",
      "....C#.#",
      "##.#.#CP",
      ".#.#S#.#",
      ".C#...C#",
      "..#C##..",
      "P...#.D."
    ]],
    ["The Golden Rift", [
      ".C.S.###",
      "....K..#",
      "C#C##C.#",
      "...#..P#",
      "#D.#.###",
      "..C.G..#",
      "#..#.#..",
      ".C.#.C.P"
    ], "crossing"],
    ["Sealed Passage", [
      "P.C#.L..",
      ".#.#.#..",
      "..GC..#.",
      "#.####.L",
      "#..#..#D",
      "C.C..K.#",
      ".#...C.#",
      "S..C..P#"
    ], "seal"],
    ["Vanishing Crossing", [
      ".T..C.K#",
      "C##.#...",
      ".C##..C#",
      "#..SP#.#",
      "#.C.#..#",
      "..C.#C#D",
      ".#..#..G",
      "PC.#..#."
    ], "trap"],
    ["Fractured Waters", [
      "..C...CP",
      ".#CK..##",
      ".#C#P...",
      "L#T####.",
      ".#...#..",
      ".L.C#..C",
      "#.#.#.#.",
      "DG.C.C#S"
    ], "trap"],
    ["Twin Dimensions", [
      "C..C..#O",
      "...#C.#.",
      ".C.#.#.C",
      "P#..S.#.",
      ".#C..O#C",
      "C..###..",
      "...#.D#.",
      "...PC.C."
    ]],
    ["The Mystic Nexus", [
      "C.T..C.#",
      "..##.#..",
      ".#..KC.#",
      "C.SP#.#O",
      ".#.C.O.C",
      "C.#.L...",
      "..#..##D",
      "P.L...LG"
    ], "trap"]
  ]
};
