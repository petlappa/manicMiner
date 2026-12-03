// Manic Miner -kunnianosoitus, yksi oma luola (Kristallikuilu).
// Oma grafiikka ja oma pohja. Näppäimistö tietokoneella, napit puhelimessa.

(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const pad = document.getElementById("pad");
  const HUD = 28;
  const PW = 12;
  const PH = 16;
  const GRAVITY = 0.18;
  const JUMP = -Math.sqrt(42 * 2 * GRAVITY);
  const SPEED = 2.1;
  const MAX_FALL = 6;
  const NUDGE = 12;
  const FALL_LIMIT = 70;
  const MAX_AIR = 60 * 60;
  const FONT = {
    A: [14, 17, 17, 31, 17, 17, 17],
    B: [30, 17, 17, 30, 17, 17, 30],
    C: [15, 16, 16, 16, 16, 16, 15],
    D: [30, 17, 17, 17, 17, 17, 30],
    E: [31, 16, 16, 30, 16, 16, 31],
    F: [31, 16, 16, 30, 16, 16, 16],
    G: [15, 16, 16, 19, 17, 17, 15],
    H: [17, 17, 17, 31, 17, 17, 17],
    I: [14, 4, 4, 4, 4, 4, 14],
    J: [7, 2, 2, 2, 2, 18, 12],
    K: [17, 18, 20, 24, 20, 18, 17],
    L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17],
    N: [17, 25, 21, 19, 17, 17, 17],
    O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16],
    R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 17, 10, 4],
    W: [17, 17, 17, 21, 21, 21, 10],
    Y: [17, 17, 10, 4, 4, 4, 4],
    Z: [31, 1, 2, 4, 8, 16, 31],
    Ä: [10, 0, 14, 17, 31, 17, 17],
    Ö: [10, 0, 14, 17, 17, 17, 14],
    0: [14, 17, 19, 21, 25, 17, 14],
    1: [4, 12, 4, 4, 4, 4, 14],
    2: [14, 17, 1, 6, 8, 16, 31],
    3: [30, 1, 1, 14, 1, 1, 30],
    4: [2, 6, 10, 18, 31, 2, 2],
    5: [31, 16, 30, 1, 1, 17, 14],
    6: [6, 8, 16, 30, 17, 17, 14],
    7: [31, 1, 2, 4, 8, 8, 8],
    8: [14, 17, 17, 14, 17, 17, 14],
    9: [14, 17, 17, 15, 1, 2, 12],
    " ": [0, 0, 0, 0, 0, 0, 0],
    "+": [0, 4, 4, 31, 4, 4, 0],
    "!": [4, 4, 4, 4, 4, 0, 4],
    "/": [1, 2, 2, 4, 8, 8, 16],
  };

  const solids = [
    { x: 0, y: 0, w: 190, h: 16 },
    { x: 0, y: 0, w: 16, h: 192 },
    { x: 304, y: 0, w: 16, h: 192 },
    { x: 16, y: 160, w: 80, h: 32, floor: true },
    { x: 128, y: 160, w: 56, h: 16, floor: true },
    { x: 200, y: 128, w: 104, h: 16, floor: true },
  ];

  const keyDefs = [
    { x: 70, y: 150, color: "#5cecff" },
    { x: 156, y: 150, color: "#ffe14a" },
    { x: 228, y: 118, color: "#ff7ad9" },
    { x: 292, y: 118, color: "#9dff7a" },
  ];

  const portal = { x: 286, y: 98, w: 16, h: 30 };

  function freshEnemies() {
    return [
      { kind: "bot", x: 262, y: 112, w: 14, h: 16, min: 258, max: 278, dir: 1, speed: 0.65 },
    ];
  }

  const specks = Array.from({ length: 36 }, (_, i) => ({
    x: 20 + ((i * 47) % 280),
    y: 22 + ((i * 29) % 130),
    c: i % 3 === 0 ? "#2c2348" : "#1d3050",
  }));

  const player = {
    x: 24, y: 144, vx: 0, vy: 0, face: 1, onGround: false,
    coyote: 0, mercy: 0, anim: 0, fallFrom: 144,
  };
  let keys = keyDefs.map((k) => ({ ...k, got: false }));
  let enemies = freshEnemies();
  let sparks = [];
  let mode = "title";
  let lives = 3;
  let air = MAX_AIR;
  let jumpBuffer = 0;
  let deadTimer = 0;
  let reason = "";
  let shake = 0;
  let frame = 0;
  let portalAnnounced = false;

  const held = { left: false, right: false, jump: false };
  const touch = { left: false, right: false };

  let audio;
  function ac() {
    if (!audio) audio = new AudioContext();
    if (audio.state === "suspended") audio.resume();
    return audio;
  }
  function tone(freq, dur, type, vol, delay = 0, slide) {
    const a = ac();
    const t = a.currentTime + delay;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g);
    g.connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function overlaps(x, y, w, h, s) {
    return x < s.x + s.w && x + w > s.x && y < s.y + s.h && y + h > s.y;
  }
  function hitsSolid(x, y) {
    if (x < 0 || y < 0 || x + PW > 320) return true;
    return solids.some((s) => overlaps(x, y, PW, PH, s));
  }
  function inSpikes(x, y) {
    if (y + PH < 178 || x + PW < 16 || x > 304) return false;
    return !hitsSolid(x, y);
  }

  function moveAxis(axis, dist) {
    const step = Math.sign(dist);
    let left = Math.abs(dist);
    let blocked = false;
    while (left > 1e-6) {
      const s = Math.min(1, left);
      player[axis] += step * s;
      if (hitsSolid(player.x, player.y)) {
        player[axis] -= step * s;
        if (axis === "x") {
          for (let n = 1; n <= NUDGE; n++) {
            if (!hitsSolid(player.x + step * s, player.y - n)) {
              player.y -= n;
              player.x += step * s;
              return false;
            }
          }
        }
        blocked = true;
        break;
      }
      left -= s;
    }
    return blocked;
  }

  function burst(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      const sp = 0.7 + Math.random();
      sparks.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.4,
        life: 16 + (i % 5), color,
      });
    }
  }

  function resetRoom() {
    player.x = 24;
    player.y = 144;
    player.vx = 0;
    player.vy = 0;
    player.face = 1;
    player.onGround = false;
    player.coyote = 0;
    player.mercy = 80;
    player.fallFrom = 144;
    keys = keyDefs.map((k) => ({ ...k, got: false }));
    enemies = freshEnemies();
    sparks = [];
    air = MAX_AIR;
    jumpBuffer = 0;
    portalAnnounced = false;
    reason = "";
  }

  function fullReset() {
    lives = 3;
    resetRoom();
    player.mercy = 0;
  }

  function kill(why) {
    if (mode !== "play" || player.mercy > 0) return;
    reason = why;
    lives -= 1;
    mode = lives > 0 ? "dead" : "over";
    deadTimer = mode === "dead" ? 50 : 0;
    shake = 8;
    try { tone(160, 0.28, "sawtooth", 0.05, 0, 50); } catch (e) { /* ääni voi olla estetty */ }
  }

  function tryJump() {
    if (player.onGround || player.coyote > 0) {
      player.vy = JUMP;
      player.onGround = false;
      player.coyote = 0;
      jumpBuffer = 0;
      try { tone(210, 0.07, "square", 0.035); } catch (e) { /* hiljainen */ }
      return true;
    }
    return false;
  }

  function dirFromInput() {
    let d = 0;
    if (held.left || touch.left) d -= 1;
    if (held.right || touch.right) d += 1;
    return d;
  }

  function updateEnemies() {
    for (const e of enemies) {
      e.x += e.dir * e.speed;
      if (e.x < e.min) { e.x = e.min; e.dir = 1; }
      if (e.x + e.w > e.max) { e.x = e.max - e.w; e.dir = -1; }
    }
  }

  function updatePlay() {
    const dir = dirFromInput();
    player.vx = dir * SPEED;
    if (dir) player.face = dir;
    if (jumpBuffer > 0) {
      jumpBuffer -= 1;
      tryJump();
    }

    const wasGround = player.onGround;
    player.vy = Math.min(MAX_FALL, player.vy + GRAVITY);
    if (moveAxis("x", player.vx)) player.vx = 0;
    const falling = player.vy > 0;
    const hitY = moveAxis("y", player.vy);
    if (hitY) {
      if (falling) {
        const drop = player.y - player.fallFrom;
        player.onGround = true;
        if (drop > FALL_LIMIT) kill("PUTOUS");
      }
      player.vy = 0;
    } else {
      player.onGround = hitsSolid(player.x, player.y + 1);
    }
    if (player.onGround) {
      player.coyote = 7;
      player.fallFrom = player.y;
      if (dir) player.anim += 1;
    } else if (wasGround) {
      player.fallFrom = player.y;
    } else if (player.coyote > 0) {
      player.coyote -= 1;
    }

    if (player.mercy > 0) player.mercy -= 1;
    if (inSpikes(player.x, player.y)) kill("PIIKIT");

    if (mode !== "play") return;

    for (const e of enemies) {
      if (player.mercy > 0) continue;
      if (overlaps(player.x + 2, player.y + 2, PW - 4, PH - 4, e)) kill("OSUMA");
    }

    if (mode !== "play") return;

    for (const k of keys) {
      if (k.got) continue;
      if (Math.abs(player.x + PW / 2 - k.x) < 11 && Math.abs(player.y + PH / 2 - k.y) < 12) {
        k.got = true;
        burst(k.x, k.y, k.color);
        try {
          tone(620, 0.06, "square", 0.04);
          tone(880, 0.09, "square", 0.04, 0.05);
        } catch (e) { /* hiljainen */ }
      }
    }
    const all = keys.every((k) => k.got);
    if (all && !portalAnnounced) {
      portalAnnounced = true;
      burst(portal.x + 8, portal.y + 16, "#9dff7a");
      try {
        tone(523, 0.08, "square", 0.04);
        tone(659, 0.08, "square", 0.04, 0.07);
        tone(784, 0.12, "square", 0.04, 0.14);
      } catch (e) { /* hiljainen */ }
    }
    if (all && overlaps(player.x, player.y, PW, PH, portal)) {
      mode = "won";
      burst(player.x + 6, player.y, "#ffe14a");
      try {
        [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, "square", 0.045, i * 0.09));
      } catch (e) { /* hiljainen */ }
    }

    air -= 1;
    if (air <= 0) kill("ILMA LOPPUI");
    updateEnemies();
  }

  function update() {
    frame += 1;
    if (shake > 0) shake -= 1;
    for (const s of sparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.08;
      s.life -= 1;
    }
    sparks = sparks.filter((s) => s.life > 0);

    if (mode === "title" || mode === "won" || mode === "over") {
      updateEnemies();
      return;
    }
    if (mode === "dead") {
      deadTimer -= 1;
      if (deadTimer <= 0) {
        resetRoom();
        mode = "play";
      }
      return;
    }
    updatePlay();
  }

  function textWidth(str, scale) {
    return [...str].length * 6 * scale;
  }
  function drawText(str, x, y, color, scale = 1) {
    ctx.fillStyle = color;
    let cx = x;
    for (const ch of str.toUpperCase()) {
      const g = FONT[ch] || FONT[" "];
      for (let row = 0; row < 7; row++) {
        const bits = g[row];
        for (let col = 0; col < 5; col++) {
          if (bits & (16 >> col)) ctx.fillRect(cx + col * scale, y + row * scale, scale, scale);
        }
      }
      cx += 6 * scale;
    }
  }
  function centerText(str, y, color, scale = 1) {
    drawText(str, (320 - textWidth(str, scale)) / 2, y, color, scale);
  }

  function drawBrick(x, y, w, h, floor) {
    ctx.fillStyle = floor ? "#8d5340" : "#5c4036";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(30,12,8,0.45)";
    for (let yy = 8; yy < h; yy += 8) ctx.fillRect(x, y + yy, w, 1);
    const rows = Math.ceil(h / 8);
    for (let row = 0; row < rows; row++) {
      const oy = (row % 2) * 8;
      for (let xx = oy; xx < w; xx += 16) ctx.fillRect(x + xx, y + row * 8, 1, Math.min(8, h - row * 8));
    }
    if (floor) {
      ctx.fillStyle = "#ffd8b0";
      ctx.fillRect(x, y, w, 2);
      ctx.fillStyle = "#c4844c";
      ctx.fillRect(x, y + 2, w, 1);
    }
    ctx.fillStyle = "#2a140e";
    ctx.fillRect(x, y + h - 1, w, 1);
  }

  function drawWilly(x, y) {
    if (player.mercy > 0 && Math.floor(frame / 4) % 2 === 0) return;
    const fly = player.vy < -0.4;
    const fall = player.vy > 0.8 && !player.onGround;
    const step = Math.floor(player.anim / 5) % 2;
    ctx.save();
    ctx.translate(Math.round(x + PW / 2), Math.round(y + PH));
    ctx.scale(player.face, 1);
    const px = [
      "....hhhhhh..",
      "...hHHHHhH..",
      "...hsssssh..",
      "...hsEEssh..",
      "....ssss....",
      "...bbbbbb...",
      step && !fly && !fall ? "..bBbbBbbB.." : "..bbbbbbbb..",
      "...bb..bb...",
      fly ? "...b....b..." : fall ? "..b....b...." : step ? "..f....ff..." : "..ff....f...",
      "............",
    ];
    const colors = {
      h: "#ffe14a", H: "#e0b020", s: "#f0b898", E: "#fff8f0",
      b: "#3a62e0", B: "#dce6ff", f: "#1a1420",
    };
    px.forEach((row, ry) => {
      [...row].forEach((ch, rx) => {
        if (ch === "." || !colors[ch]) return;
        ctx.fillStyle = colors[ch];
        ctx.fillRect(-6 + rx, -16 + ry, 1, 1);
      });
    });
    ctx.restore();
  }

  function drawBot(e) {
    const x = Math.round(e.x);
    const y = Math.round(e.y);
    ctx.fillStyle = "#d23a48";
    ctx.fillRect(x + 2, y + 3, 10, 8);
    ctx.fillStyle = "#f2f2f6";
    ctx.fillRect(x + 4, y + 5, 6, 3);
    ctx.fillStyle = "#1a1428";
    const eye = e.dir > 0 ? 7 : 4;
    ctx.fillRect(x + eye, y + 6, 2, 2);
    ctx.fillStyle = "#8888a0";
    ctx.fillRect(x + 3, y + 11, 3, 4);
    ctx.fillRect(x + 8, y + 11, 3, 4);
    ctx.fillStyle = "#ffd0a0";
    ctx.fillRect(x + 6, y, 2, 3);
  }

  function drawKey(k) {
    if (k.got) return;
    const bob = Math.sin(frame / 10 + k.x) * 1.5;
    const x = k.x;
    const y = k.y + bob;
    ctx.fillStyle = k.color;
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x + 4, y);
    ctx.lineTo(x, y + 5);
    ctx.lineTo(x - 4, y);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(x - 1, y - 1, 2, 2);
  }

  function drawPortal() {
    const open = keys.every((k) => k.got);
    const x = portal.x;
    const y = portal.y;
    ctx.fillStyle = open ? "#143028" : "#1a1814";
    ctx.fillRect(x, y, portal.w, portal.h);
    if (open) {
      const g = 0.45 + 0.25 * Math.sin(frame / 6);
      ctx.fillStyle = `rgba(150, 255, 180, ${g})`;
      ctx.fillRect(x + 3, y + 3, portal.w - 6, portal.h - 6);
      ctx.fillStyle = "#eafff0";
      ctx.fillRect(x + 6, y + 8, 4, portal.h - 14);
    } else {
      ctx.fillStyle = "#6a5a30";
      for (let i = 0; i < 4; i++) ctx.fillRect(x + 2, y + 4 + i * 7, portal.w - 4, 2);
      ctx.fillStyle = "#a02828";
      ctx.fillRect(x + 6, y + 2, 4, 2);
    }
    ctx.fillStyle = "#c8a060";
    ctx.fillRect(x - 1, y, 1, portal.h);
    ctx.fillRect(x + portal.w, y, 1, portal.h);
  }

  function drawSpikes() {
    ctx.fillStyle = "#120c12";
    ctx.fillRect(16, 176, 288, 16);
    for (let x = 18; x < 302; x += 8) {
      if (x < 96) continue;
      ctx.fillStyle = x % 16 === 2 ? "#f4f4f8" : "#b8b8c8";
      ctx.beginPath();
      ctx.moveTo(x, 190);
      ctx.lineTo(x + 3, 178);
      ctx.lineTo(x + 6, 190);
      ctx.fill();
    }
  }

  function drawWorld() {
    ctx.save();
    if (shake) ctx.translate((frame % 2 ? 1 : -1) * Math.min(2, shake), 0);
    ctx.translate(0, HUD);

    ctx.fillStyle = "#120e22";
    ctx.fillRect(0, 0, 320, 192);
    const sky = ctx.createLinearGradient(0, 0, 0, 160);
    sky.addColorStop(0, "#1a1440");
    sky.addColorStop(1, "#101828");
    ctx.fillStyle = sky;
    ctx.fillRect(16, 16, 288, 144);
    ctx.fillStyle = "rgba(255, 214, 140, 0.10)";
    ctx.fillRect(200, 0, 104, 128);
    ctx.fillStyle = "rgba(255, 236, 190, 0.16)";
    ctx.fillRect(236, 0, 28, 120);

    for (const s of specks) {
      ctx.fillStyle = s.c;
      ctx.fillRect(s.x, s.y, 2, 2);
    }
    ctx.fillStyle = "#2a2038";
    for (const [x, len] of [[28, 18], [54, 28], [86, 16], [118, 34], [154, 22]]) {
      ctx.beginPath();
      ctx.moveTo(x, 16);
      ctx.lineTo(x + 7, 16);
      ctx.lineTo(x + 3, 16 + len);
      ctx.fill();
    }

    drawSpikes();
    for (const s of solids) drawBrick(s.x, s.y, s.w, s.h, s.floor);
    drawPortal();
    for (const k of keys) drawKey(k);
    for (const e of enemies) drawBot(e);
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life / 16);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, 2, 2);
      ctx.globalAlpha = 1;
    }
    if (mode !== "dead") drawWilly(player.x, player.y);
    ctx.restore();
  }

  function drawHud() {
    ctx.fillStyle = "#100c16";
    ctx.fillRect(0, 0, 320, HUD);
    ctx.fillStyle = "#6a5030";
    ctx.fillRect(0, HUD - 1, 320, 1);
    drawText("KRISTALLIKUILU", 6, 3, "#f0d090");
    for (let i = 0; i < 3; i++) {
      const x = 292 - (2 - i) * 10;
      ctx.fillStyle = i < lives ? "#e23b4a" : "#3a2430";
      ctx.fillRect(x + 2, 4, 2, 2);
      ctx.fillRect(x, 6, 6, 2);
      ctx.fillRect(x + 1, 8, 4, 2);
      ctx.fillRect(x + 2, 10, 2, 2);
    }
    drawText("ILMA", 6, 16, "#d0d4e8");
    const barW = 118;
    ctx.fillStyle = "#241c28";
    ctx.fillRect(32, 16, barW, 7);
    const ratio = Math.max(0, air / MAX_AIR);
    ctx.fillStyle = ratio < 0.28 ? "#e23b4a" : ratio < 0.55 ? "#f0c040" : "#f4f6ff";
    ctx.fillRect(32, 16, Math.ceil(barW * ratio), 7);
    keys.forEach((k, i) => {
      const x = 168 + i * 12;
      ctx.fillStyle = k.got ? k.color : "#3a3448";
      ctx.beginPath();
      ctx.moveTo(x, 15);
      ctx.lineTo(x + 4, 19);
      ctx.lineTo(x, 23);
      ctx.lineTo(x - 4, 19);
      ctx.fill();
    });
    const got = keys.filter((k) => k.got).length;
    drawText(`${got}/4`, 214, 16, "#f0d090");
  }

  function panel(y, h) {
    ctx.fillStyle = "rgba(8, 6, 16, 0.78)";
    ctx.fillRect(28, y, 264, h);
    ctx.strokeStyle = "#6a5030";
    ctx.strokeRect(28.5, y + 0.5, 263, h - 1);
  }

  function drawOverlay() {
    if (mode === "play") return;
    if (mode === "title") {
      panel(HUD + 28, 112);
      centerText("MANIC MINER", HUD + 38, "#ffe14a", 2);
      centerText("KERÄÄ 4 AVAINTA", HUD + 62, "#f4f6ff");
      centerText("HYPÄÄ LÄHELTÄ REUNAA", HUD + 76, "#f0d090");
      centerText("PIIKIT TAPPAVAT", HUD + 90, "#e23b4a");
      if (Math.floor(frame / 30) % 2 === 0) centerText("ALOITA", HUD + 110, "#9dff7a");
    } else if (mode === "dead") {
      centerText(reason, HUD + 86, "#ffe14a");
    } else if (mode === "over") {
      panel(HUD + 48, 72);
      centerText("PELI OHI", HUD + 62, "#e23b4a", 2);
      if (Math.floor(frame / 30) % 2 === 0) centerText("NAPAUTA", HUD + 90, "#f0d090");
    } else if (mode === "won") {
      panel(HUD + 40, 84);
      centerText("VAPAUS", HUD + 52, "#9dff7a", 2);
      centerText("WILLY PÄÄSI ULOS", HUD + 78, "#f4f6ff");
      if (Math.floor(frame / 30) % 2 === 0) centerText("NAPAUTA", HUD + 96, "#f0d090");
    }
  }

  function draw() {
    ctx.clearRect(0, 0, 320, 220);
    drawWorld();
    drawHud();
    drawOverlay();
  }

  function beginFromTitle() {
    try { ac(); } catch (e) { /* selain estää äänen */ }
    if (mode === "title" || mode === "over" || mode === "won") {
      fullReset();
      mode = "play";
      jumpBuffer = 0;
    }
  }

  const jumpCodes = new Set(["Space", "ArrowUp", "KeyW", "KeyZ"]);
  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (e.code === "ArrowLeft" || e.code === "KeyA") held.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") held.right = true;
    if (jumpCodes.has(e.code)) {
      if (mode !== "play") beginFromTitle();
      else jumpBuffer = 8;
    } else if (mode !== "play" && e.code !== "F5" && e.code !== "F12") {
      beginFromTitle();
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") held.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") held.right = false;
  });
  window.addEventListener("blur", () => {
    held.left = held.right = false;
    touch.left = touch.right = false;
  });

  function bindHold(button, onDown, onUp) {
    button.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      button.classList.add("held");
      button.setPointerCapture(e.pointerId);
      onDown();
    });
    const release = () => {
      button.classList.remove("held");
      onUp();
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
  }
  bindHold(
    document.getElementById("btn-left"),
    () => { if (mode !== "play") beginFromTitle(); touch.left = true; },
    () => { touch.left = false; }
  );
  bindHold(
    document.getElementById("btn-right"),
    () => { if (mode !== "play") beginFromTitle(); touch.right = true; },
    () => { touch.right = false; }
  );
  bindHold(
    document.getElementById("btn-jump"),
    () => {
      if (mode !== "play") beginFromTitle();
      else jumpBuffer = 8;
    },
    () => {}
  );
  canvas.addEventListener("pointerdown", () => {
    if (mode !== "play") beginFromTitle();
  });

  const coarse = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  pad.hidden = !coarse;

  function fit() {
    const padH = pad.hidden ? 0 : 96;
    const availW = window.innerWidth - 16;
    const availH = window.innerHeight - padH - 16;
    let scale = Math.min(availW / 320, availH / 220);
    if (scale >= 2) scale = Math.floor(scale);
    canvas.style.width = `${Math.max(160, Math.floor(320 * scale))}px`;
    canvas.style.height = `${Math.max(110, Math.floor(220 * scale))}px`;
  }
  window.addEventListener("resize", fit);
  fit();

  let last = performance.now();
  let acc = 0;
  function loop(now) {
    if (document.hidden) {
      last = now;
      acc = 0;
      requestAnimationFrame(loop);
      return;
    }
    let dt = now - last;
    last = now;
    if (dt > 80) dt = 80;
    acc += dt;
    let steps = 0;
    while (acc >= 1000 / 60 && steps < 4) {
      update();
      acc -= 1000 / 60;
      steps += 1;
    }
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
