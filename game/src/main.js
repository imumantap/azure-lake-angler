// main.js — Azure Lake Angler: cast, wait, hook, fight, catch, shop. Cinematic camera.
import * as THREE from 'three';
import { buildWorld, makeFishMesh } from './world.js';
import { SPECIES, SPOTS, RARITY, rollSpecies, rollCatch } from './fish.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
$('scene').appendChild(renderer.domElement);

const world = buildWorld(renderer);
const { scene, camera } = world;

// ---------- game state ----------
const G = {
  mode: 'title', // title | idle | charging | casting | waiting | bite | fighting | caught | paused
  prevMode: 'idle',
  coins: 40, xp: 0, level: 1, caught: 0, bestKg: 0, log: [],
  spot: 0, rodTier: 0, baitTier: 0,
  hour: 17.35, // golden hour from the first frame weather: 'Clear', wind: 1,
  aim: 0, power: 0, powerDir: 1,
  bobberPos: new THREE.Vector3(), castFrom: new THREE.Vector3(), castTo: new THREE.Vector3(),
  castT: 0, waitT: 0, biteT: 0, nibbleT: 0,
  fish: null, fishMesh: null, tension: 0.5, fishStamina: 1, reelHeld: false,
  cameraMode: 0, camT: 0, shake: 0, day: 1,
};
const ROD_NAMES = ['Bamboo Rod', 'Carbon Rod', 'Titanium Rod', 'Aurora Rod'];
const ROD_COST = [0, 150, 450, 1200];
const BAIT_NAMES = ['Worm Bait', 'Shrimp Bait', 'Glow Lure', 'Golden Lure'];
const BAIT_COST = [0, 120, 380, 1000];
const SPOT_CAM = [
  { pos: new THREE.Vector3(7.5, 4.2, 9.5), look: new THREE.Vector3(0, 1.2, -14) },
  { pos: new THREE.Vector3(-9, 4.6, 8), look: new THREE.Vector3(-16, 1, -26) },
  { pos: new THREE.Vector3(0.5, 6.5, 12), look: new THREE.Vector3(2, 0.5, -34) },
];
const camPos = SPOT_CAM[0].pos.clone(), camLook = SPOT_CAM[0].look.clone();

function message(text) { $('message').textContent = text; }
function fmtHour(h) {
  const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60);
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}
function refreshHUD() {
  $('st-caught').textContent = G.caught;
  $('st-coins').textContent = G.coins;
  $('st-level').textContent = G.level;
  $('st-best').textContent = G.bestKg ? G.bestKg.toFixed(1) + ' kg' : '—';
  $('st-clock').textContent = fmtHour(G.hour);
  $('st-weather').textContent = G.weather;
  $('st-spot').textContent = '📍 ' + SPOTS[G.spot].name;
  $('st-bait').textContent = BAIT_NAMES[G.baitTier];
  document.querySelectorAll('#spotchips button').forEach((b) =>
    b.classList.toggle('on', Number(b.dataset.spot) === G.spot));
}
function setAction(label, bite = false) {
  const b = $('btn-action'); b.textContent = label; b.classList.toggle('bite', bite);
}

