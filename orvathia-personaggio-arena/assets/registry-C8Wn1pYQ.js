import{A as e,At as t,B as n,F as r,G as i,Gt as a,It as o,K as ee,Kt as s,L as c,N as l,Ot as u,R as te,Rt as d,Tt as f,U as p,Ut as m,V as h,X as g,Yt as _,Zt as v,gt as y,ht as b,j as x,jt as S,k as C,pt as ne,q as w,vt as re,wt as T,zt as E}from"./index-CXtHpuzr.js";import{a as D,i as ie,n as ae,o as oe,r as O,t as k}from"./magicMath-ByGq2pHo.js";var se=`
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
`;function ce(e,t,n){return new d({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCoreColor:{value:new r(e)},uEdgeColor:{value:new r(t)},uSpeed:{value:n?.speed??4.5},uStretch:{value:n?.stretch??2.2},uSoftness:{value:n?.softness??1.6},uOpacityScale:{value:n?.opacityScale??1}},vertexShader:`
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
      ${se}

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
    `})}function A(e,t,n,i=3.8){return new d({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uInner:{value:new r(e)},uMid:{value:new r(t)},uOuter:{value:new r(n)},uSpeed:{value:i}},vertexShader:`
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
      ${se}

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
    `})}function le(e,t){return new d({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uDeep:{value:new r(e)},uFoam:{value:new r(t)}},vertexShader:`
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
      ${se}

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
    `})}function ue(e){return new d({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uMap:{value:e}},vertexShader:`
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
    `})}var j=new T,M={chargeEnd:.88,travelEnd:1.52,impactEnd:2.2},N=10,P=new T,F=new v,I=new v,L={chargeEnd:.72,travelEnd:1.76,impactEnd:2.34},R=12,z=new T,B=new r,V={chargeEnd:.82,travelEnd:1.48,impactEnd:2.12},H=12;function U(e,t,n,r,a,o,ee,s){let c=new l(e),u=c.computeFrenetFrames(a,!1),te=[],d=[],f=[],p=[],m=new v,h=r+1;for(let e=0;e<=a;e++){let i=e/a;c.getPointAt(i,m);let l=u.normals[e],p=u.binormals[e],g=ne.lerp(t,n,i**.82)*(1+Math.sin(i*Math.PI)*.1);B.copy(o).lerp(ee,i);for(let e=0;e<h;e++){let t=e/r*Math.PI*2,n=1+Math.sin(t*3+s+i*5)*.09,a=Math.sin(t)*g*n,o=Math.cos(t)*g*n;te.push(m.x+o*l.x+a*p.x,m.y+o*l.y+a*p.y,m.z+o*l.z+a*p.z),d.push(e/r,i);let ee=.86+.14*Math.sin(t*3+s*1.7);f.push(B.r*ee,B.g*ee,B.b*ee)}}for(let e=0;e<a;e++)for(let t=0;t<r;t++){let n=e*h+t,r=n+h;p.push(n,r,n+1,r,r+1,n+1)}let g=new x;return g.setAttribute(`position`,new i(te,3)),g.setAttribute(`uv`,new i(d,2)),g.setAttribute(`color`,new i(f,3)),g.setIndex(p),g.computeVertexNormals(),g}function de(e){let t=[],n=[],r=[],a=[];for(let i of e){let e=i.index?i.toNonIndexed():i,o=e.getAttribute(`position`),ee=e.getAttribute(`normal`),s=e.getAttribute(`uv`),c=e.getAttribute(`color`);for(let e=0;e<o.count;e++)t.push(o.getX(e),o.getY(e),o.getZ(e)),n.push(ee?ee.getX(e):0,ee?ee.getY(e):1,ee?ee.getZ(e):0),r.push(s?s.getX(e):0,s?s.getY(e):0),a.push(c?c.getX(e):1,c?c.getY(e):1,c?c.getZ(e):1);e!==i&&e.dispose(),i.dispose()}let o=new x;return o.setAttribute(`position`,new i(t,3)),o.setAttribute(`normal`,new i(n,3)),o.setAttribute(`uv`,new i(r,2)),o.setAttribute(`color`,new i(a,3)),o}function W(t,n){B.setHex(n);let r=t.getAttribute(`position`).count,i=new Float32Array(r*3);for(let e=0;e<r;e++)i[e*3]=B.r,i[e*3+1]=B.g,i[e*3+2]=B.b;return t.setAttribute(`color`,new e(i,3)),t}var et=new r(3810322),G=new r(5913118),K=new r(8016432),q=new r(4160052),J=new T,tt={chargeEnd:.78,travelEnd:1.72,impactEnd:2.38},nt=9,rt=new T,it={chargeEnd:.85,travelEnd:1.44,impactEnd:2.12},at=9,Y=new T,ot={chargeEnd:.72,travelEnd:1.18,impactEnd:1.88},st=11,X=new T,ct={chargeEnd:.88,travelEnd:1.48,impactEnd:2.15},lt=10,Z=new T,Q=new v,ut={chargeEnd:.82,travelEnd:1.28,impactEnd:1.92},dt=10,en=new T,tn={chargeEnd:.85,travelEnd:1.48,impactEnd:2.02},nn=9,rn=[{id:`squarcio-cielo`,index:1,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,summary:`Fendente verticale, spalti spezzati, fenditura cosmica permanente`,accent:`#5ce6ff`,createEffect:function(e,t){let{casterPos:i,targetPos:a,arenaState:o}=t,s=o.sharedTextures,c=ae(1001),l=new ee;l.name=`Magic_SquarcioDelCielo`,e.add(l);let p=[],m=[],h=e=>(p.push(e),e),_=e=>(m.push(e),e),x=_(new y({map:s.ring,color:8122111,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),S=new b(h(new u(3.8,3.8)),x);S.position.set(i.x,1.55,i.z-.15),S.rotation.order=`YZX`,S.rotation.y=Math.PI/2,S.visible=!1,l.add(S);let C=h(new f(.11,0)),w=_(new y({color:0xbef8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),T=new g(C,w,34);T.frustumCulled=!1,T.visible=!1,l.add(T);let E=Array.from({length:34},()=>{let e=c()*Math.PI*2,t=(c()-.4)*2.5;return new v(Math.cos(e)*(2+c()*1.8),t,Math.sin(e)*(1.2+c()*1.1))}),A=_(new d({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xf0feff)},uRim:{value:new r(4114687)}},vertexShader:`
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
      ${se}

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
    `})),le=new b(h(new u(5.6,11.4)),A);le.rotation.y=Math.PI/2,le.visible=!1,l.add(le);let ue=_(ce(0xf4ffff,4379391,{speed:7.5,stretch:3,softness:1.4,opacityScale:1.05})),j=new b(h(new te(.65,1.85,22.5,16,1,!0)),ue);j.position.set(0,9.5,-12.6),j.visible=!1,l.add(j);let M=_(new y({map:s.ring,color:0xc28eff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),N=new b(h(new u(4.2,4.2)),M);N.position.set(0,3.4,-11.4),N.visible=!1,l.add(N);let P=h(new n(.42,0)),F=_(new re({color:0xcbb89e,roughness:.88,metalness:.05})),I=new g(P,F,46);I.frustumCulled=!1,I.visible=!1,l.add(I);let L=Array.from({length:46},(e,t)=>({x0:(c()-.5)*7.2,y0:1.4+c()*5.8,z0:-12.8+(c()-.5)*2.4,vx:(c()-.5)*9.5+(t%2==0?-2:2),vy:2.5+c()*6.8,vz:1.6+c()*7.5,rotSpeed:(c()-.5)*7.5,scale:.42+c()*.95,rx:c()*Math.PI,ry:c()*Math.PI})),R=_(new d({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${se}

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
    `})),z=new b(h(new u(8.2,19.6)),R);z.name=`SquarcioRiftPlane`,z.position.set(0,6.2,-15.2),z.visible=!1,l.add(z);let B=_(new y({map:s.skyRift,color:0xae9eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),V=new b(h(new u(9,20.6)),B);V.name=`SquarcioRiftBack`,V.position.set(0,6.2,-15.5),V.visible=!1,l.add(V);let H=_(new d({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xeefeff)},uOuter:{value:new r(4114687)}},vertexShader:`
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
      ${se}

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
    `})),U=new b(h(new u(1.65,16.8)),H);U.rotation.x=-Math.PI/2,U.position.set(0,.035,(i.z+a.z)/2-2.2),U.visible=!1,l.add(U);let de=h(new u(1.1,4.4)),W=_(new y({map:s.bolt,color:0xaef6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),et=new g(de,W,10);et.name=`SquarcioRiftArcs`,et.frustumCulled=!1,et.visible=!1,l.add(et);let G=!0,K=0,q=`carica`,J=0,tt=!1,nt=e=>{if(!G)return;K+=e;let t=oe(K,ut);if(q=t.phase,J=t.progress,R.uniforms.uTime.value=K,A.uniforms.uTime.value=K,ue.uniforms.uTime.value=K,H.uniforms.uTime.value=K,q===`carica`){let e=J;S.visible=!0,S.rotation.z=K*3.1,S.scale.setScalar(.3+ie(e)*.92),x.opacity=Math.sin(k(e)*Math.PI*.85)*.98,T.visible=!0,w.opacity=Math.min(1,e*1.45);let t=1-O(e);for(let e=0;e<34;e++)Q.copy(E[e]).multiplyScalar(.12+t*1.05),Z.position.set(i.x+Q.x,1.55+Q.y,i.z-.15+Q.z),Z.rotation.set(K*5+e,K*3.5,0),Z.scale.set(.55+(1-t)*.65,1.25+(1-t)*.85,.55),Z.updateMatrix(),T.setMatrixAt(e,Z.matrix);T.instanceMatrix.needsUpdate=!0,U.visible=e>.45,H.uniforms.uOpacity.value=k((e-.45)/.55)*.72,U.scale.set(.52,.35,1)}else if(q===`viaggio`){let e=J;x.opacity=Math.max(0,(1-e*2.8)*.9),S.visible=x.opacity>.01,T.visible=!1,le.visible=!0;let t=ne.lerp(i.z-.2,-13.6,O(e));if(le.position.set(0,3.8,t),le.scale.set(1.15+e*1.25,.95+e*.9,1),A.uniforms.uOpacity.value=e<.86?1:(1-e)*7,U.visible=!0,U.scale.set(.85+e*.55,k(.28+e*.88),1),H.uniforms.uOpacity.value=.95,o.targetDummy&&t<a.z+.6){let e=k((a.z+.6-t)/3.8);o.targetDummy.root.position.x=a.x+e*1.3,o.targetDummy.root.rotation.z=-e*.48}}else if(q===`impatto`){let e=J;if(tt||(tt=!0,o.shatteredStand=!0,o.onShake(.95,.68),o.onFlash(`#d8f8ff`,.62)),le.visible=!1,S.visible=!1,j.visible=!0,j.scale.set(1.65-e*.95,1,1.65-e*.95),ue.uniforms.uOpacity.value=(1-e)*1.05,N.visible=!0,N.scale.setScalar(.8+D(e)*5.8),N.rotation.z=K*1.5,M.opacity=(1-e)*.95,z.visible=!0,z.scale.set(ie(Math.min(1,e*1.4)),D(Math.min(1,e*1.25)),1),R.uniforms.uOpacity.value=k(e*1.7),V.visible=!0,V.scale.copy(z.scale),B.opacity=k(e*1.5)*.48,o.backStand){let t=D(e);o.backStand.position.y=o.backStandBasePos.y-t*2.15,o.backStand.rotation.x=-t*.26,o.backStand.rotation.z=t*.065,o.backStand.scale.set(1+t*.2,1-t*.16,1)}I.visible=!0;let t=e*1.18;for(let e=0;e<46;e++){let n=L[e],r=n.x0+n.vx*t,i=Math.max(.18,n.y0+n.vy*t-6.4*t*t),a=n.z0+n.vz*t;Z.position.set(r,i,a),Z.rotation.set(n.rx+n.rotSpeed*t,n.ry+n.rotSpeed*t*.7,0),Z.scale.setScalar(n.scale),Z.updateMatrix(),I.setMatrixAt(e,Z.matrix)}I.instanceMatrix.needsUpdate=!0,o.skyTint.setHex(1971776),o.skyTintMix=Math.max(o.skyTintMix,e*.56)}else{j.visible=!1,N.visible=!1,z.visible=!0;let e=1+Math.sin(K*2)*.032;z.scale.set(e,1,1),R.uniforms.uOpacity.value=1,V.visible=!0,V.scale.set(e*1.05,1.02,1),B.opacity=.42+Math.sin(K*3.2)*.1,U.visible=!0,H.uniforms.uOpacity.value=.84+Math.sin(K*3)*.14,U.scale.set(1.05,1.28,1),et.visible=!0,W.opacity=.8;for(let e=0;e<10;e++){let t=Math.sin(K*16+e*3.7)>.35?1:.001,n=e%2==0?1:-1,r=1.4+e%5*2.4;Z.position.set(n*(1.85+Math.sin(K+e)*.35),r,-14.8),Z.rotation.set(0,0,n*.45+Math.sin(K*8+e)*.18),Z.scale.set(t*.9,t*.85,1),Z.updateMatrix(),et.setMatrixAt(e,Z.matrix)}et.instanceMatrix.needsUpdate=!0,I.visible=!0;let t=o.gravityScale;for(let e=0;e<46;e++){let n=L[e],r=e<14?2.2+e%5*1.4+Math.sin(K*1.6+e)*.45:t<.6?.9+Math.sin(K*1.4+e)*.35:0,i=e<14?.55:2.1,a=Math.max(.22,n.y0+n.vy*i-6.4*i*i);Z.position.set(n.x0+n.vx*i*.72,e<14?r:a+r,n.z0+n.vz*i*.7),Z.rotation.set(n.rx+K*(e<14?.4:0)+n.rotSpeed*1.1,n.ry+n.rotSpeed*.8,0),Z.scale.setScalar(n.scale),Z.updateMatrix(),I.setMatrixAt(e,Z.matrix)}I.instanceMatrix.needsUpdate=!0}},rt=()=>{K=0,q=`carica`,J=0,tt=!1,G=!1,S.visible=!1,T.visible=!1,le.visible=!1,j.visible=!1,N.visible=!1,I.visible=!1,z.visible=!1,V.visible=!1,U.visible=!1,et.visible=!1};return{id:`squarcio-cielo`,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,accent:`#5ce6ff`,drawCallBudget:dt,get phase(){return q},get phaseProgress(){return J},get active(){return G},get elapsed(){return K},update:nt,reset:rt,dispose:()=>{rt(),e.remove(l),p.forEach(e=>e.dispose()),m.forEach(e=>e.dispose())}}}},{id:`caduta-luna`,index:2,label:`Caduta Luna`,shortLabel:`Luna`,summary:`Luna precipita, cratere luminoso e gravità ridotta`,accent:`#a9bfff`,createEffect:function(e,t){let{targetPos:r,arenaState:i}=t,o=i.sharedTextures,l=ae(2002),d=new ee;d.name=`Magic_CadutaLuna`,e.add(d);let p=[],h=[],_=e=>(p.push(e),e),v=e=>(h.push(e),e),x=v(new y({map:o.ring,color:0xbacaff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),S=new b(_(new u(8.8,8.8)),x);S.rotation.x=-Math.PI/2,S.position.set(r.x,8.6,r.z),S.visible=!1,d.add(S);let C=v(new re({map:o.moon,color:0xd0d8f8,emissive:3886486,emissiveIntensity:.52,roughness:.82,metalness:.06})),w=new b(_(new m(2.55,28,20)),C);w.visible=!1,d.add(w);let T=v(new s({map:o.glow,color:9349375,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),E=new a(T);E.visible=!1,d.add(E);let se=v(A(0xfff4c8,0xff8a2b,0xc82218,4.8)),le=new b(_(new c(3.25,10.6,18,6,!0)),se);le.visible=!1,d.add(le);let ue=v(new y({map:o.ring,color:0xc2d8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),P=new b(_(new u(9.4,9.4)),ue);P.rotation.set(-Math.PI*.42,.16,0),P.position.set(r.x,1.35,r.z),P.visible=!1,d.add(P);let F=v(new y({map:o.crack,color:8697087,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),I=new b(_(new u(11.4,11.4)),F);I.rotation.x=-Math.PI/2,I.position.set(r.x,.04,r.z),I.visible=!1,d.add(I);let L=v(new y({map:o.ring,color:0xe6eeff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),R=new b(_(new u(3,3)),L);R.rotation.x=-Math.PI/2,R.position.set(r.x,.25,r.z),R.visible=!1,d.add(R);let z=v(ce(0xe8f2ff,6065407,{speed:3.6,stretch:2.2,softness:1.5,opacityScale:.85})),B=new b(_(new te(3.8,2.4,16.5,18,1,!0)),z);B.position.set(r.x,7.6,r.z),B.visible=!1,d.add(B);let V=_(new n(.35,0)),H=v(new re({color:0x9ea2b8,emissive:2503782,emissiveIntensity:.28,roughness:.88,metalness:.08})),U=new g(V,H,52);U.frustumCulled=!1,U.visible=!1,d.add(U);let de=Array.from({length:52},(e,t)=>{let n=t<22;return{isRim:n,a:t/(n?22:30)*Math.PI*2+l()*.4,r:n?2.55+l()*1.15:1.2+l()*4.8,baseY:n?.16:.85+l()*3.8,scale:n?.9+l()*1.1:.34+l()*.58,phase:l()*Math.PI*2,speed:.45+l()*.85}}),W=_(new f(.09,0)),et=v(new y({color:0xd4e6ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),G=new g(W,et,42);G.frustumCulled=!1,G.visible=!1,d.add(G);let K=!0,q=0,J=`carica`,tt=0,nt=!1,rt=e=>{if(!K)return;q+=e;let t=oe(q,M);if(J=t.phase,tt=t.progress,se.uniforms.uTime.value=q,z.uniforms.uTime.value=q,J===`carica`){let e=tt;S.visible=!0,S.rotation.z=q*1.6,S.scale.setScalar(.3+ie(e)*.95),x.opacity=k(e*1.45)*.94,w.visible=!0,w.position.set(r.x+1.7,13.4,r.z-2),w.scale.setScalar(.3+D(e)*.72),w.rotation.y=q*.45,E.visible=!0,E.position.copy(w.position),E.scale.setScalar(4.2+e*4.8),T.opacity=e*.85,i.skyTint.setHex(1580100),i.skyTintMix=Math.max(i.skyTintMix,e*.56)}else if(J===`viaggio`){let t=tt,n=O(t);w.visible=!0,w.position.set(ne.lerp(r.x+1.7,r.x,n),ne.lerp(13.4,.95,n),ne.lerp(r.z-2,r.z,n)),w.scale.setScalar(1),w.rotation.x+=e*1.6,E.visible=!0,E.position.copy(w.position),E.scale.setScalar(9),T.opacity=.92,le.visible=!0,le.position.set(w.position.x+.45,w.position.y+3.8,w.position.z-.55),le.rotation.z=-.22,le.rotation.x=.16,se.uniforms.uOpacity.value=(1-t*.15)*.96,x.opacity=(1-t)*.75}else if(J===`impatto`){let e=tt;nt||(nt=!0,i.gravityScale=.35,i.onShake(1.05,.82),i.onFlash(`#e6eeff`,.7)),S.visible=!1,le.visible=!1,w.visible=!0,w.position.set(r.x,.65-D(e)*.58,r.z),E.position.copy(w.position),E.scale.setScalar(8.4),T.opacity=.7,B.visible=!0,B.scale.set(.65+D(e)*.95,1,.65+D(e)*.95),z.uniforms.uOpacity.value=(1-e*.78)*.92,P.visible=!0,P.rotation.z=q*.75,P.scale.setScalar(.5+ie(e)*.65),ue.opacity=k(e*1.4)*.72,I.visible=!0,I.scale.setScalar(.55+D(e)*.9),F.opacity=.98,R.visible=!0,R.scale.setScalar(1+D(e)*6.5),L.opacity=(1-e)*.98,U.visible=!0;let t=D(e);for(let e=0;e<52;e++){let n=de[e],i=n.isRim?n.baseY+t*.45:n.baseY*t*1.6;j.position.set(r.x+Math.cos(n.a)*(n.r*(.45+.55*t)),i,r.z+Math.sin(n.a)*(n.r*(.45+.55*t))),j.rotation.set(q*n.speed+e,q*.6,0),j.scale.setScalar(n.scale),j.updateMatrix(),U.setMatrixAt(e,j.matrix)}U.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.set(r.x+1.85,D(e)*2.2,r.z+1.25),i.targetDummy.root.rotation.x=e*.65)}else{R.visible=!1,I.visible=!0,F.opacity=.78+Math.sin(q*2.2)*.14,B.visible=!0,B.scale.setScalar(1.05+Math.sin(q*1.4)*.05),z.uniforms.uOpacity.value=.32,P.visible=!0,P.rotation.z=q*.32,P.scale.setScalar(1.12),ue.opacity=.68,w.visible=!0,w.position.set(r.x,.06,r.z),w.rotation.y+=e*.12,E.visible=!0,E.position.set(r.x,.9,r.z),E.scale.setScalar(8.2+Math.sin(q*1.8)*.65),T.opacity=.6,U.visible=!0;for(let e=0;e<52;e++){let t=de[e],n=t.isRim?0:Math.sin(q*t.speed+t.phase)*.62,i=t.isRim?0:q*.12;j.position.set(r.x+Math.cos(t.a+i)*t.r,t.baseY+n,r.z+Math.sin(t.a+i)*t.r),j.rotation.set(q*.4*t.speed+e,q*.3,0),j.scale.setScalar(t.scale),j.updateMatrix(),U.setMatrixAt(e,j.matrix)}U.instanceMatrix.needsUpdate=!0,G.visible=!0,et.opacity=.88;for(let e=0;e<42;e++){let t=(q*.34+e*.17)%1,n=e*2.39996+q*.28,i=1.4+e%6*.85;j.position.set(r.x+Math.cos(n)*i,t*7.8,r.z+Math.sin(n)*i),j.scale.setScalar(Math.sin(t*Math.PI)*1.4),j.rotation.set(q,q*.7,0),j.updateMatrix(),G.setMatrixAt(e,j.matrix)}G.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=2.15+Math.sin(q*1.2)*.42)}},it=()=>{q=0,J=`carica`,tt=0,nt=!1,K=!1,S.visible=!1,w.visible=!1,E.visible=!1,le.visible=!1,P.visible=!1,I.visible=!1,R.visible=!1,B.visible=!1,U.visible=!1,G.visible=!1};return{id:`caduta-luna`,label:`Caduta Luna`,shortLabel:`Luna`,accent:`#a9bfff`,drawCallBudget:N,get phase(){return J},get phaseProgress(){return tt},get active(){return K},get elapsed(){return q},update:rt,reset:it,dispose:()=>{it(),e.remove(d),p.forEach(e=>e.dispose()),h.forEach(e=>e.dispose())}}}},{id:`mare-celeste`,index:3,label:`Mare Celeste`,shortLabel:`Mare`,summary:`Oceano sopra l’arena crolla e allaga la pedana`,accent:`#4ad4ff`,createEffect:function(e,t){let{arenaRadius:n,arenaState:r}=t,i=r.sharedTextures,a=ae(3003),s=new ee;s.name=`Magic_MareCeleste`,e.add(s);let l=[],d=[],p=e=>(l.push(e),e),m=e=>(d.push(e),e),h=m(ue(i.water)),_=new b(p(new u((n+1.2)*2,(n+1.2)*2,22,22)),h);_.rotation.x=Math.PI/2,_.position.y=8.4,_.visible=!1,s.add(_);let v=m(new y({map:i.ring,color:0xc2f6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),x=new b(p(new u(13.2,13.2)),v);x.rotation.x=-Math.PI/2,x.position.y=8.25,x.visible=!1,s.add(x);let S=m(le(749496,0xe8fdff)),C=new b(p(new te(n*.94,n*.98,9.6,36,1,!0)),S);C.position.y=4.6,C.visible=!1,s.add(C);let w=p(new c(.88,5.2,12,1,!0));w.translate(0,2.6,0);let re=m(le(2668784,0xf2ffff)),T=new g(w,re,12);T.frustumCulled=!1,T.visible=!1,s.add(T);let E=m(new y({map:i.ring,color:0xe6fcff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),se=new b(p(new u(4.4,4.4)),E);se.rotation.x=-Math.PI/2,se.position.y=.42,se.visible=!1,s.add(se);let ce=p(new f(.12,0)),A=m(new y({color:9170687,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),j=new g(ce,A,68);j.frustumCulled=!1,j.visible=!1,s.add(j);let M=Array.from({length:68},()=>({a:a()*Math.PI*2,r:a()*(n-.25),hOff:a()*6.5,speed:.7+a()*1.1,scale:.55+a()*1.25})),N=m(ue(i.water)),P=p(new u((n-.08)*2,(n-.08)*2,28,28)),F=new b(P,N);F.rotation.x=-Math.PI/2,F.position.y=.4,F.visible=!1,s.add(F);let I=m(new y({color:0xf2fdff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),L=new b(p(new o(n-.62,n-.12,42)),I);L.rotation.x=-Math.PI/2,L.position.y=.45,L.visible=!1,s.add(L);let R=m(new y({map:i.glow,color:3725567,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),z=new b(p(new u(14,14)),R);z.rotation.x=-Math.PI/2,z.position.y=.48,z.visible=!1,s.add(z);let B=!0,V=0,H=`carica`,U=0,de=!1,W=e=>{if(!B)return;V+=e;let t=oe(V,it);if(H=t.phase,U=t.progress,h.uniforms.uTime.value=V,N.uniforms.uTime.value=V,S.uniforms.uTime.value=V,re.uniforms.uTime.value=V,i.water.offset.x=V*.14%1,i.water.offset.y=V*.09%1,H===`carica`){let e=U;_.visible=!0,_.scale.setScalar(.25+ie(e)*.78),_.position.y=8.4+Math.sin(V*3)*.14,h.uniforms.uOpacity.value=k(e*1.4)*.9,x.visible=!0,x.rotation.z=-V*1.3,x.scale.setScalar(.35+D(e)*.75),v.opacity=k(e*1.35)*.85,r.skyTint.setHex(1458798),r.skyTintMix=Math.max(r.skyTintMix,e*.45)}else if(H===`viaggio`){let e=U,t=O(e);_.visible=!0,_.position.y=ne.lerp(8.4,.8,t),h.uniforms.uOpacity.value=.95,v.opacity=(1-e)*.82,C.visible=!0,C.scale.set(1,.3+e*.9,1),C.position.y=ne.lerp(7.2,3.4,t),S.uniforms.uOpacity.value=.88,j.visible=!0,A.opacity=.85;let n=_.position.y;for(let e=0;e<68;e++){let t=M[e],r=(V*(1.2+t.speed*.5)+t.hOff*.17)%1,i=ne.lerp(Math.max(1.2,n-.35),.35,r);rt.position.set(Math.cos(t.a)*t.r,i,Math.sin(t.a)*t.r),rt.scale.set(t.scale*.28,t.scale*3.1,t.scale*.28),rt.rotation.set(0,0,0),rt.updateMatrix(),j.setMatrixAt(e,rt.matrix)}j.instanceMatrix.needsUpdate=!0}else if(H===`impatto`){let e=U;de||(de=!0,r.onShake(.85,.65),r.onFlash(`#aef8ff`,.6)),_.visible=!1,x.visible=!1;let t=(1-e)*.85;S.uniforms.uOpacity.value=t,C.visible=t>.01,T.visible=!0;let i=Math.sin(e*Math.PI)*1.55;re.uniforms.uOpacity.value=(1-e*.45)*.95;for(let e=0;e<12;e++){let t=e/12*Math.PI*2,r=n-.85;rt.position.set(Math.cos(t)*r,.25,Math.sin(t)*r),rt.rotation.set(0,-t,-.22),rt.scale.set(.95,Math.max(.05,i),.95),rt.updateMatrix(),T.setMatrixAt(e,rt.matrix)}T.instanceMatrix.needsUpdate=!0,se.visible=!0,se.scale.setScalar(1+D(e)*3.4),E.opacity=(1-e)*.98,F.visible=!0,F.position.y=.1+D(e)*.34,N.uniforms.uOpacity.value=k(e*1.6)*.86,L.visible=!0,I.opacity=k(e*1.5)*.82,z.visible=!0,R.opacity=k(e*1.5)*.28,j.visible=!0,A.opacity=(1-e*.4)*.92;for(let t=0;t<68;t++){let n=M[t],r=Math.sin(e*Math.PI)*(2.2+n.speed*2.1);rt.position.set(Math.cos(n.a)*(n.r*(.82+e*.22)),.42+r,Math.sin(n.a)*(n.r*(.82+e*.22))),rt.scale.setScalar(n.scale),rt.updateMatrix(),j.setMatrixAt(t,rt.matrix)}j.instanceMatrix.needsUpdate=!0}else{se.visible=!1,C.visible=!1,T.visible=!1,F.visible=!0,F.position.y=.42+Math.sin(V*2)*.05,N.uniforms.uOpacity.value=.84,L.visible=!0,L.position.y=F.position.y+.06,I.opacity=.56+Math.sin(V*2.8)*.18,z.visible=!0,R.opacity=.2+Math.sin(V*1.9)*.06,j.visible=!0,A.opacity=.54;for(let e=0;e<68;e++){let t=M[e],n=Math.abs(Math.sin(V*t.speed*1.8+t.hOff))*.36;rt.position.set(Math.cos(t.a+V*.06)*t.r,F.position.y+n,Math.sin(t.a+V*.06)*t.r),rt.scale.setScalar(t.scale*.36),rt.updateMatrix(),j.setMatrixAt(e,rt.matrix)}j.instanceMatrix.needsUpdate=!0,r.targetDummy&&(r.targetDummy.root.position.y=.34+Math.sin(V*2.3)*.12,r.targetDummy.root.rotation.z=Math.sin(V*1.6)*.14)}},et=()=>{V=0,H=`carica`,U=0,de=!1,B=!1,_.visible=!1,x.visible=!1,C.visible=!1,T.visible=!1,se.visible=!1,j.visible=!1,F.visible=!1,L.visible=!1,z.visible=!1};return{id:`mare-celeste`,label:`Mare Celeste`,shortLabel:`Mare`,accent:`#4ad4ff`,drawCallBudget:at,get phase(){return H},get phaseProgress(){return U},get active(){return B},get elapsed(){return V},update:W,reset:et,dispose:()=>{et(),e.remove(s),l.forEach(e=>e.dispose()),d.forEach(e=>e.dispose())}}}},{id:`foresta-primordiale`,index:4,label:`Foresta Primordiale`,shortLabel:`Foresta`,summary:`Radici e alberi spaccano l’arena e imprigionano il bersaglio`,accent:`#6ee062`,createEffect:function(r,i){let{targetPos:a,arenaState:o}=i,s=o.sharedTextures,c=ae(4004),l=new ee;l.name=`Magic_ForestaPrimordiale`,r.add(l);let d=[],f=[],p=[],m=e=>(d.push(e),e),T=e=>(f.push(e),e),E=e=>(p.push(e),e.frustumCulled=!1,e.instanceMatrix.setUsage(h),e.visible=!1,l.add(e),e),O=new v(a.x,0,a.z-2.75),se=T(new y({map:s.ring,color:9305970,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),A=new b(m(new u(8.4,8.4)),se);A.rotation.x=-Math.PI/2,A.position.set(a.x,.05,a.z),A.visible=!1,l.add(A);let le=T(new y({map:s.crack,color:7667550,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),ue=new b(m(new u(13.2,13.2)),le);ue.rotation.x=-Math.PI/2,ue.position.set(a.x,.04,a.z-.7),ue.visible=!1,l.add(ue);let j=T(new re({vertexColors:!0,roughness:.94,metalness:0,flatShading:!0})),M=[],N=[],P=[];M.push(U([new v(0,-.9,0),new v(.2,2.1,.18),new v(-.14,4.6,.62),new v(.24,7,1.18),new v(.04,8.9,1.78),new v(-.12,10.3,2.25)],1.72,.42,9,12,et,K,1.3));for(let[e,t,n,r]of[[.95,2.6,.55,.62],[-.85,4.4,.75,.5],[.7,6.3,1.15,.42],[-.55,1.2,-.7,.72]]){let i=new w(r,0);i.scale(1,1.35,1),i.translate(e,t,n),M.push(W(i,4993048))}[[-.36,1,5.4],[.38,1,5.2],[-1,.42,4.3],[1,.38,4.5],[-.92,-.55,3.9],[.95,-.5,4.1],[-.25,-1,3.6],[.3,-1,3.8]].forEach(([e,t,n],r)=>{let i=1/Math.hypot(e,t),a=e*i,o=t*i,ee=(c()-.5)*.7;M.push(U([new v(a*.55,1.75,o*.55),new v(a*n*.34-o*ee*.4,.62,o*n*.34+a*ee*.4),new v(a*n*.68-o*ee,.16,o*n*.68+a*ee),new v(a*n,.52,o*n)],.62,.09,7,9,G,q,2.1+r))}),[[6,-1,.55,5.2,2],[6.5,1,.5,5.4,2.2],[7.1,-.85,-.35,4.6,2.4],[7.6,.9,-.3,4.8,2.5],[8.2,-.45,.95,4.4,2.3],[8.6,.5,.9,4.2,2.4],[9.2,-.15,-.7,3.6,2.1],[9.6,.2,.45,3.2,1.9]].forEach(([e,t,n,r,i],a)=>{let o=1/Math.hypot(t,n),ee=t*o,s=n*o,l=.1*Math.sin(e),u=.35+e*.16,te=new v(l+ee*r*.52,e+i*.42,u+s*r*.52),d=new v(l+ee*r,e+i,u+s*r);N.push(d),M.push(U([new v(l,e,u),te,d],.44-a*.02,.07,7,8,G,K,4.2+a));let f=new v(te.x+ee*1.5+(c()-.5),te.y+1.7,te.z+s*1.5);if(N.push(f),M.push(U([te.clone(),f],.16,.04,5,5,K,q,7.7+a)),n>.4){let e=2.2+c()*1.4,t=new v(te.x+(c()-.5)*.5,te.y-e,te.z+.3);P.push(t),M.push(U([te.clone(),new v(te.x+.18,te.y-e*.55,te.z+.12),t],.055,.025,5,6,q,q,9.1+a))}});let F=new b(m(de(M)),j);F.position.copy(O),F.visible=!1,l.add(F);let I=T(new re({vertexColors:!0,emissive:3124794,emissiveIntensity:.55,roughness:.85,metalness:.04,flatShading:!0})),L=[];for(let e=0;e<4;e++){let t=e/4*Math.PI*2,n=[];for(let e=0;e<=14;e++){let r=e/14,i=t+r*Math.PI*4.3,a=ne.lerp(1.02,.7,r);n.push(new v(Math.cos(i)*a,-.15+r*3,Math.sin(i)*a))}L.push(U(n,.2,.075,6,28,et,q,12+e))}for(let[e,t,n,r]of[[.78,.92,.125,.1],[1.82,.82,.11,-.08]]){let i=new _(t,n,6,22);i.rotateX(Math.PI/2+r),i.translate(0,e,0),L.push(W(i,4993048))}for(let e=0;e<5;e++){let t=e/5*Math.PI*2+.35,n=Math.cos(t),r=Math.sin(t);L.push(U([new v(n*1.3,-.2,r*1.3),new v(n*1.02,1.5,r*1.02),new v(n*.55,2.75,r*.55),new v(n*.12,3.3,r*.12)],.17,.045,6,10,G,q,17+e))}let R=new b(m(de(L)),I);R.position.set(a.x,0,a.z),R.visible=!1,l.add(R);let J=m(de([U([new v(0,-.4,0),new v(.12,1.7,.05),new v(-.06,3.3,.12)],.34,.13,7,7,et,K,21),U([new v(0,2.3,.08),new v(-.95,3.35,.3)],.13,.04,5,4,G,q,22),U([new v(0,2.7,.1),new v(.9,3.8,-.15)],.12,.04,5,4,G,q,23)])),tt=[2.75,2.25,1.72,1.25,.78,.3,-.25,-.85,-1.45,-2.05,-2.6,3.1].map((e,t)=>{let n=4.3+c()*2.9,r=Math.sin(e)*n,i=-Math.cos(e)*n*.82-.6;i>2.6&&Math.abs(r)<3.4&&(r=Math.sign(r||1)*(3.4+c())),i=Math.max(i,-6.4);let a=r<-3.2;return{x:r,z:i,scale:(.92+c()*.5)*(a?.78:1),rot:c()*Math.PI*2,delay:.12+t%6*.09+c()*.05}}),nt=E(new g(J,j,tt.length)),rt=m(new w(1,1));{let e=rt.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getX(t),r=e.getY(t),i=e.getZ(t),a=Math.sin(n*12.9898+r*78.233+i*37.719)*43758.5453,o=.88+(a-Math.floor(a))*.3;e.setXYZ(t,n*o,r*o*.72,i*o)}rt.computeVertexNormals()}let it=T(new re({color:0xffffff,roughness:.92,metalness:0,flatShading:!0,emissive:864016,emissiveIntensity:.5})),at=[],Y=[1989670,2783792,1526304,3507514,2190138,4889662];N.forEach((e,t)=>{at.push({pos:e.clone().add(O).add(new v(0,.55,0)),scale:1.55+c()*.95,rot:c()*Math.PI*2,delay:.25+t%5*.07,sway:1})});for(let e=0;e<20;e++){let e=c()*Math.PI*2,t=Math.sqrt(c());at.push({pos:new v(a.x+Math.cos(e)*t*5.9,9.3+(c()-.35)*1.8-t*1.15,a.z-.7+Math.sin(e)*t*3.4),scale:1.6+c()*1.05,rot:c()*Math.PI*2,delay:.3+t*.35,sway:1})}for(let e=0;e<7;e++)at.push({pos:new v(a.x+(c()-.5)*7.6,7.6+c()*1,a.z+.6+c()*2.2),scale:1.15+c()*.8,rot:c()*Math.PI*2,delay:.45+e*.05,sway:1});P.forEach((e,t)=>{at.push({pos:e.clone().add(O),scale:.42+c()*.22,rot:c()*Math.PI*2,delay:.55+t*.04,sway:1.6})}),tt.forEach(e=>{for(let t=0;t<2;t++)at.push({pos:new v(a.x+e.x+(t===0?0:(c()-.5)*1.5),(t===0?3.85:3.25)*e.scale,a.z+e.z+(t===0?.1:(c()-.5)*1.2)),scale:(t===0?1.35:.95)*e.scale,rot:c()*Math.PI*2,delay:e.delay+.18+t*.08,sway:0})});let ot=E(new g(rt,it,at.length));at.forEach((e,t)=>{B.setHex(Y[t%Y.length]),B.offsetHSL((c()-.5)*.03,0,(c()-.5)*.05),ot.setColorAt(t,B)}),ot.instanceColor&&(ot.instanceColor.needsUpdate=!0);let st=m(new C(1.15,.24,.92)),X=T(new re({color:0xffffff,roughness:.95,flatShading:!0})),ct=[],lt=(e,t,n,r,i)=>{for(let a=0;a<n;a++){let o=a/n*Math.PI*2+c()*.4,ee=r+c()*(i-r);ct.push({x:e+Math.cos(o)*ee,z:t+Math.sin(o)*ee,angle:o,tilt:.45+c()*.65,scale:.8+c()*1.15,delay:c()*.25})}};lt(O.x,O.z,13,1.7,3.1),lt(a.x,a.z,9,1.25,2.15),lt(a.x,a.z+1.4,6,2.6,4.2);let Z=E(new g(st,X,ct.length));ct.forEach((e,t)=>{B.setHex([0x9a8d76,8747622,0xb0a189,7825743][t%4]),Z.setColorAt(t,B)}),Z.instanceColor&&(Z.instanceColor.needsUpdate=!0);let Q=m(new n(.21,0)),ut=T(new re({color:0xffffff,roughness:.96,flatShading:!0})),dt=E(new g(Q,ut,44)),en=Array.from({length:44},(e,t)=>{let n=t<44*.55,r=c()*Math.PI*2,i=n?1.2+c()*1.6:.7+c()*.9,o=1+c()*1.9;return B.setHex([7031850,9075294,5521439,0x9c8b6d][t%4]),dt.setColorAt(t,B),{ox:(n?O.x:a.x)+Math.cos(r)*i,oz:(n?O.z:a.z)+Math.sin(r)*i,vx:Math.cos(r)*o,vz:Math.sin(r)*o,vy:2.6+c()*2.8,scale:.55+c()*1.25,spin:3+c()*6,delay:c()*.16}});dt.instanceColor&&(dt.instanceColor.needsUpdate=!0);let tn=T(ce(0xeaffc4,5234780,{speed:1.15,stretch:1.2,softness:1.25,opacityScale:.42})),nn=[];for(let[e,t,n,r,i,o]of[[a.x-.6,a.z+.4,-.16,.05,.85,2.5],[a.x+2.9,a.z+1.8,-.24,-.08,.55,1.7],[a.x-3.4,a.z+2.4,-.12,.14,.5,1.55],[a.x+.9,a.z-2.2,-.2,-.16,.65,1.9]]){let a=new te(i,o,12.5,12,1,!0);a.rotateZ(n),a.rotateX(r),a.translate(e,5.6,t),nn.push(W(a,0xffffff))}let rn=new b(m(de(nn)),tn);rn.visible=!1,l.add(rn);let an=m(new u(.34,.34)),on=T(new y({map:s.leaf,transparent:!0,opacity:0,side:2,depthWrite:!1})),sn=E(new g(an,on,66)),cn=Array.from({length:66},()=>({x:(c()-.5)*11,z:(c()-.5)*7.5,phase:c(),speed:.1+c()*.09,scale:.75+c()*.7})),ln=new Float32Array(252),un=m(new x),dn=new e(ln,3);dn.setUsage(h),un.setAttribute(`position`,dn);let er=T(new S({map:s.glow,color:0xb6ff8f,size:.34,transparent:!0,opacity:0,depthWrite:!1,blending:2,sizeAttenuation:!0,toneMapped:!1})),tr=new t(un,er);tr.frustumCulled=!1,tr.visible=!1,l.add(tr);let nr=Array.from({length:84},()=>({angle:c()*Math.PI*2,radius:.6+c()*5.6,phase:c(),speed:.07+c()*.1,drift:.25+c()*.6})),rr=T(new y({map:s.ring,color:0xc9ffa8,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),ir=new b(m(new u(3.2,3.2)),rr);ir.rotation.x=-Math.PI/2,ir.position.set(a.x,.16,a.z-.8),ir.visible=!1,l.add(ir);let ar=!0,$=0,or=`carica`,sr=0,cr=!1,lr=!1,ur=e=>{if(!ar)return;$+=e;let t=oe($,V);or=t.phase,sr=t.progress,tn.uniforms.uTime.value=$;let n=k(($-V.chargeEnd)/.62),r=D(n),i=k(($-.98)/.55),ee=n>=1?Math.sin(($-1.44)*5.2)*Math.exp(-($-1.44)*2.6):0;if(or===`carica`){let e=sr;A.visible=!0,A.rotation.z=$*1.5,A.scale.setScalar(.25+ie(e)*1),se.opacity=k(e*1.5)*.95,ue.visible=!0,ue.scale.setScalar(.3+D(e)*.48),le.opacity=.25+e*.65,o.onShake(.05+e*.1,.2)}else ue.visible=!0,ue.scale.setScalar(.78+r*.3),le.opacity=or===`conseguenze`?.55+Math.sin($*2.1)*.13:.92,A.visible=or!==`conseguenze`,A.visible&&(A.rotation.z=$*1.5,A.scale.setScalar(1.25+r*.55),se.opacity=or===`viaggio`?.75:(1-sr)*.7);if(n>0){cr||(cr=!0,o.onShake(.55,.5)),F.visible=!0;let e=ie(n);F.scale.set(.62+r*.38,Math.max(.02,e),.62+r*.38),F.position.y=-1.5*(1-r),F.rotation.z=ee*.035+Math.sin($*.7)*.006*r,F.rotation.x=ee*.02}if(i>0){R.visible=!0;let e=ne.lerp(1.3,1,D(i)),t=or===`conseguenze`?1+Math.sin($*2.6)*.022:1;R.scale.set(e*t,Math.max(.03,ie(i)),e*t),R.rotation.y=(1-D(i))*1.15+$*.045*i,I.emissiveIntensity=.5+i*.35+Math.sin($*3.4)*.16}if($>.95){nt.visible=!0;for(let e=0;e<tt.length;e++){let t=tt[e],n=ie(k(($-.95-t.delay)/.55));z.position.set(a.x+t.x,0,a.z+t.z),z.rotation.set(0,t.rot,0),z.scale.set(t.scale,Math.max(.01,n*t.scale),t.scale),z.updateMatrix(),nt.setMatrixAt(e,z.matrix)}nt.instanceMatrix.needsUpdate=!0}if(n>.08){ot.visible=!0;let e=1+Math.sin($*1.15)*.018;for(let t=0;t<at.length;t++){let n=at[t],i=ie(k(($-V.chargeEnd-n.delay)/.5)),a=Math.max(.001,i*n.scale*(n.sway>0?e:1));z.position.copy(n.pos),n.sway>0&&(z.position.x+=Math.sin($*.7+n.rot)*.09*n.sway*r,z.position.y+=Math.sin($*.9+n.rot*2)*.05*n.sway),z.rotation.set(0,n.rot+$*.02*n.sway,0),z.scale.set(a,a*.82,a),z.updateMatrix(),ot.setMatrixAt(t,z.matrix)}ot.instanceMatrix.needsUpdate=!0}if(n>0){Z.visible=!0;for(let e=0;e<ct.length;e++){let t=ct[e],r=ie(k((n-t.delay)/Math.max(.2,1-t.delay)));z.position.set(t.x+Math.cos(t.angle)*r*.22,.05+Math.sin(t.tilt*r)*.42*t.scale,t.z+Math.sin(t.angle)*r*.22),z.rotation.set(Math.sin(t.angle)*t.tilt*r,-t.angle,-Math.cos(t.angle)*t.tilt*r),z.scale.setScalar(t.scale),z.updateMatrix(),Z.setMatrixAt(e,z.matrix)}Z.instanceMatrix.needsUpdate=!0}if($>.9){dt.visible=!0;for(let e=0;e<44;e++){let t=en[e],n=Math.max(0,$-.9-t.delay),r=2*t.vy/9.8,i=Math.min(n,r);z.position.set(t.ox+t.vx*i,Math.max(.1*t.scale,t.vy*n-4.9*n*n),t.oz+t.vz*i),z.rotation.set(i*t.spin+e,i*t.spin*.7,e*1.3),z.scale.setScalar(t.scale),z.updateMatrix(),dt.setMatrixAt(e,z.matrix)}dt.instanceMatrix.needsUpdate=!0}if($>1.25){rn.visible=!0;let e=k(($-1.25)/.5);tn.uniforms.uOpacity.value=e*(or===`conseguenze`?.72+Math.sin($*1.3)*.13:.9),o.skyTint.setHex(1919526),o.skyTintMix=Math.max(o.skyTintMix,e*.42)}if($>1.3){sn.visible=!0,on.opacity=k(($-1.3)/.6)*.94;for(let e=0;e<66;e++){let t=cn[e],n=(t.phase+$*t.speed)%1;z.position.set(a.x+t.x+Math.sin($*1.4+e*2.1)*.55,8.8*(1-n)+.3,a.z+t.z+Math.cos($*1.1+e*1.7)*.4),z.rotation.set($*2.1+e,$*1.5+e*.6,$*1.2),z.scale.setScalar(t.scale),z.updateMatrix(),sn.setMatrixAt(e,z.matrix)}sn.instanceMatrix.needsUpdate=!0}tr.visible=!0,er.opacity=k($/.9)*.85;for(let e=0;e<84;e++){let t=nr[e],n=(t.phase+$*t.speed)%1,i=t.angle+$*t.drift*.35;ln[e*3]=a.x+Math.cos(i)*t.radius,ln[e*3+1]=.25+n*(2.2+r*4.6),ln[e*3+2]=a.z-.6+Math.sin(i)*t.radius*.82}if(un.getAttribute(`position`).needsUpdate=!0,or===`impatto`){lr||(lr=!0,o.onShake(.88,.6),o.onFlash(`#b4ff9c`,.5)),ir.visible=!0;let e=sr;ir.scale.setScalar(.6+D(e)*3.4),rr.opacity=(1-e)*.85}else ir.visible=!1;if(o.targetDummy){let e=D(i);o.targetDummy.root.position.y=e*.26+(or===`conseguenze`?Math.sin($*1.7)*.03:0),o.targetDummy.root.rotation.z=or===`impatto`?Math.sin(sr*Math.PI*3)*.13*e:Math.sin($*2.3)*.045*e,o.targetDummy.root.rotation.x=Math.sin($*1.9+1)*.035*e}},dr=()=>{$=0,or=`carica`,sr=0,cr=!1,lr=!1,ar=!1,A.visible=!1,ue.visible=!1,F.visible=!1,R.visible=!1,nt.visible=!1,ot.visible=!1,Z.visible=!1,dt.visible=!1,rn.visible=!1,sn.visible=!1,tr.visible=!1,ir.visible=!1,o.targetDummy&&(o.targetDummy.root.position.y=0,o.targetDummy.root.rotation.set(0,0,0))};return{id:`foresta-primordiale`,label:`Foresta Primordiale`,shortLabel:`Foresta`,accent:`#6ee062`,drawCallBudget:H,get phase(){return or},get phaseProgress(){return sr},get active(){return ar},get elapsed(){return $},update:ur,reset:dr,dispose:()=>{dr(),r.remove(l),p.forEach(e=>e.dispose()),d.forEach(e=>e.dispose()),f.forEach(e=>e.dispose())}}}},{id:`sole-nero`,index:5,label:`Sole Nero`,shortLabel:`Sole Nero`,summary:`Eclissi totale, lance d’ombra e fuoco potenziato`,accent:`#ff702e`,createEffect:function(e,t){let{targetPos:n,arenaRadius:r,arenaState:i}=t,a=i.sharedTextures,o=ae(5005),s=new ee;s.name=`Magic_SoleNero`,e.add(s);let l=[],p=[],h=e=>(l.push(e),e),_=e=>(p.push(e),e),v=_(new y({color:196870})),x=new b(h(new m(2.05,24,18)),v);x.position.set(n.x,7.6,n.z+2.6),x.visible=!1,s.add(x);let S=_(new d({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${se}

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
    `})),C=new b(h(new u(11.6,11.6)),S);C.position.set(n.x,7.6,n.z+2.5),C.rotation.y=Math.PI/2,C.visible=!1,s.add(C);let ne=_(new y({map:a.ring,color:0xffc066,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new b(h(new u(5.6,5.6)),ne);w.position.set(n.x,7.6,n.z+2.7),w.rotation.order=`YZX`,w.rotation.y=Math.PI/2,w.visible=!1,s.add(w);let T=h(new c(.28,4.8,5));T.translate(0,2.4,0);let E=_(new re({color:1706018,emissive:8524854,emissiveIntensity:.68,roughness:.24,metalness:.72})),O=new g(T,E,26);O.frustumCulled=!1,O.visible=!1,s.add(O);let le=Array.from({length:26},(e,t)=>({a:t/26*Math.PI*2+(o()-.5)*.16,rad:t<10?.95+o()*.65:2.15+o()*2.25,inwardTilt:.2+o()*.3,scale:.68+o()*.72})),ue=h(new c(.95,7,12,5,!0));ue.translate(0,3.5,0);let j=_(A(0xffe08a,0xff4c12,8128544,4.6)),M=new g(ue,j,8);M.frustumCulled=!1,M.visible=!1,s.add(M);let N=_(new y({map:a.glow,color:5113370,transparent:!0,opacity:0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-1})),P=new b(h(new u(11.4,11.4)),N);P.rotation.x=-Math.PI/2,P.position.set(n.x,.04,n.z),P.visible=!1,s.add(P);let F=_(new y({map:a.crack,color:0xff561c,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),I=new b(h(new u(10.6,10.6)),F);I.rotation.x=-Math.PI/2,I.position.set(n.x,.045,n.z),I.visible=!1,s.add(I);let L=_(new y({map:a.ring,color:0xff8028,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),R=new b(h(new u(3.2,3.2)),L);R.rotation.x=-Math.PI/2,R.position.set(n.x,.25,n.z),R.visible=!1,s.add(R);let z=h(new f(.075,0)),B=_(new y({color:0xff9a36,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),V=new g(z,B,56);V.frustumCulled=!1,V.visible=!1,s.add(V);let H=_(ce(0xffb454,0xd8182a,{speed:6,stretch:2.6,softness:1.4,opacityScale:.95})),U=new b(h(new te(.75,2.35,10.8,16,1,!0)),H);U.position.set(n.x,4.8,n.z),U.visible=!1,s.add(U);let de=!0,W=0,et=`carica`,G=0,K=!1,q=e=>{if(!de)return;W+=e;let t=oe(W,ct);if(et=t.phase,G=t.progress,S.uniforms.uTime.value=W,j.uniforms.uTime.value=W,H.uniforms.uTime.value=W,et===`carica`){let e=G;x.visible=!0,x.scale.setScalar(.2+ie(e)*.85),C.visible=!0,C.scale.setScalar(.35+D(e)*.72),S.uniforms.uOpacity.value=k(e*1.5),w.visible=!0,w.rotation.z=W*1.8,w.scale.setScalar(.25+ie(e)*.85),ne.opacity=e*.92,i.skyTint.setHex(1443090),i.skyTintMix=Math.max(i.skyTintMix,e*.78),P.visible=!0,N.opacity=e*.65,P.scale.setScalar(.35+e*.68)}else if(et===`viaggio`){let e=G;x.visible=!0,x.scale.setScalar(1),C.visible=!0,C.scale.setScalar(1.06+Math.sin(W*8)*.04),S.uniforms.uOpacity.value=1,w.rotation.z=W*2.4,O.visible=!0;let t=D(e);for(let e=0;e<26;e++){let r=le[e],i=n.x+Math.cos(r.a)*r.rad,a=n.z+Math.sin(r.a)*r.rad;X.position.set(i,-.4+t*.35,a),X.rotation.set(-Math.sin(r.a)*r.inwardTilt,0,Math.cos(r.a)*r.inwardTilt),X.scale.set(r.scale*.92,Math.max(.05,t*r.scale),r.scale*.92),X.updateMatrix(),O.setMatrixAt(e,X.matrix)}O.instanceMatrix.needsUpdate=!0,I.visible=!0,F.opacity=e*.85}else if(et===`impatto`){let e=G;K||(K=!0,i.fireBoost=2.65,i.onShake(.92,.72),i.onFlash(`#ff6622`,.62)),U.visible=!0,U.scale.set(1.25-e*.72,1,1.25-e*.72),H.uniforms.uOpacity.value=(1-e)*.96,R.visible=!0,R.scale.setScalar(1+D(e)*5.6),L.opacity=(1-e)*.98,I.visible=!0,F.opacity=.95,N.opacity=.84,i.skyTint.setHex(1180687),i.skyTintMix=.84,M.visible=!0,j.uniforms.uOpacity.value=k(e*1.6)*.98;for(let t=0;t<8;t++){let n=t/8*Math.PI*2+.35,i=r-1.15,a=.88+Math.sin(W*9+t*1.7)*.22;X.position.set(Math.cos(n)*i,0,Math.sin(n)*i),X.rotation.set(0,n,0),X.scale.set(1,ie(e)*a,1),X.updateMatrix(),M.setMatrixAt(t,X.matrix)}M.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.rotation.x=-D(e)*.42,i.targetDummy.root.position.y=Math.sin(e*Math.PI)*.78),V.visible=!0,B.opacity=.95;for(let e=0;e<56;e++){let t=(W*.65+e*.13)%1,r=e*2.39996,i=.9+e%7*.85;X.position.set(n.x+Math.cos(r)*i,t*7.8,n.z+Math.sin(r)*i),X.scale.setScalar(Math.sin(t*Math.PI)*1.55),X.rotation.set(W*3,W*2,0),X.updateMatrix(),V.setMatrixAt(e,X.matrix)}V.instanceMatrix.needsUpdate=!0}else{U.visible=!1,R.visible=!1,x.visible=!0,C.visible=!0,C.scale.setScalar(1.04+Math.sin(W*2.2)*.04),S.uniforms.uOpacity.value=1,w.visible=!0,w.rotation.z=W*.55,ne.opacity=.75,I.visible=!0,F.opacity=.7+Math.sin(W*3)*.16,O.visible=!0;for(let e=0;e<26;e++){let t=le[e],r=n.x+Math.cos(t.a)*t.rad,i=n.z+Math.sin(t.a)*t.rad;X.position.set(r,-.08,i),X.rotation.set(-Math.sin(t.a)*t.inwardTilt,0,Math.cos(t.a)*t.inwardTilt),X.scale.set(t.scale*.94,t.scale,t.scale*.94),X.updateMatrix(),O.setMatrixAt(e,X.matrix)}O.instanceMatrix.needsUpdate=!0,M.visible=!0,j.uniforms.uOpacity.value=.82;for(let e=0;e<8;e++){let t=e/8*Math.PI*2+.35,n=r-1.15,i=.72+Math.sin(W*8+e*1.9)*.22;X.position.set(Math.cos(t)*n,0,Math.sin(t)*n),X.rotation.set(0,t,0),X.scale.set(.9,i,.9),X.updateMatrix(),M.setMatrixAt(e,X.matrix)}M.instanceMatrix.needsUpdate=!0,V.visible=!0,B.opacity=.9;for(let e=0;e<56;e++){let t=(W*.48+e*.13)%1,r=e*2.39996+W*.18,i=1+e%7*.85;X.position.set(n.x+Math.cos(r)*i,t*8.4,n.z+Math.sin(r)*i),X.scale.setScalar(Math.sin(t*Math.PI)*1.4),X.rotation.set(W*2,W,0),X.updateMatrix(),V.setMatrixAt(e,X.matrix)}V.instanceMatrix.needsUpdate=!0}},J=()=>{W=0,et=`carica`,G=0,K=!1,de=!1,x.visible=!1,C.visible=!1,w.visible=!1,O.visible=!1,M.visible=!1,P.visible=!1,I.visible=!1,R.visible=!1,V.visible=!1,U.visible=!1};return{id:`sole-nero`,label:`Sole Nero`,shortLabel:`Sole Nero`,accent:`#ff702e`,drawCallBudget:lt,get phase(){return et},get phaseProgress(){return G},get active(){return de},get elapsed(){return W},update:q,reset:J,dispose:()=>{J(),e.remove(s),l.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`gravita-rovesciata`,index:6,label:`Gravità Rovesciata`,shortLabel:`Gravità`,summary:`Detriti e bersaglio sollevati, poi schianto devastante`,accent:`#c27bff`,createEffect:function(e,t){let{targetPos:n,arenaState:i}=t,a=i.sharedTextures,o=ae(6006),s=new ee;s.name=`Magic_GravitaRovesciata`,e.add(s);let c=[],l=[],f=e=>(c.push(e),e),p=e=>(l.push(e),e),h=p(new d({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${se}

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
    `})),_=new b(f(new u(13.6,13.6)),h);_.rotation.x=-Math.PI/2,_.position.set(n.x,.055,n.z),_.visible=!1,s.add(_);let v=p(new y({map:a.ring,color:0xd08eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),x=new b(f(new u(6.8,6.8)),v);x.rotation.x=-Math.PI/2,x.position.set(n.x,.1,n.z),x.visible=!1,s.add(x);let S=p(ce(0xf2d8ff,9320703,{speed:-5.5,stretch:2.8,softness:1.5,opacityScale:.34})),w=new b(f(new te(4.6,3.2,12.8,20,1,!0)),S);w.position.set(n.x,6,n.z),w.visible=!1,s.add(w);let T=p(new y({map:a.ring,color:0xe6c8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),E=new b(f(new u(5.6,5.6)),T);E.rotation.x=-Math.PI/2,E.position.set(n.x,.5,n.z),E.visible=!1,s.add(E);let A=new b(f(new u(7.2,7.2)),T);A.rotation.x=-Math.PI/2,A.position.set(n.x,7.4,n.z),A.visible=!1,s.add(A);let le=f(new C(.5,.38,.44)),ue=p(new re({color:0xbba88c,emissive:4988282,emissiveIntensity:.38,roughness:.85,metalness:.08})),j=new g(le,ue,64);j.frustumCulled=!1,j.visible=!1,s.add(j);let M=Array.from({length:64},(e,t)=>({a:t/64*Math.PI*2+o()*.4,r:.8+o()*4.8,maxH:3.6+o()*4.4,scale:.52+o()*1.05,rotSpeed:(o()-.5)*5,phase:o()*Math.PI*2})),N=p(new y({map:a.crack,color:0xc27bff,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),P=new b(f(new u(11.4,11.4)),N);P.rotation.x=-Math.PI/2,P.position.set(n.x,.04,n.z),P.visible=!1,s.add(P);let F=f(new C(.07,1.85,.07)),I=p(new y({color:0xe8c8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),L=new g(F,I,38);L.frustumCulled=!1,L.visible=!1,s.add(L);let R=p(new d({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uColor:{value:new r(0xc878ff)}},vertexShader:`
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
      ${se}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.2);
        float band = smoothstep(0.72, 0.94, sin(vUv.y * 28.0 - uTime * 14.0) * 0.5 + 0.5);
        float n = fbm(vec2(vUv.x * 16.0, vUv.y * 8.0 - uTime * 6.0));
        vec3 col = mix(uColor, vec3(1.0), fresnel * 0.65 + band * 0.4);
        float alpha = clamp(fresnel * 1.15 + band * 0.35 * n, 0.0, 1.0) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `})),z=new b(f(new m(1.85,24,16,0,Math.PI*2,0,Math.PI/2)),R);z.position.set(n.x,0,n.z),z.visible=!1,s.add(z);let B=!0,V=0,H=`carica`,U=0,de=!1,W=e=>{if(!B)return;V+=e;let t=oe(V,tt);if(H=t.phase,U=t.progress,h.uniforms.uTime.value=V,S.uniforms.uTime.value=V,R.uniforms.uTime.value=V,H===`carica`){let e=U;_.visible=!0,h.uniforms.uOpacity.value=k(e*1.45),x.visible=!0,x.rotation.z=V*2.4,x.scale.setScalar(.3+ie(e)*1.45),v.opacity=k(e*1.5)*.92,L.visible=!0,I.opacity=e*.78;for(let e=0;e<38;e++){let t=(V*1.6+e*.23)%1,r=e*2.39996,i=1+e%6*.85;J.position.set(n.x+Math.cos(r)*i,t*7.2,n.z+Math.sin(r)*i),J.rotation.set(0,0,0),J.scale.setScalar(1),J.updateMatrix(),L.setMatrixAt(e,J.matrix)}L.instanceMatrix.needsUpdate=!0,i.skyTint.setHex(2625602),i.skyTintMix=Math.max(i.skyTintMix,e*.56)}else if(H===`viaggio`){let e=U;i.gravityScale=-1;let t=D(e);_.visible=!0,h.uniforms.uOpacity.value=.72,w.visible=!0,S.uniforms.uOpacity.value=.65+Math.sin(V*8)*.14,E.visible=!0,E.position.y=.5+t*6,E.rotation.z=-V*3.4,T.opacity=.95,A.visible=!0,A.rotation.z=V*2.8,j.visible=!1;for(let e=0;e<64;e++){let n=M[e];J.position.set(Math.cos(n.a+V*.2)*n.r,.22+t*n.maxH,Math.sin(n.a+V*.2)*n.r),J.rotation.set(V*n.rotSpeed,V*n.rotSpeed*.6,e),J.scale.setScalar(n.scale),J.updateMatrix(),j.setMatrixAt(e,J.matrix)}j.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=t*5.6,i.targetDummy.root.rotation.x=t*Math.PI*1.15,i.targetDummy.root.rotation.z=Math.sin(V*4.5)*.28),L.visible=!0,I.opacity=.92;for(let e=0;e<38;e++){let t=(V*2.4+e*.23)%1,r=e*2.39996,i=1+e%6*.85;J.position.set(n.x+Math.cos(r)*i,t*8.6,n.z+Math.sin(r)*i),J.scale.set(1.05,1.85,1.05),J.updateMatrix(),L.setMatrixAt(e,J.matrix)}L.instanceMatrix.needsUpdate=!0}else if(H===`impatto`){let e=U,t=O(Math.min(1,e*2.1)),n=k((e-.45)/.55);e>.42&&!de&&(de=!0,i.gravityScale=1,i.onShake(1.08,.78),i.onFlash(`#e4c0ff`,.68)),w.visible=e<.45,S.uniforms.uOpacity.value=(1-e*2.2)*.68,A.visible=!1,T.opacity=(1-e)*.75,v.opacity=(1-e)*.85,h.uniforms.uOpacity.value=(1-e*.55)*.9,j.visible=!1;for(let e=0;e<64;e++){let r=M[e],i=ne.lerp(.22+r.maxH,.18,t),a=n>0?Math.sin(n*Math.PI)*.78:0;J.position.set(Math.cos(r.a)*(r.r+n*.55),i+a,Math.sin(r.a)*(r.r+n*.55)),J.rotation.set(V*r.rotSpeed*(1-n*.8),V*.8,e),J.scale.setScalar(r.scale),J.updateMatrix(),j.setMatrixAt(e,J.matrix)}j.instanceMatrix.needsUpdate=!0,i.targetDummy&&(i.targetDummy.root.position.y=ne.lerp(5.6,0,t),i.targetDummy.root.rotation.x=ne.lerp(Math.PI*1.15,Math.PI*.48,t)),e>.42&&(z.visible=!0,z.scale.setScalar(.85+D(n)*4.2),R.uniforms.uOpacity.value=(1-n)*.96,P.visible=!0,P.scale.setScalar(.6+D(n)*.5),N.opacity=k(n*1.45)*.94)}else{z.visible=!1,w.visible=!1,E.visible=!1,A.visible=!1,x.visible=!1,_.visible=!0,h.uniforms.uOpacity.value=.42,P.visible=!0,N.opacity=.72+Math.sin(V*2.4)*.14,L.visible=!0,I.opacity=.42;for(let e=0;e<38;e++){let t=(V*.65+e*.23)%1,r=e*2.39996,i=1.2+e%6*.85;J.position.set(n.x+Math.cos(r)*i,t*5.8,n.z+Math.sin(r)*i),J.scale.set(.75,.75,.75),J.updateMatrix(),L.setMatrixAt(e,J.matrix)}L.instanceMatrix.needsUpdate=!0,j.visible=!1;for(let e=0;e<64;e++){let t=M[e],n=e%4==0?.68+Math.sin(V*1.6+t.phase)*.28:0;J.position.set(Math.cos(t.a)*(t.r+.55),.18+n,Math.sin(t.a)*(t.r+.55)),J.rotation.set(.3+e*.4,t.a,.2),J.scale.setScalar(t.scale),J.updateMatrix(),j.setMatrixAt(e,J.matrix)}j.instanceMatrix.needsUpdate=!0}},et=()=>{V=0,H=`carica`,U=0,de=!1,B=!1,_.visible=!1,x.visible=!1,w.visible=!1,E.visible=!1,A.visible=!1,j.visible=!1,P.visible=!1,L.visible=!1,z.visible=!1};return{id:`gravita-rovesciata`,label:`Gravità Rovesciata`,shortLabel:`Gravità`,accent:`#c27bff`,drawCallBudget:nt,get phase(){return H},get phaseProgress(){return U},get active(){return B},get elapsed(){return V},update:W,reset:et,dispose:()=>{et(),e.remove(s),c.forEach(e=>e.dispose()),l.forEach(e=>e.dispose())}}}},{id:`drago-tempesta`,index:7,label:`Drago Tempesta`,shortLabel:`Drago`,summary:`Drago di fulmini attraversa l’arena con scarica finale`,accent:`#4cd8ff`,createEffect:function(e,t){let{casterPos:n,targetPos:i,arenaState:o}=t,l=(n.x+i.x)/2,f=(n.z+i.z)/2,p=o.sharedTextures,m=ae(7007),h=new ee;h.name=`Magic_DragoTempesta`,e.add(h);let _=[],v=[],x=e=>(_.push(e),e),S=e=>(v.push(e),e),C=S(new y({map:p.ring,color:6479103,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new b(x(new u(20.5,20.5)),C);w.rotation.x=-Math.PI/2,w.position.set(l,10.9,f),w.visible=!1,h.add(w);let T=new b(x(new u(13,13)),C);T.rotation.x=-Math.PI/2,T.position.set(l,9.7,f),T.visible=!1,h.add(T);let E=S(new y({map:p.glow,color:0xffffff,transparent:!0,opacity:0,depthWrite:!1,side:2})),O=new g(x(new u(5.6,3.1)),E,72);O.frustumCulled=!1,O.visible=!1,O.renderOrder=1,h.add(O);let A=new r,le=Array.from({length:72},(e,t)=>{let n=t<20,i=m()*Math.PI*2,a=Math.sqrt(m()),o={vortex:n,a:i,r:.5+m()*3.9,x:l-2.2+Math.cos(i)*a*10.5,z:f+Math.sin(i)*a*12.5,y:n?8.2+m()*1.7:8.5+m()*2.8,s:n?.8+m()*.85:1.2+m()*1.55,spin:.16+m()*.34,phase:m()*Math.PI*2,tilt:(m()-.5)*.55};return n?A.setHex(1055278).lerp(new r(2767971),m()):A.setHex(1450556).lerp(new r(m()>.72?4011107:3952248),m()),O.setColorAt(t,A),o});O.instanceColor&&(O.instanceColor.needsUpdate=!0);let ue=(e,t=0,n=1)=>{if(O.visible=e>.02,E.opacity=e,O.visible){for(let e=0;e<72;e++){let r=le[e];if(r.vortex){let e=r.a+Q*r.spin*(1+t*1.6),a=r.r*(1+t*.6)*n;P.position.set(i.x+Math.cos(e)*a,r.y+Math.sin(Q*.9+r.phase)*.22+t*.5,i.z+Math.sin(e)*a*.72)}else P.position.set(l+(r.x-l)*n+Math.sin(Q*.07+r.phase)*.8,r.y+Math.sin(Q*.35+r.phase)*.3,f+(r.z-f)*n+Math.cos(Q*.055+r.phase)*.8);P.rotation.set(0,Math.PI/2,0),P.rotateZ(r.tilt+Math.sin(Q*.12+r.phase)*.05),P.scale.set(r.s,r.s*.85,1),P.updateMatrix(),O.setMatrixAt(e,P.matrix)}O.instanceMatrix.needsUpdate=!0}},j=x(new te(.36,.44,.96,7));j.rotateX(Math.PI/2);let M=S(new d({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:.96}},vertexShader:`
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
      ${se}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.1);
        float arc = fbm(vec2(vUv.x * 8.0 - uTime * 8.5, vUv.y * 12.0 + uTime * 4.5));
        float bolt = smoothstep(0.60, 0.72, arc);
        vec3 baseCol = mix(vColor * 0.45, vColor * 1.35, fresnel + bolt * 0.6);
        vec3 col = mix(baseCol, vec3(0.95, 1.0, 1.0), smoothstep(0.55, 0.9, fresnel + bolt * 0.85));
        gl_FragColor = vec4(col, uOpacity * clamp(0.62 + fresnel * 0.45 + bolt * 0.4, 0.0, 1.0));
      }
    `})),N=new g(j,M,56),z=new r;for(let e=0;e<56;e++){let t=e/55;t<.22?z.setHex(0xf2feff).lerp(new r(4972799),t/.22):t<.65?z.setHex(4972799).lerp(new r(2059263),(t-.22)/.43):z.setHex(2059263).lerp(new r(7022832),(t-.65)/.35),N.setColorAt(e,z)}N.instanceColor&&(N.instanceColor.needsUpdate=!0),N.frustumCulled=!1,N.visible=!1,h.add(N);let B=x(new c(.24,.85,4));B.translate(0,.34,0);let V=S(new y({color:0xdffbff,transparent:!0,opacity:.92,blending:2,depthWrite:!1,toneMapped:!1})),H=new g(B,V,28);H.frustumCulled=!1,H.visible=!1,h.add(H);let U=x(new c(.72,2.45,4));U.rotateX(Math.PI/2);let de=S(new re({color:795736,emissive:4579583,emissiveIntensity:1.35,roughness:.22,metalness:.58,toneMapped:!1})),W=new b(U,de);W.visible=!1,h.add(W);let et=S(new s({map:p.glow,color:4641535,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),G=new a(et);G.scale.setScalar(3.4),G.visible=!1,h.add(G);let K=x(new c(.14,1.8,5));K.rotateX(-Math.PI*.62);let q=new g(K,V,2);q.frustumCulled=!1,q.visible=!1,h.add(q);let J=S(ce(0xffffff,4115199,{speed:11,stretch:4,softness:1.35,opacityScale:1.15})),tt=new b(x(new te(.95,1.85,13.5,16,1,!0)),J);tt.position.set(i.x,6.2,i.z),tt.visible=!1,h.add(tt);let nt=x(new u(1.15,4.4)),rt=S(new y({map:p.bolt,color:0x9ef4ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),it=new g(nt,rt,30);it.frustumCulled=!1,it.visible=!1,it.renderOrder=2,h.add(it);let at=Array.from({length:30},(e,t)=>({a:m()*Math.PI*2,r:.9+m()*4.5,phase:m()*10,x:l-2.2+(m()*2-1)*9.5,z:f+(m()*2-1)*11.5,y:8.9+m()*2.7,s:.95+m()*1.15,cloud:t<14})),Y=(e,t,n,r)=>{if(it.visible=e>.02||t>.02,rt.opacity=.85,it.visible){for(let a=0;a<30;a++){let o=at[a];if(o.cloud){let t=Math.sin(Q*6.3+o.phase*3.1)+Math.sin(Q*21+o.phase)>1.72-e*.85?1:.001;P.position.set(o.x,o.y,o.z),P.rotation.set(0,Math.PI/2,0),P.rotateZ(Math.sin(Q*17+o.phase)*.16),P.scale.set(t*o.s,t*o.s*1.25,1)}else{let e=(Math.sin(Q*26+o.phase)>.05?1:.01)*t*r;P.position.set(i.x+Math.cos(o.a)*o.r,n,i.z+Math.sin(o.a)*o.r),P.rotation.set(0,o.a,Math.sin(Q*20+a)*.22),P.scale.set(Math.max(.001,e),Math.max(.001,e),1)}P.updateMatrix(),it.setMatrixAt(a,P.matrix)}it.instanceMatrix.needsUpdate=!0}},ot=S(new y({map:p.crack,color:5433599,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),st=new b(x(new u(11.2,11.2)),ot);st.rotation.x=-Math.PI/2,st.position.set(i.x,.04,i.z),st.visible=!1,h.add(st);let X=S(new y({map:p.ring,color:0xc2f8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),ct=new b(x(new u(3.2,3.2)),X);ct.rotation.x=-Math.PI/2,ct.position.set(i.x,.25,i.z),ct.visible=!1,h.add(ct);let lt=(e,t)=>{let n=k(e),r=.7+e*Math.PI*3.1,a=ne.lerp(3.5,.22,n),o=ne.lerp(9.4,1.35,n*n*(3-2*n))+Math.max(0,-e)*2.4;t.set(i.x+Math.cos(r)*a,o,i.z+Math.sin(r)*a*.72)},Z=!0,Q=0,ut=`carica`,dt=0,en=!1,tn=e=>{if(!Z)return;Q+=e;let t=oe(Q,L);if(ut=t.phase,dt=t.progress,M.uniforms.uTime.value=Q,J.uniforms.uTime.value=Q,ut===`carica`){let e=dt;w.visible=!0,w.rotation.z=Q*2.6,w.scale.setScalar(.32+ie(e)*.88),T.visible=!0,T.rotation.z=-Q*3.8,T.scale.setScalar(.28+ie(e)*.85),C.opacity=k(e*1.45)*.92,ue(k(e*1.25)*.85,0,1.18-D(e)*.18),Y(.3+e*.7,0,2.2,1),o.skyTint.setHex(858680),o.skyTintMix=Math.max(o.skyTintMix,e*.68)}else if(ut===`viaggio`){let e=dt;N.visible=!0,H.visible=!0,W.visible=!0,q.visible=!0,G.visible=!0,et.opacity=.78;let t=-.12+e*1.12;lt(t,F),lt(t+.03,I),W.position.copy(F),W.lookAt(I),G.position.copy(F);for(let e=0;e<2;e++){let t=e===0?-1:1;P.position.copy(F),P.quaternion.copy(W.quaternion),P.translateX(t*.36),P.translateY(.32),P.translateZ(-.78),P.rotateZ(t*-.45),P.scale.setScalar(1),P.updateMatrix(),q.setMatrixAt(e,P.matrix)}q.instanceMatrix.needsUpdate=!0;for(let e=0;e<56;e++){let n=t-(e+1)*.0125;lt(n,F),lt(n+.02,I);let r=1-e/61*.76;if(P.position.copy(F),P.lookAt(I),P.scale.set(r*1.05,r*1.05,1.08),P.updateMatrix(),N.setMatrixAt(e,P.matrix),e%2==0){let t=e/2;P.translateY(r*.16),P.rotateX(-.78),P.scale.set(r*.88,r*.92,r*1.15),P.updateMatrix(),H.setMatrixAt(t,P.matrix)}}N.instanceMatrix.needsUpdate=!0,H.instanceMatrix.needsUpdate=!0,ue(.85-e*.12,e),w.rotation.z=Q*2.6,T.rotation.z=-Q*3.8,C.opacity=.78,Y(1,1,2.2,1)}else if(ut===`impatto`){let e=dt;en||(en=!0,o.onShake(1.05,.72),o.onFlash(`#c2f6ff`,.74)),ue(.72*(1-e*.3),1),w.rotation.z=Q*1.8,T.rotation.z=-Q*2.6,C.opacity=.62,Y(1,.75,1.8,.92),N.visible=!1,H.visible=!1,W.visible=!1,q.visible=!1,G.visible=!1,tt.visible=!0,tt.rotation.y=Q*14,tt.scale.set(1.5-e*.65,1,1.5-e*.65),J.uniforms.uOpacity.value=1-e*.55,ct.visible=!0,ct.scale.setScalar(1+D(e)*6),X.opacity=(1-e)*.98,st.visible=!0,ot.opacity=.98,o.targetDummy&&(o.targetDummy.root.position.x=i.x+Math.sin(Q*45)*.16,o.targetDummy.root.rotation.z=Math.sin(Q*38)*.18)}else tt.visible=!1,ct.visible=!1,st.visible=!0,ot.opacity=.66+Math.sin(Q*8)*.2,w.visible=!0,w.rotation.z=Q*.65,T.visible=!0,T.rotation.z=-Q*1.1,C.opacity=.48,ue(.6,.4),Y(.75,.85,1.65,.85)},nn=()=>{Q=0,ut=`carica`,dt=0,en=!1,Z=!1,w.visible=!1,O.visible=!1,T.visible=!1,N.visible=!1,H.visible=!1,W.visible=!1,q.visible=!1,G.visible=!1,tt.visible=!1,it.visible=!1,st.visible=!1,ct.visible=!1};return{id:`drago-tempesta`,label:`Drago Tempesta`,shortLabel:`Drago`,accent:`#4cd8ff`,drawCallBudget:R,get phase(){return ut},get phaseProgress(){return dt},get active(){return Z},get elapsed(){return Q},update:tn,reset:nn,dispose:()=>{nn(),e.remove(h),_.forEach(e=>e.dispose()),v.forEach(e=>e.dispose())}}}},{id:`tempo-fermato`,index:8,label:`Tempo Fermato`,shortLabel:`Tempo`,summary:`Orologio bloccato, bersaglio/detriti/magie congelati e desaturazione`,accent:`#f4df9a`,createEffect:function(e,t){let{casterPos:n,arenaState:r}=t,i=r.sharedTextures,a=ae(8008),o=new ee;o.name=`Magic_TempoFermato`,e.add(o);let s=[],c=[],l=e=>(s.push(e),e),te=e=>(c.push(e),e),p=te(new y({map:i.clock,color:0xffe9aa,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),h=new b(l(new u(9.6,9.6)),p);h.position.set(n.x,4.1,n.z+.9),h.rotation.order=`YZX`,h.rotation.y=Math.PI/2,h.visible=!1,o.add(h);let _=te(new y({map:i.ring,color:0xffe49e,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),v=new b(l(new u(11.4,11.4)),_);v.position.set(n.x,4.1,n.z+1.05),v.rotation.order=`YZX`,v.rotation.y=Math.PI/2,v.visible=!1,o.add(v);let x=te(new y({color:0xfffbe6,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),S=l(new C(.16,3.6,.05));S.translate(0,1.65,0);let w=new b(S,x);w.position.set(n.x,4.1,n.z+.8),w.rotation.order=`YZX`,w.rotation.y=Math.PI/2,w.visible=!1,o.add(w);let re=l(new C(.24,2.35,.06));re.translate(0,1.05,0);let T=new b(re,x);T.position.set(n.x,4.1,n.z+.78),T.rotation.order=`YZX`,T.rotation.y=Math.PI/2,T.visible=!1,o.add(T);let E=te(new d({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),O=new b(l(new m(1,28,18)),E);O.position.set(n.x,1.6,n.z),O.visible=!1,o.add(O);let se=te(new y({map:i.clock,color:0xe6eeff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),ce=new b(l(new u(13.2,13.2)),se);ce.rotation.x=-Math.PI/2,ce.position.set(0,.05,-.5),ce.visible=!1,o.add(ce);let A=new b(l(new u(10.8,10.8)),_);A.rotation.x=-Math.PI/2,A.position.set(0,7.6,-.8),A.visible=!1,o.add(A);let le=l(new f(.15,0)),ue=te(new y({color:0xecf4ff,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),j=new g(le,ue,64);j.frustumCulled=!1,j.visible=!1,o.add(j);let M=Array.from({length:64},()=>{let e=a()*Math.PI*2,t=1+a()*5.8;return{x:Math.cos(e)*t,y:.7+a()*6.2,z:Math.sin(e)*t,rx:a()*Math.PI,ry:a()*Math.PI,s:.55+a()*1.25}}),N=te(new y({map:i.ring,color:0xfff0b8,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),P=new b(l(new u(3.6,3.6)),N);P.rotation.x=-Math.PI/2,P.position.set(0,.16,0),P.visible=!1,o.add(P);let F=!0,I=0,L=`carica`,R=0,z=!1;for(let e=0;e<64;e++){let t=M[e];en.position.set(t.x,t.y,t.z),en.rotation.set(t.rx,t.ry,0),en.scale.set(t.s*.65,t.s*2.1,t.s*.65),en.updateMatrix(),j.setMatrixAt(e,en.matrix)}j.instanceMatrix.needsUpdate=!0;let B=e=>{if(!F)return;I+=e;let t=oe(I,tn);if(L=t.phase,R=t.progress,E.uniforms.uTime.value=I,L===`carica`){let e=R;h.visible=!0,h.scale.setScalar(.2+ie(e)*.85),h.rotation.z=I*2.2,p.opacity=k(e*1.5)*.94,v.visible=!0,v.scale.setScalar(.25+D(e)*.82),v.rotation.z=-I*1.6,_.opacity=k(e*1.4)*.72,w.visible=!0,w.rotation.z=-I*11.2,T.visible=!0,T.rotation.z=-I*2.4,x.opacity=k(e*1.5)*.98}else if(L===`viaggio`){let e=R;O.visible=!0,O.scale.setScalar(.5+D(e)*18),E.uniforms.uOpacity.value=(1-e*.55)*.85,h.rotation.z=ne.lerp(h.rotation.z,0,k(e*4.5)),w.rotation.z=ne.lerp(w.rotation.z,0,k(e*5.2)),T.rotation.z=ne.lerp(T.rotation.z,0,k(e*4.2)),v.rotation.z=-I*(1.6-e*1.5),r.desaturation=D(e)*.88,r.skyTint.setHex(7238528),r.skyTintMix=Math.max(r.skyTintMix,e*.52)}else if(L===`impatto`){let e=R;z||(z=!0,r.timeFrozen=!0,r.desaturation=.94,r.onShake(.72,.44),r.onFlash(`#f4f8ff`,.72)),O.visible=!1,h.rotation.z=0,w.rotation.z=0,T.rotation.z=0,P.visible=!0,P.scale.setScalar(1+D(e)*4.8),N.opacity=(1-e)*.65,p.opacity=.72,_.opacity=.28,A.visible=!0,A.scale.setScalar(.85+D(e)*.25),ce.visible=!0,se.opacity=k(e*1.6)*.36,j.visible=!0,ue.opacity=k(e*1.8)*.78}else P.visible=!1,h.visible=!0,p.opacity=.58,v.visible=!0,_.opacity=.26,A.visible=!0,w.visible=!0,w.rotation.z=0,T.visible=!0,T.rotation.z=0,ce.visible=!0,se.opacity=.34,j.visible=!0,ue.opacity=.78,r.timeFrozen=!0,r.desaturation=.94},V=()=>{I=0,L=`carica`,R=0,z=!1,F=!1,h.visible=!1,v.visible=!1,w.visible=!1,T.visible=!1,O.visible=!1,ce.visible=!1,A.visible=!1,j.visible=!1,P.visible=!1,r.timeFrozen=!1,r.desaturation=0};return{id:`tempo-fermato`,label:`Tempo Fermato`,shortLabel:`Tempo`,accent:`#f4df9a`,drawCallBudget:nn,get phase(){return L},get phaseProgress(){return R},get active(){return F},get elapsed(){return I},update:B,reset:V,dispose:()=>{V(),e.remove(o),s.forEach(e=>e.dispose()),c.forEach(e=>e.dispose())}}}},{id:`muro-guardiano`,index:9,label:`Muro Guardiano`,shortLabel:`Scudo`,summary:`Portale difensivo scolpito cade dal cielo con fumo giada e barriera esagonale`,accent:`#4df0c8`,createEffect:function(e,t){let{casterPos:i,targetPos:a,arenaState:o}=t,s=o.sharedTextures,c=ae(9009),l=new ee;l.name=`Magic_MuroGuardiano`,e.add(l);let f=ne.lerp(i.x,a.x,.23),m=ne.lerp(i.z,a.z,.23),h=Math.atan2(a.x-i.x,a.z-i.z),_=[],v=[],x=e=>(_.push(e),e),S=e=>(v.push(e),e),w=new ee;w.position.set(f,15,m),w.rotation.y=h,w.visible=!1,l.add(w);let T=S(new y({map:s.ring,color:6488020,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),A=new b(x(new u(10.8,10.8)),T);A.rotation.x=-Math.PI/2,A.position.set(f,10.6,m),A.visible=!1,l.add(A);let le=S(new re({map:s.guardianGateBack,color:0xc2ccd2,roughness:.72,metalness:.28})),ue=new b(x(new C(5.9,6.2,1.05)),le);ue.position.set(0,3.1,0),w.add(ue);let j=new E;j.moveTo(-4.15,0),j.quadraticCurveTo(-3.2,.22,-2.55,1.15),j.lineTo(2.55,1.15),j.quadraticCurveTo(3.2,.22,4.15,0),j.quadraticCurveTo(3.25,-.18,2.95,-.12),j.lineTo(-2.95,-.12),j.quadraticCurveTo(-3.25,-.18,-4.15,0);let M=x(new p(j,{depth:1.55,bevelEnabled:!0,bevelThickness:.08,bevelSize:.08,bevelSegments:2}));M.translate(0,0,-.775);let N=S(new re({color:2237996,emissive:730144,emissiveIntensity:.35,roughness:.52,metalness:.42})),P=new b(M,N);P.position.set(0,6.22,0),w.add(P);let F=new E;F.moveTo(-.34,0),F.quadraticCurveTo(-.56,.42,-.3,1.12),F.quadraticCurveTo(-.08,1.48,.16,1.66),F.quadraticCurveTo(.24,1.12,.34,.56),F.quadraticCurveTo(.42,.22,.28,0),F.closePath();let I=x(new p(F,{depth:.32,bevelEnabled:!0,bevelThickness:.04,bevelSize:.03,bevelSegments:2}));I.translate(0,0,-.16);let L=S(new re({color:6046256,emissive:1977382,emissiveIntensity:.28,roughness:.44,metalness:.58})),R=new g(I,L,15);R.frustumCulled=!1;let z=0;for(let e of[-1,1])Y.position.set(e*2.95,3.65,.18),Y.rotation.set(0,e===-1?Math.PI:0,-.62),Y.scale.set(1.95,2.55,1.35),Y.updateMatrix(),R.setMatrixAt(z++,Y.matrix);for(let e=0;e<11;e++){let t=e/10,n=ne.lerp(-2.55,2.55,t),r=5.42+Math.sin(t*Math.PI)*.26,i=(.5-t)*.65,a=.52+Math.sin(t*Math.PI)*.18;Y.position.set(n,r,.64),Y.rotation.set(0,0,i),Y.scale.set(.76,a,.72),Y.updateMatrix(),R.setMatrixAt(z++,Y.matrix)}for(let e of[-1,1])Y.position.set(e*2.38,6.95,.2),Y.rotation.set(0,e===-1?Math.PI:0,-.32),Y.scale.set(.88,.92,.88),Y.updateMatrix(),R.setMatrixAt(z++,Y.matrix);R.instanceMatrix.needsUpdate=!0,w.add(R);let B=S(new y({map:s.guardianGate,transparent:!0,opacity:1,toneMapped:!1})),V=new b(x(new u(5.65,5.95)),B);V.position.set(0,3.05,.56),w.add(V);let H=S(new d({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new r(0xd8fff2)},uRim:{value:new r(2548916)}},vertexShader:`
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
      ${se}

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
    `})),U=new b(x(new u(7.2,6.5)),H);U.position.set(0,3.18,.98),U.visible=!1,w.add(U);let de=S(ce(0xd8fff2,2085024,{speed:9,stretch:2.8,softness:1.4,opacityScale:.38})),W=new b(x(new te(2.8,3.9,18,16,1,!0)),de);W.position.set(f,8.8,m),W.visible=!1,l.add(W);let et=S(new y({map:s.ring,color:8323035,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),G=new b(x(new u(3.8,3.8)),et);G.rotation.x=-Math.PI/2,G.position.set(f,.22,m),G.visible=!1,l.add(G);let K=x(new u(4.2,3.6)),q=S(new y({map:s.glow,color:5672318,transparent:!0,opacity:0,depthWrite:!1,side:2})),J=new g(K,q,22);J.frustumCulled=!1,J.visible=!1,l.add(J);let tt=Array.from({length:22},(e,t)=>{let n=t%2==0?-1:1;return{side:n,xBase:f+n*(2.15+c()*1.9),yBase:.72+c()*2.2,zOff:m+(c()-.5)*1.5,scale:1.15+c()*.9,speed:.65+c()*.8,phase:c()*Math.PI*2}}),nt=x(new n(.28,0)),rt=S(new re({color:9273972,roughness:.9,metalness:.05})),it=new g(nt,rt,36);it.frustumCulled=!1,it.visible=!1,l.add(it);let at=Math.max(2,t.arenaRadius-1.15),X=(e,t)=>{let n=Math.hypot(e,t);if(n<=at)return[e,t];let r=at/n;return[e*r,t*r]},ct=Array.from({length:36},(e,t)=>{let n=t%2==0?-1:1;return{x0:f+(c()-.5)*3.8,z0:m+(c()-.5)*1.4,vx:n*(.65+c()*1.65),vy:1.9+c()*4,vz:(c()-.5)*2.8,rot:(c()-.5)*6.5,s:.42+c()*.68}}),lt=S(new y({map:s.crack,color:5436104,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),Z=new b(x(new u(11.4,10.6)),lt);Z.rotation.x=-Math.PI/2,Z.position.set(f,.045,m),Z.visible=!1,l.add(Z);let Q=!0,ut=0,dt=`carica`,en=0,tn=!1,nn=e=>{if(!Q)return;ut+=e;let t=oe(ut,ot);if(dt=t.phase,en=t.progress,H.uniforms.uTime.value=ut,de.uniforms.uTime.value=ut,dt===`carica`){let e=en;A.visible=!0,A.rotation.z=ut*2.1,A.scale.setScalar(.35+ie(e)*.8),T.opacity=k(e*1.45)*.92,Z.visible=!0,Z.scale.set(.35+e*.4,.25+e*.35,1),lt.opacity=e*.45,o.skyTint.setHex(796708),o.skyTintMix=Math.max(o.skyTintMix,e*.62)}else if(dt===`viaggio`){let e=en,t=O(e);A.visible=!0,T.opacity=(1-e*.6)*.88,w.visible=!0,w.position.y=ne.lerp(15.5,0,t),w.scale.set(1,1+(1-t)*.08,1),W.visible=!0,W.scale.set(1+(1-t)*.35,1,1+(1-t)*.35),de.uniforms.uOpacity.value=.82,Z.visible=!0,lt.opacity=.62}else if(dt===`impatto`){let e=en;tn||(tn=!0,o.onShake(1.06,.72),o.onFlash(`#9affdf`,.68)),A.visible=!1,W.visible=e<.55,de.uniforms.uOpacity.value=(1-e*1.8)*.75;let t=e<.35?Math.sin(e/.35*Math.PI)*.32:0,n=e<.2?1-Math.sin(e/.2*Math.PI)*.065:1;w.visible=!0,w.position.y=t-.14*D(e),w.scale.set(1/Math.sqrt(n),n,1),U.visible=!0,U.scale.set(.85+ie(Math.min(1,e*1.6))*.15,.9+D(e)*.1,1),H.uniforms.uOpacity.value=k(e*1.65)*.72,G.visible=!0,G.scale.setScalar(1+D(e)*5.8),et.opacity=(1-e)*.95,Z.visible=!0,Z.scale.setScalar(.75+D(e)*.35),lt.opacity=.96,J.visible=!0,q.opacity=k(e*2.1)*.74;let r=D(e);for(let e=0;e<22;e++){let t=tt[e];Y.position.set(t.xBase*(.45+r*.65),t.yBase*(.55+r*.45),t.zOff+r*.38),Y.rotation.set(0,0,ut*.25*t.side+t.phase),Y.scale.setScalar(t.scale*(.5+r*.7)),Y.updateMatrix(),J.setMatrixAt(e,Y.matrix)}J.instanceMatrix.needsUpdate=!0,it.visible=!0;let i=e*1.1;for(let e=0;e<36;e++){let t=ct[e],[n,r]=X(t.x0+t.vx*i,t.z0+t.vz*i);Y.position.set(n,Math.max(.16,.2+t.vy*i-6.8*i*i),r),Y.rotation.set(t.rot*i,t.rot*i*.6,0),Y.scale.setScalar(t.s),Y.updateMatrix(),it.setMatrixAt(e,Y.matrix)}it.instanceMatrix.needsUpdate=!0,o.targetDummy&&(o.targetDummy.root.position.z=o.targetDummy.basePos.z-D(e)*1.4,o.targetDummy.root.rotation.x=-D(e)*.22),o.skyTint.setHex(664610),o.skyTintMix=.72}else{W.visible=!1,G.visible=!1,w.visible=!0,w.position.y=-.14,w.scale.set(1,1,1),U.visible=!0,U.scale.set(1,1,1),H.uniforms.uOpacity.value=.34+Math.sin(ut*2.4)*.06,Z.visible=!0,lt.opacity=.72+Math.sin(ut*2.2)*.14,J.visible=!0,q.opacity=.74;for(let e=0;e<22;e++){let t=tt[e];Y.position.set(t.xBase+Math.sin(ut*t.speed+t.phase)*.22,t.yBase+Math.cos(ut*.8+t.phase)*.18,t.zOff+.34),Y.rotation.set(0,0,ut*.12*t.side+t.phase),Y.scale.setScalar(t.scale*(1.06+Math.sin(ut*1.2+t.phase)*.08)),Y.updateMatrix(),J.setMatrixAt(e,Y.matrix)}J.instanceMatrix.needsUpdate=!0,it.visible=!0;for(let e=0;e<36;e++){let t=ct[e],n=1.1,[r,i]=X(t.x0+t.vx*n,t.z0+t.vz*n);Y.position.set(r,.16,i),Y.rotation.set(t.rot*n,t.rot*.6,0),Y.scale.setScalar(t.s),Y.updateMatrix(),it.setMatrixAt(e,Y.matrix)}it.instanceMatrix.needsUpdate=!0}},rn=()=>{ut=0,dt=`carica`,en=0,tn=!1,Q=!1,A.visible=!1,w.visible=!1,w.position.set(f,15,m),w.rotation.y=h,w.scale.set(1,1,1),U.visible=!1,W.visible=!1,G.visible=!1,J.visible=!1,it.visible=!1,Z.visible=!1};return{id:`muro-guardiano`,label:`Muro Guardiano`,shortLabel:`Scudo`,accent:`#4df0c8`,drawCallBudget:st,get phase(){return dt},get phaseProgress(){return en},get active(){return Q},get elapsed(){return ut},update:nn,reset:rn,dispose:()=>{rn(),e.remove(l),_.forEach(e=>e.dispose()),v.forEach(e=>e.dispose())}}}}];export{rn as MAGIC_DEFINITIONS};