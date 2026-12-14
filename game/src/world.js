// world.js — Azure Lake at golden hour: living water, detailed angler, rowboat,
// pine islands, snow mountains, sunset sky. Procedural textures, no external assets.
import * as THREE from 'three';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- procedural canvas textures ---------- */
function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
  t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function speckle(ctx, s, n, colors, rMin, rMax) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = pick(colors);
    ctx.globalAlpha = rand(0.25, 0.8);
    const r = rand(rMin, rMax);
    ctx.beginPath(); ctx.ellipse(rand(0, s), rand(0, s), r, r * rand(0.4, 1), rand(0, 3), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
const TEX = {};
function buildTextures() {
  if (TEX.wood) return TEX;
  TEX.wood = canvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#8a6238'; ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 3) {
      ctx.fillStyle = `rgba(${90 + Math.random() * 60 | 0},${58 + Math.random() * 34 | 0},28,${rand(0.25, 0.6)})`;
      ctx.fillRect(0, y, s, rand(1, 3));
    }
    for (let i = 0; i < 26; i++) { // grain streaks + knots
      ctx.strokeStyle = 'rgba(70,44,20,.55)'; ctx.lineWidth = rand(0.6, 1.6);
      ctx.beginPath(); const y = rand(0, s); ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.3, y + rand(-6, 6), s * 0.7, y + rand(-6, 6), s, y); ctx.stroke();
    }
    speckle(ctx, s, 8, ['#5d3f22', '#a67c48'], 3, 7);
  }, 1);
  TEX.bark = canvasTex(128, (ctx, s) => {
    ctx.fillStyle = '#5d4230'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = pick(['#4a3324', '#6f5138', '#3c2a1c', '#7d5f42']);
      ctx.fillRect(rand(0, s), rand(0, s), rand(2, 5), rand(10, 34));
    }
  }, 2);
  TEX.grass = canvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#4d8f46'; ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, 500, ['#3c7a38', '#5da354', '#6fb45e', '#2f662e', '#87c46a'], 2, 7);
    for (let i = 0; i < 700; i++) {
      ctx.strokeStyle = pick(['#5da354', '#79bd63', '#3c7a38']); ctx.lineWidth = 1;
      const x = rand(0, s), y = rand(0, s);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rand(-3, 3), y - rand(3, 8)); ctx.stroke();
    }
  }, 10);
  TEX.sand = canvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#e2c892'; ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, 900, ['#d4b678', '#efdbab', '#c8a866', '#f6ead0'], 1, 3.4);
  }, 6);
  TEX.rock = canvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#7c858f'; ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, 260, ['#67707a', '#8f99a3', '#59636e', '#9aa5ae', '#6d7a72'], 4, 20);
    for (let i = 0; i < 22; i++) {
      ctx.strokeStyle = 'rgba(50,58,66,.5)'; ctx.lineWidth = rand(0.6, 1.8);
      ctx.beginPath(); let x = rand(0, s), y = rand(0, s); ctx.moveTo(x, y);
      for (let j = 0; j < 4; j++) { x += rand(-26, 26); y += rand(-26, 26); ctx.lineTo(x, y); } ctx.stroke();
    }
  }, 2);
  TEX.fabric = canvasTex(128, (ctx, s) => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < s; i += 2) {
      ctx.fillStyle = i % 4 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.12)';
      ctx.fillRect(i, 0, 1, s); ctx.fillRect(0, i, s, 1);
    }
  }, 3);
  TEX.needles = canvasTex(128, (ctx, s) => {
    ctx.fillStyle = '#3a6e3e'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      ctx.strokeStyle = pick(['#1f4a26', '#39703c', '#4c8a46', '#26552c']); ctx.lineWidth = 1.1;
      const x = rand(0, s), y = rand(0, s), a = rand(0, 6.3);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); ctx.stroke();
    }
  }, 3);
  return TEX;
}
const mat = (o) => new THREE.MeshStandardMaterial(o);

