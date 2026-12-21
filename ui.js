// Rendering, screens and input. Talks to the game through C.ui.
(function (C) {
  const $ = id => document.getElementById(id), U = 100 / 15;
  const F = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const OFF = [[-.2, -.2], [.2, .2], [.2, -.2], [-.2, .2]], SEATS = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
  const S = { mode: 'single', n: 4, diff: 'medium' };
  let game, cfg, toks = [];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const show = id => document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  const pos = (e, x, y) => { e.style.left = x * U + '%'; e.style.top = y * U + '%'; };
  const mk = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
  const modal = html => { $('box').innerHTML = html; $('modal').classList.add('show'); };
  const closeModal = () => $('modal').classList.remove('show');
  const RULES = `<h2>📖 How to play</h2><ul>
    <li>Roll a <b>6</b> to bring a token out of your yard.</li><li>Rolling a <b>6</b> gives you another turn.</li>
    <li>Land on an opponent's token to <b>capture</b> it – it goes back to its yard. Tokens on ★ and coloured start squares are <b>safe</b>.</li>
    <li>Move once round the board, then up your coloured home column.</li>
    <li>You need the <b>exact number</b> to reach the centre.</li><li>First player with all <b>4 tokens home</b> wins.</li>
    <li>Tap a glowing token to move it (a single legal move plays automatically). Press <b>Space</b> to roll.</li></ul>
    <button class="btn" id="closeM">Got it</button>`;
  const openRules = () => { modal(RULES); $('closeM').onclick = closeModal; };

  function syncSetup() {
    document.querySelectorAll('#setup .seg button').forEach(b => b.classList.toggle('on', String(S[b.parentNode.dataset.k]) === b.dataset.v));
    $('diffBox').style.display = S.mode === 'single' ? '' : 'none';
    $('names').innerHTML = '';
    SEATS[S.n].forEach((c, i) => {
      const inp = document.createElement('input');
      inp.maxLength = 12; inp.style.borderColor = C.COLORS[c].hex;
      inp.value = S.mode === 'single' ? (i ? 'CPU ' + C.COLORS[c].name : 'You') : 'Player ' + (i + 1);
      inp.disabled = S.mode === 'single' && i > 0; $('names').append(inp);
    });
  }
  function buildBoard() {
    const b = $('board'); b.innerHTML = ''; toks = [];
    C.COLORS.forEach((c, i) => {
      const y = mk('yard ' + c.id, '<div class="yin"></div>'); y.style.left = [0, 60, 60, 0][i] + '%'; y.style.top = [0, 0, 60, 60][i] + '%'; b.append(y);
      [[0, 0], [2, 0], [0, 2], [2, 2]].forEach(o => { const s = mk('slot'); pos(s, C.YARD[i][0] + o[0], C.YARD[i][1] + o[1]); s.style.background = c.hex + '77'; b.append(s); });
    });
    C.PATH.forEach(([x, y], k) => { const c = mk('cell' + (k % 13 === 0 ? ' c-' + C.COLORS[k / 13].id : ''), C.SAFE.includes(k) ? '★' : ''); pos(c, x, y); b.append(c); });
    C.HOME.forEach((h, i) => h.forEach(([x, y]) => { const c = mk('cell c-' + C.COLORS[i].id); pos(c, x, y); b.append(c); }));
    b.append(mk('center'));
    game.players.forEach((p, pi) => {
      toks[pi] = [];
      for (let t = 0; t < 4; t++) {
        const e = mk('tok', '<i></i>'); e.style.setProperty('--c', C.COLORS[p.c].hex);
        e.onclick = () => game && game.cur === pi && game.pick(t); b.append(e); toks[pi][t] = e;
      }
    });
  }
  function update(g) {
    if (g !== game) return;
    const cp = g.p, can = g.phase === 'pick' && !cp.cpu ? g.opts : [], G = {};
    g.players.forEach((p, pi) => p.t.forEach((q, ti) => {
      const [x, y] = C.cellOf(p.c, q, ti), k = q < 0 ? 'y' + p.c + ti : x + ',' + y;
      (G[k] = G[k] || []).push([pi, ti, x, y]);
    }));
    Object.values(G).forEach(a => a.forEach(([pi, ti, x, y], j) => {
      const e = toks[pi][ti], o = a.length > 1 ? OFF[j % 4] : [0, 0];
      pos(e, x + o[0], y + o[1]); e.style.transform = a.length > 1 ? 'scale(.7)' : '';
      e.classList.toggle('can', pi === g.cur && can.includes(ti));
    }));
    $('players').innerHTML = g.players.map((p, i) => {
      const h = p.t.filter(q => q === 56).length, pr = Math.round(p.t.reduce((s, q) => s + q + 1, 0) / 228 * 100);
      return `<div class="pl${i === g.cur ? ' act' : ''}" style="--c:${C.COLORS[p.c].hex}"><i class="dot"></i><div class="pi"><b>${esc(p.name)}</b>${p.cpu ? ` <small>CPU · ${g.diff}</small>` : ''}<div class="bar2"><u style="width:${pr}%"></u></div></div><span>${h}/4 🏠</span></div>`;
    }).join('');
    $('turn').innerHTML = `<span style="color:${C.COLORS[cp.c].hex}">●</span> ${esc(cp.name)}`;
    $('dice').style.setProperty('--pc', C.COLORS[cp.c].hex);
    $('roll').disabled = !(g.phase === 'roll' && !cp.cpu);
  }
  const face = v => document.querySelectorAll('#dice span').forEach((s, i) => s.classList.toggle('on', F[v].includes(i)));
  function rollDice(v) {
    return new Promise(res => {
      const d = $('dice'); let n = 0; d.classList.add('rolling');
      const iv = setInterval(() => {
        face(1 + Math.random() * 6 | 0);
        if (++n > 9) { clearInterval(iv); d.classList.remove('rolling'); face(v); if (v === 6) C.Snd.six(); res(); }
      }, 75);
    });
  }
  function say(t) { const m = $('msg'); m.textContent = t; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); }
  function win(g, p) {
    say(`🏆 ${p.name} wins!`);
    for (let i = 0; i < 70; i++) {
      const c = mk('conf'); c.style.cssText = `left:${Math.random() * 100}vw;background:${C.COLORS[i % 4].hex};animation-delay:${Math.random() * 1.2}s`;
      document.body.append(c); setTimeout(() => c.remove(), 4500);
    }
    modal(`<h2>🏆 ${esc(p.name)} wins!</h2><p>All four ${C.COLORS[p.c].name} tokens reached home.</p><div class="row"><button class="btn" id="again">Play again</button><button class="btn ghost" id="toHome">Home</button></div>`);
    $('again').onclick = () => { closeModal(); launch(); }; $('toHome').onclick = () => { closeModal(); goHome(); };
  }
  C.ui = { update, say, rollDice, win };

  function launch() {
    if (game) game.dead = true;
    game = new C.Game(cfg); buildBoard(); face(1); show('game'); game.start();
  }
  function goHome() { if (game) game.dead = true; show('home'); }
  const doRoll = () => { if (game && !game.dead && game.phase === 'roll' && !game.p.cpu) game.roll(); };
  const muteLabels = () => document.querySelectorAll('.mute').forEach(b => b.textContent = C.Snd.muted ? '🔇 Sound off' : '🔊 Sound on');

  $('play').onclick = () => { show('setup'); syncSetup(); };
  $('back').onclick = () => show('home');
  $('setup').onclick = e => { const b = e.target.closest('.seg button'); if (!b) return; const k = b.parentNode.dataset.k; S[k] = k === 'n' ? +b.dataset.v : b.dataset.v; syncSetup(); };
  $('start').onclick = () => {
    cfg = { mode: S.mode, diff: S.diff, seats: SEATS[S.n], names: [...$('names').children].map((x, i) => x.value.trim() || 'Player ' + (i + 1)) };
    launch();
  };
  $('homeBtn').onclick = goHome; $('restart').onclick = launch;
  $('rulesH').onclick = $('rulesG').onclick = openRules;
  $('roll').onclick = $('dice').onclick = doRoll;
  document.querySelectorAll('.mute').forEach(b => b.onclick = () => { C.Snd.toggle(); muteLabels(); });
  document.addEventListener('click', e => { if (e.target.closest('.btn,.seg button')) C.Snd.click(); });
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && $('game').classList.contains('active') && !$('modal').classList.contains('show')) { e.preventDefault(); doRoll(); }
  });
  muteLabels();
})(window.CWS);
