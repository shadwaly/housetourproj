// rooms/livingRoom.js
// Living Room: TV console + interactive video screen with remote UI controls,
// 3-seater sofa, 2 armchairs, glass-top coffee table, area rug, bookshelf,
// indoor plant, wall art & light switch.
// Room local coords: x -3.3..3.3, z -3.7125..3.7125, opening on the EAST side (z ~ +0.71).
import * as THREE from 'three';
import { createRoomGroup, addMesh, addRoomLight, toggleLight } from './roomBase.js';
import { getMaterials, COLORS } from '../js/materials.js';
import { makeInteractive } from '../js/interaction.js';

const TV_VIDEO_URL = new URL('../assets/tv_video.mp4', import.meta.url).href;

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

// Builds a clean floating TV Remote HUD when the TV is powered on
function createTvRemoteUI(video, onPowerOff) {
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
    gap: '10px',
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
    btn.onmouseenter = () => { btn.style.background = 'rgba(212, 175, 55, 0.35)'; };
    btn.onmouseleave = () => { btn.style.background = 'rgba(255,255,255,0.1)'; };
    return btn;
  };

  const rewindBtn = makeBtn('⏪ -5s', 'Rewind 5s (J)');
  const playPauseBtn = makeBtn('⏸ Pause', 'Play / Pause (K)');
  const forwardBtn = makeBtn('+5s ⏩', 'Forward 5s (L)');

  const seekBar = document.createElement('input');
  seekBar.type = 'range';
  seekBar.min = '0';
  seekBar.max = '100';
  seekBar.step = '0.1';
  seekBar.value = '0';
  seekBar.style.width = '140px';
  seekBar.style.cursor = 'pointer';
  seekBar.style.accentColor = '#d4af37';

  const timeLabel = document.createElement('span');
  timeLabel.textContent = '0:00 / 0:00';
  timeLabel.style.minWidth = '76px';
  timeLabel.style.textAlign = 'center';
  timeLabel.style.fontVariantNumeric = 'tabular-nums';

  const muteBtn = makeBtn('🔊', 'Mute / Unmute (M)');

  const volBar = document.createElement('input');
  volBar.type = 'range';
  volBar.min = '0';
  volBar.max = '1';
  volBar.step = '0.05';
  volBar.value = '0.8';
  volBar.title = 'Volume (+/-)';
  volBar.style.width = '75px';
  volBar.style.cursor = 'pointer';
  volBar.style.accentColor = '#d4af37';

  const powerBtn = makeBtn('⏻ Off', 'Turn Off TV');
  powerBtn.style.borderColor = 'rgba(239, 68, 68, 0.6)';

  const fmtTime = (sec) => {
    if (!Number.isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const syncPlayBtn = () => {
    playPauseBtn.textContent = video.paused ? '▶ Play' : '⏸ Pause';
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
      timeLabel.textContent = `${fmtTime(video.currentTime)} / ${fmtTime(video.duration)}`;
    }
  });
  video.addEventListener('play', syncPlayBtn);
  video.addEventListener('pause', syncPlayBtn);

  hud.append(rewindBtn, playPauseBtn, forwardBtn, seekBar, timeLabel, muteBtn, volBar, powerBtn);
  document.body.appendChild(hud);

  return {
    show: () => { hud.style.display = 'flex'; syncPlayBtn(); },
    hide: () => { hud.style.display = 'none'; },
  };
}