/* ---------- nature builders ---------- */
function makeTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.26, 1.7, 7),
    mat({ map: TEX.bark, roughness: 1 }));
  trunk.position.y = 0.85; trunk.castShadow = true; g.add(trunk);
  const greens = [0x3d7d42, 0x478c4a, 0x36703c, 0x529a55];
  const layers = 5;
  for (let i = 0; i < layers; i++) {
    const r = 1.45 - i * 0.24, h = 1.35;
    const geo = new THREE.ConeGeometry(r, h, 9, 2);
    const pos = geo.attributes.position;
    for (let v = 0; v < pos.count; v++) { // ragged silhouette
      pos.setX(v, pos.getX(v) * rand(0.88, 1.12));
      pos.setZ(v, pos.getZ(v) * rand(0.88, 1.12));
    }
    geo.computeVertexNormals();
    const cone = new THREE.Mesh(geo,
      mat({ color: greens[i % greens.length], map: TEX.needles, roughness: 0.95, flatShading: true }));
    cone.position.y = 1.75 + i * 0.72; cone.rotation.y = rand(0, 3);
    cone.castShadow = true; g.add(cone);
  }
  g.scale.setScalar(scale);
  g.userData.swayPhase = Math.random() * Math.PI * 2;
  return g;
}
function makeRoundTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 1.9, 7),
    mat({ map: TEX.bark, roughness: 1 }));
  trunk.position.y = 0.95; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(0.75, 1.25), 1),
      mat({ color: pick([0x4c8a3e, 0x5da34a, 0x3f7a36, 0x6fae4e]), map: TEX.needles, roughness: 1, flatShading: true }));
    puff.position.set(rand(-0.8, 0.8), 2.2 + rand(0, 1.1), rand(-0.8, 0.8));
    puff.castShadow = true; g.add(puff);
  }
  g.scale.setScalar(scale);
  g.userData.swayPhase = Math.random() * Math.PI * 2;
  return g;
}
function makePalmTree(scale = 1) {
  const g = new THREE.Group();
  const lean = rand(-0.16, 0.16);
  const trunkMat = mat({ map: TEX.bark, color: 0xa88a68, roughness: 1 });
  let x = 0, y = 0;
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.15 - i * 0.012, 0.18 - i * 0.012, 0.85, 8), trunkMat);
    x += lean * i * 0.32; y += 0.78;
    seg.position.set(x, y, 0); seg.rotation.z = -lean * (0.6 + i * 0.22);
    seg.castShadow = true; g.add(seg);
  }
  const topX = x + lean * 0.7, topY = y + 0.45;
  const leafMats = [0x2e9e4f, 0x3cb85c, 0x27a06a, 0x57c84e].map((c) =>
    mat({ color: c, map: TEX.needles, roughness: 0.9, side: THREE.DoubleSide }));
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2 + rand(-0.15, 0.15);
    const frond = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.62 - j * 0.09, 10, 6), leafMats[(i + j) % 4]);
      leaf.scale.set(1.9, 0.09, 0.34);
      leaf.position.set(0.55 + j * 0.72, -j * j * 0.075, 0);
      leaf.rotation.z = -0.12 - j * 0.17;
      leaf.castShadow = true; frond.add(leaf);
    }
    frond.position.set(topX, topY, 0);
    frond.rotation.y = -a; frond.rotation.z = rand(-0.06, 0.22);
    g.add(frond);
  }
  for (let i = 0; i < 3; i++) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8),
      mat({ color: 0x7a5a30, roughness: 0.9 }));
    nut.position.set(topX + rand(-0.25, 0.25), topY - 0.28, rand(-0.25, 0.25));
    g.add(nut);
  }
  g.scale.setScalar(scale);
  g.userData.swayPhase = Math.random() * Math.PI * 2;
  return g;
}
function makeBroadleaf(scale = 1) {
  const g = makeRoundTree(1);
  const greens = [0x2f9e4f, 0x43b95c, 0x37a86a, 0x63c74d, 0x2b8a5e];
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(0.85, 1.45), 2),
      mat({ color: pick(greens), map: TEX.needles, roughness: 1, flatShading: true }));
    puff.position.set(rand(-1.15, 1.15), 2.5 + rand(0, 1.5), rand(-1.0, 1.0));
    puff.scale.y = 0.82; puff.castShadow = true; g.add(puff);
  }
  // hanging vines
  for (let i = 0; i < 5; i++) {
    const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.018, rand(1.0, 1.9), 5),
      mat({ color: 0x2e7d46, roughness: 1 }));
    vine.position.set(rand(-1.3, 1.3), 2.1, rand(-1.1, 1.1));
    g.add(vine);
  }
  g.scale.setScalar(scale);
  return g;
}
function makeRock(scale = 1) {
  const geo = new THREE.DodecahedronGeometry(rand(0.5, 1.1), 1);
  const pos = geo.attributes.position;
  for (let v = 0; v < pos.count; v++)
    pos.setXYZ(v, pos.getX(v) * rand(0.8, 1.2), pos.getY(v) * rand(0.7, 1.1), pos.getZ(v) * rand(0.8, 1.2));
  geo.computeVertexNormals();
  const rock = new THREE.Mesh(geo, mat({ map: TEX.rock, roughness: 1, flatShading: true }));
  rock.scale.set(scale, scale * rand(0.55, 0.85), scale);
  rock.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3));
  rock.castShadow = true; rock.receiveShadow = true;
  return rock;
}
function makeMountain(x, z, h, r, snowLine) {
  const g = new THREE.Group();
  const profile = [];
  for (let i = 0; i <= 24; i++) { const k = i / 24; profile.push(new THREE.Vector2(Math.max(0.01, r * Math.pow(1 - k, 1.15)), k * h)); }
  const geo = new THREE.LatheGeometry(profile, 72);
  const pos = geo.attributes.position;
  const seed = x * 0.37 + z * 0.91;
  for (let v = 0; v < pos.count; v++) {
    const px = pos.getX(v), py = pos.getY(v), pz = pos.getZ(v);
    const k = THREE.MathUtils.clamp(py / h, 0, 1);
    const ang = Math.atan2(pz, px);
    // smooth ridge noise: layered sines of angle, fading near the peak so the cap stays clean
    const ridge = Math.sin(ang * 3 + seed) * 0.07 + Math.sin(ang * 6 + seed * 2.3) * 0.03;
    const bulge = 1 + ridge * (1 - k) * (1 - k) + Math.sin(k * Math.PI) * 0.05;
    pos.setX(v, px * bulge); pos.setZ(v, pz * bulge);
  }
  geo.computeVertexNormals();
  { // paint by altitude: bright green forest -> warm rock -> clean white snow
    const p2 = geo.attributes.position, cols = new Float32Array(p2.count * 3);
    const cForest = new THREE.Color(0x1f7a42), cForestHi = new THREE.Color(0x3f9e58),
      cRock = new THREE.Color(0x5f9e6d), cSnow = new THREE.Color(0xa8d8a0), tc = new THREE.Color();
    for (let v = 0; v < p2.count; v++) {
      const k = THREE.MathUtils.clamp(p2.getY(v) / h, 0, 1);
      const ang = Math.atan2(p2.getZ(v), p2.getX(v));
      const snowEdge = snowLine + Math.sin(ang * 6 + seed * 3) * 0.035; // wavy natural snowline
      if (k < 0.55) tc.copy(cForest).lerp(cForestHi, k / 0.55);
      else if (k < snowEdge) tc.copy(cForestHi).lerp(cRock, Math.min(1, (k - 0.55) / 0.18));
      else tc.copy(cRock).lerp(cSnow, Math.min(1, (k - snowEdge) / 0.09));
      const jitter = 1;
      cols[v * 3] = tc.r * jitter; cols[v * 3 + 1] = tc.g * jitter; cols[v * 3 + 2] = tc.b * jitter;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  }
  const body = new THREE.Mesh(geo, mat({ vertexColors: true, roughness: 0.95 }));
  body.position.y = -1; g.add(body);
  g.position.set(x, 0, z); g.rotation.y = seed;
  return g;
}
function makeCloud() {
  if (!TEX.cloud) TEX.cloud = canvasTex(256, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    for (let i = 0; i < 46; i++) { // soft billowing puffs, denser low centre
      const x = s / 2 + rand(-s * 0.34, s * 0.34), y = s * 0.58 + rand(-s * 0.16, s * 0.1) - Math.abs(x - s / 2) * 0.18;
      const r = rand(18, 52);
      const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,.5)');
      gr.addColorStop(0.7, 'rgba(255,255,255,.18)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, 0, 0, 7); ctx.fill();
    }
  });
  const g = new THREE.Group();
  const m = new THREE.SpriteMaterial({ map: TEX.cloud, color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, fog: false });
  const n = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const puff = new THREE.Sprite(m);
    puff.position.set(i * rand(4.5, 7) - n * 2.8, rand(-0.8, 1.1), rand(-2, 2));
    puff.scale.set(rand(13, 22), rand(4.6, 7.2), 1);
    g.add(puff);
  }
  g.userData.mat = m;
  return g;
}
function makeBird() {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: 0x2a2430, side: THREE.DoubleSide });
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    0, 0, 0.28, -1.15, 0, -0.18, 0, 0, -0.28,
  ]), 3));
  wingGeo.computeVertexNormals();
  const left = new THREE.Mesh(wingGeo, m);
  const right = new THREE.Mesh(wingGeo, m); right.scale.x = -1;
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.72, 6), m);
  body.rotation.x = Math.PI / 2;
  g.add(left, right, body);
  g.userData = { left, right, phase: Math.random() * 10, speed: rand(2.2, 3.6), radius: rand(26, 44), height: rand(13, 22), angle: rand(0, 6.28) };
  return g;
}
function scaleTexture() {
  if (TEX.scales) return TEX.scales;
  // layered overlapping scales with a bright rim and dark crescent shadow —
  // used as colour map AND bump map for a wet, three-dimensional scale relief
  TEX.scales = canvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#dfe6e8'; ctx.fillRect(0, 0, s, s);
    const r = 21;
    for (let row = -1; row < s / (r * 0.66) + 1; row++)
      for (let col = -1; col < s / r + 1; col++) {
        const x = col * r + (row % 2) * r / 2, y = row * r * 0.66;
        const gr = ctx.createRadialGradient(x, y - r * 0.35, 2, x, y, r * 1.15);
        gr.addColorStop(0, 'rgba(255,255,255,1)');
        gr.addColorStop(0.55, 'rgba(226,234,236,.96)');
        gr.addColorStop(0.85, 'rgba(168,184,190,.95)');
        gr.addColorStop(1, 'rgba(88,108,116,.98)');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(x, y, r, 0.05 * Math.PI, 0.95 * Math.PI); ctx.fill();
        ctx.strokeStyle = 'rgba(52,72,82,.8)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0.18 * Math.PI, 0.62 * Math.PI); ctx.stroke();
        // growth rings inside each scale
        ctx.strokeStyle = 'rgba(110,132,140,.35)'; ctx.lineWidth = 1;
        for (const rr of [0.62, 0.42]) {
          ctx.beginPath(); ctx.arc(x, y, r * rr, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
        }
      }
  }, 3);
  return TEX.scales;
}
function finTexture() {
  if (TEX.fin) return TEX.fin;
  // translucent fin membrane: radiating rays fading to a clear edge (alpha map)
  TEX.fin = canvasTex(256, (ctx, s) => {
    const gr = ctx.createLinearGradient(0, s, s, 0);
    gr.addColorStop(0, 'rgba(255,255,255,.98)');
    gr.addColorStop(0.55, 'rgba(255,255,255,.72)');
    gr.addColorStop(1, 'rgba(255,255,255,.28)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i <= 26; i++) {
      ctx.lineWidth = i % 3 ? 1.4 : 2.6;
      ctx.beginPath(); ctx.moveTo(0, s);
      ctx.quadraticCurveTo(s * 0.45, s - (i / 26) * s * 0.75, s, s - (i / 26) * s);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(120,120,120,.35)'; ctx.lineWidth = 1;
    for (let i = 0; i < 26; i++) {
      ctx.beginPath(); ctx.moveTo(0, s);
      ctx.quadraticCurveTo(s * 0.45, s - ((i + 0.5) / 26) * s * 0.75, s, s - ((i + 0.5) / 26) * s);
      ctx.stroke();
    }
  });
  return TEX.fin;
}
// body plans per species: depth (tall), girth (thick), snout, tail fork
const FISH_SHAPE = {
  'Sunny Perch':    { depth: 1.12, girth: 0.42, snout: 0.8, fork: 0.5 },
  'Silver Minnow':  { depth: 0.72, girth: 0.34, snout: 0.9, fork: 0.8 },
  'Bluegill':       { depth: 1.28, girth: 0.4,  snout: 0.72, fork: 0.45 },
  'Mud Catfish':    { depth: 0.82, girth: 0.72, snout: 1.15, fork: 0.35, barbels: true },
  'Rainbow Trout':  { depth: 0.92, girth: 0.5,  snout: 0.95, fork: 0.55, speckles: true },
  'Golden Carp':    { depth: 1.02, girth: 0.62, snout: 0.85, fork: 0.6, barbels: true },
  'Northern Pike':  { depth: 0.7,  girth: 0.42, snout: 1.55, fork: 0.7, speckles: true },
  'Crystal Bass':   { depth: 1.05, girth: 0.55, snout: 0.9, fork: 0.55 },
  'Ember Salmon':   { depth: 0.95, girth: 0.54, snout: 1.1, fork: 0.85, speckles: true },
  'Moonlight Eel':  { depth: 0.55, girth: 0.4,  snout: 1.2, fork: 0.15, eel: true },
  'Azure Sturgeon': { depth: 0.78, girth: 0.6,  snout: 1.5, fork: 0.9, scutes: true },
  'Golden Koi':     { depth: 1.0,  girth: 0.6,  snout: 0.88, fork: 0.75, barbels: true },
};
export function makeFishMesh(species, scale = 1) {
  buildTextures();
  const g = new THREE.Group();
  const shape = FISH_SHAPE[species.name] || { depth: 0.95, girth: 0.5, snout: 0.9, fork: 0.6 };
  const bodyCol = new THREE.Color(species.body);
  const finCol = new THREE.Color(species.fin);
  // hydrodynamic lathe profile: pointed snout, deep shoulder, tapering peduncle
  const L = 1.9;
  const prof = [];
  const radiusAt = (k) => { // k 0 tail .. 1 nose
    const base = Math.sin(Math.pow(k, 0.72) * Math.PI * 0.92 + 0.08);
    const shoulder = 1 + 0.16 * Math.exp(-Math.pow((k - 0.72) / 0.16, 2));
    const peduncle = 0.16 + 0.84 * Math.min(1, k / 0.22);
    return Math.max(0.012, 0.42 * base * shoulder * peduncle * (k > 0.93 ? (1 - k) / 0.07 * 0.55 + 0.45 : 1));
  };
  for (let i = 0; i <= 28; i++) {
    const k = i / 28;
    prof.push(new THREE.Vector2(radiusAt(k), (k - 0.5) * L));
  }
  const bodyGeo = new THREE.LatheGeometry(prof, 30);
  bodyGeo.rotateZ(-Math.PI / 2); // axis -> +x (nose)
  // sculpt: tall back, flat belly, narrow sides; vertex-colour countershading
  const pos = bodyGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const dorsalCol = bodyCol.clone().multiplyScalar(0.52);
  const flankCol = bodyCol.clone();
  const bellyCol = new THREE.Color(0xf8efdc).lerp(bodyCol, 0.18);
  const tmpC = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = x / L + 0.5;
    y *= shape.depth * (y > 0 ? 1.06 : 0.86);          // arched back, flatter belly
    z *= shape.girth / 0.42 * 0.52;                     // laterally compressed
    if (k > 0.82) x += (k - 0.82) * shape.snout * 0.55; // snout length
    pos.setXYZ(i, x, y, z);
    const h = THREE.MathUtils.clamp(y / (0.45 * shape.depth) * 0.5 + 0.5, 0, 1);
    if (h > 0.55) tmpC.copy(flankCol).lerp(dorsalCol, (h - 0.55) / 0.45);
    else tmpC.copy(bellyCol).lerp(flankCol, h / 0.55);
    // iridescent lateral band
    const band = Math.exp(-Math.pow((h - 0.52) / 0.07, 2));
    tmpC.lerp(new THREE.Color(0xbfe8ff), band * 0.28);
    colors[i * 3] = tmpC.r; colors[i * 3 + 1] = tmpC.g; colors[i * 3 + 2] = tmpC.b;
  }
  bodyGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  bodyGeo.computeVertexNormals();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true, map: scaleTexture(), bumpMap: scaleTexture(), bumpScale: 0.6,
    roughness: 0.32, metalness: 0.38, clearcoat: 1, clearcoatRoughness: 0.16,
    emissive: species.rarity === 'legendary' ? 0xcc7a00 : 0x000000,
    emissiveIntensity: species.rarity === 'legendary' ? 0.42 : 0,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true; g.add(body);
  const finMat = new THREE.MeshPhysicalMaterial({
    color: finCol, map: finTexture(), transparent: false, opacity: 1,
    roughness: 0.42, metalness: 0.15, side: THREE.DoubleSide,
    clearcoat: 0.7, clearcoatRoughness: 0.3,
    emissive: finCol, emissiveIntensity: 0.3,
  });
  const finShape = (len, wid, fork) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(-len * 0.55, wid * 0.72, -len, wid);
    s.quadraticCurveTo(-len * (1 - fork * 0.42), wid * 0.28, -len * (1 - fork * 0.5), 0);
    s.quadraticCurveTo(-len * (1 - fork * 0.42), -wid * 0.28, -len, -wid);
    s.quadraticCurveTo(-len * 0.55, -wid * 0.72, 0, 0);
    const geo = new THREE.ShapeGeometry(s, 10);
    const uv = geo.attributes.uv, p = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, -p.getX(i) / len, (p.getY(i) / wid + 1) / 2);
    return geo;
  };
  // forked tail on a pivot so it can sweep side to side
  const tailPivot = new THREE.Group();
  tailPivot.position.x = -L / 2 + 0.04;
  const tail = new THREE.Mesh(finShape(shape.eel ? 0.9 : 0.74, shape.eel ? 0.32 : 0.6 * shape.depth, shape.fork), finMat);
  tail.castShadow = true; tailPivot.add(tail); g.add(tailPivot);
  g.userData.tail = tailPivot;
  // dorsal + anal fins: swept membranes along the back/belly
  const sweepFin = (len, hgt) => {
    const s = new THREE.Shape();
    s.moveTo(len / 2, 0);
    s.quadraticCurveTo(len * 0.18, hgt, -len * 0.28, hgt * 0.82);
    s.quadraticCurveTo(-len * 0.5, hgt * 0.4, -len / 2, 0);
    s.closePath();
    const geo = new THREE.ShapeGeometry(s, 8);
    const uv = geo.attributes.uv, p = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) / len + 0.5), p.getY(i) / hgt);
    return new THREE.Mesh(geo, finMat);
  };
  const dorsal = sweepFin(0.95, 0.34 * shape.depth);
  dorsal.position.set(-0.08, 0.36 * shape.depth, 0); dorsal.rotation.z = -0.1; g.add(dorsal);
  const anal = sweepFin(0.55, 0.24 * shape.depth);
  anal.position.set(-0.42, -0.3 * shape.depth, 0); anal.rotation.z = Math.PI + 0.15; g.add(anal);
  const parts = { tail: tailPivot, dorsal, pect: [] };
  for (const side of [-1, 1]) {
    // pectoral + pelvic fins
    const pect = new THREE.Mesh(finShape(0.42, 0.2, 0.25), finMat);
    pect.position.set(0.42, -0.16, side * 0.17 * shape.girth * 2);
    pect.rotation.set(side * 0.85, side * 0.35, 0.55);
    g.add(pect); parts.pect.push(pect);
    const pelvic = new THREE.Mesh(finShape(0.34, 0.15, 0.3), finMat);
    pelvic.position.set(0.02, -0.34 * shape.depth, side * 0.08);
    pelvic.rotation.set(side * 0.5, 0, 0.95);
    g.add(pelvic);
    // eye: golden iris ring, black pupil, wet glint, eyelid rim
    const eyeG = new THREE.Group();
    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12),
      new THREE.MeshPhysicalMaterial({ color: 0x1a1208, roughness: 0.08, clearcoat: 1 }));
    eyeG.add(eyeball);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10),
      new THREE.MeshPhysicalMaterial({ color: 0xc9922e, roughness: 0.15, metalness: 0.55, clearcoat: 1, emissive: 0x5a3c08, emissiveIntensity: 0.5 }));
    iris.position.z = side * 0.038; iris.scale.z = 0.55; eyeG.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10),
      new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.05, clearcoat: 1 }));
    pupil.position.z = side * 0.062; pupil.scale.z = 0.5; eyeG.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(0.025, 0.032, side * 0.082); eyeG.add(glint);
    const lid = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.016, 8, 20),
      mat({ color: bodyCol.clone().multiplyScalar(0.7), roughness: 0.5 }));
    lid.position.z = side * 0.03; eyeG.add(lid);
    eyeG.position.set(0.66 + (shape.snout - 0.9) * 0.22, 0.13 * shape.depth, side * 0.155 * shape.girth * 2.1);
    g.add(eyeG);
    // gill plate: curved cover with a dark crescent edge
    const gill = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14, 0, Math.PI * 0.62, Math.PI * 0.18, Math.PI * 0.64),
      new THREE.MeshPhysicalMaterial({ color: bodyCol.clone().multiplyScalar(0.88), map: scaleTexture(), roughness: 0.34, metalness: 0.35, clearcoat: 0.9, side: THREE.DoubleSide }));
    gill.scale.set(0.9, shape.depth * 1.12, 0.52 * shape.girth / 0.42);
    gill.position.set(0.34, 0.01, 0);
    gill.rotation.y = side > 0 ? -0.5 : Math.PI + 0.5;
    g.add(gill);
    const gillEdge = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.014, 6, 22, 2.1),
      mat({ color: 0x2c3438, roughness: 0.6 }));
    gillEdge.scale.set(0.85, shape.depth * 1.1, 1);
    gillEdge.position.set(0.3, 0, side * 0.16 * shape.girth * 2.05);
    gillEdge.rotation.z = 2.25; g.add(gillEdge);
    // nostril pit
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6),
      mat({ color: 0x22282c, roughness: 0.8 }));
    nostril.position.set(0.82 + (shape.snout - 0.9) * 0.3, 0.09, side * 0.07);
    g.add(nostril);
  }
  // mouth: lips slightly open, lower jaw
  const noseX = L / 2 + (shape.snout - 0.9) * 0.42;
  const lips = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 18),
    new THREE.MeshPhysicalMaterial({ color: finCol.clone().lerp(new THREE.Color(0xd98a7a), 0.45), roughness: 0.38, clearcoat: 0.8 }));
  lips.scale.set(1, 0.82, 0.72);
  lips.position.set(noseX - 0.03, -0.07, 0); lips.rotation.y = Math.PI / 2; g.add(lips);
  const mouthDark = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16),
    mat({ color: 0x38181c, roughness: 0.9 }));
  mouthDark.scale.set(1, 0.8, 1);
  mouthDark.position.set(noseX - 0.045, -0.07, 0); mouthDark.rotation.y = Math.PI / 2; g.add(mouthDark);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10),
    new THREE.MeshPhysicalMaterial({ color: bellyCol, map: scaleTexture(), roughness: 0.4, clearcoat: 0.7 }));
  jaw.scale.set(1.5, 0.5, 0.62);
  jaw.position.set(noseX - 0.24, -0.17 * shape.depth, 0); g.add(jaw);
  parts.jaw = jaw;
  if (shape.barbels) { // whiskers for catfish / carp / koi
    const barbelMat = mat({ color: 0xe8dcc8, roughness: 0.6 });
    for (const side of [-1, 1]) for (const [bx, by, len] of [[0.02, -0.05, 0.34], [-0.06, -0.13, 0.26]]) {
      const pts = [new THREE.Vector3(noseX + bx - 0.08, by, side * 0.06),
        new THREE.Vector3(noseX + bx + len * 0.4, by - 0.1, side * 0.16),
        new THREE.Vector3(noseX + bx + len * 0.55, by - 0.3, side * 0.22)];
      const whisker = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.011, 5), barbelMat);
      g.add(whisker);
    }
  }
  if (shape.scutes) { // sturgeon bony plates along the back and flanks
    const scuteMat = mat({ color: 0xd8d2c2, roughness: 0.55 });
    for (let i = 0; i < 9; i++) {
      const k = 0.18 + i * 0.085, x = (k - 0.5) * L;
      const scute = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.13, 4), scuteMat);
      scute.position.set(x, radiusAt(k) * shape.depth * 1.02, 0);
      scute.rotation.y = Math.PI / 4; g.add(scute);
      for (const side of [-1, 1]) {
        const flank = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), scuteMat);
        flank.scale.set(1.3, 0.8, 0.4);
        flank.position.set(x, 0.02, side * radiusAt(k) * shape.girth * 1.24);
        g.add(flank);
      }
    }
  }
  // markings lying on the sculpted surface
  const markMat = new THREE.MeshPhysicalMaterial({ color: finCol.clone().multiplyScalar(0.75), roughness: 0.4, clearcoat: 0.8 });
  const nMarks = shape.speckles ? 46 : 16;
  for (let i = 0; i < nMarks; i++) {
    const k = rand(0.14, 0.86), x = (k - 0.5) * L + (k > 0.82 ? (k - 0.82) * shape.snout * 0.55 : 0);
    const r = radiusAt(k);
    const ang = rand(-0.5, 1.15); // upper flank
    const spot = new THREE.Mesh(new THREE.SphereGeometry(rand(0.028, 0.062), 8, 6), markMat);
    spot.scale.set(1.25, 1, 0.3);
    const side = Math.random() < 0.5 ? -1 : 1;
    spot.position.set(x, Math.sin(ang) * r * shape.depth * 0.94, side * Math.cos(ang) * r * shape.girth * 1.22);
    spot.rotation.x = side * ang * 0.7;
    g.add(spot);
  }
  // lateral line: a row of tiny pores along each flank
  const poreMat = mat({ color: 0x30383c, roughness: 0.7 });
  for (const side of [-1, 1]) for (let i = 0; i < 15; i++) {
    const k = 0.16 + i * 0.048, x = (k - 0.5) * L;
    const pore = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 5), poreMat);
    pore.position.set(x, 0.03, side * radiusAt(k) * shape.girth * 1.26);
    g.add(pore);
  }
  if (species.rarity === 'legendary') {
    // golden crown + halo glow, our 3D answer to the rivals' crowned koi
    const gold = mat({ color: 0xffc93c, metalness: 0.9, roughness: 0.22, emissive: 0x996600, emissiveIntensity: 0.5 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.14, 14, 1, true), gold);
    band.position.set(0.52, 0.42, 0); band.rotation.z = -0.25; g.add(band);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 6), gold);
      spike.position.set(0.52 + Math.cos(a) * 0.19, 0.56, Math.sin(a) * 0.19);
      g.add(spike);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8),
        mat({ color: 0xe83a5a, emissive: 0xaa1030, emissiveIntensity: 0.8, roughness: 0.2 }));
      gem.position.set(0.52 + Math.cos(a) * 0.22, 0.44, Math.sin(a) * 0.22); g.add(gem);
    }
    if (!TEX.halo) TEX.halo = canvasTex(128, (ctx, s2) => {
      const gr = ctx.createRadialGradient(s2 / 2, s2 / 2, 2, s2 / 2, s2 / 2, s2 / 2);
      gr.addColorStop(0, 'rgba(255,214,120,.9)'); gr.addColorStop(0.4, 'rgba(255,170,60,.35)');
      gr.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, s2, s2);
    });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEX.halo, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    halo.scale.setScalar(2.6); g.add(halo);
  }
  // swimming undulation: tail sweeps, pectorals row, jaw breathes
  g.userData.parts = parts;
  g.userData.swim = (t, amp = 1) => {
    tailPivot.rotation.y = Math.sin(t * 11) * 0.62 * amp;
    tail.rotation.y = Math.sin(t * 11 - 0.9) * 0.4 * amp;
    dorsal.rotation.y = Math.sin(t * 11 - 0.5) * 0.14 * amp;
    parts.pect.forEach((p, i) => {
      p.rotation.z = 0.55 + Math.sin(t * 7 + i * Math.PI) * 0.34 * amp;
    });
    jaw.position.y = -0.17 * shape.depth + Math.sin(t * 3.2) * 0.018;
  };
  g.scale.setScalar(scale);
  return g;
}