// ---------- rod + line visuals ----------
const ROD_REST = -0.85;
function rodTipWorld() {
  const tip = new THREE.Vector3(0, 3.7, 0);
  return world.rodPivot.localToWorld(tip.clone());
}
function updateLine(target) {
  const pos = world.line.geometry.attributes.position;
  const tip = rodTipWorld();
  for (let i = 0; i < 24; i++) {
    const k = i / 23;
    const x = tip.x + (target.x - tip.x) * k;
    const z = tip.z + (target.z - tip.z) * k;
    const sag = Math.sin(k * Math.PI) * (G.mode === 'fighting' ? 0.12 : 0.55);
    const y = tip.y + (target.y - tip.y) * k - sag;
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
}
function poseAngler(rodAngle, lean = 0) {
  world.poseAngler(rodAngle, lean, G.aim, elapsed);
}

// ---------- flow ----------
function startGame() {
  sfx.initAudio(); sfx.uiClick();
  $('overlay').classList.add('hidden');
  G.mode = 'idle';
  message('Hold SPACE or the button to charge your cast!');
  setAction('🎣 HOLD TO CAST');
  refreshHUD();
}
function beginCharge() {
  if (G.mode !== 'idle') return;
  G.mode = 'charging'; G.power = 0; G.powerDir = 1;
  $('powerwrap').style.display = 'block';
  message('Charging… release to throw!');
}
function releaseCast() {
  if (G.mode !== 'charging') return;
  $('powerwrap').style.display = 'none';
  const reach = 9 + G.power * (17 + G.rodTier * 3.5);
  const baseAngle = [-0.06, -0.62, 0.1][G.spot] + G.aim * 0.38;
  G.castFrom.copy(rodTipWorld());
  G.castTo.set(Math.sin(baseAngle) * reach, 0, -1.5 - Math.cos(baseAngle) * reach);
  G.castT = 0; G.mode = 'casting';
  world.bobber.visible = true; world.line.visible = true;
  sfx.castWhoosh();
  message('Cast away! 🎣');
  setAction('…');
}
function landBobber() {
  G.bobberPos.copy(G.castTo); G.bobberPos.y = 0;
  world.splash(G.bobberPos.x, 0.15, G.bobberPos.z, 0.7);
  world.ripple(G.bobberPos.x, G.bobberPos.z);
  sfx.plop();
  const depth = THREE.MathUtils.clamp((Math.abs(G.bobberPos.z) - 9) / 22, 0, 1);
  G.pendingSpecies = rollSpecies(G.spot, G.hour, depth, G.baitTier);
  G.waitT = 2.2 + Math.random() * 5.5 - G.baitTier * 0.5;
  G.nibbleT = 1 + Math.random() * 2;
  G.mode = 'waiting';
  message('Waiting… watch the bobber 👀');
  setAction('👀 WAIT…');
}
function triggerBite() {
  G.mode = 'bite'; G.biteT = 1.15;
  world.splash(G.bobberPos.x, 0.2, G.bobberPos.z, 1.1);
  world.ripple(G.bobberPos.x, G.bobberPos.z);
  sfx.biteAlarm(); G.shake = 0.35;
  message('💥 BITE! Press NOW to hook it!');
  setAction('💥 HOOK IT!', true);
}
function hookFish() {
  const species = G.pendingSpecies;
  G.fish = rollCatch(species);
  G.fishStamina = 0.55 + species.fight * 0.75;
  G.tension = 0.5; G.mode = 'fighting';
  if (G.fishMesh) scene.remove(G.fishMesh);
  G.fishMesh = makeFishMesh(species, 1.05 + Math.cbrt(G.fish.kg) * 0.58);
  G.fishMesh.position.copy(G.bobberPos); scene.add(G.fishMesh);
  world.bobber.visible = false;
  $('tensionwrap').style.display = 'block';
  $('fightpanel').style.display = 'block';
  $('fp-name').textContent = species.name + ' · ' + G.fish.kg.toFixed(2) + ' kg';
  $('fp-name').style.color = RARITY[species.rarity].color;
  const zone = $('tensionzone');
  const half = 0.21 - species.fight * 0.045 + G.rodTier * 0.02;
  zone.style.left = ((0.5 - half) * 100) + '%';
  zone.style.width = (half * 200) + '%';
  G.zoneHalf = half;
  sfx.splash(true); G.shake = 0.5;
  message('🐟 Fish on! Hold to reel — keep tension in the green!');
  setAction('🎣 HOLD TO REEL');
}
function loseFish(why) {
  $('tensionwrap').style.display = 'none';
  $('fightpanel').style.display = 'none';
  if (G.fishMesh) { scene.remove(G.fishMesh); G.fishMesh = null; }
  world.line.visible = false;
  sfx.lineSnap();
  message(why);
  G.mode = 'idle'; setAction('🎣 HOLD TO CAST');
}
function landFish() {
  $('tensionwrap').style.display = 'none';
  $('fightpanel').style.display = 'none';
  const f = G.fish;
  G.caught++; G.coins += f.coins; G.xp += f.xp;
  G.bestKg = Math.max(G.bestKg, f.kg);
  G.log.unshift({ name: f.species.name, kg: f.kg, cm: f.cm, coins: f.coins, rarity: f.species.rarity, hour: fmtHour(G.hour) });
  const need = G.level * 120;
  let levelUp = '';
  if (G.xp >= need) { G.xp -= need; G.level++; levelUp = ' ⭐ LEVEL UP to ' + G.level + '!'; }
  $('cc-name').textContent = f.species.name;
  $('cc-rarity').textContent = RARITY[f.species.rarity].label;
  $('cc-rarity').style.color = RARITY[f.species.rarity].color;
  $('cc-detail').innerHTML = f.kg.toFixed(1) + ' kg · ' + f.cm + ' cm<br>+' + f.coins + ' coins · +' + f.xp + ' XP' + levelUp;
  $('catchcard').style.display = 'block';
  sfx.catchChime(f.species.rarity === 'legendary'); sfx.coinSound();
  world.splash(G.fishMesh.position.x, 0.4, G.fishMesh.position.z, 1.4);
  G.mode = 'caught';
  message('');
  refreshHUD();
}
function closeCatch() {
  $('catchcard').style.display = 'none';
  if (G.fishMesh) { scene.remove(G.fishMesh); G.fishMesh = null; }
  world.line.visible = false;
  G.mode = 'idle'; setAction('🎣 HOLD TO CAST');
  message('Nice catch! Cast again 🎣');
  sfx.uiClick();
}

// ---------- shop + log ----------
function renderShop() {
  const rodNext = G.rodTier + 1, baitNext = G.baitTier + 1;
  $('shop-items').innerHTML =
    '<div class="shoprow"><div><b>🎣 ' + ROD_NAMES[G.rodTier] + '</b><div class="desc">' +
    (rodNext < 4 ? 'Next: ' + ROD_NAMES[rodNext] + ' — longer casts, wider tension zone.' : 'Best rod owned!') +
    '</div></div>' + (rodNext < 4
      ? '<button id="buy-rod" ' + (G.coins < ROD_COST[rodNext] ? 'disabled' : '') + '>Buy ' + ROD_COST[rodNext] + ' 🪙</button>' : '<b>MAX</b>') + '</div>' +
    '<div class="shoprow"><div><b>🪱 ' + BAIT_NAMES[G.baitTier] + '</b><div class="desc">' +
    (baitNext < 4 ? 'Next: ' + BAIT_NAMES[baitNext] + ' — rarer fish, faster bites.' : 'Best bait owned!') +
    '</div></div>' + (baitNext < 4
      ? '<button id="buy-bait" ' + (G.coins < BAIT_COST[baitNext] ? 'disabled' : '') + '>Buy ' + BAIT_COST[baitNext] + ' 🪙</button>' : '<b>MAX</b>') + '</div>' +
    '<div class="shoprow"><div><b>💰 Wallet</b><div class="desc">Coins from selling your catch (automatic).</div></div><b>' + G.coins + ' 🪙</b></div>';
  const totalKg = G.log.reduce((a, c) => a + c.kg, 0);
  const totalCoins = G.log.reduce((a, c) => a + c.coins, 0);
  $('log-items').innerHTML = G.log.length
    ? '<table><tr><th>Fish</th><th>Time</th><th>Weight</th><th>Value</th></tr>' +
      G.log.slice(0, 9).map((c) =>
        '<tr><td style="color:' + RARITY[c.rarity].color + '"><b>' + c.name + '</b></td><td>' + c.hour +
        '</td><td>' + c.kg.toFixed(1) + ' kg · ' + c.cm + ' cm</td><td>' + c.coins + ' 🪙</td></tr>').join('') +
      '<tr><td colspan="2"><b>Day total: ' + G.log.length + ' fish</b></td><td><b>' + totalKg.toFixed(1) + ' kg</b></td><td><b>' + totalCoins + ' 🪙</b></td></tr></table>'
    : '<p style="opacity:.85">No fish yet today. The lake is waiting…</p>';
  const br = $('buy-rod'), bb = $('buy-bait');
  if (br) br.onclick = () => { G.coins -= ROD_COST[rodNext]; G.rodTier++; sfx.coinSound(); renderShop(); refreshHUD(); message('New rod: ' + ROD_NAMES[G.rodTier] + '!'); };
  if (bb) bb.onclick = () => { G.coins -= BAIT_COST[baitNext]; G.baitTier++; sfx.coinSound(); renderShop(); refreshHUD(); message('New bait: ' + BAIT_NAMES[G.baitTier] + '!'); };
}
function toggleShop(force) {
  const el = $('sheet-shop');
  const show = force !== undefined ? force : el.style.display !== 'block';
  el.style.display = show ? 'block' : 'none';
  if (show) renderShop();
  sfx.uiClick();
}
function toggleHelp() {
  const el = $('sheet-help');
  el.style.display = el.style.display === 'block' ? 'none' : 'block';
  sfx.uiClick();
}
function cycleSpot() {
  if (['waiting', 'bite', 'fighting', 'casting'].includes(G.mode)) { message('Finish this cast first!'); return; }
  G.spot = (G.spot + 1) % 3;
  message('📍 ' + SPOTS[G.spot].name + ' — ' + SPOTS[G.spot].desc);
  sfx.uiClick(); refreshHUD();
}
function cycleCamera() {
  G.cameraMode = (G.cameraMode + 1) % 3;
  message(['🎥 Cinematic camera', '🎥 Close-up camera', '🎥 Wide lake camera'][G.cameraMode]);
  sfx.uiClick();
}
function togglePause() {
  if (G.mode === 'paused') { G.mode = G.prevMode; $('btn-pause').textContent = '⏸'; message('Resumed'); }
  else if (G.mode !== 'title') { G.prevMode = G.mode; G.mode = 'paused'; $('btn-pause').textContent = '▶'; message('⏸ Paused'); }
  sfx.uiClick();
}

// ---------- input ----------
let actionHeld = false;
function actionDown() {
  sfx.initAudio();
  if (G.mode === 'title') { startGame(); return; }
  if (G.mode === 'caught') { closeCatch(); return; }
  if (G.mode === 'idle') beginCharge();
  else if (G.mode === 'bite') hookFish();
  else if (G.mode === 'fighting') G.reelHeld = true;
  actionHeld = true;
}
function actionUp() {
  if (G.mode === 'charging') releaseCast();
  G.reelHeld = false; actionHeld = false;
}
const btnAction = $('btn-action');
btnAction.addEventListener('pointerdown', (e) => { e.preventDefault(); btnAction.setPointerCapture(e.pointerId); actionDown(); });
btnAction.addEventListener('pointerup', actionUp);
btnAction.addEventListener('pointercancel', actionUp);
$('btn-start').onclick = startGame;
$('btn-catch-ok').onclick = closeCatch;
$('btn-shop').onclick = () => toggleShop();
$('btn-shop-close').onclick = () => toggleShop(false);
$('btn-help').onclick = toggleHelp;
$('btn-help-close').onclick = toggleHelp;
$('btn-spot').onclick = cycleSpot;
document.querySelectorAll('#spotchips button').forEach((b) => {
  b.onclick = () => {
    if (['waiting', 'bite', 'fighting', 'casting'].includes(G.mode)) { message('Finish this cast first!'); return; }
    G.spot = Number(b.dataset.spot);
    message('📍 ' + SPOTS[G.spot].name + ' — ' + SPOTS[G.spot].desc);
    sfx.uiClick(); refreshHUD();
  };
});
$('btn-camera').onclick = cycleCamera;
$('btn-pause').onclick = togglePause;
$('btn-sound').onclick = () => { sfx.initAudio(); $('btn-sound').textContent = sfx.setSound(!sfx.soundOn()) ? '🔊' : '🔇'; };
$('btn-left').onclick = () => { G.aim = Math.max(-1, G.aim - 0.25); sfx.uiClick(); };
$('btn-right').onclick = () => { G.aim = Math.min(1, G.aim + 0.25); sfx.uiClick(); };

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') { e.preventDefault(); actionDown(); }
  else if (k === 'a' || k === 'arrowleft') G.aim = Math.max(-1, G.aim - 0.25);
  else if (k === 'd' || k === 'arrowright') G.aim = Math.min(1, G.aim + 0.25);
  else if (k === 'tab') { e.preventDefault(); cycleSpot(); }
  else if (k === 'b') toggleShop();
  else if (k === 'c') cycleCamera();
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'h') toggleHelp();
  else if (k === 'm') $('btn-sound').click();
});
addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') actionUp(); });
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ---------- cinematic camera ----------
function updateCamera(dt, t) {
  let wantPos, wantLook;
  if (G.mode === 'title') {
    const a = t * 0.07;
    wantPos = new THREE.Vector3(7.6 + Math.sin(a) * 3.4, 3.6 + Math.sin(t * 0.23) * 0.7, 7.5 + Math.cos(a) * 2.6);
    wantLook = new THREE.Vector3(-2.5, 1.2, -18);
  } else if (G.mode === 'casting' || G.mode === 'waiting' || G.mode === 'bite') {
    const bp = world.bobber.position;
    wantPos = new THREE.Vector3(bp.x * 0.45 + 6.5, 4.4, bp.z * 0.4 + 9);
    wantLook = new THREE.Vector3(bp.x, 0.4, bp.z);
  } else if (G.mode === 'fighting' && G.fishMesh) {
    const fp = G.fishMesh.position;
    wantPos = new THREE.Vector3(fp.x * 0.55 + 5.5, 3.4, fp.z * 0.5 + 8);
    wantLook = new THREE.Vector3(fp.x, 0.5, fp.z);
  } else if (G.cameraMode === 1) {
    wantPos = new THREE.Vector3(3.4, 2.6, 3.6); wantLook = new THREE.Vector3(0, 1.5, -8);
  } else if (G.cameraMode === 2) {
    wantPos = new THREE.Vector3(17, 10, 20); wantLook = new THREE.Vector3(-4, 0.5, -22);
  } else {
    const c = SPOT_CAM[G.spot];
    wantPos = c.pos.clone(); wantPos.x += Math.sin(t * 0.16) * 1.1; wantPos.y += Math.sin(t * 0.21) * 0.35;
    wantLook = c.look;
  }
  const k = 1 - Math.pow(0.12, dt); // smooth cinematic glide
  camPos.lerp(wantPos, k); camLook.lerp(wantLook, k);
  camera.position.copy(camPos);
  if (G.shake > 0) {
    camera.position.x += (Math.random() - 0.5) * G.shake * 0.22;
    camera.position.y += (Math.random() - 0.5) * G.shake * 0.22;
    G.shake = Math.max(0, G.shake - dt * 1.4);
  }
  camera.lookAt(camLook);
}

