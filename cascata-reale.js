/* v6.19 cascata realistica Lago delle Stelle (prova approvata da Giuseppe
   31 dic 2026, integrata in live). Sostituisce SOLO la cascata esistente
   in buildLakeDistrict: layout, blocker, pontile, robot, backend, sfide
   e Capodanno invariati. Texture fotografiche PBR Poly Haven CC0 in
   cascata-assets.js (window.CASCATA_TEX). Gruppo noMerge: il merge statico
   perderebbe vertex colors; visibilita' LOD per distanza (riverLod). */
window.__mwRealWaterfall = function (ctx) {
  const scene = ctx.scene, animated = ctx.animated;
  const group = new THREE.Group();
  group.userData.noMerge = true;
  scene.add(group);

  function tex(key, rx, ry, srgb) {
    const t = new THREE.TextureLoader().load(window.CASCATA_TEX[key]);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    if (srgb) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }
  const rockMat = new THREE.MeshStandardMaterial({ map: tex('rock', 3, 2, true),
    normalMap: tex('rockN', 3, 2), roughnessMap: tex('rockR', 3, 2),
    aoMap: tex('rockAO', 3, 2), roughness: 1, vertexColors: true });
  const darkRockMat = new THREE.MeshStandardMaterial({ map: tex('rock', 2, 2, true),
    normalMap: tex('rockN', 2, 2), roughness: 0.55, color: 0x8a97a3, vertexColors: true });
  const groundMat = new THREE.MeshStandardMaterial({ map: tex('forest', 8, 8, true),
    normalMap: tex('forestN', 8, 8), roughness: 1 });

  function hash(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
      hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function fbm(x, y) { return noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17; }

  /* Scogliera con canale incassato dove cade l'acqua + plateau superiore. */
  (function cliff() {
    const W = 30, H = 13, SX = 110, SY = 56;
    const g = new THREE.PlaneGeometry(W, H, SX, SY);
    const p = g.attributes.position, colors = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      const v = (y + H / 2) / H;
      const channel = Math.exp(-Math.pow(x / 2.6, 2));
      let d = fbm(x * 0.32 + 9, y * 0.32) * 2.6 + fbm(x * 0.9, y * 0.9) * 0.8;
      d -= channel * (1.5 + 2.2 * v);
      d += Math.pow(Math.abs(x) / (W / 2), 2) * 3.2;
      d -= Math.pow(1 - v, 2) * 1.1;
      p.setZ(i, d);
      const wet = channel * (1 - v * 0.55);
      const moss = Math.max(0, fbm(x * 0.5 + 40, y * 0.5) - 0.58) * 1.6 * (1 - channel);
      const shade = 0.62 + fbm(x * 1.4, y * 1.4) * 0.5;
      colors.push(shade * (1 - wet * 0.45) * (1 - moss * 0.55),
        shade * (1 - wet * 0.38) * (1 - moss * 0.15),
        shade * (1 - wet * 0.25) * (1 - moss * 0.6));
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, rockMat);
    m.rotation.y = Math.PI / 2; m.position.set(-52.5, H / 2 - 0.4, 19);
    m.castShadow = m.receiveShadow = true; group.add(m);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(16, W, 24, 24), groundMat);
    const tp = top.geometry.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const x = tp.getX(i), y = tp.getY(i);
      tp.setZ(i, fbm(x * 0.4 + 3, y * 0.4) * 0.7 - Math.exp(-Math.pow(y / 2.4, 2)) * 0.55);
    }
    top.geometry.computeVertexNormals();
    top.rotation.x = -Math.PI / 2; top.rotation.z = Math.PI / 2;
    top.position.set(-58, H - 0.55, 19); top.receiveShadow = true; group.add(top);
  })();

  /* Massi spostati dal rumore, bagnati alla linea d'acqua. */
  function boulder(x, y, z, r, seed) {
    const g = new THREE.IcosahedronGeometry(r, 3);
    const p = g.attributes.position, colors = [], v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = 0.78 + fbm(v.x * 1.3 + seed, v.y * 1.3 + v.z) * 0.55;
      v.multiplyScalar(n); p.setXYZ(i, v.x, v.y * 0.82, v.z);
      const wet = THREE.MathUtils.clamp(1 - (y + v.y) / 1.4, 0, 1);
      const s = 0.7 + fbm(v.x * 2 + seed, v.z * 2) * 0.45;
      colors.push(s * (1 - wet * 0.5), s * (1 - wet * 0.42), s * (1 - wet * 0.3));
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, darkRockMat);
    m.position.set(x, y, z); m.rotation.set(seed, seed * 2.3, seed * 0.7);
    m.castShadow = m.receiveShadow = true; group.add(m);
  }
  [[-48.6, 0.2, 13.6, 1.9], [-48.2, 0.1, 24.6, 2.2], [-47.4, -0.2, 15.4, 1.2],
   [-47.2, -0.2, 22.8, 1.35], [-49.4, 1.4, 11.8, 2.6], [-49.6, 1.6, 26.4, 2.8],
   [-46.2, -0.5, 18.2, 0.8], [-46.4, -0.5, 20.4, 0.7], [-50.5, 4.6, 12.6, 2.2],
   [-50.5, 4.8, 25.6, 2.3], [-44.8, -0.6, 13.2, 0.9], [-44.6, -0.6, 25, 0.95]
  ].forEach((b, i) => boulder(b[0], b[1], b[2], b[3], i * 1.7 + 2));

  /* Chiome scure sulle spalle della scogliera. */
  const leafMat = new THREE.MeshStandardMaterial({ map: tex('grass', 3, 3, true), color: 0x5d7d50, roughness: 1 });
  [[-50, 11.6, 10.5, 3.2], [-50.5, 12.2, 27.5, 3.5], [-52, 12.6, 15, 2.6],
   [-52, 12.6, 23.5, 2.7], [-47.5, 1.8, 10.8, 1.7], [-47.5, 1.9, 27.4, 1.8],
   [-54, 12.8, 19, 3.4]].forEach((b, i) => {
    const g = new THREE.SphereGeometry(b[3], 36, 24), p = g.attributes.position, v = new THREE.Vector3();
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j);
      v.multiplyScalar(0.8 + fbm(v.x * 1.6 + i * 7, v.y * 1.6 + v.z) * 0.5);
      p.setXYZ(j, v.x, v.y * 0.72, v.z);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, leafMat); m.position.set(b[0], b[1], b[2]);
    m.castShadow = m.receiveShadow = true; group.add(m);
  });

  /* Veli d'acqua shader animati a strisce. */
  const fallUniforms = [];
  function ribbon(width, height, x, y, z, curve, seed, opacity) {
    const g = new THREE.PlaneGeometry(width, height, 10, 40), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i);
      const t = (height / 2 - py) / height;
      p.setX(i, px * (0.68 + 0.62 * t));
      p.setZ(i, curve * t * t + Math.sin(px * 2.4 + seed) * 0.05 * t);
    }
    g.computeVertexNormals();
    const u = { uTime: { value: 0 }, uSeed: { value: seed }, uOpacity: { value: opacity } };
    fallUniforms.push(u);
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      side: THREE.DoubleSide, uniforms: u,
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;' +
        'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vUv;uniform float uTime,uSeed,uOpacity;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
         return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){return noise(p)*.55+noise(p*2.13)*.28+noise(p*4.41)*.17;}
        void main(){
         float fall=1.-vUv.y;
         vec2 flow=vec2(vUv.x*7.+uSeed, vUv.y*3.2+uTime*1.55);
         float streak=fbm(flow*vec2(1.,.55));
         float detail=fbm(vec2(vUv.x*26.+uSeed, vUv.y*9.+uTime*2.6));
         float body=smoothstep(.32,.78,streak*.72+detail*.42);
         float edge=smoothstep(0.,.16,vUv.x)*smoothstep(1.,.84,vUv.x);
         float lip=smoothstep(0.,.05,fall);
         float foam=smoothstep(.8,1.,fall)*smoothstep(.35,.85,fbm(vec2(vUv.x*18.,vUv.y*22.-uTime*3.)));
         vec3 deep=vec3(.36,.58,.72), pale=vec3(.88,.96,1.);
         vec3 col=mix(deep,pale,body*.75+foam*.6);
         col+=vec3(1.,.82,.55)*pow(body,3.)*.35;
         float a=(.34+body*.62)*edge*lip*uOpacity;
         a=max(a,foam*edge*.95*uOpacity);
         gl_FragColor=vec4(col,a);}` });
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z); m.rotation.y = Math.PI / 2; m.renderOrder = 4;
    group.add(m);
  }
  ribbon(4.6, 11.6, -48.9, 5.7, 19, 2.5, 3.1, 0.96);
  ribbon(1.5, 10.4, -49.3, 5.1, 16.1, 2.1, 7.7, 0.8);
  ribbon(1.3, 9.6, -49.5, 4.7, 21.9, 1.9, 12.3, 0.75);
  ribbon(2.6, 11.6, -48.55, 5.7, 19, 2.7, 21.9, 0.5);

  /* Ruscello superiore che alimenta il salto. */
  const streamU = { uTime: { value: 0 } }; fallUniforms.push(streamU);
  const stream = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.4, 1, 1),
    new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: streamU,
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vUv;uniform float uTime;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
         return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
        void main(){float n=noise(vec2(vUv.x*14.-uTime*2.2,vUv.y*5.));
         float e=smoothstep(0.,.22,vUv.y)*smoothstep(1.,.78,vUv.y);
         gl_FragColor=vec4(mix(vec3(.3,.52,.68),vec3(.9,.97,1.),n),e*.9);}` }));
  stream.rotation.x = -Math.PI / 2; stream.rotation.z = Math.PI / 2;
  stream.position.set(-53.6, 11.62, 19); stream.renderOrder = 3; group.add(stream);

  /* Impatto: anello di schiuma nel lago esistente. */
  const impact = new THREE.Mesh(new THREE.RingGeometry(1.15, 2.5, 32),
    new THREE.MeshBasicMaterial({ color: 0xeaf7ff, transparent: true, opacity: 0.5, depthWrite: false }));
  impact.rotation.x = -Math.PI / 2; impact.position.set(-46.55, 0.16, 19);
  impact.scale.set(0.72, 1.35, 1); impact.renderOrder = 2; group.add(impact);
  animated.push({ obj: impact, kind: 'mist', phase: 19, baseY: 0.16 });

  /* Nebbia e spruzzi all'impatto. */
  function glowTex() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,.85)');
    gr.addColorStop(0.5, 'rgba(235,246,255,.32)');
    gr.addColorStop(1, 'rgba(235,246,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  const mistTex = glowTex();
  for (let i = 0; i < 42; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, transparent: true,
      opacity: 0.16 + Math.random() * 0.20, depthWrite: false }));
    const a = Math.random() * Math.PI * 2, r = Math.random() * 2.6;
    s.position.set(-46.3 + Math.cos(a) * r * 0.7, 0.5 + Math.random() * 2.6,
      19 + Math.sin(a) * r * 1.15);
    const sc = 2 + Math.random() * 3.6; s.scale.set(sc, sc * 0.62, 1); s.renderOrder = 6;
    group.add(s);
    animated.push({ obj: s, kind: 'fallMist', phase: Math.random() * 9,
      baseY: s.position.y, baseO: s.material.opacity });
  }
  const N = 1100, pos = new Float32Array(N * 3), sprayData = [];
  for (let i = 0; i < N; i++) {
    sprayData.push({ t: Math.random(), z: 19 + (Math.random() - 0.5) * 4.6,
      vx: 0.6 + Math.random() * 1.7, vy: 1.2 + Math.random() * 2.6 });
  }
  const sprayGeo = new THREE.BufferGeometry();
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const spray = new THREE.Points(sprayGeo, new THREE.PointsMaterial({ map: mistTex,
    size: 0.34, transparent: true, opacity: 0.75, depthWrite: false, color: 0xeaf6ff }));
  spray.renderOrder = 7; group.add(spray);
  animated.push({ obj: spray, kind: 'fallSpray', data: sprayData });

  animated.push({ obj: group, kind: 'fallShader', uniforms: fallUniforms });
  /* LOD: cascata visibile entro 70 unita' dalla camera (dalla piazza si
     intravede, da vicino e' piena); fuori raggio zero costo. */
  animated.push({ obj: group, kind: 'riverLod', centerX: -48, centerZ: 19, radius: 70 });
  window.__mwCascata = { version: 'v6.19', group: group, uniforms: fallUniforms };
  return group;
};
