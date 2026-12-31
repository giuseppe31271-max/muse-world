/* v6.22 Fiume (fix visibilita nastro/sponde) — v6.21 Fiume, Ponte del Fiume, Approdo e sentieri realistici
   (Giuseppe: lago v6.20 approvato, procedi una cosa alla volta).
   Sostituisce SOLO la scenografia di buildRiverExpansion: layout,
   blocker, zone, percorso, ponte camminabile, robot, ingresso, backend,
   sfide e Capodanno invariati. Cascata v6.19 e lago v6.20 NON toccati.
   Texture fotografiche PBR Poly Haven CC0 gia' in cascata-assets.js
   (rock_face_03, forest_ground_04, grass_ground, wood_planks); sabbia,
   corteccia, foglie alpha, cartello e shader fiume originali Muse&Giuse.
   Nessuna luce nuova: lanterne solo emissive. Dettaglio LOD entro
   50 unita' dal centro fiume. */
window.__mwRealRiver = function (ctx) {
  const scene = ctx.scene, animated = ctx.animated;
  const block = ctx.block, zone = ctx.zone;
  const group = new THREE.Group(); group.userData.noMerge = true; scene.add(group);
  const detail = new THREE.Group(); detail.userData.noMerge = true; scene.add(detail);

  function hash(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
      hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function fbm(x, y) { return noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17; }
  let seed = 20261231;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  function tex(key, rx, ry, srgb) {
    const t = new THREE.TextureLoader().load(window.CASCATA_TEX[key]);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    if (srgb) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }
  function canvasTex(size, draw, rx, ry) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1);
    t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }
  const sandTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#b39a72'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 5200; i++) {
      const v = rnd();
      g.fillStyle = v < 0.5 ? 'rgba(90,72,48,.35)' : (v < 0.85 ? 'rgba(232,214,178,.4)' : 'rgba(70,64,58,.4)');
      g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    for (let i = 0; i < 90; i++) {
      g.fillStyle = 'rgba(96,88,76,.55)';
      g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 2 + rnd() * 4, 1.5 + rnd() * 2.5, rnd() * 3, 0, 7); g.fill();
    }
  }, 8, 8);
  const barkTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#5a4230'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 92; i++) {
      const x = rnd() * s;
      g.strokeStyle = rnd() < 0.5 ? 'rgba(38,26,18,.65)' : 'rgba(126,96,68,.55)';
      g.lineWidth = 1 + rnd() * 3.4;
      g.beginPath(); g.moveTo(x, -8);
      g.bezierCurveTo(x + (rnd() - 0.5) * 16, s * 0.35, x + (rnd() - 0.5) * 16, s * 0.7, x + (rnd() - 0.5) * 10, s + 8);
      g.stroke();
    }
  }, 2, 2);
  const leafAlphaTex = canvasTex(128, (g, s) => {
    g.clearRect(0, 0, s, s);
    for (let i = 0; i < 46; i++) {
      const x = 14 + rnd() * (s - 28), y = s - rnd() * s * 0.92;
      const len = 18 + rnd() * 34, ang = -Math.PI / 2 + (rnd() - 0.5) * 1.15;
      const grd = g.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      grd.addColorStop(0, '#3d6b3c'); grd.addColorStop(1, '#7da95e');
      g.strokeStyle = grd; g.lineWidth = 2.4 + rnd() * 2.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, s);
      g.quadraticCurveTo(x + Math.cos(ang) * len * 0.4, y + len * 0.3, x + Math.cos(ang) * len, y);
      g.stroke();
    }
  }, 1, 1);

  /* v6.31 chiome latifoglie: grappoli foglie originali, niente erba
     stirata sulle sfere; neve rada invernale. */
  const broadleafTex = canvasTex(512, (g, s) => {
    g.fillStyle = '#1d4227'; g.fillRect(0, 0, s, s);
    for (let c = 0; c < 300; c++) {
      const cx = rnd() * s, cy = rnd() * s, cr = 12 + rnd() * 26;
      const sh = g.createRadialGradient(cx, cy, 1, cx, cy, cr * 1.7);
      sh.addColorStop(0, 'rgba(5,18,9,.42)'); sh.addColorStop(1, 'rgba(5,18,9,0)');
      g.fillStyle = sh; g.beginPath(); g.arc(cx, cy, cr * 1.7, 0, 7); g.fill();
      for (let i = 0; i < 22; i++) {
        const a = rnd() * Math.PI * 2, d = rnd() * cr;
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8;
        g.fillStyle = ['#2a5c34', '#357544', '#448c56', '#245231', '#559e64'][(rnd() * 5) | 0];
        g.beginPath(); g.ellipse(x, y, 4.5 + rnd() * 7.5, 2.4 + rnd() * 4, rnd() * 3, 0, 7); g.fill();
        if (rnd() > 0.82) {
          g.fillStyle = 'rgba(255,196,128,.30)';
          g.beginPath(); g.ellipse(x - 2, y - 2, 3.4, 1.5, rnd() * 3, 0, 7); g.fill();
        }
      }
    }
    for (let i = 0; i < 130; i++) {
      g.fillStyle = 'rgba(240,248,255,.26)';
      g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 2.5 + rnd() * 6, 1.4 + rnd() * 2.6, rnd() * 3, 0, 7); g.fill();
    }
  }, 2.5, 2.5);

  const groundMat = new THREE.MeshStandardMaterial({ map: tex('forest', 9, 9, true),
    normalMap: tex('forestN', 9, 9), roughness: 1, vertexColors: true, color: 0x86b878 });
  const sandMat = new THREE.MeshStandardMaterial({ map: sandTex,
    normalMap: tex('rockN', 8, 8), roughness: 0.94, vertexColors: true });
  const rockMat = new THREE.MeshStandardMaterial({ map: tex('rock', 2, 2, true),
    normalMap: tex('rockN', 2, 2), roughnessMap: tex('rockR', 2, 2),
    roughness: 0.92, vertexColors: true });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex('wood', 1, 1, true),
    normalMap: tex('woodN', 1, 1), roughness: 0.86, color: 0xd9c8b8 });
  const woodDarkMat = new THREE.MeshStandardMaterial({ map: tex('wood', 1, 1, true),
    normalMap: tex('woodN', 1, 1), roughness: 0.9, color: 0x9a7d68 });
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ map: broadleafTex,
    bumpMap: broadleafTex, bumpScale: 0.1, roughness: 1 }); // v6.31 foglie vere
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2e3138, roughness: 0.55, metalness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0,
    emissive: 0xffb84d, emissiveIntensity: 0.85, roughness: 0.25 });

  const dummy = new THREE.Object3D();
  function instanced(geo, mat, items, parent, shadows) {
    const m = new THREE.InstancedMesh(geo, mat, items.length);
    items.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
      dummy.scale.set(it.sx || it.s || 1, it.sy || it.s || 1, it.sz || it.s || 1);
      dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
      if (it.color) m.setColorAt(i, new THREE.Color(it.color));
    });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.castShadow = shadows !== false; m.receiveShadow = true;
    (parent || group).add(m); return m;
  }
  function mesh(geo, mat, x, y, z, parent) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true; (parent || group).add(m); return m;
  }
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 9);
  const stoneGeo = new THREE.DodecahedronGeometry(1, 1);
  { const p = stoneGeo.attributes.position, v = new THREE.Vector3(), cols = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
      v.multiplyScalar(0.86 + fbm(v.x * 2 + 4, v.z * 2) * 0.3);
      p.setXYZ(i, v.x, v.y, v.z); const s = 0.78 + fbm(v.x * 3, v.z * 3) * 0.35;
      cols.push(s, s, s); }
    stoneGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    stoneGeo.computeVertexNormals(); }

  /* Prato sud: terreno forestale fotografico con variazione, stesse
     posizione/scala del prato stilizzato. */
  const meadowGeo = new THREE.CircleGeometry(10.5, 56);
  { const p = meadowGeo.attributes.position, cols = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y) / 10.5;
      const s = 0.72 + fbm(x * 0.4 + 3, y * 0.4) * 0.5 - Math.max(0, r - 0.85) * 0.8;
      cols.push(s * 0.92, s, s * 0.82);
    }
    meadowGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); }
  const meadow = mesh(meadowGeo, groundMat, -34, 0.018, 34);
  meadow.rotation.x = -Math.PI / 2; meadow.scale.set(1.15, 0.72, 1); meadow.castShadow = false;

  /* Approdo: sabbia bagnata verso il fiume, asciutta verso le panchine. */
  const landingGeo = new THREE.CircleGeometry(4.6, 48);
  { const p = landingGeo.attributes.position, cols = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, (fbm(x * 0.9, y * 0.9) - 0.5) * 0.07);
      const wet = THREE.MathUtils.clamp((x / 4.6) * 0.5 + 0.5, 0, 1);
      const s = (0.84 + fbm(x * 1.5, y * 1.5) * 0.28) * (1 - wet * 0.3);
      cols.push(s, s * (1 - wet * 0.06), s * (1 - wet * 0.14));
    }
    landingGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    landingGeo.computeVertexNormals(); }
  const landing = mesh(landingGeo, sandMat, -36.5, 0.04, 35.5);
  landing.rotation.x = -Math.PI / 2; landing.scale.set(1.12, 0.78, 1); landing.castShadow = false;

  /* Fiume: nastro continuo lungo la stessa curva del ruscello lago,
     sponde sabbiose bagnate sotto, acqua shader che scorre verso sud. */
  const riverPts = [[-36, 25.2], [-33.4, 27.8], [-30.8, 30.6], [-29.2, 33.2],
    [-29.4, 36.2], [-30.6, 39.2], [-31.4, 41.2]];
  const curve = new THREE.CatmullRomCurve3(
    riverPts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  function ribbon(width, y, segs, wet) {
    const pos = [], uv = [], cols = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = curve.getPoint(t), tan = curve.getTangent(t);
      const nx = -tan.z, nz = tan.x;
      for (const side of [-1, 0, 1]) {
        const w = side * width / 2;
        const dip = wet ? -Math.max(0, 1 - Math.abs(side)) * 0.035 : 0;
        pos.push(p.x + nx * w, y + dip + (wet ? (fbm(p.x, p.z + side) - 0.5) * 0.03 : 0), p.z + nz * w);
        uv.push(side * 0.5 + 0.5, t * 9);
        const s = wet ? (0.62 + Math.abs(side) * 0.38) * (0.85 + fbm(p.x * 1.3, p.z * 1.3) * 0.25) : 1;
        cols.push(s, s * 0.97, s * 0.9);
      }
      if (i < segs) for (let k = 0; k < 2; k++) {
        const a = i * 3 + k, b = a + 3;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    return geo;
  }
  const bankMat = sandMat.clone(); bankMat.side = THREE.DoubleSide;
  const banks = mesh(ribbon(3.9, 0.055, 72, true), bankMat, 0, 0, 0);
  banks.castShadow = false;
  const riverUniforms = { uTime: { value: 0 } };
  const river = new THREE.Mesh(ribbon(2.85, 0.105, 72, false),
    new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: riverUniforms,
      vertexShader: `varying vec2 vUv; varying vec3 vWorld;
        void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.);
          vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vWorld; uniform float uTime;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){return noise(p)*.55+noise(p*2.13)*.28+noise(p*4.41)*.17;}
        void main(){
          float edge = abs(vUv.x - .5) * 2.;
          vec2 flow = vec2(vUv.x * 3.2, vUv.y * 1.6 - uTime * .85);
          float n1 = fbm(flow), n2 = fbm(flow * 2.7 + vec2(4.7, -uTime * .4));
          vec3 normal = normalize(vec3((n1-.5)*.6, 1., (n2-.5)*.6));
          vec3 viewDir = normalize(cameraPosition - vWorld);
          float fresnel = pow(1. - max(dot(viewDir, normal), 0.), 3.);
          vec3 deep = vec3(.03,.22,.34), shallow = vec3(.10,.48,.58);
          vec3 col = mix(deep, shallow, edge * .55 + n1 * .25);
          col = mix(col, vec3(.55,.66,.78), fresnel * .36);
          vec3 sunDir = normalize(vec3(-.82,.34,.12));
          vec3 halfDir = normalize(sunDir + viewDir);
          col += vec3(1.,.72,.42) * pow(max(dot(normal, halfDir), 0.), 90.) * .55;
          float streak = smoothstep(.62,.92, fbm(vec2(vUv.x * 9., vUv.y * 3. - uTime * 1.7)));
          col += vec3(.85,.93,1.) * streak * .16;
          float foam = smoothstep(.78,.98,edge) * smoothstep(.4,.8, fbm(vec2(vUv.x * 6., vUv.y * 4. - uTime * 1.2)));
          float rapids = smoothstep(.68,.95, fbm(vec2(vUv.x * 5., vUv.y * 2.2 - uTime * 1.4))) * .35;
          col = mix(col, vec3(.93,.97,1.), clamp(foam + rapids, 0., .8));
          gl_FragColor = vec4(col, .97);
        }` }));
  river.renderOrder = 2; group.add(river);
  animated.push({ obj: river, kind: 'lakeShader', uniforms: [riverUniforms] });
  // Acqua bloccata: stessi blocker, varco solo sul ponte z 33.4-35.6.
  block(-34.7, 26.5, 1.55, 1.55);
  block(-32.1, 29.2, 1.45, 1.65);
  block(-30.0, 31.9, 1.35, 1.35);
  block(-29.5, 37.7, 1.35, 1.75);
  block(-31.0, 40.2, 1.45, 1.35);

  /* Sentieri collegati al lago: lastre di roccia vera, stesse posizioni
     sponda est lago->ponte e ritorno sponda ovest. */
  const pathStones = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pathStones.push({ x: -31 + 4.2 * t + Math.sin(t * 5) * 0.35, y: 0.05,
      z: 23.8 + 10.7 * t, ry: i * 0.7 + rnd() * 0.3,
      sx: 1.02 - (i % 3) * 0.1, sy: 0.15, sz: 0.78 - (i % 3) * 0.07,
      color: i % 2 ? 0xb8a894 : 0xa89a86 });
  }
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pathStones.push({ x: -35.8 - 2.4 * Math.sin(t * Math.PI * 0.72), y: 0.05,
      z: 35.2 - 8.2 * t, ry: (i + 3) * 0.7 + rnd() * 0.3,
      sx: 1.02 - ((i + 3) % 3) * 0.1, sy: 0.15, sz: 0.78 - ((i + 3) % 3) * 0.07,
      color: (i + 3) % 2 ? 0xb8a894 : 0xa89a86 });
  }
  instanced(stoneGeo, rockMat, pathStones);

  /* Ponte del Fiume: tavole di legno fotografico ad arco, longheroni,
     ringhiere in legno con blocker ai lati, spalle in roccia vera e
     lanterne in ferro. Geometria/percorso identici. */
  const planks = [], rails = [], posts = [];
  for (let i = 0; i < 13; i++) {
    planks.push({ x: -32.6 + i * 0.58, y: 0.34 + Math.sin(i / 12 * Math.PI) * 0.22,
      z: 34.5, sx: 0.56, sy: 0.14, sz: 2.25, ry: (rnd() - 0.5) * 0.012,
      color: i % 2 ? 0xe2d4c2 : 0xd4c2ac });
  }
  instanced(new THREE.BoxGeometry(1, 1, 1), woodMat, planks);
  const lampPosts = [], lampGlass = [], lampCaps = [];
  for (const side of [-1.02, 1.02]) {
    mesh(new THREE.BoxGeometry(7.6, 0.18, 0.2), woodDarkMat, -29.1, 0.24, 34.5 + side);
    rails.push({ x: -29.1, y: 1.18, z: 34.5 + side, rz: Math.PI / 2, sx: 0.06, sy: 7.3, sz: 0.06 });
    rails.push({ x: -29.1, y: 0.88, z: 34.5 + side, rz: Math.PI / 2, sx: 0.038, sy: 7.3, sz: 0.038 });
    for (let i = 0; i < 7; i++) posts.push({ x: -32.4 + i * 1.1, y: 0.72, z: 34.5 + side, sx: 0.07, sy: 1.05, sz: 0.07 });
    block(-29.1, 34.5 + side, 3.65, 0.16);
  }
  instanced(unitCyl, woodDarkMat, rails.concat(posts));
  for (const px of [-32.2, -26.0]) {
    const abutment = mesh(stoneGeo, rockMat, px, 0.1, 34.5);
    abutment.scale.set(0.68, 0.3, 1.42);
    for (const lz of [33.45, 35.55]) {
      lampPosts.push({ x: px, y: 0.82, z: lz, sx: 0.05, sy: 1.0, sz: 0.05 });
      lampGlass.push({ x: px, y: 1.42, z: lz, s: 0.14 });
      lampCaps.push({ x: px, y: 1.6, z: lz, sx: 0.21, sy: 0.14, sz: 0.21 });
    }
  }
  zone(-29.1, 34.5, 4.4, '🌉 Ponte del Fiume: collega la sponda del Lago delle Stelle all’approdo sud.');

  /* Approdo: panchine in legno vero con gambe in ferro, cartello in
     legno leggibile, stessi blocker/zona. */
  const benchSlats = [], benchLegs = [];
  for (const [x, z, ry] of [[-38.2, 36.8, 0.5], [-35.2, 38.0, -0.25]]) {
    for (let i = 0; i < 3; i++) {
      benchSlats.push({ x: x + Math.sin(ry) * (i - 1) * 0.2, y: 0.48,
        z: z + Math.cos(ry) * (i - 1) * 0.2, ry, sx: 2.05, sy: 0.09, sz: 0.16,
        color: i % 2 ? 0xe2d4c2 : 0xd4c2ac });
    }
    for (const e of [-0.85, 0.85]) {
      benchLegs.push({ x: x + Math.cos(ry) * e, y: 0.22, z: z - Math.sin(ry) * e,
        ry, sx: 0.09, sy: 0.44, sz: 0.52 });
    }
    block(x, z, 0.78, 0.48);
  }
  instanced(new THREE.BoxGeometry(1, 1, 1), woodMat, benchSlats);
  instanced(new THREE.BoxGeometry(1, 1, 1), ironMat, benchLegs);

  const signCanvas = document.createElement('canvas');
  signCanvas.width = 1024; signCanvas.height = 300;
  { const g = signCanvas.getContext('2d'), w = 1024, h = 300;
    g.fillStyle = '#4a3826'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,230,190,.07)' : 'rgba(0,0,0,.14)';
      g.fillRect(0, i * h / 4, w, h / 4);
      g.fillStyle = 'rgba(20,12,6,.65)'; g.fillRect(0, i * h / 4, w, 3);
    }
    g.strokeStyle = '#d9c49a'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#f4e7c8'; g.textAlign = 'center';
    g.font = 'bold 92px Georgia, serif';
    g.fillText('Approdo del Fiume', w / 2, 138);
    g.font = '46px Georgia, serif'; g.fillStyle = '#d9c49a';
    g.fillText('ponte · sponda · lago', w / 2, 228);
  }
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.encoding = THREE.sRGBEncoding; signTex.anisotropy = 8;
  const signRy = Math.PI / 3;
  const signBack = mesh(new THREE.BoxGeometry(3.0, 1.0, 0.09), woodDarkMat, -36.4, 1.9, 36.2);
  signBack.rotation.y = signRy;
  const signBoard = mesh(new THREE.PlaneGeometry(3.0, 1.0),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.9 }),
    -36.4 + Math.sin(signRy) * 0.06, 1.9, 36.2 + Math.cos(signRy) * 0.06);
  signBoard.rotation.y = signRy; signBoard.castShadow = false;
  instanced(unitCyl, barkMat, [{ x: -33.8, y: 0.85, z: 37.8, sx: 0.1, sy: 1.7, sz: 0.1 }]);
  block(-33.8, 37.8, 0.35, 0.35);
  zone(-36.5, 35.8, 4.6, '🌉 Approdo del Fiume: piccola sosta fuori piazza, collegata al Lago delle Stelle dal ponte.');
  for (const [x, z] of [[-37.6, 34.2], [-34.6, 39.2]]) {
    lampPosts.push({ x, y: 0.5, z, sx: 0.055, sy: 1.0, sz: 0.055 });
    lampGlass.push({ x, y: 1.12, z, s: 0.14 });
    lampCaps.push({ x, y: 1.3, z, sx: 0.21, sy: 0.14, sz: 0.21 });
    block(x, z, 0.28, 0.28);
  }
  const crate = mesh(new THREE.BoxGeometry(0.95, 0.8, 0.95), woodMat, -39.3, 0.4, 35.2);
  crate.rotation.y = 0.4;
  mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.9, 14), woodDarkMat, -38.4, 0.45, 34.4);
  for (const y of [0.18, 0.72]) {
    const ring = mesh(new THREE.TorusGeometry(0.385, 0.025, 6, 20), ironMat, -38.4, y, 34.4);
    ring.rotation.x = Math.PI / 2;
  }
  block(-38.9, 34.8, 0.95, 0.7);

  /* Canne vere a lame con tife lungo le sponde, varco ponte libero. */
  const bladeGeo = new THREE.PlaneGeometry(0.055, 1.25, 1, 4);
  { const p = bladeGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), t = (y + 0.625) / 1.25;
      p.setX(i, p.getX(i) * (1 - t * 0.82));
      p.setZ(i, t * t * 0.22);
    }
    bladeGeo.translate(0, 0.625, 0); bladeGeo.computeVertexNormals(); }
  const reedMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: THREE.DoubleSide });
  const reeds = [], cattails = [], bankRocks = [];
  for (let i = 0; i < 92; i++) {
    const t = rnd();
    const p = curve.getPoint(t), tan = curve.getTangent(t);
    if (p.z > 33.1 && p.z < 35.9) continue; // varco ponte
    const side = rnd() < 0.5 ? -1 : 1;
    const x = p.x - tan.z * side * (1.62 + rnd() * 0.5);
    const z = p.z + tan.x * side * (1.62 + rnd() * 0.5);
    const n = 3 + (rnd() * 4 | 0);
    for (let r = 0; r < n; r++) {
      reeds.push({ x: x + (rnd() - 0.5) * 0.42, y: 0.02, z: z + (rnd() - 0.5) * 0.42,
        ry: rnd() * Math.PI, rz: (rnd() - 0.5) * 0.16, rx: (rnd() - 0.5) * 0.1,
        sx: 0.75 + rnd() * 0.55, sy: 0.52 + rnd() * 0.42, sz: 1,
        color: [0x2c4426, 0x38512e, 0x243d22, 0x435c34][rnd() * 4 | 0] });
    }
    if (rnd() < 0.26) cattails.push({ x, y: 0.72 + rnd() * 0.18, z, sx: 0.034, sy: 0.22, sz: 0.034,
      rz: (rnd() - 0.5) * 0.12, color: 0x5a3d24 });
    if (i % 2 === 0) {
      const s = 0.16 + Math.pow(rnd(), 2) * 0.55;
      bankRocks.push({ x: p.x + tan.z * side * (1.5 + rnd() * 0.6), y: s * 0.3,
        z: p.z - tan.x * side * (1.5 + rnd() * 0.6), ry: rnd() * 6.3, rx: rnd() * 0.7,
        sx: s * (0.9 + rnd() * 0.7), sy: s * 0.72, sz: s,
        color: rnd() < 0.4 ? 0x8d99a2 : 0xb0a696 });
    }
  }
  instanced(bladeGeo, reedMat, reeds, detail, false);
  instanced(unitCyl, new THREE.MeshStandardMaterial({ roughness: 1 }), cattails, detail, false);
  instanced(stoneGeo, rockMat, bankRocks, detail);

  /* Ciuffi d'erba alpha su prato e approdo, fuori da sentieri e acqua. */
  const tuftGeo = new THREE.PlaneGeometry(0.7, 0.46);
  tuftGeo.translate(0, 0.22, 0);
  const tuftMat = new THREE.MeshStandardMaterial({ map: leafAlphaTex, alphaTest: 0.32,
    side: THREE.DoubleSide, roughness: 1 });
  const tufts = [];
  for (let i = 0; i < 520 && tufts.length < 270; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 10;
    const x = -34 + Math.cos(a) * rr * 1.15, z = 34 + Math.sin(a) * rr * 0.72;
    let nearRiver = false;
    for (let k = 0; k <= 12; k++) {
      const p = curve.getPoint(k / 12);
      if (Math.hypot(x - p.x, z - p.z) < 2.6) { nearRiver = true; break; }
    }
    if (nearRiver || Math.hypot(x + 36.5, z - 35.5) < 3.4) continue;
    tufts.push({ x, y: 0.02, z, ry: rnd() * Math.PI, s: 0.55 + rnd() * 0.6,
      color: [0xffffff, 0xd8e4c4, 0xb9cba4][rnd() * 3 | 0] });
  }
  instanced(tuftGeo, tuftMat, tufts, detail, false);

  /* Alberi di sponda: corteccia, rami e chiome scure spostate dal
     rumore, stesse posizioni/blocker di prima. */
  const canopyGeo = new THREE.SphereGeometry(1, 26, 18);
  { const p = canopyGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
      v.multiplyScalar(0.82 + fbm(v.x * 1.7 + 6, v.y * 1.7 + v.z) * 0.46);
      p.setXYZ(i, v.x, v.y * 0.78, v.z); }
    canopyGeo.computeVertexNormals(); }
  const trunks = [], branches = [], canopies = [];
  for (const [x, z] of [[-40.5, 33.5], [-39.5, 38.5], [-25.8, 31.5], [-24.8, 37.5]]) {
    trunks.push({ x, y: 0.75, z, sx: 0.22, sy: 1.5, sz: 0.22, rz: (rnd() - 0.5) * 0.07 });
    for (let b = 0; b < 5; b++) {
      const a = b / 5 * Math.PI * 2 + rnd() * 0.5;
      branches.push({ x: x + Math.cos(a) * 0.38, y: 1.5 + rnd() * 0.3,
        z: z + Math.sin(a) * 0.38, rz: Math.cos(a) * 0.85, rx: -Math.sin(a) * 0.85,
        sx: 0.065, sy: 1.05, sz: 0.065 });
    }
    for (const [ox, oy, oz, r] of [[0, 2.2, 0, 1.18], [-0.72, 1.85, 0.28, 0.82],
        [0.72, 1.9, -0.22, 0.86], [0.08, 2.75, 0.32, 0.7], [-0.36, 2.48, -0.46, 0.62],
        [0.46, 2.4, 0.5, 0.58], [0, 2.0, -0.68, 0.66]]) {
      canopies.push({ x: x + ox, y: oy, z: z + oz, ry: rnd() * 6.3, s: r,
        color: [0xffffff, 0xdfe8d2, 0xc9d8ba][rnd() * 3 | 0] });
    }
    block(x, z, 0.5, 0.5);
  }
  instanced(new THREE.CylinderGeometry(0.72, 1, 1, 11), barkMat, trunks);
  instanced(unitCyl, barkMat, branches);
  instanced(canopyGeo, leafMat, canopies);

  instanced(unitCyl, ironMat, lampPosts);
  instanced(new THREE.SphereGeometry(1, 12, 9), glassMat, lampGlass, group, false);
  instanced(new THREE.ConeGeometry(1, 1, 10), ironMat, lampCaps);

  animated.push({ obj: detail, kind: 'riverLod', centerX: -32, centerZ: 33, radius: 50 });
  window.__mwFiume = { version: 'v6.22', group: group, detail: detail, river: river, banks: banks, uniforms: [riverUniforms] };
  return group;
};
