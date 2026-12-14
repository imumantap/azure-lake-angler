// world.js — the living 3D lake: water, islands, dock, angler, sky, wildlife, particles.
import * as THREE from 'three';

const rand = (a, b) => a + Math.random() * (b - a);

function makeTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.4, 6),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 1 }));
  trunk.position.y = 0.7; trunk.castShadow = true; g.add(trunk);
  const greens = [0x2e6b34, 0x35793c, 0x2a5f30];
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.25 - i * 0.32, 1.7, 8),
      new THREE.MeshStandardMaterial({ color: greens[i], roughness: 0.95, flatShading: true }));
    cone.position.y = 1.7 + i * 0.95; cone.castShadow = true; g.add(cone);
  }
  g.scale.setScalar(scale);
  g.userData.swayPhase = Math.random() * Math.PI * 2;
  return g;
}

function makeRock(scale = 1) {
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(0.5, 1.1), 0),
    new THREE.MeshStandardMaterial({ color: 0x7d8590, roughness: 1, flatShading: true }));
  rock.scale.set(scale, scale * rand(0.55, 0.8), scale);
  rock.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3));
  rock.castShadow = true; rock.receiveShadow = true;
  return rock;
}

function makeMountain(x, z, h, r, snowLine) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7),
    new THREE.MeshStandardMaterial({ color: 0x5d7d8c, roughness: 1, flatShading: true }));
  body.position.y = h / 2 - 1; g.add(body);
  const snow = new THREE.Mesh(new THREE.ConeGeometry(r * (1 - snowLine), h * (1 - snowLine), 7),
    new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.6, flatShading: true }));
  snow.position.y = h - (h * (1 - snowLine)) / 2 - 1; g.add(snow);
  g.position.set(x, 0, z); g.rotation.y = rand(0, 3);
  return g;
}

function makeCloud() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.92, flatShading: true });
  const n = 4 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++) {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(1.6, 3.4), 0), mat);
    puff.position.set(i * rand(1.6, 2.4) - n, rand(-0.4, 0.5), rand(-1, 1));
    puff.scale.y = 0.55; g.add(puff);
  }
  return g;
}

function makeBird() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0x22303a, side: THREE.DoubleSide });
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    0, 0, 0.28, -1.1, 0, -0.15, 0, 0, -0.28,
  ]), 3));
  wingGeo.computeVertexNormals();
  const left = new THREE.Mesh(wingGeo, mat);
  const right = new THREE.Mesh(wingGeo, mat); right.scale.x = -1;
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 6), mat);
  body.rotation.x = Math.PI / 2;
  g.add(left, right, body);
  g.userData = { left, right, phase: Math.random() * 10, speed: rand(2.2, 3.6), radius: rand(26, 44), height: rand(13, 22), angle: rand(0, 6.28) };
  return g;
}

export function makeFishMesh(species, scale = 1) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: species.body, roughness: 0.35, metalness: 0.35 });
  const finMat = new THREE.MeshStandardMaterial({ color: species.fin, roughness: 0.6, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), bodyMat);
  body.scale.set(1.7, 0.72, 0.42); body.castShadow = true; g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 10),
    new THREE.MeshStandardMaterial({ color: 0xf6ead2, roughness: 0.5 }));
  belly.scale.set(1.55, 0.55, 0.38); belly.position.y = -0.13; g.add(belly);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0); tailShape.lineTo(-0.55, 0.42); tailShape.lineTo(-0.42, 0); tailShape.lineTo(-0.55, -0.42); tailShape.closePath();
  const tail = new THREE.Mesh(new THREE.ShapeGeometry(tailShape), finMat);
  tail.position.x = -0.8; g.add(tail); g.userData.tail = tail;
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), finMat);
  dorsal.scale.z = 0.18; dorsal.position.set(-0.05, 0.42, 0); g.add(dorsal);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x101418, roughness: 0.2 }));
    eye.position.set(0.62, 0.1, side * 0.19); g.add(eye);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 4), finMat);
    fin.scale.z = 0.15; fin.position.set(0.25, -0.2, side * 0.24);
    fin.rotation.set(side * 0.9, 0, 0.7); g.add(fin);
  }
  g.scale.setScalar(scale);
  return g;
}

