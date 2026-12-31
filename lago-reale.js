/* v6.20 Lago delle Stelle realistico (Giuseppe: cascata v6.19 approvata,
   ora adatta tutto il lago). Sostituisce SOLO la scenografia del distretto
   lago in buildLakeDistrict + il blocco lago di buildDistrictGraphics:
   layout, blocker, zone, percorso, pontile camminabile, robot, ingresso,
   backend, sfide e Capodanno invariati. La cascata approvata
   (cascata-reale.js) NON viene toccata.
   Texture fotografiche PBR Poly Haven CC0 gia' in cascata-assets.js
   (rock_face_03, forest_ground_04, grass_ground, wood_planks); sabbia,
   corteccia, foglie alpha e shader acqua originali Muse&Giuse.
   Nessuna luce nuova: lanterne solo emissive. Vegetazione/rocce/pontile
   instanziati; dettaglio LOD entro 55 unita' dal centro lago. */
window.__mwRealLake = function (ctx) {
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
  }, 10, 10);
  const barkTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#5a4230'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 130; i++) {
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

  const groundMat = new THREE.MeshStandardMaterial({ map: tex('forest', 11, 11, true),
    normalMap: tex('forestN', 11, 11), roughness: 1, vertexColors: true, color: 0x86b878 });
  const shoreMat = new THREE.MeshStandardMaterial({ map: sandTex,
    normalMap: tex('rockN', 9, 9), roughness: 0.94, vertexColors: true });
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

  /* Sentiero ovest: lastre di roccia vera e lanterne basse in ferro. */
  const pathStones = [], lampPosts = [], lampGlass = [], lampCaps = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const taper = Math.sin(Math.min(1, t * 1.15) * Math.PI);
    const x = -12 + (-30.8 + 12) * t + Math.sin(t * Math.PI * 2) * 0.7 * taper;
    const z = 12.5 + (19 - 12.5) * t + Math.cos(t * Math.PI) * 0.5 * taper;
    pathStones.push({ x, y: 0.03, z, ry: t * 2.4 + rnd() * 0.4,
      sx: 1.25 - (i % 3) * 0.13, sy: 0.16, sz: 0.92 - (i % 3) * 0.09,
      color: i % 2 ? 0xb8a894 : 0xa89a86 });
    if (i % 4 === 0) {
      lampPosts.push({ x: x + 1.55, y: 0.34, z: z - 1.35, sx: 0.05, sy: 0.68, sz: 0.05 });
      lampGlass.push({ x: x + 1.55, y: 0.78, z: z - 1.35, s: 0.13 });
      lampCaps.push({ x: x + 1.55, y: 0.94, z: z - 1.35, sx: 0.2, sy: 0.13, sz: 0.2 });
    }
  }
  const stoneGeo = new THREE.DodecahedronGeometry(1, 1);
  { const p = stoneGeo.attributes.position, v = new THREE.Vector3(), cols = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
      v.multiplyScalar(0.86 + fbm(v.x * 2 + 4, v.z * 2) * 0.3);
      p.setXYZ(i, v.x, v.y, v.z); const s = 0.78 + fbm(v.x * 3, v.z * 3) * 0.35;
      cols.push(s, s, s); }
    stoneGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    stoneGeo.computeVertexNormals(); }
  instanced(stoneGeo, rockMat, pathStones);
  zone(-19, 11, 4.5, '🌊 Sentiero ovest: porta al Lago delle Stelle, prima geografia esplorabile fuori dalla piazza.');

  /* Prato/riva: terreno forestale fotografico con variazione di colore,
     anello di sabbia bagnata verso l'acqua. */
  const meadowGeo = new THREE.CircleGeometry(14.6, 64);
  { const p = meadowGeo.attributes.position, cols = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y) / 14.6;
      const s = 0.72 + fbm(x * 0.35 + 8, y * 0.35) * 0.5 - Math.max(0, r - 0.82) * 0.9;
      cols.push(s * 0.92, s, s * 0.82);
    }
    meadowGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); }
  const meadow = mesh(meadowGeo, groundMat, -40, 0.012, 19);
  meadow.rotation.x = -Math.PI / 2; meadow.castShadow = false;
  const shoreGeo = new THREE.RingGeometry(6.75, 9.15, 72, 3);
  { const p = shoreGeo.attributes.position, cols = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y);
      p.setZ(i, (fbm(x * 0.8, y * 0.8) - 0.5) * 0.09 + Math.max(0, r - 8.4) * 0.05);
      const wet = THREE.MathUtils.clamp(1 - (r - 6.75) / 1.15, 0, 1);
      const s = (0.82 + fbm(x * 1.4, y * 1.4) * 0.3) * (1 - wet * 0.42);
      cols.push(s, s * (1 - wet * 0.08), s * (1 - wet * 0.18));
    }
    shoreGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    shoreGeo.computeVertexNormals(); }
  const shore = mesh(shoreGeo, shoreMat, -41, 0.045, 19);
  shore.rotation.x = -Math.PI / 2; shore.scale.set(1.12, 0.82, 1); shore.castShadow = false;

  /* Acqua: shader con increspature, fresnel, riflesso sole basso e
     schiuma di riva; profondita' piu' scura al centro e verso la cascata. */
  const waterUniforms = { uTime: { value: 0 } };
  const water = new THREE.Mesh(new THREE.CircleGeometry(7.7, 64),
    new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: waterUniforms,
      vertexShader: `varying vec2 vUv; varying vec3 vWorld;
        void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.);
          vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vWorld; uniform float uTime;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){return noise(p)*.55+noise(p*2.13)*.28+noise(p*4.41)*.17;}
        void main(){
          vec2 c = vUv - .5; float r = length(c) * 2.;
          vec2 flow = vWorld.xz * .55;
          float n1 = fbm(flow + vec2(uTime*.16, uTime*.07));
          float n2 = fbm(flow * 2.6 - vec2(uTime*.11, -uTime*.19));
          vec3 normal = normalize(vec3((n1-.5)*.55 + (n2-.5)*.3, 1., (n2-.5)*.55 - (n1-.5)*.3));
          vec3 viewDir = normalize(cameraPosition - vWorld);
          float fresnel = pow(1. - max(dot(viewDir, normal), 0.), 3.);
          vec3 deep = vec3(.035,.16,.24), shallow = vec3(.10,.34,.42);
          vec3 col = mix(shallow, deep, smoothstep(.15,.95,r) * .35 + (1.-r) * .55);
          col = mix(col, vec3(.55,.66,.78), fresnel * .38);
          vec3 sunDir = normalize(vec3(-.82,.34,.12));
          vec3 halfDir = normalize(sunDir + viewDir);
          float spec = pow(max(dot(normal, halfDir), 0.), 90.);
          col += vec3(1.,.72,.42) * spec * .55;
          float sparkle = smoothstep(.86,.99, noise(vWorld.xz * 7. + uTime * 1.4));
          col += vec3(1.,.9,.75) * sparkle * .18;
          float foamBand = smoothstep(.90,.985,r) * smoothstep(.42,.78, fbm(vWorld.xz * 2.4 + uTime * .22));
          float fallFoam = smoothstep(.55,.95, -c.x * 2.) * smoothstep(.35,.8, fbm(vWorld.xz * 3.2 - uTime * .5)) * .55;
          col = mix(col, vec3(.93,.97,1.), clamp(foamBand + fallFoam, 0., .85));
          gl_FragColor = vec4(col, .94);
        }` }));
  water.rotation.x = -Math.PI / 2; water.position.set(-41, 0.09, 19);
  water.scale.set(1.12, 0.82, 1); water.renderOrder = 2; group.add(water);
  animated.push({ obj: water, kind: 'lakeShader', uniforms: [waterUniforms] });

  for (let i = -3; i <= 3; i++) {
    const hd = 5.6 - Math.abs(i) * 0.85; const lane = 1.25; const sideHd = Math.max(0.4, (hd - lane) / 2);
    block(-41 + i * 2.1, 19 - lane - sideHd, 1.15, sideHd);
    block(-41 + i * 2.1, 19 + lane + sideHd, 1.15, sideHd);
  }
  block(-38.65, 19, 0.4, 1.25);

  /* Ruscello in uscita: nastro d'acqua shader + rocce di sponda. */
  const streamPts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    streamPts.push(new THREE.Vector3(-36 + t * 10, 0.07, 25.5 + Math.sin(t * Math.PI * 1.6) * 1.6 + t * 3));
  }
  const streamCurve = new THREE.CatmullRomCurve3(streamPts);
  const streamGeo = new THREE.TubeGeometry(streamCurve, 48, 0.62, 7, false);
  streamGeo.scale(1, 0.16, 1);
  const stream = new THREE.Mesh(streamGeo, new THREE.MeshPhysicalMaterial({
    color: 0x1d5a74, roughness: 0.08, metalness: 0.02, clearcoat: 0.8,
    transparent: true, opacity: 0.92 }));
  stream.position.y = 0.045; stream.renderOrder = 2; group.add(stream);

  /* Pontile: tavole di legno fotografico, travi, pali e corrimano vero.
     Geometria/percorso identici alla v6.19. */
  const planks = [], posts = [], piles = [], rails = [];
  for (let i = 0; i < 14; i++) {
    const px = -30.55 - i * 0.58;
    const py = i < 4 ? 0.10 + i * 0.045 : 0.27;
    planks.push({ x: px, y: py, z: 19, sx: 0.56, sy: 0.13, sz: 2.05,
      ry: (rnd() - 0.5) * 0.012, color: i % 2 ? 0xe2d4c2 : 0xd4c2ac });
  }
  instanced(new THREE.BoxGeometry(1, 1, 1), woodMat, planks);
  for (const side of [-0.88, 0.88]) {
    const beam = mesh(new THREE.BoxGeometry(8.3, 0.16, 0.18), woodDarkMat, -34.35, 0.16, 19 + side);
    beam.rotation.z = 0.018;
    const rampBeam = mesh(new THREE.BoxGeometry(1.7, 0.14, 0.18), woodDarkMat, -30.35, 0.08, 19 + side);
    rampBeam.rotation.z = 0.06;
  }
  mesh(new THREE.BoxGeometry(1.15, 0.11, 2.3), woodDarkMat, -30.15, 0.055, 19);
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 9);
  for (const side of [-0.92, 0.92]) {
    rails.push({ x: -34.6, y: 0.86, z: 19 + side, rz: Math.PI / 2, sx: 0.055, sy: 6.4, sz: 0.055 });
    rails.push({ x: -34.6, y: 0.60, z: 19 + side, rz: Math.PI / 2, sx: 0.035, sy: 6.4, sz: 0.035 });
    for (let i = 0; i < 7; i++) posts.push({ x: -31.7 - i * 1.02, y: 0.44, z: 19 + side, sx: 0.065, sy: 0.98, sz: 0.065 });
    for (let i = 0; i < 4; i++) piles.push({ x: -33.2 - i * 1.45, y: -0.08, z: 19 + side * 0.82, sx: 0.1, sy: 0.85, sz: 0.1, color: 0x6e5a4a });
  }
  instanced(unitCyl, woodDarkMat, rails.concat(posts));
  instanced(unitCyl, woodDarkMat, piles);
  lampPosts.push({ x: -38.1, y: 0.62, z: 18.05, sx: 0.05, sy: 0.72, sz: 0.05 },
                 { x: -38.1, y: 0.62, z: 19.95, sx: 0.05, sy: 0.72, sz: 0.05 });
  lampGlass.push({ x: -38.1, y: 1.06, z: 18.05, s: 0.13 }, { x: -38.1, y: 1.06, z: 19.95, s: 0.13 });
  lampCaps.push({ x: -38.1, y: 1.22, z: 18.05, sx: 0.2, sy: 0.13, sz: 0.2 },
                { x: -38.1, y: 1.22, z: 19.95, sx: 0.2, sy: 0.13, sz: 0.2 });
  zone(-35.5, 19, 4.2, '🌊 Lago delle Stelle: riva e pontile veri da esplorare. La pesca arriverà solo con un sistema vero, niente pesci finti.');

  /* Cartello in legno vero, testo leggibile come prima. */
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
    g.fillText('Lago delle Stelle', w / 2, 138);
    g.font = '46px Georgia, serif'; g.fillStyle = '#d9c49a';
    g.fillText('riva · pontile · ruscello', w / 2, 228);
  }
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.encoding = THREE.sRGBEncoding; signTex.anisotropy = 8;
  const signBack = mesh(new THREE.BoxGeometry(3.6, 1.05, 0.09), woodDarkMat, -31.6, 2.0, 14.6);
  signBack.rotation.y = Math.PI / 2;
  const signBoard = mesh(new THREE.PlaneGeometry(3.6, 1.05),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.9 }), -31.54, 2.0, 14.6);
  signBoard.rotation.y = Math.PI / 2; signBoard.castShadow = false;
  instanced(unitCyl, barkMat, [{ x: -31.6, y: 0.9, z: 14.6, sx: 0.1, sy: 1.8, sz: 0.1 }]);
  block(-31.6, 14.6, 0.35, 0.35);

  /* Canne vere: lame instanziate con tife, niente cilindri verdi. */
  const bladeGeo = new THREE.PlaneGeometry(0.055, 1.25, 1, 4);
  { const p = bladeGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), t = (y + 0.625) / 1.25;
      p.setX(i, p.getX(i) * (1 - t * 0.82));
      p.setZ(i, t * t * 0.22);
    }
    bladeGeo.translate(0, 0.625, 0); bladeGeo.computeVertexNormals(); }
  const reedMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: THREE.DoubleSide });
  const reeds = [], cattails = [];
  for (let i = 0; i < 150; i++) {
    const a = rnd() * Math.PI * 2;
    if (Math.cos(a) > 0.82 && Math.abs(Math.sin(a)) < 0.42) continue; // varco pontile
    if (Math.cos(a) < -0.9 && Math.abs(Math.sin(a)) < 0.3) continue; // impatto cascata
    const rr = 7.55 + rnd() * 0.85;
    const x = -41 + Math.cos(a) * rr * 1.12, z = 19 + Math.sin(a) * rr * 0.82;
    const n = 3 + (rnd() * 4 | 0);
    for (let r = 0; r < n; r++) {
      reeds.push({ x: x + (rnd() - 0.5) * 0.42, y: 0.02, z: z + (rnd() - 0.5) * 0.42,
        ry: rnd() * Math.PI, rz: (rnd() - 0.5) * 0.16, rx: (rnd() - 0.5) * 0.1,
        sx: 0.8 + rnd() * 0.7, sy: 0.75 + rnd() * 0.75, sz: 1,
        color: [0x39542e, 0x476636, 0x2f4c2a, 0x5a7040][rnd() * 4 | 0] });
    }
    if (rnd() < 0.34) cattails.push({ x, y: 1.02 + rnd() * 0.3, z, sx: 0.045, sy: 0.34, sz: 0.045,
      rz: (rnd() - 0.5) * 0.12, color: 0x6e4a2c });
  }
  instanced(bladeGeo, reedMat, reeds, detail, false);
  instanced(unitCyl, new THREE.MeshStandardMaterial({ roughness: 1 }), cattails, detail, false);

  /* Ciuffi d'erba alpha sul prato, fuori da percorso e acqua. */
  const tuftGeo = new THREE.PlaneGeometry(0.7, 0.46);
  tuftGeo.translate(0, 0.22, 0);
  const tuftMat = new THREE.MeshStandardMaterial({ map: leafAlphaTex, alphaTest: 0.32,
    side: THREE.DoubleSide, roughness: 1 });
  const tufts = [];
  for (let i = 0; i < 620 && tufts.length < 460; i++) {
    const a = rnd() * Math.PI * 2, rr = 8.6 + rnd() * 5.4;
    const x = -40 + Math.cos(a) * rr, z = 19 + Math.sin(a) * rr * 0.92;
    const dLake = Math.hypot((x + 41) / 1.12, (z - 19) / 0.82);
    if (dLake < 8.7 || (Math.abs(z - 19) < 1.9 && x > -34)) continue;
    tufts.push({ x, y: 0.02, z, ry: rnd() * Math.PI, s: 0.75 + rnd() * 0.9,
      color: [0xffffff, 0xd8e4c4, 0xb9cba4][rnd() * 3 | 0] });
  }
  instanced(tuftGeo, tuftMat, tufts, detail, false);

  /* Rocce di riva bagnate, stessa roccia fotografica della cascata. */
  const shoreRocks = [];
  for (let i = 0; i < 86; i++) {
    const a = rnd() * Math.PI * 2;
    if (Math.cos(a) > 0.84 && Math.abs(Math.sin(a)) < 0.4) continue;
    const rr = 7.7 + rnd() * 1.15;
    const s = 0.16 + Math.pow(rnd(), 2) * 0.62;
    shoreRocks.push({ x: -41 + Math.cos(a) * rr * 1.12, y: s * 0.32, z: 19 + Math.sin(a) * rr * 0.82,
      ry: rnd() * 6.3, rx: rnd() * 0.7, sx: s * (0.9 + rnd() * 0.7), sy: s * 0.72, sz: s,
      color: rnd() < 0.4 ? 0x8d99a2 : 0xb0a696 });
  }
  for (let i = 0; i < 18; i++) {
    const p = streamCurve.getPoint(i / 17);
    shoreRocks.push({ x: p.x + (rnd() - 0.5) * 1.7, y: 0.1, z: p.z + (rnd() - 0.5) * 1.7,
      ry: rnd() * 6.3, s: 0.18 + rnd() * 0.3, sy: 0.16 + rnd() * 0.2, color: 0xa79c8c });
  }
  instanced(stoneGeo, rockMat, shoreRocks, detail);

  /* Ninfee con intaglio e fiori veri, posizioni come prima + dettaglio. */
  const padGeo = new THREE.CircleGeometry(0.55, 18, 0.42, Math.PI * 2 - 0.84);
  padGeo.rotateX(-Math.PI / 2);
  const padMat = new THREE.MeshStandardMaterial({ color: 0x4d7a44,
    roughness: 0.5, side: THREE.DoubleSide });
  const pads = [], flowers = [], centers = [];
  const padSpots = [[-44, 16.5], [-39, 21.5], [-43.5, 21], [-37.5, 16.8],
    [-45.5, 19.8], [-38.6, 15.9], [-42.8, 14.9], [-39.8, 22.6], [-45.8, 17.4], [-37.9, 21.9]];
  for (const [x, z] of padSpots) {
    const n = 2 + (rnd() * 3 | 0);
    for (let i = 0; i < n; i++) {
      const px = x + (rnd() - 0.5) * 1.15, pz = z + (rnd() - 0.5) * 0.95;
      pads.push({ x: px, y: 0.115, z: pz, ry: rnd() * 6.3, s: 0.5 + rnd() * 0.55,
        color: [0xffffff, 0xdce8cc, 0xc4d8ae][rnd() * 3 | 0] });
      if (rnd() < 0.4) {
        flowers.push({ x: px + 0.16, y: 0.17, z: pz, sx: 0.15, sy: 0.09, sz: 0.15, color: 0xe3a7bf });
        centers.push({ x: px + 0.16, y: 0.24, z: pz, s: 0.05, color: 0xf2d38a });
      }
    }
  }
  instanced(padGeo, padMat, pads, detail, false);
  instanced(new THREE.SphereGeometry(1, 10, 7), new THREE.MeshStandardMaterial({ roughness: 0.7 }), flowers, detail, false);
  instanced(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.7 }), centers, detail, false);

  /* Alberi: tronchi in corteccia, rami e chiome scure spostate dal rumore,
     stesse posizioni/blocker di prima. Niente sfere menta. */
  const canopyGeo = new THREE.SphereGeometry(1, 26, 18);
  { const p = canopyGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
      v.multiplyScalar(0.82 + fbm(v.x * 1.7 + 6, v.y * 1.7 + v.z) * 0.46);
      p.setXYZ(i, v.x, v.y * 0.78, v.z); }
    canopyGeo.computeVertexNormals(); }
  const trunks = [], branches = [], canopies = [];
  for (const [x, z, s] of [[-49, 10, 1.25], [-48.5, 27, 1.1], [-33, 9.5, 1.0], [-35.2, 29.8, 1.15], [-46, 30.5, 0.95]]) {
    trunks.push({ x, y: 0.85 * s, z, sx: 0.24 * s, sy: 1.7 * s, sz: 0.24 * s, rz: (rnd() - 0.5) * 0.07 });
    for (let b = 0; b < 5; b++) {
      const a = b / 5 * Math.PI * 2 + rnd() * 0.5;
      branches.push({ x: x + Math.cos(a) * 0.42 * s, y: (1.65 + rnd() * 0.35) * s,
        z: z + Math.sin(a) * 0.42 * s, rz: Math.cos(a) * 0.85, rx: -Math.sin(a) * 0.85,
        sx: 0.07 * s, sy: 1.15 * s, sz: 0.07 * s });
    }
    for (const [ox, oy, oz, r] of [[0, 2.45, 0, 1.3], [-0.8, 2.05, 0.3, 0.9], [0.8, 2.1, -0.25, 0.95],
        [0.1, 3.05, 0.35, 0.78], [-0.4, 2.75, -0.5, 0.68], [0.5, 2.65, 0.55, 0.64], [0, 2.2, -0.75, 0.72]]) {
      canopies.push({ x: x + ox * s, y: oy * s, z: z + oz * s, ry: rnd() * 6.3,
        s: r * s, color: [0xffffff, 0xdfe8d2, 0xc9d8ba][rnd() * 3 | 0] });
    }
    block(x, z, 0.55 * s, 0.55 * s);
  }
  instanced(new THREE.CylinderGeometry(0.72, 1, 1, 11), barkMat, trunks);
  instanced(unitCyl, barkMat, branches);
  instanced(canopyGeo, leafMat, canopies);

  /* Colline dietro il lago: roccia/verde spostati, neve solo in quota.
     Stesse posizioni v6.19, niente cupole viola. */
  for (const [x, z, r, h] of [[-70, 8, 9, 7], [-72, 20, 11, 9], [-69, 31, 8, 6]]) {
    const hillGeo = new THREE.SphereGeometry(r, 42, 26);
    const p = hillGeo.attributes.position, cols = [], v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = fbm(v.x * 0.16 + x, v.z * 0.16 + v.y * 0.1);
      v.multiplyScalar(0.9 + n * 0.24);
      p.setXYZ(i, v.x, v.y, v.z);
      const snow = THREE.MathUtils.clamp((v.y / r - 0.52) * 2.4, 0, 1);
      const green = 0.5 + n * 0.55;
      cols.push(green * (0.62 + snow * 0.85), green * (0.78 + snow * 0.62), green * (0.5 + snow * 1.05));
    }
    hillGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    hillGeo.computeVertexNormals();
    const hill = mesh(hillGeo, new THREE.MeshStandardMaterial({ map: tex('forest', 6, 6, true),
      normalMap: tex('forestN', 6, 6), roughness: 1, vertexColors: true }), x, -0.3, z);
    hill.scale.set(1.25, h / r, 0.9); hill.castShadow = false;
  }

  /* Panchine vista lago in legno vero con gambe in ferro. */
  const benchSlats = [], benchLegs = [];
  for (const [x, z, ry] of [[-32.6, 22.6, Math.PI / 2], [-36, 12.2, 0.5]]) {
    for (let i = 0; i < 3; i++) {
      benchSlats.push({ x: x + Math.sin(ry) * (i - 1) * 0.2, y: 0.48, z: z + Math.cos(ry) * (i - 1) * 0.2,
        ry, sx: 2.05, sy: 0.09, sz: 0.16, color: i % 2 ? 0xe2d4c2 : 0xd4c2ac });
    }
    for (const e of [-0.85, 0.85]) {
      benchLegs.push({ x: x + Math.cos(ry) * e, y: 0.22, z: z - Math.sin(ry) * e,
        ry, sx: 0.09, sy: 0.44, sz: 0.52 });
    }
    block(x, z, 0.75, 0.45);
  }
  instanced(new THREE.BoxGeometry(1, 1, 1), woodMat, benchSlats);
  instanced(new THREE.BoxGeometry(1, 1, 1), ironMat, benchLegs);

  /* Dettaglio distretto prima in buildDistrictGraphics: lanterne riva,
     cassa e barile al cartello, stessi blocker. */
  for (const [x, z] of [[-33.2, 12.6], [-36.8, 26.4], [-45.5, 11.8]]) {
    lampPosts.push({ x, y: 0.5, z, sx: 0.055, sy: 1.0, sz: 0.055 });
    lampGlass.push({ x, y: 1.12, z, s: 0.14 });
    lampCaps.push({ x, y: 1.3, z, sx: 0.21, sy: 0.14, sz: 0.21 });
    block(x, z, 0.28, 0.28);
  }
  const crate = mesh(new THREE.BoxGeometry(0.95, 0.8, 0.95), woodMat, -32.6, 0.4, 16.2);
  crate.rotation.y = 0.35;
  const barrel = mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.9, 14), woodDarkMat, -31.6, 0.45, 16.9);
  for (const y of [0.18, 0.72]) {
    const ring = mesh(new THREE.TorusGeometry(0.385, 0.025, 6, 20), ironMat, -31.6, y, 16.9);
    ring.rotation.x = Math.PI / 2;
  }
  block(-32.2, 16.5, 0.95, 0.7);

  instanced(unitCyl, ironMat, lampPosts);
  instanced(new THREE.SphereGeometry(1, 12, 9), glassMat, lampGlass, group, false);
  instanced(new THREE.ConeGeometry(1, 1, 10), ironMat, lampCaps);

  animated.push({ obj: detail, kind: 'riverLod', centerX: -40, centerZ: 19, radius: 55 });
  window.__mwLago = { version: 'v6.20', group: group, detail: detail, uniforms: [waterUniforms] };
  return group;
};
