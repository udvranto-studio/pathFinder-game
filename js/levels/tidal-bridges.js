"use strict";

// T marks a rising obstacle. Cross it before collecting K to open G.
const tidalBridges = {
  name:"Master", title:"Tidal Bridges", terrain:"deep",
  description:"Cross the tile with four posts before the key blocks it.",
  timeSeconds:{base:300,perLevel:5},
  levels:[
    ["Tidal Crossing", [
      ".D....#",
      ".#..CC#",
      "##.#C#.",
      "#..CGC.",
      "#..CKCC",
      "..#...S",
      "C.T...#"
    ], "trap"],
    ["Ferry Bend", [
      "....S.#",
      "##.CGCC",
      ".C..#..",
      ".#C.#.C",
      ".#CD#..",
      "T##.#.C",
      "C....K."
    ], "trap"],
    ["Ropewalk", [
      "#K.C.#.",
      "C..#...",
      "..C#S#C",
      "##G.C#.",
      ".#C.C#.",
      "..C.#..",
      "D#..TC."
    ], "trap"],
    ["Hidden Quay", [
      "...##.#",
      "T#CC.C.",
      "....#.#",
      "C#S....",
      ".#.#C#.",
      ".#.CG#.",
      "KC..DC."
    ], "trap"],
    ["Saltwater Loop", [
      "...T..C",
      "S.###..",
      ".GC.K#.",
      "C#C.C#.",
      "..C#..C",
      "##.##.D",
      "......."
    ], "trap"],
    ["The Narrows", [
      "C..#.C.#",
      "T#..S.G#",
      "C###....",
      ".#...##.",
      "C..#K#.C",
      ".....#CC",
      ".C##...#",
      "#..#.D.."
    ], "trap"],
    ["The Causeway", [
      "..C...##",
      "#.#....D",
      ".G#CC##.",
      "C....###",
      ".CS#....",
      "C.####..",
      ".##C.TC.",
      "K..C.##."
    ], "trap"],
    ["Twisting Inlet", [
      "........",
      "S.#C..#.",
      ".#CC.##.",
      "...##D#T",
      "#...C.#.",
      "..#GC#.C",
      "#C.#.CC#",
      "...K.###"
    ], "trap"],
    ["Storm Channel", [
      "#C..##.#",
      ".G#..#CC",
      ".#C.C#.C",
      ".K......",
      "D..#..#C",
      "#....##T",
      ".C.#..#.",
      ".###S..."
    ], "trap"],
    ["Last Passage", [
      "#C.....#",
      "..G###.D",
      "##...##.",
      "...C#...",
      "#.#...#C",
      ".C.#S##.",
      "..C#.K#T",
      "C..CCCC."
    ], "trap"],
    ["Deceptive Shores", [
      "...##..C",
      ".#D..CK.",
      ".CG...C.",
      "S.C#....",
      "..#####.",
      ".C....#.",
      "C....C#T",
      "C......."
    ], "trap"],
    ["False Horizon", [
      "....CCC.",
      ".C..G...",
      "..##C..S",
      "..##...K",
      ".C.####.",
      ".C.####.",
      "..D.##.C",
      "...C.T.C"
    ], "trap"],
    ["Divided Currents", [
      "C.#...C.",
      "....C...",
      "C..G.#..",
      "..SC##D.",
      "C...##.C",
      "C...##..",
      "C.#####.",
      ".K....TC"
    ], "trap"],
    ["Silent Detour", [
      ".......#",
      ".C..C.CK",
      ".D#.S...",
      "C.#.....",
      ".##CG##C",
      "..#C.##T",
      "CC#.C.#.",
      "....C..."
    ], "trap"],
    ["Tangled Tides", [
      "........",
      ".....C..",
      "C.C.#.D.",
      "..C.##.C",
      "#...###.",
      "#T#.GS.C",
      "..C.C.##",
      "CC.K.C##"
    ], "trap"],
    ["Broken Compass", [
      "..C#CCC.",
      ".SCG.CC.",
      "C...#..K",
      "##..#.CC",
      "....C#..",
      "C..#....",
      "##.T.D#.",
      "####...."
    ], "trap"],
    ["The Long Crossing", [
      ".K...C.C",
      "CG.C..#T",
      "C.#.....",
      "C.####..",
      "C..###..",
      ".C.C##..",
      "C.S.##DC",
      ".C......"
    ], "trap"],
    ["Shifting Shores", [
      "...C..C.",
      "CS.....C",
      "#C..###.",
      "#..##..K",
      "#...#CC.",
      "##..T.C.",
      "CDGC#C..",
      ".C.....C"
    ], "trap"],
    ["Depths of Doubt", [
      "CC..C#C.",
      ".G.C....",
      "#.C..K..",
      "#.C..#T#",
      "C.S....#",
      ".C.C#D.#",
      "..C#...#",
      ".C.C...#"
    ], "trap"],
    ["The Final Tide", [
      "C...CS.C",
      "D...CCC.",
      ".C#CGC..",
      "..####..",
      "..C##...",
      "C#.T....",
      ".C.#..K.",
      "CC......"
    ], "trap"]
  ]
};
