(function(){
  /* ---------- SETTING: the place name on the live clock line at the end of the sky ----------
     A placeholder until Pep picks the final name. Change it here only: the page fills the line from it.
     The time itself is always Puerto Rico time (America/Puerto_Rico). */
  const PLACE = 'Bermuda Triangle';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = getComputedStyle(document.documentElement);
  const GOLD = css.getPropertyValue('--gold').trim() || '#c9a45c';
  const IVORY = css.getPropertyValue('--ivory').trim() || '#ece6d6';
  const DIM = css.getPropertyValue('--ivory-dim').trim() || '#9d9789';
  const TAU = Math.PI * 2;
  const clamp = v => Math.min(1, Math.max(0, v));
  const ramp = (p, a, b) => clamp((p - a) / (b - a));
  const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* ---------- sky ---------- */
  // Story: one star (Alnilam, the middle of Orion's belt). Scroll dives into it through
  // endless gold layers, then pulls back out until the star sits in the real constellation.
  const hero = document.querySelector('.hero');
  const cv = document.getElementById('sky');
  const ctx = cv.getContext('2d');
  const mark = document.getElementById('mark'), l1 = document.getElementById('l1'),
        l2 = document.getElementById('l2'), coords = document.getElementById('coords'),
        endmark = document.getElementById('endmark');
  const MONO = 'IBM Plex Mono, ui-monospace, Menlo, monospace';
  let W = 0, H = 0, lastW = 0, lastH = 0;
  function size(c, x){
    const d = Math.min(devicePixelRatio || 1, 2);
    const w = c.clientWidth, h = c.clientHeight;
    c.width = Math.round(w * d); c.height = Math.round(h * d);
    x.setTransform(d, 0, 0, d, 0, 0);
    return [w, h];
  }
  function resizeSky(force){
    const w = cv.clientWidth, h = cv.clientHeight;
    // ignore the small height jumps a phone makes when its address bar slides away
    if (!force && w === lastW && Math.abs(h - lastH) < 140) return;
    [W, H] = size(cv, ctx); lastW = w; lastH = h;
  }

  const stars = Array.from({length: 360}, () => ({x: rnd()*2-1, y: rnd()*2-1, m: rnd()**3, d: 0.25 + rnd()*0.75, tw: rnd()*TAU}));
  const dust = Array.from({length: 90}, () => ({a: rnd()*TAU, r: 0.2 + rnd()*0.85, s: 0.4 + rnd(), sp: (rnd() - 0.5) * 0.0006}));

  // Orion from real positions (degrees from Alnilam; east is left, north is up), magnitude, colour (r,g,b) and Bayer letter
  const ORI = {
    Betelgeuse:{p:[-4.73,-8.61], mag:0.5,  col:'255,168,104', g:'α'},
    Rigel:     {p:[ 5.43, 7.00], mag:0.13, col:'186,208,255', g:'β'},
    Bellatrix: {p:[ 2.78,-7.55], mag:1.64, col:'200,216,255', g:'γ'},
    Mintaka:   {p:[ 1.07,-0.90], mag:2.23, col:'200,218,255', g:'δ'},
    Alnilam:   {p:[ 0,    0   ], mag:1.69, col:'206,222,255', g:'ε'},
    Alnitak:   {p:[-1.13, 0.74], mag:1.77, col:'200,218,255', g:'ζ'},
    Saiph:     {p:[-2.88, 8.47], mag:2.06, col:'200,216,255', g:'κ'},
    Meissa:    {p:[ 0.27,-11.13],mag:3.33, col:'212,224,255', g:'λ'},
    Hatysa:    {p:[ 0.20, 4.71], mag:2.77, col:'214,226,255', g:'ι'},
    'θ Ori':   {p:[ 0.24, 4.19], mag:4.0,  col:'236,214,255', g:'θ'},
    'c Ori':   {p:[ 0.30, 3.55], mag:4.6,  col:'220,228,255', g:'c'},
    // the shield (π stars) and the raised club
    'π1':{p:[10.17,-11.35],mag:4.6, col:'232,238,255'}, 'π2':{p:[11.26,-10.10],mag:4.35,col:'232,238,255'},
    'π3':{p:[11.51,-8.17], mag:3.19,col:'255,244,222'}, 'π4':{p:[11.20,-6.80], mag:3.69,col:'206,220,255'},
    'π5':{p:[10.48,-3.63], mag:3.71,col:'206,220,255'}, 'π6':{p:[ 9.42,-2.92], mag:4.47,col:'255,204,152'},
    'μ': {p:[-6.45,-10.85],mag:4.12,col:'236,240,255'}, 'ν': {p:[-7.58,-15.97],mag:4.42,col:'212,224,255'},
    'ξ': {p:[-8.65,-15.40],mag:4.45,col:'212,224,255'}, 'χ1':{p:[-4.26,-21.48],mag:4.39,col:'255,240,214'},
    'χ2':{p:[-6.50,-21.33],mag:4.63,col:'226,232,255'}
  };
  const LINES = [['Alnitak','Alnilam'],['Alnilam','Mintaka'],
                 ['Betelgeuse','Alnitak'],['Bellatrix','Mintaka'],['Alnitak','Saiph'],['Mintaka','Rigel'],
                 ['Meissa','Betelgeuse'],['Meissa','Bellatrix'],
                 ['Alnilam','c Ori'],['c Ori','θ Ori'],['θ Ori','Hatysa'],
                 ['Betelgeuse','μ'],['μ','ξ'],['ξ','ν'],['ν','χ1'],['ξ','χ2'],
                 ['Bellatrix','π3'],['π1','π2'],['π2','π3'],['π3','π4'],['π4','π5'],['π5','π6']];
  const NAMES = ['Betelgeuse','Rigel','Bellatrix','Mintaka','Alnitak','Saiph','Meissa'];
  const FIG = [1.4, -6.5];   // middle of the whole figure, in degrees from Alnilam
  const RING_TEXT = 'BETELGEUSE · RIGEL · BELLATRIX · MINTAKA · ALNILAM · ALNITAK · SAIPH · MEISSA · M42 · ';

  function target(){
    const r = hero.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  }
  let pc = target(), prevSpread = 1;

  const smooth = x => x * x * (3 - 2 * x);
  const LMIN = Math.log(0.025), LMAX = Math.log(0.025) + 7.6;
  // log-zoom: in from 0 to 0.56, back out from 0.56 to 0.72
  function logZoom(p){
    if (p < 0.56) return LMIN + (LMAX - LMIN) * smooth(ramp(p, 0.02, 0.56));
    return LMAX - (LMAX - LMIN) * smooth(ramp(p, 0.56, 0.72));
  }
  const pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];

  // one layer of the pattern, drawn at radius r around the origin
  function mandala(c, r, rot, alpha, n, t){
    c.save(); c.rotate(rot);
    const lw = Math.max(0.5, Math.min(1.3, r / 380));
    c.lineWidth = lw; c.strokeStyle = GOLD;
    const A = v => { c.globalAlpha = alpha * v; };

    A(0.9); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    A(0.5); c.beginPath(); c.arc(0, 0, r * 0.965, 0, TAU); c.stroke();

    // inscription ring
    if (r > 150){
      const fs = Math.max(7, Math.min(13, r * 0.03));
      c.font = fs + 'px ' + MONO; c.fillStyle = GOLD; c.textAlign = 'center'; c.textBaseline = 'middle';
      const rr = r * 0.915, step = (fs * 0.92) / rr, count = Math.floor(TAU / step);
      A(0.75);
      for (let i = 0; i < count; i++){
        const ch = RING_TEXT[i % RING_TEXT.length], a = i * step;
        c.save(); c.rotate(a); c.translate(0, -rr); c.fillText(ch, 0, 0); c.restore();
      }
    } else {
      A(0.4); c.beginPath(); c.arc(0, 0, r * 0.915, 0, TAU); c.stroke();
    }
    A(0.5); c.beginPath(); c.arc(0, 0, r * 0.865, 0, TAU); c.stroke();

    // 120 ticks, every tenth long
    A(0.7); c.beginPath();
    for (let i = 0; i < 120; i++){
      const a = i / 120 * TAU, L = i % 10 === 0 ? 0.07 : i % 5 === 0 ? 0.045 : 0.025;
      const [x1, y1] = pol(r * 0.86, a), [x2, y2] = pol(r * (0.86 - L), a);
      c.moveTo(x1, y1); c.lineTo(x2, y2);
    }
    c.stroke();

    // dotted ring
    c.fillStyle = IVORY; A(0.8);
    for (let i = 0; i < 72; i++){ const [x, y] = pol(r * 0.76, i / 72 * TAU); c.beginPath(); c.arc(x, y, Math.max(0.6, r * 0.004), 0, TAU); c.fill(); }

    // two rings of petals
    const petal = (ri, ro, a, wdt) => {
      const [sx, sy] = pol(ri, a), [ex, ey] = pol(ro, a), rm = (ri + ro) / 2;
      const [c1x, c1y] = pol(rm, a - wdt), [c2x, c2y] = pol(rm, a + wdt);
      c.moveTo(sx, sy); c.quadraticCurveTo(c1x, c1y, ex, ey); c.quadraticCurveTo(c2x, c2y, sx, sy);
    };
    A(0.85); c.beginPath(); for (let i = 0; i < 16; i++) petal(r * 0.36, r * 0.72, i / 16 * TAU, 0.2); c.stroke();
    A(0.55); c.beginPath(); for (let i = 0; i < 16; i++) petal(r * 0.42, r * 0.62, (i + 0.5) / 16 * TAU, 0.14); c.stroke();
    A(0.35); c.beginPath(); for (let i = 0; i < 32; i++) petal(r * 0.62, r * 0.7, (i + 0.25) / 32 * TAU, 0.05); c.stroke();

    // star polygons (8 and 12 points), turning against the layer
    c.save(); c.rotate(-rot * 2.4 + (n % 2 ? 0.3 : 0));
    A(0.55); c.beginPath();
    for (let i = 0; i <= 8; i++){ const [x, y] = pol(r * 0.34, (i * 3) / 8 * TAU); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    A(0.35); c.beginPath();
    for (let i = 0; i <= 12; i++){ const [x, y] = pol(r * 0.3, (i * 5) / 12 * TAU); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    c.restore();

    // seed of life in the middle
    const a0 = r * 0.1; A(0.75);
    c.beginPath(); c.arc(0, 0, a0, 0, TAU);
    for (let i = 0; i < 6; i++){ const [x, y] = pol(a0, i / 6 * TAU); c.moveTo(x + a0, y); c.arc(x, y, a0, 0, TAU); }
    c.stroke();
    A(0.5); c.beginPath(); c.arc(0, 0, a0 * 2, 0, TAU); c.stroke();

    // small moons on the dotted ring
    for (let k = 0; k < 3; k++){
      const a = (reduce ? k * 2 : t * 0.00025 * (k + 1)) + k * 2.1;
      const [x, y] = pol(r * 0.76, a);
      A(1); c.fillStyle = k === 1 ? IVORY : GOLD; c.beginPath(); c.arc(x, y, Math.max(1.4, r * 0.009), 0, TAU); c.fill();
    }
    c.restore();
  }

  // Alnilam in its true colour, a blue-white supergiant (the gold is what's hidden inside it).
  // Light falls off fast like real starlight, drawn additively so it glows instead of looking like a disc.
  function drawStar(x, y, s, alpha, t, rk){
    if (alpha <= 0) return;
    rk = rk == null ? 1 : rk;
    const tw = reduce ? 1 : 1 + Math.sin(t * 0.0021) * 0.07 + Math.sin(t * 0.0053) * 0.03;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha;
    const R = s * 6.5 * tw;
    let g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0,    'rgba(214,228,255,0.85)');
    g.addColorStop(0.04, 'rgba(170,196,255,0.42)');
    g.addColorStop(0.12, 'rgba(120,152,240,0.16)');
    g.addColorStop(0.3,  'rgba(90,120,220,0.05)');
    g.addColorStop(0.6,  'rgba(80,110,210,0.015)');
    g.addColorStop(1,    'rgba(80,110,210,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
    // rays: thin, bright at the root, fading fast
    const spike = (ang, len, wid, a) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      const gg = ctx.createLinearGradient(0, 0, len, 0);
      gg.addColorStop(0, 'rgba(236,243,255,' + a + ')'); gg.addColorStop(0.18, 'rgba(206,222,255,' + (a * 0.45) + ')');
      gg.addColorStop(0.55, 'rgba(170,196,255,' + (a * 0.12) + ')'); gg.addColorStop(1, 'rgba(170,196,255,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(0, -wid); ctx.lineTo(len, 0); ctx.lineTo(0, wid); ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    for (let i = 0; i < 4; i++) spike(i * Math.PI / 2, s * 5.2 * tw * rk, Math.max(0.7, s * 0.05), 0.95);
    for (let i = 0; i < 4; i++) spike(Math.PI / 4 + i * Math.PI / 2, s * 1.6 * rk / tw, Math.max(0.45, s * 0.03), 0.45);
    // white-hot core
    g = ctx.createRadialGradient(x, y, 0, x, y, s * 0.55);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(240,246,255,0.95)');
    g.addColorStop(0.6, 'rgba(205,222,255,0.35)'); g.addColorStop(1, 'rgba(205,222,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 0.55, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawSky(t){
    const tgt = target();
    pc = reduce ? tgt : pc + (tgt - pc) * 0.12;
    if (Math.abs(tgt - pc) < 0.0005) pc = tgt;
    const p = pc;
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.44;
    const L = logZoom(p), r0 = R * Math.exp(L);
    const inside = ramp(L, LMIN, LMAX);               // 0 at the star, 1 deep inside
    ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);

    // field stars: rush outward on the way in, fall back on the way out
    const spread = Math.exp(inside * 1.1), dSpread = spread - prevSpread; prevSpread = spread;
    const constel = smooth(ramp(p, 0.68, 0.86));
    for (const s of stars){
      const k = 1 + (spread - 1) * s.d;
      const x = cx + s.x * W * 0.6 * k, y = cy + s.y * H * 0.6 * k;
      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
      const a = (0.18 + s.m * 0.72 + (reduce ? 0 : Math.sin(t * 0.0012 + s.tw) * 0.09)) * (1 - inside * 0.45) * (1 - constel * 0.25);
      ctx.globalAlpha = a; ctx.strokeStyle = IVORY; ctx.fillStyle = IVORY;
      const streak = Math.abs(dSpread) * s.d * 26;
      if (streak > 1.2){
        const k2 = k - Math.sign(dSpread) * Math.min(Math.abs(dSpread) * s.d * 0.9, 0.06 * k);
        ctx.lineWidth = 0.6 + s.m; ctx.beginPath();
        ctx.moveTo(cx + s.x * W * 0.6 * k2, cy + s.y * H * 0.6 * k2); ctx.lineTo(x, y); ctx.stroke();
      } else { const z = 0.8 + s.m * 1.7; ctx.fillRect(x, y, z, z); if (s.m > 0.45){ ctx.globalAlpha = a * 0.25; ctx.beginPath(); ctx.arc(x + z / 2, y + z / 2, z * 2.2, 0, TAU); ctx.fill(); } }
    }

    // passing through the light
    const wash = Math.sin(Math.PI * ramp(r0, 30, 520)) * 0.16;
    if (wash > 0.003){
      // the light turns from the star's blue-white to the gold inside it
      const k = ramp(r0, 60, 420), mix = (a, b) => Math.round(a + (b - a) * k);
      ctx.globalAlpha = wash; ctx.fillStyle = 'rgb(' + mix(200, 233) + ',' + mix(216, 211) + ',' + mix(255, 160) + ')'; ctx.fillRect(0, 0, W, H);
    }

    // the layers inside the star: every layer holds a smaller copy, 7 times smaller
    const rot = (reduce ? 0 : t * 0.00003) + L * 0.22;
    ctx.save(); ctx.translate(cx, cy);
    for (let n = 0; n < 5; n++){
      const r = r0 / Math.pow(7, n);
      if (r < 4 || r > R * 4.2) continue;
      const a = ramp(r, 5, 80) * (1 - ramp(r, R * 1.7, R * 4.2)) * (1 - constel);
      if (a <= 0.01) continue;
      mandala(ctx, r, rot * (n % 2 ? -1 : 1) + n * 0.37, a, n, t);
    }
    // gold dust drifting in the deep part
    const dA = ramp(inside, 0.3, 0.6) * (1 - constel);
    if (dA > 0){
      ctx.fillStyle = GOLD;
      for (const d of dust){
        const a = d.a + (reduce ? 0 : t * d.sp), [x, y] = pol(d.r * R * 1.1, a);
        ctx.globalAlpha = dA * 0.6; ctx.fillRect(x, y, d.s, d.s);
      }
    }
    ctx.restore();

    // the star itself (it is also Alnilam when the constellation comes in)
    // pull back into Orion: the view pans from the star to the whole figure
    const pan = constel;
    const span = Math.min(W / 24, H / 38);
    const S = span * (1 + (1 - constel) * 2.4);
    const ox = cx - FIG[0] * span * pan, oy = cy - FIG[1] * span * pan - H * 0.05 * pan;
    const pt = nm => [ox + ORI[nm].p[0] * S, oy + ORI[nm].p[1] * S];

    // the star itself (it becomes Alnilam as Orion comes in)
    const starA = 1 - ramp(r0, 26, 160);
    const starS = 16 * (1 - constel * 0.55) + Math.min(r0, 160) * 0.25;
    drawStar(ox, oy, starS, starA, t, 1 - constel * 0.6);

    if (constel > 0){
      ctx.save();
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      // faint star-chart grid: declination every 5°, right ascension every 20 minutes
      ctx.globalAlpha = constel * 0.07; ctx.strokeStyle = GOLD; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let d = -25; d <= 30; d += 5){ const y = oy + (-(d) - 1.2) * S; if (y > -2 && y < H + 2){ ctx.moveTo(0, Math.round(y) + .5); ctx.lineTo(W, Math.round(y) + .5); } }
      for (let ra = -20; ra <= 20; ra += 5){ const x = ox + ra * S; if (x > -2 && x < W + 2){ ctx.moveTo(Math.round(x) + .5, 0); ctx.lineTo(Math.round(x) + .5, H); } }
      ctx.stroke();
      ctx.globalAlpha = constel * 0.35; ctx.fillStyle = GOLD; ctx.font = '8px ' + MONO; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      for (const d of [-10, 0, 10, 20]){ const y = oy + (-d - 1.2) * S; if (y > 20 && y < H - 40) ctx.fillText((d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d) + '°', 10, y - 3); }

      // M42, the nebula in the sword, with the Trapezium inside
      ctx.globalCompositeOperation = 'lighter';
      const [nx, ny] = pt('θ Ori');
      const neb = (dx, dy, r, col, a) => {
        const g = ctx.createRadialGradient(nx + dx * S, ny + dy * S, 0, nx + dx * S, ny + dy * S, r * S);
        g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(0.45, 'rgba(' + col + ',' + (a * 0.35) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(nx + dx * S, ny + dy * S, r * S, 0, TAU); ctx.fill();
      };
      ctx.globalAlpha = constel;
      neb(0, 0, 1.3, '226,140,170', 0.30); neb(-0.25, 0.18, 0.9, '140,190,210', 0.14); neb(0.2, -0.15, 0.7, '240,190,150', 0.16); neb(0, 0, 0.35, '255,236,236', 0.35);
      ctx.fillStyle = '#fff6f6';
      for (const [dx, dy] of [[-0.05,-0.03],[0.04,-0.05],[0.06,0.03],[-0.03,0.05]]){ ctx.beginPath(); ctx.arc(nx + dx * S, ny + dy * S, 0.9, 0, TAU); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over';

      // lines: a soft gold glow under a crisp line, drawn one after another with a bright pen tip
      const lp = ramp(p, 0.74, 0.94);
      LINES.forEach(([a, b], i) => {
        const f = clamp(lp * LINES.length - i); if (f <= 0) return;
        const [ax, ay] = pt(a), [bx, by] = pt(b), dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
        const gap = Math.min(9, len * 0.2), ux = dx / len, uy = dy / len;
        const sx = ax + ux * gap, sy = ay + uy * gap, ex = sx + (dx - ux * gap * 2) * f, ey = sy + (dy - uy * gap * 2) * f;
        ctx.strokeStyle = GOLD; ctx.lineCap = 'round';
        ctx.globalAlpha = 0.16 * constel; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.globalAlpha = 0.85 * constel; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        if (f < 1){
          const tg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 9);
          tg.addColorStop(0, 'rgba(255,232,180,0.9)'); tg.addColorStop(1, 'rgba(255,232,180,0)');
          ctx.globalAlpha = constel; ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(ex, ey, 9, 0, TAU); ctx.fill();
        }
      });

      // stars: white-hot cores, real colours, rays on the brightest
      ctx.globalCompositeOperation = 'lighter';
      for (const nm in ORI){
        if (nm === 'Alnilam') continue;
        const o = ORI[nm], [x, y] = pt(nm);
        const b = Math.max(0.15, (5.2 - o.mag) / 5);          // 0..1 brightness
        const tw = reduce ? 1 : 1 + Math.sin(t * 0.002 + x * 0.05) * 0.06;
        const gr = (5 + b * 22) * tw;
        const g = ctx.createRadialGradient(x, y, 0, x, y, gr);
        g.addColorStop(0, 'rgba(' + o.col + ',' + (0.75 * b + 0.2) + ')'); g.addColorStop(0.12, 'rgba(' + o.col + ',' + (0.35 * b + 0.08) + ')');
        g.addColorStop(0.4, 'rgba(' + o.col + ',' + (0.08 * b) + ')'); g.addColorStop(1, 'rgba(' + o.col + ',0)');
        ctx.globalAlpha = constel; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, gr, 0, TAU); ctx.fill();
        if (b > 0.6){
          const L = (b - 0.4) * 34 * tw;
          for (let i = 0; i < 4; i++){
            ctx.save(); ctx.translate(x, y); ctx.rotate(i * Math.PI / 2);
            const sg = ctx.createLinearGradient(0, 0, L, 0);
            sg.addColorStop(0, 'rgba(' + o.col + ',0.8)'); sg.addColorStop(1, 'rgba(' + o.col + ',0)');
            ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(0, -0.7); ctx.lineTo(L, 0); ctx.lineTo(0, 0.7); ctx.closePath(); ctx.fill();
            ctx.restore();
          }
        }
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, Math.max(0.8, 0.6 + b * 2.2), 0, TAU); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';

      // names with their Greek letters, and a short tick toward each star
      const na = ramp(p, 0.88, 0.97);
      if (na > 0){
        ctx.textBaseline = 'middle';
        for (const nm of NAMES){
          const o = ORI[nm], [x, y] = pt(nm), label = nm.toUpperCase();
          ctx.font = '9px ' + MONO; if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
          const tw = ctx.measureText(label).width + 14;
          let left = o.p[0] < 0;
          if (!left && x + 16 + tw > W - 8) left = true;
          if (left && x - 16 - tw < 8) left = false;
          const dir = left ? -1 : 1, x0 = x + dir * 9, x1 = x + dir * 15;
          ctx.globalAlpha = na * 0.5; ctx.strokeStyle = GOLD; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
          ctx.textAlign = left ? 'right' : 'left';
          ctx.globalAlpha = na; ctx.fillStyle = GOLD; ctx.font = 'italic 13px Cormorant Garamond, Georgia, serif';
          if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
          ctx.fillText(o.g, x1 + dir * 3, y);
          ctx.font = '9px ' + MONO; if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
          ctx.globalAlpha = na * 0.9; ctx.fillStyle = IVORY;
          ctx.fillText(label, x1 + dir * 14, y + 0.5);
        }
        if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
        ctx.globalAlpha = na * 0.9; ctx.textAlign = 'left'; ctx.fillStyle = GOLD; ctx.font = '9px ' + MONO;
        ctx.fillText('M42 · ORION NEBULA', nx + 1.5 * S, ny);
      }
      ctx.restore();
    }

    // words
    mark.style.opacity = 1 - ramp(p, 0.03, 0.1);
    l1.style.opacity = ramp(p, 0.12, 0.18) * (1 - ramp(p, 0.3, 0.36));
    l2.style.opacity = ramp(p, 0.4, 0.46) * (1 - ramp(p, 0.56, 0.62));
    coords.style.opacity = ramp(p, 0.9, 0.98);
    endmark.style.opacity = ramp(p, 0.86, 0.95);
    return Math.abs(tgt - pc) > 0.0005;
  }

  /* ---------- live date and time (Puerto Rico time, mythic place name; Pep picks the name) ---------- */
  function prClock(){
    try {
      const now = new Date();
      const d = new Intl.DateTimeFormat('en-US', {timeZone: 'America/Puerto_Rico', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'}).formatToParts(now);
      const get = k => (d.find(x => x.type === k) || {}).value || '';
      const time = new Intl.DateTimeFormat('en-US', {timeZone: 'America/Puerto_Rico', hour: 'numeric', minute: '2-digit'}).format(now);
      const wd = innerWidth < 520 ? '' : get('weekday') + ' ';
      coords.textContent = (PLACE + ' · ' + wd + get('day') + ' ' + get('month') + ' ' + get('year') + ' · ' + time).toUpperCase();
    } catch (e) { coords.textContent = PLACE.toUpperCase(); }
  }
  prClock(); setInterval(prClock, 20000);

  /* ---------- the four small previews (drawn in code) ---------- */
  const E = {
    spell(c, w, h, t){
      const cx = w / 2, sy = h * 0.36, sr = w * 0.15;
      c.strokeStyle = GOLD; c.lineWidth = 1;
      c.globalAlpha = 0.9; c.beginPath(); c.arc(cx, sy, sr, 0, TAU); c.stroke();
      c.globalAlpha = 0.55; c.beginPath();
      for (let i = 0; i < 24; i++){
        const a = i / 24 * TAU + t * 0.0002, c1 = Math.cos(a), s1 = Math.sin(a);
        c.moveTo(cx + c1 * sr * 1.25, sy + s1 * sr * 1.25); c.lineTo(cx + c1 * sr * (i % 2 ? 1.4 : 1.55), sy + s1 * sr * (i % 2 ? 1.4 : 1.55));
      }
      c.stroke();
      const hy = h * 0.6;
      c.globalAlpha = 0.9; c.beginPath(); c.ellipse(cx, hy, w * 0.2, h * 0.035, 0, Math.PI, TAU); c.stroke();
      c.beginPath(); c.moveTo(cx + w * 0.03, hy - h * 0.03); c.quadraticCurveTo(cx + w * 0.02, hy - h * 0.1, cx + w * 0.08, hy - h * 0.16); c.stroke();
      const tx = cx + w * 0.08, ty = hy - h * 0.16;
      for (let k = 0; k < 4; k++){
        const a = Math.PI + k * 0.7 - 0.3 + Math.sin(t * 0.0015 + k) * 0.06;
        c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * w * 0.07, ty + Math.sin(a) * w * 0.07 - 8, tx + Math.cos(a) * w * 0.13, ty + Math.sin(a) * w * 0.05 + 6); c.stroke();
      }
      for (let k = 0; k < 4; k++){
        c.globalAlpha = 0.65 - k * 0.12; c.beginPath();
        const y = hy + h * 0.05 + k * h * 0.055;
        for (let x = 0; x <= w; x += 4){ const yy = y + Math.sin(x * 0.05 + t * 0.0016 + k * 1.3) * (2.5 + k); x ? c.lineTo(x, yy) : c.moveTo(x, yy); }
        c.stroke();
      }
      c.font = '15px ' + 'Cormorant Garamond, Georgia, serif'; c.fillStyle = IVORY; c.textAlign = 'center';
      const word = 'SHELL';
      for (let i = 0; i < word.length; i++){
        c.globalAlpha = 0.85; c.fillText(word[i], cx + (i - 2) * w * 0.12, h * 0.88 + Math.sin(t * 0.002 + i) * 3);
      }
    },
    chunkle(c, w, h, t){
      const G = ['STAR','ORBI','NOVA','GLOW'];
      const words = [['STAR',[0,1,2,3]],['SONG',[0,4,8,12]],['NOVA',[8,9,10,11]],['ORB',[4,5,6]],['GLOW',[12,13,14,15]]];
      const cell = w * 0.17, ox = (w - cell * 4) / 2, oy = h * 0.3;
      const cyc = 2200, k = Math.floor(t / cyc) % words.length, ph = (t % cyc) / cyc;
      const [wd, path] = words[k];
      const ctr = i => [ox + (i % 4 + 0.5) * cell, oy + (Math.floor(i / 4) + 0.5) * cell];
      const shown = Math.min(path.length, Math.floor(ph * 1.6 * path.length) + 1);
      c.strokeStyle = GOLD; c.lineWidth = 1;
      for (let i = 0; i < 16; i++){
        const [x, y] = ctr(i), on = path.slice(0, shown).includes(i);
        c.globalAlpha = on ? 0.95 : 0.25; c.beginPath(); c.arc(x, y, cell * 0.38, 0, TAU); c.stroke();
        c.globalAlpha = on ? 1 : 0.55; c.fillStyle = on ? GOLD : IVORY;
        c.font = Math.round(cell * 0.42) + 'px IBM Plex Mono, ui-monospace, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(G[Math.floor(i / 4)][i % 4], x, y + 1);
      }
      c.globalAlpha = 0.7; c.beginPath();
      path.slice(0, shown).forEach((i, n) => { const [x, y] = ctr(i); n ? c.lineTo(x, y) : c.moveTo(x, y); });
      c.stroke();
      c.globalAlpha = shown === path.length ? 1 : 0.0; c.fillStyle = IVORY;
      c.font = 'italic ' + Math.round(w * 0.11) + 'px Cormorant Garamond, Georgia, serif';
      c.fillText(wd.toLowerCase(), w / 2, oy + cell * 4 + h * 0.1);
    },
    doku(c, w, h, t){
      const S = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';
      const size = w * 0.84, cs = size / 9, ox = (w - size) / 2, oy = h * 0.28;
      const given = i => (i * 37) % 5 < 2;
      const empties = []; for (let i = 0; i < 81; i++) if (!given(i)) empties.push(i);
      const order = empties.map((v, i) => [v, (i * 53) % empties.length]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
      const n = Math.floor(t / 380) % (order.length + 10);
      c.strokeStyle = GOLD;
      for (let i = 0; i <= 9; i++){
        c.globalAlpha = i % 3 === 0 ? 0.8 : 0.22; c.lineWidth = i % 3 === 0 ? 1.2 : 0.7;
        c.beginPath(); c.moveTo(ox + i * cs, oy); c.lineTo(ox + i * cs, oy + size); c.moveTo(ox, oy + i * cs); c.lineTo(ox + size, oy + i * cs); c.stroke();
      }
      c.font = Math.round(cs * 0.62) + 'px IBM Plex Mono, ui-monospace, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i < 81; i++){
        const idx = order.indexOf(i);
        if (!given(i) && (idx < 0 || idx >= n)) continue;
        const x = ox + (i % 9 + 0.5) * cs, y = oy + (Math.floor(i / 9) + 0.5) * cs;
        if (given(i)){ c.globalAlpha = 0.45; c.fillStyle = IVORY; }
        else { c.globalAlpha = 1; c.fillStyle = idx % 2 ? IVORY : GOLD; }
        c.fillText(S[i], x, y + 1);
      }
      const gold = order.slice(0, n).filter((_, j) => j % 2 === 0).length, ivo = Math.min(n, order.length) - gold;
      c.font = '10px IBM Plex Mono, ui-monospace, monospace'; c.globalAlpha = 0.9;
      c.fillStyle = GOLD; c.textAlign = 'left'; c.fillText('YOU ' + gold, ox, oy + size + h * 0.06);
      c.fillStyle = IVORY; c.textAlign = 'right'; c.fillText(ivo + ' THEM', ox + size, oy + size + h * 0.06);
    },
    swarm(c, w, h, t){
      const cx = w / 2, cy = h * 0.52, cyc = 14000, ph = (t % cyc) / cyc;
      const caught = Math.floor(ph * 26);
      c.strokeStyle = GOLD; c.lineWidth = 1.2; c.globalAlpha = 1;
      c.beginPath(); c.moveTo(cx, cy - 13); c.lineTo(cx + 9, cy + 10); c.lineTo(cx, cy + 5); c.lineTo(cx - 9, cy + 10); c.closePath(); c.stroke();
      const slot = i => { const ring = i % 3, a = i * 2.39996 + t * 0.0009 * (ring % 2 ? -1 : 1); const rr = w * (0.15 + ring * 0.06); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92]; };
      for (let i = 0; i < caught; i++){
        const [x, y] = slot(i); c.globalAlpha = 0.95; c.fillStyle = GOLD;
        c.beginPath(); c.moveTo(x, y - 3.5); c.lineTo(x + 3.5, y); c.lineTo(x, y + 3.5); c.lineTo(x - 3.5, y); c.closePath(); c.fill();
      }
      const step = cyc / 26, f = ((t % cyc) % step) / step;
      if (caught < 26){
        const ang = caught * 1.7 + 0.6, sx = cx + Math.cos(ang) * w * 0.7, sy = cy + Math.sin(ang) * h * 0.55;
        const [tx, ty] = slot(caught), e = f * f;
        const x = sx + (tx - sx) * e, y = sy + (ty - sy) * e;
        c.globalAlpha = 0.9; c.strokeStyle = IVORY; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + 4, y); c.lineTo(x, y + 4); c.lineTo(x - 4, y); c.closePath(); c.stroke();
        c.globalAlpha = 0.25 * (1 - f); c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.strokeStyle = GOLD; c.stroke();
      }
      c.globalAlpha = 0.8; c.fillStyle = DIM; c.font = '10px IBM Plex Mono, ui-monospace, monospace'; c.textAlign = 'center';
      c.fillText('SWARM ' + caught, cx, h * 0.9);
    }
  };

  const minis = [...document.querySelectorAll('canvas[data-emblem]')].map(el => ({el, x: el.getContext('2d'), w: 0, h: 0, vis: false}));
  function resizeMinis(){ for (const m of minis){ [m.w, m.h] = size(m.el, m.x); } }

  let skyVis = true;
  if ('IntersectionObserver' in window){
    new IntersectionObserver(es => es.forEach(e => {
      if (e.target === hero) skyVis = e.isIntersecting;
      const m = minis.find(m => m.el === e.target); if (m) m.vis = e.isIntersecting;
    }), {rootMargin: '80px'}).observe(hero);
    const io = new IntersectionObserver(es => es.forEach(e => { const m = minis.find(m => m.el === e.target); if (m) m.vis = e.isIntersecting; }), {rootMargin: '80px'});
    minis.forEach(m => io.observe(m.el));
  } else minis.forEach(m => m.vis = true);

  function frame(t){
    if (skyVis) drawSky(t);
    for (const m of minis){ if (!m.vis) continue; m.x.clearRect(0, 0, m.w, m.h); E[m.el.dataset.emblem](m.x, m.w, m.h, reduce ? 9000 : t); }
    if (!reduce) requestAnimationFrame(frame);
  }
  function drawStill(){ drawSky(0); for (const m of minis){ m.x.clearRect(0, 0, m.w, m.h); E[m.el.dataset.emblem](m.x, m.w, m.h, 9000); } }
  addEventListener('resize', () => { resizeSky(false); resizeMinis(); if (reduce) drawStill(); });
  resizeSky(true); resizeMinis();
  if (reduce){ addEventListener('scroll', () => drawSky(0), {passive: true}); drawStill(); }
  else requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (reduce) drawStill(); });

})();