export function buildWorld(renderer) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xbfe0ee, 55, 150);

  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 400);
  camera.position.set(10, 5.5, 16);

  const sun = new THREE.DirectionalLight(0xfff2d8, 2.6);
  sun.position.set(30, 38, 18); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -45; sun.shadow.camera.right = 45;
  sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
  sun.shadow.camera.far = 140; sun.shadow.bias = -0.0004;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xbfe6ff, 0x3d6b4f, 0.95));
  const fill = new THREE.DirectionalLight(0x9fd4ff, 0.5);
  fill.position.set(-25, 14, -20); scene.add(fill);

  // sky dome with gradient shader
  const sky = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 14), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x3f8fd2) }, mid: { value: new THREE.Color(0xa8d8f0) }, low: { value: new THREE.Color(0xffe3b3) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 low;
      void main(){ float h = normalize(vP).y;
        vec3 c = h > 0.18 ? mix(mid, top, smoothstep(0.18, 0.75, h)) : mix(low, mid, smoothstep(-0.08, 0.18, h));
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  scene.add(sky);

  // sun disc + glow sprite
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(6, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false, transparent: true, opacity: 0.95 }));
  sunDisc.position.set(95, 62, -120); sunDisc.lookAt(0, 4, 0); scene.add(sunDisc);

  // water: animated vertex waves + sparkle normal-ish colour play
  const waterGeo = new THREE.PlaneGeometry(240, 240, 44, 44);
  const waterMat = new THREE.MeshPhongMaterial({
    color: 0x1a7fa8, specular: 0xcfefff, shininess: 180,
    transparent: true, opacity: 0.93, flatShading: true,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2; water.receiveShadow = true; scene.add(water);
  const waterBase = waterGeo.attributes.position.array.slice();

  // lake bed (seen through shallows at edges)
  const bed = new THREE.Mesh(new THREE.CircleGeometry(120, 40),
    new THREE.MeshStandardMaterial({ color: 0x2e6b5e, roughness: 1 }));
  bed.rotation.x = -Math.PI / 2; bed.position.y = -2.4; scene.add(bed);

  // shore ring: sandy-grass island the dock stands on
  const shore = new THREE.Mesh(new THREE.CylinderGeometry(15, 19, 2.6, 36),
    new THREE.MeshStandardMaterial({ color: 0x58a05a, roughness: 1, flatShading: true }));
  shore.position.set(0, -1.15, 14); shore.receiveShadow = true; scene.add(shore);
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(15.6, 17.5, 0.7, 36),
    new THREE.MeshStandardMaterial({ color: 0xe6cf9e, roughness: 1, flatShading: true }));
  sand.position.set(0, -0.55, 14); sand.receiveShadow = true; scene.add(sand);

  // pine island (spot 2 backdrop) + far islets
  const island = new THREE.Group();
  const isleBase = new THREE.Mesh(new THREE.CylinderGeometry(8, 11, 3.4, 24),
    new THREE.MeshStandardMaterial({ color: 0x4c9455, roughness: 1, flatShading: true }));
  isleBase.position.y = -1.1; isleBase.receiveShadow = true; island.add(isleBase);
  island.position.set(-26, 0, -30); scene.add(island);

  const trees = [];
  const plantTrees = (cx, cz, radius, count, y = 0.1) => {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2), r = rand(radius * 0.35, radius);
      const t = makeTree(rand(0.9, 1.7));
      t.position.set(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
      t.rotation.y = rand(0, 3); scene.add(t); trees.push(t);
    }
  };
  plantTrees(0, 19, 12, 16, 0.15);
  plantTrees(-26, -30, 6.5, 14, 0.55);
  plantTrees(34, -38, 7, 10, 0.2);
  plantTrees(-44, -6, 8, 12, 0.2);
  plantTrees(46, 6, 8, 10, 0.2);

  // grass tufts swaying near shore
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x6fbf5e, roughness: 1, side: THREE.DoubleSide });
  const grass = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 0.7, 5), grassMat, 260);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 260; i++) {
    const a = rand(0, Math.PI * 2), r = rand(6, 14.5);
    dummy.position.set(Math.cos(a) * r, 0.35, 14 + Math.sin(a) * r * 0.8);
    dummy.rotation.set(rand(-0.15, 0.15), rand(0, 3), rand(-0.15, 0.15));
    dummy.scale.setScalar(rand(0.7, 1.6)); dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
  }
  scene.add(grass);

  // reeds at water edge
  const reedMat = new THREE.MeshStandardMaterial({ color: 0x7aa84f, roughness: 1 });
  const reeds = new THREE.Group();
  for (let i = 0; i < 70; i++) {
    const a = rand(-2.6, -0.5), r = rand(13.5, 15.5);
    const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, rand(1.2, 2), 5), reedMat);
    reed.position.set(Math.cos(a) * r, 0.5, 14 + Math.sin(a) * r);
    reed.userData.phase = rand(0, 6); reeds.add(reed);
  }
  scene.add(reeds);

  // rocks in and around the lake
  for (let i = 0; i < 26; i++) {
    const rock = makeRock(rand(0.5, 1.8));
    const a = rand(0, Math.PI * 2), r = rand(16, 52);
    rock.position.set(Math.cos(a) * r, rand(-0.5, 0.1), -6 + Math.sin(a) * r * 0.75);
    scene.add(rock);
  }

  // mountains + distant tree line
  scene.add(makeMountain(-58, -95, 46, 40, 0.68));
  scene.add(makeMountain(8, -112, 58, 48, 0.62));
  scene.add(makeMountain(66, -88, 40, 36, 0.7));
  scene.add(makeMountain(-95, -40, 34, 32, 0.72));
  scene.add(makeMountain(98, -30, 36, 34, 0.7));

  // wooden dock reaching into the lake
  const dock = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8a6238, roughness: 0.95 });
  const woodDark = new THREE.MeshStandardMaterial({ color: 0x6e4c2a, roughness: 1 });
  for (let i = 0; i < 9; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.92), i % 2 ? woodMat : woodDark);
    plank.position.set(0, 0.62, 4.4 - i * 0.98);
    plank.castShadow = true; plank.receiveShadow = true; dock.add(plank);
  }
  for (const [px, pz] of [[-1.15, 4.2], [1.15, 4.2], [-1.15, 0.4], [1.15, 0.4], [-1.15, -3.4], [1.15, -3.4]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 2.2, 8), woodDark);
    post.position.set(px, -0.2, pz); post.castShadow = true; dock.add(post);
  }
  // crates, barrel, lantern, tackle box, bucket on the dock
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), woodMat);
  crate.position.set(-1.7, 1.05, 3.4); crate.rotation.y = 0.4; crate.castShadow = true; dock.add(crate);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 12), woodDark);
  barrel.position.set(1.75, 1.15, 2.6); barrel.castShadow = true; dock.add(barrel);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.27, 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0x2e7fb8, roughness: 0.5 }));
  bucket.position.set(1.05, 0.95, -2.6); bucket.castShadow = true; dock.add(bucket);
  const tackle = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xc23b2e, roughness: 0.55 }));
  tackle.position.set(-1.15, 0.9, -2.2); tackle.rotation.y = -0.3; tackle.castShadow = true; dock.add(tackle);
  const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 8), woodDark);
  lanternPost.position.set(-1.35, 1.9, -3.5); dock.add(lanternPost);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb84d, emissiveIntensity: 0.9 }));
  lantern.position.set(-1.35, 3.3, -3.5); dock.add(lantern);
  const lanternLight = new THREE.PointLight(0xffc06a, 0, 16); lanternLight.position.copy(lantern.position); dock.add(lanternLight);
  dock.position.set(0, 0, 2); scene.add(dock);

  // little rowboat bobbing by the dock
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.45, 3.4, 8, 1),
    new THREE.MeshStandardMaterial({ color: 0x9c4a2f, roughness: 0.8, flatShading: true }));
  hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 0.62); hull.castShadow = true; boat.add(hull);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 1.1), woodMat);
  bench.position.y = 0.32; boat.add(bench);
  boat.position.set(4.6, 0.12, -1.5); boat.rotation.y = 0.7; scene.add(boat);

  // the angler: hat, jacket, arms holding the rod
  const angler = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xe8b48c, roughness: 0.7 });
  const jacket = new THREE.MeshStandardMaterial({ color: 0xe07b2a, roughness: 0.85 });
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.95, 10),
    new THREE.MeshStandardMaterial({ color: 0x33526b, roughness: 0.9 }));
  legs.position.y = 0.48; legs.castShadow = true; angler.add(legs);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.95, 12), jacket);
  torso.position.y = 1.38; torso.castShadow = true; angler.add(torso);
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.4, 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0x4c7a4c, roughness: 0.9 }));
  vest.position.y = 1.45; angler.add(vest);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), skin);
  head.position.y = 2.12; head.castShadow = true; angler.add(head);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9b96a, roughness: 1 }));
  hatBrim.position.y = 2.32; angler.add(hatBrim);
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.3, 14),
    new THREE.MeshStandardMaterial({ color: 0xc9a855, roughness: 1 }));
  hatTop.position.y = 2.48; angler.add(hatTop);
  const armGeo = new THREE.CylinderGeometry(0.11, 0.1, 0.85, 8);
  const armL = new THREE.Mesh(armGeo, jacket); armL.castShadow = true;
  const armR = new THREE.Mesh(armGeo, jacket); armR.castShadow = true;
  angler.add(armL, armR);
  angler.position.set(0, 0.68, -1.2);
  scene.add(angler);

  // rod: tapered cylinder pivoted at the hands, guides + reel
  const rodPivot = new THREE.Group();
  rodPivot.position.set(0.25, 2.15, -1.55);
  const rodMat = new THREE.MeshStandardMaterial({ color: 0x274b63, roughness: 0.4, metalness: 0.3 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.045, 3.6, 8), rodMat);
  rod.position.y = 1.8; rod.castShadow = true; rodPivot.add(rod);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0x3a2c1c, roughness: 1 }));
  grip.position.y = 0.25; rodPivot.add(grip);
  const reel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xb8c4cc, metalness: 0.8, roughness: 0.3 }));
  reel.position.set(0, 0.62, 0.14); rodPivot.add(reel);
  for (let i = 0; i < 4; i++) {
    const guide = new THREE.Mesh(new THREE.TorusGeometry(0.055 - i * 0.008, 0.012, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xd7e3ea, metalness: 0.7, roughness: 0.35 }));
    guide.position.y = 1.1 + i * 0.75; rodPivot.add(guide);
  }
  rodPivot.rotation.x = -0.85;
  scene.add(rodPivot);

  // bobber + line
  const bobber = new THREE.Group();
  const bobTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0xe83a30, roughness: 0.4 }));
  bobTop.scale.y = 0.75; bobTop.position.y = 0.05; bobber.add(bobTop);
  const bobBot = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
  bobBot.scale.y = 0.7; bobBot.position.y = -0.06; bobber.add(bobBot);
  const bobStick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6),
    new THREE.MeshStandardMaterial({ color: 0xffd76a }));
  bobStick.position.y = 0.28; bobber.add(bobStick);
  bobber.visible = false; scene.add(bobber);

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 24), 3));
  const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xf2f7fa, transparent: true, opacity: 0.85 }));
  line.visible = false; line.frustumCulled = false; scene.add(line);

  // clouds, birds, sparkle particles, splash particles
  const clouds = [];
  for (let i = 0; i < 11; i++) {
    const c = makeCloud();
    c.position.set(rand(-90, 90), rand(26, 42), rand(-95, -25));
    c.scale.setScalar(rand(1.4, 2.6)); scene.add(c); clouds.push(c);
  }
  const birds = [];
  for (let i = 0; i < 7; i++) { const b = makeBird(); scene.add(b); birds.push(b); }

  const sparkleGeo = new THREE.BufferGeometry();
  const sparklePos = new Float32Array(320 * 3);
  for (let i = 0; i < 320; i++) {
    sparklePos[i * 3] = rand(-45, 45); sparklePos[i * 3 + 1] = rand(0.2, 5); sparklePos[i * 3 + 2] = rand(-55, 8);
  }
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
  const sparkles = new THREE.Points(sparkleGeo, new THREE.PointsMaterial({
    color: 0xfff0b8, size: 0.14, transparent: true, opacity: 0.75, depthWrite: false,
  }));
  scene.add(sparkles);

  const splashGeo = new THREE.BufferGeometry();
  splashGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(240 * 3), 3));
  const splashPts = new THREE.Points(splashGeo, new THREE.PointsMaterial({
    color: 0xdff4ff, size: 0.17, transparent: true, opacity: 0.95, depthWrite: false,
  }));
  splashPts.frustumCulled = false; scene.add(splashPts);
  const splashVel = new Float32Array(240 * 3);
  let splashLife = 0;

  // ripple rings where the bobber sits / fish jump
  const ripples = [];
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 28),
      new THREE.MeshBasicMaterial({ color: 0xeaf7ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; scene.add(ring);
    ripples.push({ ring, t: 99, delay: i * 0.45 });
  }

  // ambient jumping fish silhouettes
  const jumpers = [];
  const jumperSpecies = [
    { body: 0x7fb069, fin: 0xe76f8a }, { body: 0x3a9bc2, fin: 0x1d5f7a }, { body: 0xe8a13a, fin: 0xb96a1e },
  ];
  for (let i = 0; i < 3; i++) {
    const f = makeFishMesh(jumperSpecies[i], 0.85);
    f.visible = false; scene.add(f);
    jumpers.push({ mesh: f, t: rand(2, 9), active: false, from: new THREE.Vector3(), dir: 1 });
  }

  const world = {
    scene, camera, sun, sky, water, waterBase, bobber, line, rodPivot, angler, armL, armR,
    boat, lanternLight, lantern, clouds, birds, trees, reeds, sparkles, sunDisc,
    splash(x, y, z, power = 1) {
      const pos = splashGeo.attributes.position.array;
      for (let i = 0; i < 240; i++) {
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
        const a = rand(0, Math.PI * 2), sp = rand(0.4, 2.4) * power;
        splashVel[i * 3] = Math.cos(a) * sp;
        splashVel[i * 3 + 1] = rand(2, 5.2) * power;
        splashVel[i * 3 + 2] = Math.sin(a) * sp;
      }
      splashGeo.attributes.position.needsUpdate = true;
      splashLife = 1;
    },
    ripple(x, z) {
      ripples.forEach((r, i) => { r.ring.position.x = x; r.ring.position.z = z; r.t = -i * 0.45; });
    },
    update(dt, t, wind = 1) {
      // water waves
      const pos = waterGeo.attributes.position;
      const arr = pos.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = waterBase[i], y = waterBase[i + 1];
        arr[i + 2] = Math.sin(x * 0.32 + t * 1.5) * 0.09
          + Math.cos(y * 0.27 + t * 1.15) * 0.08
          + Math.sin((x + y) * 0.12 + t * 0.7) * 0.06 * wind;
      }
      pos.needsUpdate = true;
      waterGeo.computeVertexNormals();
      // trees + reeds sway
      for (const tree of trees) tree.rotation.z = Math.sin(t * 0.9 + tree.userData.swayPhase) * 0.018 * wind;
      reeds.children.forEach((r) => { r.rotation.z = Math.sin(t * 1.6 + r.userData.phase) * 0.09 * wind; });
      // clouds drift
      for (const c of clouds) { c.position.x += dt * 0.55 * wind; if (c.position.x > 110) c.position.x = -110; }
      // birds circle + flap
      for (const b of birds) {
        const u = b.userData; u.angle += dt * u.speed / u.radius * 3;
        b.position.set(Math.cos(u.angle) * u.radius, u.height + Math.sin(t * 0.8 + u.phase) * 1.2, -22 + Math.sin(u.angle) * u.radius * 0.7);
        b.rotation.y = -u.angle;
        const flap = Math.sin(t * 9 + u.phase) * 0.65;
        u.left.rotation.z = flap; u.right.rotation.z = -flap;
      }
      // boat bobbing
      boat.position.y = 0.12 + Math.sin(t * 1.3) * 0.07;
      boat.rotation.z = Math.sin(t * 1.1) * 0.035;
      boat.rotation.x = Math.cos(t * 0.9) * 0.025;
      // sparkles drift upward slowly
      sparkles.rotation.y = t * 0.008;
      sparkles.material.opacity = 0.55 + Math.sin(t * 2.2) * 0.25;
      // splash particles fall
      if (splashLife > 0) {
        splashLife -= dt * 1.15;
        const p = splashGeo.attributes.position.array;
        for (let i = 0; i < 240; i++) {
          splashVel[i * 3 + 1] -= 9.8 * dt;
          p[i * 3] += splashVel[i * 3] * dt;
          p[i * 3 + 1] += splashVel[i * 3 + 1] * dt;
          p[i * 3 + 2] += splashVel[i * 3 + 2] * dt;
          if (p[i * 3 + 1] < 0) p[i * 3 + 1] = -3;
        }
        splashGeo.attributes.position.needsUpdate = true;
        splashPts.material.opacity = Math.max(0, splashLife);
      }
      // ripples expand + fade
      for (const r of ripples) {
        r.t += dt;
        if (r.t < 0 || r.t > 2.6) { r.ring.material.opacity = 0; continue; }
        const s = 0.6 + r.t * 1.9;
        r.ring.scale.set(s, s, 1);
        r.ring.material.opacity = 0.55 * (1 - r.t / 2.6);
      }
      // ambient fish jump out of the water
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
          if (j.mesh.userData.tail) j.mesh.userData.tail.rotation.y = Math.sin(t * 26) * 0.5;
          if (j.t <= 0) {
            j.active = false; j.mesh.visible = false; j.t = rand(3.5, 10);
            world.splash(j.mesh.position.x, 0.1, j.mesh.position.z, 0.55);
          }
        }
      }
    },
    // time-of-day: hour 5..23 drives sun, sky, fog, lantern
    setHour(hour) {
      const dayK = THREE.MathUtils.clamp(Math.sin((hour - 5.5) / 15 * Math.PI), 0, 1); // 0 dawn/dusk -> 1 noon
      const duskK = THREE.MathUtils.clamp(1 - Math.abs(hour - 18.6) / 2.4, 0, 1);
      const nightK = THREE.MathUtils.clamp((hour - 19.6) / 1.6, 0, 1);
      const ang = (hour - 6) / 13 * Math.PI;
      sun.position.set(Math.cos(ang) * 55, Math.max(4, Math.sin(ang) * 52), 22);
      sun.intensity = 0.35 + dayK * 2.3 - nightK * 0.25;
      sun.color.setHSL(0.1 + dayK * 0.035, 0.85 - dayK * 0.45, 0.72);
      sky.material.uniforms.top.value.setHSL(0.58, 0.72, 0.16 + dayK * 0.34 - nightK * 0.08);
      sky.material.uniforms.mid.value.setHSL(0.55 - duskK * 0.07, 0.65, 0.3 + dayK * 0.42);
      sky.material.uniforms.low.value.setHSL(0.09 - duskK * 0.045, 0.9, 0.42 + dayK * 0.3 - nightK * 0.25);
      scene.fog.color.setHSL(0.55 - duskK * 0.14, 0.5, 0.32 + dayK * 0.45 - nightK * 0.18);
      waterMat.color.setHSL(0.535 - duskK * 0.07, 0.8, 0.15 + dayK * 0.19);
      sunDisc.position.set(Math.cos(ang) * 130, Math.max(6, Math.sin(ang) * 95), -120);
      sunDisc.material.opacity = 0.25 + dayK * 0.7;
      lanternLight.intensity = nightK * 26 + duskK * 10;
      lantern.material.emissiveIntensity = 0.5 + nightK * 1.8 + duskK;
      renderer.toneMappingExposure = 0.82 + dayK * 0.38;
      return { dayK, duskK, nightK };
    },
  };
  return world;
}
