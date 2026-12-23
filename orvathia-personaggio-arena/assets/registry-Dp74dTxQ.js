import{B as e,Ct as t,Dt as n,F as r,Ft as i,G as ee,Gt as a,Ht as o,Jt as s,K as c,L as l,Lt as u,N as d,R as te,Rt as f,U as p,Wt as m,Xt as h,Y as ne,_t as re,ft as ie,ht as g,k as _,mt as v,wt as ae}from"./index-Byiy9_K_.js";import{a as y,i as oe,n as se,o as ce,r as le,t as b}from"./magicMath-ByGq2pHo.js";var x=`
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
`;function S(e,t,n){return new u({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCoreColor:{value:new r(e)},uEdgeColor:{value:new r(t)},uSpeed:{value:n?.speed??4.5},uStretch:{value:n?.stretch??2.2},uSoftness:{value:n?.softness??1.6},uOpacityScale:{value:n?.opacityScale??1}},vertexShader:`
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
      ${x}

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
    `})}function C(e,t,n,i=3.8){return new u({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uInner:{value:new r(e)},uMid:{value:new r(t)},uOuter:{value:new r(n)},uSpeed:{value:i}},vertexShader:`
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
      ${x}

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
    `})}function w(e,t){return new u({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uDeep:{value:new r(e)},uFoam:{value:new r(t)}},vertexShader:`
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
      ${x}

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
    `})}function T(e){return new u({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uMap:{value:e}},vertexShader:`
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
    `})}var E=new t,D={chargeEnd:.88,travelEnd:1.52,impactEnd:2.2},O=10,k=new t,A=new h,j=new h,M={chargeEnd:.72,travelEnd:1.76,impactEnd:2.34},N=12,P=new t,F={chargeEnd:.82,travelEnd:1.48,impactEnd:2.12},I=10,L=new t,ue={chargeEnd:.78,travelEnd:1.72,impactEnd:2.38},R=9,z=new t,B={chargeEnd:.85,travelEnd:1.44,impactEnd:2.12},V=9,H=new t,U={chargeEnd:.72,travelEnd:1.18,impactEnd:1.88},W=11,G=new t,K={chargeEnd:.88,travelEnd:1.48,impactEnd:2.15},q=10,J=new t,Y=new h,X={chargeEnd:.82,travelEnd:1.28,impactEnd:1.92},Z=10,Q=new t,$={chargeEnd:.85,travelEnd:1.48,impactEnd:2.02},de=9,et=[{id:`squarcio-cielo`,index:1,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,summary:`Fendente verticale, spalti spezzati, fenditura cosmica permanente`,accent:`#5ce6ff`,createEffect:function(t,i){let{casterPos:a,targetPos:o,arenaState:s}=i,c=s.sharedTextures,l=se(1001),d=new ee;d.name=`Magic_SquarcioDelCielo`,t.add(d);let f=[],p=[],m=e=>(f.push(e),e),_=e=>(p.push(e),e),C=_(new g({map:c.ring,color:8122111,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),w=new v(m(new n(3.8,3.8)),C);w.position.set(a.x,1.55,a.z-.15),w.rotation.order=`YZX`,w.rotation.y=Math.PI/2,w.visible=!1,d.add(w);let T=m(new ae(.11,0)),E=_(new g({color:0xbef8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),D=new ne(T,E,34);D.frustumCulled=!1,D.visible=!1,d.add(D);let O=Array.from({length:34},()=>{let e=l()*Math.PI*2,t=(l()-.4)*2.5;return new h(Math.cos(e)*(2+l()*1.8),t,Math.sin(e)*(1.2+l()*1.1))}),k=_(new u({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xf0feff)},uRim:{value:new r(4114687)}},vertexShader:`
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
      ${x}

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
    `})),A=new v(m(new n(5.6,11.4)),k);A.rotation.y=Math.PI/2,A.visible=!1,d.add(A);let j=_(S(0xf4ffff,4379391,{speed:7.5,stretch:3,softness:1.4,opacityScale:1.05})),M=new v(m(new te(.65,1.85,22.5,16,1,!0)),j);M.position.set(0,9.5,-12.6),M.visible=!1,d.add(M);let N=_(new g({map:c.ring,color:0xc28eff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),P=new v(m(new n(4.2,4.2)),N);P.position.set(0,3.4,-11.4),P.visible=!1,d.add(P);let F=m(new e(.42,0)),I=_(new re({color:0xcbb89e,roughness:.88,metalness:.05})),L=new ne(F,I,46);L.frustumCulled=!1,L.visible=!1,d.add(L);let ue=Array.from({length:46},(e,t)=>({x0:(l()-.5)*7.2,y0:1.4+l()*5.8,z0:-12.8+(l()-.5)*2.4,vx:(l()-.5)*9.5+(t%2==0?-2:2),vy:2.5+l()*6.8,vz:1.6+l()*7.5,rotSpeed:(l()-.5)*7.5,scale:.42+l()*.95,rx:l()*Math.PI,ry:l()*Math.PI})),R=_(new u({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${x}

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
    `})),z=new v(m(new n(8.2,19.6)),R);z.position.set(0,6.2,-15.2),z.visible=!1,d.add(z);let B=_(new g({map:c.skyRift,color:0xae9eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),V=new v(m(new n(9,20.6)),B);V.position.set(0,6.2,-15.5),V.visible=!1,d.add(V);let H=_(new u({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xeefeff)},uOuter:{value:new r(4114687)}},vertexShader:`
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
      ${x}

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
    `})),U=new v(m(new n(1.65,16.8)),H);U.rotation.x=-Math.PI/2,U.position.set(0,.035,(a.z+o.z)/2-2.2),U.visible=!1,d.add(U);let W=m(new n(1.1,4.4)),G=_(new g({map:c.bolt,color:0xaef6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),K=new ne(W,G,10);K.frustumCulled=!1,K.visible=!1,d.add(K);let q=!0,Q=0,$=`carica`,de=0,et=!1,tt=e=>{if(!q)return;Q+=e;let t=ce(Q,X);if($=t.phase,de=t.progress,R.uniforms.uTime.value=Q,k.uniforms.uTime.value=Q,j.uniforms.uTime.value=Q,H.uniforms.uTime.value=Q,$===`carica`){let e=de;w.visible=!0,w.rotation.z=Q*3.1,w.scale.setScalar(.3+oe(e)*.92),C.opacity=Math.sin(b(e)*Math.PI*.85)*.98,D.visible=!0,E.opacity=Math.min(1,e*1.45);let t=1-le(e);for(let e=0;e<34;e++)Y.copy(O[e]).multiplyScalar(.12+t*1.05),J.position.set(a.x+Y.x,1.55+Y.y,a.z-.15+Y.z),J.rotation.set(Q*5+e,Q*3.5,0),J.scale.set(.55+(1-t)*.65,1.25+(1-t)*.85,.55),J.updateMatrix(),D.setMatrixAt(e,J.matrix);D.instanceMatrix.needsUpdate=!0,U.visible=e>.45,H.uniforms.uOpacity.value=b((e-.45)/.55)*.72,U.scale.set(.52,.35,1)}else if($===`viaggio`){let e=de;C.opacity=Math.max(0,(1-e*2.8)*.9),w.visible=C.opacity>.01,D.visible=!1,A.visible=!0;let t=ie.lerp(a.z-.2,-13.6,le(e));if(A.position.set(0,3.8,t),A.scale.set(1.15+e*1.25,.95+e*.9,1),k.uniforms.uOpacity.value=e<.86?1:(1-e)*7,U.visible=!0,U.scale.set(.85+e*.55,b(.28+e*.88),1),H.uniforms.uOpacity.value=.95,s.targetDummy&&t<o.z+.6){let e=b((o.z+.6-t)/3.8);s.targetDummy.root.position.x=o.x+e*1.3,s.targetDummy.root.rotation.z=-e*.48}}else if($===`impatto`){let e=de;if(et||(et=!0,s.shatteredStand=!0,s.onShake(.95,.68),s.onFlash(`#d8f8ff`,.62)),A.visible=!1,w.visible=!1,M.visible=!0,M.scale.set(1.65-e*.95,1,1.65-e*.95),j.uniforms.uOpacity.value=(1-e)*1.05,P.visible=!0,P.scale.setScalar(.8+y(e)*5.8),P.rotation.z=Q*1.5,N.opacity=(1-e)*.95,z.visible=!0,z.scale.set(oe(Math.min(1,e*1.4)),y(Math.min(1,e*1.25)),1),R.uniforms.uOpacity.value=b(e*1.7),V.visible=!0,V.scale.copy(z.scale),B.opacity=b(e*1.5)*.48,s.backStand){let t=y(e);s.backStand.position.y=s.backStandBasePos.y-t*2.15,s.backStand.rotation.x=-t*.26,s.backStand.rotation.z=t*.065,s.backStand.scale.set(1+t*.2,1-t*.16,1)}L.visible=!0;let t=e*1.18;for(let e=0;e<46;e++){let n=ue[e],r=n.x0+n.vx*t,i=Math.max(.18,n.y0+n.vy*t-6.4*t*t),ee=n.z0+n.vz*t;J.position.set(r,i,ee),J.rotation.set(n.rx+n.rotSpeed*t,n.ry+n.rotSpeed*t*.7,0),J.scale.setScalar(n.scale),J.updateMatrix(),L.setMatrixAt(e,J.matrix)}L.instanceMatrix.needsUpdate=!0,s.skyTint.setHex(1971776),s.skyTintMix=Math.max(s.skyTintMix,e*.56)}else{M.visible=!1,P.visible=!1,z.visible=!0;let e=1+Math.sin(Q*2)*.032;z.scale.set(e,1,1),R.uniforms.uOpacity.value=1,V.visible=!0,V.scale.set(e*1.05,1.02,1),B.opacity=.42+Math.sin(Q*3.2)*.1,U.visible=!0,H.uniforms.uOpacity.value=.84+Math.sin(Q*3)*.14,U.scale.set(1.05,1.28,1),K.visible=!0,G.opacity=.8;for(let e=0;e<10;e++){let t=Math.sin(Q*16+e*3.7)>.35?1:.001,n=e%2==0?1:-1,r=1.4+e%5*2.4;J.position.set(n*(1.85+Math.sin(Q+e)*.35),r,-14.8),J.rotation.set(0,0,n*.45+Math.sin(Q*8+e)*.18),J.scale.set(t*.9,t*.85,1),J.updateMatrix(),K.setMatrixAt(e,J.matrix)}K.instanceMatrix.needsUpdate=!0,L.visible=!0;let t=s.gravityScale;for(let e=0;e<46;e++){let n=ue[e],r=e<14?2.2+e%5*1.4+Math.sin(Q*1.6+e)*.45:t<.6?.9+Math.sin(Q*1.4+e)*.35:0,i=e<14?.55:2.1,ee=Math.max(.22,n.y0+n.vy*i-6.4*i*i);J.position.set(n.x0+n.vx*i*.72,e<14?r:ee+r,n.z0+n.vz*i*.7),J.rotation.set(n.rx+Q*(e<14?.4:0)+n.rotSpeed*1.1,n.ry+n.rotSpeed*.8,0),J.scale.setScalar(n.scale),J.updateMatrix(),L.setMatrixAt(e,J.matrix)}L.instanceMatrix.needsUpdate=!0}},nt=()=>{Q=0,$=`carica`,de=0,et=!1,q=!1,w.visible=!1,D.visible=!1,A.visible=!1,M.visible=!1,P.visible=!1,L.visible=!1,z.visible=!1,V.visible=!1,U.visible=!1,K.visible=!1};return{id:`squarcio-cielo`,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,accent:`#5ce6ff`,drawCallBudget:Z,get phase(){return $},get phaseProgress(){return de},get active(){return q},get elapsed(){return Q},update:tt,reset:nt,dispose:()=>{nt(),t.remove(d),f.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`caduta-luna`,index:2,label:`Caduta Luna`,shortLabel:`Luna`,summary:`Luna precipita, cratere luminoso e gravità ridotta`,accent:`#a9bfff`,createEffect:function(t,r){let{targetPos:i,arenaState:s}=r,c=s.sharedTextures,u=se(2002),d=new ee;d.name=`Magic_CadutaLuna`,t.add(d);let f=[],p=[],h=e=>(f.push(e),e),_=e=>(p.push(e),e),x=_(new g({map:c.ring,color:0xbacaff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),w=new v(h(new n(8.8,8.8)),x);w.rotation.x=-Math.PI/2,w.position.set(i.x,8.6,i.z),w.visible=!1,d.add(w);let T=_(new re({map:c.moon,color:0xd0d8f8,emissive:3886486,emissiveIntensity:.52,roughness:.82,metalness:.06})),k=new v(h(new o(2.55,28,20)),T);k.visible=!1,d.add(k);let A=_(new a({map:c.glow,color:9349375,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),j=new m(A);j.visible=!1,d.add(j);let M=_(C(0xfff4c8,0xff8a2b,0xc82218,4.8)),N=new v(h(new l(3.25,10.6,18,6,!0)),M);N.visible=!1,d.add(N);let P=_(new g({map:c.ring,color:0xc2d8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),F=new v(h(new n(9.4,9.4)),P);F.rotation.set(-Math.PI*.42,.16,0),F.position.set(i.x,1.35,i.z),F.visible=!1,d.add(F);let I=_(new g({map:c.crack,color:8697087,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),L=new v(h(new n(11.4,11.4)),I);L.rotation.x=-Math.PI/2,L.position.set(i.x,.04,i.z),L.visible=!1,d.add(L);let ue=_(new g({map:c.ring,color:0xe6eeff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),R=new v(h(new n(3,3)),ue);R.rotation.x=-Math.PI/2,R.position.set(i.x,.25,i.z),R.visible=!1,d.add(R);let z=_(S(0xe8f2ff,6065407,{speed:3.6,stretch:2.2,softness:1.5,opacityScale:.85})),B=new v(h(new te(3.8,2.4,16.5,18,1,!0)),z);B.position.set(i.x,7.6,i.z),B.visible=!1,d.add(B);let V=h(new e(.35,0)),H=_(new re({color:0x9ea2b8,emissive:2503782,emissiveIntensity:.28,roughness:.88,metalness:.08})),U=new ne(V,H,52);U.frustumCulled=!1,U.visible=!1,d.add(U);let W=Array.from({length:52},(e,t)=>{let n=t<22;return{isRim:n,a:t/(n?22:30)*Math.PI*2+u()*.4,r:n?2.55+u()*1.15:1.2+u()*4.8,baseY:n?.16:.85+u()*3.8,scale:n?.9+u()*1.1:.34+u()*.58,phase:u()*Math.PI*2,speed:.45+u()*.85}}),G=h(new ae(.09,0)),K=_(new g({color:0xd4e6ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),q=new ne(G,K,42);q.frustumCulled=!1,q.visible=!1,d.add(q);let J=!0,Y=0,X=`carica`,Z=0,Q=!1,$=e=>{if(!J)return;Y+=e;let t=ce(Y,D);if(X=t.phase,Z=t.progress,M.uniforms.uTime.value=Y,z.uniforms.uTime.value=Y,X===`carica`){let e=Z;w.visible=!0,w.rotation.z=Y*1.6,w.scale.setScalar(.3+oe(e)*.95),x.opacity=b(e*1.45)*.94,k.visible=!0,k.position.set(i.x+1.7,13.4,i.z-2),k.scale.setScalar(.3+y(e)*.72),k.rotation.y=Y*.45,j.visible=!0,j.position.copy(k.position),j.scale.setScalar(4.2+e*4.8),A.opacity=e*.85,s.skyTint.setHex(1580100),s.skyTintMix=Math.max(s.skyTintMix,e*.56)}else if(X===`viaggio`){let t=Z,n=le(t);k.visible=!0,k.position.set(ie.lerp(i.x+1.7,i.x,n),ie.lerp(13.4,.95,n),ie.lerp(i.z-2,i.z,n)),k.scale.setScalar(1),k.rotation.x+=e*1.6,j.visible=!0,j.position.copy(k.position),j.scale.setScalar(9),A.opacity=.92,N.visible=!0,N.position.set(k.position.x+.45,k.position.y+3.8,k.position.z-.55),N.rotation.z=-.22,N.rotation.x=.16,M.uniforms.uOpacity.value=(1-t*.15)*.96,x.opacity=(1-t)*.75}else if(X===`impatto`){let e=Z;Q||(Q=!0,s.gravityScale=.35,s.onShake(1.05,.82),s.onFlash(`#e6eeff`,.7)),w.visible=!1,N.visible=!1,k.visible=!0,k.position.set(i.x,.65-y(e)*.58,i.z),j.position.copy(k.position),j.scale.setScalar(8.4),A.opacity=.7,B.visible=!0,B.scale.set(.65+y(e)*.95,1,.65+y(e)*.95),z.uniforms.uOpacity.value=(1-e*.78)*.92,F.visible=!0,F.rotation.z=Y*.75,F.scale.setScalar(.5+oe(e)*.65),P.opacity=b(e*1.4)*.72,L.visible=!0,L.scale.setScalar(.55+y(e)*.9),I.opacity=.98,R.visible=!0,R.scale.setScalar(1+y(e)*6.5),ue.opacity=(1-e)*.98,U.visible=!0;let t=y(e);for(let e=0;e<52;e++){let n=W[e],r=n.isRim?n.baseY+t*.45:n.baseY*t*1.6;E.position.set(i.x+Math.cos(n.a)*(n.r*(.45+.55*t)),r,i.z+Math.sin(n.a)*(n.r*(.45+.55*t))),E.rotation.set(Y*n.speed+e,Y*.6,0),E.scale.setScalar(n.scale),E.updateMatrix(),U.setMatrixAt(e,E.matrix)}U.instanceMatrix.needsUpdate=!0,s.targetDummy&&(s.targetDummy.root.position.set(i.x+1.85,y(e)*2.2,i.z+1.25),s.targetDummy.root.rotation.x=e*.65)}else{R.visible=!1,L.visible=!0,I.opacity=.78+Math.sin(Y*2.2)*.14,B.visible=!0,B.scale.setScalar(1.05+Math.sin(Y*1.4)*.05),z.uniforms.uOpacity.value=.32,F.visible=!0,F.rotation.z=Y*.32,F.scale.setScalar(1.12),P.opacity=.68,k.visible=!0,k.position.set(i.x,.06,i.z),k.rotation.y+=e*.12,j.visible=!0,j.position.set(i.x,.9,i.z),j.scale.setScalar(8.2+Math.sin(Y*1.8)*.65),A.opacity=.6,U.visible=!0;for(let e=0;e<52;e++){let t=W[e],n=t.isRim?0:Math.sin(Y*t.speed+t.phase)*.62,r=t.isRim?0:Y*.12;E.position.set(i.x+Math.cos(t.a+r)*t.r,t.baseY+n,i.z+Math.sin(t.a+r)*t.r),E.rotation.set(Y*.4*t.speed+e,Y*.3,0),E.scale.setScalar(t.scale),E.updateMatrix(),U.setMatrixAt(e,E.matrix)}U.instanceMatrix.needsUpdate=!0,q.visible=!0,K.opacity=.88;for(let e=0;e<42;e++){let t=(Y*.34+e*.17)%1,n=e*2.39996+Y*.28,r=1.4+e%6*.85;E.position.set(i.x+Math.cos(n)*r,t*7.8,i.z+Math.sin(n)*r),E.scale.setScalar(Math.sin(t*Math.PI)*1.4),E.rotation.set(Y,Y*.7,0),E.updateMatrix(),q.setMatrixAt(e,E.matrix)}q.instanceMatrix.needsUpdate=!0,s.targetDummy&&(s.targetDummy.root.position.y=2.15+Math.sin(Y*1.2)*.42)}},de=()=>{Y=0,X=`carica`,Z=0,Q=!1,J=!1,w.visible=!1,k.visible=!1,j.visible=!1,N.visible=!1,F.visible=!1,L.visible=!1,R.visible=!1,B.visible=!1,U.visible=!1,q.visible=!1};return{id:`caduta-luna`,label:`Caduta Luna`,shortLabel:`Luna`,accent:`#a9bfff`,drawCallBudget:O,get phase(){return X},get phaseProgress(){return Z},get active(){return J},get elapsed(){return Y},update:$,reset:de,dispose:()=>{de(),t.remove(d),f.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`mare-celeste`,index:3,label:`Mare Celeste`,shortLabel:`Mare`,summary:`Oceano sopra l’arena crolla e allaga la pedana`,accent:`#4ad4ff`,createEffect:function(e,t){let{arenaRadius:r,arenaState:a}=t,o=a.sharedTextures,s=se(3003),c=new ee;c.name=`Magic_MareCeleste`,e.add(c);let u=[],d=[],f=e=>(u.push(e),e),p=e=>(d.push(e),e),m=p(T(o.water)),h=new v(f(new n((r+1.2)*2,(r+1.2)*2,22,22)),m);h.rotation.x=Math.PI/2,h.position.y=8.4,h.visible=!1,c.add(h);let re=p(new g({map:o.ring,color:0xc2f6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),_=new v(f(new n(13.2,13.2)),re);_.rotation.x=-Math.PI/2,_.position.y=8.25,_.visible=!1,c.add(_);let x=p(w(749496,0xe8fdff)),S=new v(f(new te(r*.94,r*.98,9.6,36,1,!0)),x);S.position.y=4.6,S.visible=!1,c.add(S);let C=f(new l(.88,5.2,12,1,!0));C.translate(0,2.6,0);let E=p(w(2668784,0xf2ffff)),D=new ne(C,E,12);D.frustumCulled=!1,D.visible=!1,c.add(D);let O=p(new g({map:o.ring,color:0xe6fcff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),k=new v(f(new n(4.4,4.4)),O);k.rotation.x=-Math.PI/2,k.position.y=.42,k.visible=!1,c.add(k);let A=f(new ae(.12,0)),j=p(new g({color:9170687,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),M=new ne(A,j,68);M.frustumCulled=!1,M.visible=!1,c.add(M);let N=Array.from({length:68},()=>({a:s()*Math.PI*2,r:s()*(r-.25),hOff:s()*6.5,speed:.7+s()*1.1,scale:.55+s()*1.25})),P=p(T(o.water)),F=f(new n((r-.08)*2,(r-.08)*2,28,28)),I=new v(F,P);I.rotation.x=-Math.PI/2,I.position.y=.4,I.visible=!1,c.add(I);let L=p(new g({color:0xf2fdff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),ue=new v(f(new i(r-.62,r-.12,42)),L);ue.rotation.x=-Math.PI/2,ue.position.y=.45,ue.visible=!1,c.add(ue);let R=p(new g({map:o.glow,color:3725567,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),H=new v(f(new n(14,14)),R);H.rotation.x=-Math.PI/2,H.position.y=.48,H.visible=!1,c.add(H);let U=!0,W=0,G=`carica`,K=0,q=!1,J=e=>{if(!U)return;W+=e;let t=ce(W,B);if(G=t.phase,K=t.progress,m.uniforms.uTime.value=W,P.uniforms.uTime.value=W,x.uniforms.uTime.value=W,E.uniforms.uTime.value=W,o.water.offset.x=W*.14%1,o.water.offset.y=W*.09%1,G===`carica`){let e=K;h.visible=!0,h.scale.setScalar(.25+oe(e)*.78),h.position.y=8.4+Math.sin(W*3)*.14,m.uniforms.uOpacity.value=b(e*1.4)*.9,_.visible=!0,_.rotation.z=-W*1.3,_.scale.setScalar(.35+y(e)*.75),re.opacity=b(e*1.35)*.85,a.skyTint.setHex(1458798),a.skyTintMix=Math.max(a.skyTintMix,e*.45)}else if(G===`viaggio`){let e=K,t=le(e);h.visible=!0,h.position.y=ie.lerp(8.4,.8,t),m.uniforms.uOpacity.value=.95,re.opacity=(1-e)*.82,S.visible=!0,S.scale.set(1,.3+e*.9,1),S.position.y=ie.lerp(7.2,3.4,t),x.uniforms.uOpacity.value=.88,M.visible=!0,j.opacity=.85;let n=h.position.y;for(let e=0;e<68;e++){let t=N[e],r=(W*(1.2+t.speed*.5)+t.hOff*.17)%1,i=ie.lerp(Math.max(1.2,n-.35),.35,r);z.position.set(Math.cos(t.a)*t.r,i,Math.sin(t.a)*t.r),z.scale.set(t.scale*.28,t.scale*3.1,t.scale*.28),z.rotation.set(0,0,0),z.updateMatrix(),M.setMatrixAt(e,z.matrix)}M.instanceMatrix.needsUpdate=!0}else if(G===`impatto`){let e=K;q||(q=!0,a.onShake(.85,.65),a.onFlash(`#aef8ff`,.6)),h.visible=!1,_.visible=!1;let t=(1-e)*.85;x.uniforms.uOpacity.value=t,S.visible=t>.01,D.visible=!0;let n=Math.sin(e*Math.PI)*1.55;E.uniforms.uOpacity.value=(1-e*.45)*.95;for(let e=0;e<12;e++){let t=e/12*Math.PI*2,i=r-.85;z.position.set(Math.cos(t)*i,.25,Math.sin(t)*i),z.rotation.set(0,-t,-.22),z.scale.set(.95,Math.max(.05,n),.95),z.updateMatrix(),D.setMatrixAt(e,z.matrix)}D.instanceMatrix.needsUpdate=!0,k.visible=!0,k.scale.setScalar(1+y(e)*3.4),O.opacity=(1-e)*.98,I.visible=!0,I.position.y=.1+y(e)*.34,P.uniforms.uOpacity.value=b(e*1.6)*.86,ue.visible=!0,L.opacity=b(e*1.5)*.82,H.visible=!0,R.opacity=b(e*1.5)*.28,M.visible=!0,j.opacity=(1-e*.4)*.92;for(let t=0;t<68;t++){let n=N[t],r=Math.sin(e*Math.PI)*(2.2+n.speed*2.1);z.position.set(Math.cos(n.a)*(n.r*(.82+e*.22)),.42+r,Math.sin(n.a)*(n.r*(.82+e*.22))),z.scale.setScalar(n.scale),z.updateMatrix(),M.setMatrixAt(t,z.matrix)}M.instanceMatrix.needsUpdate=!0}else{k.visible=!1,S.visible=!1,D.visible=!1,I.visible=!0,I.position.y=.42+Math.sin(W*2)*.05,P.uniforms.uOpacity.value=.84,ue.visible=!0,ue.position.y=I.position.y+.06,L.opacity=.56+Math.sin(W*2.8)*.18,H.visible=!0,R.opacity=.2+Math.sin(W*1.9)*.06,M.visible=!0,j.opacity=.54;for(let e=0;e<68;e++){let t=N[e],n=Math.abs(Math.sin(W*t.speed*1.8+t.hOff))*.36;z.position.set(Math.cos(t.a+W*.06)*t.r,I.position.y+n,Math.sin(t.a+W*.06)*t.r),z.scale.setScalar(t.scale*.36),z.updateMatrix(),M.setMatrixAt(e,z.matrix)}M.instanceMatrix.needsUpdate=!0,a.targetDummy&&(a.targetDummy.root.position.y=.34+Math.sin(W*2.3)*.12,a.targetDummy.root.rotation.z=Math.sin(W*1.6)*.14)}},Y=()=>{W=0,G=`carica`,K=0,q=!1,U=!1,h.visible=!1,_.visible=!1,S.visible=!1,D.visible=!1,k.visible=!1,M.visible=!1,I.visible=!1,ue.visible=!1,H.visible=!1};return{id:`mare-celeste`,label:`Mare Celeste`,shortLabel:`Mare`,accent:`#4ad4ff`,drawCallBudget:V,get phase(){return G},get phaseProgress(){return K},get active(){return U},get elapsed(){return W},update:J,reset:Y,dispose:()=>{Y(),e.remove(c),u.forEach(e=>e.dispose()),d.forEach(e=>e.dispose())}}}},{id:`foresta-primordiale`,index:4,label:`Foresta Primordiale`,shortLabel:`Foresta`,summary:`Radici e alberi spaccano l’arena e imprigionano il bersaglio`,accent:`#6ee062`,createEffect:function(t,i){let{targetPos:a,arenaState:o}=i,l=o.sharedTextures,u=se(4004),f=new ee;f.name=`Magic_ForestaPrimordiale`,t.add(f);let p=[],m=[],_=e=>(p.push(e),e),ae=e=>(m.push(e),e),le=ae(new g({map:l.ring,color:8322930,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),x=new v(_(new n(6.8,6.8)),le);x.rotation.x=-Math.PI/2,x.position.set(a.x,.045,a.z),x.visible=!1,f.add(x);let C=ae(new g({map:l.crack,color:7208802,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),w=new v(_(new n(11.4,11.4)),C);w.rotation.x=-Math.PI/2,w.position.set(a.x,.035,a.z),w.visible=!1,f.add(w);let T=_(new te(.18,.42,3.25,6));T.translate(0,1.625,0);let E=ae(new re({color:5387292,roughness:.92,metalness:0})),D=new ne(T,E,16);D.frustumCulled=!1,D.visible=!1,f.add(D);let O=_(new c(1.08,0));O.translate(0,3.45,0);let k=ae(new re({color:0xffffff,roughness:.84,metalness:.02})),A=new ne(O,k,16),j=new r,M=[2520106,3708982,1989668,5023806,2846258];for(let e=0;e<16;e++)j.setHex(M[e%M.length]),A.setColorAt(e,j);A.instanceColor&&(A.instanceColor.needsUpdate=!0),A.frustumCulled=!1,A.visible=!1,f.add(A);let N=Array.from({length:16},(e,t)=>{let n=t/15,r=ie.lerp(Math.PI*.82,Math.PI*2.18,n)+(u()-.5)*.14,i=3.1+u()*2.3;return{x:Math.cos(r)*i,z:Math.sin(r)*i-.8,scale:1.05+u()*.72,rot:u()*Math.PI*2,delay:t%5*.075}}),L=ae(new re({color:3810320,emissive:2989104,emissiveIntensity:.72,roughness:.82,metalness:.06})),ue=e=>{let t=[];for(let n=0;n<=20;n++){let r=n/20,i=e+r*Math.PI*3,ee=.82-r*.15;t.push(new h(Math.cos(i)*ee,r*2.35,Math.sin(i)*ee))}let n=new d(t),r=_(new s(n,24,.135,6,!1)),i=new v(r,L);return i.position.set(a.x,0,a.z),i.visible=!1,i},R=ue(0),z=ue(Math.PI*2/3),B=ue(Math.PI*4/3);f.add(R,z,B);let V=ae(S(0xd8ffba,4642902,{speed:1.6,stretch:1.4,softness:1.1,opacityScale:.5})),H=new v(_(new te(1.25,3.15,13.8,16,1,!0)),V);H.position.set(a.x-.8,6.2,a.z-.4),H.rotation.z=-.18,H.visible=!1,f.add(H);let U=_(new e(.19,0)),W=ae(new re({color:0xa6967a,roughness:.94})),G=new ne(U,W,30);G.frustumCulled=!1,G.visible=!1,f.add(G);let K=Array.from({length:30},()=>({a:u()*Math.PI*2,r:.8+u()*4.2,h:1+u()*3,s:.55+u()*.95})),q=_(new n(.32,.32)),J=ae(new g({map:l.leaf,transparent:!0,opacity:0,side:2,depthWrite:!1})),Y=new ne(q,J,58);Y.frustumCulled=!1,Y.visible=!1,f.add(Y);let X=!0,Z=0,Q=`carica`,$=0,de=!1,et=e=>{if(!X)return;Z+=e;let t=ce(Z,F);if(Q=t.phase,$=t.progress,V.uniforms.uTime.value=Z,L.emissiveIntensity=.65+Math.sin(Z*4.2)*.25,Q===`carica`){let e=$;x.visible=!0,x.rotation.z=Z*1.6,x.scale.setScalar(.3+oe(e)*.9),le.opacity=b(e*1.4)*.95,w.visible=!0,w.scale.setScalar(.25+e*.5),C.opacity=e*.82}else if(Q===`viaggio`){let e=$;w.visible=!0,w.scale.setScalar(.72+y(e)*.35),C.opacity=.96;let t=oe(e);R.visible=!0,z.visible=!0,B.visible=!0;let n=Math.max(.05,t);R.scale.set(1.38,n*1.18,1.38),z.scale.set(1.38,n*1.18,1.38),B.scale.set(1.38,n*1.18,1.38),R.rotation.y=e*1.1,z.rotation.y=e*1.1,B.rotation.y=e*1.1,D.visible=!0,A.visible=!0;for(let t=0;t<16;t++){let n=N[t],r=oe(b((e*.72-n.delay)/Math.max(.2,1-n.delay)));P.position.set(a.x+n.x,0,a.z+n.z),P.rotation.set(0,n.rot,0),P.scale.set(n.scale,Math.max(.01,r*n.scale),n.scale),P.updateMatrix(),D.setMatrixAt(t,P.matrix),A.setMatrixAt(t,P.matrix)}D.instanceMatrix.needsUpdate=!0,A.instanceMatrix.needsUpdate=!0}else if(Q===`impatto`){let e=$;de||(de=!0,o.onShake(.72,.55),o.onFlash(`#b4ff9c`,.45)),le.opacity=(1-e)*.82,x.visible=le.opacity>.01,H.visible=!0,V.uniforms.uOpacity.value=b(e*2)*.92,D.visible=!0,A.visible=!0;for(let t=0;t<16;t++){let n=N[t],r=oe(b((e-n.delay)/(1-n.delay)));P.position.set(a.x+n.x,0,a.z+n.z),P.rotation.set(0,n.rot,0),P.scale.set(n.scale,Math.max(.01,r*n.scale),n.scale),P.updateMatrix(),D.setMatrixAt(t,P.matrix),A.setMatrixAt(t,P.matrix)}D.instanceMatrix.needsUpdate=!0,A.instanceMatrix.needsUpdate=!0,G.visible=!0;for(let t=0;t<30;t++){let n=K[t],r=Math.sin(e*Math.PI)*n.h;P.position.set(a.x+Math.cos(n.a)*(n.r*e),.14+r,a.z+Math.sin(n.a)*(n.r*e)),P.rotation.set(Z*5+t,Z*3,0),P.scale.setScalar(n.s),P.updateMatrix(),G.setMatrixAt(t,P.matrix)}G.instanceMatrix.needsUpdate=!0,o.targetDummy&&(o.targetDummy.root.rotation.z=Math.sin(e*Math.PI*3)*.14,o.targetDummy.root.position.y=.28*e),o.skyTint.setHex(2049064),o.skyTintMix=Math.max(o.skyTintMix,e*.36)}else{R.visible=!0,z.visible=!0,B.visible=!0,R.scale.set(1.38,1.18,1.38),z.scale.set(1.38,1.18,1.38),B.scale.set(1.38,1.18,1.38),D.visible=!0,A.visible=!0,w.visible=!0,C.opacity=.65+Math.sin(Z*2.2)*.14,G.visible=!1,H.visible=!0,V.uniforms.uOpacity.value=.6+Math.sin(Z*1.4)*.14,Y.visible=!0,J.opacity=.92;for(let e=0;e<58;e++){let t=(Z*.22+e*.13)%1,n=e*2.39996+Z*.32,r=1+e%6*.92;P.position.set(a.x+Math.cos(n)*r,5.6*(1-t)+.35,a.z+Math.sin(n)*r),P.rotation.set(Z*2.2+e,Z*1.4,Z),P.scale.setScalar(.82+Math.sin(e+Z)*.25),P.updateMatrix(),Y.setMatrixAt(e,P.matrix)}Y.instanceMatrix.needsUpdate=!0,o.targetDummy&&(o.targetDummy.root.position.y=.26+Math.sin(Z*1.6)*.04)}},tt=()=>{Z=0,Q=`carica`,$=0,de=!1,X=!1,x.visible=!1,w.visible=!1,D.visible=!1,A.visible=!1,R.visible=!1,z.visible=!1,B.visible=!1,H.visible=!1,G.visible=!1,Y.visible=!1};return{id:`foresta-primordiale`,label:`Foresta Primordiale`,shortLabel:`Foresta`,accent:`#6ee062`,drawCallBudget:I,get phase(){return Q},get phaseProgress(){return $},get active(){return X},get elapsed(){return Z},update:et,reset:tt,dispose:()=>{tt(),t.remove(f),p.forEach(e=>e.dispose()),m.forEach(e=>e.dispose())}}}},{id:`sole-nero`,index:5,label:`Sole Nero`,shortLabel:`Sole Nero`,summary:`Eclissi totale, lance d’ombra e fuoco potenziato`,accent:`#ff702e`,createEffect:function(e,t){let{targetPos:r,arenaRadius:i,arenaState:a}=t,s=a.sharedTextures,c=se(5005),d=new ee;d.name=`Magic_SoleNero`,e.add(d);let f=[],p=[],m=e=>(f.push(e),e),h=e=>(p.push(e),e),ie=h(new g({color:196870})),_=new v(m(new o(2.05,24,18)),ie);_.position.set(r.x,7.6,r.z+2.6),_.visible=!1,d.add(_);let le=h(new u({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${x}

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
    `})),w=new v(m(new n(11.6,11.6)),le);w.position.set(r.x,7.6,r.z+2.5),w.rotation.y=Math.PI/2,w.visible=!1,d.add(w);let T=h(new g({map:s.ring,color:0xffc066,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),E=new v(m(new n(5.6,5.6)),T);E.position.set(r.x,7.6,r.z+2.7),E.rotation.order=`YZX`,E.rotation.y=Math.PI/2,E.visible=!1,d.add(E);let D=m(new l(.28,4.8,5));D.translate(0,2.4,0);let O=h(new re({color:1706018,emissive:8524854,emissiveIntensity:.68,roughness:.24,metalness:.72})),k=new ne(D,O,26);k.frustumCulled=!1,k.visible=!1,d.add(k);let A=Array.from({length:26},(e,t)=>({a:t/26*Math.PI*2+(c()-.5)*.16,rad:t<10?.95+c()*.65:2.15+c()*2.25,inwardTilt:.2+c()*.3,scale:.68+c()*.72})),j=m(new l(.95,7,12,5,!0));j.translate(0,3.5,0);let M=h(C(0xffe08a,0xff4c12,8128544,4.6)),N=new ne(j,M,8);N.frustumCulled=!1,N.visible=!1,d.add(N);let P=h(new g({map:s.glow,color:5113370,transparent:!0,opacity:0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-1})),F=new v(m(new n(11.4,11.4)),P);F.rotation.x=-Math.PI/2,F.position.set(r.x,.04,r.z),F.visible=!1,d.add(F);let I=h(new g({map:s.crack,color:0xff561c,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),L=new v(m(new n(10.6,10.6)),I);L.rotation.x=-Math.PI/2,L.position.set(r.x,.045,r.z),L.visible=!1,d.add(L);let ue=h(new g({map:s.ring,color:0xff8028,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),R=new v(m(new n(3.2,3.2)),ue);R.rotation.x=-Math.PI/2,R.position.set(r.x,.25,r.z),R.visible=!1,d.add(R);let z=m(new ae(.075,0)),B=h(new g({color:0xff9a36,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),V=new ne(z,B,56);V.frustumCulled=!1,V.visible=!1,d.add(V);let H=h(S(0xffb454,0xd8182a,{speed:6,stretch:2.6,softness:1.4,opacityScale:.95})),U=new v(m(new te(.75,2.35,10.8,16,1,!0)),H);U.position.set(r.x,4.8,r.z),U.visible=!1,d.add(U);let W=!0,J=0,Y=`carica`,X=0,Z=!1,Q=e=>{if(!W)return;J+=e;let t=ce(J,K);if(Y=t.phase,X=t.progress,le.uniforms.uTime.value=J,M.uniforms.uTime.value=J,H.uniforms.uTime.value=J,Y===`carica`){let e=X;_.visible=!0,_.scale.setScalar(.2+oe(e)*.85),w.visible=!0,w.scale.setScalar(.35+y(e)*.72),le.uniforms.uOpacity.value=b(e*1.5),E.visible=!0,E.rotation.z=J*1.8,E.scale.setScalar(.25+oe(e)*.85),T.opacity=e*.92,a.skyTint.setHex(1443090),a.skyTintMix=Math.max(a.skyTintMix,e*.78),F.visible=!0,P.opacity=e*.65,F.scale.setScalar(.35+e*.68)}else if(Y===`viaggio`){let e=X;_.visible=!0,_.scale.setScalar(1),w.visible=!0,w.scale.setScalar(1.06+Math.sin(J*8)*.04),le.uniforms.uOpacity.value=1,E.rotation.z=J*2.4,k.visible=!0;let t=y(e);for(let e=0;e<26;e++){let n=A[e],i=r.x+Math.cos(n.a)*n.rad,ee=r.z+Math.sin(n.a)*n.rad;G.position.set(i,-.4+t*.35,ee),G.rotation.set(-Math.sin(n.a)*n.inwardTilt,0,Math.cos(n.a)*n.inwardTilt),G.scale.set(n.scale*.92,Math.max(.05,t*n.scale),n.scale*.92),G.updateMatrix(),k.setMatrixAt(e,G.matrix)}k.instanceMatrix.needsUpdate=!0,L.visible=!0,I.opacity=e*.85}else if(Y===`impatto`){let e=X;Z||(Z=!0,a.fireBoost=2.65,a.onShake(.92,.72),a.onFlash(`#ff6622`,.62)),U.visible=!0,U.scale.set(1.25-e*.72,1,1.25-e*.72),H.uniforms.uOpacity.value=(1-e)*.96,R.visible=!0,R.scale.setScalar(1+y(e)*5.6),ue.opacity=(1-e)*.98,L.visible=!0,I.opacity=.95,P.opacity=.84,a.skyTint.setHex(1180687),a.skyTintMix=.84,N.visible=!0,M.uniforms.uOpacity.value=b(e*1.6)*.98;for(let t=0;t<8;t++){let n=t/8*Math.PI*2+.35,r=i-1.15,ee=.88+Math.sin(J*9+t*1.7)*.22;G.position.set(Math.cos(n)*r,0,Math.sin(n)*r),G.rotation.set(0,n,0),G.scale.set(1,oe(e)*ee,1),G.updateMatrix(),N.setMatrixAt(t,G.matrix)}N.instanceMatrix.needsUpdate=!0,a.targetDummy&&(a.targetDummy.root.rotation.x=-y(e)*.42,a.targetDummy.root.position.y=Math.sin(e*Math.PI)*.78),V.visible=!0,B.opacity=.95;for(let e=0;e<56;e++){let t=(J*.65+e*.13)%1,n=e*2.39996,i=.9+e%7*.85;G.position.set(r.x+Math.cos(n)*i,t*7.8,r.z+Math.sin(n)*i),G.scale.setScalar(Math.sin(t*Math.PI)*1.55),G.rotation.set(J*3,J*2,0),G.updateMatrix(),V.setMatrixAt(e,G.matrix)}V.instanceMatrix.needsUpdate=!0}else{U.visible=!1,R.visible=!1,_.visible=!0,w.visible=!0,w.scale.setScalar(1.04+Math.sin(J*2.2)*.04),le.uniforms.uOpacity.value=1,E.visible=!0,E.rotation.z=J*.55,T.opacity=.75,L.visible=!0,I.opacity=.7+Math.sin(J*3)*.16,k.visible=!0;for(let e=0;e<26;e++){let t=A[e],n=r.x+Math.cos(t.a)*t.rad,i=r.z+Math.sin(t.a)*t.rad;G.position.set(n,-.08,i),G.rotation.set(-Math.sin(t.a)*t.inwardTilt,0,Math.cos(t.a)*t.inwardTilt),G.scale.set(t.scale*.94,t.scale,t.scale*.94),G.updateMatrix(),k.setMatrixAt(e,G.matrix)}k.instanceMatrix.needsUpdate=!0,N.visible=!0,M.uniforms.uOpacity.value=.82;for(let e=0;e<8;e++){let t=e/8*Math.PI*2+.35,n=i-1.15,r=.72+Math.sin(J*8+e*1.9)*.22;G.position.set(Math.cos(t)*n,0,Math.sin(t)*n),G.rotation.set(0,t,0),G.scale.set(.9,r,.9),G.updateMatrix(),N.setMatrixAt(e,G.matrix)}N.instanceMatrix.needsUpdate=!0,V.visible=!0,B.opacity=.9;for(let e=0;e<56;e++){let t=(J*.48+e*.13)%1,n=e*2.39996+J*.18,i=1+e%7*.85;G.position.set(r.x+Math.cos(n)*i,t*8.4,r.z+Math.sin(n)*i),G.scale.setScalar(Math.sin(t*Math.PI)*1.4),G.rotation.set(J*2,J,0),G.updateMatrix(),V.setMatrixAt(e,G.matrix)}V.instanceMatrix.needsUpdate=!0}},$=()=>{J=0,Y=`carica`,X=0,Z=!1,W=!1,_.visible=!1,w.visible=!1,E.visible=!1,k.visible=!1,N.visible=!1,F.visible=!1,L.visible=!1,R.visible=!1,V.visible=!1,U.visible=!1};return{id:`sole-nero`,label:`Sole Nero`,shortLabel:`Sole Nero`,accent:`#ff702e`,drawCallBudget:q,get phase(){return Y},get phaseProgress(){return X},get active(){return W},get elapsed(){return J},update:Q,reset:$,dispose:()=>{$(),e.remove(d),f.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`gravita-rovesciata`,index:6,label:`Gravità Rovesciata`,shortLabel:`Gravità`,summary:`Detriti e bersaglio sollevati, poi schianto devastante`,accent:`#c27bff`,createEffect:function(e,t){let{targetPos:i,arenaState:a}=t,s=a.sharedTextures,c=se(6006),l=new ee;l.name=`Magic_GravitaRovesciata`,e.add(l);let d=[],f=[],p=e=>(d.push(e),e),m=e=>(f.push(e),e),h=m(new u({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${x}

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
    `})),ae=new v(p(new n(13.6,13.6)),h);ae.rotation.x=-Math.PI/2,ae.position.set(i.x,.055,i.z),ae.visible=!1,l.add(ae);let C=m(new g({map:s.ring,color:0xd08eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new v(p(new n(6.8,6.8)),C);w.rotation.x=-Math.PI/2,w.position.set(i.x,.1,i.z),w.visible=!1,l.add(w);let T=m(S(0xf2d8ff,9320703,{speed:-5.5,stretch:2.8,softness:1.5,opacityScale:.34})),E=new v(p(new te(4.6,3.2,12.8,20,1,!0)),T);E.position.set(i.x,6,i.z),E.visible=!1,l.add(E);let D=m(new g({map:s.ring,color:0xe6c8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),O=new v(p(new n(5.6,5.6)),D);O.rotation.x=-Math.PI/2,O.position.set(i.x,.5,i.z),O.visible=!1,l.add(O);let k=new v(p(new n(7.2,7.2)),D);k.rotation.x=-Math.PI/2,k.position.set(i.x,7.4,i.z),k.visible=!1,l.add(k);let A=p(new _(.5,.38,.44)),j=m(new re({color:0xbba88c,emissive:4988282,emissiveIntensity:.38,roughness:.85,metalness:.08})),M=new ne(A,j,64);M.frustumCulled=!1,M.visible=!1,l.add(M);let N=Array.from({length:64},(e,t)=>({a:t/64*Math.PI*2+c()*.4,r:.8+c()*4.8,maxH:3.6+c()*4.4,scale:.52+c()*1.05,rotSpeed:(c()-.5)*5,phase:c()*Math.PI*2})),P=m(new g({map:s.crack,color:0xc27bff,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),F=new v(p(new n(11.4,11.4)),P);F.rotation.x=-Math.PI/2,F.position.set(i.x,.04,i.z),F.visible=!1,l.add(F);let I=p(new _(.07,1.85,.07)),z=m(new g({color:0xe8c8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),B=new ne(I,z,38);B.frustumCulled=!1,B.visible=!1,l.add(B);let V=m(new u({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uColor:{value:new r(0xc878ff)}},vertexShader:`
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
      ${x}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.2);
        float band = smoothstep(0.72, 0.94, sin(vUv.y * 28.0 - uTime * 14.0) * 0.5 + 0.5);
        float n = fbm(vec2(vUv.x * 16.0, vUv.y * 8.0 - uTime * 6.0));
        vec3 col = mix(uColor, vec3(1.0), fresnel * 0.65 + band * 0.4);
        float alpha = clamp(fresnel * 1.15 + band * 0.35 * n, 0.0, 1.0) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `})),H=new v(p(new o(1.85,24,16,0,Math.PI*2,0,Math.PI/2)),V);H.position.set(i.x,0,i.z),H.visible=!1,l.add(H);let U=!0,W=0,G=`carica`,K=0,q=!1,J=e=>{if(!U)return;W+=e;let t=ce(W,ue);if(G=t.phase,K=t.progress,h.uniforms.uTime.value=W,T.uniforms.uTime.value=W,V.uniforms.uTime.value=W,G===`carica`){let e=K;ae.visible=!0,h.uniforms.uOpacity.value=b(e*1.45),w.visible=!0,w.rotation.z=W*2.4,w.scale.setScalar(.3+oe(e)*1.45),C.opacity=b(e*1.5)*.92,B.visible=!0,z.opacity=e*.78;for(let e=0;e<38;e++){let t=(W*1.6+e*.23)%1,n=e*2.39996,r=1+e%6*.85;L.position.set(i.x+Math.cos(n)*r,t*7.2,i.z+Math.sin(n)*r),L.rotation.set(0,0,0),L.scale.setScalar(1),L.updateMatrix(),B.setMatrixAt(e,L.matrix)}B.instanceMatrix.needsUpdate=!0,a.skyTint.setHex(2625602),a.skyTintMix=Math.max(a.skyTintMix,e*.56)}else if(G===`viaggio`){let e=K;a.gravityScale=-1;let t=y(e);ae.visible=!0,h.uniforms.uOpacity.value=.72,E.visible=!0,T.uniforms.uOpacity.value=.65+Math.sin(W*8)*.14,O.visible=!0,O.position.y=.5+t*6,O.rotation.z=-W*3.4,D.opacity=.95,k.visible=!0,k.rotation.z=W*2.8,M.visible=!1;for(let e=0;e<64;e++){let n=N[e];L.position.set(Math.cos(n.a+W*.2)*n.r,.22+t*n.maxH,Math.sin(n.a+W*.2)*n.r),L.rotation.set(W*n.rotSpeed,W*n.rotSpeed*.6,e),L.scale.setScalar(n.scale),L.updateMatrix(),M.setMatrixAt(e,L.matrix)}M.instanceMatrix.needsUpdate=!0,a.targetDummy&&(a.targetDummy.root.position.y=t*5.6,a.targetDummy.root.rotation.x=t*Math.PI*1.15,a.targetDummy.root.rotation.z=Math.sin(W*4.5)*.28),B.visible=!0,z.opacity=.92;for(let e=0;e<38;e++){let t=(W*2.4+e*.23)%1,n=e*2.39996,r=1+e%6*.85;L.position.set(i.x+Math.cos(n)*r,t*8.6,i.z+Math.sin(n)*r),L.scale.set(1.05,1.85,1.05),L.updateMatrix(),B.setMatrixAt(e,L.matrix)}B.instanceMatrix.needsUpdate=!0}else if(G===`impatto`){let e=K,t=le(Math.min(1,e*2.1)),n=b((e-.45)/.55);e>.42&&!q&&(q=!0,a.gravityScale=1,a.onShake(1.08,.78),a.onFlash(`#e4c0ff`,.68)),E.visible=e<.45,T.uniforms.uOpacity.value=(1-e*2.2)*.68,k.visible=!1,D.opacity=(1-e)*.75,C.opacity=(1-e)*.85,h.uniforms.uOpacity.value=(1-e*.55)*.9,M.visible=!1;for(let e=0;e<64;e++){let r=N[e],i=ie.lerp(.22+r.maxH,.18,t),ee=n>0?Math.sin(n*Math.PI)*.78:0;L.position.set(Math.cos(r.a)*(r.r+n*.55),i+ee,Math.sin(r.a)*(r.r+n*.55)),L.rotation.set(W*r.rotSpeed*(1-n*.8),W*.8,e),L.scale.setScalar(r.scale),L.updateMatrix(),M.setMatrixAt(e,L.matrix)}M.instanceMatrix.needsUpdate=!0,a.targetDummy&&(a.targetDummy.root.position.y=ie.lerp(5.6,0,t),a.targetDummy.root.rotation.x=ie.lerp(Math.PI*1.15,Math.PI*.48,t)),e>.42&&(H.visible=!0,H.scale.setScalar(.85+y(n)*4.2),V.uniforms.uOpacity.value=(1-n)*.96,F.visible=!0,F.scale.setScalar(.6+y(n)*.5),P.opacity=b(n*1.45)*.94)}else{H.visible=!1,E.visible=!1,O.visible=!1,k.visible=!1,w.visible=!1,ae.visible=!0,h.uniforms.uOpacity.value=.42,F.visible=!0,P.opacity=.72+Math.sin(W*2.4)*.14,B.visible=!0,z.opacity=.42;for(let e=0;e<38;e++){let t=(W*.65+e*.23)%1,n=e*2.39996,r=1.2+e%6*.85;L.position.set(i.x+Math.cos(n)*r,t*5.8,i.z+Math.sin(n)*r),L.scale.set(.75,.75,.75),L.updateMatrix(),B.setMatrixAt(e,L.matrix)}B.instanceMatrix.needsUpdate=!0,M.visible=!1;for(let e=0;e<64;e++){let t=N[e],n=e%4==0?.68+Math.sin(W*1.6+t.phase)*.28:0;L.position.set(Math.cos(t.a)*(t.r+.55),.18+n,Math.sin(t.a)*(t.r+.55)),L.rotation.set(.3+e*.4,t.a,.2),L.scale.setScalar(t.scale),L.updateMatrix(),M.setMatrixAt(e,L.matrix)}M.instanceMatrix.needsUpdate=!0}},Y=()=>{W=0,G=`carica`,K=0,q=!1,U=!1,ae.visible=!1,w.visible=!1,E.visible=!1,O.visible=!1,k.visible=!1,M.visible=!1,F.visible=!1,B.visible=!1,H.visible=!1};return{id:`gravita-rovesciata`,label:`Gravità Rovesciata`,shortLabel:`Gravità`,accent:`#c27bff`,drawCallBudget:R,get phase(){return G},get phaseProgress(){return K},get active(){return U},get elapsed(){return W},update:J,reset:Y,dispose:()=>{Y(),e.remove(l),d.forEach(e=>e.dispose()),f.forEach(e=>e.dispose())}}}},{id:`drago-tempesta`,index:7,label:`Drago Tempesta`,shortLabel:`Drago`,summary:`Drago di fulmini attraversa l’arena con scarica finale`,accent:`#4cd8ff`,createEffect:function(e,t){let{targetPos:i,arenaState:o}=t,s=o.sharedTextures,c=se(7007),d=new ee;d.name=`Magic_DragoTempesta`,e.add(d);let f=[],p=[],h=e=>(f.push(e),e),_=e=>(p.push(e),e),ae=_(new g({map:s.ring,color:6479103,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),le=new v(h(new n(13.2,13.2)),ae);le.rotation.x=-Math.PI/2,le.position.set(i.x,8.4,i.z),le.visible=!1,d.add(le);let C=new v(h(new n(8.2,8.2)),ae);C.rotation.x=-Math.PI/2,C.position.set(i.x,7.5,i.z),C.visible=!1,d.add(C);let w=_(new g({map:s.glow,color:2767454,transparent:!0,opacity:0,depthWrite:!1,side:2})),T=new ne(h(new n(3.6,2)),w,20);T.frustumCulled=!1,T.visible=!1,d.add(T);let E=Array.from({length:20},()=>({a:c()*Math.PI*2,r:.6+c()*3.4,y:7.9+c()*1.7,s:.8+c()*1.15,spin:.14+c()*.3})),D=e=>{if(T.visible=e>.02,w.opacity=e,T.visible){for(let e=0;e<20;e++){let t=E[e],n=t.a+rt*t.spin;k.position.set(i.x+Math.cos(n)*t.r,t.y,i.z+Math.sin(n)*t.r*.72),k.rotation.set(0,Math.PI/2,0),k.scale.set(t.s,t.s*.72,1),k.updateMatrix(),T.setMatrixAt(e,k.matrix)}T.instanceMatrix.needsUpdate=!0}},O=h(new te(.36,.44,.96,7));O.rotateX(Math.PI/2);let P=_(new u({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:.96}},vertexShader:`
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
      ${x}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.1);
        float arc = fbm(vec2(vUv.x * 8.0 - uTime * 8.5, vUv.y * 12.0 + uTime * 4.5));
        float bolt = smoothstep(0.60, 0.72, arc);
        vec3 baseCol = mix(vColor * 0.45, vColor * 1.35, fresnel + bolt * 0.6);
        vec3 col = mix(baseCol, vec3(0.95, 1.0, 1.0), smoothstep(0.55, 0.9, fresnel + bolt * 0.85));
        gl_FragColor = vec4(col, uOpacity * clamp(0.62 + fresnel * 0.45 + bolt * 0.4, 0.0, 1.0));
      }
    `})),F=new ne(O,P,56),I=new r;for(let e=0;e<56;e++){let t=e/55;t<.22?I.setHex(0xf2feff).lerp(new r(4972799),t/.22):t<.65?I.setHex(4972799).lerp(new r(2059263),(t-.22)/.43):I.setHex(2059263).lerp(new r(7022832),(t-.65)/.35),F.setColorAt(e,I)}F.instanceColor&&(F.instanceColor.needsUpdate=!0),F.frustumCulled=!1,F.visible=!1,d.add(F);let L=h(new l(.24,.85,4));L.translate(0,.34,0);let ue=_(new g({color:0xdffbff,transparent:!0,opacity:.92,blending:2,depthWrite:!1,toneMapped:!1})),R=new ne(L,ue,28);R.frustumCulled=!1,R.visible=!1,d.add(R);let z=h(new l(.72,2.45,4));z.rotateX(Math.PI/2);let B=_(new re({color:795736,emissive:4579583,emissiveIntensity:1.35,roughness:.22,metalness:.58,toneMapped:!1})),V=new v(z,B);V.visible=!1,d.add(V);let H=_(new a({map:s.glow,color:4641535,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),U=new m(H);U.scale.setScalar(3.4),U.visible=!1,d.add(U);let W=h(new l(.14,1.8,5));W.rotateX(-Math.PI*.62);let G=new ne(W,ue,2);G.frustumCulled=!1,G.visible=!1,d.add(G);let K=_(S(0xffffff,4115199,{speed:11,stretch:4,softness:1.35,opacityScale:1.15})),q=new v(h(new te(.95,1.85,13.5,16,1,!0)),K);q.position.set(i.x,6.2,i.z),q.visible=!1,d.add(q);let J=h(new n(1.15,4.4)),Y=_(new g({map:s.bolt,color:0x9ef4ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),X=new ne(J,Y,16);X.frustumCulled=!1,X.visible=!1,d.add(X);let Z=Array.from({length:16},()=>({a:c()*Math.PI*2,r:.9+c()*4.5,phase:c()*10})),Q=_(new g({map:s.crack,color:5433599,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),$=new v(h(new n(11.2,11.2)),Q);$.rotation.x=-Math.PI/2,$.position.set(i.x,.04,i.z),$.visible=!1,d.add($);let de=_(new g({map:s.ring,color:0xc2f8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),et=new v(h(new n(3.2,3.2)),de);et.rotation.x=-Math.PI/2,et.position.set(i.x,.25,i.z),et.visible=!1,d.add(et);let tt=(e,t)=>{let n=b(e),r=.7+e*Math.PI*3.1,ee=ie.lerp(3.5,.22,n),a=ie.lerp(8.7,1.35,n*n*(3-2*n))+Math.max(0,-e)*2.4;t.set(i.x+Math.cos(r)*ee,a,i.z+Math.sin(r)*ee*.72)},nt=!0,rt=0,it=`carica`,at=0,ot=!1,st=e=>{if(!nt)return;rt+=e;let t=ce(rt,M);if(it=t.phase,at=t.progress,P.uniforms.uTime.value=rt,K.uniforms.uTime.value=rt,it===`carica`){let e=at;le.visible=!0,le.rotation.z=rt*2.6,le.scale.setScalar(.32+oe(e)*.88),C.visible=!0,C.rotation.z=-rt*3.8,C.scale.setScalar(.28+oe(e)*.85),ae.opacity=b(e*1.45)*.92,D(b(e*1.3)*.62),o.skyTint.setHex(858680),o.skyTintMix=Math.max(o.skyTintMix,e*.68)}else if(it===`viaggio`){let e=at;F.visible=!0,R.visible=!0,V.visible=!0,G.visible=!0,U.visible=!0,H.opacity=.78;let t=-.12+e*1.12;tt(t,A),tt(t+.03,j),V.position.copy(A),V.lookAt(j),U.position.copy(A);for(let e=0;e<2;e++){let t=e===0?-1:1;k.position.copy(A),k.quaternion.copy(V.quaternion),k.translateX(t*.36),k.translateY(.32),k.translateZ(-.78),k.rotateZ(t*-.45),k.scale.setScalar(1),k.updateMatrix(),G.setMatrixAt(e,k.matrix)}G.instanceMatrix.needsUpdate=!0;for(let e=0;e<56;e++){let n=t-(e+1)*.0125;tt(n,A),tt(n+.02,j);let r=1-e/61*.76;if(k.position.copy(A),k.lookAt(j),k.scale.set(r*1.05,r*1.05,1.08),k.updateMatrix(),F.setMatrixAt(e,k.matrix),e%2==0){let t=e/2;k.translateY(r*.16),k.rotateX(-.78),k.scale.set(r*.88,r*.92,r*1.15),k.updateMatrix(),R.setMatrixAt(t,k.matrix)}}F.instanceMatrix.needsUpdate=!0,R.instanceMatrix.needsUpdate=!0,D(.62-e*.3),X.visible=!0,Y.opacity=.78;for(let e=0;e<16;e++){let t=Z[e],n=Math.sin(rt*28+t.phase)>.15?1:.01;k.position.set(i.x+Math.cos(t.a)*t.r,2.2,i.z+Math.sin(t.a)*t.r),k.rotation.set(0,t.a,Math.sin(rt*20+e)*.22),k.scale.set(n,n,n),k.updateMatrix(),X.setMatrixAt(e,k.matrix)}X.instanceMatrix.needsUpdate=!0}else if(it===`impatto`){let e=at;ot||(ot=!0,o.onShake(1.05,.72),o.onFlash(`#c2f6ff`,.74)),D(Math.max(0,.32*(1-e))),F.visible=!1,R.visible=!1,V.visible=!1,G.visible=!1,U.visible=!1,q.visible=!0,q.rotation.y=rt*14,q.scale.set(1.5-e*.65,1,1.5-e*.65),K.uniforms.uOpacity.value=1-e*.55,et.visible=!0,et.scale.setScalar(1+y(e)*6),de.opacity=(1-e)*.98,$.visible=!0,Q.opacity=.98,o.targetDummy&&(o.targetDummy.root.position.x=i.x+Math.sin(rt*45)*.16,o.targetDummy.root.rotation.z=Math.sin(rt*38)*.18)}else{q.visible=!1,et.visible=!1,$.visible=!0,Q.opacity=.66+Math.sin(rt*8)*.2,le.visible=!0,le.rotation.z=rt*.65,C.visible=!0,C.rotation.z=-rt*1.1,ae.opacity=.48,D(.3),X.visible=!0,Y.opacity=.82;for(let e=0;e<16;e++){let t=Z[e],n=Math.sin(rt*13+t.phase)>.68?.88:.001;k.position.set(i.x+Math.cos(t.a)*t.r,1.65,i.z+Math.sin(t.a)*t.r),k.rotation.set(0,rt*.9+t.a,0),k.scale.set(n*.78,n*.88,1),k.updateMatrix(),X.setMatrixAt(e,k.matrix)}X.instanceMatrix.needsUpdate=!0}},ct=()=>{rt=0,it=`carica`,at=0,ot=!1,nt=!1,le.visible=!1,T.visible=!1,C.visible=!1,F.visible=!1,R.visible=!1,V.visible=!1,G.visible=!1,U.visible=!1,q.visible=!1,X.visible=!1,$.visible=!1,et.visible=!1};return{id:`drago-tempesta`,label:`Drago Tempesta`,shortLabel:`Drago`,accent:`#4cd8ff`,drawCallBudget:N,get phase(){return it},get phaseProgress(){return at},get active(){return nt},get elapsed(){return rt},update:st,reset:ct,dispose:()=>{ct(),e.remove(d),f.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`tempo-fermato`,index:8,label:`Tempo Fermato`,shortLabel:`Tempo`,summary:`Orologio bloccato, bersaglio/detriti/magie congelati e desaturazione`,accent:`#f4df9a`,createEffect:function(e,t){let{casterPos:r,arenaState:i}=t,a=i.sharedTextures,s=se(8008),c=new ee;c.name=`Magic_TempoFermato`,e.add(c);let l=[],d=[],te=e=>(l.push(e),e),f=e=>(d.push(e),e),p=f(new g({map:a.clock,color:0xffe9aa,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),m=new v(te(new n(9.6,9.6)),p);m.position.set(r.x,4.1,r.z+.9),m.rotation.order=`YZX`,m.rotation.y=Math.PI/2,m.visible=!1,c.add(m);let h=f(new g({map:a.ring,color:0xffe49e,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),re=new v(te(new n(11.4,11.4)),h);re.position.set(r.x,4.1,r.z+1.05),re.rotation.order=`YZX`,re.rotation.y=Math.PI/2,re.visible=!1,c.add(re);let le=f(new g({color:0xfffbe6,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),x=te(new _(.16,3.6,.05));x.translate(0,1.65,0);let S=new v(x,le);S.position.set(r.x,4.1,r.z+.8),S.rotation.order=`YZX`,S.rotation.y=Math.PI/2,S.visible=!1,c.add(S);let C=te(new _(.24,2.35,.06));C.translate(0,1.05,0);let w=new v(C,le);w.position.set(r.x,4.1,r.z+.78),w.rotation.order=`YZX`,w.rotation.y=Math.PI/2,w.visible=!1,c.add(w);let T=f(new u({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),E=new v(te(new o(1,28,18)),T);E.position.set(r.x,1.6,r.z),E.visible=!1,c.add(E);let D=f(new g({map:a.clock,color:0xe6eeff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),O=new v(te(new n(13.2,13.2)),D);O.rotation.x=-Math.PI/2,O.position.set(0,.05,-.5),O.visible=!1,c.add(O);let k=new v(te(new n(10.8,10.8)),h);k.rotation.x=-Math.PI/2,k.position.set(0,7.6,-.8),k.visible=!1,c.add(k);let A=te(new ae(.15,0)),j=f(new g({color:0xecf4ff,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),M=new ne(A,j,64);M.frustumCulled=!1,M.visible=!1,c.add(M);let N=Array.from({length:64},()=>{let e=s()*Math.PI*2,t=1+s()*5.8;return{x:Math.cos(e)*t,y:.7+s()*6.2,z:Math.sin(e)*t,rx:s()*Math.PI,ry:s()*Math.PI,s:.55+s()*1.25}}),P=f(new g({map:a.ring,color:0xfff0b8,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),F=new v(te(new n(3.6,3.6)),P);F.rotation.x=-Math.PI/2,F.position.set(0,.16,0),F.visible=!1,c.add(F);let I=!0,L=0,ue=`carica`,R=0,z=!1;for(let e=0;e<64;e++){let t=N[e];Q.position.set(t.x,t.y,t.z),Q.rotation.set(t.rx,t.ry,0),Q.scale.set(t.s*.65,t.s*2.1,t.s*.65),Q.updateMatrix(),M.setMatrixAt(e,Q.matrix)}M.instanceMatrix.needsUpdate=!0;let B=e=>{if(!I)return;L+=e;let t=ce(L,$);if(ue=t.phase,R=t.progress,T.uniforms.uTime.value=L,ue===`carica`){let e=R;m.visible=!0,m.scale.setScalar(.2+oe(e)*.85),m.rotation.z=L*2.2,p.opacity=b(e*1.5)*.94,re.visible=!0,re.scale.setScalar(.25+y(e)*.82),re.rotation.z=-L*1.6,h.opacity=b(e*1.4)*.72,S.visible=!0,S.rotation.z=-L*11.2,w.visible=!0,w.rotation.z=-L*2.4,le.opacity=b(e*1.5)*.98}else if(ue===`viaggio`){let e=R;E.visible=!0,E.scale.setScalar(.5+y(e)*18),T.uniforms.uOpacity.value=(1-e*.55)*.85,m.rotation.z=ie.lerp(m.rotation.z,0,b(e*4.5)),S.rotation.z=ie.lerp(S.rotation.z,0,b(e*5.2)),w.rotation.z=ie.lerp(w.rotation.z,0,b(e*4.2)),re.rotation.z=-L*(1.6-e*1.5),i.desaturation=y(e)*.88,i.skyTint.setHex(7238528),i.skyTintMix=Math.max(i.skyTintMix,e*.52)}else if(ue===`impatto`){let e=R;z||(z=!0,i.timeFrozen=!0,i.desaturation=.94,i.onShake(.72,.44),i.onFlash(`#f4f8ff`,.72)),E.visible=!1,m.rotation.z=0,S.rotation.z=0,w.rotation.z=0,F.visible=!0,F.scale.setScalar(1+y(e)*4.8),P.opacity=(1-e)*.65,p.opacity=.72,h.opacity=.28,k.visible=!0,k.scale.setScalar(.85+y(e)*.25),O.visible=!0,D.opacity=b(e*1.6)*.36,M.visible=!0,j.opacity=b(e*1.8)*.78}else F.visible=!1,m.visible=!0,p.opacity=.58,re.visible=!0,h.opacity=.26,k.visible=!0,S.visible=!0,S.rotation.z=0,w.visible=!0,w.rotation.z=0,O.visible=!0,D.opacity=.34,M.visible=!0,j.opacity=.78,i.timeFrozen=!0,i.desaturation=.94},V=()=>{L=0,ue=`carica`,R=0,z=!1,I=!1,m.visible=!1,re.visible=!1,S.visible=!1,w.visible=!1,E.visible=!1,O.visible=!1,k.visible=!1,M.visible=!1,F.visible=!1,i.timeFrozen=!1,i.desaturation=0};return{id:`tempo-fermato`,label:`Tempo Fermato`,shortLabel:`Tempo`,accent:`#f4df9a`,drawCallBudget:de,get phase(){return ue},get phaseProgress(){return R},get active(){return I},get elapsed(){return L},update:B,reset:V,dispose:()=>{V(),e.remove(c),l.forEach(e=>e.dispose()),d.forEach(e=>e.dispose())}}}},{id:`muro-guardiano`,index:9,label:`Muro Guardiano`,shortLabel:`Scudo`,summary:`Portale difensivo scolpito cade dal cielo con fumo giada e barriera esagonale`,accent:`#4df0c8`,createEffect:function(t,i){let{casterPos:a,targetPos:o,arenaState:s}=i,c=s.sharedTextures,l=se(9009),d=new ee;d.name=`Magic_MuroGuardiano`,t.add(d);let m=ie.lerp(a.x,o.x,.23),h=ie.lerp(a.z,o.z,.23),ae=Math.atan2(o.x-a.x,o.z-a.z),C=[],w=[],T=e=>(C.push(e),e),E=e=>(w.push(e),e),D=new ee;D.position.set(m,15,h),D.rotation.y=ae,D.visible=!1,d.add(D);let O=E(new g({map:c.ring,color:6488020,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),k=new v(T(new n(10.8,10.8)),O);k.rotation.x=-Math.PI/2,k.position.set(m,10.6,h),k.visible=!1,d.add(k);let A=E(new re({map:c.guardianGateBack,color:0xc2ccd2,roughness:.72,metalness:.28})),j=new v(T(new _(5.9,6.2,1.05)),A);j.position.set(0,3.1,0),D.add(j);let M=new f;M.moveTo(-4.15,0),M.quadraticCurveTo(-3.2,.22,-2.55,1.15),M.lineTo(2.55,1.15),M.quadraticCurveTo(3.2,.22,4.15,0),M.quadraticCurveTo(3.25,-.18,2.95,-.12),M.lineTo(-2.95,-.12),M.quadraticCurveTo(-3.25,-.18,-4.15,0);let N=T(new p(M,{depth:1.55,bevelEnabled:!0,bevelThickness:.08,bevelSize:.08,bevelSegments:2}));N.translate(0,0,-.775);let P=E(new re({color:2237996,emissive:730144,emissiveIntensity:.35,roughness:.52,metalness:.42})),F=new v(N,P);F.position.set(0,6.22,0),D.add(F);let I=new f;I.moveTo(-.34,0),I.quadraticCurveTo(-.56,.42,-.3,1.12),I.quadraticCurveTo(-.08,1.48,.16,1.66),I.quadraticCurveTo(.24,1.12,.34,.56),I.quadraticCurveTo(.42,.22,.28,0),I.closePath();let L=T(new p(I,{depth:.32,bevelEnabled:!0,bevelThickness:.04,bevelSize:.03,bevelSegments:2}));L.translate(0,0,-.16);let ue=E(new re({color:6046256,emissive:1977382,emissiveIntensity:.28,roughness:.44,metalness:.58})),R=new ne(L,ue,15);R.frustumCulled=!1;let z=0;for(let e of[-1,1])H.position.set(e*2.95,3.65,.18),H.rotation.set(0,e===-1?Math.PI:0,-.62),H.scale.set(1.95,2.55,1.35),H.updateMatrix(),R.setMatrixAt(z++,H.matrix);for(let e=0;e<11;e++){let t=e/10,n=ie.lerp(-2.55,2.55,t),r=5.42+Math.sin(t*Math.PI)*.26,i=(.5-t)*.65,ee=.52+Math.sin(t*Math.PI)*.18;H.position.set(n,r,.64),H.rotation.set(0,0,i),H.scale.set(.76,ee,.72),H.updateMatrix(),R.setMatrixAt(z++,H.matrix)}for(let e of[-1,1])H.position.set(e*2.38,6.95,.2),H.rotation.set(0,e===-1?Math.PI:0,-.32),H.scale.set(.88,.92,.88),H.updateMatrix(),R.setMatrixAt(z++,H.matrix);R.instanceMatrix.needsUpdate=!0,D.add(R);let B=E(new g({map:c.guardianGate,transparent:!0,opacity:1,toneMapped:!1})),V=new v(T(new n(5.65,5.95)),B);V.position.set(0,3.05,.56),D.add(V);let G=E(new u({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xd8fff2)},uRim:{value:new r(2548916)}},vertexShader:`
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
      ${x}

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
    `})),K=new v(T(new n(7.2,6.5)),G);K.position.set(0,3.18,.98),K.visible=!1,D.add(K);let q=E(S(0xd8fff2,2085024,{speed:9,stretch:2.8,softness:1.4,opacityScale:.38})),J=new v(T(new te(2.8,3.9,18,16,1,!0)),q);J.position.set(m,8.8,h),J.visible=!1,d.add(J);let Y=E(new g({map:c.ring,color:8323035,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),X=new v(T(new n(3.8,3.8)),Y);X.rotation.x=-Math.PI/2,X.position.set(m,.22,h),X.visible=!1,d.add(X);let Z=T(new n(4.2,3.6)),Q=E(new g({map:c.glow,color:5672318,transparent:!0,opacity:0,depthWrite:!1,side:2})),$=new ne(Z,Q,22);$.frustumCulled=!1,$.visible=!1,d.add($);let de=Array.from({length:22},(e,t)=>{let n=t%2==0?-1:1;return{side:n,xBase:m+n*(2.15+l()*1.9),yBase:.72+l()*2.2,zOff:h+(l()-.5)*1.5,scale:1.15+l()*.9,speed:.65+l()*.8,phase:l()*Math.PI*2}}),et=T(new e(.28,0)),tt=E(new re({color:9273972,roughness:.9,metalness:.05})),nt=new ne(et,tt,36);nt.frustumCulled=!1,nt.visible=!1,d.add(nt);let rt=Math.max(2,i.arenaRadius-1.15),it=(e,t)=>{let n=Math.hypot(e,t);if(n<=rt)return[e,t];let r=rt/n;return[e*r,t*r]},at=Array.from({length:36},(e,t)=>{let n=t%2==0?-1:1;return{x0:m+(l()-.5)*3.8,z0:h+(l()-.5)*1.4,vx:n*(.65+l()*1.65),vy:1.9+l()*4,vz:(l()-.5)*2.8,rot:(l()-.5)*6.5,s:.42+l()*.68}}),ot=E(new g({map:c.crack,color:5436104,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),st=new v(T(new n(11.4,10.6)),ot);st.rotation.x=-Math.PI/2,st.position.set(m,.045,h),st.visible=!1,d.add(st);let ct=!0,lt=0,ut=`carica`,dt=0,en=!1,tn=e=>{if(!ct)return;lt+=e;let t=ce(lt,U);if(ut=t.phase,dt=t.progress,G.uniforms.uTime.value=lt,q.uniforms.uTime.value=lt,ut===`carica`){let e=dt;k.visible=!0,k.rotation.z=lt*2.1,k.scale.setScalar(.35+oe(e)*.8),O.opacity=b(e*1.45)*.92,st.visible=!0,st.scale.set(.35+e*.4,.25+e*.35,1),ot.opacity=e*.45,s.skyTint.setHex(796708),s.skyTintMix=Math.max(s.skyTintMix,e*.62)}else if(ut===`viaggio`){let e=dt,t=le(e);k.visible=!0,O.opacity=(1-e*.6)*.88,D.visible=!0,D.position.y=ie.lerp(15.5,0,t),D.scale.set(1,1+(1-t)*.08,1),J.visible=!0,J.scale.set(1+(1-t)*.35,1,1+(1-t)*.35),q.uniforms.uOpacity.value=.82,st.visible=!0,ot.opacity=.62}else if(ut===`impatto`){let e=dt;en||(en=!0,s.onShake(1.06,.72),s.onFlash(`#9affdf`,.68)),k.visible=!1,J.visible=e<.55,q.uniforms.uOpacity.value=(1-e*1.8)*.75;let t=e<.35?Math.sin(e/.35*Math.PI)*.32:0,n=e<.2?1-Math.sin(e/.2*Math.PI)*.065:1;D.visible=!0,D.position.y=t-.14*y(e),D.scale.set(1/Math.sqrt(n),n,1),K.visible=!0,K.scale.set(.85+oe(Math.min(1,e*1.6))*.15,.9+y(e)*.1,1),G.uniforms.uOpacity.value=b(e*1.65)*.72,X.visible=!0,X.scale.setScalar(1+y(e)*5.8),Y.opacity=(1-e)*.95,st.visible=!0,st.scale.setScalar(.75+y(e)*.35),ot.opacity=.96,$.visible=!0,Q.opacity=b(e*2.1)*.74;let r=y(e);for(let e=0;e<22;e++){let t=de[e];H.position.set(t.xBase*(.45+r*.65),t.yBase*(.55+r*.45),t.zOff+r*.38),H.rotation.set(0,0,lt*.25*t.side+t.phase),H.scale.setScalar(t.scale*(.5+r*.7)),H.updateMatrix(),$.setMatrixAt(e,H.matrix)}$.instanceMatrix.needsUpdate=!0,nt.visible=!0;let i=e*1.1;for(let e=0;e<36;e++){let t=at[e],[n,r]=it(t.x0+t.vx*i,t.z0+t.vz*i);H.position.set(n,Math.max(.16,.2+t.vy*i-6.8*i*i),r),H.rotation.set(t.rot*i,t.rot*i*.6,0),H.scale.setScalar(t.s),H.updateMatrix(),nt.setMatrixAt(e,H.matrix)}nt.instanceMatrix.needsUpdate=!0,s.targetDummy&&(s.targetDummy.root.position.z=s.targetDummy.basePos.z-y(e)*1.4,s.targetDummy.root.rotation.x=-y(e)*.22),s.skyTint.setHex(664610),s.skyTintMix=.72}else{J.visible=!1,X.visible=!1,D.visible=!0,D.position.y=-.14,D.scale.set(1,1,1),K.visible=!0,K.scale.set(1,1,1),G.uniforms.uOpacity.value=.34+Math.sin(lt*2.4)*.06,st.visible=!0,ot.opacity=.72+Math.sin(lt*2.2)*.14,$.visible=!0,Q.opacity=.74;for(let e=0;e<22;e++){let t=de[e];H.position.set(t.xBase+Math.sin(lt*t.speed+t.phase)*.22,t.yBase+Math.cos(lt*.8+t.phase)*.18,t.zOff+.34),H.rotation.set(0,0,lt*.12*t.side+t.phase),H.scale.setScalar(t.scale*(1.06+Math.sin(lt*1.2+t.phase)*.08)),H.updateMatrix(),$.setMatrixAt(e,H.matrix)}$.instanceMatrix.needsUpdate=!0,nt.visible=!0;for(let e=0;e<36;e++){let t=at[e],n=1.1,[r,i]=it(t.x0+t.vx*n,t.z0+t.vz*n);H.position.set(r,.16,i),H.rotation.set(t.rot*n,t.rot*.6,0),H.scale.setScalar(t.s),H.updateMatrix(),nt.setMatrixAt(e,H.matrix)}nt.instanceMatrix.needsUpdate=!0}},nn=()=>{lt=0,ut=`carica`,dt=0,en=!1,ct=!1,k.visible=!1,D.visible=!1,D.position.set(m,15,h),D.rotation.y=ae,D.scale.set(1,1,1),K.visible=!1,J.visible=!1,X.visible=!1,$.visible=!1,nt.visible=!1,st.visible=!1};return{id:`muro-guardiano`,label:`Muro Guardiano`,shortLabel:`Scudo`,accent:`#4df0c8`,drawCallBudget:W,get phase(){return ut},get phaseProgress(){return dt},get active(){return ct},get elapsed(){return lt},update:tn,reset:nn,dispose:()=>{nn(),t.remove(d),C.forEach(e=>e.dispose()),w.forEach(e=>e.dispose())}}}}];export{et as MAGIC_DEFINITIONS};