// ---------- main loop ----------
let last = performance.now(), elapsed = 0, weatherT = 40;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.mode === 'paused') { renderer.render(scene, camera); return; }
  elapsed += dt; const t = elapsed;

  // clock + weather: a full day in about 6 minutes
  G.hour += dt * (16 / 360);
  if (G.hour >= 23) { G.hour = 5.5; G.day++; message('🌅 A new day dawns on Azure Lake (day ' + G.day + ')'); }
  weatherT -= dt;
  if (weatherT <= 0) {
    weatherT = 45 + Math.random() * 40;
    const roll = Math.random();
    G.weather = roll < 0.55 ? 'Clear' : roll < 0.8 ? 'Breezy' : 'Golden calm';
    G.wind = G.weather === 'Breezy' ? 1.9 : G.weather === 'Golden calm' ? 0.55 : 1;
    refreshHUD();
  }
  world.setHour(G.hour);
  world.update(dt, t, G.wind);
  if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) refreshHUD();

  // rod pose by mode
  let rodAngle = ROD_REST + Math.sin(t * 1.4) * 0.02, lean = 0;
  if (G.mode === 'charging') { rodAngle = ROD_REST + 0.55 + G.power * 0.35; lean = -0.1; }
  if (G.mode === 'casting') { rodAngle = ROD_REST - Math.sin(Math.min(1, G.castT) * Math.PI) * 0.7; lean = 0.14; }
  if (G.mode === 'fighting') { rodAngle = ROD_REST - 0.25 - G.tension * 0.5; lean = 0.1 + G.tension * 0.12; }
  poseAngler(rodAngle, lean);
  world.angler.position.y = 0.68 + Math.sin(t * 1.8) * 0.015; // breathing

  if (G.mode === 'charging') {
    G.power += G.powerDir * dt * 0.85;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
    $('powerfill').style.width = (G.power * 100) + '%';
  } else if (G.mode === 'casting') {
    if (!G.shotFreeze) G.castT += dt * 1.5;
    const k = Math.min(1, G.castT);
    const p = G.castFrom.clone().lerp(G.castTo, k);
    p.y = G.castFrom.y * (1 - k) + Math.sin(k * Math.PI) * (3 + G.power * 4);
    world.bobber.position.copy(p);
    updateLine(p);
    if (k >= 1) landBobber();
  } else if (G.mode === 'waiting') {
    G.waitT -= dt; G.nibbleT -= dt;
    const bob = Math.sin(t * 2.6) * 0.07;
    let dip = 0;
    if (G.nibbleT <= 0) { dip = -0.16; if (G.nibbleT < -0.35) G.nibbleT = 1.2 + Math.random() * 2.4; }
    world.bobber.position.set(G.bobberPos.x, 0.08 + bob + dip, G.bobberPos.z);
    if (Math.random() < dt * 0.5) world.ripple(G.bobberPos.x, G.bobberPos.z);
    updateLine(world.bobber.position.clone().add(new THREE.Vector3(0, 0.35, 0)));
    if (G.waitT <= 0) triggerBite();
  } else if (G.mode === 'bite') {
    G.biteT -= dt;
    world.bobber.position.y = -0.32 + Math.sin(t * 22) * 0.05;
    updateLine(world.bobber.position.clone().add(new THREE.Vector3(0, 0.3, 0)));
    if (G.biteT <= 0) {
      world.bobber.visible = false; world.line.visible = false;
      message('😖 It got away… cast again!');
      G.mode = 'idle'; setAction('🎣 HOLD TO CAST');
    }
  } else if (G.mode === 'fighting' && G.fishMesh) {
    const fight = G.fish.species.fight;
    const surge = Math.sin(t * (1.6 + fight)) > 0.55 ? 1 : 0; // fish surges in bursts
    if (G.shotFreeze) G.tension = 0.58;
    G.tension += (G.reelHeld ? 0.34 : -0.3) * dt + surge * fight * 0.22 * dt + (Math.random() - 0.5) * 0.1 * dt;
    G.tension = THREE.MathUtils.clamp(G.tension, 0, 1);
    const inZone = Math.abs(G.tension - 0.5) <= G.zoneHalf;
    if (inZone && G.reelHeld) G.fishStamina -= dt * (0.16 + G.rodTier * 0.02);
    else if (!inZone) G.fishStamina += dt * 0.02;
    if (G.reelHeld && Math.random() < dt * 14) sfx.reelClick();
    $('tensionneedle').style.left = (G.tension * 100) + '%';
    $('tensionneedle').style.background = inZone ? '#37d67a' : '#ff5a4e';
    $('fp-tension').style.width = (G.tension * 100) + '%';
    $('fp-tension').style.background = inZone ? '#37d67a' : '#ff5a4e';
    const distK = THREE.MathUtils.clamp(G.fishMesh.position.distanceTo(new THREE.Vector3(0, 0, -3.2)) / 26, 0, 1);
    $('fp-distance').style.width = (distK * 100) + '%';
    $('fp-stamina').style.width = (THREE.MathUtils.clamp(G.fishStamina / (0.55 + fight * 0.75), 0, 1) * 100) + '%';
    $('fp-state').textContent = surge ? 'LEAPING — keep gentle pressure'
      : G.reelHeld ? 'REELING — steady, steady…' : 'RUNNING — ease off the line';
    // fish thrashes toward the dock as it tires
    const home = new THREE.Vector3(0, 0.25, -3.2);
    const k = 1 - Math.max(0, G.fishStamina) / (0.55 + fight * 0.75);
    const fp = G.bobberPos.clone().lerp(home, k * 0.88);
    fp.y = 0.22 + Math.pow(Math.abs(Math.sin(t * 3.4)), 1.4) * 1.55 * (0.45 + fight * 0.65);
    fp.x += Math.sin(t * 3.1) * 0.8 * (1 - k * 0.6);
    G.fishMesh.position.copy(fp);
    G.fishMesh.rotation.y = Math.sin(t * 3.1) * 0.7 + 2.6;
    G.fishMesh.rotation.z = Math.sin(t * 6.4) * 0.35;
    if (G.fishMesh.userData.tail) G.fishMesh.userData.tail.rotation.y = Math.sin(t * 18) * 0.65;
    if (Math.random() < dt * 3.2) world.splash(fp.x, 0.25, fp.z, 0.8);
    if (Math.random() < dt * 1.6) world.ripple(fp.x, fp.z);
    updateLine(fp.clone().add(new THREE.Vector3(0.5, 0.25, 0)));
    if (G.tension >= 1) loseFish('💥 The line snapped! Ease off when it surges.');
    else if (G.tension <= 0.01 && !G.reelHeld) loseFish('😖 Too much slack — the hook slipped out.');
    else if (G.fishStamina <= 0) landFish();
  } else if (G.mode === 'caught' && G.fishMesh) {
    // trophy pose: fish held up beside the angler, slowly turning
    const target = new THREE.Vector3(1.15, 2.1 + Math.sin(t * 2) * 0.08, -1.7);
    G.fishMesh.position.lerp(target, 1 - Math.pow(0.02, dt));
    G.fishMesh.rotation.y = Math.sin(t * 0.9) * 0.55 + 0.4;
    G.fishMesh.rotation.z = Math.sin(t * 7) * 0.12;
    if (G.fishMesh.userData.tail) G.fishMesh.userData.tail.rotation.y = Math.sin(t * 14) * 0.5;
    updateLine(G.fishMesh.position.clone().add(new THREE.Vector3(0.4, 0.3, 0)));
  }

  updateCamera(dt, t);
  renderer.render(scene, camera);
}
refreshHUD();
requestAnimationFrame(frame);

