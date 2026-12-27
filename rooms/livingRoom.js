
// rooms/livingRoom.js
// Living Room: TV console + interactive video/game screen with remote UI controls,
// 3-seater sofa, 2 armchairs, glass-top coffee table, area rug, bookshelf,
// indoor plant, wall art & light switch.
// Room local coords: x -3.3..3.3, z -3.7125..3.7125, opening on the EAST side (z ~ +0.71).

import * as THREE from 'three';
import { createRoomGroup, addMesh, addRoomLight, toggleLight } from './roomBase.js';
import { getMaterials, COLORS } from '../js/materials.js';
import { makeInteractive } from '../js/interaction.js';

const TV_CHANNELS = [
  { type: 'video', name: 'CH 1 • Track 1', url: new URL('../assets/tv_video.mp4', import.meta.url).href },
  { type: 'video', name: 'CH 2 • Track 2', url: new URL('../assets/tv_video2.mp4', import.meta.url).href },
  { type: 'video', name: 'CH 3 • Track 3', url: new URL('../assets/tv_video3.mp4', import.meta.url).href },
  { type: 'game', name: 'CH 4 • Pac-Man' },
];

function createLivingMaterials() {
  return {
    upholstery: new THREE.MeshStandardMaterial({ color: COLORS.cream, roughness: 0.85 }),
    cushion: new THREE.MeshStandardMaterial({ color: 0x8c6d53, roughness: 0.8 }),
    darkWood: new THREE.MeshStandardMaterial({ color: COLORS.walnut, roughness: 0.45 }),
    screenOff: new THREE.MeshPhysicalMaterial({ color: 0x111317, roughness: 0.12, clearcoat: 1.0 }),
    plantPot: new THREE.MeshPhysicalMaterial({ color: 0xe8dfd1, roughness: 0.35, clearcoat: 0.4 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x3a5a40, roughness: 0.75 }),
    bookA: new THREE.MeshStandardMaterial({ color: 0x7f4f24, roughness: 0.7 }),
    bookB: new THREE.MeshStandardMaterial({ color: 0x3d405b, roughness: 0.7 }),
    artCanvas: new THREE.MeshStandardMaterial({ color: 0xc2a878, roughness: 0.6 }),
  };
}

