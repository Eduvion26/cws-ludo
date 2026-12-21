// Game rules and turn flow. UI is reached only through C.ui (update, say, rollDice, win).
(function (C) {
  C.Game = class {
    constructor(cfg) {
      this.diff = cfg.diff; this.cur = 0; this.phase = 'roll'; this.dice = 0; this.opts = []; this.dead = false;
      this.players = cfg.seats.map((c, i) => ({ c, name: cfg.names[i], cpu: cfg.mode === 'single' && i > 0, t: [-1, -1, -1, -1] }));
    }
    get p() { return this.players[this.cur]; }
    sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
    upd() { if (!this.dead) C.ui.update(this); }
    say(t) { if (!this.dead) C.ui.say(t); }
    moves(roll) {
      return [0, 1, 2, 3].filter(i => { const q = this.p.t[i]; return q === -1 ? roll === 6 : q + roll <= 56; });
    }
    start() { this.turn(); }
    async turn() {
      if (this.dead) return;
      this.phase = 'roll'; this.upd();
      this.say(this.p.cpu ? `${this.p.name} is thinking…` : `${this.p.name}'s turn – roll the dice!`);
      if (this.p.cpu) { await this.sleep(750); this.roll(); }
    }
    async roll() {
      if (this.phase !== 'roll' || this.dead) return;
      this.phase = 'rolling'; this.upd(); C.Snd.roll();
      const v = 1 + Math.floor(Math.random() * 6);
      await C.ui.rollDice(v); if (this.dead) return;
      this.dice = v;
      const m = this.moves(v);
      if (!m.length) {
        this.say(`${this.p.name} rolled ${v} – no move possible`);
        await this.sleep(1100); return this.next(v === 6);
      }
      this.phase = 'pick'; this.opts = m; this.upd();
      if (this.p.cpu) { await this.sleep(700); if (!this.dead) this.move(C.AI.pick(this, m, v)); }
      else if (m.length === 1) { await this.sleep(450); if (!this.dead) this.move(m[0]); }
      else this.say(`${this.p.name} rolled ${v} – pick a glowing token`);
    }
    pick(i) { if (this.phase === 'pick' && !this.p.cpu && this.opts.includes(i)) this.move(i); }
    async move(i) {
      this.phase = 'anim'; this.opts = [];
      const p = this.p, v = this.dice;
      if (p.t[i] === -1) { p.t[i] = 0; C.Snd.step(); this.upd(); await this.sleep(380); }
      else for (let k = 0; k < v; k++) { p.t[i]++; C.Snd.step(); this.upd(); await this.sleep(190); if (this.dead) return; }
      if (this.dead) return;
      const a = C.abs(p.c, p.t[i]), hit = [];
      if (a >= 0 && !C.SAFE.includes(a))
        for (const o of this.players) if (o !== p) o.t.forEach((q, j) => { if (C.abs(o.c, q) === a) { o.t[j] = -1; hit.push(o.name); } });
      if (hit.length) { C.Snd.capture(); this.say(`💥 ${p.name} captured ${[...new Set(hit)].join(' & ')}!`); }
      else if (p.t[i] === 56) { C.Snd.home(); this.say(`🏠 ${p.name} got a token home!`); }
      this.upd();
      if (p.t.every(q => q === 56)) { this.phase = 'over'; C.Snd.win(); C.ui.win(this, p); return; }
      await this.sleep(hit.length || p.t[i] === 56 ? 1100 : 350);
      this.next(v === 6 || hit.length > 0, hit.length > 0 ? 'capture' : 'six');
    }
    next(again, why = 'six') {
      if (this.dead) return;
      if (again) this.say(why === 'capture' ? `🎯 ${this.p.name} captured a token – bonus turn!` : `🎉 ${this.p.name} rolled a 6 – roll again!`); else this.cur = (this.cur + 1) % this.players.length;
      this.turn();
    }
  };
})(window.CWS);
