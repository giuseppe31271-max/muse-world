/* v6.27 Pavimentazione/terreno realistici (Giuseppe 31 dic 15:50:
   "sulla versione reale procedi con tutta la pavimentazione/terreno,
   collega tutto bene"). Trasforma SOLO le superfici piane esistenti
   (piazza, strade, sentieri, prati, cortili, lotti, arena, rifugio):
   stessa geometria, layout, percorsi, blocker, funzioni e robot.
   Classico intatto: stile.js cancella __mwRealGround.
   Texture fotografiche Poly Haven CC0 gia' in cascata-assets.js
   (grass_ground, forest_ground_04, rock_face_03, wood_planks);
   lastricato, ciottoli, terra battuta, sabbia e tartan sono canvas
   originali Muse&Giuse. UV rimappate a scala mondo sulle facce
   orizzontali: la texture continua attraverso le giunzioni tra
   distretti invece di ricominciare a ogni lastra. Nessuna luce nuova. */
window.__mwRealGround = function (ctx) {
  const scene = ctx.scene;
  const animatedRoots = new Set((ctx.animated || []).map((a) => a.obj));
  let seed = 20261231;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const stats = window.__mwRealGroundInfo || { transformed: 0, byType: {}, skipped: 0 };

  function photoTex(key, srgb) {
    const t = new THREE.TextureLoader().load(window.CASCATA_TEX[key]);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  }
  function canvasTex(size, draw, srgb) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb !== false) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  }
  function speckle(g, s, n, colors, maxR) {
    for (let i = 0; i < n; i++) {
      g.fillStyle = colors[(rnd() * colors.length) | 0];
      const r = 0.6 + rnd() * (maxR || 2.2);
      g.beginPath(); g.ellipse(rnd() * s, rnd() * s, r, r * (0.5 + rnd() * 0.7), rnd() * 3, 0, 7); g.fill();
    }
  }
  // Lastricato piazza/cortili: lastre irregolari calde, giunti scuri,
  // grana e crepe fini, muschio appena accennato nei giunti.
  const pavingTex = canvasTex(512, (g, s) => {
    g.fillStyle = '#6f6257'; g.fillRect(0, 0, s, s);
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      let x = (r % 2) * -64;
      while (x < s) {
        const w = 104 + rnd() * 56, h = s / rows;
        const tone = 0.88 + rnd() * 0.24;
        const base = [168, 152, 132].map((v) => Math.min(255, (v * tone) | 0));
        g.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
        g.fillRect(x + 3, r * h + 3, w - 6, h - 6);
        const grad = g.createLinearGradient(x, r * h, x + w, r * h + h);
        grad.addColorStop(0, 'rgba(255,246,230,.14)'); grad.addColorStop(0.55, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(52,42,34,.20)');
        g.fillStyle = grad; g.fillRect(x + 3, r * h + 3, w - 6, h - 6);
        x += w;
      }
    }
    speckle(g, s, 9000, ['rgba(70,58,46,.20)', 'rgba(238,228,208,.18)', 'rgba(112,96,78,.22)', 'rgba(60,52,44,.16)'], 2);
    g.strokeStyle = 'rgba(48,40,32,.22)'; g.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
      let x = rnd() * s, y = rnd() * s; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 46; y += (rnd() - 0.5) * 46; g.lineTo(x, y); }
      g.stroke();
    }
    speckle(g, s, 500, ['rgba(84,104,62,.20)', 'rgba(66,88,52,.16)'], 3.2);
  });
  const pavingRough = canvasTex(256, (g, s) => {
    g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, s, s);
    speckle(g, s, 2600, ['rgba(70,70,70,.35)', 'rgba(220,220,220,.3)', 'rgba(140,140,140,.35)'], 5);
  }, false);
  // Ciottoli strade: sassi tondi sfalsati con luce/ombra, terra tra i giunti.
  const cobbleTex = canvasTex(512, (g, s) => {
    g.fillStyle = '#5d4c3a'; g.fillRect(0, 0, s, s);
    speckle(g, s, 5000, ['rgba(52,40,28,.4)', 'rgba(140,116,88,.3)'], 2.4);
    const cell = 64;
    for (let r = -1; r < s / cell + 1; r++) for (let c = -1; c < s / cell + 1; c++) {
      const cx = c * cell + (r % 2 ? cell / 2 : 0) + (rnd() - 0.5) * 8;
      const cy = r * cell + cell / 2 + (rnd() - 0.5) * 8;
      const rx = 26 + rnd() * 6, ry = 21 + rnd() * 5;
      const tone = 0.82 + rnd() * 0.36;
      const base = [158, 138, 112].map((v) => Math.min(255, (v * tone) | 0));
      g.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
      g.beginPath(); g.ellipse(cx, cy, rx, ry, (rnd() - 0.5) * 0.5, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,244,222,.20)';
      g.beginPath(); g.ellipse(cx - rx * 0.28, cy - ry * 0.34, rx * 0.52, ry * 0.4, -0.4, 0, 7); g.fill();
      g.fillStyle = 'rgba(46,36,26,.26)';
      g.beginPath(); g.ellipse(cx + rx * 0.2, cy + ry * 0.42, rx * 0.62, ry * 0.36, 0.2, 0, 7); g.fill();
    }
    speckle(g, s, 7000, ['rgba(66,52,38,.22)', 'rgba(240,230,210,.16)'], 1.8);
  });
  // Terra battuta sentieri: compatta, ghiaietto, solchi appena visibili.
  const dirtTex = canvasTex(512, (g, s) => {
    g.fillStyle = '#8a6f4e'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(112,86,58,.28)' : 'rgba(168,140,102,.26)';
      g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 24 + rnd() * 70, 10 + rnd() * 26, rnd() * 3, 0, 7); g.fill();
    }
    speckle(g, s, 11000, ['rgba(70,54,36,.3)', 'rgba(196,168,128,.3)', 'rgba(120,96,66,.3)', 'rgba(88,80,72,.35)'], 2.6);
    speckle(g, s, 900, ['rgba(96,116,66,.20)', 'rgba(76,98,54,.16)'], 3.4);
  });
  const sandTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#bfa67e'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = rnd() < 0.5 ? 'rgba(146,120,84,.30)' : 'rgba(226,204,164,.32)';
      g.lineWidth = 2 + rnd() * 3; g.beginPath();
      const y = rnd() * s; g.moveTo(-8, y);
      g.bezierCurveTo(s * 0.3, y + (rnd() - 0.5) * 22, s * 0.7, y + (rnd() - 0.5) * 22, s + 8, y + (rnd() - 0.5) * 14);
      g.stroke();
    }
    speckle(g, s, 7000, ['rgba(110,88,58,.28)', 'rgba(238,220,182,.34)', 'rgba(84,76,66,.3)'], 1.7);
  });
  const tartanTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#9c4a34'; g.fillRect(0, 0, s, s);
    speckle(g, s, 9000, ['rgba(70,30,20,.3)', 'rgba(198,110,78,.3)', 'rgba(140,62,40,.3)'], 1.8);
  });
  const frostTex = canvasTex(512, (g, s) => {
    g.fillStyle = '#77806e'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 130; i++) {
      g.fillStyle = rnd() < 0.55 ? 'rgba(232,240,248,.34)' : 'rgba(96,112,84,.34)';
      g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 18 + rnd() * 64, 8 + rnd() * 28, rnd() * 3, 0, 7); g.fill();
    }
    speckle(g, s, 8000, ['rgba(240,248,255,.34)', 'rgba(80,96,70,.3)', 'rgba(120,128,110,.3)'], 2.4);
  });

  const rockN = photoTex('rockN'), rockR = photoTex('rockR');
  const forestN = photoTex('forestN');
  function std(opts, key) {
    const m = new THREE.MeshStandardMaterial(opts);
    m.userData.mergeKey = 'ground-v627-' + key;
    return m;
  }
  const MATS = {
    paving: { scale: 5, mat: std({ map: pavingTex, bumpMap: pavingTex, bumpScale: 0.035, roughnessMap: pavingRough, roughness: 0.94, metalness: 0.02 }, 'paving') },
    pavingLight: { scale: 5.5, mat: std({ map: pavingTex, bumpMap: pavingTex, bumpScale: 0.03, roughnessMap: pavingRough, roughness: 0.95, color: 0xe8ddca }, 'paving-light') },
    cobble: { scale: 7, mat: std({ map: cobbleTex, bumpMap: cobbleTex, bumpScale: 0.05, roughness: 0.97 }, 'cobble') },
    dirt: { scale: 4.5, mat: std({ map: dirtTex, bumpMap: dirtTex, bumpScale: 0.04, roughness: 1 }, 'dirt') },
    dirtDark: { scale: 4, mat: std({ map: dirtTex, bumpMap: dirtTex, bumpScale: 0.05, roughness: 1, color: 0x8a715a }, 'dirt-dark') },
    grass: { scale: 7, mat: std({ map: photoTex('grass', true), normalMap: forestN, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 1, color: 0x84b878 }, 'grass') },
    grassLight: { scale: 7, mat: std({ map: photoTex('grass', true), normalMap: forestN, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 1, color: 0x9cc48c }, 'grass-light') },
    forest: { scale: 8, mat: std({ map: photoTex('forest', true), normalMap: forestN, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 1, color: 0x74966a }, 'forest') },
    sand: { scale: 6, mat: std({ map: sandTex, bumpMap: sandTex, bumpScale: 0.03, normalMap: rockN, normalScale: new THREE.Vector2(0.28, 0.28), roughness: 0.98 }, 'sand') },
    stone: { scale: 5, mat: std({ map: photoTex('rock', true), normalMap: rockN, roughnessMap: rockR, roughness: 0.95, color: 0xcabfae }, 'stone') },
    wood: { scale: 3.5, mat: std({ map: photoTex('wood', true), normalMap: photoTex('woodN'), roughness: 0.88, color: 0xd9c4a8 }, 'wood') },
    tartan: { scale: 6, mat: std({ map: tartanTex, bumpMap: tartanTex, bumpScale: 0.02, roughness: 0.96 }, 'tartan') },
    frost: { scale: 9, mat: std({ map: frostTex, bumpMap: frostTex, bumpScale: 0.03, roughness: 0.97 }, 'frost') },
    snow: { scale: 8, mat: std({ map: frostTex, bumpMap: frostTex, bumpScale: 0.02, roughness: 0.94, color: 0xeef4fb }, 'snow') }
  };

  function classify(color, size, center) {
    const r = color.r, g = color.g, b = color.b;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const light = (max + min) / 2, sat = max - min;
    const distCore = Math.hypot(center.x, center.z);
    // Acqua vera e azzurri saturi: mai toccare.
    if (b > r + 0.14 && b > g + 0.05 && sat > 0.16) return null;
    // Pista arena rossa.
    if (r > g + 0.14 && r > b + 0.14 && size.x > 8 && center.x > 54) return 'tartan';
    if (r > g + 0.12 && r > b + 0.12 && Math.hypot(center.x, center.z) < 23) return 'paving';
    // Verdi: prato / sottobosco / strisce campo.
    if (g >= r && g >= b - 0.03 && sat > 0.045) {
      if (light > 0.62) return 'grassLight';
      if (light < 0.24 || (center.z < -20 && center.x > 20) || center.x < -36) return 'forest';
      return (Math.round(center.x * 2 + center.z) % 2 === 0) ? 'grass' : 'grassLight';
    }
    // Sabbia e toni chiari caldi.
    if (r > 0.62 && g > 0.5 && b < r - 0.1 && light > 0.5) {
      if (center.x > 24 && center.z > 38 && size.x < 8 && size.z < 8) return 'paving';
      return size.x > 14 || size.z > 14 ? 'sand' : 'pavingLight';
    }
    // Marroni: terra battuta / suolo scuro.
    if (r > g && g > b && sat > 0.06) {
      const longSide = Math.max(size.x, size.z), shortSide = Math.min(size.x, size.z);
      if (longSide > 6 && longSide / Math.max(0.4, shortSide) > 2.4) return 'cobble';
      return light < 0.3 ? 'dirtDark' : 'dirt';
    }
    // Bianchi e pallidi: neve fuori, lastricato chiaro in quartiere/cortili.
    if (light > 0.78 && sat < 0.14) {
      if (Math.max(size.x, size.z) < 3.2) return 'paving';
      return distCore > 24 && center.z < 34 && center.x < 24 ? 'snow' : 'pavingLight';
    }
    if (light > 0.66 && sat < 0.2) return 'pavingLight';
    // Grigi, viola-grigi e pietra: lastricato in piazza, pietra fuori.
    if (sat < 0.24) return distCore < 23 ? 'paving' : 'stone';
    // Viola piazza e resti saturi bassi: lastricato caldo coerente.
    if (distCore < 23) return 'paving';
    return 'stone';
  }

  function remapWorldUV(mesh, scale) {
    let geo = mesh.geometry;
    if (!geo || !geo.attributes.position || !geo.attributes.uv) return;
    if (geo.index && geo.attributes.position.count < 6000) geo = geo.toNonIndexed();
    else geo = geo.clone();
    mesh.updateWorldMatrix(true, false);
    const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
    const v = new THREE.Vector3(), n = new THREE.Vector3();
    const nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      if (nor) n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); else n.set(0, 1, 0);
      if (Math.abs(n.y) > 0.55) uv.setXY(i, v.x / scale, v.z / scale);
      else if (Math.abs(n.x) > Math.abs(n.z)) uv.setXY(i, v.z / scale, v.y / scale);
      else uv.setXY(i, v.x / scale, v.y / scale);
    }
    uv.needsUpdate = true;
    mesh.geometry = geo;
  }

  const targets = [];
  scene.updateMatrixWorld(true);
  const visit = (obj, insideAnimated, insideNoMerge) => {
    const animatedHere = insideAnimated || animatedRoots.has(obj);
    const noMergeHere = insideNoMerge || !!(obj.userData && obj.userData.noMerge && obj !== scene);
    if (obj.isMesh && !obj.isInstancedMesh && !animatedHere && obj.visible !== false) {
      targets.push({ obj, noMergeHere });
    }
    (obj.children || []).slice().forEach((c) => visit(c, animatedHere, noMergeHere));
  };
  visit(scene, false, false);

  const box3 = new THREE.Box3(), size = new THREE.Vector3(), center = new THREE.Vector3();
  for (const { obj, noMergeHere } of targets) {
    if (obj.userData && obj.userData.mwGroundV627) { stats.skipped++; continue; }
    const mat = obj.material;
    if (!mat || Array.isArray(mat) || mat.transparent || mat.alphaTest > 0) { stats.skipped++; continue; }
    if (!(mat.isMeshStandardMaterial || mat.isMeshLambertMaterial)) { stats.skipped++; continue; }
    if (mat.emissive && mat.emissive.getHex() !== 0 && (mat.emissiveIntensity || 1) > 0.22) { stats.skipped++; continue; }
    box3.setFromObject(obj); box3.getSize(size); box3.getCenter(center);
    const flat = size.y <= 0.38 && (size.x >= 1.15 || size.z >= 1.15) && size.x <= 220 && size.z <= 220;
    const low = center.y >= -0.35 && center.y <= 0.34 && box3.max.y <= 0.52;
    if (!flat || !low) { stats.skipped++; continue; }
    // Distretti gia' realistici (lago/fiume/mare/cascata) hanno mappe
    // fotografiche proprie: restano. Eccezione: pavimento e viali della
    // piazza core (mappe canvas vecchie) vanno trasformati.
    const inCore = Math.hypot(center.x, center.z) < 23;
    const paleSlab = mat.color && mat.color.r > 0.72 && mat.color.g > 0.7 && mat.color.b > 0.66 && size.x > 3 && size.z > 3;
    if (mat.map && !inCore && !paleSlab) { stats.skipped++; continue; }
    if (noMergeHere && mat.map && !paleSlab) { stats.skipped++; continue; }
    const type = classify(mat.color || new THREE.Color(0x888888), size, center);
    if (!type || !MATS[type]) { stats.skipped++; continue; }
    remapWorldUV(obj, MATS[type].scale);
    obj.material = MATS[type].mat;
    obj.receiveShadow = true;
    obj.userData.mwGroundV627 = type;
    stats.transformed++;
    stats.byType[type] = (stats.byType[type] || 0) + 1;
  }

  window.__mwRealGroundInfo = stats;
  return { paving: MATS.paving.mat, cobble: MATS.cobble.mat, stats };
};