// Mini Pac-Man engine rendered onto an offscreen canvas for the 3D TV screen
function createTvPacManGame() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map: texture });

  // 20 cols x 11 rows maze (1 = wall, 0 = dot, 2 = empty)
  const BASE_MAP = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,2,2,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,1,2,2,2,2,1,0,1,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ];

  const COLS = 20;
  const ROWS = 11;
  const TILE = 28;
  const OFFSET_X = (canvas.width - COLS * TILE) / 2;
  const OFFSET_Y = 38;

  let map = [];
  let dotsLeft = 0;
  let score = 0;
  let state = 'playing';
  let pac = { x: 1, y: 1, dx: 1, dy: 0, nextDx: 1, nextDy: 0 };
  let ghosts = [];
  let moveTimer = 0;
  let mouthPhase = 0;

  const reset = () => {
    map = BASE_MAP.map((row) => [...row]);
    dotsLeft = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (map[r][c] === 0) dotsLeft++;
      }
    }

    map[1][1] = 2;
    dotsLeft--;
    score = 0;
    state = 'playing';

    pac = { x: 1, y: 1, dx: 1, dy: 0, nextDx: 1, nextDy: 0 };

    ghosts = [
      { x: 9, y: 5, dx: 0, dy: -1, color: '#ff4d4d' },
      { x: 10, y: 5, dx: 0, dy: -1, color: '#38bdf8' },
    ];
  };

  reset();

  const canMove = (x, y) =>
    x >= 0 && x < COLS && y >= 0 && y < ROWS && map[y][x] !== 1;

  const stepLogic = () => {
    if (state !== 'playing') return;

    if (canMove(pac.x + pac.nextDx, pac.y + pac.nextDy)) {
      pac.dx = pac.nextDx;
      pac.dy = pac.nextDy;
    }

    if (canMove(pac.x + pac.dx, pac.y + pac.dy)) {
      pac.x += pac.dx;
      pac.y += pac.dy;
    }

    if (map[pac.y][pac.x] === 0) {
      map[pac.y][pac.x] = 2;
      score += 10;
      dotsLeft--;

      if (dotsLeft <= 0) state = 'win';
    }

    for (const g of ghosts) {
      if (g.x === pac.x && g.y === pac.y) {
        state = 'gameover';
        return;
      }

      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: 1 },
        { dx: 0, dy: -1 },
      ].filter((d) =>
        canMove(g.x + d.dx, g.y + d.dy) &&
        !(d.dx === -g.dx && d.dy === -g.dy)
      );

      const choices = dirs.length ? dirs : [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: 1 },
        { dx: 0, dy: -1 },
      ].filter((d) => canMove(g.x + d.dx, g.y + d.dy));

      if (choices.length) {
        choices.sort((a, b) => {
          const da = Math.hypot(g.x + a.dx - pac.x, g.y + a.dy - pac.y);
          const db = Math.hypot(g.x + b.dx - pac.x, g.y + b.dy - pac.y);
          return da - db;
        });

        const pick = Math.random() < 0.6
          ? choices[0]
          : choices[Math.floor(Math.random() * choices.length)];

        g.dx = pick.dx;
        g.dy = pick.dy;
        g.x += g.dx;
        g.y += g.dy;
      }

      if (g.x === pac.x && g.y === pac.y) {
        state = 'gameover';
        return;
      }
    }
  };

  const draw = () => {
    ctx.fillStyle = '#090b10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top HUD bar
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`PAC-MAN   SCORE: ${score}`, OFFSET_X, 25);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(
      'ARROWS / WASD: Move  |  R: Restart  |  ESC: Stand Up',
      canvas.width - OFFSET_X,
      25
    );

    // Maze & dots
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const px = OFFSET_X + c * TILE;
        const py = OFFSET_Y + r * TILE;

        if (map[r][c] === 1) {
          ctx.fillStyle = '#1d4ed8';
          ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
        } else if (map[r][c] === 0) {
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.arc(px + TILE / 2, py + TILE / 2, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Pac-Man
    const cx = OFFSET_X + pac.x * TILE + TILE / 2;
    const cy = OFFSET_Y + pac.y * TILE + TILE / 2;
    const angle = Math.atan2(pac.dy, pac.dx);
    const mouth = 0.25 * Math.abs(Math.sin(mouthPhase));

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, TILE * 0.4, angle + mouth, angle + Math.PI * 2 - mouth);
    ctx.closePath();
    ctx.fill();

    // Ghosts
    for (const g of ghosts) {
      const gx = OFFSET_X + g.x * TILE + TILE / 2;
      const gy = OFFSET_Y + g.y * TILE + TILE / 2;

      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.arc(gx, gy - 2, TILE * 0.38, Math.PI, 0);
      ctx.lineTo(gx + TILE * 0.38, gy + TILE * 0.35);
      ctx.lineTo(gx - TILE * 0.38, gy + TILE * 0.35);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(gx - 4, gy - 3, 2.5, 0, Math.PI * 2);
      ctx.arc(gx + 4, gy - 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Overlay banner on win / game over
    if (state !== 'playing') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(OFFSET_X, OFFSET_Y, COLS * TILE, ROWS * TILE);

      ctx.fillStyle = state === 'win' ? '#4ade80' : '#f87171';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        state === 'win' ? 'YOU WIN!' : 'GAME OVER',
        canvas.width / 2,
        canvas.height / 2
      );

      ctx.fillStyle = '#f8fafc';
      ctx.font = '16px monospace';
      ctx.fillText(
        `Final Score: ${score}  —  Press R to Play Again`,
        canvas.width / 2,
        canvas.height / 2 + 34
      );
    }

    texture.needsUpdate = true;
  };

  const handleKeyDown = (e) => {
    const k = e.key.toLowerCase();

    if (k === 'arrowup' || k === 'w') {
      e.preventDefault();
      pac.nextDx = 0;
      pac.nextDy = -1;
    }

    if (k === 'arrowdown' || k === 's') {
      e.preventDefault();
      pac.nextDx = 0;
      pac.nextDy = 1;
    }

    if (k === 'arrowleft' || k === 'a') {
      e.preventDefault();
      pac.nextDx = -1;
      pac.nextDy = 0;
    }

    if (k === 'arrowright' || k === 'd') {
      e.preventDefault();
      pac.nextDx = 1;
      pac.nextDy = 0;
    }

    if (k === 'r' && state !== 'playing') {
      reset();
    }
  };

  return {
    material,
    reset,
    handleKeyDown,

    update: (dt) => {
      mouthPhase += dt * 12;
      moveTimer += dt;

      if (moveTimer >= 0.18) {
        moveTimer = 0;
        stepLogic();
      }

      draw();
    },
  };
}