// ---------- screenshot staging (?shot=title|cast|fight|log) ----------
if (SHOT) {
  const stage = () => {
    if (SHOT === 'title') { G.hour = 17.9; return; }
    startGame();
    if (SHOT === 'cast') {
      G.hour = 17.5; G.power = 0.82; G.mode = 'charging'; releaseCast();
      G.castT = 0.62; G.shotFreeze = true;
      const p = G.castFrom.clone().lerp(G.castTo, 0.62);
      p.y = G.castFrom.y * 0.38 + Math.sin(0.62 * Math.PI) * 6.2;
      world.bobber.position.copy(p); updateLine(p);
      message('Cast away! 🎣');
    } else if (SHOT === 'fight') {
      G.hour = 18.05; G.spot = 1;
      G.bobberPos.set(-5.5, 0, -14.5);
      G.pendingSpecies = SPECIES[11]; // Golden Koi, legendary
      hookFish();
      G.fish = { species: SPECIES[11], kg: 4.62, cm: 88, coins: 1180, xp: 400 };
      G.tension = 0.58; G.reelHeld = false; G.shotFreeze = true;
      $('tensionneedle').style.left = '58%';
      $('fp-name').textContent = 'Golden Koi · 4.62 kg';
      $('fp-state').textContent = 'LEAPING — keep gentle pressure';
      $('fp-tension').style.width = '58%';
      $('fp-distance').style.width = '46%';
      $('fp-stamina').style.width = '64%';
      message('👑 Golden Koi leaps for the lantern light — gentle pressure!');
      G.caught = 7; G.coins = 386; G.level = 3; G.bestKg = 4.6;
      refreshHUD();
    } else if (SHOT === 'log') {
      G.hour = 18.55; G.spot = 2;
      G.log = [
        { name: 'Golden Carp', kg: 2.4, cm: 54, coins: 48, rarity: 'uncommon', hour: '09:12' },
        { name: 'Rainbow Trout', kg: 1.9, cm: 47, coins: 55, rarity: 'uncommon', hour: '10:03' },
        { name: 'Crystal Bass', kg: 3.1, cm: 58, coins: 132, rarity: 'rare', hour: '13:40' },
        { name: 'Northern Pike', kg: 4.6, cm: 82, coins: 118, rarity: 'rare', hour: '16:25' },
        { name: 'Ember Salmon', kg: 3.8, cm: 66, coins: 151, rarity: 'rare', hour: '18:02' },
      ];
      G.caught = 5; G.coins = 504; G.level = 3; G.bestKg = 4.6;
      refreshHUD(); toggleShop(true);
      message('📖 The day was worth 504 coins');
    }
  };
  setTimeout(stage, 60);
}
