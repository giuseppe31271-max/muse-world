/* v6.23 Mare, Spiaggia, Approdo/porto, lungomare/passerella, Ruota e
   Faro realistici (Giuseppe: fiume arrivi al mare e fai il mare;
   regola: trasformare solo quello che c'è, niente aggiungere/togliere).
   Stessi elementi, posizioni, layout, blocker, zone, percorso, robot,
   ingresso, backend, sfide e Capodanno di buildSeaExpansion; cambiano
   solo materiali/geometrie. Unica continuità nuova: foce fiume->mare
   che sostituisce la vecchia riga/striscia blu alla fine del fiume.
   Cascata v6.19, lago v6.20 e fiume v6.22 non alterati salvo foce.
   Texture fotografiche PBR Poly Haven CC0 gia' in cascata-assets.js
   (rock_face_03, forest_ground_04, grass_ground, wood_planks); sabbia,
   corteccia, tessuti, cartelli e shader mare/foce originali Muse&Giuse.
   Nessuna luce nuova: lampade solo emissive. Dettaglio LOD entro
   46 unita' dal centro mare. */
window.__mwRealSea = function (ctx) {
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
    g.fillStyle = '#bda37c'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 6500; i++) {
      const v = rnd();
      g.fillStyle = v < 0.5 ? 'rgba(96,76,50,.32)' : (v < 0.86 ? 'rgba(238,222,188,.42)' : 'rgba(74,68,60,.36)');
      g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    for (let i = 0; i < 70; i++) {
      g.fillStyle = 'rgba(105,94,80,.5)';
      g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 2 + rnd() * 4, 1.5 + rnd() * 2.5, rnd() * 3, 0, 7); g.fill();
    }
  }, 14, 14);
  const barkTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#6a5138'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 120; i++) {
      const y = rnd() * s;
      g.strokeStyle = rnd() < 0.5 ? 'rgba(42,30,20,.55)' : 'rgba(150,118,84,.5)';
      g.lineWidth = 1 + rnd() * 3;
      g.beginPath(); g.moveTo(-8, y);
      g.bezierCurveTo(s * 0.35, y + (rnd() - 0.5) * 14, s * 0.7, y + (rnd() - 0.5) * 14, s + 8, y + (rnd() - 0.5) * 8);
      g.stroke();
    }
  }, 2, 3);
  const plasterTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 4200; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(150,132,104,.18)' : 'rgba(255,250,238,.22)';
      g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 3, 1 + rnd() * 3);
    }
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = 'rgba(120,104,80,.16)'; g.lineWidth = 1;
      const x = rnd() * s; g.beginPath(); g.moveTo(x, rnd() * s); g.lineTo(x + (rnd() - 0.5) * 24, rnd() * s); g.stroke();
    }
  }, 3, 3);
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

  /* v6.31 fronda palma: nervatura centrale e foglioline alpha,
     originale Muse&Giuse; stessa geometria/posizioni palme. */
  const frondTex = canvasTex(256, (g, s) => {
    g.clearRect(0, 0, s, s);
    g.strokeStyle = '#4a5a34'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(4, s / 2); g.quadraticCurveTo(s / 2, s / 2 - 14, s - 4, s / 2 + 18); g.stroke();
    for (let i = 0; i < 64; i++) {
      const t = i / 63, x = 8 + t * (s - 18);
      const y = s / 2 - 14 * Math.sin(t * Math.PI) + 18 * t * t;
      const len = (34 + Math.sin(t * Math.PI) * 58) * (1 - t * 0.35);
      for (const side of [-1, 1]) {
        const grd = g.createLinearGradient(x, y, x + 16, y + side * len);
        grd.addColorStop(0, '#2c5c34'); grd.addColorStop(1, '#5d8a4c');
        g.strokeStyle = grd; g.lineWidth = 3.2 - t * 1.2;
        g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + 12, y + side * len * 0.55, x + 22 + t * 10, y + side * len);
        g.stroke();
      }
    }
  }, 1, 1);

  const groundMat = new THREE.MeshStandardMaterial({ map: tex('forest', 12, 12, true),
    normalMap: tex('forestN', 12, 12), roughness: 1, vertexColors: true, color: 0x2e4c2a }); // v6.25 tinta profonda, niente striscia menta
  const sandMat = new THREE.MeshStandardMaterial({ map: sandTex,
    normalMap: tex('rockN', 14, 14), roughness: 0.94, vertexColors: true, color: 0xc7ab7f });
  const rockMat = new THREE.MeshStandardMaterial({ map: tex('rock', 2, 2, true),
    normalMap: tex('rockN', 2, 2), roughnessMap: tex('rockR', 2, 2),
    roughness: 0.92, vertexColors: true });
  const rockInstMat = rockMat.clone(); rockInstMat.vertexColors = false;
  const sandInstMat = sandMat.clone(); sandInstMat.vertexColors = false;
  const stoneMat = new THREE.MeshStandardMaterial({ map: tex('rock', 5, 5, true),
    normalMap: tex('rockN', 5, 5), roughness: 0.94, color: 0xcabfa8 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex('wood', 1, 1, true),
    normalMap: tex('woodN', 1, 1), roughness: 0.86, color: 0xd9c8b8 });
  const woodDarkMat = new THREE.MeshStandardMaterial({ map: tex('wood', 1, 1, true),
    normalMap: tex('woodN', 1, 1), roughness: 0.9, color: 0x9a7d68 });
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ map: broadleafTex,
    bumpMap: broadleafTex, bumpScale: 0.1, roughness: 1, side: THREE.DoubleSide }); // v6.31 cupole isola foglie vere
  const palmMat = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.32,
    roughness: 1, side: THREE.DoubleSide }); // v6.31 fronde palma alpha
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2e3138, roughness: 0.5, metalness: 0.75 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xb08d4f, roughness: 0.38, metalness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0,
    emissive: 0xffb84d, emissiveIntensity: 0.85, roughness: 0.25 });
  const windowMat = new THREE.MeshStandardMaterial({ color: 0x7fa8bc,
    emissive: 0x9fd8ff, emissiveIntensity: 0.15, roughness: 0.15, metalness: 0.1 });
  const plasterMat = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.92 });
  const coralMat = new THREE.MeshStandardMaterial({ map: plasterTex, color: 0xc97a5c, roughness: 0.92 });
  const painted = (c, rough) => new THREE.MeshStandardMaterial({ color: c, roughness: rough || 0.62, metalness: 0.08 });
  const fabric = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.96, side: THREE.DoubleSide });

  const dummy = new THREE.Object3D();
  function instanced(geo, mat, items, parent, shadows) {
    if (!items.length) return null;
    const m = new THREE.InstancedMesh(geo, mat.clone(), items.length) // clone: programmi istanziati isolati (r128);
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
  function box(x, y, z, w, h, d, mat, parent, ry) {
    const m = mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
    if (ry) m.rotation.y = ry; return m;
  }
  function cyl(x, y, z, rT, rB, h, mat, seg, parent) {
    return mesh(new THREE.CylinderGeometry(rT, rB, h, seg || 14), mat, x, y, z, parent);
  }
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  const stoneGeo = new THREE.DodecahedronGeometry(1, 1);
  { const p = stoneGeo.attributes.position, v = new THREE.Vector3(), cols = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
      v.multiplyScalar(0.86 + fbm(v.x * 2 + 4, v.z * 2) * 0.3);
      p.setXYZ(i, v.x, v.y, v.z); const s = 0.78 + fbm(v.x * 3, v.z * 3) * 0.35;
      cols.push(s, s, s); }
    stoneGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    stoneGeo.computeVertexNormals(); }

  /* Cartello in legno vero, stesso testo/posizione/dimensione. */
  function signReal(x, y, z, w, h, text, sub, ry) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
    const g = c.getContext('2d'), W = c.width, H = c.height;
    g.fillStyle = '#4a3826'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,230,190,.07)' : 'rgba(0,0,0,.14)';
      g.fillRect(0, i * H / 4, W, H / 4);
      g.fillStyle = 'rgba(20,12,6,.65)'; g.fillRect(0, i * H / 4, W, 3);
    }
    g.strokeStyle = '#d9c49a'; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, H - 28);
    g.fillStyle = '#f4e7c8'; g.textAlign = 'center';
    g.font = 'bold ' + Math.round(H * 0.34) + 'px Georgia, serif';
    g.fillText(text.replace(/^[^\wÀ-ÿ]+/, ''), W / 2, H * 0.46);
    g.font = Math.round(H * 0.19) + 'px Georgia, serif'; g.fillStyle = '#d9c49a';
    g.fillText(sub, W / 2, H * 0.76);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
    const back = box(x, y, z, w, h, 0.09, woodDarkMat, group, ry);
    const board = mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }),
      x + Math.sin(ry) * 0.06, y, z + Math.cos(ry) * 0.06);
    board.rotation.y = ry; board.castShadow = false;
    return back;
  }
  function directionalReal(x, z, ry, text, sub, w, h) {
    const px = x - Math.sin(ry) * 0.09, pz = z - Math.cos(ry) * 0.09;
    cyl(px, 0.95, pz, 0.07, 0.09, 1.9, barkMat, 10);
    mesh(new THREE.SphereGeometry(0.11, 10, 8), brassMat, px, 1.98, pz);
    signReal(x, 1.55, z, w, h, text, sub, ry);
    block(x, z, 0.32, 0.32);
  }
  const lampPosts = [], lampGlass = [], lampCaps = [];
  function lamp(x, z, hgt) {
    lampPosts.push({ x, y: hgt / 2, z, sx: 0.055, sy: hgt, sz: 0.055 });
    lampGlass.push({ x, y: hgt + 0.18, z, s: 0.16 });
    lampCaps.push({ x, y: hgt + 0.38, z, sx: 0.24, sy: 0.16, sz: 0.24 });
    block(x, z, 0.3, 0.3);
  }

  /* Terreno esistente: prato dune nord, sabbia ampia, dune morbide.
     Stesse posizioni/scale, superfici PBR con variazione e bagnato
     verso la battigia. */
  function groundPlane(w, d, seg, mat, x, y, z, wetDir, northBlend) {
    const geo = new THREE.PlaneGeometry(w, d, seg, Math.max(4, Math.round(seg * d / w)));
    const p = geo.attributes.position, cols = [];
    for (let i = 0; i < p.count; i++) {
      let lx = p.getX(i), ly = p.getY(i);
      // v6.25: bordo nord irregolare e scurito verso prato/fiume,
      // niente taglio diritto pallido attraverso foce e sentiero.
      let edgeK = 1;
      if (northBlend) {
        const nk = THREE.MathUtils.clamp((ly - (d / 2 - 1.9)) / 1.9, 0, 1);
        const wk = THREE.MathUtils.clamp((-lx - (w / 2 - 3.2)) / 3.2, 0, 1);
        ly += (fbm(lx * 0.22 + x, z) - 0.5) * 2.2 * nk * nk;
        lx += (fbm(ly * 0.3, x) - 0.5) * 1.6 * wk * wk;
        p.setX(i, lx); p.setY(i, ly);
        edgeK = 1 - Math.max(nk, wk) * 0.68;
      }
      p.setZ(i, (fbm(lx * 0.35 + x, ly * 0.35 + z) - 0.5) * 0.06);
      let s = (0.58 + fbm(lx * 0.5 + x, ly * 0.5 + z) * 0.26) * edgeK;
      if (wetDir) { // ly negativo = lato mare (z crescente dopo rotazione)
        const wet = THREE.MathUtils.clamp((-ly / d + 0.5 - 0.55) * 2.4, 0, 1);
        s *= 1 - wet * 0.34;
        cols.push(s, s * (1 - wet * 0.05), s * (1 - wet * 0.12));
      } else cols.push(s * 0.92, s, s * 0.82);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    const m = mesh(geo, mat, x, y, z);
    m.rotation.x = -Math.PI / 2; m.castShadow = false; return m;
  }
  groundPlane(68, 6.5, 44, groundMat, -5, 0.02, 44.6, false, true); // v6.25 copre fascia ovest foce
  groundPlane(68, 12.5, 48, sandMat, -5, 0.035, 50.6, true, true);
  groundPlane(54, 5.6, 36, sandMat, 48, 0.035, 72.6, true);
  const sandEast = groundPlane(4.4, 26, 10, sandMat, 22.7, 0.04, 62, false);
  sandEast.rotation.z = 0;
  const duneGeo = new THREE.SphereGeometry(1, 24, 14);
  { const p = duneGeo.attributes.position, v = new THREE.Vector3(), cols = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
      v.multiplyScalar(0.9 + fbm(v.x * 2.2, v.z * 2.2) * 0.22);
      p.setXYZ(i, v.x, v.y, v.z); const s = 0.84 + fbm(v.x * 3, v.z * 3) * 0.28;
      cols.push(s, s * 0.98, s * 0.92); }
    duneGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    duneGeo.computeVertexNormals(); }
  /* v6.28 Giuseppe: niente zolle di sabbia ovali in Reale (screenshot
     Motorola: dune fuori posto vicino a lungomare/edifici). Restano
     prato dune e sabbia piani collegati; dune classiche intatte in
     app.js per la modalità Classico. duneGeo resta per le isole. */

  /* Sentiero dall'approdo e lungomare: stesse pietre/posizioni,
     lastre di roccia vera; le pietre sul varco foce restano il
     passaggio esistente sopra l'acqua. */
  const trailPts = [[-36.5, 38.5], [-33.5, 41], [-30.5, 43.4], [-27.5, 45.6], [-25, 46.9]];
  const trailStones = [];
  for (let seg = 0; seg < trailPts.length - 1; seg++) {
    const [ax, az] = trailPts[seg]; const [bx, bz] = trailPts[seg + 1];
    for (let i = 0; i < 5; i++) {
      const t = i / 5;
      trailStones.push({ x: ax + (bx - ax) * t + Math.sin((seg * 5 + i) * 1.9) * 0.24, y: 0.03,
        z: az + (bz - az) * t, ry: (seg * 5 + i) * 0.65,
        sx: 1.0 - ((seg + i) % 3) * 0.07, sy: 0.085, sz: (1.05 - ((seg + i) % 3) * 0.07) * 0.78,
        color: (seg + i) % 2 ? 0xb8a894 : 0xa89a86 });
    }
  }
  instanced(stoneGeo, rockInstMat, trailStones);
  box(-1.5, 0.06, 46.9, 50, 0.09, 1.9, stoneMat);
  const joints = [];
  for (let i = 0; i < 34; i++) joints.push({ x: -25.5 + i * 1.48, y: 0.115, z: 46.9, sx: 0.09, sy: 0.02, sz: 1.8, color: 0x8a7a66 });
  instanced(unitBox, stoneMat, joints, group, false);
  for (const [x, z] of [[-32.5, 40.2], [-28.8, 44.2]]) lamp(x, z, 1.1);
  directionalReal(-35.7, 42.9, -2.2, '🏖️ Spiaggia', 'sentiero a sud-est', 2.6, 0.75);
  signReal(-26.8, 1.9, 45.3, 3.4, 1.05, '🏖️ Spiaggia delle Stelle', 'lungomare · pontile · approdo', -2.35);
  cyl(-26.8, 0.85, 45.3, 0.09, 0.12, 1.7, barkMat, 10); block(-26.8, 45.3, 0.35, 0.35);
  zone(-22, 48.5, 5, '🏖️ Spiaggia delle Stelle: lungomare e sabbia a sud del fiume, per passeggiare e incontrarsi.');

  /* Mare unico a L esistente, shader onde/schiuma/riflessi con
     coordinate mondo: battigia ovest z=54.9, costa est x=20.5,
     spiaggia sud z=75. Niente strisce basse/schiuma piatte vecchie:
     la schiuma vive nello shader lungo le stesse battigie. */
  const seaUniforms = { uTime: { value: 0 } };
  const seaShape = new THREE.Shape();
  const seaPts = [[-62, 54.9], [20.5, 54.9], [20.5, 75], [94, 75], [94, 118], [-62, 118]];
  seaPts.forEach(([px, pz], i) => { if (i === 0) seaShape.moveTo(px, -pz); else seaShape.lineTo(px, -pz); });
  seaShape.closePath();
  const sea = new THREE.Mesh(new THREE.ShapeGeometry(seaShape),
    new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: seaUniforms,
      vertexShader: `varying vec3 vWorld;
        void main(){ vec4 wp = modelMatrix * vec4(position, 1.);
          vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `varying vec3 vWorld; uniform float uTime;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){return noise(p)*.55+noise(p*2.13)*.28+noise(p*4.41)*.17;}
        void main(){
          vec2 p = vWorld.xz;
          float n1 = fbm(p * .32 + vec2(uTime * .05, -uTime * .11));
          float n2 = fbm(p * .85 + vec2(-uTime * .07, -uTime * .16));
          float wave = sin(p.y * 1.15 - uTime * 1.25 + n1 * 4.2) * .5 + .5;
          vec3 normal = normalize(vec3((n1-.5)*.55 + (wave-.5)*.12, 1., (n2-.5)*.55));
          vec3 viewDir = normalize(cameraPosition - vWorld);
          float fresnel = pow(1. - max(dot(viewDir, normal), 0.), 3.);
          float shoreW = p.y - 54.9;
          float shoreE = 20.5 - p.x;
          float shoreS = p.y - 75.;
          float shore = 1e5;
          if (p.x < 20.5 && p.y < 75.) shore = min(shoreW, shoreE + 8.);
          else if (p.y >= 75.) shore = shoreS;
          float shallowF = 1. - clamp(shore / 7., 0., 1.);
          vec3 deep = vec3(.008,.10,.22), mid = vec3(.02,.24,.40), shallow = vec3(.07,.42,.52);
          vec3 col = mix(deep, mid, n1 * .6 + wave * .18);
          col = mix(col, shallow, shallowF * .72);
          col = mix(col, vec3(.40,.52,.68), fresnel * .26);
          vec3 sunDir = normalize(vec3(-.82,.34,.12));
          vec3 halfDir = normalize(sunDir + viewDir);
          col += vec3(1.,.72,.42) * pow(max(dot(normal, halfDir), 0.), 110.) * .6;
          float foamBand = (1. - smoothstep(.12,1.15,shore)) *
            smoothstep(.34,.78, fbm(vec2(p.x * 1.4, p.y * 1.4 - uTime * .55)) + sin(shore * 5.2 - uTime * 1.6) * .18);
          float caps = smoothstep(.78,.97, fbm(p * .7 + vec2(3.1, -uTime * .22))) * .12;
          col = mix(col, vec3(.94,.98,1.), clamp(foamBand * .9 + caps, 0., .92));
          gl_FragColor = vec4(col, .97);
        }` }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.09, 0);
  sea.receiveShadow = true; sea.renderOrder = 2; group.add(sea);
  animated.push({ obj: sea, kind: 'lakeShader', uniforms: [seaUniforms] });

  /* Foce: il fiume esistente finiva a (-31.4,41.2) con la riga blu.
     Ora lo stesso nastro continua, si allarga e si mescola al mare
     a ovest del faro, con sponde di sabbia bagnata. Il sentiero
     esistente lo attraversa sulle sue pietre; acqua bloccata ai lati. */
  /* v6.24: la foce parte sovrapposta al fiume (da z 39.6, stessa
     larghezza/colore del nastro fiume) così non resta il taglio
     diritto del vecchio pezzo di fiume/riga blu alla giunzione. */
  const mouthPts = [[-30.9, 39.6], [-31.35, 41.6], [-31.2, 44.2], [-30.4, 47.4], [-29.4, 50.6], [-28.6, 53.6], [-28.2, 56.4]];
  const mouthCurve = new THREE.CatmullRomCurve3(mouthPts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  function mouthRibbon(w0, w1, y, wet) {
    const pos = [], uv = [], cols = [], idx = [], segs = 64;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, p = mouthCurve.getPoint(t), tan = mouthCurve.getTangent(t);
      const nx = -tan.z, nz = tan.x, width = w0 + (w1 - w0) * t * t;
      for (const side of [-1, -0.5, 0, 0.5, 1]) {
        const w = side * width / 2;
        pos.push(p.x + nx * w, y - (wet ? Math.max(0, 1 - Math.abs(side)) * 0.03 : 0), p.z + nz * w);
        uv.push(side * 0.5 + 0.5, t * 7);
        const s = wet ? (0.6 + Math.abs(side) * 0.4) * (0.85 + fbm(p.x * 1.3, p.z * 1.3) * 0.25) : 1;
        cols.push(s, s * 0.97, s * 0.9);
      }
      if (i < segs) for (let k = 0; k < 4; k++) {
        const a = i * 5 + k, b = a + 5;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  }
  const mouthBankMat = sandMat.clone(); mouthBankMat.side = THREE.DoubleSide;
  const mouthBanks = mesh(mouthRibbon(3.9, 7.6, 0.055, true), mouthBankMat, 0, 0, 0);
  mouthBanks.castShadow = false;
  const mouthUniforms = { uTime: { value: 0 } };
  const mouth = new THREE.Mesh(mouthRibbon(2.85, 6.4, 0.108, false),
    new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: mouthUniforms,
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
          vec3 riverCol = mix(vec3(.03,.22,.34), vec3(.10,.48,.58), edge * .55 + n1 * .25);
          vec3 seaCol = mix(vec3(.015,.16,.28), vec3(.06,.38,.48), edge * .55 + n1 * .25);
          vec3 col = mix(riverCol, seaCol, smoothstep(.08,.55,vUv.y / 7.));
          col = mix(col, vec3(.55,.66,.78), fresnel * .36);
          vec3 sunDir = normalize(vec3(-.82,.34,.12));
          vec3 halfDir = normalize(sunDir + viewDir);
          col += vec3(1.,.72,.42) * pow(max(dot(normal, halfDir), 0.), 90.) * .55;
          float foam = smoothstep(.78,.98,edge) * smoothstep(.4,.8, fbm(vec2(vUv.x * 6., vUv.y * 4. - uTime * 1.2)));
          float mixSea = smoothstep(.72,1.,vUv.y / 7.) * smoothstep(.45,.85, fbm(vec2(vUv.x * 5., vUv.y * 2. - uTime * .8)));
          col = mix(col, vec3(.93,.97,1.), clamp(foam + mixSea * .55, 0., .85));
          gl_FragColor = vec4(col, .97);
        }` }));
  mouth.renderOrder = 2; group.add(mouth);
  animated.push({ obj: mouth, kind: 'lakeShader', uniforms: [mouthUniforms] });
  /* v6.24: niente blocker unico sulla foce (chiudeva il sentiero
     approdo->spiaggia, Giuseppe doveva fare tutto il giro): due
     blocker ai lati dell'attraversamento sulle pietre esistenti,
     varco libero lungo il sentiero, acqua bloccata ai lati. */
  block(-32.4, 44.2, 0.85, 0.85);
  block(-30.0, 41.6, 0.85, 0.85);
  block(-29.7, 48.6, 1.7, 2.4);
  block(-28.8, 52.8, 2.1, 2.2);
  zone(-29.5, 50.5, 4.6, '🌊 Foce del Fiume: l’acqua del Lago delle Stelle arriva al mare, a ovest del faro.');

  /* Isole esistenti in lontananza: stessa forma/posizione, sabbia
     bagnata, cupole verdi materiche, palme vere, rocce e faro. */
  const palmFronds = [], palmTrunks = [], palmCoconuts = [];
  function palm(x, z, lean, baseY) {
    const y0 = baseY || 0;
    palmTrunks.push({ x: x - Math.sin(lean) * 2.25, y: y0 + Math.cos(lean) * 2.25, z,
      rz: lean, sx: 0.16, sy: 4.6, sz: 0.16 });
    const px = x - Math.sin(lean) * 4.5, py = y0 + Math.cos(lean) * 4.5;
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2;
      palmFronds.push({ x: px + Math.cos(a) * 1.05, y: py + 0.42 - Math.abs(Math.sin(a)) * 0.22,
        z: z + Math.sin(a) * 1.05, ry: -a, rz: Math.cos(a) * 0.38,
        sx: 2.15, sy: 0.58, sz: 0.62, color: [0xffffff, 0xdfe8d2, 0xc9d8ba][i % 3] });
    }
    palmCoconuts.push({ x: px - 0.22, y: py - 0.05, z: z + 0.18, s: 0.17 });
    palmCoconuts.push({ x: px + 0.2, y: py - 0.1, z: z - 0.14, s: 0.15 });
  }
  const islandRocks = [];
  function island(ix, iz, ir, withLighthouse) {
    const rimGeo = new THREE.CircleGeometry(ir, 40);
    const rp = rimGeo.attributes.position, rcols = [];
    for (let i = 0; i < rp.count; i++) {
      const lx = rp.getX(i), ly = rp.getY(i), r = Math.hypot(lx, ly) / ir;
      const s = (0.86 + fbm(lx * 0.6, ly * 0.6) * 0.24) * (1 - Math.max(0, r - 0.72) * 0.9);
      rcols.push(s, s * 0.97, s * 0.9);
    }
    rimGeo.setAttribute('color', new THREE.Float32BufferAttribute(rcols, 3));
    const rim = mesh(rimGeo, sandMat, ix, 0.14, iz);
    rim.rotation.x = -Math.PI / 2; rim.scale.set(1.25, 0.72, 1); rim.castShadow = false;
    const dome = mesh(duneGeo, leafMat, ix, 0.1, iz);
    dome.scale.set(ir * 0.72 * 1.3, ir * 0.72 * 0.38, ir * 0.72 * 0.78);
    const dome2 = mesh(duneGeo, leafMat, ix + ir * 0.38, 0.5, iz - ir * 0.12);
    dome2.scale.set(ir * 0.42 * 1.2, ir * 0.42 * 0.58, ir * 0.42 * 0.8);
    for (const [dx, dz, lean] of [[-0.55, 0.18, 0.16], [-0.2, -0.3, -0.12], [0.62, 0.22, 0.13]])
      palm(ix + dx * ir, iz + dz * ir, lean, 0.8);
    for (const [dx, dz, rs] of [[-0.85, -0.25, 0.9], [0.9, -0.3, 0.7]])
      islandRocks.push({ x: ix + dx * ir, y: 0.35, z: iz + dz * ir, ry: ix + dx, sx: rs, sy: rs * 0.62, sz: rs, color: 0x9aa4a8 });
    if (withLighthouse) {
      const lx = ix + ir * 0.55, lz = iz - ir * 0.28;
      cyl(lx, 1.5, lz, 0.42, 0.58, 3.0, plasterMat, 18);
      cyl(lx, 2.15, lz, 0.48, 0.52, 0.55, coralMat, 18);
      cyl(lx, 3.25, lz, 0.34, 0.34, 0.5, glassMat, 14);
      mesh(new THREE.ConeGeometry(0.55, 0.55, 14), painted(0x2e7a6b, 0.5), lx, 3.78, lz);
    }
  }
  island(42, 109, 8.5, true);
  island(-42, 107, 6.5, false);
  zone(47, 72.6, 5, '🏖️ Spiaggia sud: dalla passerella si scende sulla sabbia, poi il mare aperto e l’isola in lontananza.');
  block(-21.6, 60, 6.4, 5); block(-2.4, 60, 10.4, 5); block(15, 60, 7, 5);

  /* Pontile esistente: tavole legno vero, pali bagnati, ringhiere. */
  const pierPlanks = [], pierPosts = [], pierPiles = [];
  for (let i = 0; i < 16; i++) {
    pierPlanks.push({ x: -14, y: 0.42, z: 51.2 + i * 0.58, sx: 2.3, sy: 0.13, sz: 0.55,
      color: i % 2 ? 0xd8c4a8 : 0xe6d6bc });
  }
  instanced(unitBox, woodMat, pierPlanks);
  for (const px of [-15.05, -12.95]) {
    box(px, 0.3, 55.6, 0.2, 0.18, 9.4, woodDarkMat);
    const railTop = cyl(px, 1.28, 55.6, 0.065, 0.065, 9.2, woodDarkMat, 10);
    railTop.rotation.x = Math.PI / 2;
    const railMid = cyl(px, 0.96, 55.6, 0.04, 0.04, 9.2, woodMat, 8);
    railMid.rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) pierPosts.push({ x: px, y: 0.72, z: 51.6 + i * 1.18, sx: 0.075, sy: 1.5, sz: 0.075 });
    block(px, 55.6, 0.16, 4.7);
  }
  for (const pz of [52.2, 55.4, 58.6]) for (const px of [-15.05, -12.95])
    pierPiles.push({ x: px, y: 0.05, z: pz, sx: 0.13, sy: 0.95, sz: 0.13, color: 0x6b5a48 });
  instanced(unitCyl, barkMat, pierPosts);
  instanced(unitCyl, barkMat, pierPiles);
  box(-14, 0.62, 59.85, 2.3, 0.5, 0.16, woodDarkMat); block(-14, 60.1, 1.25, 0.3);
  for (const pz of [53.2, 57.8]) for (const px of [-15.05, -12.95])
    lampGlass.push({ x: px, y: 1.52, z: pz, s: 0.14 });
  signReal(-10.6, 1.85, 50.1, 3.0, 0.95, '⚓ Pontile delle Stelle', 'passeggiata sul mare', Math.PI);
  cyl(-10.6, 0.82, 50.1, 0.09, 0.12, 1.65, barkMat, 10); block(-10.6, 50.1, 0.35, 0.35);
  zone(-14, 56.5, 4.6, '⚓ Pontile delle Stelle: si cammina sopra l’acqua fino in fondo, tra le barche ormeggiate.');

  /* Barche esistenti, stesse posizioni/colori/dondolio: scafo
     modellato a chiglia, ponte in legno, albero, vela tessuto,
     bandiera, lanterna e barile. */
  function boat(x, z, ry, hullColor, sailColor, phase) {
    const g = new THREE.Group(); g.position.set(x, 0.16, z); g.rotation.y = ry;
    g.userData.noMerge = true; group.add(g);
    const add = (m, px, py, pz) => { m.position.set(px, py, pz); g.add(m); return m; };
    const hullGeo = new THREE.SphereGeometry(1, 26, 16);
    { const p = hullGeo.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
        const taper = 1 - Math.max(0, v.x) * 0.34;
        p.setXYZ(i, v.x * 1.75, v.y * 0.52 - Math.max(0, -v.y) * 0.16, v.z * 0.62 * taper); }
      hullGeo.computeVertexNormals(); }
    const hull = add(new THREE.Mesh(hullGeo, painted(hullColor, 0.46)), 0, 0.12, 0);
    hull.castShadow = true; hull.receiveShadow = true;
    const rim = add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 8, 30), woodMat), 0, 0.38, 0);
    rim.rotation.x = Math.PI / 2; rim.scale.set(1.52, 0.5, 1); rim.castShadow = true;
    add(new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 0.92), woodMat), -0.1, 0.4, 0).castShadow = true;
    add(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.8), woodDarkMat), -1.05, 0.68, 0).castShadow = true;
    add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.62), windowMat), -1.05, 0.78, 0);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 3.1, 10), barkMat), 0.25, 1.95, 0).castShadow = true;
    const sailGeo = new THREE.PlaneGeometry(1.55, 2.55, 8, 10);
    { const p = sailGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const lx = p.getX(i), ly = p.getY(i);
        const t = (ly + 1.275) / 2.55;
        p.setX(i, lx * (1 - t * 0.92) - 0.775 * t);
        p.setZ(i, Math.sin((lx / 1.55 + 0.5) * Math.PI) * Math.sin(t * Math.PI) * 0.24);
      }
      sailGeo.computeVertexNormals(); }
    const sail = add(new THREE.Mesh(sailGeo, fabric(sailColor)), -0.45, 1.9, 0);
    sail.castShadow = true;
    const flag = add(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.3, 0.035), fabric(0xc96f4a)), 0.02, 3.42, 0);
    flag.rotation.z = -0.12;
    const bl = add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 9), glassMat), 1.62, 0.78, 0);
    bl.scale.y = 0.85;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 14), woodDarkMat), -0.45, 0.68, 0.22).castShadow = true;
    animated.push({ obj: g, kind: 'boatBob', phase, baseY: 0.16 });
    return g;
  }
  boat(-19.6, 57.6, 0.35, 0x2e7a6b, 0xfff3df, 0);
  boat(5.6, 57.9, -0.3, 0xc96f4a, 0xf2d8a7, 2);
  boat(-8.6, 59.2, 0.12, 0x46648f, 0xfff3df, 4);
  boat(-30, 65, 0.5, 0x46648f, 0xffe9a8, 1);
  boat(15.5, 64, -0.45, 0x2e7a6b, 0xfff3df, 3);
  boat(47, 79, 0.25, 0xc96f4a, 0xfff3df, 5);
  boat(63, 84, -0.35, 0x46648f, 0xf2d8a7, 2);

  /* Approdo esistente: banchina pietra vera, casse, barili con
     cerchi ferro, bitte, rete stesa con galleggianti. */
  box(5.2, 0.22, 52, 5.6, 0.44, 6.4, stoneMat);
  box(5.2, 0.47, 52, 5.2, 0.08, 6.0, stoneMat);
  for (const [x, z] of [[3.4, 50.2], [4.3, 50.1], [3.85, 49.3], [6.9, 53.8]]) {
    box(x, 0.82, z, 0.78, 0.62, 0.78, woodMat, group, x * 0.11);
    box(x, 1.16, z, 0.86, 0.09, 0.86, woodDarkMat, group, x * 0.11);
  }
  block(3.85, 49.8, 0.85, 0.85); block(6.9, 53.8, 0.55, 0.55);
  for (const [x, z] of [[6.8, 50.3], [7.35, 51.1], [2.9, 53.6]]) {
    cyl(x, 0.9, z, 0.32, 0.38, 0.85, woodDarkMat, 16);
    for (const by of [0.68, 1.12]) {
      const band = mesh(new THREE.TorusGeometry(0.365, 0.028, 6, 22), ironMat, x, by, z);
      band.rotation.x = Math.PI / 2;
    }
    block(x, z, 0.45, 0.45);
  }
  for (const bx of [3.2, 5.2, 7.2]) {
    cyl(bx, 0.72, 54.9, 0.13, 0.17, 0.55, ironMat, 14);
    mesh(new THREE.SphereGeometry(0.15, 12, 9), brassMat, bx, 1.05, 54.9);
    block(bx, 54.9, 0.3, 0.3);
  }
  for (const px of [2.8, 6.4]) cyl(px, 1.35, 48.9, 0.06, 0.08, 2.3, barkMat, 10);
  const netGeo = new THREE.PlaneGeometry(3.5, 1.15, 18, 7);
  { const p = netGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i), ly = p.getY(i);
      p.setZ(i, Math.sin((lx / 3.5 + 0.5) * Math.PI) * 0.16 - Math.max(0, 0.2 - ly) * 0.08);
    }
    netGeo.computeVertexNormals(); }
  const netTex = canvasTex(128, (g, s) => {
    g.clearRect(0, 0, s, s); g.strokeStyle = 'rgba(190,220,228,.9)'; g.lineWidth = 2;
    for (let i = -s; i < s * 2; i += 14) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + s, s); g.stroke();
      g.beginPath(); g.moveTo(i + s, 0); g.lineTo(i, s); g.stroke();
    }
  }, 3, 1);
  const net = mesh(netGeo, new THREE.MeshStandardMaterial({ map: netTex, alphaTest: 0.25,
    transparent: true, side: THREE.DoubleSide, roughness: 1 }), 4.6, 1.75, 48.9);
  net.castShadow = false;
  for (let i = 0; i < 7; i++)
    mesh(new THREE.SphereGeometry(0.07, 10, 8), painted(0xd98aa8, 0.6), 3.0 + i * 0.53, 2.36, 48.9);
  block(4.6, 48.9, 1.85, 0.3);
  signReal(8.7, 2.0, 48.5, 3.2, 0.9, '⛵ Approdo delle Stelle', 'barche · sosta · mare', Math.PI - 0.35);
  cyl(8.7, 0.9, 48.5, 0.09, 0.12, 1.8, barkMat, 10); block(8.7, 48.5, 0.35, 0.35);
  zone(5.2, 52, 4.8, '⛵ Approdo delle Stelle: banchina e barche ormeggiate, punto di sosta sul mare.');

  /* Faro ovest esistente: base roccia, intonaco vero, banda corallo,
     galleria ferro, lampada vetro, tetto metallo, porta/finestra. */
  const LX = -25.2, LZ = 52.6;
  cyl(LX, 0.35, LZ, 1.35, 1.55, 0.7, stoneMat, 22);
  cyl(LX, 1.7, LZ, 0.92, 1.12, 2.1, plasterMat, 24);
  cyl(LX, 3.05, LZ, 0.78, 0.92, 0.85, coralMat, 24);
  cyl(LX, 4.15, LZ, 0.66, 0.78, 1.45, plasterMat, 24);
  cyl(LX, 4.98, LZ, 0.95, 0.95, 0.18, ironMat, 24);
  const galleryPosts = [];
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    galleryPosts.push({ x: LX + Math.cos(a) * 0.88, y: 5.35, z: LZ + Math.sin(a) * 0.88, sx: 0.03, sy: 0.6, sz: 0.03 });
  }
  instanced(unitCyl, ironMat, galleryPosts);
  const galleryRail = mesh(new THREE.TorusGeometry(0.88, 0.028, 6, 36), ironMat, LX, 5.64, LZ);
  galleryRail.rotation.x = Math.PI / 2;
  cyl(LX, 5.45, LZ, 0.52, 0.52, 0.75, glassMat, 18);
  mesh(new THREE.ConeGeometry(0.85, 0.8, 20), painted(0x2e7a6b, 0.48), LX, 6.2, LZ);
  mesh(new THREE.SphereGeometry(0.13, 12, 9), brassMat, LX, 6.72, LZ);
  box(LX, 1.05, LZ - 1.06, 0.72, 1.5, 0.12, woodDarkMat);
  box(LX, 2.9, LZ - 0.86, 0.45, 0.6, 0.1, windowMat);
  block(LX, LZ, 1.35, 1.35);
  zone(LX, LZ, 4.2, '🗼 Faro delle Stelle: segna l’ingresso alla spiaggia e guarda il mare aperto.');

  /* Chiosco esistente: banco legno, tenda tessuto a righe, cassette
     frutta, tavolini/sedie, festone luminoso. */
  const KX = -4, KZ = 44.3;
  box(KX, 0.55, KZ, 4.6, 1.1, 2.2, woodMat);
  box(KX, 1.16, KZ, 4.9, 0.12, 2.5, woodDarkMat);
  for (let i = 0; i < 4; i++) box(KX - 1.65 + i * 1.1, 0.62, KZ + 1.13, 0.9, 0.85, 0.06, i % 2 ? woodDarkMat : woodMat);
  for (const dx of [-2.2, 2.2]) for (const dz of [-1.05, 1.05])
    cyl(KX + dx, 1.65, KZ + dz, 0.07, 0.09, 3.3, barkMat, 10);
  for (let i = 0; i < 6; i++) {
    const stripe = box(KX - 2.15 + i * 0.86, 3.42, KZ, 0.84, 0.07, 3.1,
      fabric(i % 2 ? 0xf2e8d5 : 0x2e7a6b));
    stripe.rotation.x = 0.16;
  }
  signReal(KX, 2.72, KZ + 1.32, 3.8, 0.85, '🍹 Chiosco del Mare', 'sosta · incontro · ombra', 0);
  const festoon = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    festoon.push({ x: KX - 2.2 + 4.4 * t, y: 3.05 - Math.sin(t * Math.PI) * 0.3, z: KZ + 1.15, s: 0.07,
      color: [0xffd27d, 0xffb84d, 0xff9d8a, 0xa8e6c9, 0x9fd8ff][i % 5] });
  }
  instanced(new THREE.SphereGeometry(1, 10, 8),
    new THREE.MeshStandardMaterial({ emissive: 0xffc98a, emissiveIntensity: 0.55, roughness: 0.3 }),
    festoon, group, false);
  for (let i = 0; i < 3; i++) {
    box(KX - 1.5 + i * 1.5, 1.38, KZ + 0.55, 1.15, 0.32, 0.8, woodMat);
    for (let j = 0; j < 5; j++)
      mesh(new THREE.SphereGeometry(0.15, 12, 9), painted([0xe08a3c, 0xc96f4a, 0xe8d49a][i], 0.55),
        KX - 1.85 + i * 1.5 + (j % 3) * 0.34, 1.62, KZ + 0.38 + Math.floor(j / 3) * 0.34);
  }
  cyl(KX + 1.85, 1.45, KZ - 0.5, 0.24, 0.2, 0.5, ironMat, 14);
  lampGlass.push({ x: KX - 1.9, y: 1.5, z: KZ - 0.55, s: 0.16 });
  block(KX, KZ, 2.5, 1.35);
  for (const [x, z] of [[-7.6, 46.2], [-0.4, 46.2]]) {
    cyl(x, 0.78, z, 0.62, 0.62, 0.09, plasterMat, 20);
    cyl(x, 0.4, z, 0.07, 0.1, 0.75, ironMat, 10);
    for (const dx of [-0.95, 0.95]) {
      box(x + dx, 0.52, z, 0.55, 0.1, 0.55, fabric(0xc96f4a));
      box(x + dx * 1.18, 0.92, z, 0.1, 0.85, 0.55, woodDarkMat);
    }
    block(x, z, 1.25, 0.62);
  }
  zone(KX, KZ + 1.5, 4.6, '🍹 Chiosco del Mare: ombra e tavolini sul lungomare per fermarsi insieme.');

  /* Spiaggia vissuta esistente: ombrelloni tessuto, asciugamani,
     sdraio, castello sabbia, palla, palme, panchine, lampioni, rocce. */
  function umbrella(x, z, colorA, colorB, ry) {
    const pole = cyl(x, 1.15, z, 0.04, 0.055, 2.3, woodMat, 10);
    pole.rotation.z = 0.14;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const seg = mesh(new THREE.ConeGeometry(1.55, 0.62, 4, 1, false, a, Math.PI / 4),
        fabric(i % 2 ? colorA : colorB), x - 0.32, 2.42, z);
      seg.castShadow = true;
    }
    mesh(new THREE.SphereGeometry(0.09, 10, 8), brassMat, x - 0.32, 2.82, z);
    box(x + 0.55, 0.07, z + 0.75, 1.05, 0.05, 1.9, fabric(colorB), group, ry);
    box(x + 0.55, 0.1, z + 0.75, 0.72, 0.03, 1.9, fabric(0xf2e8d5), group, ry);
    block(x, z, 0.32, 0.32);
  }
  umbrella(-20.5, 51.3, 0xc96f4a, 0xfff3df, 0.3);
  umbrella(-8.2, 52.4, 0x2e7a6b, 0xffe9a8, -0.25);
  umbrella(0.6, 51.0, 0x46648f, 0xffb3d9, 0.45);
  for (const [x, z, ry, c] of [[-19.2, 53.1, 0.4, 0x2e7a6b], [-6.8, 53.6, -0.3, 0xc96f4a]]) {
    const seat = box(x, 0.42, z, 0.72, 0.09, 1.15, fabric(c), group, ry);
    seat.rotation.x = -0.18;
    const back = box(x - Math.sin(ry) * 0.62, 0.82, z - Math.cos(ry) * 0.62, 0.72, 0.95, 0.09, fabric(c), group, ry);
    back.rotation.x = 0.5;
    block(x, z, 0.55, 0.75);
  }
  const CX = -11.2, CZ = 53.8;
  const sandPlainMat = sandMat.clone(); sandPlainMat.vertexColors = false;
  cyl(CX, 0.32, CZ, 0.85, 1.05, 0.62, sandPlainMat, 20);
  for (const [dx, dz, h] of [[-0.75, -0.5, 1.05], [0.75, -0.5, 0.85], [0, 0.62, 1.3]]) {
    cyl(CX + dx, h / 2, CZ + dz, 0.3, 0.42, h, sandPlainMat, 16);
    mesh(new THREE.ConeGeometry(0.38, 0.42, 16), sandPlainMat, CX + dx, h + 0.2, CZ + dz);
  }
  cyl(CX, 1.85, CZ + 0.62, 0.025, 0.025, 0.75, barkMat, 8);
  box(CX + 0.2, 2.08, CZ + 0.62, 0.42, 0.26, 0.04, fabric(0xc96f4a));
  cyl(CX + 1.45, 0.24, CZ + 0.5, 0.24, 0.18, 0.42, painted(0x46648f, 0.55), 16);
  const ball = mesh(new THREE.SphereGeometry(0.34, 20, 14), painted(0xc96f4a, 0.5), -16.8, 0.34, 54.2);
  ball.scale.y = 0.94;
  const ballBand = mesh(new THREE.SphereGeometry(0.2, 16, 10), painted(0xfff3df, 0.5), -16.8, 0.52, 54.2);
  ballBand.scale.y = 0.6;
  block(CX, CZ, 1.05, 1.0);
  palm(-22.8, 48.6, 0.16); palm(-17.4, 45.9, -0.12); palm(-1.2, 48.7, 0.13); palm(7.0, 46.3, -0.15);
  palm(18.6, 45.9, -0.12); palm(24.8, 66.8, 0.14); palm(59.5, 67.2, -0.13);
  for (const [x, z] of [[-22.8, 48.6], [-17.4, 45.9], [-1.2, 48.7], [7.0, 46.3], [18.6, 45.9], [24.8, 66.8], [59.5, 67.2]])
    block(x, z, 0.42, 0.42);
  instanced(unitCyl, barkMat, palmTrunks);
  const frondGeo = new THREE.PlaneGeometry(1, 1, 6, 1);
  { const p = frondGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i);
      p.setY(i, p.getY(i) * (1 - Math.abs(lx) * 0.75) - lx * lx * 0.22);
    }
    frondGeo.computeVertexNormals(); }
  instanced(frondGeo, palmMat, palmFronds); // v6.31 fronde alpha
  instanced(new THREE.SphereGeometry(1, 12, 9), barkMat, palmCoconuts);
  instanced(stoneGeo, rockInstMat, islandRocks);

  const benchSlats = [], benchLegs = [];
  function bench(x, z) {
    for (let i = 0; i < 3; i++)
      benchSlats.push({ x, y: 0.58, z: z - 0.2 + i * 0.2, sx: 2.15, sy: 0.09, sz: 0.16,
        color: i % 2 ? 0xd8c4a8 : 0xcbb493 });
    benchSlats.push({ x, y: 0.66, z, sx: 1.85, sy: 0.08, sz: 0.5, color: 0x7d9a8a });
    for (const dx of [-0.88, 0.88]) benchLegs.push({ x: x + dx, y: 0.42, z, sx: 0.14, sy: 0.32, sz: 0.52 });
    block(x, z, 0.95, 0.5);
  }
  for (const x of [-19.5, -10.5, 1.8]) bench(x, 48.05);
  for (const x of [33, 45, 57]) bench(x, 68.75);
  instanced(unitBox, woodMat, benchSlats);
  instanced(unitBox, ironMat, benchLegs);
  for (const x of [-23.5, -15.5, -6.5, 2.5]) lamp(x, 45.75, 3.3);
  for (const x of [27, 39, 51, 63]) lamp(x, 68.55, 3.3);
  const bayRocks = [];
  for (const [x, z, s] of [[-27.2, 54.2, 1.15], [-26.1, 55.1, 0.8], [7.6, 54.6, 1.0], [6.7, 55.4, 0.7]]) {
    bayRocks.push({ x, y: s * 0.42, z, ry: x, sx: s, sy: s * 0.68, sz: s, color: 0x9aa4a8 });
    block(x, z, s * 0.85, s * 0.7);
  }
  instanced(stoneGeo, rockInstMat, bayRocks);

  /* Dettagli LOD esistenti: conchiglie, stelle, ciuffi dune.
     La schiuma a festoni vecchia vive ora nello shader mare. */
  const shells = [], stars = [], tufts = [];
  for (let i = 0; i < 64; i++) {
    const x = -26.5 + (i * 37 % 33) + Math.sin(i * 2.7) * 0.5;
    const z = 48.6 + (i * 23 % 58) / 10;
    if (Math.abs(x + 14) < 1.8 || (x > 2 && z > 48.4)) continue;
    if (i % 3 === 0) shells.push({ x, y: 0.09, z, ry: i, sx: 0.16, sy: 0.06, sz: 0.13,
      color: [0xfff3df, 0xe8b8c8, 0xf2d8a7][i % 3] });
    else if (i % 3 === 1) stars.push({ x, y: 0.09, z, ry: i, sx: 0.22, sy: 0.06, sz: 0.22, color: 0xd98a4a });
    else {
      if (x > -8.5 && x < 0.5) continue;
      tufts.push({ x, y: 0.02, z: 43.7 + (i % 4) * 0.3, ry: i, s: 0.8 + (i % 3) * 0.18,
        color: [0xffffff, 0xd8e4c4, 0xb9cba4][i % 3] });
    }
  }
  instanced(new THREE.IcosahedronGeometry(1, 1), painted(0xffffff, 0.7), shells, detail, false);
  instanced(new THREE.IcosahedronGeometry(1, 0), painted(0xffffff, 0.8), stars, detail, false);
  const tuftGeo = new THREE.PlaneGeometry(0.7, 0.46);
  tuftGeo.translate(0, 0.22, 0);
  instanced(tuftGeo, new THREE.MeshStandardMaterial({ map: leafAlphaTex, alphaTest: 0.32,
    side: THREE.DoubleSide, roughness: 1 }), tufts, detail, false);
  for (const px of [-15.75, -12.25]) {
    cyl(px, 0.75, 51.6, 0.07, 0.09, 1.5, barkMat, 10); block(px, 51.6, 0.3, 0.3);
    mesh(new THREE.TorusGeometry(0.34, 0.11, 10, 24), fabric(0xf2e8d5), px, 1.25, 51.6);
    for (let i = 0; i < 4; i++) {
      const seg = box(px + Math.cos(i * Math.PI / 2 + 0.78) * 0.34,
        1.25 + Math.sin(i * Math.PI / 2 + 0.78) * 0.34, 51.6, 0.2, 0.2, 0.24, fabric(0xd63a2f));
      seg.rotation.z = i * Math.PI / 2 + 0.78;
    }
  }
  for (const [x0, x1] of [[-25, -17], [1.5, 6.5]]) {
    for (let x = x0; x <= x1; x += 2) { cyl(x, 0.42, 45.35, 0.055, 0.07, 0.84, barkMat, 9); block(x, 45.35, 0.24, 0.24); }
    const rope = cyl((x0 + x1) / 2, 0.78, 45.35, 0.035, 0.035, x1 - x0, fabric(0xd9c9a8), 8);
    rope.rotation.z = Math.PI / 2;
  }
  cyl(0.6, 1.05, 45.9, 0.06, 0.08, 2.1, ironMat, 12);
  cyl(0.6, 2.18, 45.9, 0.2, 0.12, 0.14, ironMat, 14);
  box(0.6, 0.09, 45.9, 0.95, 0.18, 0.95, stoneMat);
  block(0.6, 45.9, 0.52, 0.52);

  /* Passerella/lungomare esistenti: doghe legno vero, giunti,
     longheroni, ringhiere lato acqua, scale alla sabbia. */
  const deckPlanks = [], deckJoints = [], deckBeams = [], railPosts = [], railTops = [];
  function deckSeg(x, z, len, alongX) {
    for (let plank = 0; plank < 5; plank++) {
      const off = -0.76 + plank * 0.38;
      deckPlanks.push({ x: alongX ? x : x + off, y: 0.3, z: alongX ? z + off : z,
        sx: alongX ? len : 0.34, sy: 0.16, sz: alongX ? 0.34 : len,
        color: [0xd8c4a8, 0xcbb493, 0xe0cdb2, 0xc4ad8c, 0xd8c4a8][plank] });
    }
    const nj = Math.floor(len / 2.4);
    for (let i = 0; i <= nj; i++) {
      const t = -len / 2 + i * 2.4;
      deckJoints.push({ x: alongX ? x + t : x, y: 0.39, z: alongX ? z : z + t,
        sx: alongX ? 0.055 : 1.82, sy: 0.02, sz: alongX ? 1.82 : 0.055, color: 0x6b563e });
    }
    for (const side of [-0.92, 0.92])
      deckBeams.push({ x: alongX ? x : x + side, y: 0.16, z: alongX ? z + side : z,
        sx: alongX ? len : 0.14, sy: 0.14, sz: alongX ? 0.14 : len });
  }
  function railSeg(x, z, len, alongX) {
    const posts = Math.max(2, Math.round(len / 1.6));
    for (let i = 0; i <= posts; i++) {
      const t = -len / 2 + (i / posts) * len;
      railPosts.push({ x: alongX ? x + t : x, y: 0.72, z: alongX ? z : z + t, sx: 0.06, sy: 0.85, sz: 0.06 });
    }
    railTops.push({ x, y: 1.16, z, sx: alongX ? len : 0.12, sy: 0.09, sz: alongX ? 0.12 : len });
    if (alongX) block(x, z, len / 2, 0.18); else block(x, z, 0.18, len / 2);
  }
  deckSeg(-11.9, 50, 28.2, true); deckSeg(15.35, 50, 14.3, true);
  railSeg(-21, 50.92, 10, true); railSeg(-5.2, 50.92, 13.6, true);
  railSeg(10.6, 50.92, 4.8, true); railSeg(21.2, 50.92, 2.6, true);
  deckSeg(23, 59.8, 19.6, false); railSeg(22.02, 61, 14, false);
  deckSeg(47, 69.6, 48, true);
  railSeg(29, 70.55, 11.4, true); railSeg(42.5, 70.55, 12.4, true);
  railSeg(57.5, 70.55, 12.4, true); railSeg(68.5, 70.55, 5, true);
  const stairSteps = [];
  for (const sx of [35.8, 50.8, 65.3])
    for (let i = 0; i < 3; i++)
      stairSteps.push({ x: sx, y: 0.3 - i * 0.1, z: 70.75 + i * 0.42, sx: 1.5, sy: 0.12, sz: 0.44, color: 0xd8c4a8 });
  instanced(unitBox, woodMat, deckPlanks.concat(stairSteps));
  instanced(unitBox, woodDarkMat, deckJoints, group, false);
  instanced(unitBox, woodDarkMat, deckBeams);
  instanced(unitCyl, barkMat, railPosts);
  instanced(unitBox, woodDarkMat, railTops);
  directionalReal(10.9, 44.8, Math.PI, '🎡 Ruota · passerella', 'lungomare a est', 3.0, 0.78);
  signReal(21.7, 1.9, 67.1, 3.6, 1.0, '🌅 Lungomare delle Stelle', 'passerella · case · mare aperto', Math.PI);
  cyl(21.7, 0.85, 67.1, 0.09, 0.12, 1.7, barkMat, 10); block(21.7, 67.1, 0.35, 0.35);
  zone(47, 69.6, 6, '🌅 Lungomare delle Stelle: passerella in legno davanti alle case, panchine e mare aperto a sud.');
  zone(15.3, 50, 5, '🪵 Passerella sul mare: legno continuo dalla spiaggia alla Ruota, ringhiera lato acqua.');

  /* Ruota esistente: piattaforma pietra, gambe metallo verniciato,
     anelli/raggi, 12 cabine vetro sempre dritte, lampadine, cancello. */
  const FX = 16.5, FZ = 52.6, FR = 6, FY = 7.6;
  box(FX, 0.3, FZ, 9.5, 0.6, 4.6, stoneMat);
  box(FX, 0.64, FZ, 9.1, 0.1, 4.2, stoneMat);
  const legMat = painted(0x3d4450, 0.42); legMat.metalness = 0.65;
  for (const dz of [-1.35, 1.35]) for (const dx of [-3.4, 3.4]) {
    const leg = cyl(FX + dx / 2, FY / 2 + 0.3, FZ + dz, 0.14, 0.18, Math.hypot(dx, FY - 0.4), legMat, 14);
    leg.rotation.z = Math.atan2(dx, FY - 0.4);
    cyl(FX + dx, 0.75, FZ + dz, 0.34, 0.42, 0.3, stoneMat, 14);
  }
  const axle = cyl(FX, FY, FZ, 0.3, 0.3, 3.4, brassMat, 16);
  axle.rotation.x = Math.PI / 2;
  const ferris = new THREE.Group(); ferris.position.set(FX, FY, FZ);
  ferris.userData.noMerge = true; group.add(ferris);
  const rimMat = painted(0xe8e2d4, 0.38); rimMat.metalness = 0.55;
  for (const dz of [-1.05, 1.05]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(FR, 0.11, 10, 56), rimMat);
    rim.position.z = dz; rim.castShadow = true; ferris.add(rim);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(FR * 0.62, 0.07, 8, 44), brassMat);
    inner.position.z = dz; ferris.add(inner);
  }
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12), painted(0xc96f4a, 0.45));
  hub.scale.z = 2.2; hub.castShadow = true; ferris.add(hub);
  const cabinColors = [0xc96f4a, 0x2e7a6b, 0x46648f, 0xd98aa8, 0xe8d49a, 0x8a76b8];
  const cabins = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, cx = Math.cos(a) * FR, cy = Math.sin(a) * FR;
    for (const dz of [-1.05, 1.05]) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, FR, 8), rimMat);
      spoke.position.set(cx / 2, cy / 2, dz); spoke.rotation.z = a - Math.PI / 2; ferris.add(spoke);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 10), legMat);
    bar.rotation.x = Math.PI / 2; bar.position.set(cx, cy, 0); ferris.add(bar);
    const cabin = new THREE.Group(); cabin.position.set(cx, cy, 0); ferris.add(cabin); cabins.push(cabin);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.05, 1.5), painted(cabinColors[i % 6], 0.42));
    body.position.y = -0.95; body.castShadow = true; cabin.add(body);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 1.55), windowMat);
    glass.position.y = -0.72; cabin.add(glass);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.5, 4), painted(0xf2e8d5, 0.5));
    roof.position.y = -0.18; roof.rotation.y = Math.PI / 4; roof.scale.z = 1.25; roof.castShadow = true; cabin.add(roof);
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), legMat);
    hanger.position.y = -0.25; cabin.add(hanger);
    for (let j = 0; j < 4; j++) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glassMat);
      const ba = a + (j - 1.5) * 0.09;
      bulb.position.set(Math.cos(ba) * FR, Math.sin(ba) * FR, j % 2 ? 1.22 : -1.22);
      ferris.add(bulb);
    }
  }
  animated.push({ obj: ferris, kind: 'ferrisSpin', phase: 0, cabins });
  for (const dx of [-1.1, 1.1]) cyl(FX + dx, 1.15, FZ - 2.45, 0.06, 0.08, 1.7, legMat, 10);
  box(FX, 1.55, FZ - 2.45, 2.2, 0.1, 0.08, legMat);
  box(FX, 0.95, FZ - 2.45, 2.2, 0.1, 0.08, legMat);
  signReal(FX - 3.9, 2.45, FZ - 2.6, 3.8, 0.95, '🎡 Ruota delle Stelle', 'panorama sul mare · ingresso in arrivo', Math.PI);
  block(FX, FZ, 4.6, 2.2);
  zone(FX, FZ - 3.4, 5, '🎡 Ruota delle Stelle: gira piano sopra la passerella, cabine colorate sul mare. La salita arriverà solo con un sistema vero.');

  instanced(unitCyl, ironMat, lampPosts);
  instanced(new THREE.SphereGeometry(1, 12, 9), glassMat, lampGlass, group, false);
  instanced(new THREE.ConeGeometry(1, 1, 12), ironMat, lampCaps);
  animated.push({ obj: detail, kind: 'riverLod', phase: 0, centerX: 2, centerZ: 52, radius: 46 });
  window.__mwMare = { version: 'v6.25', group: group, detail: detail, sea: sea, mouth: mouth,
    ferris: ferris, cabins: cabins, uniforms: [seaUniforms, mouthUniforms] };
  return group;
};