// Builds a clean floating TV Remote HUD when the TV is powered on
function createTvRemoteUI(video, channels, onChannelChange, onToggleSeat, onPlayGame, onPowerOff) {
  const existing = document.getElementById('tv-remote-hud');
  if (existing) existing.remove();

  const hud = document.createElement('div');
  hud.id = 'tv-remote-hud';

  Object.assign(hud.style, {
    position: 'fixed',
    bottom: '22px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'none',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: 'rgba(17, 19, 23, 0.88)',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(212, 175, 55, 0.45)',
    borderRadius: '12px',
    color: '#f5f5f5',
    fontFamily: 'system-ui, sans-serif',
    fontSize: '13px',
    zIndex: '1000',
    boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
    userSelect: 'none',
  });

  const makeBtn = (label, title) => {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.title = title;

    Object.assign(btn.style, {
      background: 'rgba(255,255,255,0.1)',
      color: '#fff',
      border: '1px solid rgba(255,255,255,0.18)',
      borderRadius: '7px',
      padding: '5px 10px',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '600',
    });

    btn.onmouseenter = () => {
      btn.style.background = 'rgba(212, 175, 55, 0.35)';
    };

    btn.onmouseleave = () => {
      btn.style.background = 'rgba(255,255,255,0.1)';
    };

    return btn;
  };

  const prevChBtn = makeBtn('⏮ CH-', 'Previous Channel');

  const chBadge = document.createElement('span');
  chBadge.textContent = channels[0].name;

  Object.assign(chBadge.style, {
    padding: '4px 10px',
    background: 'rgba(212, 175, 55, 0.2)',
    border: '1px solid rgba(212, 175, 55, 0.5)',
    borderRadius: '6px',
    color: '#f5d77f',
    fontWeight: '700',
    minWidth: '120px',
    textAlign: 'center',
  });

  const nextChBtn = makeBtn('CH+ ⏭', 'Next Channel');

  const sitBtn = makeBtn('🛋️ Sit', 'Sit / Stand in front of TV (Esc)');
  sitBtn.style.borderColor = 'rgba(96, 165, 250, 0.6)';

  const gameBtn = makeBtn('🎮 Pac-Man', 'Switch to Pac-Man Game');
  gameBtn.style.borderColor = 'rgba(250, 204, 21, 0.6)';

  const rewindBtn = makeBtn('⏪ -5s', 'Rewind 5s');
  const playPauseBtn = makeBtn('⏸ Pause', 'Play / Pause');
  const forwardBtn = makeBtn('+5s ⏩', 'Forward 5s');

  const seekBar = document.createElement('input');
  seekBar.type = 'range';
  seekBar.min = '0';
  seekBar.max = '100';
  seekBar.step = '0.1';
  seekBar.value = '0';
  seekBar.style.width = '110px';
  seekBar.style.cursor = 'pointer';
  seekBar.style.accentColor = '#d4af37';

  const timeLabel = document.createElement('span');
  timeLabel.textContent = '0:00 / 0:00';
  timeLabel.style.minWidth = '76px';
  timeLabel.style.textAlign = 'center';
  timeLabel.style.fontVariantNumeric = 'tabular-nums';

  const muteBtn = makeBtn('🔊', 'Mute / Unmute');

  const volBar = document.createElement('input');
  volBar.type = 'range';
  volBar.min = '0';
  volBar.max = '1';
  volBar.step = '0.05';
  volBar.value = '0.8';
  volBar.style.width = '65px';
  volBar.style.cursor = 'pointer';
  volBar.style.accentColor = '#d4af37';

  const powerBtn = makeBtn('⏻ Off', 'Turn Off TV');
  powerBtn.style.borderColor = 'rgba(239, 68, 68, 0.6)';

  const mediaControls = [
    rewindBtn,
    playPauseBtn,
    forwardBtn,
    seekBar,
    timeLabel,
    muteBtn,
    volBar,
  ];

  const fmtTime = (sec) => {
    if (!Number.isFinite(sec)) return '0:00';

    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');

    return `${m}:${s}`;
  };

  const syncPlayBtn = () => {
    playPauseBtn.textContent = video.paused ? '▶ Play' : '⏸ Pause';
  };

  prevChBtn.onclick = (e) => {
    e.stopPropagation();
    onChannelChange(-1);
  };

  nextChBtn.onclick = (e) => {
    e.stopPropagation();
    onChannelChange(1);
  };

  sitBtn.onclick = (e) => {
    e.stopPropagation();
    onToggleSeat();
  };

  gameBtn.onclick = (e) => {
    e.stopPropagation();
    onPlayGame();
  };

  rewindBtn.onclick = (e) => {
    e.stopPropagation();
    video.currentTime = Math.max(0, video.currentTime - 5);
  };

  forwardBtn.onclick = (e) => {
    e.stopPropagation();
    video.currentTime = Math.min(video.duration || Infinity, video.currentTime + 5);
  };

  playPauseBtn.onclick = (e) => {
    e.stopPropagation();

    if (video.paused) video.play();
    else video.pause();

    syncPlayBtn();
  };

  seekBar.oninput = (e) => {
    e.stopPropagation();

    if (Number.isFinite(video.duration) && video.duration > 0) {
      video.currentTime = (parseFloat(seekBar.value) / 100) * video.duration;
    }
  };

  volBar.oninput = (e) => {
    e.stopPropagation();

    video.volume = parseFloat(volBar.value);
    video.muted = video.volume === 0;
    muteBtn.textContent = video.muted ? '🔇' : '🔊';
  };

  muteBtn.onclick = (e) => {
    e.stopPropagation();

    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? '🔇' : '🔊';
  };

  powerBtn.onclick = (e) => {
    e.stopPropagation();
    onPowerOff();
  };

  video.addEventListener('timeupdate', () => {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      seekBar.value = String((video.currentTime / video.duration) * 100);
      timeLabel.textContent =
        `${fmtTime(video.currentTime)} / ${fmtTime(video.duration)}`;
    }
  });

  video.addEventListener('play', syncPlayBtn);
  video.addEventListener('pause', syncPlayBtn);

  hud.append(
    prevChBtn,
    chBadge,
    nextChBtn,
    sitBtn,
    gameBtn,
    ...mediaControls,
    powerBtn
  );

  document.body.appendChild(hud);

  return {
    show: () => {
      hud.style.display = 'flex';
      syncPlayBtn();
    },

    hide: () => {
      hud.style.display = 'none';
    },

    setMode: (channel) => {
      chBadge.textContent = channel.name;

      const isGame = channel.type === 'game';
      mediaControls.forEach((el) => {
        el.style.display = isGame ? 'none' : '';
      });

      gameBtn.textContent = isGame ? '📺 Watch TV' : '🎮 Pac-Man';
    },

    setSeated: (seated) => {
      sitBtn.textContent = seated ? '🧍 Stand Up' : '🛋️ Sit';
    },
  };
}