// TV Stand & interactive Video TV on the solid north wall (z = -3.7125)
function buildTvUnit(m, lm) {
  const unit = new THREE.Group();
  unit.name = 'TVUnit';
  unit.position.set(0.3, 0, -3.35);

  // Console cabinet + gold legs
  addMesh(unit, new THREE.BoxGeometry(2.4, 0.45, 0.5), lm.darkWood, [0, 0.325, 0]);
  addMesh(unit, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [-1.05, 0.05, -0.18]);
  addMesh(unit, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [-1.05, 0.05,  0.18]);
  addMesh(unit, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [ 1.05, 0.05, -0.18]);
  addMesh(unit, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [ 1.05, 0.05,  0.18]);
  // Left cabinet door & handle
  addMesh(unit, new THREE.BoxGeometry(1.1, 0.35, 0.02), m.wood, [-0.6, 0.325, 0.25]);
  addMesh(unit, new THREE.BoxGeometry(0.14, 0.02, 0.03), m.gold, [-0.6, 0.35, 0.27]);

  // Right cabinet door & handle
  addMesh(unit, new THREE.BoxGeometry(1.1, 0.35, 0.02), m.wood, [0.6, 0.325, 0.25]);
  addMesh(unit, new THREE.BoxGeometry(0.14, 0.02, 0.03), m.gold, [0.6, 0.35, 0.27]);

  // TV Stand & Frame
  addMesh(unit, new THREE.BoxGeometry(0.5, 0.03, 0.24), m.gold, [0, 0.565, 0]);
  addMesh(unit, new THREE.CylinderGeometry(0.03, 0.03, 0.14, 12), m.gold, [0, 0.64, -0.04]);
  addMesh(unit, new THREE.BoxGeometry(1.75, 1.0, 0.05), lm.darkWood, [0, 1.2, 0]);

  // Video Texture setup
  const video = document.createElement('video');
  video.src = TV_VIDEO_URL;
  video.loop = true;
  video.playsInline = true;
  video.crossOrigin = 'anonymous';
  video.volume = 0.8;

  const videoTex = new THREE.VideoTexture(video);
  videoTex.colorSpace = THREE.SRGBColorSpace;
  const screenVideoMat = new THREE.MeshBasicMaterial({ map: videoTex });

  const screen = addMesh(unit, new THREE.BoxGeometry(1.65, 0.9, 0.02), lm.screenOff, [0, 1.2, 0.03], { cast: false });

  let tvOn = false;
  const turnOffTv = () => {
    tvOn = false;
    video.pause();
    screen.material = lm.screenOff;
    remoteUI.hide();
  };

  const remoteUI = createTvRemoteUI(video, turnOffTv);

  makeInteractive(unit, {
    label: 'Smart TV (click to turn on / off)',
    onClick: () => {
      if (!tvOn) {
        tvOn = true;
        screen.material = screenVideoMat;
        video.play();
        remoteUI.show();
      } else {
        turnOffTv();
      }
    },
  });
  return unit;
}

// 3-seater Sofa facing the TV
function buildSofa(m, lm) {
  const sofa = new THREE.Group();
  sofa.name = 'Sofa';
  sofa.position.set(0.3, 0, -0.55);

  // Base & gold legs
  addMesh(sofa, new THREE.BoxGeometry(2.5, 0.24, 0.9), lm.darkWood, [0, 0.22, 0]);
  // Four gold sofa legs
  addMesh(sofa, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [-1.15, 0.05, -0.36]);
  addMesh(sofa, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [-1.15, 0.05,  0.36]);
  addMesh(sofa, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [ 1.15, 0.05, -0.36]);
  addMesh(sofa, new THREE.CylinderGeometry(0.025, 0.018, 0.1, 12), m.gold, [ 1.15, 0.05,  0.36]);
  // Seat cushions (3), backrest & armrests
  // Three seat cushions (left, center, right)
  addMesh(sofa, new THREE.BoxGeometry(0.74, 0.16, 0.82), lm.upholstery, [-0.76, 0.42, 0.02]);
  addMesh(sofa, new THREE.BoxGeometry(0.74, 0.16, 0.82), lm.upholstery, [ 0, 0.42, 0.02]);
  addMesh(sofa, new THREE.BoxGeometry(0.74, 0.16, 0.82), lm.upholstery, [ 0.76, 0.42, 0.02]);

  // Backrest
  addMesh(sofa, new THREE.BoxGeometry(2.3, 0.52, 0.22), lm.upholstery, [0, 0.6, 0.34]);

  // Left and right armrests
  addMesh(sofa, new THREE.BoxGeometry(0.18, 0.42, 0.9), lm.upholstery, [-1.18, 0.55, 0]);
  addMesh(sofa, new THREE.BoxGeometry(0.18, 0.42, 0.9), lm.upholstery, [ 1.18, 0.55, 0]);
  // Accent throw pillows
  const leftPillow = addMesh(sofa, new THREE.BoxGeometry(0.34, 0.32, 0.12), lm.cushion, [-0.92, 0.62, 0.16]);
  leftPillow.rotation.y = -0.50;

  const rightPillow = addMesh(sofa, new THREE.BoxGeometry(0.34, 0.32, 0.12), lm.cushion, [0.92, 0.62, 0.16]);
  rightPillow.rotation.y = 0.50;
  return sofa;
}

