/* Muse World COMPLETA super realistica (prova separata): overlay modelli reali
   CC0 su copia integrale live v6.18+fase1. Robot/layout/collisioni/funzioni
   invariati. LOD: ogni distretto carica i GLB solo entro 55 unita' dalla
   camera e li nasconde oltre 85. Asset registrati in REGISTRO-LICENZE.md. */
(function () {
  var tries = 0;
  function boot() {
    if (!window.__mwScene || !window.THREE || !THREE.GLTFLoader) {
      if (++tries < 200) return setTimeout(boot, 250);
      return;
    }
    var scene = window.__mwScene, camera = window.__mwCamera;
    var loader = new THREE.GLTFLoader();
    var cache = {}, groups = [], loaded = 0, placed = 0;
    window.__mwCompleta = { ready: false, placed: 0, loadedDistricts: [] };
    function load(url) {
      if (!cache[url]) cache[url] = new Promise(function (res) {
        var b64 = window.__MW_GLB && window.__MW_GLB[url];
        var done = function (g) {
          g.scene.traverse(function (o) {
            if (o.isMesh) { o.castShadow = true; o.receiveShadow = true;
              if (o.material) o.material.envMapIntensity = 0.65; }
          });
          res(g.scene);
        };
        if (b64) {
          var bin = atob(b64), buf = new ArrayBuffer(bin.length), by = new Uint8Array(buf);
          for (var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i);
          loader.parse(buf, '', done, function () { res(null); });
        } else loader.load(url, done, undefined, function () { res(null); });
      });
      return cache[url];
    }
    function place(root, parent, x, z, targetH, ry) {
      if (!root) return;
      var obj = root.clone(true);
      var b = new THREE.Box3().setFromObject(obj), size = new THREE.Vector3();
      b.getSize(size);
      obj.scale.setScalar(targetH / Math.max(size.y, 0.001));
      var b2 = new THREE.Box3().setFromObject(obj);
      obj.position.x += x - (b2.min.x + b2.max.x) / 2;
      obj.position.z += z - (b2.min.z + b2.max.z) / 2;
      obj.position.y -= b2.min.y;
      obj.rotation.y = ry || 0;
      parent.add(obj); placed++;
    }
    function node(root, name) { var f = null; root.traverse(function (o) { if (o.name === name) f = o; }); return f; }
    /* [file, x, z, altezza, rotY] oppure ['fort:nodo', x, z, scala, rotY] */
    var D = {
      piazza: { c: [0, 0], items: [
        ['fort:modular_fort_01_tower_round', 0, -24, 0.95, 0],
        ['fort:modular_fort_01_wall_thick_straight_01', -14, -27, 0.9, 0],
        ['fort:modular_fort_01_wall_thick_straight_01', 14, -27, 0.9, 0],
        ['farmhouse.glb', -14.5, -6, 9.5, Math.PI / 2],
        ['cottage.glb', 14.5, -6, 9, -Math.PI / 2],
        ['cottage.glb', -14.5, 7, 8.5, Math.PI / 2],
        ['farmhouse.glb', 14.5, 7, 9, -Math.PI / 2],
        ['fountain.glb', 0, 1.5, 4.4, 0],
        ['statue.glb', -7.5, -11, 5.2, 0.55],
        ['bench.glb', -5.5, 6.5, 1.05, 0.65], ['bench.glb', 5.5, 6.5, 1.05, -0.65],
        ['lamp.glb', -10, 10, 4.9, 0], ['lamp.glb', 10, 10, 4.9, 0],
        ['lamp.glb', -10, -13, 4.9, 0], ['lamp.glb', 10, -13, 4.9, 0],
        ['shrub_03.glb', -11.5, 1, 2.4, 1.2], ['shrub_03.glb', 11.5, 1, 2.4, 2.4],
        ['fern_02.glb', -6, -6.5, 1.15, 0.7], ['fern_02.glb', 6, -6.5, 1.15, 2.1],
        ['iron-gate.glb', -12.5, 14.5, 5.2, 0.9], ['iron-gate.glb', 12.5, 14.5, 5.2, -0.9]
      ]},
      ortoCucinaBosco: { c: [39, -6], items: [
        ['farmhouse.glb', 31.5, 29.5, 7.5, Math.PI / 2],
        ['cottage.glb', 46.5, -15.5, 7, -Math.PI / 2],
        ['shrub_03.glb', 30.5, 11, 2.2, 0.4], ['shrub_03.glb', 47.5, 11, 2.2, 1.9],
        ['fern_02.glb', 31, 24, 1.1, 1.1], ['fern_02.glb', 47, 24, 1.1, 2.8],
        ['lamp.glb', 31, 2, 4.6, 0], ['lamp.glb', 47, 2, 4.6, 0],
        ['bench.glb', 34, -16, 1.05, 0.3], ['bench.glb', 44, -16, 1.05, -0.3],
        ['shrub_03.glb', 30.5, -25, 2.6, 0.9], ['shrub_03.glb', 47.5, -25, 2.6, 2.2],
        ['shrub_03.glb', 30.5, -39, 2.8, 1.6], ['shrub_03.glb', 47.5, -39, 2.8, 0.2],
        ['fern_02.glb', 34, -36, 1.2, 0.5], ['fern_02.glb', 44, -36, 1.2, 2.4],
        ['rockface.glb', 39, -45, 9, 0]
      ]},
      lagoFiume: { c: [-37, 26], items: [
        ['rockface.glb', -47, 10, 11, 0.7], ['rockface.glb', -47, 29, 10, -0.4],
        ['shrub_03.glb', -32, 9, 2.3, 1.0], ['fern_02.glb', -33, 27, 1.15, 2.0],
        ['bench.glb', -34.5, 15.5, 1.05, Math.PI / 2],
        ['lamp.glb', -31.5, 20, 4.6, 0],
        ['cottage.glb', -42.5, 37.5, 6.5, 0.5],
        ['shrub_03.glb', -26, 38.5, 2.2, 2.7], ['fern_02.glb', -28, 30, 1.1, 0.3]
      ]},
      rifugio: { c: [-49, 49], items: [
        ['mountainside.glb', -58, 58, 17, 0.5], ['rockface.glb', -41, 57, 12, -0.6],
        ['farmhouse.glb', -54.5, 44, 7, 0.8],
        ['shrub_03.glb', -44, 43, 2.4, 1.4], ['fern_02.glb', -46, 54, 1.15, 0.9],
        ['lamp.glb', -45.5, 47, 4.6, 0], ['bench.glb', -47, 45.5, 1.05, 0.7]
      ]},
      mareRuota: { c: [0, 57], items: [
        ['cottage.glb', -25.5, 46, 7, 0.6], ['farmhouse.glb', 21.5, 45.5, 7.5, -0.5],
        ['lamp.glb', -14, 50.5, 4.8, 0], ['lamp.glb', 2, 50.5, 4.8, 0],
        ['lamp.glb', 18, 52, 4.8, 0], ['bench.glb', -8, 51.5, 1.05, Math.PI],
        ['bench.glb', 8, 51.5, 1.05, Math.PI],
        ['shrub_03.glb', -20, 49, 2.2, 0.6], ['fern_02.glb', 14, 49.5, 1.1, 1.8],
        ['rockface.glb', -30, 62, 9, 0.9], ['iron-gate.glb', 23, 44.5, 5, 0]
      ]},
      officinaArena: { c: [67, 5], items: [
        ['fort:modular_fort_01_wall_thin_gate_01', 56, -7, 0.85, Math.PI / 2],
        ['farmhouse.glb', 74.5, -16, 8, -Math.PI / 2],
        ['cottage.glb', 74.5, 30.5, 7.5, -Math.PI / 2],
        ['fort:modular_fort_01_tower_round', 77, 8, 0.8, 0],
        ['lamp.glb', 58, -16, 4.8, 0], ['lamp.glb', 58, 2, 4.8, 0],
        ['lamp.glb', 58, 10, 4.8, 0], ['lamp.glb', 58, 30, 4.8, 0],
        ['bench.glb', 62, -18, 1.05, 0], ['bench.glb', 62, 32, 1.05, Math.PI],
        ['shrub_03.glb', 76, -3, 2.4, 1.1], ['shrub_03.glb', 76, 18, 2.4, 2.5],
        ['statue.glb', 60.5, 20, 5, -Math.PI / 2]
      ]},
      quartiereCase: { c: [49, 54], items: [
        ['farmhouse.glb', 29.5, 43.5, 7.5, Math.PI / 2],
        ['cottage.glb', 68.5, 43.5, 7, -Math.PI / 2],
        ['cottage.glb', 29.5, 64.5, 7, Math.PI / 2],
        ['farmhouse.glb', 68.5, 64.5, 7.5, -Math.PI / 2],
        ['lamp.glb', 36, 54, 4.8, 0], ['lamp.glb', 49, 54, 4.8, 0],
        ['lamp.glb', 62, 54, 4.8, 0],
        ['bench.glb', 42.5, 52.5, 1.05, 0], ['bench.glb', 55.5, 55.5, 1.05, Math.PI],
        ['shrub_03.glb', 33, 52, 2.2, 0.8], ['shrub_03.glb', 65, 56, 2.2, 2.0],
        ['fern_02.glb', 46, 51.5, 1.1, 1.3], ['fountain.glb', 49, 58.5, 3.6, 0]
      ]}
    };
    Object.keys(D).forEach(function (name) {
      var d = D[name];
      var group = new THREE.Group(); group.visible = false; scene.add(group);
      groups.push({ name: name, c: d.c, group: group, started: false, done: false });
      d.load = function () {
        var files = {};
        d.items.forEach(function (it) { files[it[0].split(':')[0] === 'fort' ? 'fort.glb' : it[0]] = 1; });
        Promise.all(Object.keys(files).map(load)).then(function () {
          return Promise.all(d.items.map(function (it) {
            var file = it[0].indexOf('fort:') === 0 ? 'fort.glb' : it[0];
            return load(file).then(function (root) {
              if (!root) return;
              if (it[0].indexOf('fort:') === 0) {
                var src = node(root, it[0].slice(5)); if (!src) return;
                var c = src.clone(true);
                c.position.set(it[1], 0, it[2]); c.rotation.set(0, it[4], 0);
                c.scale.setScalar(it[3]); group.add(c); placed++;
              } else place(root, group, it[1], it[2], it[3], it[4]);
            });
          }));
        }).then(function () {
          loaded++;
          window.__mwCompleta.placed = placed;
          window.__mwCompleta.loadedDistricts.push(name);
          if (name === 'piazza') window.__mwCompleta.ready = true;
        });
      };
    });
    function tick() {
      requestAnimationFrame(tick);
      var p = camera.position;
      groups.forEach(function (g) {
        var dist = Math.hypot(p.x - g.c[0], p.z - g.c[1]);
        if (dist < 58 && !g.started) { g.started = true; D[g.name].load(); }
        g.group.visible = dist < 62;
      });
    }
    tick();
  }
  boot();
})();