// TV Stand & interactive Video/Game TV on the solid north wall (z = -3.7125)
function buildTvUnit(m, lm, roomGroup) {
  const unit = new THREE.Group();
  unit.name = 'TVUnit';
  unit.position.set(0.3, 0, -3.35);

  // Console cabinet + gold legs
  addMesh(unit, new THREE.BoxGeometry(2.4, 0.45, 0.5), lm.darkWood, [0, 0.325, 0]);

  addMesh(unit, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [-1.05, 0.05, -0.18]);
  addMesh(unit, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [-1.05, 0.05, 0.18]);
  addMesh(unit, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [1.05, 0.05, -0.18]);
  addMesh(unit, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [1.05, 0.05, 0.18]);

  // Left & right cabinet doors + handles
  addMesh(unit, new THREE.BoxGeometry(1.1, 0.35, 0.02), m.wood, [-0.6, 0.325, 0.25]);
  addMesh(unit, new THREE.BoxGeometry(0.14, 0.02, 0.03), m.gold, [-0.6, 0.35, 0.27]);
  addMesh(unit, new THREE.BoxGeometry(1.1, 0.35, 0.02), m.wood, [0.6, 0.325, 0.25]);
  addMesh(unit, new THREE.BoxGeometry(0.14, 0.02, 0.03), m.gold, [0.6, 0.35, 0.27]);

  // TV stand & frame
  addMesh(unit, new THREE.BoxGeometry(0.5, 0.03, 0.24), m.gold, [0, 0.565, 0]);
  addMesh(unit, new THREE.CylinderGeometry(0.03, 0.03, 0.14, 12), m.gold, [0, 0.64, -0.04]);
  addMesh(unit, new THREE.BoxGeometry(1.75, 1.0, 0.05), lm.darkWood, [0, 1.2, 0]);

  // Video texture setup
  let currentChannel = 0;

  const video = document.createElement('video');
  video.src = TV_CHANNELS[0].url;
  video.playsInline = true;
  video.crossOrigin = 'anonymous';
  video.volume = 0.8;

  const videoTex = new THREE.VideoTexture(video);
  videoTex.colorSpace = THREE.SRGBColorSpace;

  const screenVideoMat = new THREE.MeshBasicMaterial({ map: videoTex });

  // Pac-Man game setup
  const pacMan = createTvPacManGame();

  const screen = addMesh(
    unit,
    new THREE.BoxGeometry(1.65, 0.9, 0.02),
    lm.screenOff,
    [0, 1.2, 0.03],
    { cast: false }
  );

  // Sofa camera animation state
  let tvOn = false;
  let playingGame = false;
  let isSeated = false;
  let cameraMode = 'free'; // 'free' | 'toSofa' | 'seated' | 'returning'

  // Shared flags used by controls.js and main.js
  window.__tvCameraBusy = false;
  window.__tvGameActive = false;

  const savedCamPos = new THREE.Vector3();
  const savedTarget = new THREE.Vector3();
  const sofaEyeWorld = new THREE.Vector3();
  const tvLookWorld = new THREE.Vector3();

  let lastFrameTime = performance.now();

  const enterSofaView = () => {
    const rig = window.__tvCameraRig;
    if (!rig) return;

    if (cameraMode === 'free') {
      savedCamPos.copy(rig.camera.position);
      savedTarget.copy(rig.controls.target);
    }

    roomGroup.updateMatrixWorld(true);

    sofaEyeWorld
      .set(0.3, 1.18, -1.95)
      .applyMatrix4(roomGroup.matrixWorld);

    tvLookWorld
      .set(0.3, 1.2, -5.32)
      .applyMatrix4(roomGroup.matrixWorld);

    // Prevent First Person and OrbitControls from fighting the TV camera.
    window.__tvCameraBusy = true;
    rig.controls.beginExternalCameraControl?.();

    rig.controls.enabled = false;

    cameraMode = 'toSofa';
    isSeated = true;
    remoteUI.setSeated(true);
  };

  const exitSofaView = () => {
    const rig = window.__tvCameraRig;

    isSeated = false;
    remoteUI.setSeated(false);

    if (!rig || cameraMode === 'free') return;

    cameraMode = 'returning';
  };

  const toggleSeatView = () => {
    if (!isSeated) enterSofaView();
    else exitSofaView();
  };

  const applyChannel = (index) => {
    currentChannel = (index + TV_CHANNELS.length) % TV_CHANNELS.length;

    const ch = TV_CHANNELS[currentChannel];
    remoteUI.setMode(ch);

    if (ch.type === 'game') {
      playingGame = true;
      window.__tvGameActive = true;

      video.pause();
      pacMan.reset();
      screen.material = pacMan.material;

      if (!isSeated) {
        enterSofaView();
      }
    } else {
      playingGame = false;
      window.__tvGameActive = false;

      video.src = ch.url;
      video.currentTime = 0;

      screen.material = screenVideoMat;

      if (tvOn) {
        video.play().catch(() => {});
      }
    }
  };

  const switchChannel = (delta) => {
    applyChannel(currentChannel + delta);
  };

  const toggleGameMode = () => {
    const gameIdx = TV_CHANNELS.findIndex((c) => c.type === 'game');

    if (!playingGame) {
      applyChannel(gameIdx);
    } else {
      applyChannel(0);
    }
  };

  // Keyboard controls for TV, Pac-Man and sofa view
  window.addEventListener('keydown', (e) => {
    if (!tvOn) return;

    // Stand up from the sofa
    if (e.key === 'Escape' && isSeated) {
      e.preventDefault();
      exitSofaView();
      return;
    }

    // TV controls
    if (!e.repeat && e.code === 'BracketRight') {
      e.preventDefault();
      switchChannel(1);
      return;
    }

    if (!e.repeat && e.code === 'BracketLeft') {
      e.preventDefault();
      switchChannel(-1);
      return;
    }

    // Play / pause video
    if (!e.repeat && e.code === 'Space' && !playingGame) {
      e.preventDefault();

      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }

      return;
    }

    // Pac-Man controls
    if (playingGame) {
      pacMan.handleKeyDown(e);
    }
  });

  // Dedicated animation loop for Pac-Man and sofa camera movement
  function tickTvAndCamera(now) {
    requestAnimationFrame(tickTvAndCamera);

    const dt = Math.min((now - lastFrameTime) / 1000, 0.1);
    lastFrameTime = now;

    if (tvOn && playingGame) {
      pacMan.update(dt);
    }

    const rig = window.__tvCameraRig;

    if (!rig || cameraMode === 'free') return;

    if (cameraMode === 'toSofa' || cameraMode === 'seated') {
      rig.camera.position.lerp(sofaEyeWorld, 0.08);
      rig.controls.target.lerp(tvLookWorld, 0.12);
      rig.camera.lookAt(rig.controls.target);

      if (rig.camera.position.distanceTo(sofaEyeWorld) < 0.02) {
        rig.camera.position.copy(sofaEyeWorld);
        rig.controls.target.copy(tvLookWorld);
        rig.camera.lookAt(tvLookWorld);

        cameraMode = 'seated';
      }
    } else if (cameraMode === 'returning') {
      rig.camera.position.lerp(savedCamPos, 0.08);
      rig.controls.target.lerp(savedTarget, 0.12);
      rig.camera.lookAt(rig.controls.target);

      if (rig.camera.position.distanceTo(savedCamPos) < 0.08) {
        rig.camera.position.copy(savedCamPos);
        rig.controls.target.copy(savedTarget);

        cameraMode = 'free';
        window.__tvCameraBusy = false;

        // Restore the camera controller that was active before entering TV view.
        rig.controls.endExternalCameraControl?.();
      }
    }
  }

  requestAnimationFrame(tickTvAndCamera);

  video.addEventListener('ended', () => {
    if (tvOn && !playingGame) {
      switchChannel(1);
    }
  });

  const turnOffTv = () => {
    tvOn = false;
    playingGame = false;
    window.__tvGameActive = false;

    video.pause();
    screen.material = lm.screenOff;

    remoteUI.hide();
    exitSofaView();
  };

  const remoteUI = createTvRemoteUI(
    video,
    TV_CHANNELS,
    switchChannel,
    toggleSeatView,
    toggleGameMode,
    turnOffTv
  );

  makeInteractive(unit, {
    label: 'Smart TV (click to turn on / off)',

    onClick: () => {
      if (!tvOn) {
        tvOn = true;
        remoteUI.show();
        applyChannel(currentChannel);
      } else {
        turnOffTv();
      }
    },
  });

  return unit;
}

