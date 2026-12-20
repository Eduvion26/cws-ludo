// Board geometry: 15x15 grid, 52-cell loop, colour order Red, Green, Yellow, Blue (clockwise)
window.CWS = window.CWS || {};
(function (C) {
  C.COLORS = [
    { id: 'red', name: 'Red', hex: '#ef4444' }, { id: 'green', name: 'Green', hex: '#22c55e' },
    { id: 'yellow', name: 'Yellow', hex: '#facc15' }, { id: 'blue', name: 'Blue', hex: '#3b82f6' }];
  C.PATH = [[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],
    [8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],
    [13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],
    [6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
  C.SAFE = [0, 8, 13, 21, 26, 34, 39, 47];            // start squares + star squares
  C.HOME = [[1,2,3,4,5].map(x => [x, 7]), [1,2,3,4,5].map(y => [7, y]),
            [13,12,11,10,9].map(x => [x, 7]), [13,12,11,10,9].map(y => [7, y])];
  C.YARD = [[1.5, 1.5], [10.5, 1.5], [10.5, 10.5], [1.5, 10.5]];
  C.FIN = [[6, 7], [7, 6], [8, 7], [7, 8]];
  const SLOT = [[0, 0], [2, 0], [0, 2], [2, 2]];
  // token position: -1 yard, 0..50 track, 51..55 home column, 56 finished
  C.cellOf = (c, pos, t) => pos < 0 ? [C.YARD[c][0] + SLOT[t][0], C.YARD[c][1] + SLOT[t][1]]
    : pos <= 50 ? C.PATH[(c * 13 + pos) % 52] : pos <= 55 ? C.HOME[c][pos - 51] : C.FIN[c];
  C.abs = (c, pos) => pos >= 0 && pos <= 50 ? (c * 13 + pos) % 52 : -1;
})(window.CWS);
