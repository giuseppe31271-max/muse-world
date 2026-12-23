import{A as e,At as t,B as n,F as r,G as i,Gt as a,H as o,It as s,K as ee,Kt as c,L as l,N as u,Ot as d,R as te,Rt as ne,Tt as f,U as p,Ut as m,V as h,X as re,Yt as g,Zt as _,gt as v,ht as y,j as b,jt as x,k as S,mt as C,pt as ie,q as w,vt as ae,wt as T,zt as E}from"./index-Cl89awe-.js";import{a as D,i as oe,n as se,o as ce,r as O,t as k}from"./magicMath-ByGq2pHo.js";var le=`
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
    `})}function de(e,t,n,i=3.8){return new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uInner:{value:new r(e)},uMid:{value:new r(t)},uOuter:{value:new r(n)},uSpeed:{value:i}},vertexShader:`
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
    `})}function A(e,t){return new ne({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uDeep:{value:new r(e)},uFoam:{value:new r(t)}},vertexShader:`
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
    `})}function j(e){return new ne({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uMap:{value:e}},vertexShader:`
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
    `})}var M=new T,N={chargeEnd:.88,travelEnd:1.52,impactEnd:2.2},P=10,F=new T,I=new _,L=new _,R={chargeEnd:.72,travelEnd:1.76,impactEnd:2.34},et=12,z=new T,B=new r,V={chargeEnd:.82,travelEnd:1.48,impactEnd:2.12},tt=12;function H(e,t,n,r,a,o,s,ee){let c=new u(e),l=c.computeFrenetFrames(a,!1),d=[],te=[],ne=[],f=[],p=new _,m=r+1;for(let e=0;e<=a;e++){let i=e/a;c.getPointAt(i,p);let u=l.normals[e],f=l.binormals[e],h=ie.lerp(t,n,i**.82)*(1+Math.sin(i*Math.PI)*.1);B.copy(o).lerp(s,i);for(let e=0;e<m;e++){let t=e/r*Math.PI*2,n=1+Math.sin(t*3+ee+i*5)*.09,a=Math.sin(t)*h*n,o=Math.cos(t)*h*n;d.push(p.x+o*u.x+a*f.x,p.y+o*u.y+a*f.y,p.z+o*u.z+a*f.z),te.push(e/r,i);let s=.86+.14*Math.sin(t*3+ee*1.7);ne.push(B.r*s,B.g*s,B.b*s)}}for(let e=0;e<a;e++)for(let t=0;t<r;t++){let n=e*m+t,r=n+m;f.push(n,r,n+1,r,r+1,n+1)}let h=new b;return h.setAttribute(`position`,new i(d,3)),h.setAttribute(`uv`,new i(te,2)),h.setAttribute(`color`,new i(ne,3)),h.setIndex(f),h.computeVertexNormals(),h}function nt(e){let t=[],n=[],r=[],a=[];for(let i of e){let e=i.index?i.toNonIndexed():i,o=e.getAttribute(`position`),s=e.getAttribute(`normal`),ee=e.getAttribute(`uv`),c=e.getAttribute(`color`);for(let e=0;e<o.count;e++)t.push(o.getX(e),o.getY(e),o.getZ(e)),n.push(s?s.getX(e):0,s?s.getY(e):1,s?s.getZ(e):0),r.push(ee?ee.getX(e):0,ee?ee.getY(e):0),a.push(c?c.getX(e):1,c?c.getY(e):1,c?c.getZ(e):1);e!==i&&e.dispose(),i.dispose()}let o=new b;return o.setAttribute(`position`,new i(t,3)),o.setAttribute(`normal`,new i(n,3)),o.setAttribute(`uv`,new i(r,2)),o.setAttribute(`color`,new i(a,3)),o}function U(t,n){B.setHex(n);let r=t.getAttribute(`position`).count,i=new Float32Array(r*3);for(let e=0;e<r;e++)i[e*3]=B.r,i[e*3+1]=B.g,i[e*3+2]=B.b;return t.setAttribute(`color`,new e(i,3)),t}var W=new r(3810322),G=new r(5913118),K=new r(8016432),rt=new r(4160052),q=new T,it={chargeEnd:.78,travelEnd:1.72,impactEnd:2.38},at=9,J=new T,ot={chargeEnd:.85,travelEnd:1.44,impactEnd:2.12},st=9,Y=new T,ct={chargeEnd:.72,travelEnd:1.18,impactEnd:1.88},lt=11,X=new T,ut={chargeEnd:.88,travelEnd:1.48,impactEnd:2.15},dt=10,Z=new T,en=new _,tn={chargeEnd:.82,travelEnd:1.28,impactEnd:1.92},nn=10,Q=new T,rn={chargeEnd:.85,travelEnd:1.48,impactEnd:2.02},an=9,on=[{id:`squarcio-cielo`,index:1,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,summary:`Fendente verticale, spalti spezzati, fenditura cosmica permanente`,accent:`#5ce6ff`,createEffect:function(e,t){let{casterPos:i,targetPos:a,arenaState:o}=t,s=o.sharedTextures,c=se(1001),l=new ee;l.name=`Magic_SquarcioDelCielo`,e.add(l);let u=[],p=[],m=e=>(u.push(e),e),h=e=>(p.push(e),e),g=h(new v({map:s.ring,color:8122111,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),b=new y(m(new d(3.8,3.8)),g);b.position.set(i.x,1.55,i.z-.15),b.rotation.order=`YZX`,b.rotation.y=Math.PI/2,b.visible=!1,l.add(b);let x=m(new f(.11,0)),S=h(new v({color:0xbef8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),C=new re(x,S,34);C.frustumCulled=!1,C.visible=!1,l.add(C);let w=Array.from({length:34},()=>{let e=c()*Math.PI*2,t=(c()-.4)*2.5;return new _(Math.cos(e)*(2+c()*1.8),t,Math.sin(e)*(1.2+c()*1.1))}),T=h(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xf0feff)},uRim:{value:new r(4114687)}},vertexShader:`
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
    `})),E=new y(m(new d(5.6,11.4)),T);E.rotation.y=Math.PI/2,E.visible=!1,l.add(E);let de=h(ue(0xf4ffff,4379391,{speed:7.5,stretch:3,softness:1.4,opacityScale:1.05})),A=new y(m(new te(.65,1.85,22.5,16,1,!0)),de);A.position.set(0,9.5,-12.6),A.visible=!1,l.add(A);let j=h(new v({map:s.ring,color:0xc28eff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),M=new y(m(new d(4.2,4.2)),j);M.position.set(0,3.4,-11.4),M.visible=!1,l.add(M);let N=m(new n(.42,0)),P=h(new ae({color:0xcbb89e,roughness:.88,metalness:.05})),F=new re(N,P,46);F.frustumCulled=!1,F.visible=!1,l.add(F);let I=Array.from({length:46},(e,t)=>({x0:(c()-.5)*7.2,y0:1.4+c()*5.8,z0:-12.8+(c()-.5)*2.4,vx:(c()-.5)*9.5+(t%2==0?-2:2),vy:2.5+c()*6.8,vz:1.6+c()*7.5,rotSpeed:(c()-.5)*7.5,scale:.42+c()*.95,rx:c()*Math.PI,ry:c()*Math.PI})),L=h(new ne({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),R=new y(m(new d(8.2,19.6)),L);R.name=`SquarcioRiftPlane`,R.position.set(0,6.2,-15.2),R.visible=!1,l.add(R);let et=h(new v({map:s.skyRift,color:0xae9eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),z=new y(m(new d(9,20.6)),et);z.name=`SquarcioRiftBack`,z.position.set(0,6.2,-15.5),z.visible=!1,l.add(z);let B=h(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xeefeff)},uOuter:{value:new r(4114687)}},vertexShader:`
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
    `})),V=new y(m(new d(1.65,16.8)),B);V.rotation.x=-Math.PI/2,V.position.set(0,.035,(i.z+a.z)/2-2.2),V.visible=!1,l.add(V);let tt=m(new d(1.1,4.4)),H=h(new v({map:s.bolt,color:0xaef6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),nt=new re(tt,H,10);nt.name=`SquarcioRiftArcs`,nt.frustumCulled=!1,nt.visible=!1,l.add(nt);let U=!0,W=0,G=`carica`,K=0,rt=!1,q=e=>{if(!U)return;W+=e;let t=ce(W,tn);if(G=t.phase,K=t.progress,L.uniforms.uTime.value=W,T.uniforms.uTime.value=W,de.uniforms.uTime.value=W,B.uniforms.uTime.value=W,G===`carica`){let e=K;b.visible=!0,b.rotation.z=W*3.1,b.scale.setScalar(.3+oe(e)*.92),g.opacity=Math.sin(k(e)*Math.PI*.85)*.98,C.visible=!0,S.opacity=Math.min(1,e*1.45);let t=1-O(e);for(let e=0;e<34;e++)en.copy(w[e]).multiplyScalar(.12+t*1.05),Z.position.set(i.x+en.x,1.55+en.y,i.z-.15+en.z),Z.rotation.set(W*5+e,W*3.5,0),Z.scale.set(.55+(1-t)*.65,1.25+(1-t)*.85,.55),Z.updateMatrix(),C.setMatrixAt(e,Z.matrix);C.instanceMatrix.needsUpdate=!0,V.visible=e>.45,B.uniforms.uOpacity.value=k((e-.45)/.55)*.72,V.scale.set(.52,.35,1)}else if(G===`viaggio`){let e=K;g.opacity=Math.max(0,(1-e*2.8)*.9),b.visible=g.opacity>.01,C.visible=!1,E.visible=!0;let t=ie.lerp(i.z-.2,-13.6,O(e));if(E.position.set(0,3.8,t),E.scale.set(1.15+e*1.25,.95+e*.9,1),T.uniforms.uOpacity.value=e<.86?1:(1-e)*7,V.visible=!0,V.scale.set(.85+e*.55,k(.28+e*.88),1),B.uniforms.uOpacity.value=.95,o.targetDummy&&t<a.z+.6){let e=k((a.z+.6-t)/3.8);o.targetDummy.root.position.x=a.x+e*1.3,o.targetDummy.root.rotation.z=-e*.48}}else if(G===`impatto`){let e=K;if(rt||(rt=!0,o.shatteredStand=!0,o.onShake(.95,.68),o.onFlash(`#d8f8ff`,.62)),E.visible=!1,b.visible=!1,A.visible=!0,A.scale.set(1.65-e*.95,1,1.65-e*.95),de.uniforms.uOpacity.value=(1-e)*1.05,M.visible=!0,M.scale.setScalar(.8+D(e)*5.8),M.rotation.z=W*1.5,j.opacity=(1-e)*.95,R.visible=!0,R.scale.set(oe(Math.min(1,e*1.4)),D(Math.min(1,e*1.25)),1),L.uniforms.uOpacity.value=k(e*1.7),z.visible=!0,z.scale.copy(R.scale),et.opacity=k(e*1.5)*.48,o.backStand){let t=D(e);o.backStand.position.y=o.backStandBasePos.y-t*2.15,o.backStand.rotation.x=-t*.26,o.backStand.rotation.z=t*.065,o.backStand.scale.set(1+t*.2,1-t*.16,1)}F.visible=!0;let t=e*1.18;for(let e=0;e<46;e++){let n=I[e],r=n.x0+n.vx*t,i=Math.max(.18,n.y0+n.vy*t-6.4*t*t),a=n.z0+n.vz*t;Z.position.set(r,i,a),Z.rotation.set(n.rx+n.rotSpeed*t,n.ry+n.rotSpeed*t*.7,0),Z.scale.setScalar(n.scale),Z.updateMatrix(),F.setMatrixAt(e,Z.matrix)}F.instanceMatrix.needsUpdate=!0,o.skyTint.setHex(1971776),o.skyTintMix=Math.max(o.skyTintMix,e*.56)}else{A.visible=!1,M.visible=!1,R.visible=!0;let e=1+Math.sin(W*2)*.032;R.scale.set(e,1,1),L.uniforms.uOpacity.value=1,z.visible=!0,z.scale.set(e*1.05,1.02,1),et.opacity=.42+Math.sin(W*3.2)*.1,V.visible=!0,B.uniforms.uOpacity.value=.84+Math.sin(W*3)*.14,V.scale.set(1.05,1.28,1),nt.visible=!0,H.opacity=.8;for(let e=0;e<10;e++){let t=Math.sin(W*16+e*3.7)>.35?1:.001,n=e%2==0?1:-1,r=1.4+e%5*2.4;Z.position.set(n*(1.85+Math.sin(W+e)*.35),r,-14.8),Z.rotation.set(0,0,n*.45+Math.sin(W*8+e)*.18),Z.scale.set(t*.9,t*.85,1),Z.updateMatrix(),nt.setMatrixAt(e,Z.matrix)}nt.instanceMatrix.needsUpdate=!0,F.visible=!0;let t=o.gravityScale;for(let e=0;e<46;e++){let n=I[e],r=e<14?2.2+e%5*1.4+Math.sin(W*1.6+e)*.45:t<.6?.9+Math.sin(W*1.4+e)*.35:0,i=e<14?.55:2.1,a=Math.max(.22,n.y0+n.vy*i-6.4*i*i);Z.position.set(n.x0+n.vx*i*.72,e<14?r:a+r,n.z0+n.vz*i*.7),Z.rotation.set(n.rx+W*(e<14?.4:0)+n.rotSpeed*1.1,n.ry+n.rotSpeed*.8,0),Z.scale.setScalar(n.scale),Z.updateMatrix(),F.setMatrixAt(e,Z.matrix)}F.instanceMatrix.needsUpdate=!0}},it=()=>{W=0,G=`carica`,K=0,rt=!1,U=!1,b.visible=!1,C.visible=!1,E.visible=!1,A.visible=!1,M.visible=!1,F.visible=!1,R.visible=!1,z.visible=!1,V.visible=!1,nt.visible=!1};return{id:`squarcio-cielo`,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,accent:`#5ce6ff`,drawCallBudget:nn,get phase(){return G},get phaseProgress(){return K},get active(){return U},get elapsed(){return W},update:q,reset:it,dispose:()=>{it(),e.remove(l),u.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`caduta-luna`,index:2,label:`Caduta Luna`,shortLabel:`Luna`,summary:`Luna precipita, cratere luminoso e gravità ridotta`,accent:`#a9bfff`,createEffect:function(e,t){let{targetPos:r,arenaState:i}=t,o=i.sharedTextures,s=se(2002),u=new ee;u.name=`Magic_CadutaLuna`,e.add(u);let ne=[],p=[],h=e=>(ne.push(e),e),g=e=>(p.push(e),e),_=g(new v({map:o.ring,color:0xbacaff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),b=new y(h(new d(8.8,8.8)),_);b.rotation.x=-Math.PI/2,b.position.set(r.x,8.6,r.z),b.visible=!1,u.add(b);let x=g(new ae({map:o.moon,color:0xd0d8f8,emissive:3886486,emissiveIntensity:.52,roughness:.82,metalness:.06})),S=new y(h(new m(2.55,28,20)),x);S.visible=!1,u.add(S);let C=g(new c({map:o.glow,color:9349375,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),w=new a(C);w.visible=!1,u.add(w);let T=g(de(0xfff4c8,0xff8a2b,0xc82218,4.8)),E=new y(h(new l(3.25,10.6,18,6,!0)),T);E.visible=!1,u.add(E);let le=g(new v({map:o.ring,color:0xc2d8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),A=new y(h(new d(9.4,9.4)),le);A.rotation.set(-Math.PI*.42,.16,0),A.position.set(r.x,1.35,r.z),A.visible=!1,u.add(A);let j=g(new v({map:o.crack,color:8697087,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),F=new y(h(new d(11.4,11.4)),j);F.rotation.x=-Math.PI/2,F.position.set(r.x,.04,r.z),F.visible=!1,u.add(F);let I=g(new v({map:o.ring,color:0xe6eeff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),L=new y(h(new d(3,3)),I);L.rotation.x=-Math.PI/2,L.position.set(r.x,.25,r.z),L.visible=!1,u.add(L);let R=g(ue(0xe8f2ff,6065407,{speed:3.6,stretch:2.2,softness:1.5,opacityScale:.85})),et=new y(h(new te(3.8,2.4,16.5,18,1,!0)),R);et.position.set(r.x,7.6,r.z),et.visible=!1,u.add(et);let z=h(new n(.35,0)),B=g(new ae({color:0x9ea2b8,emissive:2503782,emissiveIntensity:.28,roughness:.88,metalness:.08})),V=new re(z,B,52);V.frustumCulled=!1,V.visible=!1,u.add(V);let tt=Array.from({length:52},(e,t)=>{let n=t<22;return{isRim:n,a:t/(n?22:30)*Math.PI*2+s()*.4,r:n?2.55+s()*1.15:1.2+s()*4.8,baseY:n?.16:.85+s()*3.8,scale:n?.9+s()*1.1:.34+s()*.58,phase:s()*Math.PI*2,speed:.45+s()*.85}}),H=h(new f(.09,0)),nt=g(new v({color:0xd4e6ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),U=new re(H,nt,42);U.frustumCulled=!1,U.visible=!1,u.add(U);let W=!0,G=0,K=`carica`,rt=0,q=!1,it=e=>{if(!W)return;G+=e;let t=ce(G,N);if(K=t.phase,rt=t.progress,T.uniforms.uTime.value=G,R.uniforms.uTime.value=G,K===`carica`){let e=rt;b.visible=!0,b.rotation.z=G*1.6,b.scale.setScalar(.3+oe(e)*.95),_.opacity=k(e*1.45)*.94,S.visible=!0,S.position.set(r.x+1.7,13.4,r.z-2),S.scale.setScalar(.3+D(e)*.72),S.rotation.y=G*.45,w.visible=!0,w.position.copy(S.position),w.scale.setScalar(4.2+e*4.8),C.opacity=e*.85,i.skyTint.setHex(1580100),i.skyTintMix=Math.max(i.skyTintMix,e*.56)}else if(K===`viaggio`){let t=rt,n=O(t);S.visible=!0,S.position.set(ie.lerp(r.x+1.7,r.x,n),ie.lerp(13.4,.95,n),ie.lerp(r.z-2,r.z,n)),S.scale.setScalar(1),S.rotation.x+=e*1.6,w.visible=!0,w.position.copy(S.position),w.scale.setScalar(9),C.opacity=.92,E.visible=!0,E.position.set(S.position.x+.45,S.position.y+3.8,S.position.z-.55),E.rotation.z=-.22,E.rotation.x=.16,T.uniforms.uOpacity.value=(1-t*.15)*.96,_.opacity=(1-t)*.75}else if(K===`impatto`){let e=rt;q||(q=!0,i.gravityScale=.35,i.onShake(1.05,.82),i.onFlash(`#e6eeff`,.7)),b.visible=!1,E.visible=!1,S.visible=!0,S.position.set(r.x,.65-D(e)*.58,r.z),w.position.copy(S.position),w.scale.setScalar(8.4),C.opacity=.7,et.visible=!0,et.scale.set(.65+D(e)*.95,1,.65+D(e)*.95),R.uniforms.uOpacity.value=(1-e*.78)*.92,A.visible=!0,A.rotation.z=G*.75,A.scale.setScalar(.5+oe(e)*.65),le.opacity=k(e*1.4)*.72,F.visible=!0,F.scale.setScalar(.55+D(e)*.9),j.opacity=.98,L.visible=!0,L.scale.setScalar(1+D(e)*6.5),I.opacity=(1-e)*.98,V.visible=!0;let t=D(e);for(let e=0;e<52;e++){let n=tt[e],i=n.isRim?n.baseY+t*.45:n.baseY*t*1.6;M.position.set(r.x+Math.cos(n.a)*(n.r*(.45+.55*t)),i,r.z+Math.sin(n.a)*(n.r*(.45+.55*t))),M.rotation.set(G*n.speed+e,G*.6,0),M.scale.setScalar(n.scale),M.updateMatrix(),V.setMatrixAt(e,M.matrix)}V.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.set(r.x+1.85,D(e)*2.2,r.z+1.25),i.targetDummy.root.rotation.x=e*.65)}else{L.visible=!1,F.visible=!0,j.opacity=.78+Math.sin(G*2.2)*.14,et.visible=!0,et.scale.setScalar(1.05+Math.sin(G*1.4)*.05),R.uniforms.uOpacity.value=.32,A.visible=!0,A.rotation.z=G*.32,A.scale.setScalar(1.12),le.opacity=.68,S.visible=!0,S.position.set(r.x,.06,r.z),S.rotation.y+=e*.12,w.visible=!0,w.position.set(r.x,.9,r.z),w.scale.setScalar(8.2+Math.sin(G*1.8)*.65),C.opacity=.6,V.visible=!0;for(let e=0;e<52;e++){let t=tt[e],n=t.isRim?0:Math.sin(G*t.speed+t.phase)*.62,i=t.isRim?0:G*.12;M.position.set(r.x+Math.cos(t.a+i)*t.r,t.baseY+n,r.z+Math.sin(t.a+i)*t.r),M.rotation.set(G*.4*t.speed+e,G*.3,0),M.scale.setScalar(t.scale),M.updateMatrix(),V.setMatrixAt(e,M.matrix)}V.instanceMatrix.needsUpdate=!0,U.visible=!0,nt.opacity=.88;for(let e=0;e<42;e++){let t=(G*.34+e*.17)%1,n=e*2.39996+G*.28,i=1.4+e%6*.85;M.position.set(r.x+Math.cos(n)*i,t*7.8,r.z+Math.sin(n)*i),M.scale.setScalar(Math.sin(t*Math.PI)*1.4),M.rotation.set(G,G*.7,0),M.updateMatrix(),U.setMatrixAt(e,M.matrix)}U.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=2.15+Math.sin(G*1.2)*.42)}},at=()=>{G=0,K=`carica`,rt=0,q=!1,W=!1,b.visible=!1,S.visible=!1,w.visible=!1,E.visible=!1,A.visible=!1,F.visible=!1,L.visible=!1,et.visible=!1,V.visible=!1,U.visible=!1};return{id:`caduta-luna`,label:`Caduta Luna`,shortLabel:`Luna`,accent:`#a9bfff`,drawCallBudget:P,get phase(){return K},get phaseProgress(){return rt},get active(){return W},get elapsed(){return G},update:it,reset:at,dispose:()=>{at(),e.remove(u),ne.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`mare-celeste`,index:3,label:`Mare Celeste`,shortLabel:`Mare`,summary:`Oceano sopra l’arena crolla e allaga la pedana`,accent:`#4ad4ff`,createEffect:function(e,t){let{arenaRadius:n,arenaState:r}=t,i=r.sharedTextures,a=se(3003),o=new ee;o.name=`Magic_MareCeleste`,e.add(o);let c=[],u=[],ne=e=>(c.push(e),e),p=e=>(u.push(e),e),m=p(j(i.water)),h=new y(ne(new d((n+1.2)*2,(n+1.2)*2,22,22)),m);h.rotation.x=Math.PI/2,h.position.y=8.4,h.visible=!1,o.add(h);let g=p(new v({map:i.ring,color:0xc2f6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),_=new y(ne(new d(13.2,13.2)),g);_.rotation.x=-Math.PI/2,_.position.y=8.25,_.visible=!1,o.add(_);let b=p(A(749496,0xe8fdff)),x=new y(ne(new te(n*.94,n*.98,9.6,36,1,!0)),b);x.position.y=4.6,x.visible=!1,o.add(x);let S=ne(new l(.88,5.2,12,1,!0));S.translate(0,2.6,0);let C=p(A(2668784,0xf2ffff)),w=new re(S,C,12);w.frustumCulled=!1,w.visible=!1,o.add(w);let ae=p(new v({map:i.ring,color:0xe6fcff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),T=new y(ne(new d(4.4,4.4)),ae);T.rotation.x=-Math.PI/2,T.position.y=.42,T.visible=!1,o.add(T);let E=ne(new f(.12,0)),le=p(new v({color:9170687,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),ue=new re(E,le,68);ue.frustumCulled=!1,ue.visible=!1,o.add(ue);let de=Array.from({length:68},()=>({a:a()*Math.PI*2,r:a()*(n-.25),hOff:a()*6.5,speed:.7+a()*1.1,scale:.55+a()*1.25})),M=p(j(i.water)),N=ne(new d((n-.08)*2,(n-.08)*2,28,28)),P=new y(N,M);P.rotation.x=-Math.PI/2,P.position.y=.4,P.visible=!1,o.add(P);let F=p(new v({color:0xf2fdff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),I=new y(ne(new s(n-.62,n-.12,42)),F);I.rotation.x=-Math.PI/2,I.position.y=.45,I.visible=!1,o.add(I);let L=p(new v({map:i.glow,color:3725567,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),R=new y(ne(new d(14,14)),L);R.rotation.x=-Math.PI/2,R.position.y=.48,R.visible=!1,o.add(R);let et=!0,z=0,B=`carica`,V=0,tt=!1,H=e=>{if(!et)return;z+=e;let t=ce(z,ot);if(B=t.phase,V=t.progress,m.uniforms.uTime.value=z,M.uniforms.uTime.value=z,b.uniforms.uTime.value=z,C.uniforms.uTime.value=z,i.water.offset.x=z*.14%1,i.water.offset.y=z*.09%1,B===`carica`){let e=V;h.visible=!0,h.scale.setScalar(.25+oe(e)*.78),h.position.y=8.4+Math.sin(z*3)*.14,m.uniforms.uOpacity.value=k(e*1.4)*.9,_.visible=!0,_.rotation.z=-z*1.3,_.scale.setScalar(.35+D(e)*.75),g.opacity=k(e*1.35)*.85,r.skyTint.setHex(1458798),r.skyTintMix=Math.max(r.skyTintMix,e*.45)}else if(B===`viaggio`){let e=V,t=O(e);h.visible=!0,h.position.y=ie.lerp(8.4,.8,t),m.uniforms.uOpacity.value=.95,g.opacity=(1-e)*.82,x.visible=!0,x.scale.set(1,.3+e*.9,1),x.position.y=ie.lerp(7.2,3.4,t),b.uniforms.uOpacity.value=.88,ue.visible=!0,le.opacity=.85;let n=h.position.y;for(let e=0;e<68;e++){let t=de[e],r=(z*(1.2+t.speed*.5)+t.hOff*.17)%1,i=ie.lerp(Math.max(1.2,n-.35),.35,r);J.position.set(Math.cos(t.a)*t.r,i,Math.sin(t.a)*t.r),J.scale.set(t.scale*.28,t.scale*3.1,t.scale*.28),J.rotation.set(0,0,0),J.updateMatrix(),ue.setMatrixAt(e,J.matrix)}ue.instanceMatrix.needsUpdate=!0}else if(B===`impatto`){let e=V;tt||(tt=!0,r.onShake(.85,.65),r.onFlash(`#aef8ff`,.6)),h.visible=!1,_.visible=!1;let t=(1-e)*.85;b.uniforms.uOpacity.value=t,x.visible=t>.01,w.visible=!0;let i=Math.sin(e*Math.PI)*1.55;C.uniforms.uOpacity.value=(1-e*.45)*.95;for(let e=0;e<12;e++){let t=e/12*Math.PI*2,r=n-.85;J.position.set(Math.cos(t)*r,.25,Math.sin(t)*r),J.rotation.set(0,-t,-.22),J.scale.set(.95,Math.max(.05,i),.95),J.updateMatrix(),w.setMatrixAt(e,J.matrix)}w.instanceMatrix.needsUpdate=!0,T.visible=!0,T.scale.setScalar(1+D(e)*3.4),ae.opacity=(1-e)*.98,P.visible=!0,P.position.y=.1+D(e)*.34,M.uniforms.uOpacity.value=k(e*1.6)*.86,I.visible=!0,F.opacity=k(e*1.5)*.82,R.visible=!0,L.opacity=k(e*1.5)*.28,ue.visible=!0,le.opacity=(1-e*.4)*.92;for(let t=0;t<68;t++){let n=de[t],r=Math.sin(e*Math.PI)*(2.2+n.speed*2.1);J.position.set(Math.cos(n.a)*(n.r*(.82+e*.22)),.42+r,Math.sin(n.a)*(n.r*(.82+e*.22))),J.scale.setScalar(n.scale),J.updateMatrix(),ue.setMatrixAt(t,J.matrix)}ue.instanceMatrix.needsUpdate=!0}else{T.visible=!1,x.visible=!1,w.visible=!1,P.visible=!0,P.position.y=.42+Math.sin(z*2)*.05,M.uniforms.uOpacity.value=.84,I.visible=!0,I.position.y=P.position.y+.06,F.opacity=.56+Math.sin(z*2.8)*.18,R.visible=!0,L.opacity=.2+Math.sin(z*1.9)*.06,ue.visible=!0,le.opacity=.54;for(let e=0;e<68;e++){let t=de[e],n=Math.abs(Math.sin(z*t.speed*1.8+t.hOff))*.36;J.position.set(Math.cos(t.a+z*.06)*t.r,P.position.y+n,Math.sin(t.a+z*.06)*t.r),J.scale.setScalar(t.scale*.36),J.updateMatrix(),ue.setMatrixAt(e,J.matrix)}ue.instanceMatrix.needsUpdate=!0,r.targetDummy&&(r.targetDummy.root.position.y=.34+Math.sin(z*2.3)*.12,r.targetDummy.root.rotation.z=Math.sin(z*1.6)*.14)}},nt=()=>{z=0,B=`carica`,V=0,tt=!1,et=!1,h.visible=!1,_.visible=!1,x.visible=!1,w.visible=!1,T.visible=!1,ue.visible=!1,P.visible=!1,I.visible=!1,R.visible=!1};return{id:`mare-celeste`,label:`Mare Celeste`,shortLabel:`Mare`,accent:`#4ad4ff`,drawCallBudget:st,get phase(){return B},get phaseProgress(){return V},get active(){return et},get elapsed(){return z},update:H,reset:nt,dispose:()=>{nt(),e.remove(o),c.forEach(e=>e.dispose()),u.forEach(e=>e.dispose())}}}},{id:`foresta-primordiale`,index:4,label:`Foresta Primordiale`,shortLabel:`Foresta`,summary:`Radici e alberi spaccano l’arena e imprigionano il bersaglio`,accent:`#6ee062`,createEffect:function(r,i){let{targetPos:a,arenaState:o}=i,s=o.sharedTextures,c=se(4004),l=new ee;l.name=`Magic_ForestaPrimordiale`,r.add(l);let u=[],ne=[],f=[],p=e=>(u.push(e),e),m=e=>(ne.push(e),e),C=e=>(f.push(e),e.frustumCulled=!1,e.instanceMatrix.setUsage(h),e.visible=!1,l.add(e),e),T=new _(a.x,0,a.z-2.75),E=m(new v({map:s.ring,color:9305970,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),O=new y(p(new d(8.4,8.4)),E);O.rotation.x=-Math.PI/2,O.position.set(a.x,.05,a.z),O.visible=!1,l.add(O);let le=m(new v({map:s.crack,color:7667550,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),de=new y(p(new d(13.2,13.2)),le);de.rotation.x=-Math.PI/2,de.position.set(a.x,.04,a.z-.7),de.visible=!1,l.add(de);let A=m(new ae({vertexColors:!0,roughness:.94,metalness:0,flatShading:!0})),j=[],M=[],N=[];j.push(H([new _(0,-.9,0),new _(.2,2.1,.18),new _(-.14,4.6,.62),new _(.24,7,1.18),new _(.04,8.9,1.78),new _(-.12,10.3,2.25)],1.72,.42,9,12,W,K,1.3));for(let[e,t,n,r]of[[.95,2.6,.55,.62],[-.85,4.4,.75,.5],[.7,6.3,1.15,.42],[-.55,1.2,-.7,.72]]){let i=new w(r,0);i.scale(1,1.35,1),i.translate(e,t,n),j.push(U(i,4993048))}[[-.36,1,5.4],[.38,1,5.2],[-1,.42,4.3],[1,.38,4.5],[-.92,-.55,3.9],[.95,-.5,4.1],[-.25,-1,3.6],[.3,-1,3.8]].forEach(([e,t,n],r)=>{let i=1/Math.hypot(e,t),a=e*i,o=t*i,s=(c()-.5)*.7;j.push(H([new _(a*.55,1.75,o*.55),new _(a*n*.34-o*s*.4,.62,o*n*.34+a*s*.4),new _(a*n*.68-o*s,.16,o*n*.68+a*s),new _(a*n,.52,o*n)],.62,.09,7,9,G,rt,2.1+r))}),[[6,-1,.55,5.2,2],[6.5,1,.5,5.4,2.2],[7.1,-.85,-.35,4.6,2.4],[7.6,.9,-.3,4.8,2.5],[8.2,-.45,.95,4.4,2.3],[8.6,.5,.9,4.2,2.4],[9.2,-.15,-.7,3.6,2.1],[9.6,.2,.45,3.2,1.9]].forEach(([e,t,n,r,i],a)=>{let o=1/Math.hypot(t,n),s=t*o,ee=n*o,l=.1*Math.sin(e),u=.35+e*.16,d=new _(l+s*r*.52,e+i*.42,u+ee*r*.52),te=new _(l+s*r,e+i,u+ee*r);M.push(te),j.push(H([new _(l,e,u),d,te],.44-a*.02,.07,7,8,G,K,4.2+a));let ne=new _(d.x+s*1.5+(c()-.5),d.y+1.7,d.z+ee*1.5);if(M.push(ne),j.push(H([d.clone(),ne],.16,.04,5,5,K,rt,7.7+a)),n>.4){let e=2.2+c()*1.4,t=new _(d.x+(c()-.5)*.5,d.y-e,d.z+.3);N.push(t),j.push(H([d.clone(),new _(d.x+.18,d.y-e*.55,d.z+.12),t],.055,.025,5,6,rt,rt,9.1+a))}});let P=new y(p(nt(j)),A);P.position.copy(T),P.visible=!1,l.add(P);let F=m(new ae({vertexColors:!0,emissive:3124794,emissiveIntensity:.55,roughness:.85,metalness:.04,flatShading:!0})),I=[];for(let e=0;e<4;e++){let t=e/4*Math.PI*2,n=[];for(let e=0;e<=14;e++){let r=e/14,i=t+r*Math.PI*4.3,a=ie.lerp(1.02,.7,r);n.push(new _(Math.cos(i)*a,-.15+r*3,Math.sin(i)*a))}I.push(H(n,.2,.075,6,28,W,rt,12+e))}for(let[e,t,n,r]of[[.78,.92,.125,.1],[1.82,.82,.11,-.08]]){let i=new g(t,n,6,22);i.rotateX(Math.PI/2+r),i.translate(0,e,0),I.push(U(i,4993048))}for(let e=0;e<5;e++){let t=e/5*Math.PI*2+.35,n=Math.cos(t),r=Math.sin(t);I.push(H([new _(n*1.3,-.2,r*1.3),new _(n*1.02,1.5,r*1.02),new _(n*.55,2.75,r*.55),new _(n*.12,3.3,r*.12)],.17,.045,6,10,G,rt,17+e))}let L=new y(p(nt(I)),F);L.position.set(a.x,0,a.z),L.visible=!1,l.add(L);let R=p(nt([H([new _(0,-.4,0),new _(.12,1.7,.05),new _(-.06,3.3,.12)],.34,.13,7,7,W,K,21),H([new _(0,2.3,.08),new _(-.95,3.35,.3)],.13,.04,5,4,G,rt,22),H([new _(0,2.7,.1),new _(.9,3.8,-.15)],.12,.04,5,4,G,rt,23)])),et=[2.75,2.25,1.72,1.25,.78,.3,-.25,-.85,-1.45,-2.05,-2.6,3.1].map((e,t)=>{let n=4.3+c()*2.9,r=Math.sin(e)*n,i=-Math.cos(e)*n*.82-.6;i>2.6&&Math.abs(r)<3.4&&(r=Math.sign(r||1)*(3.4+c())),i=Math.max(i,-6.4);let a=r<-3.2;return{x:r,z:i,scale:(.92+c()*.5)*(a?.78:1),rot:c()*Math.PI*2,delay:.12+t%6*.09+c()*.05}}),q=C(new re(R,A,et.length)),it=p(new w(1,1));{let e=it.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getX(t),r=e.getY(t),i=e.getZ(t),a=Math.sin(n*12.9898+r*78.233+i*37.719)*43758.5453,o=.88+(a-Math.floor(a))*.3;e.setXYZ(t,n*o,r*o*.72,i*o)}it.computeVertexNormals()}let at=m(new ae({color:0xffffff,roughness:.92,metalness:0,flatShading:!0,emissive:864016,emissiveIntensity:.5})),J=[],ot=[1989670,2783792,1526304,3507514,2190138,4889662];M.forEach((e,t)=>{J.push({pos:e.clone().add(T).add(new _(0,.55,0)),scale:1.55+c()*.95,rot:c()*Math.PI*2,delay:.25+t%5*.07,sway:1})});for(let e=0;e<20;e++){let e=c()*Math.PI*2,t=Math.sqrt(c());J.push({pos:new _(a.x+Math.cos(e)*t*5.9,9.3+(c()-.35)*1.8-t*1.15,a.z-.7+Math.sin(e)*t*3.4),scale:1.6+c()*1.05,rot:c()*Math.PI*2,delay:.3+t*.35,sway:1})}for(let e=0;e<7;e++)J.push({pos:new _(a.x+(c()-.5)*7.6,7.6+c()*1,a.z+.6+c()*2.2),scale:1.15+c()*.8,rot:c()*Math.PI*2,delay:.45+e*.05,sway:1});N.forEach((e,t)=>{J.push({pos:e.clone().add(T),scale:.42+c()*.22,rot:c()*Math.PI*2,delay:.55+t*.04,sway:1.6})}),et.forEach(e=>{for(let t=0;t<2;t++)J.push({pos:new _(a.x+e.x+(t===0?0:(c()-.5)*1.5),(t===0?3.85:3.25)*e.scale,a.z+e.z+(t===0?.1:(c()-.5)*1.2)),scale:(t===0?1.35:.95)*e.scale,rot:c()*Math.PI*2,delay:e.delay+.18+t*.08,sway:0})});let st=C(new re(it,at,J.length));J.forEach((e,t)=>{B.setHex(ot[t%ot.length]),B.offsetHSL((c()-.5)*.03,0,(c()-.5)*.05),st.setColorAt(t,B)}),st.instanceColor&&(st.instanceColor.needsUpdate=!0);let Y=p(new S(1.15,.24,.92)),ct=m(new ae({color:0xffffff,roughness:.95,flatShading:!0})),lt=[],X=(e,t,n,r,i)=>{for(let a=0;a<n;a++){let o=a/n*Math.PI*2+c()*.4,s=r+c()*(i-r);lt.push({x:e+Math.cos(o)*s,z:t+Math.sin(o)*s,angle:o,tilt:.45+c()*.65,scale:.8+c()*1.15,delay:c()*.25})}};X(T.x,T.z,13,1.7,3.1),X(a.x,a.z,9,1.25,2.15),X(a.x,a.z+1.4,6,2.6,4.2);let ut=C(new re(Y,ct,lt.length));lt.forEach((e,t)=>{B.setHex([0x9a8d76,8747622,0xb0a189,7825743][t%4]),ut.setColorAt(t,B)}),ut.instanceColor&&(ut.instanceColor.needsUpdate=!0);let dt=p(new n(.21,0)),Z=m(new ae({color:0xffffff,roughness:.96,flatShading:!0})),en=C(new re(dt,Z,44)),tn=Array.from({length:44},(e,t)=>{let n=t<44*.55,r=c()*Math.PI*2,i=n?1.2+c()*1.6:.7+c()*.9,o=1+c()*1.9;return B.setHex([7031850,9075294,5521439,0x9c8b6d][t%4]),en.setColorAt(t,B),{ox:(n?T.x:a.x)+Math.cos(r)*i,oz:(n?T.z:a.z)+Math.sin(r)*i,vx:Math.cos(r)*o,vz:Math.sin(r)*o,vy:2.6+c()*2.8,scale:.55+c()*1.25,spin:3+c()*6,delay:c()*.16}});en.instanceColor&&(en.instanceColor.needsUpdate=!0);let nn=m(ue(0xeaffc4,5234780,{speed:1.15,stretch:1.2,softness:1.25,opacityScale:.42})),Q=[];for(let[e,t,n,r,i,o]of[[a.x-.6,a.z+.4,-.16,.05,.85,2.5],[a.x+2.9,a.z+1.8,-.24,-.08,.55,1.7],[a.x-3.4,a.z+2.4,-.12,.14,.5,1.55],[a.x+.9,a.z-2.2,-.2,-.16,.65,1.9]]){let a=new te(i,o,12.5,12,1,!0);a.rotateZ(n),a.rotateX(r),a.translate(e,5.6,t),Q.push(U(a,0xffffff))}let rn=new y(p(nt(Q)),nn);rn.visible=!1,l.add(rn);let an=p(new d(.34,.34)),on=m(new v({map:s.leaf,transparent:!0,opacity:0,side:2,depthWrite:!1})),sn=C(new re(an,on,66)),cn=Array.from({length:66},()=>({x:(c()-.5)*11,z:(c()-.5)*7.5,phase:c(),speed:.1+c()*.09,scale:.75+c()*.7})),ln=new Float32Array(252),un=p(new b),dn=new e(ln,3);dn.setUsage(h),un.setAttribute(`position`,dn);let er=m(new x({map:s.glow,color:0xb6ff8f,size:.34,transparent:!0,opacity:0,depthWrite:!1,blending:2,sizeAttenuation:!0,toneMapped:!1})),tr=new t(un,er);tr.frustumCulled=!1,tr.visible=!1,l.add(tr);let nr=Array.from({length:84},()=>({angle:c()*Math.PI*2,radius:.6+c()*5.6,phase:c(),speed:.07+c()*.1,drift:.25+c()*.6})),rr=m(new v({map:s.ring,color:0xc9ffa8,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),ir=new y(p(new d(3.2,3.2)),rr);ir.rotation.x=-Math.PI/2,ir.position.set(a.x,.16,a.z-.8),ir.visible=!1,l.add(ir);let ar=!0,$=0,or=`carica`,sr=0,cr=!1,lr=!1,ur=e=>{if(!ar)return;$+=e;let t=ce($,V);or=t.phase,sr=t.progress,nn.uniforms.uTime.value=$;let n=k(($-V.chargeEnd)/.62),r=D(n),i=k(($-.98)/.55),s=n>=1?Math.sin(($-1.44)*5.2)*Math.exp(-($-1.44)*2.6):0;if(or===`carica`){let e=sr;O.visible=!0,O.rotation.z=$*1.5,O.scale.setScalar(.25+oe(e)*1),E.opacity=k(e*1.5)*.95,de.visible=!0,de.scale.setScalar(.3+D(e)*.48),le.opacity=.25+e*.65,o.onShake(.05+e*.1,.2)}else de.visible=!0,de.scale.setScalar(.78+r*.3),le.opacity=or===`conseguenze`?.55+Math.sin($*2.1)*.13:.92,O.visible=or!==`conseguenze`,O.visible&&(O.rotation.z=$*1.5,O.scale.setScalar(1.25+r*.55),E.opacity=or===`viaggio`?.75:(1-sr)*.7);if(n>0){cr||(cr=!0,o.onShake(.55,.5)),P.visible=!0;let e=oe(n);P.scale.set(.62+r*.38,Math.max(.02,e),.62+r*.38),P.position.y=-1.5*(1-r),P.rotation.z=s*.035+Math.sin($*.7)*.006*r,P.rotation.x=s*.02}if(i>0){L.visible=!0;let e=ie.lerp(1.3,1,D(i)),t=or===`conseguenze`?1+Math.sin($*2.6)*.022:1;L.scale.set(e*t,Math.max(.03,oe(i)),e*t),L.rotation.y=(1-D(i))*1.15+$*.045*i,F.emissiveIntensity=.5+i*.35+Math.sin($*3.4)*.16}if($>.95){q.visible=!0;for(let e=0;e<et.length;e++){let t=et[e],n=oe(k(($-.95-t.delay)/.55));z.position.set(a.x+t.x,0,a.z+t.z),z.rotation.set(0,t.rot,0),z.scale.set(t.scale,Math.max(.01,n*t.scale),t.scale),z.updateMatrix(),q.setMatrixAt(e,z.matrix)}q.instanceMatrix.needsUpdate=!0}if(n>.08){st.visible=!0;let e=1+Math.sin($*1.15)*.018;for(let t=0;t<J.length;t++){let n=J[t],i=oe(k(($-V.chargeEnd-n.delay)/.5)),a=Math.max(.001,i*n.scale*(n.sway>0?e:1));z.position.copy(n.pos),n.sway>0&&(z.position.x+=Math.sin($*.7+n.rot)*.09*n.sway*r,z.position.y+=Math.sin($*.9+n.rot*2)*.05*n.sway),z.rotation.set(0,n.rot+$*.02*n.sway,0),z.scale.set(a,a*.82,a),z.updateMatrix(),st.setMatrixAt(t,z.matrix)}st.instanceMatrix.needsUpdate=!0}if(n>0){ut.visible=!0;for(let e=0;e<lt.length;e++){let t=lt[e],r=oe(k((n-t.delay)/Math.max(.2,1-t.delay)));z.position.set(t.x+Math.cos(t.angle)*r*.22,.05+Math.sin(t.tilt*r)*.42*t.scale,t.z+Math.sin(t.angle)*r*.22),z.rotation.set(Math.sin(t.angle)*t.tilt*r,-t.angle,-Math.cos(t.angle)*t.tilt*r),z.scale.setScalar(t.scale),z.updateMatrix(),ut.setMatrixAt(e,z.matrix)}ut.instanceMatrix.needsUpdate=!0}if($>.9){en.visible=!0;for(let e=0;e<44;e++){let t=tn[e],n=Math.max(0,$-.9-t.delay),r=2*t.vy/9.8,i=Math.min(n,r);z.position.set(t.ox+t.vx*i,Math.max(.1*t.scale,t.vy*n-4.9*n*n),t.oz+t.vz*i),z.rotation.set(i*t.spin+e,i*t.spin*.7,e*1.3),z.scale.setScalar(t.scale),z.updateMatrix(),en.setMatrixAt(e,z.matrix)}en.instanceMatrix.needsUpdate=!0}if($>1.25){rn.visible=!0;let e=k(($-1.25)/.5);nn.uniforms.uOpacity.value=e*(or===`conseguenze`?.72+Math.sin($*1.3)*.13:.9),o.skyTint.setHex(1919526),o.skyTintMix=Math.max(o.skyTintMix,e*.42)}if($>1.3){sn.visible=!0,on.opacity=k(($-1.3)/.6)*.94;for(let e=0;e<66;e++){let t=cn[e],n=(t.phase+$*t.speed)%1;z.position.set(a.x+t.x+Math.sin($*1.4+e*2.1)*.55,8.8*(1-n)+.3,a.z+t.z+Math.cos($*1.1+e*1.7)*.4),z.rotation.set($*2.1+e,$*1.5+e*.6,$*1.2),z.scale.setScalar(t.scale),z.updateMatrix(),sn.setMatrixAt(e,z.matrix)}sn.instanceMatrix.needsUpdate=!0}tr.visible=!0,er.opacity=k($/.9)*.85;for(let e=0;e<84;e++){let t=nr[e],n=(t.phase+$*t.speed)%1,i=t.angle+$*t.drift*.35;ln[e*3]=a.x+Math.cos(i)*t.radius,ln[e*3+1]=.25+n*(2.2+r*4.6),ln[e*3+2]=a.z-.6+Math.sin(i)*t.radius*.82}if(un.getAttribute(`position`).needsUpdate=!0,or===`impatto`){lr||(lr=!0,o.onShake(.88,.6),o.onFlash(`#b4ff9c`,.5)),ir.visible=!0;let e=sr;ir.scale.setScalar(.6+D(e)*3.4),rr.opacity=(1-e)*.85}else ir.visible=!1;if(o.targetDummy){let e=D(i);o.targetDummy.root.position.y=e*.26+(or===`conseguenze`?Math.sin($*1.7)*.03:0),o.targetDummy.root.rotation.z=or===`impatto`?Math.sin(sr*Math.PI*3)*.13*e:Math.sin($*2.3)*.045*e,o.targetDummy.root.rotation.x=Math.sin($*1.9+1)*.035*e}},dr=()=>{$=0,or=`carica`,sr=0,cr=!1,lr=!1,ar=!1,O.visible=!1,de.visible=!1,P.visible=!1,L.visible=!1,q.visible=!1,st.visible=!1,ut.visible=!1,en.visible=!1,rn.visible=!1,sn.visible=!1,tr.visible=!1,ir.visible=!1,o.targetDummy&&(o.targetDummy.root.position.y=0,o.targetDummy.root.rotation.set(0,0,0))};return{id:`foresta-primordiale`,label:`Foresta Primordiale`,shortLabel:`Foresta`,accent:`#6ee062`,drawCallBudget:tt,get phase(){return or},get phaseProgress(){return sr},get active(){return ar},get elapsed(){return $},update:ur,reset:dr,dispose:()=>{dr(),r.remove(l),f.forEach(e=>e.dispose()),u.forEach(e=>e.dispose()),ne.forEach(e=>e.dispose())}}}},{id:`sole-nero`,index:5,label:`Sole Nero`,shortLabel:`Sole Nero`,summary:`Eclissi totale, lance d’ombra e fuoco potenziato`,accent:`#ff702e`,createEffect:function(e,t){let{targetPos:n,arenaRadius:r,arenaState:i}=t,a=i.sharedTextures,o=se(5005),s=new ee;s.name=`Magic_SoleNero`,e.add(s);let c=[],u=[],p=e=>(c.push(e),e),h=e=>(u.push(e),e),g=h(new v({color:196870})),_=new y(p(new m(2.05,24,18)),g);_.position.set(n.x,7.6,n.z+2.6),_.visible=!1,s.add(_);let b=h(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),x=new y(p(new d(11.6,11.6)),b);x.position.set(n.x,7.6,n.z+2.5),x.rotation.y=Math.PI/2,x.visible=!1,s.add(x);let S=h(new v({map:a.ring,color:0xffc066,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),C=new y(p(new d(5.6,5.6)),S);C.position.set(n.x,7.6,n.z+2.7),C.rotation.order=`YZX`,C.rotation.y=Math.PI/2,C.visible=!1,s.add(C);let ie=p(new l(.28,4.8,5));ie.translate(0,2.4,0);let w=h(new ae({color:1706018,emissive:8524854,emissiveIntensity:.68,roughness:.24,metalness:.72})),T=new re(ie,w,26);T.frustumCulled=!1,T.visible=!1,s.add(T);let E=Array.from({length:26},(e,t)=>({a:t/26*Math.PI*2+(o()-.5)*.16,rad:t<10?.95+o()*.65:2.15+o()*2.25,inwardTilt:.2+o()*.3,scale:.68+o()*.72})),O=p(new l(.95,7,12,5,!0));O.translate(0,3.5,0);let A=h(de(0xffe08a,0xff4c12,8128544,4.6)),j=new re(O,A,8);j.frustumCulled=!1,j.visible=!1,s.add(j);let M=h(new v({map:a.glow,color:5113370,transparent:!0,opacity:0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-1})),N=new y(p(new d(11.4,11.4)),M);N.rotation.x=-Math.PI/2,N.position.set(n.x,.04,n.z),N.visible=!1,s.add(N);let P=h(new v({map:a.crack,color:0xff561c,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),F=new y(p(new d(10.6,10.6)),P);F.rotation.x=-Math.PI/2,F.position.set(n.x,.045,n.z),F.visible=!1,s.add(F);let I=h(new v({map:a.ring,color:0xff8028,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),L=new y(p(new d(3.2,3.2)),I);L.rotation.x=-Math.PI/2,L.position.set(n.x,.25,n.z),L.visible=!1,s.add(L);let R=p(new f(.075,0)),et=h(new v({color:0xff9a36,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),z=new re(R,et,56);z.frustumCulled=!1,z.visible=!1,s.add(z);let B=h(ue(0xffb454,0xd8182a,{speed:6,stretch:2.6,softness:1.4,opacityScale:.95})),V=new y(p(new te(.75,2.35,10.8,16,1,!0)),B);V.position.set(n.x,4.8,n.z),V.visible=!1,s.add(V);let tt=!0,H=0,nt=`carica`,U=0,W=!1,G=e=>{if(!tt)return;H+=e;let t=ce(H,ut);if(nt=t.phase,U=t.progress,b.uniforms.uTime.value=H,A.uniforms.uTime.value=H,B.uniforms.uTime.value=H,nt===`carica`){let e=U;_.visible=!0,_.scale.setScalar(.2+oe(e)*.85),x.visible=!0,x.scale.setScalar(.35+D(e)*.72),b.uniforms.uOpacity.value=k(e*1.5),C.visible=!0,C.rotation.z=H*1.8,C.scale.setScalar(.25+oe(e)*.85),S.opacity=e*.92,i.skyTint.setHex(1443090),i.skyTintMix=Math.max(i.skyTintMix,e*.78),N.visible=!0,M.opacity=e*.65,N.scale.setScalar(.35+e*.68)}else if(nt===`viaggio`){let e=U;_.visible=!0,_.scale.setScalar(1),x.visible=!0,x.scale.setScalar(1.06+Math.sin(H*8)*.04),b.uniforms.uOpacity.value=1,C.rotation.z=H*2.4,T.visible=!0;let t=D(e);for(let e=0;e<26;e++){let r=E[e],i=n.x+Math.cos(r.a)*r.rad,a=n.z+Math.sin(r.a)*r.rad;X.position.set(i,-.4+t*.35,a),X.rotation.set(-Math.sin(r.a)*r.inwardTilt,0,Math.cos(r.a)*r.inwardTilt),X.scale.set(r.scale*.92,Math.max(.05,t*r.scale),r.scale*.92),X.updateMatrix(),T.setMatrixAt(e,X.matrix)}T.instanceMatrix.needsUpdate=!0,F.visible=!0,P.opacity=e*.85}else if(nt===`impatto`){let e=U;W||(W=!0,i.fireBoost=2.65,i.onShake(.92,.72),i.onFlash(`#ff6622`,.62)),V.visible=!0,V.scale.set(1.25-e*.72,1,1.25-e*.72),B.uniforms.uOpacity.value=(1-e)*.96,L.visible=!0,L.scale.setScalar(1+D(e)*5.6),I.opacity=(1-e)*.98,F.visible=!0,P.opacity=.95,M.opacity=.84,i.skyTint.setHex(1180687),i.skyTintMix=.84,j.visible=!0,A.uniforms.uOpacity.value=k(e*1.6)*.98;for(let t=0;t<8;t++){let n=t/8*Math.PI*2+.35,i=r-1.15,a=.88+Math.sin(H*9+t*1.7)*.22;X.position.set(Math.cos(n)*i,0,Math.sin(n)*i),X.rotation.set(0,n,0),X.scale.set(1,oe(e)*a,1),X.updateMatrix(),j.setMatrixAt(t,X.matrix)}j.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.rotation.x=-D(e)*.42,i.targetDummy.root.position.y=Math.sin(e*Math.PI)*.78),z.visible=!0,et.opacity=.95;for(let e=0;e<56;e++){let t=(H*.65+e*.13)%1,r=e*2.39996,i=.9+e%7*.85;X.position.set(n.x+Math.cos(r)*i,t*7.8,n.z+Math.sin(r)*i),X.scale.setScalar(Math.sin(t*Math.PI)*1.55),X.rotation.set(H*3,H*2,0),X.updateMatrix(),z.setMatrixAt(e,X.matrix)}z.instanceMatrix.needsUpdate=!0}else{V.visible=!1,L.visible=!1,_.visible=!0,x.visible=!0,x.scale.setScalar(1.04+Math.sin(H*2.2)*.04),b.uniforms.uOpacity.value=1,C.visible=!0,C.rotation.z=H*.55,S.opacity=.75,F.visible=!0,P.opacity=.7+Math.sin(H*3)*.16,T.visible=!0;for(let e=0;e<26;e++){let t=E[e],r=n.x+Math.cos(t.a)*t.rad,i=n.z+Math.sin(t.a)*t.rad;X.position.set(r,-.08,i),X.rotation.set(-Math.sin(t.a)*t.inwardTilt,0,Math.cos(t.a)*t.inwardTilt),X.scale.set(t.scale*.94,t.scale,t.scale*.94),X.updateMatrix(),T.setMatrixAt(e,X.matrix)}T.instanceMatrix.needsUpdate=!0,j.visible=!0,A.uniforms.uOpacity.value=.82;for(let e=0;e<8;e++){let t=e/8*Math.PI*2+.35,n=r-1.15,i=.72+Math.sin(H*8+e*1.9)*.22;X.position.set(Math.cos(t)*n,0,Math.sin(t)*n),X.rotation.set(0,t,0),X.scale.set(.9,i,.9),X.updateMatrix(),j.setMatrixAt(e,X.matrix)}j.instanceMatrix.needsUpdate=!0,z.visible=!0,et.opacity=.9;for(let e=0;e<56;e++){let t=(H*.48+e*.13)%1,r=e*2.39996+H*.18,i=1+e%7*.85;X.position.set(n.x+Math.cos(r)*i,t*8.4,n.z+Math.sin(r)*i),X.scale.setScalar(Math.sin(t*Math.PI)*1.4),X.rotation.set(H*2,H,0),X.updateMatrix(),z.setMatrixAt(e,X.matrix)}z.instanceMatrix.needsUpdate=!0}},K=()=>{H=0,nt=`carica`,U=0,W=!1,tt=!1,_.visible=!1,x.visible=!1,C.visible=!1,T.visible=!1,j.visible=!1,N.visible=!1,F.visible=!1,L.visible=!1,z.visible=!1,V.visible=!1};return{id:`sole-nero`,label:`Sole Nero`,shortLabel:`Sole Nero`,accent:`#ff702e`,drawCallBudget:dt,get phase(){return nt},get phaseProgress(){return U},get active(){return tt},get elapsed(){return H},update:G,reset:K,dispose:()=>{K(),e.remove(s),c.forEach(e=>e.dispose()),u.forEach(e=>e.dispose())}}}},{id:`gravita-rovesciata`,index:6,label:`Gravità Rovesciata`,shortLabel:`Gravità`,summary:`Detriti e bersaglio sollevati, poi schianto devastante`,accent:`#c27bff`,createEffect:function(e,t){let{targetPos:n,arenaState:i}=t,a=i.sharedTextures,o=se(6006),s=new ee;s.name=`Magic_GravitaRovesciata`,e.add(s);let c=[],l=[],u=e=>(c.push(e),e),f=e=>(l.push(e),e),p=f(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),h=new y(u(new d(13.6,13.6)),p);h.rotation.x=-Math.PI/2,h.position.set(n.x,.055,n.z),h.visible=!1,s.add(h);let g=f(new v({map:a.ring,color:0xd08eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),_=new y(u(new d(6.8,6.8)),g);_.rotation.x=-Math.PI/2,_.position.set(n.x,.1,n.z),_.visible=!1,s.add(_);let b=f(ue(0xf2d8ff,9320703,{speed:-5.5,stretch:2.8,softness:1.5,opacityScale:.34})),x=new y(u(new te(4.6,3.2,12.8,20,1,!0)),b);x.position.set(n.x,6,n.z),x.visible=!1,s.add(x);let C=f(new v({map:a.ring,color:0xe6c8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new y(u(new d(5.6,5.6)),C);w.rotation.x=-Math.PI/2,w.position.set(n.x,.5,n.z),w.visible=!1,s.add(w);let T=new y(u(new d(7.2,7.2)),C);T.rotation.x=-Math.PI/2,T.position.set(n.x,7.4,n.z),T.visible=!1,s.add(T);let E=u(new S(.5,.38,.44)),de=f(new ae({color:0xbba88c,emissive:4988282,emissiveIntensity:.38,roughness:.85,metalness:.08})),A=new re(E,de,64);A.frustumCulled=!1,A.visible=!1,s.add(A);let j=Array.from({length:64},(e,t)=>({a:t/64*Math.PI*2+o()*.4,r:.8+o()*4.8,maxH:3.6+o()*4.4,scale:.52+o()*1.05,rotSpeed:(o()-.5)*5,phase:o()*Math.PI*2})),M=f(new v({map:a.crack,color:0xc27bff,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),N=new y(u(new d(11.4,11.4)),M);N.rotation.x=-Math.PI/2,N.position.set(n.x,.04,n.z),N.visible=!1,s.add(N);let P=u(new S(.07,1.85,.07)),F=f(new v({color:0xe8c8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),I=new re(P,F,38);I.frustumCulled=!1,I.visible=!1,s.add(I);let L=f(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uColor:{value:new r(0xc878ff)}},vertexShader:`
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
    `})),R=new y(u(new m(1.85,24,16,0,Math.PI*2,0,Math.PI/2)),L);R.position.set(n.x,0,n.z),R.visible=!1,s.add(R);let et=!0,z=0,B=`carica`,V=0,tt=!1,H=e=>{if(!et)return;z+=e;let t=ce(z,it);if(B=t.phase,V=t.progress,p.uniforms.uTime.value=z,b.uniforms.uTime.value=z,L.uniforms.uTime.value=z,B===`carica`){let e=V;h.visible=!0,p.uniforms.uOpacity.value=k(e*1.45),_.visible=!0,_.rotation.z=z*2.4,_.scale.setScalar(.3+oe(e)*1.45),g.opacity=k(e*1.5)*.92,I.visible=!0,F.opacity=e*.78;for(let e=0;e<38;e++){let t=(z*1.6+e*.23)%1,r=e*2.39996,i=1+e%6*.85;q.position.set(n.x+Math.cos(r)*i,t*7.2,n.z+Math.sin(r)*i),q.rotation.set(0,0,0),q.scale.setScalar(1),q.updateMatrix(),I.setMatrixAt(e,q.matrix)}I.instanceMatrix.needsUpdate=!0,i.skyTint.setHex(2625602),i.skyTintMix=Math.max(i.skyTintMix,e*.56)}else if(B===`viaggio`){let e=V;i.gravityScale=-1;let t=D(e);h.visible=!0,p.uniforms.uOpacity.value=.72,x.visible=!0,b.uniforms.uOpacity.value=.65+Math.sin(z*8)*.14,w.visible=!0,w.position.y=.5+t*6,w.rotation.z=-z*3.4,C.opacity=.95,T.visible=!0,T.rotation.z=z*2.8,A.visible=!1;for(let e=0;e<64;e++){let n=j[e];q.position.set(Math.cos(n.a+z*.2)*n.r,.22+t*n.maxH,Math.sin(n.a+z*.2)*n.r),q.rotation.set(z*n.rotSpeed,z*n.rotSpeed*.6,e),q.scale.setScalar(n.scale),q.updateMatrix(),A.setMatrixAt(e,q.matrix)}A.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=t*5.6,i.targetDummy.root.rotation.x=t*Math.PI*1.15,i.targetDummy.root.rotation.z=Math.sin(z*4.5)*.28),I.visible=!0,F.opacity=.92;for(let e=0;e<38;e++){let t=(z*2.4+e*.23)%1,r=e*2.39996,i=1+e%6*.85;q.position.set(n.x+Math.cos(r)*i,t*8.6,n.z+Math.sin(r)*i),q.scale.set(1.05,1.85,1.05),q.updateMatrix(),I.setMatrixAt(e,q.matrix)}I.instanceMatrix.needsUpdate=!0}else if(B===`impatto`){let e=V,t=O(Math.min(1,e*2.1)),n=k((e-.45)/.55);e>.42&&!tt&&(tt=!0,i.gravityScale=1,i.onShake(1.08,.78),i.onFlash(`#e4c0ff`,.68)),x.visible=e<.45,b.uniforms.uOpacity.value=(1-e*2.2)*.68,T.visible=!1,C.opacity=(1-e)*.75,g.opacity=(1-e)*.85,p.uniforms.uOpacity.value=(1-e*.55)*.9,A.visible=!1;for(let e=0;e<64;e++){let r=j[e],i=ie.lerp(.22+r.maxH,.18,t),a=n>0?Math.sin(n*Math.PI)*.78:0;q.position.set(Math.cos(r.a)*(r.r+n*.55),i+a,Math.sin(r.a)*(r.r+n*.55)),q.rotation.set(z*r.rotSpeed*(1-n*.8),z*.8,e),q.scale.setScalar(r.scale),q.updateMatrix(),A.setMatrixAt(e,q.matrix)}A.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=ie.lerp(5.6,0,t),i.targetDummy.root.rotation.x=ie.lerp(Math.PI*1.15,Math.PI*.48,t)),e>.42&&(R.visible=!0,R.scale.setScalar(.85+D(n)*4.2),L.uniforms.uOpacity.value=(1-n)*.96,N.visible=!0,N.scale.setScalar(.6+D(n)*.5),M.opacity=k(n*1.45)*.94)}else{R.visible=!1,x.visible=!1,w.visible=!1,T.visible=!1,_.visible=!1,h.visible=!0,p.uniforms.uOpacity.value=.42,N.visible=!0,M.opacity=.72+Math.sin(z*2.4)*.14,I.visible=!0,F.opacity=.42;for(let e=0;e<38;e++){let t=(z*.65+e*.23)%1,r=e*2.39996,i=1.2+e%6*.85;q.position.set(n.x+Math.cos(r)*i,t*5.8,n.z+Math.sin(r)*i),q.scale.set(.75,.75,.75),q.updateMatrix(),I.setMatrixAt(e,q.matrix)}I.instanceMatrix.needsUpdate=!0,A.visible=!1;for(let e=0;e<64;e++){let t=j[e],n=e%4==0?.68+Math.sin(z*1.6+t.phase)*.28:0;q.position.set(Math.cos(t.a)*(t.r+.55),.18+n,Math.sin(t.a)*(t.r+.55)),q.rotation.set(.3+e*.4,t.a,.2),q.scale.setScalar(t.scale),q.updateMatrix(),A.setMatrixAt(e,q.matrix)}A.instanceMatrix.needsUpdate=!0}},nt=()=>{z=0,B=`carica`,V=0,tt=!1,et=!1,h.visible=!1,_.visible=!1,x.visible=!1,w.visible=!1,T.visible=!1,A.visible=!1,N.visible=!1,I.visible=!1,R.visible=!1};return{id:`gravita-rovesciata`,label:`Gravità Rovesciata`,shortLabel:`Gravità`,accent:`#c27bff`,drawCallBudget:at,get phase(){return B},get phaseProgress(){return V},get active(){return et},get elapsed(){return z},update:H,reset:nt,dispose:()=>{nt(),e.remove(s),c.forEach(e=>e.dispose()),l.forEach(e=>e.dispose())}}}},{id:`drago-tempesta`,index:7,label:`Drago Tempesta`,shortLabel:`Drago`,summary:`Drago di fulmini attraversa l’arena con scarica finale`,accent:`#4cd8ff`,createEffect:function(e,t){let{casterPos:n,targetPos:s,arenaState:u}=t,f=(n.x+s.x)/2,p=(n.z+s.z)/2,m=u.sharedTextures,h=se(7007),g=new ee;g.name=`Magic_DragoTempesta`,e.add(g);let _=[],x=[],S=e=>(_.push(e),e),w=e=>(x.push(e),e),T=w(new v({map:m.ring,color:6479103,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),E=new y(S(new d(20.5,20.5)),T);E.rotation.x=-Math.PI/2,E.position.set(f,10.9,p),E.visible=!1,g.add(E);let O=new y(S(new d(13,13)),T);O.rotation.x=-Math.PI/2,O.position.set(f,9.7,p),O.visible=!1,g.add(O);let de={uTime:{value:0},uFlash:{value:0},uOpacity:{value:0}},A=w(new ne({transparent:!0,depthWrite:!1,side:2,uniforms:de,vertexShader:`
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
          float boltGlow = uFlash * (hotspot * (0.34 + (1.0 - n) * 1.6) + hotspot2 * (0.2 + (1.0 - n) * 1.0));
          col += vec3(0.55, 0.82, 1.38) * boltGlow;
          gl_FragColor = vec4(col, clamp(density * 1.6, 0.0, 0.98) * uOpacity);
        }
      `})),j=e=>{let t=[],n=[],r=[],a=new C,s=new o;e.forEach((e,i)=>{let o=new d(e.w,e.h);s.set(e.rot[0],e.rot[1],e.rot[2]),a.makeRotationFromEuler(s),a.setPosition(e.pos[0],e.pos[1],e.pos[2]),o.applyMatrix4(a);let ee=o.getAttribute(`position`),c=o.getAttribute(`uv`);for(let e=0;e<ee.count;e++)t.push(ee.getX(e),ee.getY(e),ee.getZ(e)),n.push(c.getX(e),c.getY(e));let l=o.getIndex();for(let e=0;e<l.count;e++)r.push(l.getX(e)+i*4);o.dispose()});let ee=new b;return ee.setAttribute(`position`,new i(t,3)),ee.setAttribute(`uv`,new i(n,2)),ee.setIndex(r),S(ee)},M=[];for(let e=0;e<6;e++)M.push({w:27-Math.abs(e-2.5)*1.6,h:27-Math.abs(e-2.5)*1.6,pos:[f-1.4+Math.cos(e*1.7)*1.3,8.15+e*.52,p+Math.sin(e*1.7)*1],rot:[-Math.PI/2+(e-2.5)*.15,0,e*1.05]});for(let e=0;e<5;e++)M.push({w:27,h:8.2,pos:[f-5.4+e*2.2,10.1+e%2*.55,p+(e-2)*1.5],rot:[(e-2)*.07,Math.PI/2+(e-2)*.22,0]});for(let e=0;e<3;e++)M.push({w:14.5-e*1.8,h:14.5-e*1.8,pos:[s.x+Math.cos(e*2.2)*.8,7.9+e*.58,s.z+Math.sin(e*2.2)*.7],rot:[-Math.PI/2+(e-1)*.22,0,e*1.4]});let N=new y(j(M),A);N.frustumCulled=!1,N.visible=!1,N.renderOrder=1,g.add(N);let P=(e,t=0,n=1)=>{if(N.visible=e>.02,!N.visible)return;de.uTime.value=Q,de.uOpacity.value=Math.min(1,e*1.18);let r=n*(1+t*.07);N.scale.set(r,1,r),N.rotation.y=Q*.05*(1+t*1.8);let i=Math.max(0,Math.sin(Q*16.5)*Math.sin(Q*4.3+.6)),a=+(Math.sin(Q*26+1.2)>.6),o=Math.min(1,e/.85);de.uFlash.value=Math.min(1.25,Math.max(i*1.3,a))*o*(.75+t*.45)},z=S(new te(.36,.44,.96,7));z.rotateX(Math.PI/2);let B=w(new ne({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:.96}},vertexShader:`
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
    `})),V=new re(z,B,56),tt=new r;for(let e=0;e<56;e++){let t=e/55;t<.22?tt.setHex(0xf2feff).lerp(new r(4972799),t/.22):t<.65?tt.setHex(4972799).lerp(new r(2059263),(t-.22)/.43):tt.setHex(2059263).lerp(new r(7022832),(t-.65)/.35),V.setColorAt(e,tt)}V.instanceColor&&(V.instanceColor.needsUpdate=!0),V.frustumCulled=!1,V.visible=!1,g.add(V);let H=S(new l(.24,.85,4));H.translate(0,.34,0);let nt=w(new v({color:0xdffbff,transparent:!0,opacity:.92,blending:2,depthWrite:!1,toneMapped:!1})),U=new re(H,nt,28);U.frustumCulled=!1,U.visible=!1,g.add(U);let W=S(new l(.72,2.45,4));W.rotateX(Math.PI/2);let G=w(new ae({color:795736,emissive:4579583,emissiveIntensity:1.35,roughness:.22,metalness:.58,toneMapped:!1})),K=new y(W,G);K.visible=!1,g.add(K);let rt=w(new c({map:m.glow,color:4641535,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),q=new a(rt);q.scale.setScalar(3.4),q.visible=!1,g.add(q);let it=S(new l(.14,1.8,5));it.rotateX(-Math.PI*.62);let at=new re(it,nt,2);at.frustumCulled=!1,at.visible=!1,g.add(at);let J=w(ue(0xffffff,4115199,{speed:11,stretch:4,softness:1.35,opacityScale:1.15})),ot=new y(S(new te(.95,1.85,13.5,16,1,!0)),J);ot.position.set(s.x,6.2,s.z),ot.visible=!1,g.add(ot);let st=S(new d(1.15,4.4)),Y=w(new v({map:m.bolt,color:0x9ef4ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),ct=new re(st,Y,34);ct.frustumCulled=!1,ct.visible=!1,ct.renderOrder=2,g.add(ct);let lt=Array.from({length:34},(e,t)=>({a:h()*Math.PI*2,r:.9+h()*4.5,phase:h()*10,x:f-1.6+(h()*2-1)*3.4,z:p+(h()*2-1)*11.5,y:8.7+h()*2.6,s:1.35+h()*1.5,cloud:t<18})),X=(e,t,n,r)=>{if(ct.visible=e>.02||t>.02,Y.opacity=.85,ct.visible){for(let i=0;i<34;i++){let a=lt[i];if(a.cloud){let t=Math.sin(Q*6.3+a.phase*3.1)+Math.sin(Q*21+a.phase)>1.72-e*.85?1:.001;F.position.set(a.x,a.y,a.z),F.rotation.set(0,Math.PI/2,0),F.rotateZ(Math.sin(Q*17+a.phase)*.16),F.scale.set(t*a.s,t*a.s*1.25,1)}else{let e=(Math.sin(Q*26+a.phase)>.05?1:.01)*t*r;F.position.set(s.x+Math.cos(a.a)*a.r,n,s.z+Math.sin(a.a)*a.r),F.rotation.set(0,a.a,Math.sin(Q*20+i)*.22),F.scale.set(Math.max(.001,e),Math.max(.001,e),1)}F.updateMatrix(),ct.setMatrixAt(i,F.matrix)}ct.instanceMatrix.needsUpdate=!0}},ut=w(new v({map:m.crack,color:5433599,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),dt=new y(S(new d(11.2,11.2)),ut);dt.rotation.x=-Math.PI/2,dt.position.set(s.x,.04,s.z),dt.visible=!1,g.add(dt);let Z=w(new v({map:m.ring,color:0xc2f8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),en=new y(S(new d(3.2,3.2)),Z);en.rotation.x=-Math.PI/2,en.position.set(s.x,.25,s.z),en.visible=!1,g.add(en);let tn=(e,t)=>{let n=k(e),r=.7+e*Math.PI*3.1,i=ie.lerp(3.5,.22,n),a=ie.lerp(9.4,1.35,n*n*(3-2*n))+Math.max(0,-e)*2.4;t.set(s.x+Math.cos(r)*i,a,s.z+Math.sin(r)*i*.72)},nn=!0,Q=0,rn=`carica`,an=0,on=!1,sn=e=>{if(!nn)return;Q+=e;let t=ce(Q,R);if(rn=t.phase,an=t.progress,B.uniforms.uTime.value=Q,J.uniforms.uTime.value=Q,rn===`carica`){let e=an;E.visible=!0,E.rotation.z=Q*2.6,E.scale.setScalar(.32+oe(e)*.88),O.visible=!0,O.rotation.z=-Q*3.8,O.scale.setScalar(.28+oe(e)*.85),T.opacity=k(e*1.45)*.92,P(k(e*1.25)*.85,0,1.18-D(e)*.18),X(.3+e*.7,0,2.2,1),u.skyTint.setHex(858680),u.skyTintMix=Math.max(u.skyTintMix,e*.68)}else if(rn===`viaggio`){let e=an;V.visible=!0,U.visible=!0,K.visible=!0,at.visible=!0,q.visible=!0,rt.opacity=.78;let t=-.12+e*1.12;tn(t,I),tn(t+.03,L),K.position.copy(I),K.lookAt(L),q.position.copy(I);for(let e=0;e<2;e++){let t=e===0?-1:1;F.position.copy(I),F.quaternion.copy(K.quaternion),F.translateX(t*.36),F.translateY(.32),F.translateZ(-.78),F.rotateZ(t*-.45),F.scale.setScalar(1),F.updateMatrix(),at.setMatrixAt(e,F.matrix)}at.instanceMatrix.needsUpdate=!0;for(let e=0;e<56;e++){let n=t-(e+1)*.0125;tn(n,I),tn(n+.02,L);let r=1-e/61*.76;if(F.position.copy(I),F.lookAt(L),F.scale.set(r*1.05,r*1.05,1.08),F.updateMatrix(),V.setMatrixAt(e,F.matrix),e%2==0){let t=e/2;F.translateY(r*.16),F.rotateX(-.78),F.scale.set(r*.88,r*.92,r*1.15),F.updateMatrix(),U.setMatrixAt(t,F.matrix)}}V.instanceMatrix.needsUpdate=!0,U.instanceMatrix.needsUpdate=!0,P(.85-e*.12,e),E.rotation.z=Q*2.6,O.rotation.z=-Q*3.8,T.opacity=.78,X(1,1,2.2,1)}else if(rn===`impatto`){let e=an;on||(on=!0,u.onShake(1.05,.72),u.onFlash(`#c2f6ff`,.74)),P(.72*(1-e*.3),1),E.rotation.z=Q*1.8,O.rotation.z=-Q*2.6,T.opacity=.62,X(1,.75,1.8,.92),V.visible=!1,U.visible=!1,K.visible=!1,at.visible=!1,q.visible=!1,ot.visible=!0,ot.rotation.y=Q*14,ot.scale.set(1.5-e*.65,1,1.5-e*.65),J.uniforms.uOpacity.value=1-e*.55,en.visible=!0,en.scale.setScalar(1+D(e)*6),Z.opacity=(1-e)*.98,dt.visible=!0,ut.opacity=.98,u.targetDummy&&(u.targetDummy.root.position.x=s.x+Math.sin(Q*45)*.16,u.targetDummy.root.rotation.z=Math.sin(Q*38)*.18)}else ot.visible=!1,en.visible=!1,dt.visible=!0,ut.opacity=.66+Math.sin(Q*8)*.2,E.visible=!0,E.rotation.z=Q*.65,O.visible=!0,O.rotation.z=-Q*1.1,T.opacity=.48,P(.6,.4),X(.75,.85,1.65,.85)},cn=()=>{Q=0,rn=`carica`,an=0,on=!1,nn=!1,E.visible=!1,N.visible=!1,O.visible=!1,V.visible=!1,U.visible=!1,K.visible=!1,at.visible=!1,q.visible=!1,ot.visible=!1,ct.visible=!1,dt.visible=!1,en.visible=!1};return{id:`drago-tempesta`,label:`Drago Tempesta`,shortLabel:`Drago`,accent:`#4cd8ff`,drawCallBudget:et,get phase(){return rn},get phaseProgress(){return an},get active(){return nn},get elapsed(){return Q},update:sn,reset:cn,dispose:()=>{cn(),e.remove(g),_.forEach(e=>e.dispose()),x.forEach(e=>e.dispose())}}}},{id:`tempo-fermato`,index:8,label:`Tempo Fermato`,shortLabel:`Tempo`,summary:`Orologio bloccato, bersaglio/detriti/magie congelati e desaturazione`,accent:`#f4df9a`,createEffect:function(e,t){let{casterPos:n,arenaState:r}=t,i=r.sharedTextures,a=se(8008),o=new ee;o.name=`Magic_TempoFermato`,e.add(o);let s=[],c=[],l=e=>(s.push(e),e),u=e=>(c.push(e),e),te=u(new v({map:i.clock,color:0xffe9aa,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),p=new y(l(new d(9.6,9.6)),te);p.position.set(n.x,4.1,n.z+.9),p.rotation.order=`YZX`,p.rotation.y=Math.PI/2,p.visible=!1,o.add(p);let h=u(new v({map:i.ring,color:0xffe49e,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),g=new y(l(new d(11.4,11.4)),h);g.position.set(n.x,4.1,n.z+1.05),g.rotation.order=`YZX`,g.rotation.y=Math.PI/2,g.visible=!1,o.add(g);let _=u(new v({color:0xfffbe6,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),b=l(new S(.16,3.6,.05));b.translate(0,1.65,0);let x=new y(b,_);x.position.set(n.x,4.1,n.z+.8),x.rotation.order=`YZX`,x.rotation.y=Math.PI/2,x.visible=!1,o.add(x);let C=l(new S(.24,2.35,.06));C.translate(0,1.05,0);let w=new y(C,_);w.position.set(n.x,4.1,n.z+.78),w.rotation.order=`YZX`,w.rotation.y=Math.PI/2,w.visible=!1,o.add(w);let ae=u(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),T=new y(l(new m(1,28,18)),ae);T.position.set(n.x,1.6,n.z),T.visible=!1,o.add(T);let E=u(new v({map:i.clock,color:0xe6eeff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),O=l(new d(13.2,13.2));O.rotateX(-Math.PI/2);let le=new y(O,E);le.rotation.y=Math.PI/2,le.position.set(0,.05,0),le.visible=!1,o.add(le);let ue=new y(l(new d(10.8,10.8)),h);ue.rotation.x=-Math.PI/2,ue.position.set(0,7.6,0),ue.visible=!1,o.add(ue);let de=l(new f(.15,0)),A=u(new v({color:0xecf4ff,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),j=new re(de,A,64);j.frustumCulled=!1,j.visible=!1,o.add(j);let M=Array.from({length:64},()=>{let e=a()*Math.PI*2,t=1+a()*5.8;return{x:Math.cos(e)*t,y:.7+a()*6.2,z:Math.sin(e)*t,rx:a()*Math.PI,ry:a()*Math.PI,s:.55+a()*1.25}}),N=u(new v({map:i.ring,color:0xfff0b8,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),P=new y(l(new d(3.6,3.6)),N);P.rotation.x=-Math.PI/2,P.position.set(0,.16,0),P.visible=!1,o.add(P);let F=!0,I=0,L=`carica`,R=0,et=!1;for(let e=0;e<64;e++){let t=M[e];Q.position.set(t.x,t.y,t.z),Q.rotation.set(t.rx,t.ry,0),Q.scale.set(t.s*.65,t.s*2.1,t.s*.65),Q.updateMatrix(),j.setMatrixAt(e,Q.matrix)}j.instanceMatrix.needsUpdate=!0;let z=e=>{if(!F)return;I+=e;let t=ce(I,rn);if(L=t.phase,R=t.progress,ae.uniforms.uTime.value=I,L===`carica`){let e=R;p.visible=!0,p.scale.setScalar(.2+oe(e)*.85),p.rotation.z=I*2.2,te.opacity=k(e*1.5)*.94,g.visible=!0,g.scale.setScalar(.25+D(e)*.82),g.rotation.z=-I*1.6,h.opacity=k(e*1.4)*.72,x.visible=!0,x.rotation.z=-I*11.2,w.visible=!0,w.rotation.z=-I*2.4,_.opacity=k(e*1.5)*.98}else if(L===`viaggio`){let e=R;T.visible=!0,T.scale.setScalar(.5+D(e)*18),ae.uniforms.uOpacity.value=(1-e*.55)*.85,p.rotation.z=ie.lerp(p.rotation.z,0,k(e*4.5)),x.rotation.z=ie.lerp(x.rotation.z,0,k(e*5.2)),w.rotation.z=ie.lerp(w.rotation.z,0,k(e*4.2)),g.rotation.z=-I*(1.6-e*1.5),r.desaturation=D(e)*.88,r.skyTint.setHex(7238528),r.skyTintMix=Math.max(r.skyTintMix,e*.52)}else if(L===`impatto`){let e=R;et||(et=!0,r.timeFrozen=!0,r.desaturation=.94,r.onShake(.72,.44),r.onFlash(`#f4f8ff`,.72)),T.visible=!1,p.rotation.z=0,x.rotation.z=0,w.rotation.z=0,P.visible=!0,P.scale.setScalar(1+D(e)*4.8),N.opacity=(1-e)*.65,te.opacity=.72,h.opacity=.28,ue.visible=!0,ue.scale.setScalar(.85+D(e)*.25),le.visible=!0,E.opacity=k(e*1.6)*.36,j.visible=!0,A.opacity=k(e*1.8)*.78}else P.visible=!1,p.visible=!0,te.opacity=.58,g.visible=!0,h.opacity=.26,ue.visible=!0,x.visible=!0,x.rotation.z=0,w.visible=!0,w.rotation.z=0,le.visible=!0,E.opacity=.34,j.visible=!0,A.opacity=.78,r.timeFrozen=!0,r.desaturation=.94},B=()=>{I=0,L=`carica`,R=0,et=!1,F=!1,p.visible=!1,g.visible=!1,x.visible=!1,w.visible=!1,T.visible=!1,le.visible=!1,ue.visible=!1,j.visible=!1,P.visible=!1,r.timeFrozen=!1,r.desaturation=0};return{id:`tempo-fermato`,label:`Tempo Fermato`,shortLabel:`Tempo`,accent:`#f4df9a`,drawCallBudget:an,get phase(){return L},get phaseProgress(){return R},get active(){return F},get elapsed(){return I},update:z,reset:B,dispose:()=>{B(),e.remove(o),s.forEach(e=>e.dispose()),c.forEach(e=>e.dispose())}}}},{id:`muro-guardiano`,index:9,label:`Muro Guardiano`,shortLabel:`Scudo`,summary:`Portale difensivo scolpito cade dal cielo con fumo giada e barriera esagonale`,accent:`#4df0c8`,createEffect:function(e,t){let{casterPos:i,targetPos:a,arenaState:o}=t,s=o.sharedTextures,c=se(9009),l=new ee;l.name=`Magic_MuroGuardiano`,e.add(l);let u=ie.lerp(i.x,a.x,.23),f=ie.lerp(i.z,a.z,.23),m=Math.atan2(a.x-i.x,a.z-i.z),h=[],g=[],_=e=>(h.push(e),e),b=e=>(g.push(e),e),x=new ee;x.position.set(u,15,f),x.rotation.y=m,x.visible=!1,l.add(x);let C=b(new v({map:s.ring,color:6488020,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new y(_(new d(10.8,10.8)),C);w.rotation.x=-Math.PI/2,w.position.set(u,10.6,f),w.visible=!1,l.add(w);let T=b(new ae({map:s.guardianGateBack,color:0xc2ccd2,roughness:.72,metalness:.28})),de=new y(_(new S(5.9,6.2,1.05)),T);de.position.set(0,3.1,0),x.add(de);let A=new E;A.moveTo(-4.15,0),A.quadraticCurveTo(-3.2,.22,-2.55,1.15),A.lineTo(2.55,1.15),A.quadraticCurveTo(3.2,.22,4.15,0),A.quadraticCurveTo(3.25,-.18,2.95,-.12),A.lineTo(-2.95,-.12),A.quadraticCurveTo(-3.25,-.18,-4.15,0);let j=_(new p(A,{depth:1.55,bevelEnabled:!0,bevelThickness:.08,bevelSize:.08,bevelSegments:2}));j.translate(0,0,-.775);let M=b(new ae({color:2237996,emissive:730144,emissiveIntensity:.35,roughness:.52,metalness:.42})),N=new y(j,M);N.position.set(0,6.22,0),x.add(N);let P=new E;P.moveTo(-.34,0),P.quadraticCurveTo(-.56,.42,-.3,1.12),P.quadraticCurveTo(-.08,1.48,.16,1.66),P.quadraticCurveTo(.24,1.12,.34,.56),P.quadraticCurveTo(.42,.22,.28,0),P.closePath();let F=_(new p(P,{depth:.32,bevelEnabled:!0,bevelThickness:.04,bevelSize:.03,bevelSegments:2}));F.translate(0,0,-.16);let I=b(new ae({color:6046256,emissive:1977382,emissiveIntensity:.28,roughness:.44,metalness:.58})),L=new re(F,I,15);L.frustumCulled=!1;let R=0;for(let e of[-1,1])Y.position.set(e*2.95,3.65,.18),Y.rotation.set(0,e===-1?Math.PI:0,-.62),Y.scale.set(1.95,2.55,1.35),Y.updateMatrix(),L.setMatrixAt(R++,Y.matrix);for(let e=0;e<11;e++){let t=e/10,n=ie.lerp(-2.55,2.55,t),r=5.42+Math.sin(t*Math.PI)*.26,i=(.5-t)*.65,a=.52+Math.sin(t*Math.PI)*.18;Y.position.set(n,r,.64),Y.rotation.set(0,0,i),Y.scale.set(.76,a,.72),Y.updateMatrix(),L.setMatrixAt(R++,Y.matrix)}for(let e of[-1,1])Y.position.set(e*2.38,6.95,.2),Y.rotation.set(0,e===-1?Math.PI:0,-.32),Y.scale.set(.88,.92,.88),Y.updateMatrix(),L.setMatrixAt(R++,Y.matrix);L.instanceMatrix.needsUpdate=!0,x.add(L);let et=b(new v({map:s.guardianGate,transparent:!0,opacity:1,toneMapped:!1})),z=new y(_(new d(5.65,5.95)),et);z.position.set(0,3.05,.56),x.add(z);let B=b(new ne({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xd8fff2)},uRim:{value:new r(2548916)}},vertexShader:`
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
    `})),V=new y(_(new d(7.2,6.5)),B);V.position.set(0,3.18,.98),V.visible=!1,x.add(V);let tt=b(ue(0xd8fff2,2085024,{speed:9,stretch:2.8,softness:1.4,opacityScale:.38})),H=new y(_(new te(2.8,3.9,18,16,1,!0)),tt);H.position.set(u,8.8,f),H.visible=!1,l.add(H);let nt=b(new v({map:s.ring,color:8323035,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),U=new y(_(new d(3.8,3.8)),nt);U.rotation.x=-Math.PI/2,U.position.set(u,.22,f),U.visible=!1,l.add(U);let W=_(new d(4.2,3.6)),G=b(new v({map:s.glow,color:5672318,transparent:!0,opacity:0,depthWrite:!1,side:2})),K=new re(W,G,22);K.frustumCulled=!1,K.visible=!1,l.add(K);let rt=Array.from({length:22},(e,t)=>{let n=t%2==0?-1:1;return{side:n,xBase:u+n*(2.15+c()*1.9),yBase:.72+c()*2.2,zOff:f+(c()-.5)*1.5,scale:1.15+c()*.9,speed:.65+c()*.8,phase:c()*Math.PI*2}}),q=_(new n(.28,0)),it=b(new ae({color:9273972,roughness:.9,metalness:.05})),at=new re(q,it,36);at.frustumCulled=!1,at.visible=!1,l.add(at);let J=Math.max(2,t.arenaRadius-1.15),ot=(e,t)=>{let n=Math.hypot(e,t);if(n<=J)return[e,t];let r=J/n;return[e*r,t*r]},st=Array.from({length:36},(e,t)=>{let n=t%2==0?-1:1;return{x0:u+(c()-.5)*3.8,z0:f+(c()-.5)*1.4,vx:n*(.65+c()*1.65),vy:1.9+c()*4,vz:(c()-.5)*2.8,rot:(c()-.5)*6.5,s:.42+c()*.68}}),X=b(new v({map:s.crack,color:5436104,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),ut=new y(_(new d(11.4,10.6)),X);ut.rotation.x=-Math.PI/2,ut.position.set(u,.045,f),ut.visible=!1,l.add(ut);let dt=!0,Z=0,en=`carica`,tn=0,nn=!1,Q=e=>{if(!dt)return;Z+=e;let t=ce(Z,ct);if(en=t.phase,tn=t.progress,B.uniforms.uTime.value=Z,tt.uniforms.uTime.value=Z,en===`carica`){let e=tn;w.visible=!0,w.rotation.z=Z*2.1,w.scale.setScalar(.35+oe(e)*.8),C.opacity=k(e*1.45)*.92,ut.visible=!0,ut.scale.set(.35+e*.4,.25+e*.35,1),X.opacity=e*.45,o.skyTint.setHex(796708),o.skyTintMix=Math.max(o.skyTintMix,e*.62)}else if(en===`viaggio`){let e=tn,t=O(e);w.visible=!0,C.opacity=(1-e*.6)*.88,x.visible=!0,x.position.y=ie.lerp(15.5,0,t),x.scale.set(1,1+(1-t)*.08,1),H.visible=!0,H.scale.set(1+(1-t)*.35,1,1+(1-t)*.35),tt.uniforms.uOpacity.value=.82,ut.visible=!0,X.opacity=.62}else if(en===`impatto`){let e=tn;nn||(nn=!0,o.onShake(1.06,.72),o.onFlash(`#9affdf`,.68)),w.visible=!1,H.visible=e<.55,tt.uniforms.uOpacity.value=(1-e*1.8)*.75;let t=e<.35?Math.sin(e/.35*Math.PI)*.32:0,n=e<.2?1-Math.sin(e/.2*Math.PI)*.065:1;x.visible=!0,x.position.y=t-.14*D(e),x.scale.set(1/Math.sqrt(n),n,1),V.visible=!0,V.scale.set(.85+oe(Math.min(1,e*1.6))*.15,.9+D(e)*.1,1),B.uniforms.uOpacity.value=k(e*1.65)*.72,U.visible=!0,U.scale.setScalar(1+D(e)*5.8),nt.opacity=(1-e)*.95,ut.visible=!0,ut.scale.setScalar(.75+D(e)*.35),X.opacity=.96,K.visible=!0,G.opacity=k(e*2.1)*.74;let r=D(e);for(let e=0;e<22;e++){let t=rt[e];Y.position.set(t.xBase*(.45+r*.65),t.yBase*(.55+r*.45),t.zOff+r*.38),Y.rotation.set(0,0,Z*.25*t.side+t.phase),Y.scale.setScalar(t.scale*(.5+r*.7)),Y.updateMatrix(),K.setMatrixAt(e,Y.matrix)}K.instanceMatrix.needsUpdate=!0,at.visible=!0;let i=e*1.1;for(let e=0;e<36;e++){let t=st[e],[n,r]=ot(t.x0+t.vx*i,t.z0+t.vz*i);Y.position.set(n,Math.max(.16,.2+t.vy*i-6.8*i*i),r),Y.rotation.set(t.rot*i,t.rot*i*.6,0),Y.scale.setScalar(t.s),Y.updateMatrix(),at.setMatrixAt(e,Y.matrix)}at.instanceMatrix.needsUpdate=!0,o.targetDummy&&(o.targetDummy.root.position.z=o.targetDummy.basePos.z-D(e)*1.4,o.targetDummy.root.rotation.x=-D(e)*.22),o.skyTint.setHex(664610),o.skyTintMix=.72}else{H.visible=!1,U.visible=!1,x.visible=!0,x.position.y=-.14,x.scale.set(1,1,1),V.visible=!0,V.scale.set(1,1,1),B.uniforms.uOpacity.value=.34+Math.sin(Z*2.4)*.06,ut.visible=!0,X.opacity=.72+Math.sin(Z*2.2)*.14,K.visible=!0,G.opacity=.74;for(let e=0;e<22;e++){let t=rt[e];Y.position.set(t.xBase+Math.sin(Z*t.speed+t.phase)*.22,t.yBase+Math.cos(Z*.8+t.phase)*.18,t.zOff+.34),Y.rotation.set(0,0,Z*.12*t.side+t.phase),Y.scale.setScalar(t.scale*(1.06+Math.sin(Z*1.2+t.phase)*.08)),Y.updateMatrix(),K.setMatrixAt(e,Y.matrix)}K.instanceMatrix.needsUpdate=!0,at.visible=!0;for(let e=0;e<36;e++){let t=st[e],n=1.1,[r,i]=ot(t.x0+t.vx*n,t.z0+t.vz*n);Y.position.set(r,.16,i),Y.rotation.set(t.rot*n,t.rot*.6,0),Y.scale.setScalar(t.s),Y.updateMatrix(),at.setMatrixAt(e,Y.matrix)}at.instanceMatrix.needsUpdate=!0}},rn=()=>{Z=0,en=`carica`,tn=0,nn=!1,dt=!1,w.visible=!1,x.visible=!1,x.position.set(u,15,f),x.rotation.y=m,x.scale.set(1,1,1),V.visible=!1,H.visible=!1,U.visible=!1,K.visible=!1,at.visible=!1,ut.visible=!1};return{id:`muro-guardiano`,label:`Muro Guardiano`,shortLabel:`Scudo`,accent:`#4df0c8`,drawCallBudget:lt,get phase(){return en},get phaseProgress(){return tn},get active(){return dt},get elapsed(){return Z},update:Q,reset:rn,dispose:()=>{rn(),e.remove(l),h.forEach(e=>e.dispose()),g.forEach(e=>e.dispose())}}}}];export{on as MAGIC_DEFINITIONS};