/* ---------- detailed rowboat (lofted hull) ---------- */
function makeBoat() {
  const boat = new THREE.Group();
  const hullMat = mat({ map: TEX.wood, color: 0xb98a5e, roughness: 0.75, side: THREE.DoubleSide });
  const trimMat = mat({ map: TEX.wood, color: 0x7a4a2a, roughness: 0.85 });
  const paintMat = mat({ color: 0x2e6f7e, roughness: 0.55 });
  // loft: sections along length (z), each a U profile
  const L = 4.4, sections = 13, ptsPer = 9;
  const positions = [], uvs = [], indices = [];
  const widthAt = (k) => { // k 0 stern .. 1 bow
    const bowTaper = k > 0.72 ? Math.pow(1 - (k - 0.72) / 0.28, 0.62) : 1;
    const sternTaper = k < 0.1 ? 0.82 + k * 1.8 : 1;
    return 0.92 * bowTaper * sternTaper;
  };
  const sheerAt = (k) => 0.52 + Math.pow(Math.abs(k - 0.45) * 1.9, 2.2) * 0.34; // gunwale rises at ends
  for (let i = 0; i < sections; i++) {
    const k = i / (sections - 1), z = (k - 0.5) * L, w = widthAt(k), top = sheerAt(k);
    for (let j = 0; j < ptsPer; j++) {
      const a = (j / (ptsPer - 1)) * Math.PI; // port gunwale -> keel -> starboard
      const x = Math.cos(a) * w;
      const y = top - Math.sin(a) * (top + 0.42) * (0.55 + 0.45 * Math.sin(a));
      positions.push(x, y, z); uvs.push(k * 4, j / (ptsPer - 1));
    }
  }
  for (let i = 0; i < sections - 1; i++)
    for (let j = 0; j < ptsPer - 1; j++) {
      const a = i * ptsPer + j, b = a + ptsPer;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const hullGeo = new THREE.BufferGeometry();
  hullGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  hullGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  hullGeo.setIndex(indices); hullGeo.computeVertexNormals();
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.castShadow = true; hull.receiveShadow = true; boat.add(hull);
  // painted stripe + gunwale rim (tube along sheer line)
  for (const side of [-1, 1]) {
    const rimPts = [];
    for (let i = 0; i < sections; i++) {
      const k = i / (sections - 1);
      rimPts.push(new THREE.Vector3(side * widthAt(k), sheerAt(k) + 0.03, (k - 0.5) * L));
    }
    const rim = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts), 32, 0.055, 7), trimMat);
    rim.castShadow = true; boat.add(rim);
    const stripePts = rimPts.map((p) => new THREE.Vector3(p.x * 1.01, p.y - 0.17, p.z));
    const stripe = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stripePts), 32, 0.045, 6), paintMat);
    boat.add(stripe);
  }
  // transom, floor boards, benches
  const transom = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.08), trimMat);
  transom.position.set(0, 0.28, -L / 2 + 0.02); transom.rotation.x = 0.12; boat.add(transom);
  for (let i = 0; i < 5; i++) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 3.5), trimMat);
    board.position.set(-0.52 + i * 0.26, -0.3, -0.1); boat.add(board);
  }
  for (const bz of [-1.35, 0.05, 1.25]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 0.42),
      mat({ map: TEX.wood, color: 0xd8b083, roughness: 0.85 }));
    bench.position.set(0, 0.34, bz); bench.castShadow = true; boat.add(bench);
    for (const sx of [-0.68, 0.68]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.6, 0.34), trimMat);
      leg.position.set(sx, 0.02, bz); boat.add(leg);
    }
  }
  // oars resting across the benches
  for (const side of [-1, 1]) {
    const oar = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.5, 8), trimMat);
    shaft.rotation.z = Math.PI / 2; oar.add(shaft);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.03, 0.2),
      mat({ map: TEX.wood, color: 0xc79a68, roughness: 0.85 }));
    blade.position.x = side * 1.55; oar.add(blade);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8),
      mat({ color: 0x3a2c1c, roughness: 1 }));
    grip.rotation.z = Math.PI / 2; grip.position.x = -side * 1.3; oar.add(grip);
    oar.position.set(side * 0.25, 0.5, 0.05);
    oar.rotation.y = side * 0.5; oar.rotation.z = side * 0.1;
    oar.traverse((o) => { o.castShadow = true; });
    boat.add(oar);
  }
  // stern lantern on a post, tackle crate, rope coil, bucket of fish
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.15, 8), trimMat);
  post.position.set(0.55, 0.95, -2.0); boat.add(post);
  const lampGlass = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12),
    mat({ color: 0xffd98a, emissive: 0xffa63d, emissiveIntensity: 1.4, roughness: 0.3 }));
  lampGlass.position.set(0.55, 1.62, -2.0); boat.add(lampGlass);
  const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 10),
    mat({ color: 0x33424e, roughness: 0.5, metalness: 0.5 }));
  lampCap.position.set(0.55, 1.83, -2.0); boat.add(lampCap);
  const boatLight = new THREE.PointLight(0xffb45e, 6, 11);
  boatLight.position.copy(lampGlass.position); boat.add(boatLight);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.62),
    mat({ map: TEX.wood, color: 0xc9a06a, roughness: 0.9 }));
  crate.position.set(-0.3, 0.02, 1.7); crate.rotation.y = 0.3; crate.castShadow = true; boat.add(crate);
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 20),
    mat({ color: 0xcbb489, roughness: 1 }));
  rope.rotation.x = Math.PI / 2; rope.position.set(0.42, -0.18, 1.55); boat.add(rope);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.23, 0.5, 14),
    mat({ color: 0xc23b2e, roughness: 0.5 }));
  bucket.position.set(-0.45, 0.0, -1.35); bucket.castShadow = true; boat.add(bucket);
  boat.userData.lampGlass = lampGlass; boat.userData.boatLight = boatLight;
  return boat;
}