// 3-seater sofa facing the TV
function buildSofa(m, lm) {
  const sofa = new THREE.Group();
  sofa.name = 'Sofa';
  sofa.position.set(0.3, 0, -0.55);

  // Base & gold legs
  addMesh(sofa, new THREE.BoxGeometry(2.5, 0.24, 0.9), lm.darkWood, [0, 0.22, 0]);

  addMesh(sofa, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [-1.15, 0.05, -0.36]);
  addMesh(sofa, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [-1.15, 0.05, 0.36]);
  addMesh(sofa, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [1.15, 0.05, -0.36]);
  addMesh(sofa, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [1.15, 0.05, 0.36]);

  // Three seat cushions
  addMesh(sofa, new THREE.BoxGeometry(0.74, 0.16, 0.82), lm.upholstery, [-0.76, 0.42, 0.02]);
  addMesh(sofa, new THREE.BoxGeometry(0.74, 0.16, 0.82), lm.upholstery, [0, 0.42, 0.02]);
  addMesh(sofa, new THREE.BoxGeometry(0.74, 0.16, 0.82), lm.upholstery, [0.76, 0.42, 0.02]);

  // Backrest
  addMesh(sofa, new THREE.BoxGeometry(2.3, 0.52, 0.22), lm.upholstery, [0, 0.6, 0.34]);

  // Left and right armrests
  addMesh(sofa, new THREE.BoxGeometry(0.18, 0.42, 0.9), lm.upholstery, [-1.18, 0.55, 0]);
  addMesh(sofa, new THREE.BoxGeometry(0.18, 0.42, 0.9), lm.upholstery, [1.18, 0.55, 0]);

  // Accent throw pillows
  const leftPillow = addMesh(
    sofa,
    new THREE.BoxGeometry(0.34, 0.32, 0.12),
    lm.cushion,
    [-0.92, 0.62, 0.16]
  );
  leftPillow.rotation.y = -0.50;

  const rightPillow = addMesh(
    sofa,
    new THREE.BoxGeometry(0.34, 0.32, 0.12),
    lm.cushion,
    [0.92, 0.62, 0.16]
  );
  rightPillow.rotation.y = 0.50;

  return sofa;
}

