"use strict";

const markedRoutes = {
  name:"Medium", title:"Marked Routes", description:"More checkpoints and longer routes reward careful planning.",
  terrain:"reef",
  timeSeconds: { base:120, perLevel:6 },
  checkpoints: { base:3, every:4 },
  levels: [
    ["Make a stop", ["S....", ".###.", "...C.", ".#.#.", "...#D"]],
    ["A little detour", ["S....", "..#..", "..#..", ".C#..", "...#D"]],
    ["The lookout", ["S....", ".#.#.", "...#.", ".#.C.", "...#D"]],
    ["River crossing", ["..S..", ".#.#.", "...C.", "##.#.", "D...."]],
    ["Two stops", ["S..#.", ".C...", ".#.#C", "...#.", "..#.D"]],
    ["Through the gate", ["S.#..", "...C.", "##...", "C....", "....D"]],
    ["Scenic route", ["S.#..", "..#C.", ".#...", "...#.", "C...D"]],
    ["Double back", ["S.....", ".###..", ".C.#..", "##.#C.", "......", "..###D"]],
    ["Across the ridge", ["S..#..", ".C...#", "###...", "...#..", ".##.C.", ".....D"]],
    ["A diamond in the rough", ["S.....", "...#C#", ".#....", ".C###.", "...#..", "##...D"]]
  ]
};