/* ---------- the angler: proportional human, jointed limbs ---------- */
function limb(r1, r2, len, material) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry((r1 + r2) / 2, len, 6, 12), material);
  m.position.y = -len / 2; m.castShadow = true;
  return m;
}
function makeAngler() {
  const g = new THREE.Group();
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xe2aa7c, roughness: 0.52, clearcoat: 0.35, clearcoatRoughness: 0.6, sheen: 0.4, sheenColor: 0xffc9a0 });
  const jacketM = mat({ color: 0xd96f26, map: TEX.fabric, roughness: 0.85 });
  const vestM = mat({ color: 0x4c7a4c, map: TEX.fabric, roughness: 0.9 });
  const pantsM = mat({ color: 0x33526b, map: TEX.fabric, roughness: 0.92 });
  const bootM = mat({ color: 0x2e4034, roughness: 0.55 });
  const hairM = new THREE.MeshPhysicalMaterial({ color: 0x4a3421, roughness: 0.62, sheen: 0.8, sheenColor: 0xa8763e });

  // legs: hip -> thigh -> knee -> shin -> boot, slight stance
  const hips = new THREE.Group(); hips.position.y = 1.02; g.add(hips);
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), pantsM);
  pelvis.scale.set(1.05, 0.72, 0.82); pelvis.castShadow = true; hips.add(pelvis);
  const knees = [];
  for (const side of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(side * 0.16, -0.05, 0);
    hip.rotation.z = side * 0.07; hip.rotation.x = side > 0 ? -0.06 : 0.1;
    hip.add(limb(0.15, 0.12, 0.42, pantsM));
    const knee = new THREE.Group(); knee.position.y = -0.5; knee.rotation.x = side > 0 ? 0.1 : -0.05;
    knee.add(limb(0.11, 0.085, 0.4, pantsM));
    const boot = new THREE.Group(); boot.position.y = -0.5;
    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.13, 0.34, 12), bootM);
    bootShaft.position.y = -0.05; bootShaft.castShadow = true; boot.add(bootShaft);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), bootM);
    foot.scale.set(0.85, 0.55, 1.9); foot.position.set(0, -0.24, -0.12); foot.castShadow = true; boot.add(foot);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.42),
      mat({ color: 0x1d2a22, roughness: 0.9 }));
    sole.position.set(0, -0.3, -0.12); boot.add(sole);
    knee.add(boot); hip.add(knee); hips.add(hip); knees.push(knee);
  }
  // torso: tapered, curved — lathe profile, scaled elliptical
  const spine = new THREE.Group(); spine.position.y = 1.06; g.add(spine);
  const profile = [];
  [[0.01, 0], [0.27, 0.02], [0.3, 0.16], [0.27, 0.34], [0.3, 0.52], [0.33, 0.66], [0.28, 0.78], [0.13, 0.86], [0.01, 0.88]]
    .forEach(([x, y]) => profile.push(new THREE.Vector2(x, y)));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(profile, 22), jacketM);
  torso.scale.set(1.12, 1, 0.8); torso.castShadow = true; spine.add(torso);
  // fishing vest panels + pockets + zipper
  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), vestM);
    panel.scale.set(0.62, 1.05, 0.42);
    panel.position.set(side * 0.17, 0.44, -0.17); panel.castShadow = true; spine.add(panel);
    for (let i = 0; i < 2; i++) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.15, 0.05), vestM);
      pocket.position.set(side * 0.17, 0.3 + i * 0.27, -0.3);
      pocket.rotation.x = -0.12; spine.add(pocket);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.055),
        mat({ color: 0x3d633d, roughness: 0.9 }));
      flap.position.set(side * 0.17, 0.39 + i * 0.27, -0.305); spine.add(flap);
    }
  }
  const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.72, 0.02),
    mat({ color: 0x8a4a1a, roughness: 0.6 }));
  zipper.position.set(0, 0.44, -0.27); spine.add(zipper);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 22),
    mat({ color: 0x5d4230, roughness: 0.9 }));
  belt.rotation.x = Math.PI / 2; belt.scale.set(1.1, 0.82, 1); belt.position.y = 0.06; spine.add(belt);
  const backpack = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14),
    mat({ color: 0x7a4a2a, map: TEX.fabric, roughness: 0.92 }));
  backpack.scale.set(0.95, 1.25, 0.62); backpack.position.set(0, 0.46, 0.3);
  backpack.castShadow = true; spine.add(backpack);
  const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.09),
    mat({ color: 0x5d3a20, map: TEX.fabric, roughness: 0.92 }));
  packPocket.position.set(0, 0.32, 0.47); spine.add(packPocket);
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.52, 12),
    mat({ color: 0x4c7a4c, map: TEX.fabric, roughness: 0.95 }));
  bedroll.rotation.z = Math.PI / 2; bedroll.position.set(0, 0.82, 0.3); spine.add(bedroll);
  for (const side of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 16, Math.PI),
      mat({ color: 0x5d3a20, roughness: 0.95 }));
    strap.position.set(side * 0.2, 0.62, 0.12); strap.rotation.set(0, side * 0.5, side * 2.6);
    spine.add(strap);
  }
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.075, 10, 20),
    mat({ color: 0xb03a30, map: TEX.fabric, roughness: 0.95 }));
  scarf.rotation.x = Math.PI / 2 - 0.18; scarf.position.y = 0.88; scarf.castShadow = true; spine.add(scarf);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.045),
    mat({ color: 0xb03a30, map: TEX.fabric, roughness: 0.95 }));
  scarfTail.position.set(0.14, 0.62, -0.26); scarfTail.rotation.z = 0.12; spine.add(scarfTail);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 8, 18), jacketM);
  collar.rotation.x = Math.PI / 2 - 0.25; collar.position.y = 0.84; spine.add(collar);

  // head with face, hair, beard, hat
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 12), skin);
  neck.position.y = 0.92; spine.add(neck);
  const headG = new THREE.Group(); headG.position.y = 1.14; spine.add(headG);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 24, 18), skin);
  head.scale.set(0.92, 1.08, 0.98); head.castShadow = true; headG.add(head);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), skin);
  jaw.scale.set(0.9, 0.8, 0.9); jaw.position.set(0, -0.13, -0.03); headG.add(jaw);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), skin);
  nose.scale.set(0.8, 1.25, 1); nose.position.set(0, -0.02, -0.23); headG.add(nose);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), skin);
    ear.scale.set(0.45, 1, 0.7); ear.position.set(side * 0.21, 0, 0); headG.add(ear);
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8),
      mat({ color: 0xffffff, roughness: 0.25 }));
    eyeW.position.set(side * 0.085, 0.045, -0.205); headG.add(eyeW);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8),
      mat({ color: 0x2c1d12, roughness: 0.2 }));
    iris.position.set(side * 0.085, 0.045, -0.232); headG.add(iris);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.02, 0.02), hairM);
    brow.position.set(side * 0.088, 0.115, -0.21); brow.rotation.z = -side * 0.15; headG.add(brow);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8),
      mat({ color: 0xd98f63, roughness: 0.8 }));
    cheek.scale.set(1, 0.7, 0.5); cheek.position.set(side * 0.13, -0.07, -0.17); headG.add(cheek);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14, Math.PI * 0.8),
    mat({ color: 0x9c5a44, roughness: 0.7 }));
  mouth.position.set(0, -0.145, -0.2); mouth.rotation.set(0.25, 0, Math.PI * 1.1); headG.add(mouth);
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 12), hairM);
  beard.scale.set(0.95, 0.85, 0.75); beard.position.set(0, -0.17, -0.06); headG.add(beard);
  const moustache = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), hairM);
  moustache.scale.set(1.5, 0.45, 0.6); moustache.position.set(0, -0.115, -0.2); headG.add(moustache);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), hairM);
  hairBack.scale.set(0.98, 1.02, 1); hairBack.position.set(0, 0.05, 0.045); headG.add(hairBack);
  head.position.z = -0.015; // face proud of the hair shell
  const hatM = mat({ color: 0xc9a855, map: TEX.fabric, roughness: 1 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.035, 26), hatM);
  brim.position.y = 0.17; brim.rotation.x = 0.06; brim.castShadow = true; headG.add(brim);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.245, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hatM);
  crown.position.y = 0.16; crown.castShadow = true; headG.add(crown);
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.258, 0.07, 22),
    mat({ color: 0x6e4c2a, roughness: 0.9 }));
  hatBand.position.y = 0.2; headG.add(hatBand);
  // little lures pinned to the hat band
  for (let i = 0; i < 3; i++) {
    const lure = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 8),
      mat({ color: [0xe83a30, 0xffc93c, 0x3a9bc2][i], roughness: 0.35, metalness: 0.4 }));
    const a = -0.7 + i * 0.55;
    lure.position.set(Math.sin(a) * 0.26, 0.18, -Math.cos(a) * 0.26);
    lure.rotation.z = 0.5; headG.add(lure);
  }

  // arms: shoulder -> upper arm -> elbow -> forearm -> hand
  const arms = {};
  for (const [name, side] of [['L', -1], ['R', 1]]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.36, 0.74, 0);
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), jacketM);
    deltoid.castShadow = true; shoulder.add(deltoid);
    shoulder.add(limb(0.105, 0.09, 0.3, jacketM));
    const elbow = new THREE.Group(); elbow.position.y = -0.38;
    const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), jacketM);
    elbow.add(elbowBall);
    elbow.add(limb(0.085, 0.07, 0.28, jacketM));
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.09, 12),
      mat({ color: 0xb85a1e, roughness: 0.9 }));
    cuff.position.y = -0.34; elbow.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), skin);
    hand.scale.set(0.85, 1.15, 0.95); hand.position.y = -0.44; hand.castShadow = true; elbow.add(hand);
    for (let f = 0; f < 4; f++) { // curled fingers around the grip
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.05, 4, 8), skin);
      finger.position.set(-0.045 + f * 0.03, -0.47, -0.055);
      finger.rotation.x = 1.15; elbow.add(finger);
    }
    shoulder.add(elbow); spine.add(shoulder);
    arms[name] = { shoulder, elbow, hand };
  }
  g.userData = { spine, headG, arms, knees, hips };
  return g;
}