// Single armchair
function buildArmchair(m, lm, x, z, rotY) {
  const chair = new THREE.Group();
  chair.name = 'Armchair';
  chair.position.set(x, 0, z);
  chair.rotation.y = rotY;

  // Base frame + four gold legs
  addMesh(chair, new THREE.BoxGeometry(0.85, 0.22, 0.82), lm.darkWood, [0, 0.21, 0]);

  addMesh(chair, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [-0.35, 0.05, -0.33]);
  addMesh(chair, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [-0.35, 0.05, 0.33]);
  addMesh(chair, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [0.35, 0.05, -0.33]);
  addMesh(chair, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [0.35, 0.05, 0.33]);

  // Seat cushion & backrest
  addMesh(chair, new THREE.BoxGeometry(0.68, 0.15, 0.74), lm.upholstery, [0, 0.395, -0.02]);
  addMesh(chair, new THREE.BoxGeometry(0.68, 0.48, 0.18), lm.upholstery, [0, 0.56, -0.32]);

  // Left and right chair armrests
  addMesh(chair, new THREE.BoxGeometry(0.14, 0.38, 0.82), lm.upholstery, [-0.37, 0.51, 0]);
  addMesh(chair, new THREE.BoxGeometry(0.14, 0.38, 0.82), lm.upholstery, [0.37, 0.51, 0]);

  return chair;
}

