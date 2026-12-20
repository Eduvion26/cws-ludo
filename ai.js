// CPU opponents. easy: random legal move. medium: capture > finish > leave yard > safe > progress.
// hard: medium + escapes danger, avoids landing within reach of opponents.
(function (C) {
  const safe = a => C.SAFE.includes(a);
  const threatened = (g, p, a) => g.players.some(o => o !== p && o.t.some(r => {
    const b = C.abs(o.c, r); if (b < 0) return false;
    const d = (a - b + 52) % 52; return d >= 1 && d <= 6;
  }));
  C.AI = {
    pick(g, moves, roll) {
      const p = g.p, d = g.diff;
      if (d === 'easy') return moves[Math.random() * moves.length | 0];
      let best = -1e9, bi = moves[0];
      for (const i of moves) {
        const q = p.t[i], n = q === -1 ? 0 : q + roll, a = C.abs(p.c, n);
        let s = n;
        if (q === -1) s += 50;
        if (n === 56) s += 80; else if (n > 50) s += 25;
        if (a >= 0 && safe(a)) s += 20;
        if (a >= 0 && !safe(a))
          for (const o of g.players) if (o !== p) for (const r of o.t) if (C.abs(o.c, r) === a) s += 100 + r;
        if (d === 'hard') {
          const cur = C.abs(p.c, q);
          if (cur >= 0 && !safe(cur) && threatened(g, p, cur)) s += 40;
          if (a >= 0 && !safe(a) && threatened(g, p, a)) s -= 45;
          if (q > 0) s += q * .2;
        }
        s += Math.random() * 3;
        if (s > best) { best = s; bi = i; }
      }
      return bi;
    }
  };
})(window.CWS);
