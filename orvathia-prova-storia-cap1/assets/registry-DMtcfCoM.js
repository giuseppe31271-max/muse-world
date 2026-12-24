import{At as e,B as t,Ct as n,F as r,Ft as i,G as a,H as o,It as s,J as c,Jt as l,K as u,L as d,N as f,Nt as p,P as m,Q as h,R as g,U as ee,Ut as _,Vt as v,Wt as y,X as b,Xt as x,Z as te,Zt as S,bt as C,en as w,kt as T,nn as E,q as ne,tt as re,vt as ie,xt as D,yt as O}from"./index-D6CS6p79.js";import{a as k,i as ae,n as oe,o as se,r as ce,t as A}from"./magicMath-ByGq2pHo.js";var j=`
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.07 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }
`;function le(e,n,r){return new _({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCoreColor:{value:new t(e)},uEdgeColor:{value:new t(n)},uSpeed:{value:r?.speed??4.5},uStretch:{value:r?.stretch??2.2},uSoftness:{value:r?.softness??1.6},uOpacityScale:{value:r?.opacityScale??1}},vertexShader:`
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uCoreColor;
      uniform vec3 uEdgeColor;
      uniform float uSpeed;
      uniform float uStretch;
      uniform float uSoftness;
      uniform float uOpacityScale;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      ${j}

      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vViewDir)));
        float core = pow(facing, uSoftness);
        float rim = smoothstep(0.0, 0.35, facing);

        // High-speed vertical scrolling seamless plasma streaks around cylinder
        float ang = vUv.x * 6.2831853;
        float wx = cos(ang) * 2.4 + 2.4;
        float wz = sin(ang) * 2.4 + 2.4;
        float n1 = fbm(vec2(wx * 1.9 + wz * 0.7, vUv.y * uStretch - uTime * uSpeed));
        float n2 = fbm(vec2(wz * 2.6 - wx * 0.9 + 3.1, vUv.y * uStretch * 1.45 - uTime * uSpeed * 1.4));
        float streaks = smoothstep(0.26, 0.84, n1 * 0.62 + n2 * 0.38);

        // Soft top & bottom fade so beams never look like chopped cylinders
        float vFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.78, vUv.y);

        // Cel-stepped bright filament ribbons for authentic Sakuga anime energy
        float hotBands = smoothstep(0.62, 0.74, streaks * facing + core * 0.35);
        vec3 col = mix(uEdgeColor, uCoreColor, clamp(core * 0.75 + hotBands * 0.75, 0.0, 1.0));
        col += vec3(1.0) * hotBands * 0.48;

        float alpha = rim * vFade * (0.38 + streaks * 0.78) * uOpacity * uOpacityScale;
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }
    `})}function ue(e,n,r,i=3.8){return new _({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uInner:{value:new t(e)},uMid:{value:new t(n)},uOuter:{value:new t(r)},uSpeed:{value:i}},vertexShader:`
      uniform float uTime;
      uniform float uSpeed;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float sway = pow(uv.y, 1.4) * 0.24;
        pos.x += sin(uv.y * 7.0 - uTime * uSpeed * 1.4) * sway;
        pos.z += cos(uv.y * 6.0 - uTime * uSpeed * 1.1) * sway;
        vec4 localPos = vec4(pos, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
          localPos = instanceMatrix * localPos;
          n = mat3(instanceMatrix) * n;
        #endif
        vec4 mv = modelViewMatrix * localPos;
        vNormal = normalize(normalMatrix * n);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uInner;
      uniform vec3 uMid;
      uniform vec3 uOuter;
      uniform float uSpeed;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      ${j}

      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vViewDir)));
        float ang = vUv.x * 6.2831853;
        float wx = cos(ang) * 2.1 + 2.1;
        float wz = sin(ang) * 2.1 + 2.1;
        vec2 p = vec2(wx * 1.65 + wz * 0.6, vUv.y * 3.1 - uTime * uSpeed);
        float flame = fbm(p);
        float lick = fbm(vec2(wz * 2.4 + flame * 1.45, vUv.y * 4.6 - uTime * uSpeed * 1.55));
        float shape = (flame * 0.54 + lick * 0.46) - vUv.y * 0.80 + 0.36;
        float mask = smoothstep(0.05, 0.25, shape) * smoothstep(0.0, 0.12, vUv.y) * smoothstep(0.02, 0.3, facing);
        if (mask < 0.01) discard;

        float hot = smoothstep(0.32, 0.68, shape);
        float whiteCore = smoothstep(0.62, 0.86, shape * (1.0 - vUv.y * 0.6));
        vec3 col = mix(uOuter, uMid, hot);
        col = mix(col, uInner, whiteCore);

        gl_FragColor = vec4(col * 1.25, mask * uOpacity);
      }
    `})}function M(e,n){return new _({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uDeep:{value:new t(e)},uFoam:{value:new t(n)}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 localPos = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          localPos = instanceMatrix * localPos;
        #endif
        gl_Position = projectionMatrix * modelViewMatrix * localPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uDeep;
      uniform vec3 uFoam;
      varying vec2 vUv;
      ${j}

      void main() {
        float ang = vUv.x * 6.2831853;
        float wx = cos(ang) * 3.6 + 3.6;
        float wz = sin(ang) * 3.6 + 3.6;
        float streak1 = fbm(vec2(wx * 2.6 + wz * 0.8, vUv.y * 2.2 + uTime * 3.8));
        float streak2 = fbm(vec2(wz * 3.9 - wx * 1.1 + 1.4, vUv.y * 3.6 + uTime * 5.2));
        float foam = smoothstep(0.42, 0.76, streak1 * 0.58 + streak2 * 0.42);
        float bottomSpray = smoothstep(0.32, 0.0, vUv.y);
        float vFade = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.82, vUv.y);

        vec3 col = mix(uDeep, uFoam, clamp(foam * 0.72 + bottomSpray * 0.85, 0.0, 1.0));
        float alpha = vFade * (0.34 + foam * 0.56 + bottomSpray * 0.4) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }
    `})}function N(e){return new _({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uMap:{value:e}},vertexShader:`
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float r = length(pos.xy);
        float w = sin(pos.x * 0.95 + uTime * 3.4) * 0.11
                + cos(pos.y * 1.05 - uTime * 2.8) * 0.095
                + sin(r * 2.1 - uTime * 4.4) * 0.075;
        pos.z += w;
        vWave = w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform sampler2D uMap;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vec2 uv1 = vUv * 2.4 + vec2(uTime * 0.08, uTime * 0.05);
        vec2 uv2 = vUv * 1.85 + vec2(-uTime * 0.06, uTime * 0.085);
        vec3 c1 = texture2D(uMap, uv1).rgb;
        vec3 c2 = texture2D(uMap, uv2).rgb;
        vec3 sea = mix(vec3(0.03, 0.36, 0.72), vec3(0.24, 0.94, 1.0), (c1.b + c2.g) * 0.52);

        float crest = smoothstep(0.05, 0.22, vWave);
        float dist = length(vUv - 0.5) * 2.0;
        float rimFoam = smoothstep(0.84, 0.97, dist);
        vec3 col = mix(sea, vec3(0.95, 1.0, 1.0), clamp(crest * 0.75 + rimFoam * 0.9, 0.0, 1.0));
        gl_FragColor = vec4(col, uOpacity * smoothstep(1.02, 0.96, dist));
      }
    `})}var P=new T,F={chargeEnd:.88,travelEnd:1.52,impactEnd:2.2},I=10,L=new T,R=new E,z=new E,de={chargeEnd:.72,travelEnd:1.76,impactEnd:2.34},B=12,V=new T,H=new t,et={chargeEnd:.82,travelEnd:1.48,impactEnd:2.12},U=12;function W(e,t,n,i,a,o,s,c){let l=new g(e),u=l.computeFrenetFrames(a,!1),d=[],f=[],p=[],m=[],h=new E,ee=i+1;for(let e=0;e<=a;e++){let r=e/a;l.getPointAt(r,h);let m=u.normals[e],g=u.binormals[e],_=ie.lerp(t,n,r**.82)*(1+Math.sin(r*Math.PI)*.1);H.copy(o).lerp(s,r);for(let e=0;e<ee;e++){let t=e/i*Math.PI*2,n=1+Math.sin(t*3+c+r*5)*.09,a=Math.sin(t)*_*n,o=Math.cos(t)*_*n;d.push(h.x+o*m.x+a*g.x,h.y+o*m.y+a*g.y,h.z+o*m.z+a*g.z),f.push(e/i,r);let s=.86+.14*Math.sin(t*3+c*1.7);p.push(H.r*s,H.g*s,H.b*s)}}for(let e=0;e<a;e++)for(let t=0;t<i;t++){let n=e*ee+t,r=n+ee;m.push(n,r,n+1,r,r+1,n+1)}let _=new r;return _.setAttribute(`position`,new b(d,3)),_.setAttribute(`uv`,new b(f,2)),_.setAttribute(`color`,new b(p,3)),_.setIndex(m),_.computeVertexNormals(),_}function G(e){let t=[],n=[],i=[],a=[];for(let r of e){let e=r.index?r.toNonIndexed():r,o=e.getAttribute(`position`),s=e.getAttribute(`normal`),c=e.getAttribute(`uv`),l=e.getAttribute(`color`);for(let e=0;e<o.count;e++)t.push(o.getX(e),o.getY(e),o.getZ(e)),n.push(s?s.getX(e):0,s?s.getY(e):1,s?s.getZ(e):0),i.push(c?c.getX(e):0,c?c.getY(e):0),a.push(l?l.getX(e):1,l?l.getY(e):1,l?l.getZ(e):1);e!==r&&e.dispose(),r.dispose()}let o=new r;return o.setAttribute(`position`,new b(t,3)),o.setAttribute(`normal`,new b(n,3)),o.setAttribute(`uv`,new b(i,2)),o.setAttribute(`color`,new b(a,3)),o}function K(e,t){H.setHex(t);let n=e.getAttribute(`position`).count,r=new Float32Array(n*3);for(let e=0;e<n;e++)r[e*3]=H.r,r[e*3+1]=H.g,r[e*3+2]=H.b;return e.setAttribute(`color`,new m(r,3)),e}var q=new t(3810322),J=new t(5913118),tt=new t(8016432),nt=new t(4160052),Y=new T,rt={chargeEnd:.78,travelEnd:1.72,impactEnd:2.38},it=9,at=new T,ot={chargeEnd:.85,travelEnd:1.44,impactEnd:2.12},st=9,X=new T,ct={chargeEnd:.72,travelEnd:1.18,impactEnd:1.88},lt=12,Z=new T,ut={chargeEnd:.88,travelEnd:1.48,impactEnd:2.15},dt=10,Q=new T,en=new E,tn={chargeEnd:.82,travelEnd:1.28,impactEnd:1.92},nn=10,rn=new T,an={chargeEnd:.85,travelEnd:1.48,impactEnd:2.02},on=10,sn=[{id:`squarcio-cielo`,index:1,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,summary:`Fendente verticale, spalti spezzati, fenditura cosmica permanente`,accent:`#5ce6ff`,createEffect:function(r,i){let{casterPos:o,targetPos:s,arenaState:c}=i,l=c.sharedTextures,u=oe(1001),d=new te;d.name=`Magic_SquarcioDelCielo`,r.add(d);let f=[],m=[],h=e=>(f.push(e),e),g=e=>(m.push(e),e),v=g(new D({map:l.ring,color:8122111,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),y=new C(h(new p(3.8,3.8)),v);y.position.set(o.x,1.55,o.z-.15),y.rotation.order=`YZX`,y.rotation.y=Math.PI/2,y.visible=!1,d.add(y);let b=h(new e(.11,0)),x=g(new D({color:0xbef8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),S=new re(b,x,34);S.frustumCulled=!1,S.visible=!1,d.add(S);let w=Array.from({length:34},()=>{let e=u()*Math.PI*2,t=(u()-.4)*2.5;return new E(Math.cos(e)*(2+u()*1.8),t,Math.sin(e)*(1.2+u()*1.1))}),T=g(new _({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new t(0xf0feff)},uRim:{value:new t(4114687)}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uCore;
      uniform vec3 uRim;
      varying vec2 vUv;
      ${j}

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        // Curved crescent blade arching toward +X
        float arch = 0.52 * (1.0 - p.y * p.y);
        float dLead = p.x - arch;
        float thick = max(0.02, (1.0 - p.y * p.y) * 0.72);
        if (dLead > 0.14 || dLead < -thick - 0.16) discard;

        float streak = fbm(vec2(p.x * 5.0 - uTime * 9.0, p.y * 14.0));
        float leadingEdge = exp(-abs(dLead) * 28.0);
        float tail = smoothstep(-thick - 0.12, -0.02, dLead) * smoothstep(0.12, -0.02, dLead);
        float energy = tail * (0.45 + streak * 0.85);
        float hot = smoothstep(0.62, 0.78, leadingEdge + energy * 0.4);

        vec3 col = mix(uRim, uCore, clamp(leadingEdge * 0.9 + hot * 0.7, 0.0, 1.0));
        col += vec3(1.0) * leadingEdge * 0.95;

        float alpha = clamp(energy * 0.95 + leadingEdge, 0.0, 1.0) * smoothstep(1.0, 0.75, abs(p.y)) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `})),ne=new C(h(new p(5.6,11.4)),T);ne.rotation.y=Math.PI/2,ne.visible=!1,d.add(ne);let O=g(le(0xf4ffff,4379391,{speed:7.5,stretch:3,softness:1.4,opacityScale:1.05})),ue=new C(h(new ee(.65,1.85,22.5,16,1,!0)),O);ue.position.set(0,9.5,-12.6),ue.visible=!1,d.add(ue);let M=g(new D({map:l.ring,color:0xc28eff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),N=new C(h(new p(4.2,4.2)),M);N.position.set(0,3.4,-11.4),N.visible=!1,d.add(N);let P=h(new a(.42,0)),F=g(new n({color:0xcbb89e,roughness:.88,metalness:.05})),I=new re(P,F,46);I.frustumCulled=!1,I.visible=!1,d.add(I);let L=Array.from({length:46},(e,t)=>({x0:(u()-.5)*7.2,y0:1.4+u()*5.8,z0:-12.8+(u()-.5)*2.4,vx:(u()-.5)*9.5+(t%2==0?-2:2),vy:2.5+u()*6.8,vz:1.6+u()*7.5,rotSpeed:(u()-.5)*7.5,scale:.42+u()*.95,rx:u()*Math.PI,ry:u()*Math.PI})),R=g(new _({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${j}

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float edgeWave = sin(p.y * 16.0 + uTime * 6.5) * 0.055 + cos(p.y * 27.0 - uTime * 9.0) * 0.032;
        float halfW = pow(max(0.0, 1.0 - p.y * p.y), 0.7) * 0.76 + edgeWave;
        float dist = abs(p.x) - halfW;
        if (dist > 0.24) discard;

        float aura = smoothstep(0.24, -0.02, dist);
        float rim = exp(-abs(dist) * 26.0);
        float whiteCoreRim = exp(-abs(dist) * 72.0);
        float inside = smoothstep(0.01, -0.05, dist);

        float ang = atan(p.y * 1.4, p.x * 2.2);
        float rad = length(vec2(p.x * 1.7, p.y));
        float swirl = fbm(vec2(ang * 3.0 + rad * 6.0 - uTime * 1.5, rad * 4.2 + uTime * 0.7));
        float swirl2 = fbm(vec2(p.x * 5.4 - uTime * 0.8, p.y * 4.2 + uTime * 1.0));

        vec3 voidCol = vec3(0.015, 0.008, 0.05);
        vec3 nebMag = vec3(0.76, 0.16, 1.0) * smoothstep(0.32, 0.86, swirl);
        vec3 nebCyan = vec3(0.16, 0.88, 1.0) * smoothstep(0.40, 0.90, swirl2);

        vec2 starGrid = floor(vec2(vUv.x * 30.0, vUv.y * 58.0));
        vec2 starF = fract(vec2(vUv.x * 30.0, vUv.y * 58.0)) - 0.5;
        float sHash = hash(starGrid);
        float starTwinkle = 0.5 + 0.5 * sin(uTime * 5.2 + sHash * 31.4);
        float star = step(0.925, sHash) * smoothstep(0.28, 0.02, length(starF)) * starTwinkle;

        vec3 innerCol = voidCol + nebMag * 1.05 + nebCyan * 0.95 + vec3(0.96, 0.99, 1.0) * star * 1.65;
        vec3 edgeCol = mix(vec3(0.22, 0.88, 1.0), vec3(0.9, 0.34, 1.0), 0.5 + 0.5 * sin(p.y * 7.0 - uTime * 5.0));
        vec3 finalCol = innerCol * inside + edgeCol * (rim * 1.4 + aura * 0.5) + vec3(1.0) * whiteCoreRim * 1.3;

        float alpha = clamp(max(inside, aura * 0.86), 0.0, 1.0) * uOpacity;
        gl_FragColor = vec4(finalCol, alpha);
      }
    `})),z=new C(h(new p(8.2,19.6)),R);z.name=`SquarcioRiftPlane`,z.position.set(0,6.2,-15.2),z.visible=!1,d.add(z);let de=g(new D({map:l.skyRift,color:0xae9eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),B=new C(h(new p(9,20.6)),de);B.name=`SquarcioRiftBack`,B.position.set(0,6.2,-15.5),B.visible=!1,d.add(B);let V=g(new _({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new t(0xeefeff)},uOuter:{value:new t(4114687)}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uCore;
      uniform vec3 uOuter;
      varying vec2 vUv;
      ${j}

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float jag = (fbm(vec2(p.y * 7.0, 2.3)) - 0.5) * 0.32;
        float d = abs(p.x - jag);
        float pulse = 0.85 + 0.15 * sin(p.y * 12.0 - uTime * 6.5);
        float outer = exp(-d * 6.5) * pulse;
        float core = exp(-d * 24.0);
        float endFade = smoothstep(1.0, 0.65, abs(p.y));
        vec3 col = mix(uOuter, uCore, clamp(core * 1.15, 0.0, 1.0));
        col += vec3(1.0) * smoothstep(0.65, 0.95, core) * 0.9;
        float alpha = clamp(outer * 0.88 + core, 0.0, 1.0) * endFade * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `})),H=new C(h(new p(1.65,16.8)),V);H.rotation.x=-Math.PI/2,H.position.set(0,.035,(o.z+s.z)/2-2.2),H.visible=!1,d.add(H);let et=h(new p(1.1,4.4)),U=g(new D({map:l.bolt,color:0xaef6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),W=new re(et,U,10);W.name=`SquarcioRiftArcs`,W.frustumCulled=!1,W.visible=!1,d.add(W);let G=!0,K=0,q=`carica`,J=0,tt=!1,nt=e=>{if(!G)return;K+=e;let t=se(K,tn);if(q=t.phase,J=t.progress,R.uniforms.uTime.value=K,T.uniforms.uTime.value=K,O.uniforms.uTime.value=K,V.uniforms.uTime.value=K,q===`carica`){let e=J;y.visible=!0,y.rotation.z=K*3.1,y.scale.setScalar(.3+ae(e)*.92),v.opacity=Math.sin(A(e)*Math.PI*.85)*.98,S.visible=!0,x.opacity=Math.min(1,e*1.45);let t=1-ce(e);for(let e=0;e<34;e++)en.copy(w[e]).multiplyScalar(.12+t*1.05),Q.position.set(o.x+en.x,1.55+en.y,o.z-.15+en.z),Q.rotation.set(K*5+e,K*3.5,0),Q.scale.set(.55+(1-t)*.65,1.25+(1-t)*.85,.55),Q.updateMatrix(),S.setMatrixAt(e,Q.matrix);S.instanceMatrix.needsUpdate=!0,H.visible=e>.45,V.uniforms.uOpacity.value=A((e-.45)/.55)*.72,H.scale.set(.52,.35,1)}else if(q===`viaggio`){let e=J;v.opacity=Math.max(0,(1-e*2.8)*.9),y.visible=v.opacity>.01,S.visible=!1,ne.visible=!0;let t=ie.lerp(o.z-.2,-13.6,ce(e));if(ne.position.set(0,3.8,t),ne.scale.set(1.15+e*1.25,.95+e*.9,1),T.uniforms.uOpacity.value=e<.86?1:(1-e)*7,H.visible=!0,H.scale.set(.85+e*.55,A(.28+e*.88),1),V.uniforms.uOpacity.value=.95,c.targetDummy&&t<s.z+.6){let e=A((s.z+.6-t)/3.8);c.targetDummy.root.position.x=s.x+e*1.3,c.targetDummy.root.rotation.z=-e*.48}}else if(q===`impatto`){let e=J;if(tt||(tt=!0,c.shatteredStand=!0,c.onShake(.95,.68),c.onFlash(`#d8f8ff`,.62)),ne.visible=!1,y.visible=!1,ue.visible=!0,ue.scale.set(1.65-e*.95,1,1.65-e*.95),O.uniforms.uOpacity.value=(1-e)*1.05,N.visible=!0,N.scale.setScalar(.8+k(e)*5.8),N.rotation.z=K*1.5,M.opacity=(1-e)*.95,z.visible=!0,z.scale.set(ae(Math.min(1,e*1.4)),k(Math.min(1,e*1.25)),1),R.uniforms.uOpacity.value=A(e*1.7),B.visible=!0,B.scale.copy(z.scale),de.opacity=A(e*1.5)*.48,c.backStand){let t=k(e);c.backStand.position.y=c.backStandBasePos.y-t*2.15,c.backStand.rotation.x=-t*.26,c.backStand.rotation.z=t*.065,c.backStand.scale.set(1+t*.2,1-t*.16,1)}I.visible=!0;let t=e*1.18;for(let e=0;e<46;e++){let n=L[e],r=n.x0+n.vx*t,i=Math.max(.18,n.y0+n.vy*t-6.4*t*t),a=n.z0+n.vz*t;Q.position.set(r,i,a),Q.rotation.set(n.rx+n.rotSpeed*t,n.ry+n.rotSpeed*t*.7,0),Q.scale.setScalar(n.scale),Q.updateMatrix(),I.setMatrixAt(e,Q.matrix)}I.instanceMatrix.needsUpdate=!0,c.skyTint.setHex(1971776),c.skyTintMix=Math.max(c.skyTintMix,e*.56)}else{ue.visible=!1,N.visible=!1,z.visible=!0;let e=1+Math.sin(K*2)*.032;z.scale.set(e,1,1),R.uniforms.uOpacity.value=1,B.visible=!0,B.scale.set(e*1.05,1.02,1),de.opacity=.42+Math.sin(K*3.2)*.1,H.visible=!0,V.uniforms.uOpacity.value=.84+Math.sin(K*3)*.14,H.scale.set(1.05,1.28,1),W.visible=!0,U.opacity=.8;for(let e=0;e<10;e++){let t=Math.sin(K*16+e*3.7)>.35?1:.001,n=e%2==0?1:-1,r=1.4+e%5*2.4;Q.position.set(n*(1.85+Math.sin(K+e)*.35),r,-14.8),Q.rotation.set(0,0,n*.45+Math.sin(K*8+e)*.18),Q.scale.set(t*.9,t*.85,1),Q.updateMatrix(),W.setMatrixAt(e,Q.matrix)}W.instanceMatrix.needsUpdate=!0,I.visible=!0;let t=c.gravityScale;for(let e=0;e<46;e++){let n=L[e],r=e<14?2.2+e%5*1.4+Math.sin(K*1.6+e)*.45:t<.6?.9+Math.sin(K*1.4+e)*.35:0,i=e<14?.55:2.1,a=Math.max(.22,n.y0+n.vy*i-6.4*i*i);Q.position.set(n.x0+n.vx*i*.72,e<14?r:a+r,n.z0+n.vz*i*.7),Q.rotation.set(n.rx+K*(e<14?.4:0)+n.rotSpeed*1.1,n.ry+n.rotSpeed*.8,0),Q.scale.setScalar(n.scale),Q.updateMatrix(),I.setMatrixAt(e,Q.matrix)}I.instanceMatrix.needsUpdate=!0}},Y=()=>{K=0,q=`carica`,J=0,tt=!1,G=!1,y.visible=!1,S.visible=!1,ne.visible=!1,ue.visible=!1,N.visible=!1,I.visible=!1,z.visible=!1,B.visible=!1,H.visible=!1,W.visible=!1};return{id:`squarcio-cielo`,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,accent:`#5ce6ff`,drawCallBudget:nn,get phase(){return q},get phaseProgress(){return J},get active(){return G},get elapsed(){return K},update:nt,reset:Y,dispose:()=>{Y(),r.remove(d),f.forEach(e=>e.dispose()),m.forEach(e=>e.dispose())}}}},{id:`caduta-luna`,index:2,label:`Caduta Luna`,shortLabel:`Luna`,summary:`Luna precipita, cratere luminoso e gravità ridotta`,accent:`#a9bfff`,createEffect:function(t,r){let{targetPos:i,arenaState:s}=r,c=s.sharedTextures,u=oe(2002),d=new te;d.name=`Magic_CadutaLuna`,t.add(d);let f=[],m=[],h=e=>(f.push(e),e),g=e=>(m.push(e),e),_=g(new D({map:c.ring,color:0xbacaff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),v=new C(h(new p(8.8,8.8)),_);v.rotation.x=-Math.PI/2,v.position.set(i.x,8.6,i.z),v.visible=!1,d.add(v);let y=g(new n({map:c.moon,color:0xd0d8f8,emissive:3886486,emissiveIntensity:.52,roughness:.82,metalness:.06})),b=new C(h(new l(2.55,28,20)),y);b.visible=!1,d.add(b);let w=g(new S({map:c.glow,color:9349375,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),T=new x(w);T.visible=!1,d.add(T);let E=g(ue(0xfff4c8,0xff8a2b,0xc82218,4.8)),ne=new C(h(new o(3.25,10.6,18,6,!0)),E);ne.visible=!1,d.add(ne);let O=g(new D({map:c.ring,color:0xc2d8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),j=new C(h(new p(9.4,9.4)),O);j.rotation.set(-Math.PI*.42,.16,0),j.position.set(i.x,1.35,i.z),j.visible=!1,d.add(j);let M=g(new D({map:c.crack,color:8697087,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),N=new C(h(new p(11.4,11.4)),M);N.rotation.x=-Math.PI/2,N.position.set(i.x,.04,i.z),N.visible=!1,d.add(N);let L=g(new D({map:c.ring,color:0xe6eeff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),R=new C(h(new p(3,3)),L);R.rotation.x=-Math.PI/2,R.position.set(i.x,.25,i.z),R.visible=!1,d.add(R);let z=g(le(0xe8f2ff,6065407,{speed:3.6,stretch:2.2,softness:1.5,opacityScale:.85})),de=new C(h(new ee(3.8,2.4,16.5,18,1,!0)),z);de.position.set(i.x,7.6,i.z),de.visible=!1,d.add(de);let B=h(new a(.35,0)),V=g(new n({color:0x9ea2b8,emissive:2503782,emissiveIntensity:.28,roughness:.88,metalness:.08})),H=new re(B,V,52);H.frustumCulled=!1,H.visible=!1,d.add(H);let et=Array.from({length:52},(e,t)=>{let n=t<22;return{isRim:n,a:t/(n?22:30)*Math.PI*2+u()*.4,r:n?2.55+u()*1.15:1.2+u()*4.8,baseY:n?.16:.85+u()*3.8,scale:n?.9+u()*1.1:.34+u()*.58,phase:u()*Math.PI*2,speed:.45+u()*.85}}),U=h(new e(.09,0)),W=g(new D({color:0xd4e6ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),G=new re(U,W,42);G.frustumCulled=!1,G.visible=!1,d.add(G);let K=!0,q=0,J=`carica`,tt=0,nt=!1,Y=e=>{if(!K)return;q+=e;let t=se(q,F);if(J=t.phase,tt=t.progress,E.uniforms.uTime.value=q,z.uniforms.uTime.value=q,J===`carica`){let e=tt;v.visible=!0,v.rotation.z=q*1.6,v.scale.setScalar(.3+ae(e)*.95),_.opacity=A(e*1.45)*.94,b.visible=!0,b.position.set(i.x+1.7,13.4,i.z-2),b.scale.setScalar(.3+k(e)*.72),b.rotation.y=q*.45,T.visible=!0,T.position.copy(b.position),T.scale.setScalar(4.2+e*4.8),w.opacity=e*.85,s.skyTint.setHex(1580100),s.skyTintMix=Math.max(s.skyTintMix,e*.56)}else if(J===`viaggio`){let t=tt,n=ce(t);b.visible=!0,b.position.set(ie.lerp(i.x+1.7,i.x,n),ie.lerp(13.4,.95,n),ie.lerp(i.z-2,i.z,n)),b.scale.setScalar(1),b.rotation.x+=e*1.6,T.visible=!0,T.position.copy(b.position),T.scale.setScalar(9),w.opacity=.92,ne.visible=!0,ne.position.set(b.position.x+.45,b.position.y+3.8,b.position.z-.55),ne.rotation.z=-.22,ne.rotation.x=.16,E.uniforms.uOpacity.value=(1-t*.15)*.96,_.opacity=(1-t)*.75}else if(J===`impatto`){let e=tt;nt||(nt=!0,s.gravityScale=.35,s.onShake(1.05,.82),s.onFlash(`#e6eeff`,.7)),v.visible=!1,ne.visible=!1,b.visible=!0,b.position.set(i.x,.65-k(e)*.58,i.z),T.position.copy(b.position),T.scale.setScalar(8.4),w.opacity=.7,de.visible=!0,de.scale.set(.65+k(e)*.95,1,.65+k(e)*.95),z.uniforms.uOpacity.value=(1-e*.78)*.92,j.visible=!0,j.rotation.z=q*.75,j.scale.setScalar(.5+ae(e)*.65),O.opacity=A(e*1.4)*.72,N.visible=!0,N.scale.setScalar(.55+k(e)*.9),M.opacity=.98,R.visible=!0,R.scale.setScalar(1+k(e)*6.5),L.opacity=(1-e)*.98,H.visible=!0;let t=k(e);for(let e=0;e<52;e++){let n=et[e],r=n.isRim?n.baseY+t*.45:n.baseY*t*1.6;P.position.set(i.x+Math.cos(n.a)*(n.r*(.45+.55*t)),r,i.z+Math.sin(n.a)*(n.r*(.45+.55*t))),P.rotation.set(q*n.speed+e,q*.6,0),P.scale.setScalar(n.scale),P.updateMatrix(),H.setMatrixAt(e,P.matrix)}H.instanceMatrix.needsUpdate=!0,s.targetDummy&&(s.targetDummy.root.position.set(i.x+1.85,k(e)*2.2,i.z+1.25),s.targetDummy.root.rotation.x=e*.65)}else{R.visible=!1,N.visible=!0,M.opacity=.78+Math.sin(q*2.2)*.14,de.visible=!0,de.scale.setScalar(1.05+Math.sin(q*1.4)*.05),z.uniforms.uOpacity.value=.32,j.visible=!0,j.rotation.z=q*.32,j.scale.setScalar(1.12),O.opacity=.68,b.visible=!0,b.position.set(i.x,.06,i.z),b.rotation.y+=e*.12,T.visible=!0,T.position.set(i.x,.9,i.z),T.scale.setScalar(8.2+Math.sin(q*1.8)*.65),w.opacity=.6,H.visible=!0;for(let e=0;e<52;e++){let t=et[e],n=t.isRim?0:Math.sin(q*t.speed+t.phase)*.62,r=t.isRim?0:q*.12;P.position.set(i.x+Math.cos(t.a+r)*t.r,t.baseY+n,i.z+Math.sin(t.a+r)*t.r),P.rotation.set(q*.4*t.speed+e,q*.3,0),P.scale.setScalar(t.scale),P.updateMatrix(),H.setMatrixAt(e,P.matrix)}H.instanceMatrix.needsUpdate=!0,G.visible=!0,W.opacity=.88;for(let e=0;e<42;e++){let t=(q*.34+e*.17)%1,n=e*2.39996+q*.28,r=1.4+e%6*.85;P.position.set(i.x+Math.cos(n)*r,t*7.8,i.z+Math.sin(n)*r),P.scale.setScalar(Math.sin(t*Math.PI)*1.4),P.rotation.set(q,q*.7,0),P.updateMatrix(),G.setMatrixAt(e,P.matrix)}G.instanceMatrix.needsUpdate=!0,s.targetDummy&&(s.targetDummy.root.position.y=2.15+Math.sin(q*1.2)*.42)}},rt=()=>{q=0,J=`carica`,tt=0,nt=!1,K=!1,v.visible=!1,b.visible=!1,T.visible=!1,ne.visible=!1,j.visible=!1,N.visible=!1,R.visible=!1,de.visible=!1,H.visible=!1,G.visible=!1};return{id:`caduta-luna`,label:`Caduta Luna`,shortLabel:`Luna`,accent:`#a9bfff`,drawCallBudget:I,get phase(){return J},get phaseProgress(){return tt},get active(){return K},get elapsed(){return q},update:Y,reset:rt,dispose:()=>{rt(),t.remove(d),f.forEach(e=>e.dispose()),m.forEach(e=>e.dispose())}}}},{id:`mare-celeste`,index:3,label:`Mare Celeste`,shortLabel:`Mare`,summary:`Oceano sopra l’arena crolla e allaga la pedana`,accent:`#4ad4ff`,createEffect:function(t,n){let{arenaRadius:r,arenaState:i}=n,a=i.sharedTextures,s=oe(3003),c=new te;c.name=`Magic_MareCeleste`,t.add(c);let l=[],u=[],d=e=>(l.push(e),e),f=e=>(u.push(e),e),m=f(N(a.water)),h=new C(d(new p((r+1.2)*2,(r+1.2)*2,22,22)),m);h.rotation.x=Math.PI/2,h.position.y=8.4,h.visible=!1,c.add(h);let g=f(new D({map:a.ring,color:0xc2f6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),_=new C(d(new p(13.2,13.2)),g);_.rotation.x=-Math.PI/2,_.position.y=8.25,_.visible=!1,c.add(_);let y=f(M(749496,0xe8fdff)),b=new C(d(new ee(r*.94,r*.98,9.6,36,1,!0)),y);b.position.y=4.6,b.visible=!1,c.add(b);let x=d(new o(.88,5.2,12,1,!0));x.translate(0,2.6,0);let S=f(M(2668784,0xf2ffff)),w=new re(x,S,12);w.frustumCulled=!1,w.visible=!1,c.add(w);let T=f(new D({map:a.ring,color:0xe6fcff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),E=new C(d(new p(4.4,4.4)),T);E.rotation.x=-Math.PI/2,E.position.y=.42,E.visible=!1,c.add(E);let ne=d(new e(.12,0)),O=f(new D({color:9170687,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),j=new re(ne,O,68);j.frustumCulled=!1,j.visible=!1,c.add(j);let le=Array.from({length:68},()=>({a:s()*Math.PI*2,r:s()*(r-.25),hOff:s()*6.5,speed:.7+s()*1.1,scale:.55+s()*1.25})),ue=f(N(a.water)),P=d(new p((r-.08)*2,(r-.08)*2,28,28)),F=new C(P,ue);F.rotation.x=-Math.PI/2,F.position.y=.4,F.visible=!1,c.add(F);let I=f(new D({color:0xf2fdff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),L=new C(d(new v(r-.62,r-.12,42)),I);L.rotation.x=-Math.PI/2,L.position.y=.45,L.visible=!1,c.add(L);let R=f(new D({map:a.glow,color:3725567,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),z=new C(d(new p(14,14)),R);z.rotation.x=-Math.PI/2,z.position.y=.48,z.visible=!1,c.add(z);let de=!0,B=0,V=`carica`,H=0,et=!1,U=e=>{if(!de)return;B+=e;let t=se(B,ot);if(V=t.phase,H=t.progress,m.uniforms.uTime.value=B,ue.uniforms.uTime.value=B,y.uniforms.uTime.value=B,S.uniforms.uTime.value=B,a.water.offset.x=B*.14%1,a.water.offset.y=B*.09%1,V===`carica`){let e=H;h.visible=!0,h.scale.setScalar(.25+ae(e)*.78),h.position.y=8.4+Math.sin(B*3)*.14,m.uniforms.uOpacity.value=A(e*1.4)*.9,_.visible=!0,_.rotation.z=-B*1.3,_.scale.setScalar(.35+k(e)*.75),g.opacity=A(e*1.35)*.85,i.skyTint.setHex(1458798),i.skyTintMix=Math.max(i.skyTintMix,e*.45)}else if(V===`viaggio`){let e=H,t=ce(e);h.visible=!0,h.position.y=ie.lerp(8.4,.8,t),m.uniforms.uOpacity.value=.95,g.opacity=(1-e)*.82,b.visible=!0,b.scale.set(1,.3+e*.9,1),b.position.y=ie.lerp(7.2,3.4,t),y.uniforms.uOpacity.value=.88,j.visible=!0,O.opacity=.85;let n=h.position.y;for(let e=0;e<68;e++){let t=le[e],r=(B*(1.2+t.speed*.5)+t.hOff*.17)%1,i=ie.lerp(Math.max(1.2,n-.35),.35,r);at.position.set(Math.cos(t.a)*t.r,i,Math.sin(t.a)*t.r),at.scale.set(t.scale*.28,t.scale*3.1,t.scale*.28),at.rotation.set(0,0,0),at.updateMatrix(),j.setMatrixAt(e,at.matrix)}j.instanceMatrix.needsUpdate=!0}else if(V===`impatto`){let e=H;et||(et=!0,i.onShake(.85,.65),i.onFlash(`#aef8ff`,.6)),h.visible=!1,_.visible=!1;let t=(1-e)*.85;y.uniforms.uOpacity.value=t,b.visible=t>.01,w.visible=!0;let n=Math.sin(e*Math.PI)*1.55;S.uniforms.uOpacity.value=(1-e*.45)*.95;for(let e=0;e<12;e++){let t=e/12*Math.PI*2,i=r-.85;at.position.set(Math.cos(t)*i,.25,Math.sin(t)*i),at.rotation.set(0,-t,-.22),at.scale.set(.95,Math.max(.05,n),.95),at.updateMatrix(),w.setMatrixAt(e,at.matrix)}w.instanceMatrix.needsUpdate=!0,E.visible=!0,E.scale.setScalar(1+k(e)*3.4),T.opacity=(1-e)*.98,F.visible=!0,F.position.y=.1+k(e)*.34,ue.uniforms.uOpacity.value=A(e*1.6)*.86,L.visible=!0,I.opacity=A(e*1.5)*.82,z.visible=!0,R.opacity=A(e*1.5)*.28,j.visible=!0,O.opacity=(1-e*.4)*.92;for(let t=0;t<68;t++){let n=le[t],r=Math.sin(e*Math.PI)*(2.2+n.speed*2.1);at.position.set(Math.cos(n.a)*(n.r*(.82+e*.22)),.42+r,Math.sin(n.a)*(n.r*(.82+e*.22))),at.scale.setScalar(n.scale),at.updateMatrix(),j.setMatrixAt(t,at.matrix)}j.instanceMatrix.needsUpdate=!0}else{E.visible=!1,b.visible=!1,w.visible=!1,F.visible=!0,F.position.y=.42+Math.sin(B*2)*.05,ue.uniforms.uOpacity.value=.84,L.visible=!0,L.position.y=F.position.y+.06,I.opacity=.56+Math.sin(B*2.8)*.18,z.visible=!0,R.opacity=.2+Math.sin(B*1.9)*.06,j.visible=!0,O.opacity=.54;for(let e=0;e<68;e++){let t=le[e],n=Math.abs(Math.sin(B*t.speed*1.8+t.hOff))*.36;at.position.set(Math.cos(t.a+B*.06)*t.r,F.position.y+n,Math.sin(t.a+B*.06)*t.r),at.scale.setScalar(t.scale*.36),at.updateMatrix(),j.setMatrixAt(e,at.matrix)}j.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=.34+Math.sin(B*2.3)*.12,i.targetDummy.root.rotation.z=Math.sin(B*1.6)*.14)}},W=()=>{B=0,V=`carica`,H=0,et=!1,de=!1,h.visible=!1,_.visible=!1,b.visible=!1,w.visible=!1,E.visible=!1,j.visible=!1,F.visible=!1,L.visible=!1,z.visible=!1};return{id:`mare-celeste`,label:`Mare Celeste`,shortLabel:`Mare`,accent:`#4ad4ff`,drawCallBudget:st,get phase(){return V},get phaseProgress(){return H},get active(){return de},get elapsed(){return B},update:U,reset:W,dispose:()=>{W(),t.remove(c),l.forEach(e=>e.dispose()),u.forEach(e=>e.dispose())}}}},{id:`foresta-primordiale`,index:4,label:`Foresta Primordiale`,shortLabel:`Foresta`,summary:`Radici e alberi spaccano l’arena e imprigionano il bersaglio`,accent:`#6ee062`,createEffect:function(e,t){let{targetPos:o,arenaState:c}=t,l=c.sharedTextures,d=oe(4004),g=new te;g.name=`Magic_ForestaPrimordiale`,e.add(g);let _=[],v=[],y=[],b=e=>(_.push(e),e),x=e=>(v.push(e),e),S=e=>(y.push(e),e.frustumCulled=!1,e.instanceMatrix.setUsage(u),e.visible=!1,g.add(e),e),T=new E(o.x,0,o.z-2.75),ne=x(new D({map:l.ring,color:9305970,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),O=new C(b(new p(8.4,8.4)),ne);O.rotation.x=-Math.PI/2,O.position.set(o.x,.05,o.z),O.visible=!1,g.add(O);let ce=x(new D({map:l.crack,color:7667550,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),j=new C(b(new p(13.2,13.2)),ce);j.rotation.x=-Math.PI/2,j.position.set(o.x,.04,o.z-.7),j.visible=!1,g.add(j);let ue=x(new n({vertexColors:!0,roughness:.94,metalness:0,flatShading:!0})),M=[],N=[],P=[];M.push(W([new E(0,-.9,0),new E(.2,2.1,.18),new E(-.14,4.6,.62),new E(.24,7,1.18),new E(.04,8.9,1.78),new E(-.12,10.3,2.25)],1.72,.42,9,12,q,tt,1.3));for(let[e,t,n,r]of[[.95,2.6,.55,.62],[-.85,4.4,.75,.5],[.7,6.3,1.15,.42],[-.55,1.2,-.7,.72]]){let i=new h(r,0);i.scale(1,1.35,1),i.translate(e,t,n),M.push(K(i,4993048))}[[-.36,1,5.4],[.38,1,5.2],[-1,.42,4.3],[1,.38,4.5],[-.92,-.55,3.9],[.95,-.5,4.1],[-.25,-1,3.6],[.3,-1,3.8]].forEach(([e,t,n],r)=>{let i=1/Math.hypot(e,t),a=e*i,o=t*i,s=(d()-.5)*.7;M.push(W([new E(a*.55,1.75,o*.55),new E(a*n*.34-o*s*.4,.62,o*n*.34+a*s*.4),new E(a*n*.68-o*s,.16,o*n*.68+a*s),new E(a*n,.52,o*n)],.62,.09,7,9,J,nt,2.1+r))}),[[6,-1,.55,5.2,2],[6.5,1,.5,5.4,2.2],[7.1,-.85,-.35,4.6,2.4],[7.6,.9,-.3,4.8,2.5],[8.2,-.45,.95,4.4,2.3],[8.6,.5,.9,4.2,2.4],[9.2,-.15,-.7,3.6,2.1],[9.6,.2,.45,3.2,1.9]].forEach(([e,t,n,r,i],a)=>{let o=1/Math.hypot(t,n),s=t*o,c=n*o,l=.1*Math.sin(e),u=.35+e*.16,f=new E(l+s*r*.52,e+i*.42,u+c*r*.52),p=new E(l+s*r,e+i,u+c*r);N.push(p),M.push(W([new E(l,e,u),f,p],.44-a*.02,.07,7,8,J,tt,4.2+a));let m=new E(f.x+s*1.5+(d()-.5),f.y+1.7,f.z+c*1.5);if(N.push(m),M.push(W([f.clone(),m],.16,.04,5,5,tt,nt,7.7+a)),n>.4){let e=2.2+d()*1.4,t=new E(f.x+(d()-.5)*.5,f.y-e,f.z+.3);P.push(t),M.push(W([f.clone(),new E(f.x+.18,f.y-e*.55,f.z+.12),t],.055,.025,5,6,nt,nt,9.1+a))}});let F=new C(b(G(M)),ue);F.position.copy(T),F.visible=!1,g.add(F);let I=x(new n({vertexColors:!0,emissive:3124794,emissiveIntensity:.55,roughness:.85,metalness:.04,flatShading:!0})),L=[];for(let e=0;e<4;e++){let t=e/4*Math.PI*2,n=[];for(let e=0;e<=14;e++){let r=e/14,i=t+r*Math.PI*4.3,a=ie.lerp(1.02,.7,r);n.push(new E(Math.cos(i)*a,-.15+r*3,Math.sin(i)*a))}L.push(W(n,.2,.075,6,28,q,nt,12+e))}for(let[e,t,n,r]of[[.78,.92,.125,.1],[1.82,.82,.11,-.08]]){let i=new w(t,n,6,22);i.rotateX(Math.PI/2+r),i.translate(0,e,0),L.push(K(i,4993048))}for(let e=0;e<5;e++){let t=e/5*Math.PI*2+.35,n=Math.cos(t),r=Math.sin(t);L.push(W([new E(n*1.3,-.2,r*1.3),new E(n*1.02,1.5,r*1.02),new E(n*.55,2.75,r*.55),new E(n*.12,3.3,r*.12)],.17,.045,6,10,J,nt,17+e))}let R=new C(b(G(L)),I);R.position.set(o.x,0,o.z),R.visible=!1,g.add(R);let z=b(G([W([new E(0,-.4,0),new E(.12,1.7,.05),new E(-.06,3.3,.12)],.34,.13,7,7,q,tt,21),W([new E(0,2.3,.08),new E(-.95,3.35,.3)],.13,.04,5,4,J,nt,22),W([new E(0,2.7,.1),new E(.9,3.8,-.15)],.12,.04,5,4,J,nt,23)])),de=[2.75,2.25,1.72,1.25,.78,.3,-.25,-.85,-1.45,-2.05,-2.6,3.1].map((e,t)=>{let n=4.3+d()*2.9,r=Math.sin(e)*n,i=-Math.cos(e)*n*.82-.6;i>2.6&&Math.abs(r)<3.4&&(r=Math.sign(r||1)*(3.4+d())),i=Math.max(i,-6.4);let a=r<-3.2;return{x:r,z:i,scale:(.92+d()*.5)*(a?.78:1),rot:d()*Math.PI*2,delay:.12+t%6*.09+d()*.05}}),B=S(new re(z,ue,de.length)),Y=b(new h(1,1));{let e=Y.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getX(t),r=e.getY(t),i=e.getZ(t),a=Math.sin(n*12.9898+r*78.233+i*37.719)*43758.5453,o=.88+(a-Math.floor(a))*.3;e.setXYZ(t,n*o,r*o*.72,i*o)}Y.computeVertexNormals()}let rt=x(new n({color:0xffffff,roughness:.92,metalness:0,flatShading:!0,emissive:864016,emissiveIntensity:.5})),it=[],at=[1989670,2783792,1526304,3507514,2190138,4889662];N.forEach((e,t)=>{it.push({pos:e.clone().add(T).add(new E(0,.55,0)),scale:1.55+d()*.95,rot:d()*Math.PI*2,delay:.25+t%5*.07,sway:1})});for(let e=0;e<20;e++){let e=d()*Math.PI*2,t=Math.sqrt(d());it.push({pos:new E(o.x+Math.cos(e)*t*5.9,9.3+(d()-.35)*1.8-t*1.15,o.z-.7+Math.sin(e)*t*3.4),scale:1.6+d()*1.05,rot:d()*Math.PI*2,delay:.3+t*.35,sway:1})}for(let e=0;e<7;e++)it.push({pos:new E(o.x+(d()-.5)*7.6,7.6+d()*1,o.z+.6+d()*2.2),scale:1.15+d()*.8,rot:d()*Math.PI*2,delay:.45+e*.05,sway:1});P.forEach((e,t)=>{it.push({pos:e.clone().add(T),scale:.42+d()*.22,rot:d()*Math.PI*2,delay:.55+t*.04,sway:1.6})}),de.forEach(e=>{for(let t=0;t<2;t++)it.push({pos:new E(o.x+e.x+(t===0?0:(d()-.5)*1.5),(t===0?3.85:3.25)*e.scale,o.z+e.z+(t===0?.1:(d()-.5)*1.2)),scale:(t===0?1.35:.95)*e.scale,rot:d()*Math.PI*2,delay:e.delay+.18+t*.08,sway:0})});let ot=S(new re(Y,rt,it.length));it.forEach((e,t)=>{H.setHex(at[t%at.length]),H.offsetHSL((d()-.5)*.03,0,(d()-.5)*.05),ot.setColorAt(t,H)}),ot.instanceColor&&(ot.instanceColor.needsUpdate=!0);let st=b(new f(1.15,.24,.92)),X=x(new n({color:0xffffff,roughness:.95,flatShading:!0})),ct=[],lt=(e,t,n,r,i)=>{for(let a=0;a<n;a++){let o=a/n*Math.PI*2+d()*.4,s=r+d()*(i-r);ct.push({x:e+Math.cos(o)*s,z:t+Math.sin(o)*s,angle:o,tilt:.45+d()*.65,scale:.8+d()*1.15,delay:d()*.25})}};lt(T.x,T.z,13,1.7,3.1),lt(o.x,o.z,9,1.25,2.15),lt(o.x,o.z+1.4,6,2.6,4.2);let Z=S(new re(st,X,ct.length));ct.forEach((e,t)=>{H.setHex([0x9a8d76,8747622,0xb0a189,7825743][t%4]),Z.setColorAt(t,H)}),Z.instanceColor&&(Z.instanceColor.needsUpdate=!0);let ut=b(new a(.21,0)),dt=x(new n({color:0xffffff,roughness:.96,flatShading:!0})),Q=S(new re(ut,dt,44)),en=Array.from({length:44},(e,t)=>{let n=t<44*.55,r=d()*Math.PI*2,i=n?1.2+d()*1.6:.7+d()*.9,a=1+d()*1.9;return H.setHex([7031850,9075294,5521439,0x9c8b6d][t%4]),Q.setColorAt(t,H),{ox:(n?T.x:o.x)+Math.cos(r)*i,oz:(n?T.z:o.z)+Math.sin(r)*i,vx:Math.cos(r)*a,vz:Math.sin(r)*a,vy:2.6+d()*2.8,scale:.55+d()*1.25,spin:3+d()*6,delay:d()*.16}});Q.instanceColor&&(Q.instanceColor.needsUpdate=!0);let tn=x(le(0xeaffc4,5234780,{speed:1.15,stretch:1.2,softness:1.25,opacityScale:.42})),nn=[];for(let[e,t,n,r,i,a]of[[o.x-.6,o.z+.4,-.16,.05,.85,2.5],[o.x+2.9,o.z+1.8,-.24,-.08,.55,1.7],[o.x-3.4,o.z+2.4,-.12,.14,.5,1.55],[o.x+.9,o.z-2.2,-.2,-.16,.65,1.9]]){let o=new ee(i,a,12.5,12,1,!0);o.rotateZ(n),o.rotateX(r),o.translate(e,5.6,t),nn.push(K(o,0xffffff))}let rn=new C(b(G(nn)),tn);rn.visible=!1,g.add(rn);let an=b(new p(.34,.34)),on=x(new D({map:l.leaf,transparent:!0,opacity:0,side:2,depthWrite:!1})),sn=S(new re(an,on,66)),cn=Array.from({length:66},()=>({x:(d()-.5)*11,z:(d()-.5)*7.5,phase:d(),speed:.1+d()*.09,scale:.75+d()*.7})),ln=new Float32Array(252),un=b(new r),dn=new m(ln,3);dn.setUsage(u),un.setAttribute(`position`,dn);let er=x(new s({map:l.glow,color:0xb6ff8f,size:.34,transparent:!0,opacity:0,depthWrite:!1,blending:2,sizeAttenuation:!0,toneMapped:!1})),tr=new i(un,er);tr.frustumCulled=!1,tr.visible=!1,g.add(tr);let nr=Array.from({length:84},()=>({angle:d()*Math.PI*2,radius:.6+d()*5.6,phase:d(),speed:.07+d()*.1,drift:.25+d()*.6})),rr=x(new D({map:l.ring,color:0xc9ffa8,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),ir=new C(b(new p(3.2,3.2)),rr);ir.rotation.x=-Math.PI/2,ir.position.set(o.x,.16,o.z-.8),ir.visible=!1,g.add(ir);let ar=!0,$=0,or=`carica`,sr=0,cr=!1,lr=!1,ur=e=>{if(!ar)return;$+=e;let t=se($,et);or=t.phase,sr=t.progress,tn.uniforms.uTime.value=$;let n=A(($-et.chargeEnd)/.62),r=k(n),i=A(($-.98)/.55),a=n>=1?Math.sin(($-1.44)*5.2)*Math.exp(-($-1.44)*2.6):0;if(or===`carica`){let e=sr;O.visible=!0,O.rotation.z=$*1.5,O.scale.setScalar(.25+ae(e)*1),ne.opacity=A(e*1.5)*.95,j.visible=!0,j.scale.setScalar(.3+k(e)*.48),ce.opacity=.25+e*.65,c.onShake(.05+e*.1,.2)}else j.visible=!0,j.scale.setScalar(.78+r*.3),ce.opacity=or===`conseguenze`?.55+Math.sin($*2.1)*.13:.92,O.visible=or!==`conseguenze`,O.visible&&(O.rotation.z=$*1.5,O.scale.setScalar(1.25+r*.55),ne.opacity=or===`viaggio`?.75:(1-sr)*.7);if(n>0){cr||(cr=!0,c.onShake(.55,.5)),F.visible=!0;let e=ae(n);F.scale.set(.62+r*.38,Math.max(.02,e),.62+r*.38),F.position.y=-1.5*(1-r),F.rotation.z=a*.035+Math.sin($*.7)*.006*r,F.rotation.x=a*.02}if(i>0){R.visible=!0;let e=ie.lerp(1.3,1,k(i)),t=or===`conseguenze`?1+Math.sin($*2.6)*.022:1;R.scale.set(e*t,Math.max(.03,ae(i)),e*t),R.rotation.y=(1-k(i))*1.15+$*.045*i,I.emissiveIntensity=.5+i*.35+Math.sin($*3.4)*.16}if($>.95){B.visible=!0;for(let e=0;e<de.length;e++){let t=de[e],n=ae(A(($-.95-t.delay)/.55));V.position.set(o.x+t.x,0,o.z+t.z),V.rotation.set(0,t.rot,0),V.scale.set(t.scale,Math.max(.01,n*t.scale),t.scale),V.updateMatrix(),B.setMatrixAt(e,V.matrix)}B.instanceMatrix.needsUpdate=!0}if(n>.08){ot.visible=!0;let e=1+Math.sin($*1.15)*.018;for(let t=0;t<it.length;t++){let n=it[t],i=ae(A(($-et.chargeEnd-n.delay)/.5)),a=Math.max(.001,i*n.scale*(n.sway>0?e:1));V.position.copy(n.pos),n.sway>0&&(V.position.x+=Math.sin($*.7+n.rot)*.09*n.sway*r,V.position.y+=Math.sin($*.9+n.rot*2)*.05*n.sway),V.rotation.set(0,n.rot+$*.02*n.sway,0),V.scale.set(a,a*.82,a),V.updateMatrix(),ot.setMatrixAt(t,V.matrix)}ot.instanceMatrix.needsUpdate=!0}if(n>0){Z.visible=!0;for(let e=0;e<ct.length;e++){let t=ct[e],r=ae(A((n-t.delay)/Math.max(.2,1-t.delay)));V.position.set(t.x+Math.cos(t.angle)*r*.22,.05+Math.sin(t.tilt*r)*.42*t.scale,t.z+Math.sin(t.angle)*r*.22),V.rotation.set(Math.sin(t.angle)*t.tilt*r,-t.angle,-Math.cos(t.angle)*t.tilt*r),V.scale.setScalar(t.scale),V.updateMatrix(),Z.setMatrixAt(e,V.matrix)}Z.instanceMatrix.needsUpdate=!0}if($>.9){Q.visible=!0;for(let e=0;e<44;e++){let t=en[e],n=Math.max(0,$-.9-t.delay),r=2*t.vy/9.8,i=Math.min(n,r);V.position.set(t.ox+t.vx*i,Math.max(.1*t.scale,t.vy*n-4.9*n*n),t.oz+t.vz*i),V.rotation.set(i*t.spin+e,i*t.spin*.7,e*1.3),V.scale.setScalar(t.scale),V.updateMatrix(),Q.setMatrixAt(e,V.matrix)}Q.instanceMatrix.needsUpdate=!0}if($>1.25){rn.visible=!0;let e=A(($-1.25)/.5);tn.uniforms.uOpacity.value=e*(or===`conseguenze`?.72+Math.sin($*1.3)*.13:.9),c.skyTint.setHex(1919526),c.skyTintMix=Math.max(c.skyTintMix,e*.42)}if($>1.3){sn.visible=!0,on.opacity=A(($-1.3)/.6)*.94;for(let e=0;e<66;e++){let t=cn[e],n=(t.phase+$*t.speed)%1;V.position.set(o.x+t.x+Math.sin($*1.4+e*2.1)*.55,8.8*(1-n)+.3,o.z+t.z+Math.cos($*1.1+e*1.7)*.4),V.rotation.set($*2.1+e,$*1.5+e*.6,$*1.2),V.scale.setScalar(t.scale),V.updateMatrix(),sn.setMatrixAt(e,V.matrix)}sn.instanceMatrix.needsUpdate=!0}tr.visible=!0,er.opacity=A($/.9)*.85;for(let e=0;e<84;e++){let t=nr[e],n=(t.phase+$*t.speed)%1,i=t.angle+$*t.drift*.35;ln[e*3]=o.x+Math.cos(i)*t.radius,ln[e*3+1]=.25+n*(2.2+r*4.6),ln[e*3+2]=o.z-.6+Math.sin(i)*t.radius*.82}if(un.getAttribute(`position`).needsUpdate=!0,or===`impatto`){lr||(lr=!0,c.onShake(.88,.6),c.onFlash(`#b4ff9c`,.5)),ir.visible=!0;let e=sr;ir.scale.setScalar(.6+k(e)*3.4),rr.opacity=(1-e)*.85}else ir.visible=!1;if(c.targetDummy){let e=k(i);c.targetDummy.root.position.y=e*.26+(or===`conseguenze`?Math.sin($*1.7)*.03:0),c.targetDummy.root.rotation.z=or===`impatto`?Math.sin(sr*Math.PI*3)*.13*e:Math.sin($*2.3)*.045*e,c.targetDummy.root.rotation.x=Math.sin($*1.9+1)*.035*e}},dr=()=>{$=0,or=`carica`,sr=0,cr=!1,lr=!1,ar=!1,O.visible=!1,j.visible=!1,F.visible=!1,R.visible=!1,B.visible=!1,ot.visible=!1,Z.visible=!1,Q.visible=!1,rn.visible=!1,sn.visible=!1,tr.visible=!1,ir.visible=!1,c.targetDummy&&(c.targetDummy.root.position.y=0,c.targetDummy.root.rotation.set(0,0,0))};return{id:`foresta-primordiale`,label:`Foresta Primordiale`,shortLabel:`Foresta`,accent:`#6ee062`,drawCallBudget:U,get phase(){return or},get phaseProgress(){return sr},get active(){return ar},get elapsed(){return $},update:ur,reset:dr,dispose:()=>{dr(),e.remove(g),y.forEach(e=>e.dispose()),_.forEach(e=>e.dispose()),v.forEach(e=>e.dispose())}}}},{id:`sole-nero`,index:5,label:`Sole Nero`,shortLabel:`Sole Nero`,summary:`Eclissi totale, lance d’ombra e fuoco potenziato`,accent:`#ff702e`,createEffect:function(t,r){let{targetPos:i,arenaRadius:a,arenaState:s}=r,c=s.sharedTextures,u=oe(5005),d=new te;d.name=`Magic_SoleNero`,t.add(d);let f=[],m=[],h=e=>(f.push(e),e),g=e=>(m.push(e),e),v=g(new D({color:196870})),y=new C(h(new l(2.05,24,18)),v);y.position.set(i.x,7.6,i.z+2.6),y.visible=!1,d.add(y);let b=g(new _({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${j}

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float a = atan(p.y, p.x);

        float flare = fbm(vec2(a * 6.0 + uTime * 0.9, r * 5.5 - uTime * 1.8));
        float flare2 = fbm(vec2(a * 12.0 - uTime * 1.4, r * 8.0 - uTime * 2.6));
        float combined = flare * 0.62 + flare2 * 0.38;

        float ringRadius = 0.355;
        float innerCut = smoothstep(ringRadius - 0.015, ringRadius + 0.025, r);
        float brightRim = exp(-pow(abs(r - ringRadius) * 28.0, 1.25));
        float outerGlow = exp(-max(0.0, r - ringRadius) * (4.6 - combined * 2.8)) * smoothstep(1.0, 0.44, r);

        vec3 coreGold = vec3(1.0, 0.94, 0.68);
        vec3 flameOrange = vec3(1.0, 0.34, 0.05);
        vec3 deepCrimson = vec3(0.78, 0.03, 0.14);

        vec3 col = mix(deepCrimson, flameOrange, smoothstep(0.16, 0.65, combined)) * outerGlow * 1.55;
        col += coreGold * brightRim * 1.65;
        col *= innerCut;

        float alpha = clamp((brightRim + outerGlow * 0.9) * innerCut, 0.0, 1.0) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `})),x=new C(h(new p(11.6,11.6)),b);x.position.set(i.x,7.6,i.z+2.5),x.rotation.y=Math.PI/2,x.visible=!1,d.add(x);let S=g(new D({map:c.ring,color:0xffc066,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new C(h(new p(5.6,5.6)),S);w.position.set(i.x,7.6,i.z+2.7),w.rotation.order=`YZX`,w.rotation.y=Math.PI/2,w.visible=!1,d.add(w);let T=h(new o(.28,4.8,5));T.translate(0,2.4,0);let E=g(new n({color:1706018,emissive:8524854,emissiveIntensity:.68,roughness:.24,metalness:.72})),ne=new re(T,E,26);ne.frustumCulled=!1,ne.visible=!1,d.add(ne);let ie=Array.from({length:26},(e,t)=>({a:t/26*Math.PI*2+(u()-.5)*.16,rad:t<10?.95+u()*.65:2.15+u()*2.25,inwardTilt:.2+u()*.3,scale:.68+u()*.72})),O=h(new o(.95,7,12,5,!0));O.translate(0,3.5,0);let ce=g(ue(0xffe08a,0xff4c12,8128544,4.6)),M=new re(O,ce,8);M.frustumCulled=!1,M.visible=!1,d.add(M);let N=g(new D({map:c.glow,color:5113370,transparent:!0,opacity:0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-1})),P=new C(h(new p(11.4,11.4)),N);P.rotation.x=-Math.PI/2,P.position.set(i.x,.04,i.z),P.visible=!1,d.add(P);let F=g(new D({map:c.crack,color:0xff561c,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),I=new C(h(new p(10.6,10.6)),F);I.rotation.x=-Math.PI/2,I.position.set(i.x,.045,i.z),I.visible=!1,d.add(I);let L=g(new D({map:c.ring,color:0xff8028,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),R=new C(h(new p(3.2,3.2)),L);R.rotation.x=-Math.PI/2,R.position.set(i.x,.25,i.z),R.visible=!1,d.add(R);let z=h(new e(.075,0)),de=g(new D({color:0xff9a36,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),B=new re(z,de,56);B.frustumCulled=!1,B.visible=!1,d.add(B);let V=g(le(0xffb454,0xd8182a,{speed:6,stretch:2.6,softness:1.4,opacityScale:.95})),H=new C(h(new ee(.75,2.35,10.8,16,1,!0)),V);H.position.set(i.x,4.8,i.z),H.visible=!1,d.add(H);let et=!0,U=0,W=`carica`,G=0,K=!1,q=e=>{if(!et)return;U+=e;let t=se(U,ut);if(W=t.phase,G=t.progress,b.uniforms.uTime.value=U,ce.uniforms.uTime.value=U,V.uniforms.uTime.value=U,W===`carica`){let e=G;y.visible=!0,y.scale.setScalar(.2+ae(e)*.85),x.visible=!0,x.scale.setScalar(.35+k(e)*.72),b.uniforms.uOpacity.value=A(e*1.5),w.visible=!0,w.rotation.z=U*1.8,w.scale.setScalar(.25+ae(e)*.85),S.opacity=e*.92,s.skyTint.setHex(1443090),s.skyTintMix=Math.max(s.skyTintMix,e*.78),P.visible=!0,N.opacity=e*.65,P.scale.setScalar(.35+e*.68)}else if(W===`viaggio`){let e=G;y.visible=!0,y.scale.setScalar(1),x.visible=!0,x.scale.setScalar(1.06+Math.sin(U*8)*.04),b.uniforms.uOpacity.value=1,w.rotation.z=U*2.4,ne.visible=!0;let t=k(e);for(let e=0;e<26;e++){let n=ie[e],r=i.x+Math.cos(n.a)*n.rad,a=i.z+Math.sin(n.a)*n.rad;Z.position.set(r,-.4+t*.35,a),Z.rotation.set(-Math.sin(n.a)*n.inwardTilt,0,Math.cos(n.a)*n.inwardTilt),Z.scale.set(n.scale*.92,Math.max(.05,t*n.scale),n.scale*.92),Z.updateMatrix(),ne.setMatrixAt(e,Z.matrix)}ne.instanceMatrix.needsUpdate=!0,I.visible=!0,F.opacity=e*.85}else if(W===`impatto`){let e=G;K||(K=!0,s.fireBoost=2.65,s.onShake(.92,.72),s.onFlash(`#ff6622`,.62)),H.visible=!0,H.scale.set(1.25-e*.72,1,1.25-e*.72),V.uniforms.uOpacity.value=(1-e)*.96,R.visible=!0,R.scale.setScalar(1+k(e)*5.6),L.opacity=(1-e)*.98,I.visible=!0,F.opacity=.95,N.opacity=.84,s.skyTint.setHex(1180687),s.skyTintMix=.84,M.visible=!0,ce.uniforms.uOpacity.value=A(e*1.6)*.98;for(let t=0;t<8;t++){let n=t/8*Math.PI*2+.35,r=a-1.15,i=.88+Math.sin(U*9+t*1.7)*.22;Z.position.set(Math.cos(n)*r,0,Math.sin(n)*r),Z.rotation.set(0,n,0),Z.scale.set(1,ae(e)*i,1),Z.updateMatrix(),M.setMatrixAt(t,Z.matrix)}M.instanceMatrix.needsUpdate=!0,s.targetDummy&&(s.targetDummy.root.rotation.x=-k(e)*.42,s.targetDummy.root.position.y=Math.sin(e*Math.PI)*.78),B.visible=!0,de.opacity=.95;for(let e=0;e<56;e++){let t=(U*.65+e*.13)%1,n=e*2.39996,r=.9+e%7*.85;Z.position.set(i.x+Math.cos(n)*r,t*7.8,i.z+Math.sin(n)*r),Z.scale.setScalar(Math.sin(t*Math.PI)*1.55),Z.rotation.set(U*3,U*2,0),Z.updateMatrix(),B.setMatrixAt(e,Z.matrix)}B.instanceMatrix.needsUpdate=!0}else{H.visible=!1,R.visible=!1,y.visible=!0,x.visible=!0,x.scale.setScalar(1.04+Math.sin(U*2.2)*.04),b.uniforms.uOpacity.value=1,w.visible=!0,w.rotation.z=U*.55,S.opacity=.75,I.visible=!0,F.opacity=.7+Math.sin(U*3)*.16,ne.visible=!0;for(let e=0;e<26;e++){let t=ie[e],n=i.x+Math.cos(t.a)*t.rad,r=i.z+Math.sin(t.a)*t.rad;Z.position.set(n,-.08,r),Z.rotation.set(-Math.sin(t.a)*t.inwardTilt,0,Math.cos(t.a)*t.inwardTilt),Z.scale.set(t.scale*.94,t.scale,t.scale*.94),Z.updateMatrix(),ne.setMatrixAt(e,Z.matrix)}ne.instanceMatrix.needsUpdate=!0,M.visible=!0,ce.uniforms.uOpacity.value=.82;for(let e=0;e<8;e++){let t=e/8*Math.PI*2+.35,n=a-1.15,r=.72+Math.sin(U*8+e*1.9)*.22;Z.position.set(Math.cos(t)*n,0,Math.sin(t)*n),Z.rotation.set(0,t,0),Z.scale.set(.9,r,.9),Z.updateMatrix(),M.setMatrixAt(e,Z.matrix)}M.instanceMatrix.needsUpdate=!0,B.visible=!0,de.opacity=.9;for(let e=0;e<56;e++){let t=(U*.48+e*.13)%1,n=e*2.39996+U*.18,r=1+e%7*.85;Z.position.set(i.x+Math.cos(n)*r,t*8.4,i.z+Math.sin(n)*r),Z.scale.setScalar(Math.sin(t*Math.PI)*1.4),Z.rotation.set(U*2,U,0),Z.updateMatrix(),B.setMatrixAt(e,Z.matrix)}B.instanceMatrix.needsUpdate=!0}},J=()=>{U=0,W=`carica`,G=0,K=!1,et=!1,y.visible=!1,x.visible=!1,w.visible=!1,ne.visible=!1,M.visible=!1,P.visible=!1,I.visible=!1,R.visible=!1,B.visible=!1,H.visible=!1};return{id:`sole-nero`,label:`Sole Nero`,shortLabel:`Sole Nero`,accent:`#ff702e`,drawCallBudget:dt,get phase(){return W},get phaseProgress(){return G},get active(){return et},get elapsed(){return U},update:q,reset:J,dispose:()=>{J(),t.remove(d),f.forEach(e=>e.dispose()),m.forEach(e=>e.dispose())}}}},{id:`gravita-rovesciata`,index:6,label:`Gravità Rovesciata`,shortLabel:`Gravità`,summary:`Detriti e bersaglio sollevati, poi schianto devastante`,accent:`#c27bff`,createEffect:function(e,r){let{targetPos:i,arenaState:a}=r,o=a.sharedTextures,s=oe(6006),c=new te;c.name=`Magic_GravitaRovesciata`,e.add(c);let u=[],d=[],m=e=>(u.push(e),e),h=e=>(d.push(e),e),g=h(new _({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${j}

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float a = atan(p.y, p.x);
        float swirl = fbm(vec2(a * 2.5 + r * 6.0 - uTime * 3.0, r * 4.0));
        float arms = sin(a * 6.0 + r * 14.0 - uTime * 7.2) * 0.5 + 0.5;
        float rings = sin(r * 26.0 - uTime * 8.0) * 0.5 + 0.5;
        float core = exp(-r * r * 16.0);
        float fade = smoothstep(1.0, 0.3, r);
        vec3 col = mix(vec3(0.42, 0.08, 0.92), vec3(0.96, 0.62, 1.0), (arms * 0.55 + rings * 0.25 + swirl * 0.3));
        col += vec3(1.0, 0.94, 1.0) * core * 1.65;
        float alpha = (arms * 0.52 + rings * 0.22 + core) * fade * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `})),v=new C(m(new p(13.6,13.6)),g);v.rotation.x=-Math.PI/2,v.position.set(i.x,.055,i.z),v.visible=!1,c.add(v);let y=h(new D({map:o.ring,color:0xd08eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),b=new C(m(new p(6.8,6.8)),y);b.rotation.x=-Math.PI/2,b.position.set(i.x,.1,i.z),b.visible=!1,c.add(b);let x=h(le(0xf2d8ff,9320703,{speed:-5.5,stretch:2.8,softness:1.5,opacityScale:.34})),S=new C(m(new ee(4.6,3.2,12.8,20,1,!0)),x);S.position.set(i.x,6,i.z),S.visible=!1,c.add(S);let w=h(new D({map:o.ring,color:0xe6c8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),T=new C(m(new p(5.6,5.6)),w);T.rotation.x=-Math.PI/2,T.position.set(i.x,.5,i.z),T.visible=!1,c.add(T);let E=new C(m(new p(7.2,7.2)),w);E.rotation.x=-Math.PI/2,E.position.set(i.x,7.4,i.z),E.visible=!1,c.add(E);let ne=m(new f(.5,.38,.44)),O=h(new n({color:0xbba88c,emissive:4988282,emissiveIntensity:.38,roughness:.85,metalness:.08})),ue=new re(ne,O,64);ue.frustumCulled=!1,ue.visible=!1,c.add(ue);let M=Array.from({length:64},(e,t)=>({a:t/64*Math.PI*2+s()*.4,r:.8+s()*4.8,maxH:3.6+s()*4.4,scale:.52+s()*1.05,rotSpeed:(s()-.5)*5,phase:s()*Math.PI*2})),N=h(new D({map:o.crack,color:0xc27bff,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),P=new C(m(new p(11.4,11.4)),N);P.rotation.x=-Math.PI/2,P.position.set(i.x,.04,i.z),P.visible=!1,c.add(P);let F=m(new f(.07,1.85,.07)),I=h(new D({color:0xe8c8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),L=new re(F,I,38);L.frustumCulled=!1,L.visible=!1,c.add(L);let R=h(new _({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uColor:{value:new t(0xc878ff)}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec2 vUv;
      ${j}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.2);
        float band = smoothstep(0.72, 0.94, sin(vUv.y * 28.0 - uTime * 14.0) * 0.5 + 0.5);
        float n = fbm(vec2(vUv.x * 16.0, vUv.y * 8.0 - uTime * 6.0));
        vec3 col = mix(uColor, vec3(1.0), fresnel * 0.65 + band * 0.4);
        float alpha = clamp(fresnel * 1.15 + band * 0.35 * n, 0.0, 1.0) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `})),z=new C(m(new l(1.85,24,16,0,Math.PI*2,0,Math.PI/2)),R);z.position.set(i.x,0,i.z),z.visible=!1,c.add(z);let de=!0,B=0,V=`carica`,H=0,et=!1,U=e=>{if(!de)return;B+=e;let t=se(B,rt);if(V=t.phase,H=t.progress,g.uniforms.uTime.value=B,x.uniforms.uTime.value=B,R.uniforms.uTime.value=B,V===`carica`){let e=H;v.visible=!0,g.uniforms.uOpacity.value=A(e*1.45),b.visible=!0,b.rotation.z=B*2.4,b.scale.setScalar(.3+ae(e)*1.45),y.opacity=A(e*1.5)*.92,L.visible=!0,I.opacity=e*.78;for(let e=0;e<38;e++){let t=(B*1.6+e*.23)%1,n=e*2.39996,r=1+e%6*.85;Y.position.set(i.x+Math.cos(n)*r,t*7.2,i.z+Math.sin(n)*r),Y.rotation.set(0,0,0),Y.scale.setScalar(1),Y.updateMatrix(),L.setMatrixAt(e,Y.matrix)}L.instanceMatrix.needsUpdate=!0,a.skyTint.setHex(2625602),a.skyTintMix=Math.max(a.skyTintMix,e*.56)}else if(V===`viaggio`){let e=H;a.gravityScale=-1;let t=k(e);v.visible=!0,g.uniforms.uOpacity.value=.72,S.visible=!0,x.uniforms.uOpacity.value=.65+Math.sin(B*8)*.14,T.visible=!0,T.position.y=.5+t*6,T.rotation.z=-B*3.4,w.opacity=.95,E.visible=!0,E.rotation.z=B*2.8,ue.visible=!1;for(let e=0;e<64;e++){let n=M[e];Y.position.set(Math.cos(n.a+B*.2)*n.r,.22+t*n.maxH,Math.sin(n.a+B*.2)*n.r),Y.rotation.set(B*n.rotSpeed,B*n.rotSpeed*.6,e),Y.scale.setScalar(n.scale),Y.updateMatrix(),ue.setMatrixAt(e,Y.matrix)}ue.instanceMatrix.needsUpdate=!0,a.targetDummy&&(a.targetDummy.root.position.y=t*5.6,a.targetDummy.root.rotation.x=t*Math.PI*1.15,a.targetDummy.root.rotation.z=Math.sin(B*4.5)*.28),L.visible=!0,I.opacity=.92;for(let e=0;e<38;e++){let t=(B*2.4+e*.23)%1,n=e*2.39996,r=1+e%6*.85;Y.position.set(i.x+Math.cos(n)*r,t*8.6,i.z+Math.sin(n)*r),Y.scale.set(1.05,1.85,1.05),Y.updateMatrix(),L.setMatrixAt(e,Y.matrix)}L.instanceMatrix.needsUpdate=!0}else if(V===`impatto`){let e=H,t=ce(Math.min(1,e*2.1)),n=A((e-.45)/.55);e>.42&&!et&&(et=!0,a.gravityScale=1,a.onShake(1.08,.78),a.onFlash(`#e4c0ff`,.68)),S.visible=e<.45,x.uniforms.uOpacity.value=(1-e*2.2)*.68,E.visible=!1,w.opacity=(1-e)*.75,y.opacity=(1-e)*.85,g.uniforms.uOpacity.value=(1-e*.55)*.9,ue.visible=!1;for(let e=0;e<64;e++){let r=M[e],i=ie.lerp(.22+r.maxH,.18,t),a=n>0?Math.sin(n*Math.PI)*.78:0;Y.position.set(Math.cos(r.a)*(r.r+n*.55),i+a,Math.sin(r.a)*(r.r+n*.55)),Y.rotation.set(B*r.rotSpeed*(1-n*.8),B*.8,e),Y.scale.setScalar(r.scale),Y.updateMatrix(),ue.setMatrixAt(e,Y.matrix)}ue.instanceMatrix.needsUpdate=!0,a.targetDummy&&(a.targetDummy.root.position.y=ie.lerp(5.6,0,t),a.targetDummy.root.rotation.x=ie.lerp(Math.PI*1.15,Math.PI*.48,t)),e>.42&&(z.visible=!0,z.scale.setScalar(.85+k(n)*4.2),R.uniforms.uOpacity.value=(1-n)*.96,P.visible=!0,P.scale.setScalar(.6+k(n)*.5),N.opacity=A(n*1.45)*.94)}else{z.visible=!1,S.visible=!1,T.visible=!1,E.visible=!1,b.visible=!1,v.visible=!0,g.uniforms.uOpacity.value=.42,P.visible=!0,N.opacity=.72+Math.sin(B*2.4)*.14,L.visible=!0,I.opacity=.42;for(let e=0;e<38;e++){let t=(B*.65+e*.23)%1,n=e*2.39996,r=1.2+e%6*.85;Y.position.set(i.x+Math.cos(n)*r,t*5.8,i.z+Math.sin(n)*r),Y.scale.set(.75,.75,.75),Y.updateMatrix(),L.setMatrixAt(e,Y.matrix)}L.instanceMatrix.needsUpdate=!0,ue.visible=!1;for(let e=0;e<64;e++){let t=M[e],n=e%4==0?.68+Math.sin(B*1.6+t.phase)*.28:0;Y.position.set(Math.cos(t.a)*(t.r+.55),.18+n,Math.sin(t.a)*(t.r+.55)),Y.rotation.set(.3+e*.4,t.a,.2),Y.scale.setScalar(t.scale),Y.updateMatrix(),ue.setMatrixAt(e,Y.matrix)}ue.instanceMatrix.needsUpdate=!0}},W=()=>{B=0,V=`carica`,H=0,et=!1,de=!1,v.visible=!1,b.visible=!1,S.visible=!1,T.visible=!1,E.visible=!1,ue.visible=!1,P.visible=!1,L.visible=!1,z.visible=!1};return{id:`gravita-rovesciata`,label:`Gravità Rovesciata`,shortLabel:`Gravità`,accent:`#c27bff`,drawCallBudget:it,get phase(){return V},get phaseProgress(){return H},get active(){return de},get elapsed(){return B},update:U,reset:W,dispose:()=>{W(),e.remove(c),u.forEach(e=>e.dispose()),d.forEach(e=>e.dispose())}}}},{id:`drago-tempesta`,index:7,label:`Drago Tempesta`,shortLabel:`Drago`,summary:`Drago di fulmini attraversa l’arena con scarica finale`,accent:`#4cd8ff`,createEffect:function(e,i){let{casterPos:a,targetPos:s,arenaState:c}=i,l=(a.x+s.x)/2,u=(a.z+s.z)/2,d=c.sharedTextures,f=oe(7007),m=new te;m.name=`Magic_DragoTempesta`,e.add(m);let h=[],g=[],v=e=>(h.push(e),e),y=e=>(g.push(e),e),w=y(new D({map:d.ring,color:6479103,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),T=new C(v(new p(20.5,20.5)),w);T.rotation.x=-Math.PI/2,T.position.set(l,10.9,u),T.visible=!1,m.add(T);let E=new C(v(new p(13,13)),w);E.rotation.x=-Math.PI/2,E.position.set(l,9.7,u),E.visible=!1,m.add(E);let ce={uTime:{value:0},uFlash:{value:0},uOpacity:{value:0}},ue=y(new _({transparent:!0,depthWrite:!1,side:2,uniforms:ce,vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uFlash;
        uniform float uOpacity;
        varying vec2 vUv;

        float hash2(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
            mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise2(p);
            p = p * 2.05 + vec2(3.1, -1.7);
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 centered = (vUv - 0.5) * 2.0;
          float r = length(centered);
          float angle = atan(centered.y, centered.x) - uTime * 0.42;
          vec2 swirlUv = vec2(cos(angle), sin(angle)) * r * 2.4 + vec2(uTime * 0.12, -uTime * 0.09);
          float n = fbm(swirlUv);
          float radialMask = smoothstep(1.05, 0.1, r);
          float density = smoothstep(0.15, 0.62, n) * radialMask;
          if (density < 0.02) discard;

          vec3 darkCore = vec3(0.006, 0.006, 0.016);
          vec3 stormEdge = vec3(0.095, 0.065, 0.15);
          vec3 col = mix(darkCore, stormEdge, smoothstep(0.3, 0.9, n));
          // Bordo argento-violetto dove la nube si assottiglia: silhouette.
          col += vec3(0.16, 0.12, 0.26) * (1.0 - smoothstep(0.05, 0.45, density)) * 0.55;

          // Lampi interni: due tasche di luce nelle fessure, come Tornado
          // ma piu' forti (sceniche): la tempesta si illumina da dentro.
          vec2 flashSpot = vec2(sin(uTime * 2.1) * 0.3, cos(uTime * 1.7) * 0.26);
          vec2 flashSpot2 = vec2(cos(uTime * 1.3 + 2.0) * 0.42, sin(uTime * 1.9 + 1.0) * 0.34);
          float hotspot = smoothstep(0.72, 0.04, length(centered - flashSpot));
          float hotspot2 = smoothstep(0.6, 0.04, length(centered - flashSpot2));
          float boltGlow = uFlash * (hotspot * (0.22 + (1.0 - n) * 0.95) + hotspot2 * (0.14 + (1.0 - n) * 0.6));
          col += vec3(0.55, 0.82, 1.38) * boltGlow;
          gl_FragColor = vec4(col, clamp(density * 1.6, 0.0, 0.98) * uOpacity);
        }
      `})),M=e=>{let t=[],n=[],i=[],a=new O,o=new ne;e.forEach((e,r)=>{let s=new p(e.w,e.h);o.set(e.rot[0],e.rot[1],e.rot[2]),a.makeRotationFromEuler(o),a.setPosition(e.pos[0],e.pos[1],e.pos[2]),s.applyMatrix4(a);let c=s.getAttribute(`position`),l=s.getAttribute(`uv`);for(let e=0;e<c.count;e++)t.push(c.getX(e),c.getY(e),c.getZ(e)),n.push(l.getX(e),l.getY(e));let u=s.getIndex();for(let e=0;e<u.count;e++)i.push(u.getX(e)+r*4);s.dispose()});let s=new r;return s.setAttribute(`position`,new b(t,3)),s.setAttribute(`uv`,new b(n,2)),s.setIndex(i),v(s)},N=[];for(let e=0;e<6;e++)N.push({w:34-Math.abs(e-2.5)*1.8,h:34-Math.abs(e-2.5)*1.8,pos:[l-1.4+Math.cos(e*1.7)*1.3,8.35+e*.48,u+Math.sin(e*1.7)*1],rot:[-Math.PI/2+(e-2.5)*.15,0,e*1.05]});for(let e=0;e<5;e++)N.push({w:34,h:10,pos:[l-5.4+e*2.2,10.7+e%2*.55,u+(e-2)*1.5],rot:[(e-2)*.07,Math.PI/2+(e-2)*.22,0]});for(let e=0;e<3;e++)N.push({w:14.5-e*1.8,h:14.5-e*1.8,pos:[s.x+Math.cos(e*2.2)*.8,7.9+e*.58,s.z+Math.sin(e*2.2)*.7],rot:[-Math.PI/2+(e-1)*.22,0,e*1.4]});let P=new C(M(N),ue);P.frustumCulled=!1,P.visible=!1,P.renderOrder=1,m.add(P);let F=(e,t=0,n=1)=>{if(P.visible=e>.02,!P.visible)return;ce.uTime.value=nn,ce.uOpacity.value=Math.min(1,e*1.18);let r=n*(1+t*.07);P.scale.set(r,1,r),P.rotation.y=nn*.05*(1+t*1.8);let i=Math.max(0,Math.sin(nn*16.5)*Math.sin(nn*4.3+.6)),a=+(Math.sin(nn*26+1.2)>.6),o=Math.min(1,e/.85);ce.uFlash.value=Math.min(1.25,Math.max(i*1.3,a))*o*(.75+t*.45)},I=v(new ee(.36,.44,.96,7));I.rotateX(Math.PI/2);let V=y(new _({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:.96}},vertexShader:`
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vColor;
      void main() {
        vUv = uv;
        #ifdef USE_INSTANCING_COLOR
          vColor = instanceColor;
        #else
          vColor = vec3(0.35, 0.85, 1.0);
        #endif
        vec4 worldPos = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
          worldPos = instanceMatrix * worldPos;
          n = mat3(instanceMatrix) * n;
        #endif
        vec4 mv = modelViewMatrix * worldPos;
        vNormal = normalize(normalMatrix * n);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vColor;
      ${j}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.1);
        float arc = fbm(vec2(vUv.x * 8.0 - uTime * 8.5, vUv.y * 12.0 + uTime * 4.5));
        float bolt = smoothstep(0.60, 0.72, arc);
        vec3 baseCol = mix(vColor * 0.45, vColor * 1.35, fresnel + bolt * 0.6);
        vec3 col = mix(baseCol, vec3(0.95, 1.0, 1.0), smoothstep(0.55, 0.9, fresnel + bolt * 0.85));
        gl_FragColor = vec4(col, uOpacity * clamp(0.62 + fresnel * 0.45 + bolt * 0.4, 0.0, 1.0));
      }
    `})),H=new re(I,V,56),et=new t;for(let e=0;e<56;e++){let n=e/55;n<.22?et.setHex(0xf2feff).lerp(new t(4972799),n/.22):n<.65?et.setHex(4972799).lerp(new t(2059263),(n-.22)/.43):et.setHex(2059263).lerp(new t(7022832),(n-.65)/.35),H.setColorAt(e,et)}H.instanceColor&&(H.instanceColor.needsUpdate=!0),H.frustumCulled=!1,H.visible=!1,m.add(H);let U=v(new o(.24,.85,4));U.translate(0,.34,0);let W=y(new D({color:0xdffbff,transparent:!0,opacity:.92,blending:2,depthWrite:!1,toneMapped:!1})),G=new re(U,W,28);G.frustumCulled=!1,G.visible=!1,m.add(G);let K=v(new o(.72,2.45,4));K.rotateX(Math.PI/2);let q=y(new n({color:795736,emissive:4579583,emissiveIntensity:1.35,roughness:.22,metalness:.58,toneMapped:!1})),J=new C(K,q);J.visible=!1,m.add(J);let tt=y(new S({map:d.glow,color:4641535,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),nt=new x(tt);nt.scale.setScalar(3.4),nt.visible=!1,m.add(nt);let Y=v(new o(.14,1.8,5));Y.rotateX(-Math.PI*.62);let rt=new re(Y,W,2);rt.frustumCulled=!1,rt.visible=!1,m.add(rt);let it=y(le(0xffffff,4115199,{speed:11,stretch:4,softness:1.35,opacityScale:1.15})),at=new C(v(new ee(.95,1.85,13.5,16,1,!0)),it);at.position.set(s.x,6.2,s.z),at.visible=!1,m.add(at);let ot=v(new p(1.15,4.4)),st=y(new D({map:d.bolt,color:0x9ef4ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),X=new re(ot,st,34);X.frustumCulled=!1,X.visible=!1,X.renderOrder=2,m.add(X);let ct=Array.from({length:34},(e,t)=>({a:f()*Math.PI*2,r:.9+f()*4.5,phase:f()*10,x:l-1.6+(f()*2-1)*3.4,z:u+(f()*2-1)*11.5,y:8.7+f()*2.6,s:1.35+f()*1.5,cloud:t<18})),lt=(e,t,n,r)=>{if(X.visible=e>.02||t>.02,st.opacity=.85,X.visible){for(let i=0;i<34;i++){let a=ct[i];if(a.cloud){let t=Math.sin(nn*6.3+a.phase*3.1)+Math.sin(nn*21+a.phase)>1.72-e*.85?1:.001;L.position.set(a.x,a.y,a.z),L.rotation.set(0,Math.PI/2,0),L.rotateZ(Math.sin(nn*17+a.phase)*.16),L.scale.set(t*a.s,t*a.s*1.25,1)}else{let e=(Math.sin(nn*26+a.phase)>.05?1:.01)*t*r;L.position.set(s.x+Math.cos(a.a)*a.r,n,s.z+Math.sin(a.a)*a.r),L.rotation.set(0,a.a,Math.sin(nn*20+i)*.22),L.scale.set(Math.max(.001,e),Math.max(.001,e),1)}L.updateMatrix(),X.setMatrixAt(i,L.matrix)}X.instanceMatrix.needsUpdate=!0}},Z=y(new D({map:d.crack,color:5433599,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),ut=new C(v(new p(11.2,11.2)),Z);ut.rotation.x=-Math.PI/2,ut.position.set(s.x,.04,s.z),ut.visible=!1,m.add(ut);let dt=y(new D({map:d.ring,color:0xc2f8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),Q=new C(v(new p(3.2,3.2)),dt);Q.rotation.x=-Math.PI/2,Q.position.set(s.x,.25,s.z),Q.visible=!1,m.add(Q);let en=(e,t)=>{let n=A(e),r=.7+e*Math.PI*3.1,i=ie.lerp(3.5,.22,n),a=ie.lerp(9.4,1.35,n*n*(3-2*n))+Math.max(0,-e)*2.4;t.set(s.x+Math.cos(r)*i,a,s.z+Math.sin(r)*i*.72)},tn=!0,nn=0,rn=`carica`,an=0,on=!1,sn=e=>{if(!tn)return;nn+=e;let t=se(nn,de);if(rn=t.phase,an=t.progress,V.uniforms.uTime.value=nn,it.uniforms.uTime.value=nn,rn===`carica`){let e=an;T.visible=!0,T.rotation.z=nn*2.6,T.scale.setScalar(.32+ae(e)*.88),E.visible=!0,E.rotation.z=-nn*3.8,E.scale.setScalar(.28+ae(e)*.85),w.opacity=A(e*1.45)*.92,F(A(e*1.25),0,1.18-k(e)*.18),lt(.3+e*.7,0,2.2,1),c.skyTint.setHex(858680),c.skyTintMix=Math.max(c.skyTintMix,e*.68)}else if(rn===`viaggio`){let e=an;H.visible=!0,G.visible=!0,J.visible=!0,rt.visible=!0,nt.visible=!0,tt.opacity=.78;let t=-.12+e*1.12;en(t,R),en(t+.03,z),J.position.copy(R),J.lookAt(z),nt.position.copy(R);for(let e=0;e<2;e++){let t=e===0?-1:1;L.position.copy(R),L.quaternion.copy(J.quaternion),L.translateX(t*.36),L.translateY(.32),L.translateZ(-.78),L.rotateZ(t*-.45),L.scale.setScalar(1),L.updateMatrix(),rt.setMatrixAt(e,L.matrix)}rt.instanceMatrix.needsUpdate=!0;for(let e=0;e<56;e++){let n=t-(e+1)*.0125;en(n,R),en(n+.02,z);let r=1-e/61*.76;if(L.position.copy(R),L.lookAt(z),L.scale.set(r*1.05,r*1.05,1.08),L.updateMatrix(),H.setMatrixAt(e,L.matrix),e%2==0){let t=e/2;L.translateY(r*.16),L.rotateX(-.78),L.scale.set(r*.88,r*.92,r*1.15),L.updateMatrix(),G.setMatrixAt(t,L.matrix)}}H.instanceMatrix.needsUpdate=!0,G.instanceMatrix.needsUpdate=!0,F(1-e*.1,e),T.rotation.z=nn*2.6,E.rotation.z=-nn*3.8,w.opacity=.78,lt(1,1,2.2,1)}else if(rn===`impatto`){let e=an;on||(on=!0,c.onShake(1.05,.72),c.onFlash(`#c2f6ff`,.74)),F(.9*(1-e*.25),1),T.rotation.z=nn*1.8,E.rotation.z=-nn*2.6,w.opacity=.62,lt(1,.75,1.8,.92),H.visible=!1,G.visible=!1,J.visible=!1,rt.visible=!1,nt.visible=!1,at.visible=!0,at.rotation.y=nn*14,at.scale.set(1.5-e*.65,1,1.5-e*.65),it.uniforms.uOpacity.value=1-e*.55,Q.visible=!0,Q.scale.setScalar(1+k(e)*6),dt.opacity=(1-e)*.98,ut.visible=!0,Z.opacity=.98,c.targetDummy&&(c.targetDummy.root.position.x=s.x+Math.sin(nn*45)*.16,c.targetDummy.root.rotation.z=Math.sin(nn*38)*.18)}else at.visible=!1,Q.visible=!1,ut.visible=!0,Z.opacity=.66+Math.sin(nn*8)*.2,T.visible=!0,T.rotation.z=nn*.65,E.visible=!0,E.rotation.z=-nn*1.1,w.opacity=.48,F(.78,.4),lt(.75,.85,1.65,.85)},cn=()=>{nn=0,rn=`carica`,an=0,on=!1,tn=!1,T.visible=!1,P.visible=!1,E.visible=!1,H.visible=!1,G.visible=!1,J.visible=!1,rt.visible=!1,nt.visible=!1,at.visible=!1,X.visible=!1,ut.visible=!1,Q.visible=!1};return{id:`drago-tempesta`,label:`Drago Tempesta`,shortLabel:`Drago`,accent:`#4cd8ff`,drawCallBudget:B,get phase(){return rn},get phaseProgress(){return an},get active(){return tn},get elapsed(){return nn},update:sn,reset:cn,dispose:()=>{cn(),e.remove(m),h.forEach(e=>e.dispose()),g.forEach(e=>e.dispose())}}}},{id:`tempo-fermato`,index:8,label:`Tempo Fermato`,shortLabel:`Tempo`,summary:`Orologio bloccato, bersaglio/detriti/magie congelati e desaturazione`,accent:`#f4df9a`,createEffect:function(t,n){let{casterPos:r,arenaState:i}=n,a=n.casterSide===`rival`?1:-1,o=n.casterSide===`rival`?-1.17:1.97,s=r.x+a*.15,c=3.7,u=r.z-1.7,m=i.sharedTextures,h=oe(8008),g=new te;g.name=`Magic_TempoFermato`,t.add(g);let ee=[],v=[],y=e=>(ee.push(e),e),b=e=>(v.push(e),e),x=b(new D({map:m.clock,color:0xffe9aa,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),S=new C(y(new p(5.2,5.2)),x);S.position.set(s,c,u),S.rotation.order=`YZX`,S.rotation.y=o,S.rotation.z=-Math.PI/2,S.visible=!1,g.add(S);let w=b(new D({map:m.ring,color:0xffe49e,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),T=new C(y(new p(6.2,6.2)),w);T.position.set(r.x+a*.35,c,u),T.rotation.order=`YZX`,T.rotation.y=o,T.visible=!1,g.add(T);let E=b(new D({color:0xfffbe6,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),ne=y(new f(.16,2.35,.05));ne.translate(0,1.05,0);let O=new C(ne,E);O.position.set(r.x+a*.05,c,u),O.rotation.order=`YZX`,O.rotation.y=o,O.visible=!1,g.add(O);let ce=y(new f(.24,1.55,.06));ce.translate(0,.68,0);let j=new C(ce,E);j.position.set(r.x+a*.05,c,u),j.rotation.order=`YZX`,j.rotation.y=o,j.visible=!1,g.add(j);let le=b(new D({color:0xffe9aa,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),ue=y(new d(.09,4.6,4,10)),M=new C(ue,le);M.position.set(s,c,u),M.visible=!1,g.add(M);let N=b(new _({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec2 vUv;
      void main() {
        float fresnel = pow(1.0 - abs(dot(vNormal, vViewDir)), 2.5);
        float band = 0.5 + 0.5 * sin(vUv.y * 38.0 - uTime * 11.0);
        vec3 col = mix(vec3(0.72, 0.86, 1.0), vec3(1.0, 0.9, 0.55), band * 0.55);
        float alpha = (fresnel * 1.35 + band * 0.16) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `})),P=new C(y(new l(1,28,18)),N);P.position.set(r.x,1.6,r.z),P.visible=!1,g.add(P);let F=b(new D({map:m.clock,color:0xe6eeff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),I=new C(y(new p(13.2,13.2)),F);I.rotation.x=-Math.PI/2,I.position.set(0,.05,-.5),I.visible=!1,g.add(I);let L=new C(y(new p(10.8,10.8)),w);L.rotation.x=-Math.PI/2,L.position.set(0,7.6,-.8),L.visible=!1,g.add(L);let R=y(new e(.15,0)),z=b(new D({color:0xecf4ff,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),de=new re(R,z,64);de.frustumCulled=!1,de.visible=!1,g.add(de);let B=Array.from({length:64},()=>{let e=h()*Math.PI*2,t=1+h()*5.8;return{x:Math.cos(e)*t,y:.7+h()*6.2,z:Math.sin(e)*t,rx:h()*Math.PI,ry:h()*Math.PI,s:.55+h()*1.25}}),V=b(new D({map:m.ring,color:0xfff0b8,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),H=new C(y(new p(3.6,3.6)),V);H.rotation.x=-Math.PI/2,H.position.set(0,.16,0),H.visible=!1,g.add(H);let et=!0,U=0,W=`carica`,G=0,K=!1;for(let e=0;e<64;e++){let t=B[e];rn.position.set(t.x,t.y,t.z),rn.rotation.set(t.rx,t.ry,0),rn.scale.set(t.s*.65,t.s*2.1,t.s*.65),rn.updateMatrix(),de.setMatrixAt(e,rn.matrix)}de.instanceMatrix.needsUpdate=!0;let q=e=>{if(!et)return;U+=e;let t=se(U,an);if(W=t.phase,G=t.progress,N.uniforms.uTime.value=U,W===`carica`){let e=G;S.visible=!0;let t=.2+ae(e)*.85;S.scale.set(t*.55,t,t),M.visible=!0,M.scale.set(1,.2+ae(e)*.85,1),le.opacity=A(e*1.5)*.95,S.rotation.z=-Math.PI/2+U*2.2,x.opacity=A(e*1.5)*.94,T.visible=!0;let n=.25+k(e)*.82;T.scale.set(n*.55,n,n),T.rotation.z=-U*1.6,w.opacity=A(e*1.4)*.72,O.visible=!0,O.rotation.z=-Math.PI/2-U*11.2,j.visible=!0,j.rotation.z=-Math.PI/2-U*2.4,E.opacity=A(e*1.5)*.98}else if(W===`viaggio`){let e=G;P.visible=!0,P.scale.setScalar(.5+k(e)*18),N.uniforms.uOpacity.value=(1-e*.55)*.85,S.rotation.z=ie.lerp(S.rotation.z,-Math.PI/2,A(e*4.5)),O.rotation.z=ie.lerp(O.rotation.z,-Math.PI/2,A(e*5.2)),j.rotation.z=ie.lerp(j.rotation.z,-Math.PI/2,A(e*4.2)),T.rotation.z=-U*(1.6-e*1.5),i.desaturation=k(e)*.88,i.skyTint.setHex(7238528),i.skyTintMix=Math.max(i.skyTintMix,e*.52)}else if(W===`impatto`){let e=G;K||(K=!0,i.timeFrozen=!0,i.desaturation=.94,i.onShake(.72,.44),i.onFlash(`#f4f8ff`,.72)),P.visible=!1,S.rotation.z=-Math.PI/2,O.rotation.z=-Math.PI/2,j.rotation.z=-Math.PI/2,H.visible=!0,H.scale.setScalar(1+k(e)*4.8),V.opacity=(1-e)*.65,x.opacity=.72,M.visible=!0,le.opacity=.9,w.opacity=.28,L.visible=!0,L.scale.setScalar(.85+k(e)*.25),I.visible=!0,F.opacity=A(e*1.6)*.36,de.visible=!0,z.opacity=A(e*1.8)*.78}else H.visible=!1,S.visible=!0,x.opacity=.58,M.visible=!0,le.opacity=.85,T.visible=!0,w.opacity=.26,L.visible=!0,O.visible=!0,O.rotation.z=-Math.PI/2,j.visible=!0,j.rotation.z=-Math.PI/2,I.visible=!0,F.opacity=.34,de.visible=!0,z.opacity=.78,i.timeFrozen=!0,i.desaturation=.94},J=()=>{U=0,W=`carica`,G=0,K=!1,et=!1,S.visible=!1,T.visible=!1,O.visible=!1,j.visible=!1,M.visible=!1,P.visible=!1,I.visible=!1,L.visible=!1,de.visible=!1,H.visible=!1,i.timeFrozen=!1,i.desaturation=0};return{id:`tempo-fermato`,label:`Tempo Fermato`,shortLabel:`Tempo`,accent:`#f4df9a`,drawCallBudget:on,get phase(){return W},get phaseProgress(){return G},get active(){return et},get elapsed(){return U},update:q,reset:J,dispose:()=>{J(),t.remove(g),ee.forEach(e=>e.dispose()),v.forEach(e=>e.dispose())}}}},{id:`muro-guardiano`,index:9,label:`Muro Guardiano`,shortLabel:`Scudo`,summary:`Portale difensivo scolpito cade dal cielo con fumo giada e barriera esagonale`,accent:`#4df0c8`,createEffect:function(e,i){let{casterPos:o,targetPos:s,arenaState:l}=i,u=l.sharedTextures,d=oe(9009),m=new te;m.name=`Magic_MuroGuardiano`,e.add(m);let h=ie.lerp(o.x,s.x,.23),g=ie.lerp(o.z,s.z,.23),v=Math.atan2(s.x-o.x,s.z-o.z),x=[],S=[],w=e=>(x.push(e),e),T=e=>(S.push(e),e),E=new te;E.position.set(h,15,g),E.rotation.y=v,E.visible=!1,m.add(E);let ue=T(new D({map:u.ring,color:6488020,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),M=new C(w(new p(10.8,10.8)),ue);M.rotation.x=-Math.PI/2,M.position.set(h,10.6,g),M.visible=!1,m.add(M);let N=T(new n({map:u.guardianGateBack,color:0xc2ccd2,roughness:.72,metalness:.28})),P=new C(w(new f(5.9,6.2,1.05)),N);P.position.set(0,3.1,0),E.add(P);let F=new y;F.moveTo(-4.15,0),F.quadraticCurveTo(-3.2,.22,-2.55,1.15),F.lineTo(2.55,1.15),F.quadraticCurveTo(3.2,.22,4.15,0),F.quadraticCurveTo(3.25,-.18,2.95,-.12),F.lineTo(-2.95,-.12),F.quadraticCurveTo(-3.25,-.18,-4.15,0);let I=w(new c(F,{depth:1.55,bevelEnabled:!0,bevelThickness:.08,bevelSize:.08,bevelSegments:2}));I.translate(0,0,-.775);let L=T(new n({color:2237996,emissive:730144,emissiveIntensity:.35,roughness:.52,metalness:.42})),R=new C(I,L);R.position.set(0,6.22,0),E.add(R);let z=new y;z.moveTo(-.34,0),z.quadraticCurveTo(-.56,.42,-.3,1.12),z.quadraticCurveTo(-.08,1.48,.16,1.66),z.quadraticCurveTo(.24,1.12,.34,.56),z.quadraticCurveTo(.42,.22,.28,0),z.closePath();let de=w(new c(z,{depth:.32,bevelEnabled:!0,bevelThickness:.04,bevelSize:.03,bevelSegments:2}));de.translate(0,0,-.16);let B=T(new n({color:6046256,emissive:1977382,emissiveIntensity:.28,roughness:.44,metalness:.58})),V=new re(de,B,15);V.frustumCulled=!1;let H=0;for(let e of[-1,1])X.position.set(e*2.95,3.65,.18),X.rotation.set(0,e===-1?Math.PI:0,-.62),X.scale.set(1.95,2.55,1.35),X.updateMatrix(),V.setMatrixAt(H++,X.matrix);for(let e=0;e<11;e++){let t=e/10,n=ie.lerp(-2.55,2.55,t),r=5.42+Math.sin(t*Math.PI)*.26,i=(.5-t)*.65,a=.52+Math.sin(t*Math.PI)*.18;X.position.set(n,r,.64),X.rotation.set(0,0,i),X.scale.set(.76,a,.72),X.updateMatrix(),V.setMatrixAt(H++,X.matrix)}for(let e of[-1,1])X.position.set(e*2.38,6.95,.2),X.rotation.set(0,e===-1?Math.PI:0,-.32),X.scale.set(.88,.92,.88),X.updateMatrix(),V.setMatrixAt(H++,X.matrix);V.instanceMatrix.needsUpdate=!0,E.add(V);let et=T(new D({map:u.guardianGate,transparent:!0,opacity:1,toneMapped:!1})),U=new C(w(new p(5.65,5.95)),et);U.position.set(0,3.05,.56),E.add(U);let W=T(new _({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new t(0xd8fff2)},uRim:{value:new t(2548916)}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uCore;
      uniform vec3 uRim;
      varying vec2 vUv;
      ${j}

      float hexDist(vec2 p) {
        p = abs(p);
        return max(dot(p, normalize(vec2(1.0, 1.7320508))), p.x);
      }

      void main() {
        vec2 centered = vUv * 2.0 - 1.0;
        // Edge-framed rectangular barrier silhouette
        float boxEdge = max(abs(centered.x), abs(centered.y));
        float rimGlow = smoothstep(0.68, 0.99, boxEdge) * smoothstep(1.02, 0.96, boxEdge);
        float inside = smoothstep(1.01, 0.93, boxEdge);

        // Clean hexagonal arcane lattice
        vec2 gv = vUv * vec2(10.0, 11.0);
        vec2 r = vec2(1.0, 1.7320508);
        vec2 h = r * 0.5;
        vec2 a = mod(gv, r) - h;
        vec2 b = mod(gv - h, r) - h;
        vec2 cell = dot(a, a) < dot(b, b) ? a : b;
        float hd = hexDist(cell);
        float hexLine = smoothstep(0.41, 0.48, hd);

        // Travelling protective energy pulse sweeping downward & outward
        float wave = smoothstep(0.75, 0.98, sin(vUv.y * 14.0 + uTime * 5.2) * 0.5 + 0.5);
        float flicker = 0.85 + 0.15 * fbm(vec2(vUv.x * 6.0, vUv.y * 6.0 - uTime * 3.0));

        float energy = (hexLine * 0.65 + rimGlow * 1.45 + wave * 0.32) * flicker * inside;
        vec3 col = mix(uRim, uCore, clamp(rimGlow * 0.85 + wave * 0.65, 0.0, 1.0));
        float alpha = clamp(energy, 0.0, 1.0) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `})),G=new C(w(new p(7.2,6.5)),W);G.position.set(0,3.18,.98),G.visible=!1,E.add(G);let K=T(new D({map:u.crack,color:0xd8fff2,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),q=(()=>{let e=[],t=[],n=[],i=new O,a=new ne;[{pos:[0,3.1,.64],rotY:0},{pos:[0,3.1,-.64],rotY:Math.PI}].forEach((r,o)=>{let s=new p(5.7,6);a.set(0,r.rotY,0),i.makeRotationFromEuler(a),i.setPosition(r.pos[0],r.pos[1],r.pos[2]),s.applyMatrix4(i);let c=s.getAttribute(`position`),l=s.getAttribute(`uv`);for(let n=0;n<c.count;n++)e.push(c.getX(n),c.getY(n),c.getZ(n)),t.push(l.getX(n),l.getY(n));let u=s.getIndex();for(let e=0;e<u.count;e++)n.push(u.getX(e)+o*4);s.dispose()});let o=new r;return o.setAttribute(`position`,new b(e,3)),o.setAttribute(`uv`,new b(t,2)),o.setIndex(n),w(o)})(),J=new C(q,K);J.visible=!1,J.renderOrder=3,E.add(J);let tt=i.guardianCracked===!0,nt=T(le(0xd8fff2,2085024,{speed:9,stretch:2.8,softness:1.4,opacityScale:.38})),Y=new C(w(new ee(2.8,3.9,18,16,1,!0)),nt);Y.position.set(h,8.8,g),Y.visible=!1,m.add(Y);let rt=T(new D({map:u.ring,color:8323035,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),it=new C(w(new p(3.8,3.8)),rt);it.rotation.x=-Math.PI/2,it.position.set(h,.22,g),it.visible=!1,m.add(it);let at=w(new p(4.2,3.6)),ot=T(new D({map:u.glow,color:5672318,transparent:!0,opacity:0,depthWrite:!1,side:2})),st=new re(at,ot,22);st.frustumCulled=!1,st.visible=!1,m.add(st);let Z=Array.from({length:22},(e,t)=>{let n=t%2==0?-1:1;return{side:n,xBase:h+n*(2.15+d()*1.9),yBase:.72+d()*2.2,zOff:g+(d()-.5)*1.5,scale:1.15+d()*.9,speed:.65+d()*.8,phase:d()*Math.PI*2}}),ut=w(new a(.28,0)),dt=T(new n({color:9273972,roughness:.9,metalness:.05})),Q=new re(ut,dt,36);Q.frustumCulled=!1,Q.visible=!1,m.add(Q);let en=Math.max(2,i.arenaRadius-1.15),tn=(e,t)=>{let n=Math.hypot(e,t);if(n<=en)return[e,t];let r=en/n;return[e*r,t*r]},nn=Array.from({length:36},(e,t)=>{let n=t%2==0?-1:1;return{x0:h+(d()-.5)*3.8,z0:g+(d()-.5)*1.4,vx:n*(.65+d()*1.65),vy:1.9+d()*4,vz:(d()-.5)*2.8,rot:(d()-.5)*6.5,s:.42+d()*.68}}),rn=T(new D({map:u.crack,color:5436104,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),an=new C(w(new p(11.4,10.6)),rn);an.rotation.x=-Math.PI/2,an.position.set(h,.045,g),an.visible=!1,m.add(an);let on=!0,sn=0,cn=`carica`,ln=0,un=!1,dn=e=>{if(!on)return;sn+=e;let t=se(sn,ct);if(cn=t.phase,ln=t.progress,W.uniforms.uTime.value=sn,nt.uniforms.uTime.value=sn,cn===`carica`){let e=ln;M.visible=!0,M.rotation.z=sn*2.1,M.scale.setScalar(.35+ae(e)*.8),ue.opacity=A(e*1.45)*.92,an.visible=!0,an.scale.set(.35+e*.4,.25+e*.35,1),rn.opacity=e*.45,l.skyTint.setHex(796708),l.skyTintMix=Math.max(l.skyTintMix,e*.62)}else if(cn===`viaggio`){let e=ln,t=ce(e);M.visible=!0,ue.opacity=(1-e*.6)*.88,E.visible=!0,E.position.y=ie.lerp(15.5,0,t),E.scale.set(1,1+(1-t)*.08,1),Y.visible=!0,Y.scale.set(1+(1-t)*.35,1,1+(1-t)*.35),nt.uniforms.uOpacity.value=.82,an.visible=!0,rn.opacity=.62}else if(cn===`impatto`){let e=ln;un||(un=!0,l.onShake(1.06,.72),l.onFlash(`#9affdf`,.68)),M.visible=!1,Y.visible=e<.55,nt.uniforms.uOpacity.value=(1-e*1.8)*.75;let t=e<.35?Math.sin(e/.35*Math.PI)*.32:0,n=e<.2?1-Math.sin(e/.2*Math.PI)*.065:1;if(E.visible=!0,E.position.y=t-.14*k(e),E.scale.set(1/Math.sqrt(n),n,1),G.visible=!0,G.scale.set(.85+ae(Math.min(1,e*1.6))*.15,.9+k(e)*.1,1),W.uniforms.uOpacity.value=A(e*1.65)*.72,tt){let t=A((e-.22)/.5);J.visible=t>.01,K.opacity=k(t)*.95,J.scale.setScalar(.55+k(t)*.45),W.uniforms.uOpacity.value*=1-t*.45,E.position.z=g+k(t)*.14,E.rotation.x=-k(t)*.035}it.visible=!0,it.scale.setScalar(1+k(e)*5.8),rt.opacity=(1-e)*.95,an.visible=!0,an.scale.setScalar(.75+k(e)*.35),rn.opacity=.96,st.visible=!0,ot.opacity=A(e*2.1)*.74;let r=k(e);for(let e=0;e<22;e++){let t=Z[e];X.position.set(t.xBase*(.45+r*.65),t.yBase*(.55+r*.45),t.zOff+r*.38),X.rotation.set(0,0,sn*.25*t.side+t.phase),X.scale.setScalar(t.scale*(.5+r*.7)),X.updateMatrix(),st.setMatrixAt(e,X.matrix)}st.instanceMatrix.needsUpdate=!0,Q.visible=!0;let i=e*1.1;for(let e=0;e<36;e++){let t=nn[e],[n,r]=tn(t.x0+t.vx*i,t.z0+t.vz*i);X.position.set(n,Math.max(.16,.2+t.vy*i-6.8*i*i),r),X.rotation.set(t.rot*i,t.rot*i*.6,0),X.scale.setScalar(t.s),X.updateMatrix(),Q.setMatrixAt(e,X.matrix)}Q.instanceMatrix.needsUpdate=!0,l.targetDummy&&(l.targetDummy.root.position.z=l.targetDummy.basePos.z-k(e)*1.4,l.targetDummy.root.rotation.x=-k(e)*.22),l.skyTint.setHex(664610),l.skyTintMix=.72}else{Y.visible=!1,it.visible=!1,E.visible=!0,E.position.y=-.14,E.scale.set(1,1,1),G.visible=!0,G.scale.set(1,1,1),W.uniforms.uOpacity.value=.34+Math.sin(sn*2.4)*.06,tt&&(J.visible=!0,K.opacity=.82+Math.sin(sn*7)*.13,J.scale.setScalar(1),W.uniforms.uOpacity.value*=.55,E.position.z=g+.14,E.rotation.x=-.035),an.visible=!0,rn.opacity=.72+Math.sin(sn*2.2)*.14,st.visible=!0,ot.opacity=.74;for(let e=0;e<22;e++){let t=Z[e];X.position.set(t.xBase+Math.sin(sn*t.speed+t.phase)*.22,t.yBase+Math.cos(sn*.8+t.phase)*.18,t.zOff+.34),X.rotation.set(0,0,sn*.12*t.side+t.phase),X.scale.setScalar(t.scale*(1.06+Math.sin(sn*1.2+t.phase)*.08)),X.updateMatrix(),st.setMatrixAt(e,X.matrix)}st.instanceMatrix.needsUpdate=!0,Q.visible=!0;for(let e=0;e<36;e++){let t=nn[e],n=1.1,[r,i]=tn(t.x0+t.vx*n,t.z0+t.vz*n);X.position.set(r,.16,i),X.rotation.set(t.rot*n,t.rot*.6,0),X.scale.setScalar(t.s),X.updateMatrix(),Q.setMatrixAt(e,X.matrix)}Q.instanceMatrix.needsUpdate=!0}},er=()=>{sn=0,cn=`carica`,ln=0,un=!1,on=!1,M.visible=!1,E.visible=!1,E.position.set(h,15,g),E.rotation.y=v,E.scale.set(1,1,1),G.visible=!1,J.visible=!1,K.opacity=0,E.position.z=g,E.rotation.x=0,Y.visible=!1,it.visible=!1,st.visible=!1,Q.visible=!1,an.visible=!1};return{id:`muro-guardiano`,label:`Muro Guardiano`,shortLabel:`Scudo`,accent:`#4df0c8`,drawCallBudget:lt,get phase(){return cn},get phaseProgress(){return ln},get active(){return on},get elapsed(){return sn},update:dn,reset:er,dispose:()=>{er(),e.remove(m),x.forEach(e=>e.dispose()),S.forEach(e=>e.dispose())}}}}];export{sn as MAGIC_DEFINITIONS};