/* ---------- family in the long boat (reference style) ---------- */
function makePerson(o) {
  const g = new THREE.Group();
  const skin = new THREE.MeshPhysicalMaterial({ color: o.skin, roughness: 0.5, clearcoat: 0.3, sheen: 0.4, sheenColor: 0xffc9a0 });
  const shirtM = mat({ color: o.shirt, map: TEX.fabric, roughness: 0.85 });
  const shortsM = mat({ color: o.shorts, map: TEX.fabric, roughness: 0.9 });
  const hairM = new THREE.MeshPhysicalMaterial({ color: o.hair, roughness: 0.6, sheen: 0.8, sheenColor: 0xb98a5e });
  const seatY = o.seated ? 0.52 : 0;
  // torso: soft tapered capsule, bright clothes
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.42, 8, 16), shirtM);
  torso.scale.set(1.08, 1, 0.78); torso.position.y = seatY + 0.62; torso.castShadow = true; g.add(torso);
  const hips = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), shortsM);
  hips.scale.set(1.05, 0.72, 0.85); hips.position.y = seatY + 0.3; g.add(hips);
  // legs
  for (const side of [-1, 1]) {
    if (o.seated) {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.3, 6, 10), skin);
      thigh.position.set(side * 0.14, seatY + 0.22, -0.3); thigh.rotation.x = Math.PI / 2 - 0.18;
      thigh.castShadow = true; g.add(thigh);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.3, 6, 10), skin);
      shin.position.set(side * 0.14, seatY - 0.08, -0.52); g.add(shin);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8),
        mat({ color: 0xe86a4a, roughness: 0.7 }));
      foot.scale.set(0.8, 0.45, 1.7); foot.position.set(side * 0.14, seatY - 0.34, -0.58); g.add(foot);
    } else {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.42, 6, 10), skin);
      leg.position.set(side * 0.14, 0.32, 0); leg.castShadow = true; g.add(leg);
      const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.15, 0.3, 10), shortsM);
      shortLeg.position.set(side * 0.14, 0.52, 0); g.add(shortLeg);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8),
        mat({ color: 0xe86a4a, roughness: 0.7 }));
      foot.scale.set(0.8, 0.45, 1.7); foot.position.set(side * 0.14, 0.04, -0.06); g.add(foot);
    }
  }
  // head: big, friendly, animation-style face
  const headG = new THREE.Group(); headG.position.y = seatY + 1.22; g.add(headG);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), skin);
  head.scale.set(0.94, 1.06, 0.98); head.castShadow = true; headG.add(head);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.285, 20, 14), hairM);
  hairBack.scale.set(1, o.female ? 1.45 : 1.05, 1);
  hairBack.position.set(0, o.female ? -0.16 : 0.06, 0.07); headG.add(hairBack);
  head.position.z = -0.02;
  if (o.female) for (const side of [-1, 1]) {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 6, 10), hairM);
    lock.position.set(side * 0.24, -0.34, -0.05); headG.add(lock);
  }
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), skin);
    ear.scale.set(0.45, 1, 0.7); ear.position.set(side * 0.25, -0.02, 0); headG.add(ear);
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10),
      mat({ color: 0xffffff, roughness: 0.2 }));
    eyeW.scale.set(0.85, 1.25, 0.6); eyeW.position.set(side * 0.1, 0.03, -0.24); headG.add(eyeW);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8),
      mat({ color: 0x3a2412, roughness: 0.15 }));
    iris.position.set(side * 0.1, 0.035, -0.272); headG.add(iris);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(side * 0.1 + 0.012, 0.055, -0.29); headG.add(glint);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.02), hairM);
    brow.position.set(side * 0.102, 0.13, -0.245); brow.rotation.z = side * 0.18; headG.add(brow);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8),
      mat({ color: 0xf2a18a, roughness: 0.85 }));
    cheek.scale.set(1, 0.68, 0.45); cheek.position.set(side * 0.155, -0.09, -0.2); headG.add(cheek);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), skin);
  nose.scale.set(0.8, 1.2, 1); nose.position.set(0, -0.04, -0.27); headG.add(nose);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 6, 16, Math.PI * 0.85),
    mat({ color: 0xa85a44, roughness: 0.7 }));
  smile.position.set(0, -0.13, -0.245); smile.rotation.set(0.2, 0, Math.PI * 1.08); headG.add(smile);
  // straw hat like the reference
  const hatM = mat({ color: 0xe3c078, map: TEX.fabric, roughness: 1 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.035, 26), hatM);
  brim.position.y = 0.2; brim.rotation.x = 0.05; brim.castShadow = true; headG.add(brim);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hatM);
  crown.position.y = 0.19; crown.castShadow = true; headG.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.285, 0.075, 22),
    mat({ color: o.band || 0x8a5a34, roughness: 0.9 }));
  band.position.y = 0.23; headG.add(band);
  // arms forward holding a fishing rod
  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.3, seatY + 0.88, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.26, 6, 10), shirtM);
    upper.position.y = -0.17; upper.castShadow = true; shoulder.add(upper);
    const elbow = new THREE.Group(); elbow.position.y = -0.36;
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 6, 10), skin);
    fore.position.y = -0.15; elbow.add(fore);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), skin);
    hand.scale.set(0.85, 1.1, 0.95); hand.position.y = -0.34; elbow.add(hand);
    shoulder.add(elbow); g.add(shoulder);
    shoulder.rotation.x = 0.95 + (side > 0 ? 0.22 : 0);
    shoulder.rotation.z = side * -0.28;
    elbow.rotation.x = 0.55 + (side > 0 ? -0.3 : 0.15);
    arms.push({ shoulder, elbow });
  }
  const rodG = new THREE.Group();
  rodG.position.set(0.1, seatY + 0.62, -0.52);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.034, 3.1, 8),
    mat({ color: 0x2c3e50, roughness: 0.35, metalness: 0.4 }));
  rod.position.y = 1.55; rod.castShadow = true; rodG.add(rod);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.5, 10),
    mat({ color: 0x8a6238, map: TEX.wood, roughness: 0.95 }));
  grip.position.y = 0.2; rodG.add(grip);
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 14),
    mat({ color: 0xb8c4cc, metalness: 0.85, roughness: 0.28 }));
  reel.rotation.x = Math.PI / 2; reel.position.set(0, 0.5, 0.12); rodG.add(reel);
  rodG.rotation.x = -0.78; rodG.rotation.z = o.rodTilt || 0.12;
  g.add(rodG);
  g.scale.setScalar(o.scale || 1);
  g.userData = { headG, arms, rodG, phase: Math.random() * 6.28 };
  return g;
}
function makeFamilyBoat() {
  const g = new THREE.Group();
  const boat = makeBoat();
  boat.scale.set(1.12, 1, 1.62); // long canoe like the reference
  g.add(boat);
  const people = [
    // mother standing, red top; daughter seated yellow; father seated blue; son seated
    { z: -2.35, x: 0.05, seated: false, female: true, skin: 0xf0b98e, hair: 0x5a3620, shirt: 0xe83a30, shorts: 0xf2d8a8, band: 0x8a5a34, scale: 0.98, rodTilt: 0.2 },
    { z: -0.95, x: -0.08, seated: true, female: true, skin: 0xf4c49a, hair: 0x4a2c18, shirt: 0xffd23e, shorts: 0xff9a3e, band: 0x6e4c2a, scale: 0.72, rodTilt: -0.08 },
    { z: 0.75, x: 0.02, seated: true, female: false, skin: 0xeab086, hair: 0x4a2e1a, shirt: 0x2e9be6, shorts: 0xd8c49a, band: 0x2e6f7e, scale: 1.0, rodTilt: 0.16 },
    { z: 2.25, x: -0.05, seated: true, female: false, skin: 0xf4c49a, hair: 0x3a2412, shirt: 0x7fd4f2, shorts: 0xff7a3e, band: 0xc23b2e, scale: 0.76, rodTilt: -0.14 },
  ];
  const members = [];
  for (const o of people) {
    const person = makePerson(o);
    person.position.set(o.x, o.seated ? 0.34 : -0.18, o.z);
    person.rotation.y = Math.PI / 2; // face the camera side of the boat
    g.add(person); members.push(person);
  }
  // green + blue buckets between them, like the reference
  for (const [bx, bz, col] of [[-0.42, -0.05, 0x27ae60], [-0.45, 1.65, 0x2478c2]]) {
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.21, 0.44, 14),
      mat({ color: col, roughness: 0.5 }));
    bucket.position.set(bx, 0.28, bz); bucket.castShadow = true; g.add(bucket);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 6, 18, Math.PI),
      mat({ color: 0x5a6a74, metalness: 0.7, roughness: 0.4 }));
    handle.position.set(bx, 0.5, bz); g.add(handle);
  }
  g.userData.members = members;
  return g;
}
function makeLotus(scale = 1, color = 0xff8fb3) {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.CircleGeometry(0.85, 18, 0.45, 5.4),
    mat({ color: 0x2e9e4f, roughness: 0.75, side: THREE.DoubleSide }));
  pad.rotation.x = -Math.PI / 2; pad.position.y = 0.04; g.add(pad);
  const pad2 = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16, 0.4, 5.5),
    mat({ color: 0x43b95c, roughness: 0.75, side: THREE.DoubleSide }));
  pad2.rotation.x = -Math.PI / 2; pad2.position.set(0.75, 0.05, 0.35); g.add(pad2);
  const petalM = mat({ color, roughness: 0.55, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.18 });
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), petalM);
    petal.scale.set(0.62, 1.15, 0.3);
    petal.position.set(Math.cos(a) * 0.16, 0.24, Math.sin(a) * 0.16);
    petal.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55);
    g.add(petal);
  }
  const centre = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8),
    mat({ color: 0xffd23e, roughness: 0.6, emissive: 0xcc8a1a, emissiveIntensity: 0.35 }));
  centre.scale.y = 0.8; centre.position.y = 0.26; g.add(centre);
  g.scale.setScalar(scale);
  return g;
}