// Single Armchair
function buildArmchair(m, lm, x, z, rotY) {
  const chair = new THREE.Group();
  chair.name = 'Armchair';
  chair.position.set(x, 0, z);
  chair.rotation.y = rotY;

  // Base frame + four gold legs
  addMesh(chair, new THREE.BoxGeometry(0.85, 0.22, 0.82), lm.darkWood, [0, 0.21, 0]);
  addMesh(chair, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [-0.35, 0.05, -0.33]);
  addMesh(chair, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [-0.35, 0.05,  0.33]);
  addMesh(chair, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [ 0.35, 0.05, -0.33]);
  addMesh(chair, new THREE.CylinderGeometry(0.02, 0.015, 0.1, 10), m.gold, [ 0.35, 0.05,  0.33]);

  // Seat cushion & backrest (flipped so rotY = 0 faces +Z)
  addMesh(chair, new THREE.BoxGeometry(0.68, 0.15, 0.74), lm.upholstery, [0, 0.395, -0.02]);
  addMesh(chair, new THREE.BoxGeometry(0.68, 0.48, 0.18), lm.upholstery, [0, 0.56, -0.32]);

  // Left and right chair armrests
  addMesh(chair, new THREE.BoxGeometry(0.14, 0.38, 0.82), lm.upholstery, [-0.37, 0.51, 0]);
  addMesh(chair, new THREE.BoxGeometry(0.14, 0.38, 0.82), lm.upholstery, [ 0.37, 0.51, 0]);

  return chair;
}

// Glass-top coffee table with decor books
function buildCoffeeTable(m, lm) {
  const table = new THREE.Group();
  table.name = 'CoffeeTable';
  table.position.set(0.3, 0, -1.85);

  // Gold frame legs
  addMesh(table, new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12), m.gold, [-0.62, 0.21, -0.32]);
  addMesh(table, new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12), m.gold, [-0.62, 0.21,  0.32]);
  addMesh(table, new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12), m.gold, [ 0.62, 0.21, -0.32]);
  addMesh(table, new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12), m.gold, [ 0.62, 0.21,  0.32]);

  // Lower dark-wood shelf & glass tabletop
  addMesh(table, new THREE.BoxGeometry(1.3, 0.04, 0.7), lm.darkWood, [0, 0.14, 0]);
  addMesh(table, new THREE.BoxGeometry(1.35, 0.025, 0.75), m.glass, [0, 0.42, 0], { cast: false });

  // Stacked decor books + gold sphere
  addMesh(table, new THREE.BoxGeometry(0.28, 0.035, 0.2), lm.bookA, [-0.25, 0.45, 0.05]);
  const topBook = addMesh(table, new THREE.BoxGeometry(0.25, 0.03, 0.18), lm.bookB, [-0.24, 0.482, 0.05]);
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
  addMesh(shelf, new THREE.BoxGeometry(0.04, 2.0, 0.36), lm.darkWood, [ 0.45, 1.0, 0]);

  // Five horizontal shelves (bottom to top)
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
  addMesh(plant, new THREE.SphereGeometry(0.32, 14, 12), lm.foliage, [    0, 1.25,     0]);
  addMesh(plant, new THREE.SphereGeometry(0.22, 14, 12), lm.foliage, [-0.18, 1.05,  0.12]);
  addMesh(plant, new THREE.SphereGeometry(0.24, 14, 12), lm.foliage, [  0.2, 1.08,  -0.1]);
  addMesh(plant, new THREE.SphereGeometry(0.2,  14, 12), lm.foliage, [ 0.05, 0.95,   0.2]);

  return plant;
}

// Framed wall art on the east wall (north of the hallway opening)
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
    onClick: () => { toggleLight(light); },
  });
  return sw;
}

export function createLivingRoom(room) {
  const group = createRoomGroup(room, 'LivingRoom');
  const m = getMaterials();
  const lm = createLivingMaterials();

  const light = addRoomLight(group, { intensity: 28, distance: 12, y: 2.65 });

  // Large area rug centred under seating area
  const rug = addMesh(group, new THREE.PlaneGeometry(3.8, 3.2), m.rug, [0.1, 0.006, -1.65], { cast: false });
  rug.rotation.x = -Math.PI / 2;

  group.add(buildTvUnit(m, lm));
  group.add(buildSofa(m, lm));
  group.add(buildArmchair(m, lm, -1.65, -1.75, Math.PI / 2));
  group.add(buildArmchair(m, lm, 2.05, -1.75, -Math.PI / 2));
  group.add(buildCoffeeTable(m, lm));
  group.add(buildBookshelf(m, lm));
  group.add(buildPlant(lm));
  group.add(buildWallArt(m, lm));
  group.add(buildSwitch(light, m));

  return group;
}