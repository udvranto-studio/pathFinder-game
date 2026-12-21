"use strict";

const firstTrails = {
  name:"Easy", title:"First Trails", description:"Start with short routes, then keep more checkpoints in mind.",
  terrain:"sand",
  timeSeconds: { base:60, perLevel:5 },
  checkpoints: { base:1, every:3 },
  levels: [
    ["First steps", ["S...", ".##.", "....", "...D"]],
    ["The little loop", ["S...", "##..", "....", "D.#."]],
    ["Across the field", ["S.#.", "....", ".##.", "...D"]],
    ["Around the bend", ["S.#..", "#.#..", "...#.", ".#...", "...#D"]],
    ["Pick a lane", ["S.#..", ".....", "##.##", ".....", "..#.D"]],
    ["Hedge maze", ["S....", ".###.", ".#...", ".#.##", "....D"]],
    ["Narrow passage", ["..#S.", ".#...", "...#.", "##...", "D..#."]],
    ["Fence line", ["S#...", ".#.#.", "...#.", ".###.", "....D"]],
    ["The shortcut", ["S..#.", ".....", "#.#..", "..#D.", "....."]],
    ["Winding trail", ["S.#..", "...#.", "#....", ".###.", "D...."]]
  ]
};