/* ---------- world ---------- */
export function buildWorld(renderer) {
  buildTextures();
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcfeef5, 58, 185);

  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 420);
  camera.position.set(10, 5.5, 16);

  const sun = new THREE.DirectionalLight(0xfff2d8, 3.2);
  sun.position.set(-38, 52, -30); sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = -48; sun.shadow.camera.right = 48;
  sun.shadow.camera.top = 48; sun.shadow.camera.bottom = -48;
  sun.shadow.camera.far = 180; sun.shadow.bias = -0.0004;
  scene.add(sun);
  const hemi = new THREE.HemisphereLight(0xbfe8ff, 0x3e7a4a, 1.05);
  scene.add(hemi);
  const fill = new THREE.DirectionalLight(0xeaf7ff, 1.25);
  fill.position.set(20, 12, 34); scene.add(fill);

  // sunset sky dome: gradient + sun glow around the sun direction
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 28, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      top: { value: new THREE.Color(0x1e9be0) }, mid: { value: new THREE.Color(0x7fd4f5) },
      low: { value: new THREE.Color(0xd8f4f8) }, sunDir: { value: new THREE.Vector3(-0.45, 0.72, -0.4).normalize() },
      glow: { value: 0.45 },
    },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 low;
      uniform vec3 sunDir; uniform float glow;
      void main(){ vec3 d = normalize(vP); float h = d.y;
        vec3 c = h > 0.16 ? mix(mid, top, smoothstep(0.16, 0.72, h)) : mix(low, mid, smoothstep(-0.06, 0.16, h));
        float s = max(dot(d, sunDir), 0.0);
        c += vec3(1.0, 0.55, 0.22) * pow(s, 9.0) * 0.55 * glow;
        c += vec3(1.0, 0.72, 0.38) * pow(s, 90.0) * 1.1 * glow;
        c += vec3(1.0, 0.85, 0.6) * smoothstep(0.9993, 0.99975, s) * 2.2 * glow;
        float haze = exp(-abs(h - 0.015) * 22.0);
        c = mix(c, low * 1.06, haze * 0.45);
        float cirrus = sin(d.x * 14.0 + d.y * 46.0) * sin(d.z * 9.0 - d.y * 30.0);
        c += vec3(1.0, 0.62, 0.42) * smoothstep(0.72, 1.0, cirrus) * smoothstep(0.5, 0.12, h) * step(0.03, h) * 0.1 * glow;
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  scene.add(sky);

  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(7.5, 40),
    new THREE.MeshBasicMaterial({ color: 0xffdf9e, fog: false, transparent: true, opacity: 0.95 }));
  sunDisc.position.set(-118, 26, -86); sunDisc.lookAt(0, 4, 0); scene.add(sunDisc);
  const glowTex = canvasTex(128, (ctx, s) => {
    const gr = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(255,205,130,.95)'); gr.addColorStop(0.35, 'rgba(255,150,70,.45)');
    gr.addColorStop(1, 'rgba(255,120,50,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, s, s);
  });
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
  }));
  sunGlow.scale.setScalar(95); sunGlow.position.copy(sunDisc.position); scene.add(sunGlow);

  // water: denser waves, warm specular path
  const waterGeo = new THREE.PlaneGeometry(260, 260, 44, 44);
  const waterNormal = canvasTex(256, (ctx, s2) => {
    ctx.fillStyle = 'rgb(128,128,255)'; ctx.fillRect(0, 0, s2, s2);
    for (let i = 0; i < 260; i++) { // overlapping ripple blobs -> normal-ish relief
      const x = rand(0, s2), y = rand(0, s2), r = rand(8, 30);
      const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
      const dx = 128 + rand(-70, 70) | 0, dy = 128 + rand(-70, 70) | 0;
      gr.addColorStop(0, `rgba(${dx},${dy},255,.55)`);
      gr.addColorStop(1, 'rgba(128,128,255,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.45, rand(0, 3), 0, 7); ctx.fill();
    }
  }, 22);
  const waterMat = new THREE.MeshPhongMaterial({
    color: 0x0e8fc2, specular: 0xeafcff, shininess: 300,
    normalMap: waterNormal, normalScale: new THREE.Vector2(0.55, 0.55),
    transparent: true, opacity: 0.9,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2; water.receiveShadow = true; water.renderOrder = 2; scene.add(water);
  const waterBase = waterGeo.attributes.position.array.slice();
  // sun glitter path: additive streak toward the sunset
  const glitterTex = canvasTex(256, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      const y = rand(0, s), spread = 6 + (y / s) * 60;
      ctx.fillStyle = `rgba(255,${190 + Math.random() * 50 | 0},110,${rand(0.15, 0.8)})`;
      ctx.fillRect(s / 2 + rand(-spread, spread), y, rand(3, 16), 1.6);
    }
  });
  const glitter = new THREE.Mesh(new THREE.PlaneGeometry(17, 130),
    new THREE.MeshBasicMaterial({ map: glitterTex, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  glitter.rotation.x = -Math.PI / 2; glitter.rotation.z = 0.62;
  glitter.position.set(-26, 0.07, -34); scene.add(glitter);

  const bed = new THREE.Mesh(new THREE.CircleGeometry(130, 40),
    mat({ color: 0x274f46, map: TEX.sand, roughness: 1 }));
  bed.rotation.x = -Math.PI / 2; bed.position.y = -2.6; scene.add(bed);

  // shore island + sand rim with textures
  const shore = new THREE.Mesh(new THREE.CylinderGeometry(15, 19.5, 2.8, 40),
    mat({ map: TEX.grass, roughness: 1, flatShading: true }));
  shore.position.set(0, -1.25, 14); shore.receiveShadow = true; scene.add(shore);
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(15.7, 17.8, 0.75, 40),
    mat({ map: TEX.sand, roughness: 1, flatShading: true }));
  sand.position.set(0, -0.6, 14); sand.receiveShadow = true; scene.add(sand);

  const shoreFoam = new THREE.Mesh(new THREE.RingGeometry(15.9, 17.6, 56),
    new THREE.MeshBasicMaterial({ color: 0xffe8cc, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }));
  shoreFoam.rotation.x = -Math.PI / 2; shoreFoam.position.set(0, 0.06, 14);
  shoreFoam.scale.set(1, 0.92, 1); scene.add(shoreFoam);
  const island = new THREE.Group();
  const isleBase = new THREE.Mesh(new THREE.CylinderGeometry(8, 11.5, 3.6, 26),
    mat({ map: TEX.grass, roughness: 1, flatShading: true }));
  isleBase.position.y = -1.2; isleBase.receiveShadow = true; island.add(isleBase);
  const isleSand = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 10.6, 0.8, 26),
    mat({ map: TEX.sand, roughness: 1, flatShading: true }));
  isleSand.position.y = -0.75; island.add(isleSand);
  island.position.set(-26, 0, -30); scene.add(island);
  for (const [ix, iz, ir] of [[34, -38, 7.5], [-44, -6, 8.5], [46, 6, 8.5]]) {
    const isle = new THREE.Mesh(new THREE.CylinderGeometry(ir, ir + 3.4, 3, 22),
      mat({ map: TEX.grass, roughness: 1, flatShading: true }));
    isle.position.set(ix, -1.1, iz); isle.receiveShadow = true; scene.add(isle);
  }

  const trees = [];
  const plantTrees = (cx, cz, radius, count, y = 0.1) => {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2), r = rand(radius * 0.35, radius);
      const roll = Math.random();
      const t = roll < 0.42 ? makeBroadleaf(rand(1.0, 1.7)) : roll < 0.72 ? makePalmTree(rand(0.95, 1.55)) : makeTree(rand(0.9, 1.6));
      t.position.set(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
      t.rotation.y = rand(0, 3); scene.add(t); trees.push(t);
    }
  };
  plantTrees(0, 20, 12, 26, 0.15);
  plantTrees(-26, -30, 6.5, 22, 0.55);
  plantTrees(34, -38, 7, 17, 0.2);
  plantTrees(-44, -6, 8, 19, 0.2);
  plantTrees(46, 6, 8, 17, 0.2);
  // underbrush: leafy bushes hugging the shore and island edges
  const bushMat = mat({ map: TEX.needles, roughness: 1, flatShading: true });
  for (const [cx, cz, rad, count, by] of [[0, 15, 13.5, 42, 0.25], [-26, -30, 7.6, 24, 0.6], [34, -38, 7.6, 18, 0.3]]) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2), r = rand(rad * 0.55, rad);
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(0.4, 0.95), 1),
        bushMat.clone());
      bush.material.color = new THREE.Color(pick([0x3f7a36, 0x4c8a3e, 0x35793c, 0x5da34a]));
      bush.position.set(cx + Math.cos(a) * r, by, cz + Math.sin(a) * r * 0.85);
      bush.scale.y = 0.72; bush.castShadow = true;
      scene.add(bush); trees.push(bush);
      bush.userData.swayPhase = Math.random() * Math.PI * 2;
    }
  }

  // grass tufts (crossed blades look via cones, denser) + wildflowers
  const grass = new THREE.InstancedMesh(new THREE.ConeGeometry(0.15, 0.75, 5),
    mat({ color: 0xffffff, roughness: 1, side: THREE.DoubleSide }), 640);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 640; i++) {
    const a = rand(0, Math.PI * 2), r = rand(5.5, 14.6);
    dummy.position.set(Math.cos(a) * r, 0.35, 14 + Math.sin(a) * r * 0.8);
    dummy.rotation.set(rand(-0.16, 0.16), rand(0, 3), rand(-0.16, 0.16));
    dummy.scale.setScalar(rand(0.7, 1.7)); dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
    grass.setColorAt(i, new THREE.Color(pick([0x67b557, 0x4c9a44, 0x82c46a, 0x3f8a3a, 0x9cc46a])));
  }
  scene.add(grass);
  const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6),
    mat({ roughness: 0.7 }), 130);
  const flowerColors = [0xffd76a, 0xff8fb3, 0xffffff, 0xc792ff, 0xff9a5c];
  for (let i = 0; i < 130; i++) {
    const a = rand(0, Math.PI * 2), r = rand(6, 14);
    dummy.position.set(Math.cos(a) * r, rand(0.25, 0.55), 14 + Math.sin(a) * r * 0.8);
    dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(rand(0.7, 1.4)); dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
    flowers.setColorAt(i, new THREE.Color(pick(flowerColors)));
  }
  scene.add(flowers);

  const reedMat = mat({ color: 0x7aa84f, roughness: 1 });
  const reedTipMat = mat({ color: 0x6e4c2a, roughness: 1 });
  const reeds = new THREE.Group();
  for (let i = 0; i < 64; i++) {
    const a = rand(-2.6, -0.5), r = rand(13.5, 15.8);
    const h = rand(0.9, 1.55);
    const reed = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.04, h, 5), reedMat);
    stalk.position.y = h / 2; reed.add(stalk);
    if (Math.random() < 0.55) {
      const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 4, 8), reedTipMat);
      tip.position.y = h + 0.08; reed.add(tip);
    }
    reed.position.set(Math.cos(a) * r, -0.1, 14 + Math.sin(a) * r);
    reed.userData.phase = rand(0, 6); reeds.add(reed);
  }
  scene.add(reeds);

  for (let i = 0; i < 30; i++) {
    const rock = makeRock(rand(0.5, 2.0));
    const a = rand(0, Math.PI * 2), r = rand(16, 54);
    rock.position.set(Math.cos(a) * r, rand(-0.55, 0.1), -6 + Math.sin(a) * r * 0.75);
    scene.add(rock);
  }
  // lily pads with a few blooms
  const lilyMat = mat({ color: 0x2e9e4f, roughness: 0.75, side: THREE.DoubleSide });
  for (let i = 0; i < 40; i++) {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(rand(0.45, 0.95), 14, 0.4, 5.5), lilyMat);
    pad.rotation.x = -Math.PI / 2; pad.rotation.z = rand(0, 6);
    const a = rand(-2.4, -0.7), r = rand(15, 24);
    pad.position.set(Math.cos(a) * r * 0.8, 0.05, 8 + Math.sin(a) * r);
    scene.add(pad);
    if (Math.random() < 0.3) {
      const bloom = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 8),
        mat({ color: 0xffb7d5, roughness: 0.6 }));
      bloom.position.copy(pad.position); bloom.position.y = 0.16; scene.add(bloom);
    }
  }

  // lotus clusters framing the foreground, like the reference
  const lotusSpots = [[-6.5, 1.5, 1.5, 0xff8fb3], [-8.5, -2.5, 1.15, 0xffa63d], [9.5, 0.5, 1.35, 0xff8fb3],
    [11, -4.5, 1.0, 0xff6a5c], [-4.5, -6.5, 0.95, 0xffb7d5], [7.5, -13, 1.1, 0xff8fb3],
    [-10, -9, 1.2, 0xffa63d], [13, -9, 1.25, 0xffb7d5]];
  for (const [lx, lz, ls, lc] of lotusSpots) {
    const lotus = makeLotus(ls, lc);
    lotus.position.set(lx, 0.03, lz); lotus.rotation.y = rand(0, 6);
    scene.add(lotus);
  }
  // giant foreground leaves at the frame edges
  const bigLeafM = mat({ color: 0x2e9e4f, map: TEX.needles, roughness: 0.9, side: THREE.DoubleSide });
  for (const [lx, ly, lz, lr, ls] of [[-11.5, 3.4, 2.5, 0.7, 1.5], [12.5, 3.8, 1.5, -0.8, 1.6], [-12.5, 5.4, -0.5, 1.1, 1.3], [13.5, 5.8, -2, -1.2, 1.4]]) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), bigLeafM);
    leaf.scale.set(1.9 * ls, 0.1, 0.62 * ls);
    leaf.position.set(lx, ly, lz); leaf.rotation.set(0.35, lr, lr * 0.5);
    leaf.castShadow = true; scene.add(leaf);
  }
  scene.add(makeMountain(-70, -118, 36, 46, 0.92));
  scene.add(makeMountain(2, -136, 48, 46, 0.9));
  scene.add(makeMountain(80, -110, 36, 38, 0.92));
  scene.add(makeMountain(-98, -42, 38, 32, 0.92));
  scene.add(makeMountain(100, -32, 40, 34, 0.92));
  scene.add(makeMountain(-34, -140, 45, 42, 0.9));

  // wooden dock with plank texture, rails, props
  const dock = new THREE.Group();
  const woodMat = mat({ map: TEX.wood, color: 0xcfa878, roughness: 0.9 });
  const woodDark = mat({ map: TEX.wood, color: 0x9a7448, roughness: 0.95 });
  for (let i = 0; i < 10; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 0.9), i % 2 ? woodMat : woodDark);
    plank.position.set(rand(-0.02, 0.02), 0.62, 4.6 - i * 0.96);
    plank.rotation.y = rand(-0.012, 0.012);
    plank.castShadow = true; plank.receiveShadow = true; dock.add(plank);
  }
  for (const sx of [-1.28, 1.28]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 9.4), woodDark);
    beam.position.set(sx, 0.46, 0.3); dock.add(beam);
  }
  for (const [px, pz] of [[-1.2, 4.4], [1.2, 4.4], [-1.2, 0.6], [1.2, 0.6], [-1.2, -3.6], [1.2, -3.6]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.4, 9),
      mat({ map: TEX.bark, roughness: 1 }));
    post.position.set(px, -0.25, pz); post.castShadow = true; dock.add(post);
    const wetBand = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.175, 0.85, 9),
      mat({ color: 0x2e2a22, roughness: 0.35 }));
    wetBand.position.set(px, -0.55, pz); dock.add(wetBand);
    const foam = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.55, 22),
      new THREE.MeshBasicMaterial({ color: 0xfff0d8, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }));
    foam.rotation.x = -Math.PI / 2; foam.position.set(px, 0.05, pz); dock.add(foam);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), woodDark);
    cap.position.set(px, 0.98, pz); dock.add(cap);
  }
  // rope rail along one side
  const railPts = [];
  for (let i = 0; i <= 8; i++) {
    const z = 4.4 - i * 1.0;
    railPts.push(new THREE.Vector3(-1.2, 0.95 - (i % 2) * 0.13, z));
  }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 40, 0.032, 6),
    mat({ color: 0xcbb489, roughness: 1 }));
  dock.add(rail);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.82, 0.82), woodMat);
  crate.position.set(-1.85, 1.05, 3.4); crate.rotation.y = 0.4; crate.castShadow = true; dock.add(crate);
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), woodDark);
  crate2.position.set(-1.8, 1.78, 3.45); crate2.rotation.y = 0.85; crate2.castShadow = true; dock.add(crate2);
  const barrel = new THREE.Group();
  const barrelBody = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.95, 14), woodDark);
  barrelBody.scale.set(1, 1, 1); barrel.add(barrelBody);
  const bellyBand = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.5, 14), woodMat);
  barrel.add(bellyBand);
  for (const by of [-0.36, 0, 0.36]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(by === 0 ? 0.455 : 0.41, 0.025, 6, 20),
      mat({ color: 0x3c4650, metalness: 0.7, roughness: 0.45 }));
    hoop.rotation.x = Math.PI / 2; hoop.position.y = by; barrel.add(hoop);
  }
  barrel.position.set(1.85, 1.15, 2.6);
  barrel.traverse((o) => { o.castShadow = true; });
  dock.add(barrel);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.27, 0.55, 14),
    mat({ color: 0x2e7fb8, roughness: 0.45, metalness: 0.25 }));
  bucket.position.set(1.08, 0.95, -2.6); bucket.castShadow = true; dock.add(bucket);
  const tackle = new THREE.Group();
  const tackleBody = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.4, 0.52),
    mat({ color: 0xc23b2e, roughness: 0.5 }));
  tackle.add(tackleBody);
  const tackleLid = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.56),
    mat({ color: 0xa32e24, roughness: 0.5 }));
  tackleLid.position.y = 0.25; tackle.add(tackleLid);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 16, Math.PI),
    mat({ color: 0x333333, roughness: 0.6 }));
  handle.position.y = 0.31; tackle.add(handle);
  tackle.position.set(-1.18, 0.9, -2.2); tackle.rotation.y = -0.3;
  tackle.traverse((o) => { o.castShadow = true; });
  dock.add(tackle);
  const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 2.7, 9),
    mat({ map: TEX.bark, roughness: 1 }));
  lanternPost.position.set(-1.4, 1.95, -3.6); lanternPost.castShadow = true; dock.add(lanternPost);
  const lanternArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.85, 8), woodDark);
  lanternArm.rotation.z = Math.PI / 2 - 0.25; lanternArm.position.set(-1.12, 3.22, -3.6); dock.add(lanternArm);
  const lantern = new THREE.Group();
  const lampGlass = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12),
    mat({ color: 0xffd98a, emissive: 0xffa63d, emissiveIntensity: 1.5, roughness: 0.3 }));
  lantern.add(lampGlass);
  const lampTop = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.24, 12),
    mat({ color: 0x33424e, roughness: 0.5, metalness: 0.5 }));
  lampTop.position.y = 0.27; lantern.add(lampTop);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.09, 12),
    mat({ color: 0x33424e, roughness: 0.5, metalness: 0.5 }));
  lampBase.position.y = -0.25; lantern.add(lampBase);
  lantern.position.set(-0.78, 2.95, -3.6); dock.add(lantern);
  const lanternLight = new THREE.PointLight(0xffb45e, 8, 17);
  lanternLight.position.copy(lantern.position); dock.add(lanternLight);
  dock.position.set(0, 0, 2); scene.add(dock);

  // the detailed rowboat, moored beside the dock, clearly in frame
  const boat = makeBoat();
  boat.position.set(11.5, 0.16, -11); boat.rotation.y = 0.8; boat.scale.setScalar(1.0);
  scene.add(boat);
  const boatFoam = new THREE.Mesh(new THREE.RingGeometry(1.15, 2.9, 30),
    new THREE.MeshBasicMaterial({ color: 0xffe8cc, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
  boatFoam.rotation.x = -Math.PI / 2; boatFoam.scale.set(0.78, 1.25, 1);
  boatFoam.position.set(11.5, 0.06, -11); scene.add(boatFoam);
  // mooring rope from dock post to boat bow
  const ropePts = [new THREE.Vector3(1.2, 0.95, -1.6), new THREE.Vector3(2.8, 0.35, -2.6),
    new THREE.Vector3(4.2, 0.55, -4.6)];
  const mooring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ropePts), 20, 0.03, 6),
    mat({ color: 0xcbb489, roughness: 1 }));
  scene.add(mooring);
  // family long-boat centre frame, the reference composition
  const familyBoat = makeFamilyBoat();
  familyBoat.position.set(3.1, 0.14, -6.4);
  familyBoat.rotation.y = 1.32;
  familyBoat.scale.setScalar(1.5);
  scene.add(familyBoat);
  // soft mirror reflection in the clear blue water
  const familyReflection = familyBoat.clone(true);
  familyReflection.traverse((o) => {
    if (o.isLight) { o.intensity = 0; return; }
    if (o.isMesh) {
      o.material = o.material.clone();
      o.material.transparent = true; o.material.opacity = 0.26;
      o.material.depthWrite = false;
      o.castShadow = false; o.receiveShadow = false; o.renderOrder = 1;
    }
  });
  familyReflection.position.set(3.1, 0.34, -6.4);
  familyReflection.rotation.y = 1.32;
  familyReflection.scale.set(1.5, -0.95, 1.5);
  scene.add(familyReflection);
  const familyFoam = new THREE.Mesh(new THREE.RingGeometry(1.4, 4.4, 36),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  familyFoam.rotation.x = -Math.PI / 2; familyFoam.scale.set(1.5, 0.55, 1);
  familyFoam.position.set(3.1, 0.06, -6.4); scene.add(familyFoam);
  // second small boat far off for depth
  const farBoat = makeBoat();
  farBoat.scale.setScalar(0.92);
  farBoat.position.set(-19, 0.14, -21); farBoat.rotation.y = -0.7;
  scene.add(farBoat);

  // lighthouse on the far right point, beam sweeping the dusk water
  const lighthouse = new THREE.Group();
  const lhRock = makeRock(2.6); lhRock.position.y = -0.4; lighthouse.add(lhRock);
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(1.05 - i * 0.11, 1.16 - i * 0.11, 1.7, 14),
      mat({ color: i % 2 ? 0xc23b2e : 0xf6ead2, roughness: 0.7 }));
    seg.position.y = 0.85 + i * 1.7; seg.castShadow = true; lighthouse.add(seg);
  }
  const lhGallery = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.22, 14),
    mat({ color: 0x33424e, roughness: 0.6, metalness: 0.4 }));
  lhGallery.position.y = 9.45; lighthouse.add(lhGallery);
  const lhLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.95, 12),
    mat({ color: 0xffe2a8, emissive: 0xffb84d, emissiveIntensity: 2.2, roughness: 0.3 }));
  lhLamp.position.y = 10.05; lighthouse.add(lhLamp);
  const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.9, 12),
    mat({ color: 0x8c3524, roughness: 0.7 }));
  lhRoof.position.y = 10.95; lighthouse.add(lhRoof);
  const lhLight = new THREE.PointLight(0xffc06a, 30, 55);
  lhLight.position.y = 10.05; lighthouse.add(lhLight);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(3.4, 34, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  beam.rotation.z = Math.PI / 2 - 0.1; beam.position.set(-17, 9.6, 0);
  const beamPivot = new THREE.Group(); beamPivot.position.y = 0.4; beamPivot.add(beam);
  lighthouse.add(beamPivot);
  lighthouse.position.set(29, 0, -42); scene.add(lighthouse);

  // lakeside cabin with warm windows on the shore behind the dock
  const cabin = new THREE.Group();
  const cabinWalls = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.7, 3.6),
    mat({ map: TEX.wood, color: 0xa87c50, roughness: 0.95 }));
  cabinWalls.position.y = 1.35; cabinWalls.castShadow = true; cabin.add(cabinWalls);
  for (let i = 0; i < 6; i++) { // log courses
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 4.75, 8),
      mat({ map: TEX.bark, roughness: 1 }));
    log.rotation.z = Math.PI / 2; log.position.set(0, 0.35 + i * 0.44, 1.82); cabin.add(log);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.9, 1.9, 4),
    mat({ color: 0x6e3a2a, map: TEX.wood, roughness: 0.95, flatShading: true }));
  roof.rotation.y = Math.PI / 4; roof.scale.set(1.18, 1, 0.95); roof.position.y = 3.65;
  roof.castShadow = true; cabin.add(roof);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, 0.55),
    mat({ map: TEX.rock, roughness: 1 }));
  chimney.position.set(1.4, 4.1, 0.4); cabin.add(chimney);
  const windowMat = mat({ color: 0xffd98a, emissive: 0xffa63d, emissiveIntensity: 1.8, roughness: 0.3 });
  for (const wx of [-1.35, 0.2]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.08), windowMat);
    win.position.set(wx, 1.55, 1.86); cabin.add(win);
    const frameV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, 0.1), woodDark);
    frameV.position.set(wx, 1.55, 1.88); cabin.add(frameV);
    const frameH = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.1), woodDark);
    frameH.position.set(wx, 1.55, 1.88); cabin.add(frameH);
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.0, 0.09), woodDark);
  door.position.set(1.55, 1.0, 1.86); cabin.add(door);
  const porch = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.16, 1.5), woodMat);
  porch.position.set(0, 0.12, 2.4); porch.receiveShadow = true; cabin.add(porch);
  const cabinLight = new THREE.PointLight(0xffb45e, 12, 18);
  cabinLight.position.set(0, 1.8, 2.6); cabin.add(cabinLight);
  cabin.position.set(-11.5, 0.1, 3.5); cabin.rotation.y = 0.95; scene.add(cabin);

  // string of glowing paper lanterns over the dock (dusk festival feel)
  const stringGroup = new THREE.Group();
  const bulbMats = [0xffb84d, 0xff8a5c, 0xffd76a, 0xff7a6a].map((c) =>
    mat({ color: c, emissive: c, emissiveIntensity: 1.15, roughness: 0.5 }));
  const wirePts = [];
  for (let i = 0; i <= 16; i++) {
    const k = i / 16;
    wirePts.push(new THREE.Vector3(-1.35 + k * 0.4, 3.55 - Math.sin(k * Math.PI) * 0.55, 5.6 - k * 9.2));
  }
  const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 40, 0.016, 5),
    mat({ color: 0x2c2c2c, roughness: 0.9 }));
  stringGroup.add(wire);
  for (let i = 1; i < 16; i += 1) {
    const p = wirePts[i];
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), bulbMats[i % 4]);
    bulb.scale.y = 1.18; bulb.position.set(p.x, p.y - 0.2, p.z);
    stringGroup.add(bulb);
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 5),
      mat({ color: 0x2c2c2c }));
    drop.position.set(p.x, p.y - 0.05, p.z); stringGroup.add(drop);
  }
  const stringLight = new THREE.PointLight(0xffb45e, 7, 14);
  stringLight.position.set(-1.1, 3.0, 1); stringGroup.add(stringLight);
  scene.add(stringGroup);

  const angler = makeAngler();
  angler.position.set(0, 0.68, -1.2);
  // faces the lake (-z); backpack + vest back read from the cinematic camera
  scene.add(angler);

  // rod pivoted at the hands
  const rodPivot = new THREE.Group();
  rodPivot.position.set(0.25, 2.12, -1.62);
  const rodMat = mat({ color: 0x274b63, roughness: 0.35, metalness: 0.45 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.042, 3.7, 9), rodMat);
  rod.position.y = 1.85; rod.castShadow = true; rodPivot.add(rod);
  const rodStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.5, 9),
    mat({ color: 0xe07b2a, roughness: 0.5 }));
  rodStripe.position.y = 0.85; rodPivot.add(rodStripe);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.62, 10),
    mat({ color: 0x8a6238, map: TEX.wood, roughness: 0.95 }));
  grip.position.y = 0.26; rodPivot.add(grip);
  const reelBody = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 16),
    mat({ color: 0xb8c4cc, metalness: 0.85, roughness: 0.28 }));
  reelBody.rotation.x = Math.PI / 2; reelBody.position.set(0, 0.62, 0.15); rodPivot.add(reelBody);
  const reelArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.04),
    mat({ color: 0x5a6a74, metalness: 0.8, roughness: 0.35 }));
  reelArm.position.set(0.14, 0.55, 0.15); reelArm.rotation.z = 0.7; rodPivot.add(reelArm);
  const reelKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8),
    mat({ color: 0x222222, roughness: 0.6 }));
  reelKnob.position.set(0.24, 0.44, 0.15); rodPivot.add(reelKnob);
  for (let i = 0; i < 5; i++) {
    const guide = new THREE.Mesh(new THREE.TorusGeometry(0.055 - i * 0.008, 0.011, 6, 14),
      mat({ color: 0xd7e3ea, metalness: 0.75, roughness: 0.3 }));
    guide.position.y = 1.15 + i * 0.62; rodPivot.add(guide);
  }
  rodPivot.rotation.x = -0.85;
  scene.add(rodPivot);

  const bobber = new THREE.Group();
  const bobTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12),
    mat({ color: 0xe83a30, roughness: 0.35 }));
  bobTop.scale.y = 0.78; bobTop.position.y = 0.05; bobber.add(bobTop);
  const bobBot = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12),
    mat({ color: 0xffffff, roughness: 0.35 }));
  bobBot.scale.y = 0.72; bobBot.position.y = -0.06; bobber.add(bobBot);
  const bobStick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6),
    mat({ color: 0xffd76a, emissive: 0xcc8a1a, emissiveIntensity: 0.35 }));
  bobStick.position.y = 0.3; bobber.add(bobStick);
  bobber.visible = false; scene.add(bobber);

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 24), 3));
  const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xfff3d8, transparent: true, opacity: 0.9 }));
  line.visible = false; line.frustumCulled = false; scene.add(line);

  const mistTex = canvasTex(256, (ctx, s2) => {
    ctx.clearRect(0, 0, s2, s2);
    for (let i = 0; i < 60; i++) {
      const x = rand(0, s2), y = s2 * 0.5 + rand(-s2 * 0.22, s2 * 0.22), r = rand(24, 70);
      const gr = ctx.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,.16)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, 7); ctx.fill();
    }
  }, 3);
  const mists = [];
  for (const [mx, mz, mw, my] of [[-14, -30, 95, 1.5], [16, -46, 120, 2.2], [0, -64, 150, 3.0], [-30, -14, 70, 1.1]]) {
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(mw, 5.5),
      new THREE.MeshBasicMaterial({ map: mistTex, color: 0xffc9a0, transparent: true, opacity: 0.5, depthWrite: false, fog: false }));
    mist.position.set(mx, my, mz); scene.add(mist); mists.push(mist);
  }
  const clouds = [];
  for (let i = 0; i < 12; i++) {
    const c = makeCloud();
    c.position.set(rand(-95, 95), rand(24, 44), rand(-100, -28));
    c.scale.setScalar(rand(1.5, 2.9)); scene.add(c); clouds.push(c);
  }
  const birds = [];
  for (let i = 0; i < 8; i++) { const b = makeBird(); scene.add(b); birds.push(b); }

  const sparkleGeo = new THREE.BufferGeometry();
  const sparklePos = new Float32Array(380 * 3);
  for (let i = 0; i < 380; i++) {
    sparklePos[i * 3] = rand(-48, 48); sparklePos[i * 3 + 1] = rand(0.2, 5.5); sparklePos[i * 3 + 2] = rand(-58, 8);
  }
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
  const sparkles = new THREE.Points(sparkleGeo, new THREE.PointsMaterial({
    color: 0xfff2c0, size: 0.13, transparent: true, opacity: 0.8, depthWrite: false,
  }));
  scene.add(sparkles);

  const splashGeo = new THREE.BufferGeometry();
  splashGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(260 * 3), 3));
  const splashPts = new THREE.Points(splashGeo, new THREE.PointsMaterial({
    color: 0xfff3e0, size: 0.2, transparent: true, opacity: 0.95, depthWrite: false,
  }));
  splashPts.frustumCulled = false; scene.add(splashPts);
  const splashVel = new Float32Array(260 * 3);
  let splashLife = 0;

  const ripples = [];
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 30),
      new THREE.MeshBasicMaterial({ color: 0xffe2b8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; scene.add(ring);
    ripples.push({ ring, t: 99, delay: i * 0.45 });
  }

  const jumpers = [];
  const jumperSpecies = [
    { body: 0x7fb069, fin: 0xe76f8a }, { body: 0x3a9bc2, fin: 0x1d5f7a }, { body: 0xe8a13a, fin: 0xb96a1e },
  ];
  for (let i = 0; i < 3; i++) {
    const f = makeFishMesh(jumperSpecies[i], 0.9);
    f.visible = false; scene.add(f);
    jumpers.push({ mesh: f, t: rand(2, 9), active: false, from: new THREE.Vector3(), dir: 1 });
  }

  const world = {
    scene, camera, sun, sky, water, waterBase, bobber, line, rodPivot, angler,
    armL: angler.userData.arms.L.shoulder, armR: angler.userData.arms.R.shoulder,
    boat, lanternLight, lantern: lampGlass, clouds, birds, trees, reeds, sparkles, sunDisc,
    // pose the jointed angler to match the rod: cast wind-up, throw, fight lean
    poseAngler(rodAngle, lean = 0, aim = 0, t = 0) {
      rodPivot.rotation.x = rodAngle;
      rodPivot.rotation.z = -aim * 0.35;
      const u = angler.userData;
      const swing = THREE.MathUtils.clamp((rodAngle + 0.85) / 0.9, -1, 1.4); // -1 fight .. +1 wind-up
      u.spine.rotation.x = -(lean + swing * 0.1);
      u.spine.rotation.y = aim * 0.35 - swing * 0.12;
      u.headG.rotation.x = 0.1 + swing * 0.12 + Math.sin(t * 0.7) * 0.03;
      u.headG.rotation.y = aim * 0.3 + Math.sin(t * 0.45) * 0.06;
      // right hand high on the grip, left hand low — both follow the rod
      const reach = 0.95 + swing * 0.55;
      u.arms.R.shoulder.rotation.set(reach, 0, -0.34 + aim * 0.2);
      u.arms.R.elbow.rotation.x = 0.42 - swing * 0.35;
      u.arms.L.shoulder.rotation.set(reach * 0.85, 0, 0.38 + aim * 0.2);
      u.arms.L.elbow.rotation.x = 0.78 - swing * 0.45;
      u.knees[0].rotation.x = 0.08 + Math.max(0, lean) * 0.5;
      u.knees[1].rotation.x = -0.04 + Math.max(0, lean) * 0.35;
      u.hips.rotation.x = -lean * 0.35;
    },
    splash(x, y, z, power = 1) {
      const pos = splashGeo.attributes.position.array;
      for (let i = 0; i < 260; i++) {
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
        const a = rand(0, Math.PI * 2), sp = rand(0.4, 2.5) * power;
        splashVel[i * 3] = Math.cos(a) * sp;
        splashVel[i * 3 + 1] = rand(2, 5.4) * power;
        splashVel[i * 3 + 2] = Math.sin(a) * sp;
      }
      splashGeo.attributes.position.needsUpdate = true;
      splashLife = 1;
    },
    ripple(x, z) {
      ripples.forEach((r, i) => { r.ring.position.x = x; r.ring.position.z = z; r.t = -i * 0.45; });
    },
    update(dt, t, wind = 1) {
      const pos = waterGeo.attributes.position;
      const arr = pos.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = waterBase[i], y = waterBase[i + 1];
        arr[i + 2] = Math.sin(x * 0.32 + t * 1.5) * 0.09
          + Math.cos(y * 0.27 + t * 1.15) * 0.08
          + Math.sin((x + y) * 0.12 + t * 0.7) * 0.06 * wind
          + Math.sin(x * 0.9 - t * 2.3) * 0.022;
      }
      pos.needsUpdate = true; // fine detail comes from the scrolling normal map
      glitter.material.opacity = 0.1 + Math.sin(t * 2.6) * 0.04;
      shoreFoam.material.opacity = 0.26 + Math.sin(t * 1.7) * 0.1;
      boatFoam.material.opacity = 0.24 + Math.sin(t * 2.1 + 1) * 0.09;
      boatFoam.position.y = 0.06 + Math.sin(t * 1.3) * 0.03;
      glitterTex.offset.y = (t * 0.015) % 1;
      waterNormal.offset.set((t * 0.008) % 1, (t * 0.013) % 1);
      for (const tree of trees) tree.rotation.z = Math.sin(t * 0.9 + tree.userData.swayPhase) * 0.018 * wind;
      reeds.children.forEach((r) => { r.rotation.z = Math.sin(t * 1.6 + r.userData.phase) * 0.09 * wind; });
      for (const m of mists) { m.position.x += Math.sin(t * 0.05 + m.position.z) * dt * 0.35 * wind; }
      for (const c of clouds) { c.position.x += dt * 0.55 * wind; if (c.position.x > 115) c.position.x = -115; }
      for (const b of birds) {
        const u = b.userData; u.angle += dt * u.speed / u.radius * 3;
        b.position.set(Math.cos(u.angle) * u.radius, u.height + Math.sin(t * 0.8 + u.phase) * 1.2, -22 + Math.sin(u.angle) * u.radius * 0.7);
        b.rotation.y = -u.angle;
        const flap = Math.sin(t * 9 + u.phase) * 0.65;
        u.left.rotation.z = flap; u.right.rotation.z = -flap;
      }
      boat.position.y = 0.16 + Math.sin(t * 1.3) * 0.07;
      familyBoat.position.y = 0.14 + Math.sin(t * 1.25 + 0.6) * 0.06;
      familyBoat.rotation.z = Math.sin(t * 1.05 + 0.4) * 0.022;
      familyBoat.rotation.x = Math.cos(t * 0.9) * 0.016;
      familyReflection.position.y = 0.34 - Math.sin(t * 1.25 + 0.6) * 0.04;
      familyFoam.material.opacity = 0.17 + Math.sin(t * 2.0) * 0.06;
      for (const member of familyBoat.userData.members) {
        const u = member.userData;
        u.headG.rotation.y = Math.sin(t * 0.6 + u.phase) * 0.22;
        u.headG.rotation.x = Math.sin(t * 0.85 + u.phase) * 0.06;
        u.rodG.rotation.x = -0.78 + Math.sin(t * 1.15 + u.phase) * 0.045;
        u.arms[0].shoulder.rotation.x = 0.95 + Math.sin(t * 1.15 + u.phase) * 0.05;
        u.arms[1].shoulder.rotation.x = 1.17 + Math.sin(t * 1.15 + u.phase) * 0.05;
      }
      beamPivot.rotation.y = t * 0.35;
      boat.rotation.z = Math.sin(t * 1.1) * 0.035;
      boat.rotation.x = Math.cos(t * 0.9) * 0.025;
      farBoat.position.y = 0.14 + Math.sin(t * 1.15 + 2) * 0.07;
      farBoat.rotation.z = Math.sin(t * 1.0 + 1) * 0.04;
      farBoat.rotation.y = -0.7 + Math.sin(t * 0.12) * 0.15;
      sparkles.rotation.y = t * 0.008;
      sparkles.material.opacity = 0.55 + Math.sin(t * 2.2) * 0.25;
      if (splashLife > 0) {
        splashLife -= dt * 1.15;
        const p = splashGeo.attributes.position.array;
        for (let i = 0; i < 260; i++) {
          splashVel[i * 3 + 1] -= 9.8 * dt;
          p[i * 3] += splashVel[i * 3] * dt;
          p[i * 3 + 1] += splashVel[i * 3 + 1] * dt;
          p[i * 3 + 2] += splashVel[i * 3 + 2] * dt;
          if (p[i * 3 + 1] < 0) p[i * 3 + 1] = -3;
        }
        splashGeo.attributes.position.needsUpdate = true;
        splashPts.material.opacity = Math.max(0, splashLife);
      }
      for (const r of ripples) {
        r.t += dt;
        if (r.t < 0 || r.t > 2.6) { r.ring.material.opacity = 0; continue; }
        const s = 0.6 + r.t * 1.9;
        r.ring.scale.set(s, s, 1);
        r.ring.material.opacity = 0.55 * (1 - r.t / 2.6);
      }
      for (const j of jumpers) {
        j.t -= dt;
        if (!j.active && j.t <= 0) {
          j.active = true; j.t = 0.95;
          j.from.set(rand(-30, 30), 0, rand(-42, -12));
          j.dir = Math.random() < 0.5 ? -1 : 1;
          j.mesh.visible = true;
          world.splash(j.from.x, 0.1, j.from.z, 0.55);
          world.ripple(j.from.x, j.from.z);
        } else if (j.active) {
          const k = 1 - j.t / 0.95;
          j.mesh.position.set(j.from.x + j.dir * k * 3.2, Math.sin(k * Math.PI) * 1.7, j.from.z);
          j.mesh.rotation.z = j.dir * (0.9 - k * 1.8);
          j.mesh.rotation.y = j.dir > 0 ? 0 : Math.PI;
          if (j.mesh.userData.swim) j.mesh.userData.swim(t * 1.6, 1.1);
          if (j.t <= 0) {
            j.active = false; j.mesh.visible = false; j.t = rand(3.5, 10);
            world.splash(j.mesh.position.x, 0.1, j.mesh.position.z, 0.55);
          }
        }
      }
    },
    // golden-hour-first day cycle: long shadows, warm fog, lanterns at dusk
    setHour(hour) {
      const dayK = THREE.MathUtils.clamp(Math.sin((hour - 5.5) / 15 * Math.PI), 0, 1);
      const duskK = THREE.MathUtils.clamp(1 - Math.abs(hour - 18.4) / 2.6, 0, 1);
      const dawnK = THREE.MathUtils.clamp(1 - Math.abs(hour - 6.2) / 1.8, 0, 1);
      const goldK = Math.max(duskK, dawnK * 0.85);
      const nightK = THREE.MathUtils.clamp((hour - 19.6) / 1.6, 0, 1);
      const ang = (hour - 6) / 13 * Math.PI;
      const sunDir = new THREE.Vector3(Math.cos(ang) * 0.85, Math.max(0.05, Math.sin(ang) * 0.85), -0.62).normalize();
      sun.position.copy(sunDir).multiplyScalar(72);
      sun.intensity = 0.6 + dayK * 1.9 + goldK * 1.5 - nightK * 0.3;
      sun.color.copy(new THREE.Color(0xfff1d6)).lerp(new THREE.Color(0xff8a3d), goldK * 0.9);
      hemi.intensity = 0.85 + dayK * 0.55 + goldK * 0.25;
      hemi.color.copy(new THREE.Color(0xbfe0f5)).lerp(new THREE.Color(0xffc4a0), goldK);
      const mix3 = (day, gold, night) => new THREE.Color(day)
        .lerp(new THREE.Color(gold), goldK).lerp(new THREE.Color(night), nightK);
      sky.material.uniforms.top.value.copy(mix3(0x1e9be0, 0x6a7fc0, 0x16223e));
      sky.material.uniforms.mid.value.copy(mix3(0x7fd4f5, 0xf09a6d, 0x2e3d66));
      sky.material.uniforms.low.value.copy(mix3(0xd8f4f8, 0xffb84d, 0x3a3350));
      sky.material.uniforms.sunDir.value.copy(sunDir);
      sky.material.uniforms.glow.value = 0.3 + goldK * 1.2 + dayK * 0.2 - nightK * 0.25;
      scene.fog.color.copy(mix3(0xcfeef5, 0xf7bd8d, 0x22304e));
      scene.fog.near = 62 + dayK * 30; scene.fog.far = 190 + dayK * 85;
      for (const m of mists) {
        m.material.opacity = 0.14 + goldK * 0.5 + nightK * 0.18;
        m.material.color.copy(mix3(0xeaf4fa, 0xffc9a0, 0x8fa8c8));
      }
      waterMat.color.copy(mix3(0x0b84bd, 0x3d8cae, 0x14344e));
      waterMat.specular.copy(mix3(0xcfefff, 0xffb066, 0x8fb6d9));
      glitter.material.opacity = 0.06 + goldK * 0.4;
      sunDisc.position.copy(sunDir).multiplyScalar(168);
      sunDisc.lookAt(0, 4, 0);
      sunDisc.material.opacity = 0.35 + goldK * 0.6;
      sunGlow.position.copy(sunDisc.position);
      sunGlow.material.opacity = 0.2 + goldK * 0.8;
      const lampK = nightK * 1.6 + goldK * 0.95;
      lanternLight.intensity = 3 + lampK * 16;
      lampGlass.material.emissiveIntensity = 0.9 + lampK * 1.3;
      boat.userData.boatLight.intensity = 2.5 + lampK * 9;
      boat.userData.lampGlass.material.emissiveIntensity = 0.9 + lampK * 1.2;
      farBoat.userData.boatLight.intensity = 2 + lampK * 7;
      lhLight.intensity = 8 + lampK * 34;
      beam.material.opacity = 0.03 + lampK * 0.11;
      cabinLight.intensity = 4 + lampK * 13;
      stringLight.intensity = 2.5 + lampK * 9;
      for (const c of clouds)
        c.userData.mat.color.copy(mix3(0xffffff, 0xffb98f, 0x4a5570));
      renderer.toneMappingExposure = 1.28 + dayK * 0.22 + goldK * 0.1 - nightK * 0.35;
      return { dayK, duskK, nightK };
    },
  };
  return world;
}