// Glass-top coffee table with decor books
function buildCoffeeTable(m, lm) {
  const table = new THREE.Group();
  table.name = 'CoffeeTable';
  table.position.set(0.3, 0, -1.85);

  // Gold frame legs
  addMesh(table, new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12), m.gold, [-0.62, 0.21, -0.32]);
  addMesh(table, new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12), m.gold, [-0.62, 0.21, 0.32]);
  addMesh(table, new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12), m.gold, [0.62, 0.21, -0.32]);
  addMesh(table, new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12), m.gold, [0.62, 0.21, 0.32]);

  // Lower dark-wood shelf & glass tabletop
  addMesh(table, new THREE.BoxGeometry(1.3, 0.04, 0.7), lm.darkWood, [0, 0.14, 0]);
  addMesh(table, new THREE.BoxGeometry(1.35, 0.025, 0.75), m.glass, [0, 0.42, 0], { cast: false });

  // Stacked decor books + gold sphere
  addMesh(table, new THREE.BoxGeometry(0.28, 0.035, 0.2), lm.bookA, [-0.25, 0.45, 0.05]);

  const topBook = addMesh(
    table,
    new THREE.BoxGeometry(0.25, 0.03, 0.18),
    lm.bookB,
    [-0.24, 0.482, 0.05]
  );
  topBook.rotation.y = 0.18;

  addMesh(table, new THREE.SphereGeometry(0.06, 16, 12), m.gold, [0.3, 0.49, -0.05]);

  return table;
}

// Tall bookshelf in the north-west corner
function buildBookshelf(m, lm) {
  const shelf = new THREE.Group();
  shelf.name = 'Bookshelf';
  shelf.position.set(-2.65, 0, -3.45);

  // Left and right vertical side panels
  addMesh(shelf, new THREE.BoxGeometry(0.04, 2.0, 0.36), lm.darkWood, [-0.45, 1.0, 0]);
  addMesh(shelf, new THREE.BoxGeometry(0.04, 2.0, 0.36), lm.darkWood, [0.45, 1.0, 0]);

  // Five horizontal shelves
  addMesh(shelf, new THREE.BoxGeometry(0.94, 0.035, 0.38), m.wood, [0, 0.15, 0]);
  addMesh(shelf, new THREE.BoxGeometry(0.94, 0.035, 0.38), m.wood, [0, 0.59, 0]);
  addMesh(shelf, new THREE.BoxGeometry(0.94, 0.035, 0.38), m.wood, [0, 1.03, 0]);
  addMesh(shelf, new THREE.BoxGeometry(0.94, 0.035, 0.38), m.wood, [0, 1.47, 0]);
  addMesh(shelf, new THREE.BoxGeometry(0.94, 0.035, 0.38), m.wood, [0, 1.91, 0]);

  // Five books on the second shelf
  addMesh(shelf, new THREE.BoxGeometry(0.045, 0.24, 0.22), lm.bookA, [-0.32, 0.73, 0]);
  addMesh(shelf, new THREE.BoxGeometry(0.045, 0.24, 0.22), lm.bookB, [-0.27, 0.73, 0]);
  addMesh(shelf, new THREE.BoxGeometry(0.045, 0.24, 0.22), lm.bookA, [-0.22, 0.73, 0]);
  addMesh(shelf, new THREE.BoxGeometry(0.045, 0.24, 0.22), lm.bookB, [-0.17, 0.73, 0]);
  addMesh(shelf, new THREE.BoxGeometry(0.045, 0.24, 0.22), lm.bookA, [-0.12, 0.73, 0]);

  // Gold decorative vase on the third shelf
  addMesh(shelf, new THREE.CylinderGeometry(0.07, 0.05, 0.22, 16), m.gold, [0.22, 1.16, 0]);

  return shelf;
}

