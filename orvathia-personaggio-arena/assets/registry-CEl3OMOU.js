import{A as e,At as t,B as n,F as r,G as i,Gt as a,H as o,It as s,K as ee,Kt as c,L as l,N as u,Ot as d,R as te,Rt as ne,Tt as f,U as p,Ut as m,V as h,X as re,Yt as g,Zt as _,gt as v,ht as y,j as b,jt as x,k as S,mt as C,pt as ie,q as w,vt as ae,wt as T,zt as E}from"./index-B83s7tF0.js";import{a as D,i as oe,n as se,o as ce,r as O,t as k}from"./magicMath-ByGq2pHo.js";var le=`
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
`;function ue(e,t,n){return new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCoreColor:{value:new r(e)},uEdgeColor:{value:new r(t)},uSpeed:{value:n?.speed??4.5},uStretch:{value:n?.stretch??2.2},uSoftness:{value:n?.softness??1.6},uOpacityScale:{value:n?.opacityScale??1}},vertexShader:`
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
      ${le}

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
    `})}function A(e,t,n,i=3.8){return new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uInner:{value:new r(e)},uMid:{value:new r(t)},uOuter:{value:new r(n)},uSpeed:{value:i}},vertexShader:`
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
      ${le}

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
    `})}function j(e,t){return new ne({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uDeep:{value:new r(e)},uFoam:{value:new r(t)}},vertexShader:`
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
      ${le}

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
    `})}function M(e){return new ne({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uMap:{value:e}},vertexShader:`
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
    `})}var N=new T,P={chargeEnd:.88,travelEnd:1.52,impactEnd:2.2},F=10,I=new T,L=new _,R=new _,z={chargeEnd:.72,travelEnd:1.76,impactEnd:2.34},de=12,B=new T,V=new r,H={chargeEnd:.82,travelEnd:1.48,impactEnd:2.12},et=12;function U(e,t,n,r,a,o,s,ee){let c=new u(e),l=c.computeFrenetFrames(a,!1),d=[],te=[],ne=[],f=[],p=new _,m=r+1;for(let e=0;e<=a;e++){let i=e/a;c.getPointAt(i,p);let u=l.normals[e],f=l.binormals[e],h=ie.lerp(t,n,i**.82)*(1+Math.sin(i*Math.PI)*.1);V.copy(o).lerp(s,i);for(let e=0;e<m;e++){let t=e/r*Math.PI*2,n=1+Math.sin(t*3+ee+i*5)*.09,a=Math.sin(t)*h*n,o=Math.cos(t)*h*n;d.push(p.x+o*u.x+a*f.x,p.y+o*u.y+a*f.y,p.z+o*u.z+a*f.z),te.push(e/r,i);let s=.86+.14*Math.sin(t*3+ee*1.7);ne.push(V.r*s,V.g*s,V.b*s)}}for(let e=0;e<a;e++)for(let t=0;t<r;t++){let n=e*m+t,r=n+m;f.push(n,r,n+1,r,r+1,n+1)}let h=new b;return h.setAttribute(`position`,new i(d,3)),h.setAttribute(`uv`,new i(te,2)),h.setAttribute(`color`,new i(ne,3)),h.setIndex(f),h.computeVertexNormals(),h}function tt(e){let t=[],n=[],r=[],a=[];for(let i of e){let e=i.index?i.toNonIndexed():i,o=e.getAttribute(`position`),s=e.getAttribute(`normal`),ee=e.getAttribute(`uv`),c=e.getAttribute(`color`);for(let e=0;e<o.count;e++)t.push(o.getX(e),o.getY(e),o.getZ(e)),n.push(s?s.getX(e):0,s?s.getY(e):1,s?s.getZ(e):0),r.push(ee?ee.getX(e):0,ee?ee.getY(e):0),a.push(c?c.getX(e):1,c?c.getY(e):1,c?c.getZ(e):1);e!==i&&e.dispose(),i.dispose()}let o=new b;return o.setAttribute(`position`,new i(t,3)),o.setAttribute(`normal`,new i(n,3)),o.setAttribute(`uv`,new i(r,2)),o.setAttribute(`color`,new i(a,3)),o}function W(t,n){V.setHex(n);let r=t.getAttribute(`position`).count,i=new Float32Array(r*3);for(let e=0;e<r;e++)i[e*3]=V.r,i[e*3+1]=V.g,i[e*3+2]=V.b;return t.setAttribute(`color`,new e(i,3)),t}var G=new r(3810322),K=new r(5913118),q=new r(8016432),nt=new r(4160052),J=new T,rt={chargeEnd:.78,travelEnd:1.72,impactEnd:2.38},it=9,Y=new T,at={chargeEnd:.85,travelEnd:1.44,impactEnd:2.12},ot=9,X=new T,st={chargeEnd:.72,travelEnd:1.18,impactEnd:1.88},ct=12,Z=new T,lt={chargeEnd:.88,travelEnd:1.48,impactEnd:2.15},ut=10,dt=new T,en=new _,tn={chargeEnd:.82,travelEnd:1.28,impactEnd:1.92},nn=10,Q=new T,rn={chargeEnd:.85,travelEnd:1.48,impactEnd:2.02},an=9,on=[{id:`squarcio-cielo`,index:1,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,summary:`Fendente verticale, spalti spezzati, fenditura cosmica permanente`,accent:`#5ce6ff`,createEffect:function(e,t){let{casterPos:i,targetPos:a,arenaState:o}=t,s=o.sharedTextures,c=se(1001),l=new ee;l.name=`Magic_SquarcioDelCielo`,e.add(l);let u=[],p=[],m=e=>(u.push(e),e),h=e=>(p.push(e),e),g=h(new v({map:s.ring,color:8122111,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),b=new y(m(new d(3.8,3.8)),g);b.position.set(i.x,1.55,i.z-.15),b.rotation.order=`YZX`,b.rotation.y=Math.PI/2,b.visible=!1,l.add(b);let x=m(new f(.11,0)),S=h(new v({color:0xbef8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),C=new re(x,S,34);C.frustumCulled=!1,C.visible=!1,l.add(C);let w=Array.from({length:34},()=>{let e=c()*Math.PI*2,t=(c()-.4)*2.5;return new _(Math.cos(e)*(2+c()*1.8),t,Math.sin(e)*(1.2+c()*1.1))}),T=h(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xf0feff)},uRim:{value:new r(4114687)}},vertexShader:`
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
      ${le}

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
    `})),E=new y(m(new d(5.6,11.4)),T);E.rotation.y=Math.PI/2,E.visible=!1,l.add(E);let A=h(ue(0xf4ffff,4379391,{speed:7.5,stretch:3,softness:1.4,opacityScale:1.05})),j=new y(m(new te(.65,1.85,22.5,16,1,!0)),A);j.position.set(0,9.5,-12.6),j.visible=!1,l.add(j);let M=h(new v({map:s.ring,color:0xc28eff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),N=new y(m(new d(4.2,4.2)),M);N.position.set(0,3.4,-11.4),N.visible=!1,l.add(N);let P=m(new n(.42,0)),F=h(new ae({color:0xcbb89e,roughness:.88,metalness:.05})),I=new re(P,F,46);I.frustumCulled=!1,I.visible=!1,l.add(I);let L=Array.from({length:46},(e,t)=>({x0:(c()-.5)*7.2,y0:1.4+c()*5.8,z0:-12.8+(c()-.5)*2.4,vx:(c()-.5)*9.5+(t%2==0?-2:2),vy:2.5+c()*6.8,vz:1.6+c()*7.5,rotSpeed:(c()-.5)*7.5,scale:.42+c()*.95,rx:c()*Math.PI,ry:c()*Math.PI})),R=h(new ne({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${le}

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
    `})),z=new y(m(new d(8.2,19.6)),R);z.name=`SquarcioRiftPlane`,z.position.set(0,6.2,-15.2),z.visible=!1,l.add(z);let de=h(new v({map:s.skyRift,color:0xae9eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),B=new y(m(new d(9,20.6)),de);B.name=`SquarcioRiftBack`,B.position.set(0,6.2,-15.5),B.visible=!1,l.add(B);let V=h(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xeefeff)},uOuter:{value:new r(4114687)}},vertexShader:`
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
      ${le}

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
    `})),H=new y(m(new d(1.65,16.8)),V);H.rotation.x=-Math.PI/2,H.position.set(0,.035,(i.z+a.z)/2-2.2),H.visible=!1,l.add(H);let et=m(new d(1.1,4.4)),U=h(new v({map:s.bolt,color:0xaef6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),tt=new re(et,U,10);tt.name=`SquarcioRiftArcs`,tt.frustumCulled=!1,tt.visible=!1,l.add(tt);let W=!0,G=0,K=`carica`,q=0,nt=!1,J=e=>{if(!W)return;G+=e;let t=ce(G,tn);if(K=t.phase,q=t.progress,R.uniforms.uTime.value=G,T.uniforms.uTime.value=G,A.uniforms.uTime.value=G,V.uniforms.uTime.value=G,K===`carica`){let e=q;b.visible=!0,b.rotation.z=G*3.1,b.scale.setScalar(.3+oe(e)*.92),g.opacity=Math.sin(k(e)*Math.PI*.85)*.98,C.visible=!0,S.opacity=Math.min(1,e*1.45);let t=1-O(e);for(let e=0;e<34;e++)en.copy(w[e]).multiplyScalar(.12+t*1.05),dt.position.set(i.x+en.x,1.55+en.y,i.z-.15+en.z),dt.rotation.set(G*5+e,G*3.5,0),dt.scale.set(.55+(1-t)*.65,1.25+(1-t)*.85,.55),dt.updateMatrix(),C.setMatrixAt(e,dt.matrix);C.instanceMatrix.needsUpdate=!0,H.visible=e>.45,V.uniforms.uOpacity.value=k((e-.45)/.55)*.72,H.scale.set(.52,.35,1)}else if(K===`viaggio`){let e=q;g.opacity=Math.max(0,(1-e*2.8)*.9),b.visible=g.opacity>.01,C.visible=!1,E.visible=!0;let t=ie.lerp(i.z-.2,-13.6,O(e));if(E.position.set(0,3.8,t),E.scale.set(1.15+e*1.25,.95+e*.9,1),T.uniforms.uOpacity.value=e<.86?1:(1-e)*7,H.visible=!0,H.scale.set(.85+e*.55,k(.28+e*.88),1),V.uniforms.uOpacity.value=.95,o.targetDummy&&t<a.z+.6){let e=k((a.z+.6-t)/3.8);o.targetDummy.root.position.x=a.x+e*1.3,o.targetDummy.root.rotation.z=-e*.48}}else if(K===`impatto`){let e=q;if(nt||(nt=!0,o.shatteredStand=!0,o.onShake(.95,.68),o.onFlash(`#d8f8ff`,.62)),E.visible=!1,b.visible=!1,j.visible=!0,j.scale.set(1.65-e*.95,1,1.65-e*.95),A.uniforms.uOpacity.value=(1-e)*1.05,N.visible=!0,N.scale.setScalar(.8+D(e)*5.8),N.rotation.z=G*1.5,M.opacity=(1-e)*.95,z.visible=!0,z.scale.set(oe(Math.min(1,e*1.4)),D(Math.min(1,e*1.25)),1),R.uniforms.uOpacity.value=k(e*1.7),B.visible=!0,B.scale.copy(z.scale),de.opacity=k(e*1.5)*.48,o.backStand){let t=D(e);o.backStand.position.y=o.backStandBasePos.y-t*2.15,o.backStand.rotation.x=-t*.26,o.backStand.rotation.z=t*.065,o.backStand.scale.set(1+t*.2,1-t*.16,1)}I.visible=!0;let t=e*1.18;for(let e=0;e<46;e++){let n=L[e],r=n.x0+n.vx*t,i=Math.max(.18,n.y0+n.vy*t-6.4*t*t),a=n.z0+n.vz*t;dt.position.set(r,i,a),dt.rotation.set(n.rx+n.rotSpeed*t,n.ry+n.rotSpeed*t*.7,0),dt.scale.setScalar(n.scale),dt.updateMatrix(),I.setMatrixAt(e,dt.matrix)}I.instanceMatrix.needsUpdate=!0,o.skyTint.setHex(1971776),o.skyTintMix=Math.max(o.skyTintMix,e*.56)}else{j.visible=!1,N.visible=!1,z.visible=!0;let e=1+Math.sin(G*2)*.032;z.scale.set(e,1,1),R.uniforms.uOpacity.value=1,B.visible=!0,B.scale.set(e*1.05,1.02,1),de.opacity=.42+Math.sin(G*3.2)*.1,H.visible=!0,V.uniforms.uOpacity.value=.84+Math.sin(G*3)*.14,H.scale.set(1.05,1.28,1),tt.visible=!0,U.opacity=.8;for(let e=0;e<10;e++){let t=Math.sin(G*16+e*3.7)>.35?1:.001,n=e%2==0?1:-1,r=1.4+e%5*2.4;dt.position.set(n*(1.85+Math.sin(G+e)*.35),r,-14.8),dt.rotation.set(0,0,n*.45+Math.sin(G*8+e)*.18),dt.scale.set(t*.9,t*.85,1),dt.updateMatrix(),tt.setMatrixAt(e,dt.matrix)}tt.instanceMatrix.needsUpdate=!0,I.visible=!0;let t=o.gravityScale;for(let e=0;e<46;e++){let n=L[e],r=e<14?2.2+e%5*1.4+Math.sin(G*1.6+e)*.45:t<.6?.9+Math.sin(G*1.4+e)*.35:0,i=e<14?.55:2.1,a=Math.max(.22,n.y0+n.vy*i-6.4*i*i);dt.position.set(n.x0+n.vx*i*.72,e<14?r:a+r,n.z0+n.vz*i*.7),dt.rotation.set(n.rx+G*(e<14?.4:0)+n.rotSpeed*1.1,n.ry+n.rotSpeed*.8,0),dt.scale.setScalar(n.scale),dt.updateMatrix(),I.setMatrixAt(e,dt.matrix)}I.instanceMatrix.needsUpdate=!0}},rt=()=>{G=0,K=`carica`,q=0,nt=!1,W=!1,b.visible=!1,C.visible=!1,E.visible=!1,j.visible=!1,N.visible=!1,I.visible=!1,z.visible=!1,B.visible=!1,H.visible=!1,tt.visible=!1};return{id:`squarcio-cielo`,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,accent:`#5ce6ff`,drawCallBudget:nn,get phase(){return K},get phaseProgress(){return q},get active(){return W},get elapsed(){return G},update:J,reset:rt,dispose:()=>{rt(),e.remove(l),u.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`caduta-luna`,index:2,label:`Caduta Luna`,shortLabel:`Luna`,summary:`Luna precipita, cratere luminoso e gravità ridotta`,accent:`#a9bfff`,createEffect:function(e,t){let{targetPos:r,arenaState:i}=t,o=i.sharedTextures,s=se(2002),u=new ee;u.name=`Magic_CadutaLuna`,e.add(u);let ne=[],p=[],h=e=>(ne.push(e),e),g=e=>(p.push(e),e),_=g(new v({map:o.ring,color:0xbacaff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),b=new y(h(new d(8.8,8.8)),_);b.rotation.x=-Math.PI/2,b.position.set(r.x,8.6,r.z),b.visible=!1,u.add(b);let x=g(new ae({map:o.moon,color:0xd0d8f8,emissive:3886486,emissiveIntensity:.52,roughness:.82,metalness:.06})),S=new y(h(new m(2.55,28,20)),x);S.visible=!1,u.add(S);let C=g(new c({map:o.glow,color:9349375,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),w=new a(C);w.visible=!1,u.add(w);let T=g(A(0xfff4c8,0xff8a2b,0xc82218,4.8)),E=new y(h(new l(3.25,10.6,18,6,!0)),T);E.visible=!1,u.add(E);let le=g(new v({map:o.ring,color:0xc2d8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),j=new y(h(new d(9.4,9.4)),le);j.rotation.set(-Math.PI*.42,.16,0),j.position.set(r.x,1.35,r.z),j.visible=!1,u.add(j);let M=g(new v({map:o.crack,color:8697087,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),I=new y(h(new d(11.4,11.4)),M);I.rotation.x=-Math.PI/2,I.position.set(r.x,.04,r.z),I.visible=!1,u.add(I);let L=g(new v({map:o.ring,color:0xe6eeff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),R=new y(h(new d(3,3)),L);R.rotation.x=-Math.PI/2,R.position.set(r.x,.25,r.z),R.visible=!1,u.add(R);let z=g(ue(0xe8f2ff,6065407,{speed:3.6,stretch:2.2,softness:1.5,opacityScale:.85})),de=new y(h(new te(3.8,2.4,16.5,18,1,!0)),z);de.position.set(r.x,7.6,r.z),de.visible=!1,u.add(de);let B=h(new n(.35,0)),V=g(new ae({color:0x9ea2b8,emissive:2503782,emissiveIntensity:.28,roughness:.88,metalness:.08})),H=new re(B,V,52);H.frustumCulled=!1,H.visible=!1,u.add(H);let et=Array.from({length:52},(e,t)=>{let n=t<22;return{isRim:n,a:t/(n?22:30)*Math.PI*2+s()*.4,r:n?2.55+s()*1.15:1.2+s()*4.8,baseY:n?.16:.85+s()*3.8,scale:n?.9+s()*1.1:.34+s()*.58,phase:s()*Math.PI*2,speed:.45+s()*.85}}),U=h(new f(.09,0)),tt=g(new v({color:0xd4e6ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),W=new re(U,tt,42);W.frustumCulled=!1,W.visible=!1,u.add(W);let G=!0,K=0,q=`carica`,nt=0,J=!1,rt=e=>{if(!G)return;K+=e;let t=ce(K,P);if(q=t.phase,nt=t.progress,T.uniforms.uTime.value=K,z.uniforms.uTime.value=K,q===`carica`){let e=nt;b.visible=!0,b.rotation.z=K*1.6,b.scale.setScalar(.3+oe(e)*.95),_.opacity=k(e*1.45)*.94,S.visible=!0,S.position.set(r.x+1.7,13.4,r.z-2),S.scale.setScalar(.3+D(e)*.72),S.rotation.y=K*.45,w.visible=!0,w.position.copy(S.position),w.scale.setScalar(4.2+e*4.8),C.opacity=e*.85,i.skyTint.setHex(1580100),i.skyTintMix=Math.max(i.skyTintMix,e*.56)}else if(q===`viaggio`){let t=nt,n=O(t);S.visible=!0,S.position.set(ie.lerp(r.x+1.7,r.x,n),ie.lerp(13.4,.95,n),ie.lerp(r.z-2,r.z,n)),S.scale.setScalar(1),S.rotation.x+=e*1.6,w.visible=!0,w.position.copy(S.position),w.scale.setScalar(9),C.opacity=.92,E.visible=!0,E.position.set(S.position.x+.45,S.position.y+3.8,S.position.z-.55),E.rotation.z=-.22,E.rotation.x=.16,T.uniforms.uOpacity.value=(1-t*.15)*.96,_.opacity=(1-t)*.75}else if(q===`impatto`){let e=nt;J||(J=!0,i.gravityScale=.35,i.onShake(1.05,.82),i.onFlash(`#e6eeff`,.7)),b.visible=!1,E.visible=!1,S.visible=!0,S.position.set(r.x,.65-D(e)*.58,r.z),w.position.copy(S.position),w.scale.setScalar(8.4),C.opacity=.7,de.visible=!0,de.scale.set(.65+D(e)*.95,1,.65+D(e)*.95),z.uniforms.uOpacity.value=(1-e*.78)*.92,j.visible=!0,j.rotation.z=K*.75,j.scale.setScalar(.5+oe(e)*.65),le.opacity=k(e*1.4)*.72,I.visible=!0,I.scale.setScalar(.55+D(e)*.9),M.opacity=.98,R.visible=!0,R.scale.setScalar(1+D(e)*6.5),L.opacity=(1-e)*.98,H.visible=!0;let t=D(e);for(let e=0;e<52;e++){let n=et[e],i=n.isRim?n.baseY+t*.45:n.baseY*t*1.6;N.position.set(r.x+Math.cos(n.a)*(n.r*(.45+.55*t)),i,r.z+Math.sin(n.a)*(n.r*(.45+.55*t))),N.rotation.set(K*n.speed+e,K*.6,0),N.scale.setScalar(n.scale),N.updateMatrix(),H.setMatrixAt(e,N.matrix)}H.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.set(r.x+1.85,D(e)*2.2,r.z+1.25),i.targetDummy.root.rotation.x=e*.65)}else{R.visible=!1,I.visible=!0,M.opacity=.78+Math.sin(K*2.2)*.14,de.visible=!0,de.scale.setScalar(1.05+Math.sin(K*1.4)*.05),z.uniforms.uOpacity.value=.32,j.visible=!0,j.rotation.z=K*.32,j.scale.setScalar(1.12),le.opacity=.68,S.visible=!0,S.position.set(r.x,.06,r.z),S.rotation.y+=e*.12,w.visible=!0,w.position.set(r.x,.9,r.z),w.scale.setScalar(8.2+Math.sin(K*1.8)*.65),C.opacity=.6,H.visible=!0;for(let e=0;e<52;e++){let t=et[e],n=t.isRim?0:Math.sin(K*t.speed+t.phase)*.62,i=t.isRim?0:K*.12;N.position.set(r.x+Math.cos(t.a+i)*t.r,t.baseY+n,r.z+Math.sin(t.a+i)*t.r),N.rotation.set(K*.4*t.speed+e,K*.3,0),N.scale.setScalar(t.scale),N.updateMatrix(),H.setMatrixAt(e,N.matrix)}H.instanceMatrix.needsUpdate=!0,W.visible=!0,tt.opacity=.88;for(let e=0;e<42;e++){let t=(K*.34+e*.17)%1,n=e*2.39996+K*.28,i=1.4+e%6*.85;N.position.set(r.x+Math.cos(n)*i,t*7.8,r.z+Math.sin(n)*i),N.scale.setScalar(Math.sin(t*Math.PI)*1.4),N.rotation.set(K,K*.7,0),N.updateMatrix(),W.setMatrixAt(e,N.matrix)}W.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=2.15+Math.sin(K*1.2)*.42)}},it=()=>{K=0,q=`carica`,nt=0,J=!1,G=!1,b.visible=!1,S.visible=!1,w.visible=!1,E.visible=!1,j.visible=!1,I.visible=!1,R.visible=!1,de.visible=!1,H.visible=!1,W.visible=!1};return{id:`caduta-luna`,label:`Caduta Luna`,shortLabel:`Luna`,accent:`#a9bfff`,drawCallBudget:F,get phase(){return q},get phaseProgress(){return nt},get active(){return G},get elapsed(){return K},update:rt,reset:it,dispose:()=>{it(),e.remove(u),ne.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`mare-celeste`,index:3,label:`Mare Celeste`,shortLabel:`Mare`,summary:`Oceano sopra l’arena crolla e allaga la pedana`,accent:`#4ad4ff`,createEffect:function(e,t){let{arenaRadius:n,arenaState:r}=t,i=r.sharedTextures,a=se(3003),o=new ee;o.name=`Magic_MareCeleste`,e.add(o);let c=[],u=[],ne=e=>(c.push(e),e),p=e=>(u.push(e),e),m=p(M(i.water)),h=new y(ne(new d((n+1.2)*2,(n+1.2)*2,22,22)),m);h.rotation.x=Math.PI/2,h.position.y=8.4,h.visible=!1,o.add(h);let g=p(new v({map:i.ring,color:0xc2f6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),_=new y(ne(new d(13.2,13.2)),g);_.rotation.x=-Math.PI/2,_.position.y=8.25,_.visible=!1,o.add(_);let b=p(j(749496,0xe8fdff)),x=new y(ne(new te(n*.94,n*.98,9.6,36,1,!0)),b);x.position.y=4.6,x.visible=!1,o.add(x);let S=ne(new l(.88,5.2,12,1,!0));S.translate(0,2.6,0);let C=p(j(2668784,0xf2ffff)),w=new re(S,C,12);w.frustumCulled=!1,w.visible=!1,o.add(w);let ae=p(new v({map:i.ring,color:0xe6fcff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),T=new y(ne(new d(4.4,4.4)),ae);T.rotation.x=-Math.PI/2,T.position.y=.42,T.visible=!1,o.add(T);let E=ne(new f(.12,0)),le=p(new v({color:9170687,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),ue=new re(E,le,68);ue.frustumCulled=!1,ue.visible=!1,o.add(ue);let A=Array.from({length:68},()=>({a:a()*Math.PI*2,r:a()*(n-.25),hOff:a()*6.5,speed:.7+a()*1.1,scale:.55+a()*1.25})),N=p(M(i.water)),P=ne(new d((n-.08)*2,(n-.08)*2,28,28)),F=new y(P,N);F.rotation.x=-Math.PI/2,F.position.y=.4,F.visible=!1,o.add(F);let I=p(new v({color:0xf2fdff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),L=new y(ne(new s(n-.62,n-.12,42)),I);L.rotation.x=-Math.PI/2,L.position.y=.45,L.visible=!1,o.add(L);let R=p(new v({map:i.glow,color:3725567,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),z=new y(ne(new d(14,14)),R);z.rotation.x=-Math.PI/2,z.position.y=.48,z.visible=!1,o.add(z);let de=!0,B=0,V=`carica`,H=0,et=!1,U=e=>{if(!de)return;B+=e;let t=ce(B,at);if(V=t.phase,H=t.progress,m.uniforms.uTime.value=B,N.uniforms.uTime.value=B,b.uniforms.uTime.value=B,C.uniforms.uTime.value=B,i.water.offset.x=B*.14%1,i.water.offset.y=B*.09%1,V===`carica`){let e=H;h.visible=!0,h.scale.setScalar(.25+oe(e)*.78),h.position.y=8.4+Math.sin(B*3)*.14,m.uniforms.uOpacity.value=k(e*1.4)*.9,_.visible=!0,_.rotation.z=-B*1.3,_.scale.setScalar(.35+D(e)*.75),g.opacity=k(e*1.35)*.85,r.skyTint.setHex(1458798),r.skyTintMix=Math.max(r.skyTintMix,e*.45)}else if(V===`viaggio`){let e=H,t=O(e);h.visible=!0,h.position.y=ie.lerp(8.4,.8,t),m.uniforms.uOpacity.value=.95,g.opacity=(1-e)*.82,x.visible=!0,x.scale.set(1,.3+e*.9,1),x.position.y=ie.lerp(7.2,3.4,t),b.uniforms.uOpacity.value=.88,ue.visible=!0,le.opacity=.85;let n=h.position.y;for(let e=0;e<68;e++){let t=A[e],r=(B*(1.2+t.speed*.5)+t.hOff*.17)%1,i=ie.lerp(Math.max(1.2,n-.35),.35,r);Y.position.set(Math.cos(t.a)*t.r,i,Math.sin(t.a)*t.r),Y.scale.set(t.scale*.28,t.scale*3.1,t.scale*.28),Y.rotation.set(0,0,0),Y.updateMatrix(),ue.setMatrixAt(e,Y.matrix)}ue.instanceMatrix.needsUpdate=!0}else if(V===`impatto`){let e=H;et||(et=!0,r.onShake(.85,.65),r.onFlash(`#aef8ff`,.6)),h.visible=!1,_.visible=!1;let t=(1-e)*.85;b.uniforms.uOpacity.value=t,x.visible=t>.01,w.visible=!0;let i=Math.sin(e*Math.PI)*1.55;C.uniforms.uOpacity.value=(1-e*.45)*.95;for(let e=0;e<12;e++){let t=e/12*Math.PI*2,r=n-.85;Y.position.set(Math.cos(t)*r,.25,Math.sin(t)*r),Y.rotation.set(0,-t,-.22),Y.scale.set(.95,Math.max(.05,i),.95),Y.updateMatrix(),w.setMatrixAt(e,Y.matrix)}w.instanceMatrix.needsUpdate=!0,T.visible=!0,T.scale.setScalar(1+D(e)*3.4),ae.opacity=(1-e)*.98,F.visible=!0,F.position.y=.1+D(e)*.34,N.uniforms.uOpacity.value=k(e*1.6)*.86,L.visible=!0,I.opacity=k(e*1.5)*.82,z.visible=!0,R.opacity=k(e*1.5)*.28,ue.visible=!0,le.opacity=(1-e*.4)*.92;for(let t=0;t<68;t++){let n=A[t],r=Math.sin(e*Math.PI)*(2.2+n.speed*2.1);Y.position.set(Math.cos(n.a)*(n.r*(.82+e*.22)),.42+r,Math.sin(n.a)*(n.r*(.82+e*.22))),Y.scale.setScalar(n.scale),Y.updateMatrix(),ue.setMatrixAt(t,Y.matrix)}ue.instanceMatrix.needsUpdate=!0}else{T.visible=!1,x.visible=!1,w.visible=!1,F.visible=!0,F.position.y=.42+Math.sin(B*2)*.05,N.uniforms.uOpacity.value=.84,L.visible=!0,L.position.y=F.position.y+.06,I.opacity=.56+Math.sin(B*2.8)*.18,z.visible=!0,R.opacity=.2+Math.sin(B*1.9)*.06,ue.visible=!0,le.opacity=.54;for(let e=0;e<68;e++){let t=A[e],n=Math.abs(Math.sin(B*t.speed*1.8+t.hOff))*.36;Y.position.set(Math.cos(t.a+B*.06)*t.r,F.position.y+n,Math.sin(t.a+B*.06)*t.r),Y.scale.setScalar(t.scale*.36),Y.updateMatrix(),ue.setMatrixAt(e,Y.matrix)}ue.instanceMatrix.needsUpdate=!0,r.targetDummy&&(r.targetDummy.root.position.y=.34+Math.sin(B*2.3)*.12,r.targetDummy.root.rotation.z=Math.sin(B*1.6)*.14)}},tt=()=>{B=0,V=`carica`,H=0,et=!1,de=!1,h.visible=!1,_.visible=!1,x.visible=!1,w.visible=!1,T.visible=!1,ue.visible=!1,F.visible=!1,L.visible=!1,z.visible=!1};return{id:`mare-celeste`,label:`Mare Celeste`,shortLabel:`Mare`,accent:`#4ad4ff`,drawCallBudget:ot,get phase(){return V},get phaseProgress(){return H},get active(){return de},get elapsed(){return B},update:U,reset:tt,dispose:()=>{tt(),e.remove(o),c.forEach(e=>e.dispose()),u.forEach(e=>e.dispose())}}}},{id:`foresta-primordiale`,index:4,label:`Foresta Primordiale`,shortLabel:`Foresta`,summary:`Radici e alberi spaccano l’arena e imprigionano il bersaglio`,accent:`#6ee062`,createEffect:function(r,i){let{targetPos:a,arenaState:o}=i,s=o.sharedTextures,c=se(4004),l=new ee;l.name=`Magic_ForestaPrimordiale`,r.add(l);let u=[],ne=[],f=[],p=e=>(u.push(e),e),m=e=>(ne.push(e),e),C=e=>(f.push(e),e.frustumCulled=!1,e.instanceMatrix.setUsage(h),e.visible=!1,l.add(e),e),T=new _(a.x,0,a.z-2.75),E=m(new v({map:s.ring,color:9305970,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),O=new y(p(new d(8.4,8.4)),E);O.rotation.x=-Math.PI/2,O.position.set(a.x,.05,a.z),O.visible=!1,l.add(O);let le=m(new v({map:s.crack,color:7667550,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),A=new y(p(new d(13.2,13.2)),le);A.rotation.x=-Math.PI/2,A.position.set(a.x,.04,a.z-.7),A.visible=!1,l.add(A);let j=m(new ae({vertexColors:!0,roughness:.94,metalness:0,flatShading:!0})),M=[],N=[],P=[];M.push(U([new _(0,-.9,0),new _(.2,2.1,.18),new _(-.14,4.6,.62),new _(.24,7,1.18),new _(.04,8.9,1.78),new _(-.12,10.3,2.25)],1.72,.42,9,12,G,q,1.3));for(let[e,t,n,r]of[[.95,2.6,.55,.62],[-.85,4.4,.75,.5],[.7,6.3,1.15,.42],[-.55,1.2,-.7,.72]]){let i=new w(r,0);i.scale(1,1.35,1),i.translate(e,t,n),M.push(W(i,4993048))}[[-.36,1,5.4],[.38,1,5.2],[-1,.42,4.3],[1,.38,4.5],[-.92,-.55,3.9],[.95,-.5,4.1],[-.25,-1,3.6],[.3,-1,3.8]].forEach(([e,t,n],r)=>{let i=1/Math.hypot(e,t),a=e*i,o=t*i,s=(c()-.5)*.7;M.push(U([new _(a*.55,1.75,o*.55),new _(a*n*.34-o*s*.4,.62,o*n*.34+a*s*.4),new _(a*n*.68-o*s,.16,o*n*.68+a*s),new _(a*n,.52,o*n)],.62,.09,7,9,K,nt,2.1+r))}),[[6,-1,.55,5.2,2],[6.5,1,.5,5.4,2.2],[7.1,-.85,-.35,4.6,2.4],[7.6,.9,-.3,4.8,2.5],[8.2,-.45,.95,4.4,2.3],[8.6,.5,.9,4.2,2.4],[9.2,-.15,-.7,3.6,2.1],[9.6,.2,.45,3.2,1.9]].forEach(([e,t,n,r,i],a)=>{let o=1/Math.hypot(t,n),s=t*o,ee=n*o,l=.1*Math.sin(e),u=.35+e*.16,d=new _(l+s*r*.52,e+i*.42,u+ee*r*.52),te=new _(l+s*r,e+i,u+ee*r);N.push(te),M.push(U([new _(l,e,u),d,te],.44-a*.02,.07,7,8,K,q,4.2+a));let ne=new _(d.x+s*1.5+(c()-.5),d.y+1.7,d.z+ee*1.5);if(N.push(ne),M.push(U([d.clone(),ne],.16,.04,5,5,q,nt,7.7+a)),n>.4){let e=2.2+c()*1.4,t=new _(d.x+(c()-.5)*.5,d.y-e,d.z+.3);P.push(t),M.push(U([d.clone(),new _(d.x+.18,d.y-e*.55,d.z+.12),t],.055,.025,5,6,nt,nt,9.1+a))}});let F=new y(p(tt(M)),j);F.position.copy(T),F.visible=!1,l.add(F);let I=m(new ae({vertexColors:!0,emissive:3124794,emissiveIntensity:.55,roughness:.85,metalness:.04,flatShading:!0})),L=[];for(let e=0;e<4;e++){let t=e/4*Math.PI*2,n=[];for(let e=0;e<=14;e++){let r=e/14,i=t+r*Math.PI*4.3,a=ie.lerp(1.02,.7,r);n.push(new _(Math.cos(i)*a,-.15+r*3,Math.sin(i)*a))}L.push(U(n,.2,.075,6,28,G,nt,12+e))}for(let[e,t,n,r]of[[.78,.92,.125,.1],[1.82,.82,.11,-.08]]){let i=new g(t,n,6,22);i.rotateX(Math.PI/2+r),i.translate(0,e,0),L.push(W(i,4993048))}for(let e=0;e<5;e++){let t=e/5*Math.PI*2+.35,n=Math.cos(t),r=Math.sin(t);L.push(U([new _(n*1.3,-.2,r*1.3),new _(n*1.02,1.5,r*1.02),new _(n*.55,2.75,r*.55),new _(n*.12,3.3,r*.12)],.17,.045,6,10,K,nt,17+e))}let R=new y(p(tt(L)),I);R.position.set(a.x,0,a.z),R.visible=!1,l.add(R);let z=p(tt([U([new _(0,-.4,0),new _(.12,1.7,.05),new _(-.06,3.3,.12)],.34,.13,7,7,G,q,21),U([new _(0,2.3,.08),new _(-.95,3.35,.3)],.13,.04,5,4,K,nt,22),U([new _(0,2.7,.1),new _(.9,3.8,-.15)],.12,.04,5,4,K,nt,23)])),de=[2.75,2.25,1.72,1.25,.78,.3,-.25,-.85,-1.45,-2.05,-2.6,3.1].map((e,t)=>{let n=4.3+c()*2.9,r=Math.sin(e)*n,i=-Math.cos(e)*n*.82-.6;i>2.6&&Math.abs(r)<3.4&&(r=Math.sign(r||1)*(3.4+c())),i=Math.max(i,-6.4);let a=r<-3.2;return{x:r,z:i,scale:(.92+c()*.5)*(a?.78:1),rot:c()*Math.PI*2,delay:.12+t%6*.09+c()*.05}}),J=C(new re(z,j,de.length)),rt=p(new w(1,1));{let e=rt.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getX(t),r=e.getY(t),i=e.getZ(t),a=Math.sin(n*12.9898+r*78.233+i*37.719)*43758.5453,o=.88+(a-Math.floor(a))*.3;e.setXYZ(t,n*o,r*o*.72,i*o)}rt.computeVertexNormals()}let it=m(new ae({color:0xffffff,roughness:.92,metalness:0,flatShading:!0,emissive:864016,emissiveIntensity:.5})),Y=[],at=[1989670,2783792,1526304,3507514,2190138,4889662];N.forEach((e,t)=>{Y.push({pos:e.clone().add(T).add(new _(0,.55,0)),scale:1.55+c()*.95,rot:c()*Math.PI*2,delay:.25+t%5*.07,sway:1})});for(let e=0;e<20;e++){let e=c()*Math.PI*2,t=Math.sqrt(c());Y.push({pos:new _(a.x+Math.cos(e)*t*5.9,9.3+(c()-.35)*1.8-t*1.15,a.z-.7+Math.sin(e)*t*3.4),scale:1.6+c()*1.05,rot:c()*Math.PI*2,delay:.3+t*.35,sway:1})}for(let e=0;e<7;e++)Y.push({pos:new _(a.x+(c()-.5)*7.6,7.6+c()*1,a.z+.6+c()*2.2),scale:1.15+c()*.8,rot:c()*Math.PI*2,delay:.45+e*.05,sway:1});P.forEach((e,t)=>{Y.push({pos:e.clone().add(T),scale:.42+c()*.22,rot:c()*Math.PI*2,delay:.55+t*.04,sway:1.6})}),de.forEach(e=>{for(let t=0;t<2;t++)Y.push({pos:new _(a.x+e.x+(t===0?0:(c()-.5)*1.5),(t===0?3.85:3.25)*e.scale,a.z+e.z+(t===0?.1:(c()-.5)*1.2)),scale:(t===0?1.35:.95)*e.scale,rot:c()*Math.PI*2,delay:e.delay+.18+t*.08,sway:0})});let ot=C(new re(rt,it,Y.length));Y.forEach((e,t)=>{V.setHex(at[t%at.length]),V.offsetHSL((c()-.5)*.03,0,(c()-.5)*.05),ot.setColorAt(t,V)}),ot.instanceColor&&(ot.instanceColor.needsUpdate=!0);let X=p(new S(1.15,.24,.92)),st=m(new ae({color:0xffffff,roughness:.95,flatShading:!0})),ct=[],Z=(e,t,n,r,i)=>{for(let a=0;a<n;a++){let o=a/n*Math.PI*2+c()*.4,s=r+c()*(i-r);ct.push({x:e+Math.cos(o)*s,z:t+Math.sin(o)*s,angle:o,tilt:.45+c()*.65,scale:.8+c()*1.15,delay:c()*.25})}};Z(T.x,T.z,13,1.7,3.1),Z(a.x,a.z,9,1.25,2.15),Z(a.x,a.z+1.4,6,2.6,4.2);let lt=C(new re(X,st,ct.length));ct.forEach((e,t)=>{V.setHex([0x9a8d76,8747622,0xb0a189,7825743][t%4]),lt.setColorAt(t,V)}),lt.instanceColor&&(lt.instanceColor.needsUpdate=!0);let ut=p(new n(.21,0)),dt=m(new ae({color:0xffffff,roughness:.96,flatShading:!0})),en=C(new re(ut,dt,44)),tn=Array.from({length:44},(e,t)=>{let n=t<44*.55,r=c()*Math.PI*2,i=n?1.2+c()*1.6:.7+c()*.9,o=1+c()*1.9;return V.setHex([7031850,9075294,5521439,0x9c8b6d][t%4]),en.setColorAt(t,V),{ox:(n?T.x:a.x)+Math.cos(r)*i,oz:(n?T.z:a.z)+Math.sin(r)*i,vx:Math.cos(r)*o,vz:Math.sin(r)*o,vy:2.6+c()*2.8,scale:.55+c()*1.25,spin:3+c()*6,delay:c()*.16}});en.instanceColor&&(en.instanceColor.needsUpdate=!0);let nn=m(ue(0xeaffc4,5234780,{speed:1.15,stretch:1.2,softness:1.25,opacityScale:.42})),Q=[];for(let[e,t,n,r,i,o]of[[a.x-.6,a.z+.4,-.16,.05,.85,2.5],[a.x+2.9,a.z+1.8,-.24,-.08,.55,1.7],[a.x-3.4,a.z+2.4,-.12,.14,.5,1.55],[a.x+.9,a.z-2.2,-.2,-.16,.65,1.9]]){let a=new te(i,o,12.5,12,1,!0);a.rotateZ(n),a.rotateX(r),a.translate(e,5.6,t),Q.push(W(a,0xffffff))}let rn=new y(p(tt(Q)),nn);rn.visible=!1,l.add(rn);let an=p(new d(.34,.34)),on=m(new v({map:s.leaf,transparent:!0,opacity:0,side:2,depthWrite:!1})),sn=C(new re(an,on,66)),cn=Array.from({length:66},()=>({x:(c()-.5)*11,z:(c()-.5)*7.5,phase:c(),speed:.1+c()*.09,scale:.75+c()*.7})),ln=new Float32Array(252),un=p(new b),dn=new e(ln,3);dn.setUsage(h),un.setAttribute(`position`,dn);let er=m(new x({map:s.glow,color:0xb6ff8f,size:.34,transparent:!0,opacity:0,depthWrite:!1,blending:2,sizeAttenuation:!0,toneMapped:!1})),tr=new t(un,er);tr.frustumCulled=!1,tr.visible=!1,l.add(tr);let nr=Array.from({length:84},()=>({angle:c()*Math.PI*2,radius:.6+c()*5.6,phase:c(),speed:.07+c()*.1,drift:.25+c()*.6})),rr=m(new v({map:s.ring,color:0xc9ffa8,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),ir=new y(p(new d(3.2,3.2)),rr);ir.rotation.x=-Math.PI/2,ir.position.set(a.x,.16,a.z-.8),ir.visible=!1,l.add(ir);let ar=!0,$=0,or=`carica`,sr=0,cr=!1,lr=!1,ur=e=>{if(!ar)return;$+=e;let t=ce($,H);or=t.phase,sr=t.progress,nn.uniforms.uTime.value=$;let n=k(($-H.chargeEnd)/.62),r=D(n),i=k(($-.98)/.55),s=n>=1?Math.sin(($-1.44)*5.2)*Math.exp(-($-1.44)*2.6):0;if(or===`carica`){let e=sr;O.visible=!0,O.rotation.z=$*1.5,O.scale.setScalar(.25+oe(e)*1),E.opacity=k(e*1.5)*.95,A.visible=!0,A.scale.setScalar(.3+D(e)*.48),le.opacity=.25+e*.65,o.onShake(.05+e*.1,.2)}else A.visible=!0,A.scale.setScalar(.78+r*.3),le.opacity=or===`conseguenze`?.55+Math.sin($*2.1)*.13:.92,O.visible=or!==`conseguenze`,O.visible&&(O.rotation.z=$*1.5,O.scale.setScalar(1.25+r*.55),E.opacity=or===`viaggio`?.75:(1-sr)*.7);if(n>0){cr||(cr=!0,o.onShake(.55,.5)),F.visible=!0;let e=oe(n);F.scale.set(.62+r*.38,Math.max(.02,e),.62+r*.38),F.position.y=-1.5*(1-r),F.rotation.z=s*.035+Math.sin($*.7)*.006*r,F.rotation.x=s*.02}if(i>0){R.visible=!0;let e=ie.lerp(1.3,1,D(i)),t=or===`conseguenze`?1+Math.sin($*2.6)*.022:1;R.scale.set(e*t,Math.max(.03,oe(i)),e*t),R.rotation.y=(1-D(i))*1.15+$*.045*i,I.emissiveIntensity=.5+i*.35+Math.sin($*3.4)*.16}if($>.95){J.visible=!0;for(let e=0;e<de.length;e++){let t=de[e],n=oe(k(($-.95-t.delay)/.55));B.position.set(a.x+t.x,0,a.z+t.z),B.rotation.set(0,t.rot,0),B.scale.set(t.scale,Math.max(.01,n*t.scale),t.scale),B.updateMatrix(),J.setMatrixAt(e,B.matrix)}J.instanceMatrix.needsUpdate=!0}if(n>.08){ot.visible=!0;let e=1+Math.sin($*1.15)*.018;for(let t=0;t<Y.length;t++){let n=Y[t],i=oe(k(($-H.chargeEnd-n.delay)/.5)),a=Math.max(.001,i*n.scale*(n.sway>0?e:1));B.position.copy(n.pos),n.sway>0&&(B.position.x+=Math.sin($*.7+n.rot)*.09*n.sway*r,B.position.y+=Math.sin($*.9+n.rot*2)*.05*n.sway),B.rotation.set(0,n.rot+$*.02*n.sway,0),B.scale.set(a,a*.82,a),B.updateMatrix(),ot.setMatrixAt(t,B.matrix)}ot.instanceMatrix.needsUpdate=!0}if(n>0){lt.visible=!0;for(let e=0;e<ct.length;e++){let t=ct[e],r=oe(k((n-t.delay)/Math.max(.2,1-t.delay)));B.position.set(t.x+Math.cos(t.angle)*r*.22,.05+Math.sin(t.tilt*r)*.42*t.scale,t.z+Math.sin(t.angle)*r*.22),B.rotation.set(Math.sin(t.angle)*t.tilt*r,-t.angle,-Math.cos(t.angle)*t.tilt*r),B.scale.setScalar(t.scale),B.updateMatrix(),lt.setMatrixAt(e,B.matrix)}lt.instanceMatrix.needsUpdate=!0}if($>.9){en.visible=!0;for(let e=0;e<44;e++){let t=tn[e],n=Math.max(0,$-.9-t.delay),r=2*t.vy/9.8,i=Math.min(n,r);B.position.set(t.ox+t.vx*i,Math.max(.1*t.scale,t.vy*n-4.9*n*n),t.oz+t.vz*i),B.rotation.set(i*t.spin+e,i*t.spin*.7,e*1.3),B.scale.setScalar(t.scale),B.updateMatrix(),en.setMatrixAt(e,B.matrix)}en.instanceMatrix.needsUpdate=!0}if($>1.25){rn.visible=!0;let e=k(($-1.25)/.5);nn.uniforms.uOpacity.value=e*(or===`conseguenze`?.72+Math.sin($*1.3)*.13:.9),o.skyTint.setHex(1919526),o.skyTintMix=Math.max(o.skyTintMix,e*.42)}if($>1.3){sn.visible=!0,on.opacity=k(($-1.3)/.6)*.94;for(let e=0;e<66;e++){let t=cn[e],n=(t.phase+$*t.speed)%1;B.position.set(a.x+t.x+Math.sin($*1.4+e*2.1)*.55,8.8*(1-n)+.3,a.z+t.z+Math.cos($*1.1+e*1.7)*.4),B.rotation.set($*2.1+e,$*1.5+e*.6,$*1.2),B.scale.setScalar(t.scale),B.updateMatrix(),sn.setMatrixAt(e,B.matrix)}sn.instanceMatrix.needsUpdate=!0}tr.visible=!0,er.opacity=k($/.9)*.85;for(let e=0;e<84;e++){let t=nr[e],n=(t.phase+$*t.speed)%1,i=t.angle+$*t.drift*.35;ln[e*3]=a.x+Math.cos(i)*t.radius,ln[e*3+1]=.25+n*(2.2+r*4.6),ln[e*3+2]=a.z-.6+Math.sin(i)*t.radius*.82}if(un.getAttribute(`position`).needsUpdate=!0,or===`impatto`){lr||(lr=!0,o.onShake(.88,.6),o.onFlash(`#b4ff9c`,.5)),ir.visible=!0;let e=sr;ir.scale.setScalar(.6+D(e)*3.4),rr.opacity=(1-e)*.85}else ir.visible=!1;if(o.targetDummy){let e=D(i);o.targetDummy.root.position.y=e*.26+(or===`conseguenze`?Math.sin($*1.7)*.03:0),o.targetDummy.root.rotation.z=or===`impatto`?Math.sin(sr*Math.PI*3)*.13*e:Math.sin($*2.3)*.045*e,o.targetDummy.root.rotation.x=Math.sin($*1.9+1)*.035*e}},dr=()=>{$=0,or=`carica`,sr=0,cr=!1,lr=!1,ar=!1,O.visible=!1,A.visible=!1,F.visible=!1,R.visible=!1,J.visible=!1,ot.visible=!1,lt.visible=!1,en.visible=!1,rn.visible=!1,sn.visible=!1,tr.visible=!1,ir.visible=!1,o.targetDummy&&(o.targetDummy.root.position.y=0,o.targetDummy.root.rotation.set(0,0,0))};return{id:`foresta-primordiale`,label:`Foresta Primordiale`,shortLabel:`Foresta`,accent:`#6ee062`,drawCallBudget:et,get phase(){return or},get phaseProgress(){return sr},get active(){return ar},get elapsed(){return $},update:ur,reset:dr,dispose:()=>{dr(),r.remove(l),f.forEach(e=>e.dispose()),u.forEach(e=>e.dispose()),ne.forEach(e=>e.dispose())}}}},{id:`sole-nero`,index:5,label:`Sole Nero`,shortLabel:`Sole Nero`,summary:`Eclissi totale, lance d’ombra e fuoco potenziato`,accent:`#ff702e`,createEffect:function(e,t){let{targetPos:n,arenaRadius:r,arenaState:i}=t,a=i.sharedTextures,o=se(5005),s=new ee;s.name=`Magic_SoleNero`,e.add(s);let c=[],u=[],p=e=>(c.push(e),e),h=e=>(u.push(e),e),g=h(new v({color:196870})),_=new y(p(new m(2.05,24,18)),g);_.position.set(n.x,7.6,n.z+2.6),_.visible=!1,s.add(_);let b=h(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${le}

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
    `})),x=new y(p(new d(11.6,11.6)),b);x.position.set(n.x,7.6,n.z+2.5),x.rotation.y=Math.PI/2,x.visible=!1,s.add(x);let S=h(new v({map:a.ring,color:0xffc066,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),C=new y(p(new d(5.6,5.6)),S);C.position.set(n.x,7.6,n.z+2.7),C.rotation.order=`YZX`,C.rotation.y=Math.PI/2,C.visible=!1,s.add(C);let ie=p(new l(.28,4.8,5));ie.translate(0,2.4,0);let w=h(new ae({color:1706018,emissive:8524854,emissiveIntensity:.68,roughness:.24,metalness:.72})),T=new re(ie,w,26);T.frustumCulled=!1,T.visible=!1,s.add(T);let E=Array.from({length:26},(e,t)=>({a:t/26*Math.PI*2+(o()-.5)*.16,rad:t<10?.95+o()*.65:2.15+o()*2.25,inwardTilt:.2+o()*.3,scale:.68+o()*.72})),O=p(new l(.95,7,12,5,!0));O.translate(0,3.5,0);let j=h(A(0xffe08a,0xff4c12,8128544,4.6)),M=new re(O,j,8);M.frustumCulled=!1,M.visible=!1,s.add(M);let N=h(new v({map:a.glow,color:5113370,transparent:!0,opacity:0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-1})),P=new y(p(new d(11.4,11.4)),N);P.rotation.x=-Math.PI/2,P.position.set(n.x,.04,n.z),P.visible=!1,s.add(P);let F=h(new v({map:a.crack,color:0xff561c,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),I=new y(p(new d(10.6,10.6)),F);I.rotation.x=-Math.PI/2,I.position.set(n.x,.045,n.z),I.visible=!1,s.add(I);let L=h(new v({map:a.ring,color:0xff8028,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),R=new y(p(new d(3.2,3.2)),L);R.rotation.x=-Math.PI/2,R.position.set(n.x,.25,n.z),R.visible=!1,s.add(R);let z=p(new f(.075,0)),de=h(new v({color:0xff9a36,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),B=new re(z,de,56);B.frustumCulled=!1,B.visible=!1,s.add(B);let V=h(ue(0xffb454,0xd8182a,{speed:6,stretch:2.6,softness:1.4,opacityScale:.95})),H=new y(p(new te(.75,2.35,10.8,16,1,!0)),V);H.position.set(n.x,4.8,n.z),H.visible=!1,s.add(H);let et=!0,U=0,tt=`carica`,W=0,G=!1,K=e=>{if(!et)return;U+=e;let t=ce(U,lt);if(tt=t.phase,W=t.progress,b.uniforms.uTime.value=U,j.uniforms.uTime.value=U,V.uniforms.uTime.value=U,tt===`carica`){let e=W;_.visible=!0,_.scale.setScalar(.2+oe(e)*.85),x.visible=!0,x.scale.setScalar(.35+D(e)*.72),b.uniforms.uOpacity.value=k(e*1.5),C.visible=!0,C.rotation.z=U*1.8,C.scale.setScalar(.25+oe(e)*.85),S.opacity=e*.92,i.skyTint.setHex(1443090),i.skyTintMix=Math.max(i.skyTintMix,e*.78),P.visible=!0,N.opacity=e*.65,P.scale.setScalar(.35+e*.68)}else if(tt===`viaggio`){let e=W;_.visible=!0,_.scale.setScalar(1),x.visible=!0,x.scale.setScalar(1.06+Math.sin(U*8)*.04),b.uniforms.uOpacity.value=1,C.rotation.z=U*2.4,T.visible=!0;let t=D(e);for(let e=0;e<26;e++){let r=E[e],i=n.x+Math.cos(r.a)*r.rad,a=n.z+Math.sin(r.a)*r.rad;Z.position.set(i,-.4+t*.35,a),Z.rotation.set(-Math.sin(r.a)*r.inwardTilt,0,Math.cos(r.a)*r.inwardTilt),Z.scale.set(r.scale*.92,Math.max(.05,t*r.scale),r.scale*.92),Z.updateMatrix(),T.setMatrixAt(e,Z.matrix)}T.instanceMatrix.needsUpdate=!0,I.visible=!0,F.opacity=e*.85}else if(tt===`impatto`){let e=W;G||(G=!0,i.fireBoost=2.65,i.onShake(.92,.72),i.onFlash(`#ff6622`,.62)),H.visible=!0,H.scale.set(1.25-e*.72,1,1.25-e*.72),V.uniforms.uOpacity.value=(1-e)*.96,R.visible=!0,R.scale.setScalar(1+D(e)*5.6),L.opacity=(1-e)*.98,I.visible=!0,F.opacity=.95,N.opacity=.84,i.skyTint.setHex(1180687),i.skyTintMix=.84,M.visible=!0,j.uniforms.uOpacity.value=k(e*1.6)*.98;for(let t=0;t<8;t++){let n=t/8*Math.PI*2+.35,i=r-1.15,a=.88+Math.sin(U*9+t*1.7)*.22;Z.position.set(Math.cos(n)*i,0,Math.sin(n)*i),Z.rotation.set(0,n,0),Z.scale.set(1,oe(e)*a,1),Z.updateMatrix(),M.setMatrixAt(t,Z.matrix)}M.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.rotation.x=-D(e)*.42,i.targetDummy.root.position.y=Math.sin(e*Math.PI)*.78),B.visible=!0,de.opacity=.95;for(let e=0;e<56;e++){let t=(U*.65+e*.13)%1,r=e*2.39996,i=.9+e%7*.85;Z.position.set(n.x+Math.cos(r)*i,t*7.8,n.z+Math.sin(r)*i),Z.scale.setScalar(Math.sin(t*Math.PI)*1.55),Z.rotation.set(U*3,U*2,0),Z.updateMatrix(),B.setMatrixAt(e,Z.matrix)}B.instanceMatrix.needsUpdate=!0}else{H.visible=!1,R.visible=!1,_.visible=!0,x.visible=!0,x.scale.setScalar(1.04+Math.sin(U*2.2)*.04),b.uniforms.uOpacity.value=1,C.visible=!0,C.rotation.z=U*.55,S.opacity=.75,I.visible=!0,F.opacity=.7+Math.sin(U*3)*.16,T.visible=!0;for(let e=0;e<26;e++){let t=E[e],r=n.x+Math.cos(t.a)*t.rad,i=n.z+Math.sin(t.a)*t.rad;Z.position.set(r,-.08,i),Z.rotation.set(-Math.sin(t.a)*t.inwardTilt,0,Math.cos(t.a)*t.inwardTilt),Z.scale.set(t.scale*.94,t.scale,t.scale*.94),Z.updateMatrix(),T.setMatrixAt(e,Z.matrix)}T.instanceMatrix.needsUpdate=!0,M.visible=!0,j.uniforms.uOpacity.value=.82;for(let e=0;e<8;e++){let t=e/8*Math.PI*2+.35,n=r-1.15,i=.72+Math.sin(U*8+e*1.9)*.22;Z.position.set(Math.cos(t)*n,0,Math.sin(t)*n),Z.rotation.set(0,t,0),Z.scale.set(.9,i,.9),Z.updateMatrix(),M.setMatrixAt(e,Z.matrix)}M.instanceMatrix.needsUpdate=!0,B.visible=!0,de.opacity=.9;for(let e=0;e<56;e++){let t=(U*.48+e*.13)%1,r=e*2.39996+U*.18,i=1+e%7*.85;Z.position.set(n.x+Math.cos(r)*i,t*8.4,n.z+Math.sin(r)*i),Z.scale.setScalar(Math.sin(t*Math.PI)*1.4),Z.rotation.set(U*2,U,0),Z.updateMatrix(),B.setMatrixAt(e,Z.matrix)}B.instanceMatrix.needsUpdate=!0}},q=()=>{U=0,tt=`carica`,W=0,G=!1,et=!1,_.visible=!1,x.visible=!1,C.visible=!1,T.visible=!1,M.visible=!1,P.visible=!1,I.visible=!1,R.visible=!1,B.visible=!1,H.visible=!1};return{id:`sole-nero`,label:`Sole Nero`,shortLabel:`Sole Nero`,accent:`#ff702e`,drawCallBudget:ut,get phase(){return tt},get phaseProgress(){return W},get active(){return et},get elapsed(){return U},update:K,reset:q,dispose:()=>{q(),e.remove(s),c.forEach(e=>e.dispose()),u.forEach(e=>e.dispose())}}}},{id:`gravita-rovesciata`,index:6,label:`Gravità Rovesciata`,shortLabel:`Gravità`,summary:`Detriti e bersaglio sollevati, poi schianto devastante`,accent:`#c27bff`,createEffect:function(e,t){let{targetPos:n,arenaState:i}=t,a=i.sharedTextures,o=se(6006),s=new ee;s.name=`Magic_GravitaRovesciata`,e.add(s);let c=[],l=[],u=e=>(c.push(e),e),f=e=>(l.push(e),e),p=f(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${le}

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
    `})),h=new y(u(new d(13.6,13.6)),p);h.rotation.x=-Math.PI/2,h.position.set(n.x,.055,n.z),h.visible=!1,s.add(h);let g=f(new v({map:a.ring,color:0xd08eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),_=new y(u(new d(6.8,6.8)),g);_.rotation.x=-Math.PI/2,_.position.set(n.x,.1,n.z),_.visible=!1,s.add(_);let b=f(ue(0xf2d8ff,9320703,{speed:-5.5,stretch:2.8,softness:1.5,opacityScale:.34})),x=new y(u(new te(4.6,3.2,12.8,20,1,!0)),b);x.position.set(n.x,6,n.z),x.visible=!1,s.add(x);let C=f(new v({map:a.ring,color:0xe6c8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new y(u(new d(5.6,5.6)),C);w.rotation.x=-Math.PI/2,w.position.set(n.x,.5,n.z),w.visible=!1,s.add(w);let T=new y(u(new d(7.2,7.2)),C);T.rotation.x=-Math.PI/2,T.position.set(n.x,7.4,n.z),T.visible=!1,s.add(T);let E=u(new S(.5,.38,.44)),A=f(new ae({color:0xbba88c,emissive:4988282,emissiveIntensity:.38,roughness:.85,metalness:.08})),j=new re(E,A,64);j.frustumCulled=!1,j.visible=!1,s.add(j);let M=Array.from({length:64},(e,t)=>({a:t/64*Math.PI*2+o()*.4,r:.8+o()*4.8,maxH:3.6+o()*4.4,scale:.52+o()*1.05,rotSpeed:(o()-.5)*5,phase:o()*Math.PI*2})),N=f(new v({map:a.crack,color:0xc27bff,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),P=new y(u(new d(11.4,11.4)),N);P.rotation.x=-Math.PI/2,P.position.set(n.x,.04,n.z),P.visible=!1,s.add(P);let F=u(new S(.07,1.85,.07)),I=f(new v({color:0xe8c8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),L=new re(F,I,38);L.frustumCulled=!1,L.visible=!1,s.add(L);let R=f(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uColor:{value:new r(0xc878ff)}},vertexShader:`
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
      ${le}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.2);
        float band = smoothstep(0.72, 0.94, sin(vUv.y * 28.0 - uTime * 14.0) * 0.5 + 0.5);
        float n = fbm(vec2(vUv.x * 16.0, vUv.y * 8.0 - uTime * 6.0));
        vec3 col = mix(uColor, vec3(1.0), fresnel * 0.65 + band * 0.4);
        float alpha = clamp(fresnel * 1.15 + band * 0.35 * n, 0.0, 1.0) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `})),z=new y(u(new m(1.85,24,16,0,Math.PI*2,0,Math.PI/2)),R);z.position.set(n.x,0,n.z),z.visible=!1,s.add(z);let de=!0,B=0,V=`carica`,H=0,et=!1,U=e=>{if(!de)return;B+=e;let t=ce(B,rt);if(V=t.phase,H=t.progress,p.uniforms.uTime.value=B,b.uniforms.uTime.value=B,R.uniforms.uTime.value=B,V===`carica`){let e=H;h.visible=!0,p.uniforms.uOpacity.value=k(e*1.45),_.visible=!0,_.rotation.z=B*2.4,_.scale.setScalar(.3+oe(e)*1.45),g.opacity=k(e*1.5)*.92,L.visible=!0,I.opacity=e*.78;for(let e=0;e<38;e++){let t=(B*1.6+e*.23)%1,r=e*2.39996,i=1+e%6*.85;J.position.set(n.x+Math.cos(r)*i,t*7.2,n.z+Math.sin(r)*i),J.rotation.set(0,0,0),J.scale.setScalar(1),J.updateMatrix(),L.setMatrixAt(e,J.matrix)}L.instanceMatrix.needsUpdate=!0,i.skyTint.setHex(2625602),i.skyTintMix=Math.max(i.skyTintMix,e*.56)}else if(V===`viaggio`){let e=H;i.gravityScale=-1;let t=D(e);h.visible=!0,p.uniforms.uOpacity.value=.72,x.visible=!0,b.uniforms.uOpacity.value=.65+Math.sin(B*8)*.14,w.visible=!0,w.position.y=.5+t*6,w.rotation.z=-B*3.4,C.opacity=.95,T.visible=!0,T.rotation.z=B*2.8,j.visible=!1;for(let e=0;e<64;e++){let n=M[e];J.position.set(Math.cos(n.a+B*.2)*n.r,.22+t*n.maxH,Math.sin(n.a+B*.2)*n.r),J.rotation.set(B*n.rotSpeed,B*n.rotSpeed*.6,e),J.scale.setScalar(n.scale),J.updateMatrix(),j.setMatrixAt(e,J.matrix)}j.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=t*5.6,i.targetDummy.root.rotation.x=t*Math.PI*1.15,i.targetDummy.root.rotation.z=Math.sin(B*4.5)*.28),L.visible=!0,I.opacity=.92;for(let e=0;e<38;e++){let t=(B*2.4+e*.23)%1,r=e*2.39996,i=1+e%6*.85;J.position.set(n.x+Math.cos(r)*i,t*8.6,n.z+Math.sin(r)*i),J.scale.set(1.05,1.85,1.05),J.updateMatrix(),L.setMatrixAt(e,J.matrix)}L.instanceMatrix.needsUpdate=!0}else if(V===`impatto`){let e=H,t=O(Math.min(1,e*2.1)),n=k((e-.45)/.55);e>.42&&!et&&(et=!0,i.gravityScale=1,i.onShake(1.08,.78),i.onFlash(`#e4c0ff`,.68)),x.visible=e<.45,b.uniforms.uOpacity.value=(1-e*2.2)*.68,T.visible=!1,C.opacity=(1-e)*.75,g.opacity=(1-e)*.85,p.uniforms.uOpacity.value=(1-e*.55)*.9,j.visible=!1;for(let e=0;e<64;e++){let r=M[e],i=ie.lerp(.22+r.maxH,.18,t),a=n>0?Math.sin(n*Math.PI)*.78:0;J.position.set(Math.cos(r.a)*(r.r+n*.55),i+a,Math.sin(r.a)*(r.r+n*.55)),J.rotation.set(B*r.rotSpeed*(1-n*.8),B*.8,e),J.scale.setScalar(r.scale),J.updateMatrix(),j.setMatrixAt(e,J.matrix)}j.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=ie.lerp(5.6,0,t),i.targetDummy.root.rotation.x=ie.lerp(Math.PI*1.15,Math.PI*.48,t)),e>.42&&(z.visible=!0,z.scale.setScalar(.85+D(n)*4.2),R.uniforms.uOpacity.value=(1-n)*.96,P.visible=!0,P.scale.setScalar(.6+D(n)*.5),N.opacity=k(n*1.45)*.94)}else{z.visible=!1,x.visible=!1,w.visible=!1,T.visible=!1,_.visible=!1,h.visible=!0,p.uniforms.uOpacity.value=.42,P.visible=!0,N.opacity=.72+Math.sin(B*2.4)*.14,L.visible=!0,I.opacity=.42;for(let e=0;e<38;e++){let t=(B*.65+e*.23)%1,r=e*2.39996,i=1.2+e%6*.85;J.position.set(n.x+Math.cos(r)*i,t*5.8,n.z+Math.sin(r)*i),J.scale.set(.75,.75,.75),J.updateMatrix(),L.setMatrixAt(e,J.matrix)}L.instanceMatrix.needsUpdate=!0,j.visible=!1;for(let e=0;e<64;e++){let t=M[e],n=e%4==0?.68+Math.sin(B*1.6+t.phase)*.28:0;J.position.set(Math.cos(t.a)*(t.r+.55),.18+n,Math.sin(t.a)*(t.r+.55)),J.rotation.set(.3+e*.4,t.a,.2),J.scale.setScalar(t.scale),J.updateMatrix(),j.setMatrixAt(e,J.matrix)}j.instanceMatrix.needsUpdate=!0}},tt=()=>{B=0,V=`carica`,H=0,et=!1,de=!1,h.visible=!1,_.visible=!1,x.visible=!1,w.visible=!1,T.visible=!1,j.visible=!1,P.visible=!1,L.visible=!1,z.visible=!1};return{id:`gravita-rovesciata`,label:`Gravità Rovesciata`,shortLabel:`Gravità`,accent:`#c27bff`,drawCallBudget:it,get phase(){return V},get phaseProgress(){return H},get active(){return de},get elapsed(){return B},update:U,reset:tt,dispose:()=>{tt(),e.remove(s),c.forEach(e=>e.dispose()),l.forEach(e=>e.dispose())}}}},{id:`drago-tempesta`,index:7,label:`Drago Tempesta`,shortLabel:`Drago`,summary:`Drago di fulmini attraversa l’arena con scarica finale`,accent:`#4cd8ff`,createEffect:function(e,t){let{casterPos:n,targetPos:s,arenaState:u}=t,f=(n.x+s.x)/2,p=(n.z+s.z)/2,m=u.sharedTextures,h=se(7007),g=new ee;g.name=`Magic_DragoTempesta`,e.add(g);let _=[],x=[],S=e=>(_.push(e),e),w=e=>(x.push(e),e),T=w(new v({map:m.ring,color:6479103,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),E=new y(S(new d(20.5,20.5)),T);E.rotation.x=-Math.PI/2,E.position.set(f,10.9,p),E.visible=!1,g.add(E);let O=new y(S(new d(13,13)),T);O.rotation.x=-Math.PI/2,O.position.set(f,9.7,p),O.visible=!1,g.add(O);let A={uTime:{value:0},uFlash:{value:0},uOpacity:{value:0}},j=w(new ne({transparent:!0,depthWrite:!1,side:2,uniforms:A,vertexShader:`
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
      `})),M=e=>{let t=[],n=[],r=[],a=new C,s=new o;e.forEach((e,i)=>{let o=new d(e.w,e.h);s.set(e.rot[0],e.rot[1],e.rot[2]),a.makeRotationFromEuler(s),a.setPosition(e.pos[0],e.pos[1],e.pos[2]),o.applyMatrix4(a);let ee=o.getAttribute(`position`),c=o.getAttribute(`uv`);for(let e=0;e<ee.count;e++)t.push(ee.getX(e),ee.getY(e),ee.getZ(e)),n.push(c.getX(e),c.getY(e));let l=o.getIndex();for(let e=0;e<l.count;e++)r.push(l.getX(e)+i*4);o.dispose()});let ee=new b;return ee.setAttribute(`position`,new i(t,3)),ee.setAttribute(`uv`,new i(n,2)),ee.setIndex(r),S(ee)},N=[];for(let e=0;e<6;e++)N.push({w:34-Math.abs(e-2.5)*1.8,h:34-Math.abs(e-2.5)*1.8,pos:[f-1.4+Math.cos(e*1.7)*1.3,8.35+e*.48,p+Math.sin(e*1.7)*1],rot:[-Math.PI/2+(e-2.5)*.15,0,e*1.05]});for(let e=0;e<5;e++)N.push({w:34,h:10,pos:[f-5.4+e*2.2,10.7+e%2*.55,p+(e-2)*1.5],rot:[(e-2)*.07,Math.PI/2+(e-2)*.22,0]});for(let e=0;e<3;e++)N.push({w:14.5-e*1.8,h:14.5-e*1.8,pos:[s.x+Math.cos(e*2.2)*.8,7.9+e*.58,s.z+Math.sin(e*2.2)*.7],rot:[-Math.PI/2+(e-1)*.22,0,e*1.4]});let P=new y(M(N),j);P.frustumCulled=!1,P.visible=!1,P.renderOrder=1,g.add(P);let F=(e,t=0,n=1)=>{if(P.visible=e>.02,!P.visible)return;A.uTime.value=Q,A.uOpacity.value=Math.min(1,e*1.18);let r=n*(1+t*.07);P.scale.set(r,1,r),P.rotation.y=Q*.05*(1+t*1.8);let i=Math.max(0,Math.sin(Q*16.5)*Math.sin(Q*4.3+.6)),a=+(Math.sin(Q*26+1.2)>.6),o=Math.min(1,e/.85);A.uFlash.value=Math.min(1.25,Math.max(i*1.3,a))*o*(.75+t*.45)},B=S(new te(.36,.44,.96,7));B.rotateX(Math.PI/2);let V=w(new ne({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:.96}},vertexShader:`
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
      ${le}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.1);
        float arc = fbm(vec2(vUv.x * 8.0 - uTime * 8.5, vUv.y * 12.0 + uTime * 4.5));
        float bolt = smoothstep(0.60, 0.72, arc);
        vec3 baseCol = mix(vColor * 0.45, vColor * 1.35, fresnel + bolt * 0.6);
        vec3 col = mix(baseCol, vec3(0.95, 1.0, 1.0), smoothstep(0.55, 0.9, fresnel + bolt * 0.85));
        gl_FragColor = vec4(col, uOpacity * clamp(0.62 + fresnel * 0.45 + bolt * 0.4, 0.0, 1.0));
      }
    `})),H=new re(B,V,56),et=new r;for(let e=0;e<56;e++){let t=e/55;t<.22?et.setHex(0xf2feff).lerp(new r(4972799),t/.22):t<.65?et.setHex(4972799).lerp(new r(2059263),(t-.22)/.43):et.setHex(2059263).lerp(new r(7022832),(t-.65)/.35),H.setColorAt(e,et)}H.instanceColor&&(H.instanceColor.needsUpdate=!0),H.frustumCulled=!1,H.visible=!1,g.add(H);let U=S(new l(.24,.85,4));U.translate(0,.34,0);let tt=w(new v({color:0xdffbff,transparent:!0,opacity:.92,blending:2,depthWrite:!1,toneMapped:!1})),W=new re(U,tt,28);W.frustumCulled=!1,W.visible=!1,g.add(W);let G=S(new l(.72,2.45,4));G.rotateX(Math.PI/2);let K=w(new ae({color:795736,emissive:4579583,emissiveIntensity:1.35,roughness:.22,metalness:.58,toneMapped:!1})),q=new y(G,K);q.visible=!1,g.add(q);let nt=w(new c({map:m.glow,color:4641535,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),J=new a(nt);J.scale.setScalar(3.4),J.visible=!1,g.add(J);let rt=S(new l(.14,1.8,5));rt.rotateX(-Math.PI*.62);let it=new re(rt,tt,2);it.frustumCulled=!1,it.visible=!1,g.add(it);let Y=w(ue(0xffffff,4115199,{speed:11,stretch:4,softness:1.35,opacityScale:1.15})),at=new y(S(new te(.95,1.85,13.5,16,1,!0)),Y);at.position.set(s.x,6.2,s.z),at.visible=!1,g.add(at);let ot=S(new d(1.15,4.4)),X=w(new v({map:m.bolt,color:0x9ef4ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),st=new re(ot,X,34);st.frustumCulled=!1,st.visible=!1,st.renderOrder=2,g.add(st);let ct=Array.from({length:34},(e,t)=>({a:h()*Math.PI*2,r:.9+h()*4.5,phase:h()*10,x:f-1.6+(h()*2-1)*3.4,z:p+(h()*2-1)*11.5,y:8.7+h()*2.6,s:1.35+h()*1.5,cloud:t<18})),Z=(e,t,n,r)=>{if(st.visible=e>.02||t>.02,X.opacity=.85,st.visible){for(let i=0;i<34;i++){let a=ct[i];if(a.cloud){let t=Math.sin(Q*6.3+a.phase*3.1)+Math.sin(Q*21+a.phase)>1.72-e*.85?1:.001;I.position.set(a.x,a.y,a.z),I.rotation.set(0,Math.PI/2,0),I.rotateZ(Math.sin(Q*17+a.phase)*.16),I.scale.set(t*a.s,t*a.s*1.25,1)}else{let e=(Math.sin(Q*26+a.phase)>.05?1:.01)*t*r;I.position.set(s.x+Math.cos(a.a)*a.r,n,s.z+Math.sin(a.a)*a.r),I.rotation.set(0,a.a,Math.sin(Q*20+i)*.22),I.scale.set(Math.max(.001,e),Math.max(.001,e),1)}I.updateMatrix(),st.setMatrixAt(i,I.matrix)}st.instanceMatrix.needsUpdate=!0}},lt=w(new v({map:m.crack,color:5433599,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),ut=new y(S(new d(11.2,11.2)),lt);ut.rotation.x=-Math.PI/2,ut.position.set(s.x,.04,s.z),ut.visible=!1,g.add(ut);let dt=w(new v({map:m.ring,color:0xc2f8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),en=new y(S(new d(3.2,3.2)),dt);en.rotation.x=-Math.PI/2,en.position.set(s.x,.25,s.z),en.visible=!1,g.add(en);let tn=(e,t)=>{let n=k(e),r=.7+e*Math.PI*3.1,i=ie.lerp(3.5,.22,n),a=ie.lerp(9.4,1.35,n*n*(3-2*n))+Math.max(0,-e)*2.4;t.set(s.x+Math.cos(r)*i,a,s.z+Math.sin(r)*i*.72)},nn=!0,Q=0,rn=`carica`,an=0,on=!1,sn=e=>{if(!nn)return;Q+=e;let t=ce(Q,z);if(rn=t.phase,an=t.progress,V.uniforms.uTime.value=Q,Y.uniforms.uTime.value=Q,rn===`carica`){let e=an;E.visible=!0,E.rotation.z=Q*2.6,E.scale.setScalar(.32+oe(e)*.88),O.visible=!0,O.rotation.z=-Q*3.8,O.scale.setScalar(.28+oe(e)*.85),T.opacity=k(e*1.45)*.92,F(k(e*1.25),0,1.18-D(e)*.18),Z(.3+e*.7,0,2.2,1),u.skyTint.setHex(858680),u.skyTintMix=Math.max(u.skyTintMix,e*.68)}else if(rn===`viaggio`){let e=an;H.visible=!0,W.visible=!0,q.visible=!0,it.visible=!0,J.visible=!0,nt.opacity=.78;let t=-.12+e*1.12;tn(t,L),tn(t+.03,R),q.position.copy(L),q.lookAt(R),J.position.copy(L);for(let e=0;e<2;e++){let t=e===0?-1:1;I.position.copy(L),I.quaternion.copy(q.quaternion),I.translateX(t*.36),I.translateY(.32),I.translateZ(-.78),I.rotateZ(t*-.45),I.scale.setScalar(1),I.updateMatrix(),it.setMatrixAt(e,I.matrix)}it.instanceMatrix.needsUpdate=!0;for(let e=0;e<56;e++){let n=t-(e+1)*.0125;tn(n,L),tn(n+.02,R);let r=1-e/61*.76;if(I.position.copy(L),I.lookAt(R),I.scale.set(r*1.05,r*1.05,1.08),I.updateMatrix(),H.setMatrixAt(e,I.matrix),e%2==0){let t=e/2;I.translateY(r*.16),I.rotateX(-.78),I.scale.set(r*.88,r*.92,r*1.15),I.updateMatrix(),W.setMatrixAt(t,I.matrix)}}H.instanceMatrix.needsUpdate=!0,W.instanceMatrix.needsUpdate=!0,F(1-e*.1,e),E.rotation.z=Q*2.6,O.rotation.z=-Q*3.8,T.opacity=.78,Z(1,1,2.2,1)}else if(rn===`impatto`){let e=an;on||(on=!0,u.onShake(1.05,.72),u.onFlash(`#c2f6ff`,.74)),F(.9*(1-e*.25),1),E.rotation.z=Q*1.8,O.rotation.z=-Q*2.6,T.opacity=.62,Z(1,.75,1.8,.92),H.visible=!1,W.visible=!1,q.visible=!1,it.visible=!1,J.visible=!1,at.visible=!0,at.rotation.y=Q*14,at.scale.set(1.5-e*.65,1,1.5-e*.65),Y.uniforms.uOpacity.value=1-e*.55,en.visible=!0,en.scale.setScalar(1+D(e)*6),dt.opacity=(1-e)*.98,ut.visible=!0,lt.opacity=.98,u.targetDummy&&(u.targetDummy.root.position.x=s.x+Math.sin(Q*45)*.16,u.targetDummy.root.rotation.z=Math.sin(Q*38)*.18)}else at.visible=!1,en.visible=!1,ut.visible=!0,lt.opacity=.66+Math.sin(Q*8)*.2,E.visible=!0,E.rotation.z=Q*.65,O.visible=!0,O.rotation.z=-Q*1.1,T.opacity=.48,F(.78,.4),Z(.75,.85,1.65,.85)},cn=()=>{Q=0,rn=`carica`,an=0,on=!1,nn=!1,E.visible=!1,P.visible=!1,O.visible=!1,H.visible=!1,W.visible=!1,q.visible=!1,it.visible=!1,J.visible=!1,at.visible=!1,st.visible=!1,ut.visible=!1,en.visible=!1};return{id:`drago-tempesta`,label:`Drago Tempesta`,shortLabel:`Drago`,accent:`#4cd8ff`,drawCallBudget:de,get phase(){return rn},get phaseProgress(){return an},get active(){return nn},get elapsed(){return Q},update:sn,reset:cn,dispose:()=>{cn(),e.remove(g),_.forEach(e=>e.dispose()),x.forEach(e=>e.dispose())}}}},{id:`tempo-fermato`,index:8,label:`Tempo Fermato`,shortLabel:`Tempo`,summary:`Orologio bloccato, bersaglio/detriti/magie congelati e desaturazione`,accent:`#f4df9a`,createEffect:function(e,t){let{casterPos:n,arenaState:r}=t,i=r.sharedTextures,a=se(8008),o=new ee;o.name=`Magic_TempoFermato`,e.add(o);let s=[],c=[],l=e=>(s.push(e),e),u=e=>(c.push(e),e),te=u(new v({map:i.clock,color:0xffe9aa,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),p=new y(l(new d(9.6,9.6)),te);p.position.set(n.x,4.1,n.z+.9),p.rotation.order=`YZX`,p.rotation.y=Math.PI/2,p.visible=!1,o.add(p);let h=u(new v({map:i.ring,color:0xffe49e,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),g=new y(l(new d(11.4,11.4)),h);g.position.set(n.x,4.1,n.z+1.05),g.rotation.order=`YZX`,g.rotation.y=Math.PI/2,g.visible=!1,o.add(g);let _=u(new v({color:0xfffbe6,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),b=l(new S(.16,3.6,.05));b.translate(0,1.65,0);let x=new y(b,_);x.position.set(n.x,4.1,n.z+.8),x.rotation.order=`YZX`,x.rotation.y=Math.PI/2,x.visible=!1,o.add(x);let C=l(new S(.24,2.35,.06));C.translate(0,1.05,0);let ie=new y(C,_);ie.position.set(n.x,4.1,n.z+.78),ie.rotation.order=`YZX`,ie.rotation.y=Math.PI/2,ie.visible=!1,o.add(ie);let w=u(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),ae=new y(l(new m(1,28,18)),w);ae.position.set(n.x,1.6,n.z),ae.visible=!1,o.add(ae);let T=u(new v({map:i.clock,color:0xe6eeff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),E=l(new d(13.2,13.2));E.rotateX(-Math.PI/2);let O=new y(E,T);O.rotation.y=Math.PI/2,O.position.set(0,.05,0),O.visible=!1,o.add(O);let le=new y(l(new d(10.8,10.8)),h);le.rotation.x=-Math.PI/2,le.position.set(0,7.6,0),le.visible=!1,o.add(le);let ue=l(new f(.15,0)),A=u(new v({color:0xecf4ff,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),j=new re(ue,A,64);j.frustumCulled=!1,j.visible=!1,o.add(j);let M=Array.from({length:64},()=>{let e=a()*Math.PI*2,t=1+a()*5.8;return{x:Math.cos(e)*t,y:.7+a()*6.2,z:Math.sin(e)*t,rx:a()*Math.PI,ry:a()*Math.PI,s:.55+a()*1.25}}),N=u(new v({map:i.ring,color:0xfff0b8,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),P=new y(l(new d(3.6,3.6)),N);P.rotation.x=-Math.PI/2,P.position.set(0,.16,0),P.visible=!1,o.add(P);let F=!0,I=0,L=`carica`,R=0,z=!1;for(let e=0;e<64;e++){let t=M[e];Q.position.set(t.x,t.y,t.z),Q.rotation.set(t.rx,t.ry,0),Q.scale.set(t.s*.65,t.s*2.1,t.s*.65),Q.updateMatrix(),j.setMatrixAt(e,Q.matrix)}j.instanceMatrix.needsUpdate=!0;let de=e=>{if(!F)return;I+=e;let t=ce(I,rn);if(L=t.phase,R=t.progress,w.uniforms.uTime.value=I,L===`carica`){let e=R;p.visible=!0,p.scale.setScalar(.2+oe(e)*.85),p.rotation.z=0,te.opacity=k(e*1.5)*.94,g.visible=!0,g.scale.setScalar(.25+D(e)*.82),g.rotation.z=0,h.opacity=k(e*1.4)*.72,x.visible=!0,x.rotation.z=-Math.PI*4*(1-D(e)),ie.visible=!0,ie.rotation.z=-Math.PI*2*(1-D(e)),_.opacity=k(e*1.5)*.98}else if(L===`viaggio`){let e=R;ae.visible=!0,ae.scale.setScalar(.5+D(e)*18),w.uniforms.uOpacity.value=(1-e*.55)*.85,p.rotation.z=0,x.rotation.z=0,ie.rotation.z=0,g.rotation.z=0,r.desaturation=D(e)*.88,r.skyTint.setHex(7238528),r.skyTintMix=Math.max(r.skyTintMix,e*.52)}else if(L===`impatto`){let e=R;z||(z=!0,r.timeFrozen=!0,r.desaturation=.94,r.onShake(.72,.44),r.onFlash(`#f4f8ff`,.72)),ae.visible=!1,p.rotation.z=0,x.rotation.z=0,ie.rotation.z=0,P.visible=!0,P.scale.setScalar(1+D(e)*4.8),N.opacity=(1-e)*.65,te.opacity=.72,h.opacity=.28,le.visible=!0,le.scale.setScalar(.85+D(e)*.25),O.visible=!0,T.opacity=k(e*1.6)*.36,j.visible=!0,A.opacity=k(e*1.8)*.78}else P.visible=!1,p.visible=!0,te.opacity=.58,g.visible=!0,h.opacity=.26,le.visible=!0,x.visible=!0,x.rotation.z=0,ie.visible=!0,ie.rotation.z=0,O.visible=!0,T.opacity=.34,j.visible=!0,A.opacity=.78,r.timeFrozen=!0,r.desaturation=.94},B=()=>{I=0,L=`carica`,R=0,z=!1,F=!1,p.visible=!1,g.visible=!1,x.visible=!1,ie.visible=!1,ae.visible=!1,O.visible=!1,le.visible=!1,j.visible=!1,P.visible=!1,r.timeFrozen=!1,r.desaturation=0};return{id:`tempo-fermato`,label:`Tempo Fermato`,shortLabel:`Tempo`,accent:`#f4df9a`,drawCallBudget:an,get phase(){return L},get phaseProgress(){return R},get active(){return F},get elapsed(){return I},update:de,reset:B,dispose:()=>{B(),e.remove(o),s.forEach(e=>e.dispose()),c.forEach(e=>e.dispose())}}}},{id:`muro-guardiano`,index:9,label:`Muro Guardiano`,shortLabel:`Scudo`,summary:`Portale difensivo scolpito cade dal cielo con fumo giada e barriera esagonale`,accent:`#4df0c8`,createEffect:function(e,t){let{casterPos:a,targetPos:s,arenaState:c}=t,l=c.sharedTextures,u=se(9009),f=new ee;f.name=`Magic_MuroGuardiano`,e.add(f);let m=ie.lerp(a.x,s.x,.23),h=ie.lerp(a.z,s.z,.23),g=Math.atan2(s.x-a.x,s.z-a.z),_=[],x=[],w=e=>(_.push(e),e),T=e=>(x.push(e),e),A=new ee;A.position.set(m,15,h),A.rotation.y=g,A.visible=!1,f.add(A);let j=T(new v({map:l.ring,color:6488020,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),M=new y(w(new d(10.8,10.8)),j);M.rotation.x=-Math.PI/2,M.position.set(m,10.6,h),M.visible=!1,f.add(M);let N=T(new ae({map:l.guardianGateBack,color:0xc2ccd2,roughness:.72,metalness:.28})),P=new y(w(new S(5.9,6.2,1.05)),N);P.position.set(0,3.1,0),A.add(P);let F=new E;F.moveTo(-4.15,0),F.quadraticCurveTo(-3.2,.22,-2.55,1.15),F.lineTo(2.55,1.15),F.quadraticCurveTo(3.2,.22,4.15,0),F.quadraticCurveTo(3.25,-.18,2.95,-.12),F.lineTo(-2.95,-.12),F.quadraticCurveTo(-3.25,-.18,-4.15,0);let I=w(new p(F,{depth:1.55,bevelEnabled:!0,bevelThickness:.08,bevelSize:.08,bevelSegments:2}));I.translate(0,0,-.775);let L=T(new ae({color:2237996,emissive:730144,emissiveIntensity:.35,roughness:.52,metalness:.42})),R=new y(I,L);R.position.set(0,6.22,0),A.add(R);let z=new E;z.moveTo(-.34,0),z.quadraticCurveTo(-.56,.42,-.3,1.12),z.quadraticCurveTo(-.08,1.48,.16,1.66),z.quadraticCurveTo(.24,1.12,.34,.56),z.quadraticCurveTo(.42,.22,.28,0),z.closePath();let de=w(new p(z,{depth:.32,bevelEnabled:!0,bevelThickness:.04,bevelSize:.03,bevelSegments:2}));de.translate(0,0,-.16);let B=T(new ae({color:6046256,emissive:1977382,emissiveIntensity:.28,roughness:.44,metalness:.58})),V=new re(de,B,15);V.frustumCulled=!1;let H=0;for(let e of[-1,1])X.position.set(e*2.95,3.65,.18),X.rotation.set(0,e===-1?Math.PI:0,-.62),X.scale.set(1.95,2.55,1.35),X.updateMatrix(),V.setMatrixAt(H++,X.matrix);for(let e=0;e<11;e++){let t=e/10,n=ie.lerp(-2.55,2.55,t),r=5.42+Math.sin(t*Math.PI)*.26,i=(.5-t)*.65,a=.52+Math.sin(t*Math.PI)*.18;X.position.set(n,r,.64),X.rotation.set(0,0,i),X.scale.set(.76,a,.72),X.updateMatrix(),V.setMatrixAt(H++,X.matrix)}for(let e of[-1,1])X.position.set(e*2.38,6.95,.2),X.rotation.set(0,e===-1?Math.PI:0,-.32),X.scale.set(.88,.92,.88),X.updateMatrix(),V.setMatrixAt(H++,X.matrix);V.instanceMatrix.needsUpdate=!0,A.add(V);let et=T(new v({map:l.guardianGate,transparent:!0,opacity:1,toneMapped:!1})),U=new y(w(new d(5.65,5.95)),et);U.position.set(0,3.05,.56),A.add(U);let tt=T(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xd8fff2)},uRim:{value:new r(2548916)}},vertexShader:`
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
      ${le}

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
    `})),W=new y(w(new d(7.2,6.5)),tt);W.position.set(0,3.18,.98),W.visible=!1,A.add(W);let G=T(new v({map:l.crack,color:0xd8fff2,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),K=(()=>{let e=[],t=[],n=[],r=new C,a=new o;[{pos:[0,3.1,.64],rotY:0},{pos:[0,3.1,-.64],rotY:Math.PI}].forEach((i,o)=>{let s=new d(5.7,6);a.set(0,i.rotY,0),r.makeRotationFromEuler(a),r.setPosition(i.pos[0],i.pos[1],i.pos[2]),s.applyMatrix4(r);let ee=s.getAttribute(`position`),c=s.getAttribute(`uv`);for(let n=0;n<ee.count;n++)e.push(ee.getX(n),ee.getY(n),ee.getZ(n)),t.push(c.getX(n),c.getY(n));let l=s.getIndex();for(let e=0;e<l.count;e++)n.push(l.getX(e)+o*4);s.dispose()});let s=new b;return s.setAttribute(`position`,new i(e,3)),s.setAttribute(`uv`,new i(t,2)),s.setIndex(n),w(s)})(),q=new y(K,G);q.visible=!1,q.renderOrder=3,A.add(q);let nt=t.guardianCracked===!0,J=T(ue(0xd8fff2,2085024,{speed:9,stretch:2.8,softness:1.4,opacityScale:.38})),rt=new y(w(new te(2.8,3.9,18,16,1,!0)),J);rt.position.set(m,8.8,h),rt.visible=!1,f.add(rt);let it=T(new v({map:l.ring,color:8323035,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),Y=new y(w(new d(3.8,3.8)),it);Y.rotation.x=-Math.PI/2,Y.position.set(m,.22,h),Y.visible=!1,f.add(Y);let at=w(new d(4.2,3.6)),ot=T(new v({map:l.glow,color:5672318,transparent:!0,opacity:0,depthWrite:!1,side:2})),Z=new re(at,ot,22);Z.frustumCulled=!1,Z.visible=!1,f.add(Z);let lt=Array.from({length:22},(e,t)=>{let n=t%2==0?-1:1;return{side:n,xBase:m+n*(2.15+u()*1.9),yBase:.72+u()*2.2,zOff:h+(u()-.5)*1.5,scale:1.15+u()*.9,speed:.65+u()*.8,phase:u()*Math.PI*2}}),ut=w(new n(.28,0)),dt=T(new ae({color:9273972,roughness:.9,metalness:.05})),en=new re(ut,dt,36);en.frustumCulled=!1,en.visible=!1,f.add(en);let tn=Math.max(2,t.arenaRadius-1.15),nn=(e,t)=>{let n=Math.hypot(e,t);if(n<=tn)return[e,t];let r=tn/n;return[e*r,t*r]},Q=Array.from({length:36},(e,t)=>{let n=t%2==0?-1:1;return{x0:m+(u()-.5)*3.8,z0:h+(u()-.5)*1.4,vx:n*(.65+u()*1.65),vy:1.9+u()*4,vz:(u()-.5)*2.8,rot:(u()-.5)*6.5,s:.42+u()*.68}}),rn=T(new v({map:l.crack,color:5436104,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),an=new y(w(new d(11.4,10.6)),rn);an.rotation.x=-Math.PI/2,an.position.set(m,.045,h),an.visible=!1,f.add(an);let on=!0,sn=0,cn=`carica`,ln=0,un=!1,dn=e=>{if(!on)return;sn+=e;let t=ce(sn,st);if(cn=t.phase,ln=t.progress,tt.uniforms.uTime.value=sn,J.uniforms.uTime.value=sn,cn===`carica`){let e=ln;M.visible=!0,M.rotation.z=sn*2.1,M.scale.setScalar(.35+oe(e)*.8),j.opacity=k(e*1.45)*.92,an.visible=!0,an.scale.set(.35+e*.4,.25+e*.35,1),rn.opacity=e*.45,c.skyTint.setHex(796708),c.skyTintMix=Math.max(c.skyTintMix,e*.62)}else if(cn===`viaggio`){let e=ln,t=O(e);M.visible=!0,j.opacity=(1-e*.6)*.88,A.visible=!0,A.position.y=ie.lerp(15.5,0,t),A.scale.set(1,1+(1-t)*.08,1),rt.visible=!0,rt.scale.set(1+(1-t)*.35,1,1+(1-t)*.35),J.uniforms.uOpacity.value=.82,an.visible=!0,rn.opacity=.62}else if(cn===`impatto`){let e=ln;un||(un=!0,c.onShake(1.06,.72),c.onFlash(`#9affdf`,.68)),M.visible=!1,rt.visible=e<.55,J.uniforms.uOpacity.value=(1-e*1.8)*.75;let t=e<.35?Math.sin(e/.35*Math.PI)*.32:0,n=e<.2?1-Math.sin(e/.2*Math.PI)*.065:1;if(A.visible=!0,A.position.y=t-.14*D(e),A.scale.set(1/Math.sqrt(n),n,1),W.visible=!0,W.scale.set(.85+oe(Math.min(1,e*1.6))*.15,.9+D(e)*.1,1),tt.uniforms.uOpacity.value=k(e*1.65)*.72,nt){let t=k((e-.22)/.5);q.visible=t>.01,G.opacity=D(t)*.95,q.scale.setScalar(.55+D(t)*.45),tt.uniforms.uOpacity.value*=1-t*.45,A.position.z=h+D(t)*.14,A.rotation.x=-D(t)*.035}Y.visible=!0,Y.scale.setScalar(1+D(e)*5.8),it.opacity=(1-e)*.95,an.visible=!0,an.scale.setScalar(.75+D(e)*.35),rn.opacity=.96,Z.visible=!0,ot.opacity=k(e*2.1)*.74;let r=D(e);for(let e=0;e<22;e++){let t=lt[e];X.position.set(t.xBase*(.45+r*.65),t.yBase*(.55+r*.45),t.zOff+r*.38),X.rotation.set(0,0,sn*.25*t.side+t.phase),X.scale.setScalar(t.scale*(.5+r*.7)),X.updateMatrix(),Z.setMatrixAt(e,X.matrix)}Z.instanceMatrix.needsUpdate=!0,en.visible=!0;let i=e*1.1;for(let e=0;e<36;e++){let t=Q[e],[n,r]=nn(t.x0+t.vx*i,t.z0+t.vz*i);X.position.set(n,Math.max(.16,.2+t.vy*i-6.8*i*i),r),X.rotation.set(t.rot*i,t.rot*i*.6,0),X.scale.setScalar(t.s),X.updateMatrix(),en.setMatrixAt(e,X.matrix)}en.instanceMatrix.needsUpdate=!0,c.targetDummy&&(c.targetDummy.root.position.z=c.targetDummy.basePos.z-D(e)*1.4,c.targetDummy.root.rotation.x=-D(e)*.22),c.skyTint.setHex(664610),c.skyTintMix=.72}else{rt.visible=!1,Y.visible=!1,A.visible=!0,A.position.y=-.14,A.scale.set(1,1,1),W.visible=!0,W.scale.set(1,1,1),tt.uniforms.uOpacity.value=.34+Math.sin(sn*2.4)*.06,nt&&(q.visible=!0,G.opacity=.82+Math.sin(sn*7)*.13,q.scale.setScalar(1),tt.uniforms.uOpacity.value*=.55,A.position.z=h+.14,A.rotation.x=-.035),an.visible=!0,rn.opacity=.72+Math.sin(sn*2.2)*.14,Z.visible=!0,ot.opacity=.74;for(let e=0;e<22;e++){let t=lt[e];X.position.set(t.xBase+Math.sin(sn*t.speed+t.phase)*.22,t.yBase+Math.cos(sn*.8+t.phase)*.18,t.zOff+.34),X.rotation.set(0,0,sn*.12*t.side+t.phase),X.scale.setScalar(t.scale*(1.06+Math.sin(sn*1.2+t.phase)*.08)),X.updateMatrix(),Z.setMatrixAt(e,X.matrix)}Z.instanceMatrix.needsUpdate=!0,en.visible=!0;for(let e=0;e<36;e++){let t=Q[e],n=1.1,[r,i]=nn(t.x0+t.vx*n,t.z0+t.vz*n);X.position.set(r,.16,i),X.rotation.set(t.rot*n,t.rot*.6,0),X.scale.setScalar(t.s),X.updateMatrix(),en.setMatrixAt(e,X.matrix)}en.instanceMatrix.needsUpdate=!0}},er=()=>{sn=0,cn=`carica`,ln=0,un=!1,on=!1,M.visible=!1,A.visible=!1,A.position.set(m,15,h),A.rotation.y=g,A.scale.set(1,1,1),W.visible=!1,q.visible=!1,G.opacity=0,A.position.z=h,A.rotation.x=0,rt.visible=!1,Y.visible=!1,Z.visible=!1,en.visible=!1,an.visible=!1};return{id:`muro-guardiano`,label:`Muro Guardiano`,shortLabel:`Scudo`,accent:`#4df0c8`,drawCallBudget:ct,get phase(){return cn},get phaseProgress(){return ln},get active(){return on},get elapsed(){return sn},update:dn,reset:er,dispose:()=>{er(),e.remove(f),_.forEach(e=>e.dispose()),x.forEach(e=>e.dispose())}}}}];export{on as MAGIC_DEFINITIONS};