// Manic Miner -kunnianosoitus: kaksi omaa luolaa (Kristallikuilu ja Sulattokone).
// Oma grafiikka, fysiikka ja äänet. Näppäimistö tietokoneella, napit puhelimessa.

(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const bar = document.getElementById("bar");
  const pad = document.getElementById("pad");
  const soundButton = document.getElementById("btn-sound");
  const levelButtons = Array.from(document.querySelectorAll(".btn-level"));

  const W = 320;
  const H = 220;
  const HUD = 28;
  const WORLD_H = H - HUD;
  const PW = 12;
  const PH = 16;
  const GRAVITY = 0.18;
  const JUMP = -Math.sqrt(42 * 2 * GRAVITY);
  const SPEED = 2.1;
  const MAX_FALL = 6;
  const NUDGE = 6;
  const FALL_LIMIT = 70;
  const CRUMBLE_HP = 42;
  const CRUMBLE_REGEN = 270;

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
    Q: [14, 17, 17, 17, 21, 18, 13],
    R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 17, 10, 4],
    W: [17, 17, 17, 21, 21, 21, 10],
    X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4],
    Z: [31, 1, 2, 4, 8, 16, 31],
    Ä: [10, 0, 14, 17, 31, 17, 17],
    Ö: [10, 0, 14, 17, 17, 17, 14],
    Å: [4, 0, 14, 17, 31, 17, 17],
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
    "-": [0, 0, 0, 31, 0, 0, 0],
    ":": [0, 4, 4, 0, 4, 4, 0],
    ".": [0, 0, 0, 0, 0, 12, 12],
    "!": [4, 4, 4, 4, 4, 0, 4],
    "/": [1, 2, 2, 4, 8, 8, 16],
  };

  const LEVELS = [
    {
      name: "KRISTALLIKUILU",
      maxAir: 60 * 60,
      style: "crystal",
      palette: {
        bgTop: "#1a1440",
        bgBottom: "#101828",
        wall: "#5c4036",
        floor: "#8d5340",
        floorHi: "#ffd8b0",
        floorMid: "#c4844c",
        crumble: "#5aa8c8",
        crumbleHi: "#c8f6ff",
      },
      spawn: { x: 24, y: 148 },
      solids: [
        { x: 0, y: 0, w: 196, h: 16 },
        { x: 0, y: 0, w: 16, h: 192 },
        { x: 304, y: 0, w: 16, h: 192 },
        { x: 16, y: 164, w: 68, h: 28, floor: true },
        { x: 112, y: 150, w: 60, h: 12, floor: true },
        { x: 196, y: 126, w: 108, h: 12, floor: true },
        { x: 124, y: 94, w: 52, h: 12, floor: true },
        { x: 16, y: 80, w: 54, h: 12, floor: true },
      ],
      crumbles: [
        { x: 92, y: 94, w: 16, h: 10 },
        { x: 108, y: 94, w: 16, h: 10 },
      ],
      hazards: [
        { x: 84, y: 178, w: 220, h: 14, kind: "spikes", reason: "PIIKIT" },
      ],
      keys: [
        { x: 64, y: 152, color: "#5cecff" },
        { x: 142, y: 138, color: "#ffe14a" },
        { x: 286, y: 114, color: "#ff7ad9" },
        { x: 108, y: 82, color: "#9dff7a" },
      ],
      enemies: [
        { kind: "bot", x: 248, y: 110, w: 14, h: 16, min: 214, max: 274, dir: 1, speed: 0.7 },
      ],
      portal: { x: 22, y: 50, w: 16, h: 30 },
      theme: [220, 0, 262, 330, 0, 294, 262, 196, 0, 220, 247, 330],
      bass: [110, 110, 98, 110],
      tempo: 16,
    },
    {
      name: "SULATTOKONE",
      maxAir: 75 * 60,
      style: "foundry",
      palette: {
        bgTop: "#141f2a",
        bgBottom: "#241114",
        wall: "#434c5c",
        floor: "#5a6678",
        floorHi: "#c8d6e8",
        floorMid: "#8494aa",
        crumble: "#c87838",
        crumbleHi: "#ffe0a8",
      },
      spawn: { x: 24, y: 152 },
      solids: [
        { x: 0, y: 0, w: 72, h: 16 },
        { x: 148, y: 0, w: 172, h: 16 },
        { x: 0, y: 0, w: 16, h: 192 },
        { x: 304, y: 0, w: 16, h: 192 },
        { x: 16, y: 168, w: 56, h: 24, floor: true },
        { x: 92, y: 168, w: 84, h: 10, floor: true, conveyor: -0.65 },
        { x: 196, y: 168, w: 74, h: 24, floor: true },
        { x: 274, y: 142, w: 30, h: 10, floor: true },
        { x: 204, y: 116, w: 48, h: 10, floor: true },
        { x: 50, y: 116, w: 82, h: 10, floor: true, conveyor: 0.65 },
        { x: 16, y: 90, w: 30, h: 10, floor: true },
        { x: 68, y: 64, w: 78, h: 10, floor: true },
        { x: 210, y: 64, w: 52, h: 10, floor: true, conveyor: 0.75 },
        { x: 262, y: 64, w: 42, h: 10, floor: true },
      ],
      crumbles: [
        { x: 156, y: 116, w: 16, h: 10 },
        { x: 172, y: 116, w: 16, h: 10 },
        { x: 188, y: 116, w: 16, h: 10 },
        { x: 162, y: 64, w: 16, h: 10 },
        { x: 178, y: 64, w: 16, h: 10 },
      ],
      hazards: [
        { x: 72, y: 180, w: 124, h: 12, kind: "lava", reason: "LAAVA" },
        { x: 270, y: 180, w: 34, h: 12, kind: "lava", reason: "LAAVA" },
        { x: 242, y: 108, w: 8, h: 8, kind: "coil", reason: "SÄHKÖ" },
      ],
      keys: [
        { x: 134, y: 156, color: "#5cecff" },
        { x: 256, y: 156, color: "#ffe14a" },
        { x: 180, y: 104, color: "#ff7ad9" },
        { x: 88, y: 104, color: "#ff9b4a" },
        { x: 106, y: 52, color: "#c88aff" },
        { x: 236, y: 52, color: "#9dff7a" },
      ],
      enemies: [
        { kind: "bot", x: 224, y: 152, w: 14, h: 16, min: 204, max: 262, dir: 1, speed: 0.72 },
        { kind: "drone", x: 138, y: 92, w: 12, h: 12, minY: 76, maxY: 154, dir: 1, speed: 0.8 },
        { kind: "sawbot", x: 96, y: 48, w: 14, h: 16, min: 74, max: 140, dir: -1, speed: 0.9 },
      ],
      portal: { x: 282, y: 34, w: 16, h: 30 },
      theme: [196, 247, 294, 0, 330, 294, 247, 220, 196, 262, 330, 392, 330, 0, 294, 247],
      bass: [98, 110, 131, 98],
      tempo: 13,
    },
  ];

  const specks = Array.from({ length: 36 }, (_, i) => ({
    x: 20 + ((i * 47) % 280),
    y: 22 + ((i * 29) % 130),
    c: i % 3 === 0 ? "#2c2348" : "#1d3050",
  }));

  function readStorage(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function writeStorage(key, val) {
    try { localStorage.setItem(key, val); } catch { /* ignore */ }
  }

  let levelIndex = 0;
  let level = LEVELS[0];
  let crumbles = [];
  let keys = [];
  let enemies = [];
  let sparks = [];

  const player = {
    x: 24, y: 148, vx: 0, vy: 0, face: 1, onGround: false,
    coyote: 0, mercy: 0, anim: 0, fallFrom: 148,
  };

  let mode = "title"; // title | play | dead | clear | over | won
  let lives = 3;
  let score = 0;
  let lastBonus = 0;
  let air = level.maxAir;
  let jumpBuffer = 0;
  let stateTimer = 0;
  let reason = "";
  let shake = 0;
  let frame = 0;
  let portalAnnounced = false;

  const held = { left: false, right: false };
  const touch = { left: false, right: false };

  let audio;
  let master;
  let muted = readStorage("miner-sound") === "off";
  let musicTimer = 0;
  let musicStep = 0;
  let stepTick = 0;

  function paintSoundButton() {
    soundButton.setAttribute("aria-pressed", muted ? "true" : "false");
    soundButton.textContent = muted ? "HILJAA" : "ÄÄNET";
    soundButton.setAttribute("aria-label", muted ? "Äänet pois" : "Äänet päällä");
  }

  function paintLevelButtons() {
    levelButtons.forEach((btn, idx) => {
      if (idx === levelIndex) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });
  }

  function ac() {
    if (!audio) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audio = new Ctx();
      master = audio.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(audio.destination);
    }
    if (audio.state === "suspended") audio.resume();
    return audio;
  }

  function tone(freq, dur, type, vol, delay = 0, slide) {
    if (!audio || muted || !freq) return;
    const t = audio.currentTime + delay;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(1, slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function noise(dur, vol, freq = 500) {
    if (!audio || muted) return;
    const n = Math.max(1, Math.floor(audio.sampleRate * dur));
    const buf = audio.createBuffer(1, n, audio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const g = audio.createGain();
    src.buffer = buf;
    filter.type = "lowpass";
    filter.frequency.value = freq;
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start();
  }

  function setMuted(next) {
    muted = next;
    writeStorage("miner-sound", next ? "off" : "on");
    if (master) master.gain.value = next ? 0 : 1;
    paintSoundButton();
    if (!next) tone(660, 0.07, "square", 0.07);
  }

  function updateMusic() {
    if (!audio || muted || (mode !== "play" && mode !== "title")) return;
    musicTimer += 1;
    if (musicTimer < level.tempo) return;
    musicTimer = 0;
    const note = level.theme[musicStep % level.theme.length];
    tone(note, 0.16, "square", 0.042);
    if (musicStep % 4 === 0) {
      const b = level.bass[Math.floor(musicStep / 4) % level.bass.length];
      tone(b, 0.2, "triangle", 0.058);
    }
    musicStep += 1;
  }

  function overlaps(x, y, w, h, s) {
    return x < s.x + s.w && x + w > s.x && y < s.y + s.h && y + h > s.y;
  }

  function hitsSolid(x, y) {
    if (x < 0 || y < 0 || x + PW > W) return true;
    for (const s of level.solids) {
      if (overlaps(x, y, PW, PH, s)) return true;
    }
    for (const c of crumbles) {
      if (c.hp > 0 && overlaps(x, y, PW, PH, c)) return true;
    }
    return false;
  }

  function groundSurface(x, y) {
    for (const s of level.solids) {
      if (overlaps(x, y + 1, PW, PH, s) && !overlaps(x, y, PW, PH, s)) {
        return s;
      }
    }
    return null;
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
        if (axis === "x" && !player.onGround && player.vy >= -0.5) {
          let nudged = false;
          for (let n = 1; n <= NUDGE; n++) {
            if (!hitsSolid(player.x + step * s, player.y - n)) {
              player.y -= n;
              player.x += step * s;
              nudged = true;
              break;
            }
          }
          if (nudged) {
            left -= s;
            continue;
          }
        }
        blocked = true;
        break;
      }
      left -= s;
    }
    return blocked;
  }

  function burst(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const sp = 0.7 + Math.random();
      sparks.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.4,
        life: 16 + (i % 5), color,
      });
    }
  }

  function loadLevel(idx, keepMercy = false) {
    levelIndex = idx;
    level = LEVELS[levelIndex];
    paintLevelButtons();
    player.x = level.spawn.x;
    player.y = level.spawn.y;
    player.vx = 0;
    player.vy = 0;
    player.face = 1;
    player.onGround = false;
    player.coyote = 0;
    player.mercy = keepMercy ? 70 : 0;
    player.fallFrom = level.spawn.y;
    crumbles = level.crumbles.map((c) => ({ ...c, hp: CRUMBLE_HP, regen: 0 }));
    keys = level.keys.map((k) => ({ ...k, got: false }));
    enemies = level.enemies.map((e) => ({ ...e }));
    sparks = [];
    air = level.maxAir;
    jumpBuffer = 0;
    portalAnnounced = false;
    reason = "";
    musicTimer = 0;
    musicStep = 0;
  }

  function resetRoom() {
    loadLevel(levelIndex, true);
  }

  function fullReset(startIndex = 0) {
    lives = 3;
    score = 0;
    lastBonus = 0;
    loadLevel(startIndex, false);
  }

  function selectLevel(idx) {
    try { ac(); } catch { /* selain estää äänen */ }
    lives = 3;
    score = 0;
    lastBonus = 0;
    loadLevel(idx, false);
    mode = "play";
    jumpBuffer = 0;
  }

  function kill(why) {
    if (mode !== "play" || player.mercy > 0) return;
    reason = why;
    lives -= 1;
    mode = lives > 0 ? "dead" : "over";
    stateTimer = mode === "dead" ? 54 : 0;
    shake = 8;
    burst(player.x + PW / 2, player.y + PH / 2, why === "SÄHKÖ" ? "#7cf0ff" : "#ff6b4a", 12);
    if (why === "SÄHKÖ") {
      tone(640, 0.14, "sawtooth", 0.08, 0, 120);
      tone(480, 0.16, "square", 0.06, 0.08, 90);
    } else if (why === "LAAVA") {
      tone(150, 0.28, "sawtooth", 0.08, 0, 48);
      noise(0.3, 0.2, 650);
    } else {
      tone(200, 0.32, "sawtooth", 0.08, 0, 42);
      noise(0.22, 0.18, 280);
    }
  }

  function tryJump() {
    if (player.onGround || player.coyote > 0) {
      player.vy = JUMP;
      player.onGround = false;
      player.coyote = 0;
      jumpBuffer = 0;
      tone(190, 0.06, "square", 0.07);
      tone(380, 0.08, "square", 0.045, 0.03);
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
      if (e.kind === "drone") {
        e.y += e.dir * e.speed;
        if (e.y < e.minY) { e.y = e.minY; e.dir = 1; }
        if (e.y + e.h > e.maxY) { e.y = e.maxY - e.h; e.dir = -1; }
      } else {
        e.x += e.dir * e.speed;
        if (e.x < e.min) { e.x = e.min; e.dir = 1; }
        if (e.x + e.w > e.max) { e.x = e.max - e.w; e.dir = -1; }
      }
    }
  }

  function updateCrumbles() {
    for (const c of crumbles) {
      if (c.hp > 0) {
        const standing = player.onGround
          && player.x + PW > c.x
          && player.x < c.x + c.w
          && Math.abs(player.y + PH - c.y) <= 1.5;
        if (standing) {
          c.hp -= 1;
          if (c.hp % 10 === 0 && c.hp > 0) {
            sparks.push({
              x: c.x + Math.random() * c.w,
              y: c.y + c.h,
              vx: (Math.random() - 0.5) * 0.5,
              vy: 0.4,
              life: 14,
              color: level.palette.crumbleHi,
            });
            tone(140 + c.hp * 2, 0.025, "triangle", 0.035);
          }
          if (c.hp <= 0) {
            c.regen = CRUMBLE_REGEN;
            burst(c.x + c.w / 2, c.y + c.h / 2, level.palette.crumble, 8);
            noise(0.09, 0.1, 340);
          }
        }
      } else if (c.regen > 0) {
        c.regen -= 1;
        if (c.regen <= 0) {
          if (!overlaps(player.x, player.y, PW, PH, c)) {
            c.hp = CRUMBLE_HP;
            burst(c.x + c.w / 2, c.y + 4, level.palette.crumbleHi, 5);
          } else {
            c.regen = 20;
          }
        }
      }
    }
  }

  function updatePlay() {
    const dir = dirFromInput();
    const surface = player.onGround ? groundSurface(player.x, player.y) : null;
    const beltPush = surface && surface.conveyor ? surface.conveyor : 0;
    player.vx = dir * SPEED + beltPush;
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
        else if (drop > 8) noise(0.05, 0.08, 220);
      }
      player.vy = 0;
    } else {
      player.onGround = hitsSolid(player.x, player.y + 1);
    }

    if (player.onGround) {
      player.coyote = 7;
      player.fallFrom = player.y;
      if (dir) {
        player.anim += 1;
        stepTick += 1;
        if (stepTick % 14 === 0) tone(120, 0.03, "square", 0.03);
      } else {
        stepTick = 0;
      }
    } else if (wasGround) {
      player.fallFrom = player.y;
    } else if (player.coyote > 0) {
      player.coyote -= 1;
    }

    if (player.mercy > 0) player.mercy -= 1;
    updateCrumbles();

    for (const hz of level.hazards) {
      if (overlaps(player.x + 2, player.y + 2, PW - 4, PH - 3, hz)) {
        kill(hz.reason);
        break;
      }
    }
    if (mode !== "play") return;

    for (const e of enemies) {
      if (player.mercy > 0) continue;
      if (overlaps(player.x + 2, player.y + 2, PW - 4, PH - 4, e)) {
        kill("OSUMA");
        break;
      }
    }
    if (mode !== "play") return;

    for (const k of keys) {
      if (k.got) continue;
      if (Math.abs(player.x + PW / 2 - k.x) < 11 && Math.abs(player.y + PH / 2 - k.y) < 12) {
        k.got = true;
        score += 100;
        burst(k.x, k.y, k.color);
        tone(620, 0.07, "square", 0.07);
        tone(880, 0.1, "square", 0.06, 0.05);
      }
    }

    const all = keys.every((k) => k.got);
    if (all && !portalAnnounced) {
      portalAnnounced = true;
      burst(level.portal.x + 8, level.portal.y + 16, "#9dff7a", 12);
      tone(523, 0.09, "square", 0.07);
      tone(659, 0.09, "square", 0.06, 0.07);
      tone(784, 0.14, "square", 0.06, 0.14);
    }

    if (all && overlaps(player.x, player.y, PW, PH, level.portal)) {
      lastBonus = Math.ceil(air / 6) * 5;
      score += lastBonus;
      burst(player.x + 6, player.y, "#ffe14a", 14);
      if (levelIndex + 1 < LEVELS.length) {
        mode = "clear";
        stateTimer = 130;
        [523, 659, 784, 880].forEach((f, i) => tone(f, 0.13, "square", 0.07, i * 0.08));
      } else {
        mode = "won";
        [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.16, "square", 0.07, i * 0.09));
      }
      return;
    }

    air -= 1;
    if (air > 0 && air < 12 * 60 && air % 48 === 0) tone(880, 0.05, "square", 0.06);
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
    updateMusic();

    if (mode === "title" || mode === "won" || mode === "over") {
      updateEnemies();
      return;
    }
    if (mode === "dead") {
      stateTimer -= 1;
      if (stateTimer <= 0) {
        resetRoom();
        mode = "play";
      }
      return;
    }
    if (mode === "clear") {
      stateTimer -= 1;
      if (stateTimer <= 0) {
        loadLevel(levelIndex + 1, false);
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
    let cx = Math.round(x);
    const cy = Math.round(y);
    for (const ch of str.toUpperCase()) {
      const g = FONT[ch] || FONT[" "];
      for (let row = 0; row < 7; row++) {
        const bits = g[row];
        for (let col = 0; col < 5; col++) {
          if (bits & (16 >> col)) ctx.fillRect(cx + col * scale, cy + row * scale, scale, scale);
        }
      }
      cx += 6 * scale;
    }
  }

  function centerText(str, y, color, scale = 1) {
    drawText(str, (W - textWidth(str, scale)) / 2, y, color, scale);
  }

  function drawSolid(s) {
    const pal = level.palette;
    if (s.conveyor) {
      drawConveyor(s);
      return;
    }
    ctx.fillStyle = s.floor ? pal.floor : pal.wall;
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = "rgba(18,10,12,0.42)";
    for (let yy = 8; yy < s.h; yy += 8) ctx.fillRect(s.x, s.y + yy, s.w, 1);
    const rows = Math.ceil(s.h / 8);
    for (let row = 0; row < rows; row++) {
      const oy = (row % 2) * 8;
      for (let xx = oy; xx < s.w; xx += 16) {
        ctx.fillRect(s.x + xx, s.y + row * 8, 1, Math.min(8, s.h - row * 8));
      }
    }
    if (s.floor) {
      ctx.fillStyle = pal.floorHi;
      ctx.fillRect(s.x, s.y, s.w, 2);
      ctx.fillStyle = pal.floorMid;
      ctx.fillRect(s.x, s.y + 2, s.w, 1);
    }
    ctx.fillStyle = "#1c1214";
    ctx.fillRect(s.x, s.y + s.h - 1, s.w, 1);
  }

  function drawConveyor(s) {
    const dir = Math.sign(s.conveyor);
    ctx.fillStyle = "#262c38";
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.fillStyle = "#485468";
    ctx.fillRect(s.x, s.y, s.w, 2);
    ctx.fillStyle = "#161a24";
    ctx.fillRect(s.x, s.y + s.h - 2, s.w, 2);

    // Animated moving treads
    const shift = Math.floor((frame * dir * 0.7) % 8);
    ctx.fillStyle = "#ffca4a";
    for (let x = s.x + 2; x < s.x + s.w - 2; x += 8) {
      let tx = x + shift;
      if (tx < s.x + 2) tx += 8;
      if (tx > s.x + s.w - 4) tx -= 8;
      ctx.fillRect(tx, s.y + 1, 3, 2);
    }

    // Directional chevron markers along belt face
    ctx.fillStyle = dir > 0 ? "#8cf4a8" : "#ff8e6b";
    const arrowShift = Math.floor((frame * dir * 0.5) % 14);
    for (let ax = s.x + 8; ax < s.x + s.w - 8; ax += 14) {
      let px = ax + arrowShift;
      if (px < s.x + 5) px += 14;
      if (px > s.x + s.w - 6) px -= 14;
      if (px >= s.x + 4 && px <= s.x + s.w - 5) {
        ctx.fillRect(px, s.y + 4, 2, 1);
        ctx.fillRect(px + dir, s.y + 5, 2, 1);
        ctx.fillRect(px, s.y + 6, 2, 1);
      }
    }

    // End rollers
    ctx.fillStyle = "#9aa8be";
    ctx.fillRect(s.x + 1, s.y + 3, 3, 4);
    ctx.fillRect(s.x + s.w - 4, s.y + 3, 3, 4);
  }

  function drawCrumble(c) {
    const pal = level.palette;
    if (c.hp <= 0) {
      if (c.regen < 40 && Math.floor(frame / 4) % 2 === 0) {
        ctx.fillStyle = "rgba(200, 240, 255, 0.25)";
        ctx.fillRect(c.x + 1, c.y + 2, c.w - 2, 4);
      }
      return;
    }
    const ratio = c.hp / CRUMBLE_HP;
    const visH = Math.max(2, Math.ceil(c.h * ratio));
    const jitter = c.hp < CRUMBLE_HP ? (frame % 2 ? 1 : 0) : 0;
    const topY = c.y + (c.h - visH);

    ctx.fillStyle = pal.crumble;
    ctx.fillRect(c.x + jitter, topY, c.w - 1, visH);
    ctx.fillStyle = pal.crumbleHi;
    ctx.fillRect(c.x + jitter, topY, c.w - 1, 2);

    // Fracture lines
    ctx.fillStyle = "#18141c";
    ctx.fillRect(c.x + 4, topY + 2, 1, Math.max(1, visH - 3));
    ctx.fillRect(c.x + 10, topY + 3, 1, Math.max(1, visH - 4));
    if (ratio < 0.7) {
      ctx.fillRect(c.x + 2, topY + Math.floor(visH / 2), c.w - 5, 1);
    }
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

  function drawEnemy(e) {
    const x = Math.round(e.x);
    const y = Math.round(e.y);
    if (e.kind === "drone") {
      const pulse = Math.sin(frame / 5) > 0;
      ctx.fillStyle = "#2490b8";
      ctx.fillRect(x + 1, y + 2, 10, 7);
      ctx.fillStyle = "#7cf4ff";
      ctx.fillRect(x + 3, y + 4, 6, 3);
      ctx.fillStyle = "#101824";
      ctx.fillRect(x + 5, y + 5, 2, 1);
      ctx.fillStyle = "#c8d6e8";
      ctx.fillRect(x, y + 4, 1, 3);
      ctx.fillRect(x + 11, y + 4, 1, 3);
      ctx.fillStyle = pulse ? "#ffe14a" : "#ff6b35";
      ctx.fillRect(x + 4, y + 9, 4, 2);
      return;
    }
    if (e.kind === "sawbot") {
      const spin = Math.floor(frame / 3) % 2;
      ctx.fillStyle = "#e87a24";
      ctx.fillRect(x + 1, y + 3, 12, 8);
      ctx.fillStyle = "#fff0b0";
      ctx.fillRect(x + 3, y + 5, 8, 3);
      ctx.fillStyle = "#221218";
      const eye = e.dir > 0 ? 8 : 3;
      ctx.fillRect(x + eye, y + 5, 2, 3);
      ctx.fillStyle = "#d0dae8";
      ctx.fillRect(x + 2 + spin, y + 11, 3, 4);
      ctx.fillRect(x + 9 - spin, y + 11, 3, 4);
      ctx.fillStyle = spin ? "#ffe14a" : "#ff4b3a";
      ctx.fillRect(x + 5, y, 4, 3);
      return;
    }
    const stride = Math.floor(frame / 6) % 2;
    ctx.fillStyle = "#d23a48";
    ctx.fillRect(x + 2, y + 3, 10, 8);
    ctx.fillStyle = "#f2f2f6";
    ctx.fillRect(x + 4, y + 5, 6, 3);
    ctx.fillStyle = "#1a1428";
    const eye = e.dir > 0 ? 7 : 4;
    ctx.fillRect(x + eye, y + 6, 2, 2);
    ctx.fillStyle = "#8888a0";
    ctx.fillRect(x + 3, y + 11, 3, stride ? 4 : 5);
    ctx.fillRect(x + 8, y + 11, 3, stride ? 5 : 4);
    ctx.fillStyle = frame % 20 < 10 ? "#ffd0a0" : "#ff6060";
    ctx.fillRect(x + 6, y, 2, 3);
  }

  function drawKey(k) {
    if (k.got) return;
    const x = Math.round(k.x);
    const y = Math.round(k.y + Math.sin(frame / 10 + k.x) * 1.5);
    ctx.fillStyle = k.color;
    ctx.fillRect(x - 1, y - 4, 2, 8);
    ctx.fillRect(x - 3, y - 2, 6, 4);
    ctx.fillRect(x - 4, y - 1, 8, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 1, y - 1, 2, 2);
  }

  function drawPortal() {
    const open = keys.every((k) => k.got);
    const { x, y, w, h } = level.portal;
    ctx.fillStyle = open ? "#143028" : "#1a1814";
    ctx.fillRect(x, y, w, h);
    if (open) {
      const g = 0.48 + 0.25 * Math.sin(frame / 6);
      ctx.fillStyle = `rgba(150, 255, 180, ${g})`;
      ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
      ctx.fillStyle = "#eafff0";
      ctx.fillRect(x + 6, y + 8, 4, h - 14);
    } else {
      ctx.fillStyle = "#6a5a30";
      for (let i = 0; i < 4; i++) ctx.fillRect(x + 2, y + 4 + i * 7, w - 4, 2);
      ctx.fillStyle = "#a02828";
      ctx.fillRect(x + 6, y + 2, 4, 2);
    }
    ctx.fillStyle = "#c8a060";
    ctx.fillRect(x - 1, y, 1, h);
    ctx.fillRect(x + w, y, 1, h);
    ctx.fillRect(x - 1, y - 1, w + 2, 1);
  }

  function drawHazard(hz) {
    if (hz.kind === "spikes") {
      ctx.fillStyle = "#120c12";
      ctx.fillRect(hz.x, hz.y - 2, hz.w, hz.h + 2);
      for (let x = hz.x + 2; x < hz.x + hz.w - 4; x += 8) {
        ctx.fillStyle = (x - hz.x) % 16 === 2 ? "#f4f4f8" : "#b8b8c8";
        ctx.fillRect(x + 2, hz.y, 2, 3);
        ctx.fillRect(x + 1, hz.y + 3, 4, 4);
        ctx.fillRect(x, hz.y + 7, 6, 5);
      }
      return;
    }
    if (hz.kind === "lava") {
      ctx.fillStyle = "#8a1c10";
      ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
      ctx.fillStyle = "#e84a1a";
      ctx.fillRect(hz.x, hz.y, hz.w, 5);
      for (let x = hz.x; x < hz.x + hz.w; x += 6) {
        const wave = Math.round(Math.sin(frame / 9 + x * 0.25) * 1.5);
        ctx.fillStyle = "#ffca42";
        ctx.fillRect(x, hz.y + Math.max(0, wave), Math.min(4, hz.x + hz.w - x), 2);
      }
      const bx = hz.x + 8 + ((frame * 3) % Math.max(12, hz.w - 16));
      if (frame % 18 < 10) {
        ctx.fillStyle = "#fff2a8";
        ctx.fillRect(bx, hz.y - 2, 2, 2);
      }
      return;
    }
    if (hz.kind === "coil") {
      const zap = Math.floor(frame / 4) % 2;
      ctx.fillStyle = "#5a687c";
      ctx.fillRect(hz.x + 1, hz.y + 5, 6, 3);
      ctx.fillStyle = zap ? "#7cf4ff" : "#ffe14a";
      ctx.fillRect(hz.x + 3, hz.y + 1, 2, 5);
      ctx.fillRect(hz.x + 1, hz.y + 2, 6, 1);
      if (zap) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(hz.x + 2, hz.y, 4, 2);
      }
    }
  }

  function drawBackdrop() {
    const pal = level.palette;
    ctx.fillStyle = "#120e22";
    ctx.fillRect(0, 0, W, WORLD_H);
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    sky.addColorStop(0, pal.bgTop);
    sky.addColorStop(1, pal.bgBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(16, 16, W - 32, WORLD_H - 16);

    if (level.style === "crystal") {
      ctx.fillStyle = "rgba(255, 214, 140, 0.10)";
      ctx.fillRect(196, 0, 108, 126);
      ctx.fillStyle = "rgba(255, 236, 190, 0.16)";
      ctx.fillRect(236, 0, 28, 118);

      for (const s of specks) {
        ctx.fillStyle = s.c;
        ctx.fillRect(s.x, s.y, 2, 2);
      }
      ctx.fillStyle = "#2a2038";
      for (const [x, len] of [[28, 18], [56, 26], [88, 16], [120, 30], [156, 20]]) {
        ctx.fillRect(x + 2, 16, 3, len);
        ctx.fillRect(x, 16, 7, Math.floor(len * 0.45));
      }
      // Subtle wall crystals away from spawn
      ctx.fillStyle = "#34507a";
      ctx.fillRect(20, 102, 3, 18);
      ctx.fillRect(24, 108, 2, 12);
      ctx.fillRect(292, 108, 3, 16);
      ctx.fillRect(288, 114, 2, 10);
    } else {
      // Industrial foundry backdrop: chimney glow, vertical girders, furnace grates
      ctx.fillStyle = "rgba(255, 168, 80, 0.08)";
      ctx.fillRect(72, 0, 76, 64);
      ctx.fillStyle = "rgba(255, 190, 100, 0.12)";
      ctx.fillRect(98, 0, 24, 58);

      // Vertical support columns
      ctx.fillStyle = "#1d2634";
      for (const gx of [68, 140, 212, 272]) {
        ctx.fillRect(gx, 16, 6, WORLD_H - 16);
        ctx.fillStyle = "#293446";
        for (let gy = 24; gy < WORLD_H - 8; gy += 16) ctx.fillRect(gx + 2, gy, 2, 4);
        ctx.fillStyle = "#1d2634";
      }

      // Background furnace grates with flickering ember glow
      const glow = 0.25 + 0.12 * Math.sin(frame / 8);
      for (const [fx, fy] of [[34, 126], [220, 132], [224, 28]]) {
        ctx.fillStyle = "#18141c";
        ctx.fillRect(fx, fy, 26, 18);
        ctx.fillStyle = `rgba(255, 96, 32, ${glow})`;
        ctx.fillRect(fx + 2, fy + 2, 22, 14);
        ctx.fillStyle = "#2c2a34";
        for (let bar = 0; bar < 4; bar++) ctx.fillRect(fx + 5 + bar * 5, fy + 2, 2, 14);
      }

      // Drone shaft guide rail
      ctx.fillStyle = "#2a3b4e";
      ctx.fillRect(143, 74, 2, 82);
      ctx.fillStyle = "#486888";
      ctx.fillRect(140, 74, 8, 2);
      ctx.fillRect(140, 154, 8, 2);
    }
  }

  function drawWorld() {
    ctx.save();
    if (shake) ctx.translate((frame % 2 ? 1 : -1) * Math.min(2, shake), 0);
    ctx.translate(0, HUD);

    drawBackdrop();
    for (const hz of level.hazards) drawHazard(hz);
    for (const s of level.solids) drawSolid(s);
    for (const c of crumbles) drawCrumble(c);
    drawPortal();
    for (const k of keys) drawKey(k);
    for (const e of enemies) drawEnemy(e);
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life / 16);
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2);
      ctx.globalAlpha = 1;
    }
    if (mode !== "dead") drawWilly(player.x, player.y);
    ctx.restore();
  }

  function drawHud() {
    ctx.fillStyle = "#100c16";
    ctx.fillRect(0, 0, W, HUD);
    ctx.fillStyle = "#6a5030";
    ctx.fillRect(0, HUD - 1, W, 1);

    drawText(`${levelIndex + 1}/${LEVELS.length} ${level.name}`, 6, 3, "#f0d090");

    const scoreStr = String(score).padStart(5, "0");
    drawText(scoreStr, 214, 3, "#c8d6f0");

    for (let i = 0; i < 3; i++) {
      const x = 292 - (2 - i) * 10;
      ctx.fillStyle = i < lives ? "#e23b4a" : "#3a2430";
      ctx.fillRect(x + 2, 4, 2, 2);
      ctx.fillRect(x, 6, 6, 2);
      ctx.fillRect(x + 1, 8, 4, 2);
      ctx.fillRect(x + 2, 10, 2, 2);
    }

    drawText("ILMA", 6, 16, "#d0d4e8");
    const barW = 114;
    ctx.fillStyle = "#241c28";
    ctx.fillRect(34, 16, barW, 7);
    const ratio = Math.max(0, air / level.maxAir);
    ctx.fillStyle = ratio < 0.28 ? "#e23b4a" : ratio < 0.55 ? "#f0c040" : "#f4f6ff";
    ctx.fillRect(34, 16, Math.ceil(barW * ratio), 7);

    const keyStep = keys.length > 5 ? 10 : 12;
    const keyStart = 164;
    keys.forEach((k, i) => {
      const x = keyStart + i * keyStep;
      ctx.fillStyle = k.got ? k.color : "#3a3448";
      ctx.fillRect(x - 1, 16, 2, 6);
      ctx.fillRect(x - 3, 18, 6, 2);
    });
    const got = keys.filter((k) => k.got).length;
    drawText(`${got}/${keys.length}`, 232, 16, "#f0d090");
  }

  function panel(y, h) {
    ctx.fillStyle = "rgba(8, 6, 16, 0.82)";
    ctx.fillRect(24, y, 272, h);
    ctx.strokeStyle = "#7a5c36";
    ctx.strokeRect(24.5, y + 0.5, 271, h - 1);
  }

  function drawOverlay() {
    if (mode === "play") return;
    if (mode === "title") {
      panel(HUD + 24, 122);
      centerText("MANIC MINER", HUD + 34, "#ffe14a", 2);
      centerText("2 LUOLAA - KERÄÄ AVAIMET", HUD + 58, "#f4f6ff");
      centerText("HYPPÄÄ LÄHELTÄ REUNAA", HUD + 72, "#f0d090");
      centerText("VARO PIIKKEJÄ JA LAAVAA", HUD + 86, "#e23b4a");
      centerText("VALITSE LUOLA YLÄPALKISTA", HUD + 102, "#8ec8f8");
      if (Math.floor(frame / 30) % 2 === 0) centerText("ALOITA", HUD + 122, "#9dff7a");
    } else if (mode === "dead") {
      panel(HUD + 74, 30);
      centerText(reason, HUD + 85, "#ffe14a");
    } else if (mode === "clear") {
      panel(HUD + 44, 86);
      centerText(`LUOLA ${levelIndex + 1} LÄPÄISTY`, HUD + 56, "#9dff7a");
      centerText(`ILMABONUS +${lastBonus}`, HUD + 74, "#5cecff");
      centerText(`SEURAAVA: ${LEVELS[levelIndex + 1].name}`, HUD + 92, "#ffe14a");
      if (Math.floor(frame / 24) % 2 === 0) centerText("JATKA", HUD + 110, "#f4f6ff");
    } else if (mode === "over") {
      panel(HUD + 44, 84);
      centerText("PELI OHI", HUD + 56, "#e23b4a", 2);
      centerText(`PISTEET ${score}`, HUD + 82, "#f4f6ff");
      if (Math.floor(frame / 30) % 2 === 0) centerText("NAPAUTA", HUD + 102, "#f0d090");
    } else if (mode === "won") {
      panel(HUD + 36, 98);
      centerText("VAPAUS", HUD + 48, "#9dff7a", 2);
      centerText("KAIKKI LUOLAT LÄPÄISTY!", HUD + 74, "#f4f6ff");
      centerText(`PISTEET ${score}`, HUD + 90, "#ffe14a");
      if (Math.floor(frame / 30) % 2 === 0) centerText("PELAA UUDESTAAN", HUD + 110, "#f0d090");
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawWorld();
    drawHud();
    drawOverlay();
  }

  function beginFromOverlay() {
    try { ac(); } catch { /* selain estää äänen */ }
    if (mode === "clear") {
      loadLevel(levelIndex + 1, false);
      mode = "play";
      jumpBuffer = 0;
      return;
    }
    if (mode === "title" || mode === "over" || mode === "won") {
      fullReset(mode === "title" ? levelIndex : 0);
      mode = "play";
      jumpBuffer = 0;
    }
  }

  const jumpCodes = new Set(["Space", "ArrowUp", "KeyW", "KeyZ"]);
  const ignoredCodes = new Set([
    "ShiftLeft", "ShiftRight", "ControlLeft", "ControlRight",
    "AltLeft", "AltRight", "MetaLeft", "MetaRight", "CapsLock",
    "Tab", "Escape", "F5", "F12",
  ]);

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
    if (e.repeat) return;

    if (e.code === "KeyM") {
      try { ac(); } catch { /* selain estää äänen */ }
      setMuted(!muted);
      return;
    }
    if (e.code === "Digit1") { selectLevel(0); return; }
    if (e.code === "Digit2") { selectLevel(1); return; }

    if (e.code === "ArrowLeft" || e.code === "KeyA") held.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") held.right = true;
    if (jumpCodes.has(e.code)) {
      if (mode !== "play") beginFromOverlay();
      else jumpBuffer = 8;
    } else if (mode !== "play" && !ignoredCodes.has(e.code)) {
      beginFromOverlay();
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
    () => { if (mode !== "play") beginFromOverlay(); touch.left = true; },
    () => { touch.left = false; }
  );
  bindHold(
    document.getElementById("btn-right"),
    () => { if (mode !== "play") beginFromOverlay(); touch.right = true; },
    () => { touch.right = false; }
  );
  bindHold(
    document.getElementById("btn-jump"),
    () => {
      if (mode !== "play") beginFromOverlay();
      else jumpBuffer = 8;
    },
    () => {}
  );

  canvas.addEventListener("pointerdown", () => {
    if (mode !== "play") beginFromOverlay();
  });

  soundButton.addEventListener("click", (e) => {
    e.stopPropagation();
    soundButton.blur();
    try { ac(); } catch { /* selain estää äänen */ }
    setMuted(!muted);
  });

  levelButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      btn.blur();
      const idx = Number(btn.dataset.level);
      if (Number.isInteger(idx) && idx >= 0 && idx < LEVELS.length) {
        selectLevel(idx);
      }
    });
  });

  const coarse = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  pad.hidden = !coarse;

  function fit() {
    const padH = pad.hidden ? 0 : 96;
    const availW = window.innerWidth - 16;
    const availH = window.innerHeight - padH - 52 - 16;
    let scale = Math.min(availW / W, availH / H);
    if (scale >= 2) scale = Math.floor(scale);
    const cw = Math.max(160, Math.floor(W * scale));
    const ch = Math.max(110, Math.floor(H * scale));
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    bar.style.width = `${Math.min(availW, Math.max(270, cw))}px`;
  }
  window.addEventListener("resize", fit);
  fit();

  paintSoundButton();
  loadLevel(0, false);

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