// Decorative potted plant in the south-west corner
function buildPlant(lm) {
  const plant = new THREE.Group();
  plant.name = 'IndoorPlant';
  plant.position.set(-2.75, 0, 3.05);

  // Pot & trunk
  addMesh(plant, new THREE.CylinderGeometry(0.22, 0.16, 0.42, 20), lm.plantPot, [0, 0.21, 0]);
  addMesh(plant, new THREE.CylinderGeometry(0.025, 0.035, 0.85, 10), lm.darkWood, [0, 0.75, 0]);

  // Four foliage crowns
  addMesh(plant, new THREE.SphereGeometry(0.32, 14, 12), lm.foliage, [0, 1.25, 0]);
  addMesh(plant, new THREE.SphereGeometry(0.22, 14, 12), lm.foliage, [-0.18, 1.05, 0.12]);
  addMesh(plant, new THREE.SphereGeometry(0.24, 14, 12), lm.foliage, [0.2, 1.08, -0.1]);
  addMesh(plant, new THREE.SphereGeometry(0.2, 14, 12), lm.foliage, [0.05, 0.95, 0.2]);

  return plant;
}

// Framed wall art on the east wall
function buildWallArt(m, lm) {
  const art = new THREE.Group();
  art.name = 'WallArt';
  art.position.set(3.285, 1.65, -2.0);
  art.rotation.y = -Math.PI / 2;

  addMesh(art, new THREE.BoxGeometry(1.3, 0.9, 0.03), m.gold, [0, 0, 0]);
  addMesh(art, new THREE.BoxGeometry(1.18, 0.78, 0.035), lm.artCanvas, [0, 0, 0.005], { cast: false });

  return art;
}

// Light switch on east wall beside the hallway entrance
function buildSwitch(light, m) {
  const sw = new THREE.Group();
  sw.name = 'LivingLightSwitch';
  sw.position.set(3.28, 1.25, -0.55);

  addMesh(sw, new THREE.BoxGeometry(0.04, 0.24, 0.14), m.gold);
  addMesh(sw, new THREE.BoxGeometry(0.05, 0.08, 0.05), m.wall, [-0.01, 0, 0]);

  makeInteractive(sw, {
    label: 'Living room light switch (click)',
    onClick: () => {
      toggleLight(light);
    },
  });

  return sw;
}

export function createLivingRoom(room) {
  const group = createRoomGroup(room, 'LivingRoom');
  const m = getMaterials();
  const lm = createLivingMaterials();

  const light = addRoomLight(group, {
    intensity: 28,
    distance: 12,
    y: 2.65,
  });

  // Large area rug centred under seating area
  const rug = addMesh(
    group,
    new THREE.PlaneGeometry(3.8, 3.2),
    m.rug,
    [0.1, 0.006, -1.65],
    { cast: false }
  );
  rug.rotation.x = -Math.PI / 2;

  group.add(buildTvUnit(m, lm, group));
  group.add(buildSofa(m, lm));
  group.add(buildArmchair(m, lm, 2.05, -1.75, -Math.PI / 2));
  group.add(buildArmchair(m, lm, -1.65, -1.75, Math.PI / 2));
  group.add(buildCoffeeTable(m, lm));
  group.add(buildBookshelf(m, lm));
  group.add(buildPlant(lm));
  group.add(buildWallArt(m, lm));
  group.add(buildSwitch(light, m));

  return group;
}
