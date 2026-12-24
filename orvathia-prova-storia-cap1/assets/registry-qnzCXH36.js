import{$ as e,$t as t,B as n,Bt as r,Ct as i,Et as a,Ft as o,G as s,H as c,J as ee,Jt as l,Kt as u,Ot as te,Pt as d,Q as f,R as p,Rt as m,Tt as h,U as g,Vt as _,X as ne,Yt as v,Z as y,an as b,nn as x,nt as re,ot as ie,q as ae,rt as S,sn as C,tn as w,tt as T,wt as E,z as D}from"./index-DCp1LgAj.js";import{a as O,i as oe,n as se,o as ce,r as le,t as k}from"./magicMath-ByGq2pHo.js";var A=`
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
`;function ue(e,t,n){return new l({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCoreColor:{value:new s(e)},uEdgeColor:{value:new s(t)},uSpeed:{value:n?.speed??4.5},uStretch:{value:n?.stretch??2.2},uSoftness:{value:n?.softness??1.6},uOpacityScale:{value:n?.opacityScale??1}},vertexShader:`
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
      ${A}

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
    `})}function de(e,t,n,r=3.8){return new l({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uInner:{value:new s(e)},uMid:{value:new s(t)},uOuter:{value:new s(n)},uSpeed:{value:r}},vertexShader:`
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
      ${A}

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
    `})}function j(e,t){return new l({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uDeep:{value:new s(e)},uFoam:{value:new s(t)}},vertexShader:`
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
      ${A}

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
    `})}function M(e){return new l({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uMap:{value:e}},vertexShader:`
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
    `})}var N=new d,P={chargeEnd:.88,travelEnd:1.52,impactEnd:2.2},F=10,I=new d,L=new C,R=new C,z={chargeEnd:.72,travelEnd:1.76,impactEnd:2.34},B=12,V=new d,H=new s,et={chargeEnd:.82,travelEnd:1.48,impactEnd:2.12},U=12;function W(e,t,r,a,o,s,c,ee){let l=new g(e),u=l.computeFrenetFrames(o,!1),te=[],d=[],f=[],p=[],m=new C,h=a+1;for(let e=0;e<=o;e++){let n=e/o;l.getPointAt(n,m);let p=u.normals[e],g=u.binormals[e],_=i.lerp(t,r,n**.82)*(1+Math.sin(n*Math.PI)*.1);H.copy(s).lerp(c,n);for(let e=0;e<h;e++){let t=e/a*Math.PI*2,r=1+Math.sin(t*3+ee+n*5)*.09,i=Math.sin(t)*_*r,o=Math.cos(t)*_*r;te.push(m.x+o*p.x+i*g.x,m.y+o*p.y+i*g.y,m.z+o*p.z+i*g.z),d.push(e/a,n);let s=.86+.14*Math.sin(t*3+ee*1.7);f.push(H.r*s,H.g*s,H.b*s)}}for(let e=0;e<o;e++)for(let t=0;t<a;t++){let n=e*h+t,r=n+h;p.push(n,r,n+1,r,r+1,n+1)}let _=new n;return _.setAttribute(`position`,new T(te,3)),_.setAttribute(`uv`,new T(d,2)),_.setAttribute(`color`,new T(f,3)),_.setIndex(p),_.computeVertexNormals(),_}function G(e){let t=[],r=[],i=[],a=[];for(let n of e){let e=n.index?n.toNonIndexed():n,o=e.getAttribute(`position`),s=e.getAttribute(`normal`),c=e.getAttribute(`uv`),ee=e.getAttribute(`color`);for(let e=0;e<o.count;e++)t.push(o.getX(e),o.getY(e),o.getZ(e)),r.push(s?s.getX(e):0,s?s.getY(e):1,s?s.getZ(e):0),i.push(c?c.getX(e):0,c?c.getY(e):0),a.push(ee?ee.getX(e):1,ee?ee.getY(e):1,ee?ee.getZ(e):1);e!==n&&e.dispose(),n.dispose()}let o=new n;return o.setAttribute(`position`,new T(t,3)),o.setAttribute(`normal`,new T(r,3)),o.setAttribute(`uv`,new T(i,2)),o.setAttribute(`color`,new T(a,3)),o}function K(e,t){H.setHex(t);let n=e.getAttribute(`position`).count,r=new Float32Array(n*3);for(let e=0;e<n;e++)r[e*3]=H.r,r[e*3+1]=H.g,r[e*3+2]=H.b;return e.setAttribute(`color`,new D(r,3)),e}var q=new s(3810322),J=new s(5913118),tt=new s(8016432),nt=new s(4160052),Y=new d,rt={chargeEnd:.78,travelEnd:1.72,impactEnd:2.38},it=9,at=new d,ot={chargeEnd:.85,travelEnd:1.44,impactEnd:2.12},st=9,X=new d,ct={chargeEnd:.72,travelEnd:1.18,impactEnd:1.88},lt=12,Z=new d,ut={chargeEnd:.88,travelEnd:1.48,impactEnd:2.15},dt=10,Q=new d,en=new C,tn={chargeEnd:.82,travelEnd:1.28,impactEnd:1.92},nn=10,rn=new d,an={chargeEnd:.85,travelEnd:1.48,impactEnd:2.02},on=10,sn=[{id:`squarcio-cielo`,index:1,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,summary:`Fendente verticale, spalti spezzati, fenditura cosmica permanente`,accent:`#5ce6ff`,createEffect:function(e,t){let{casterPos:n,targetPos:r,arenaState:c}=t,u=c.sharedTextures,d=se(1001),f=new re;f.name=`Magic_SquarcioDelCielo`,e.add(f);let p=[],g=[],_=e=>(p.push(e),e),v=e=>(g.push(e),e),y=v(new a({map:u.ring,color:8122111,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),b=new h(_(new m(3.8,3.8)),y);b.position.set(n.x,1.55,n.z-.15),b.rotation.order=`YZX`,b.rotation.y=Math.PI/2,b.visible=!1,f.add(b);let x=_(new o(.11,0)),ae=v(new a({color:0xbef8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),S=new ie(x,ae,34);S.frustumCulled=!1,S.visible=!1,f.add(S);let w=Array.from({length:34},()=>{let e=d()*Math.PI*2,t=(d()-.4)*2.5;return new C(Math.cos(e)*(2+d()*1.8),t,Math.sin(e)*(1.2+d()*1.1))}),T=v(new l({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new s(0xf0feff)},uRim:{value:new s(4114687)}},vertexShader:`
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
      ${A}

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
    `})),E=new h(_(new m(5.6,11.4)),T);E.rotation.y=Math.PI/2,E.visible=!1,f.add(E);let D=v(ue(0xf4ffff,4379391,{speed:7.5,stretch:3,softness:1.4,opacityScale:1.05})),de=new h(_(new ee(.65,1.85,22.5,16,1,!0)),D);de.position.set(0,9.5,-12.6),de.visible=!1,f.add(de);let j=v(new a({map:u.ring,color:0xc28eff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),M=new h(_(new m(4.2,4.2)),j);M.position.set(0,3.4,-11.4),M.visible=!1,f.add(M);let N=_(new ne(.42,0)),P=v(new te({color:0xcbb89e,roughness:.88,metalness:.05})),F=new ie(N,P,46);F.frustumCulled=!1,F.visible=!1,f.add(F);let I=Array.from({length:46},(e,t)=>({x0:(d()-.5)*7.2,y0:1.4+d()*5.8,z0:-12.8+(d()-.5)*2.4,vx:(d()-.5)*9.5+(t%2==0?-2:2),vy:2.5+d()*6.8,vz:1.6+d()*7.5,rotSpeed:(d()-.5)*7.5,scale:.42+d()*.95,rx:d()*Math.PI,ry:d()*Math.PI})),L=v(new l({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${A}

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
    `})),R=new h(_(new m(8.2,19.6)),L);R.name=`SquarcioRiftPlane`,R.position.set(0,6.2,-15.2),R.visible=!1,f.add(R);let z=v(new a({map:u.skyRift,color:0xae9eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),B=new h(_(new m(9,20.6)),z);B.name=`SquarcioRiftBack`,B.position.set(0,6.2,-15.5),B.visible=!1,f.add(B);let V=v(new l({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new s(0xeefeff)},uOuter:{value:new s(4114687)}},vertexShader:`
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
      ${A}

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
    `})),H=new h(_(new m(1.65,16.8)),V);H.rotation.x=-Math.PI/2,H.position.set(0,.035,(n.z+r.z)/2-2.2),H.visible=!1,f.add(H);let et=_(new m(1.1,4.4)),U=v(new a({map:u.bolt,color:0xaef6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),W=new ie(et,U,10);W.name=`SquarcioRiftArcs`,W.frustumCulled=!1,W.visible=!1,f.add(W);let G=!0,K=0,q=`carica`,J=0,tt=!1,nt=e=>{if(!G)return;K+=e;let t=ce(K,tn);if(q=t.phase,J=t.progress,L.uniforms.uTime.value=K,T.uniforms.uTime.value=K,D.uniforms.uTime.value=K,V.uniforms.uTime.value=K,q===`carica`){let e=J;b.visible=!0,b.rotation.z=K*3.1,b.scale.setScalar(.3+oe(e)*.92),y.opacity=Math.sin(k(e)*Math.PI*.85)*.98,S.visible=!0,ae.opacity=Math.min(1,e*1.45);let t=1-le(e);for(let e=0;e<34;e++)en.copy(w[e]).multiplyScalar(.12+t*1.05),Q.position.set(n.x+en.x,1.55+en.y,n.z-.15+en.z),Q.rotation.set(K*5+e,K*3.5,0),Q.scale.set(.55+(1-t)*.65,1.25+(1-t)*.85,.55),Q.updateMatrix(),S.setMatrixAt(e,Q.matrix);S.instanceMatrix.needsUpdate=!0,H.visible=e>.45,V.uniforms.uOpacity.value=k((e-.45)/.55)*.72,H.scale.set(.52,.35,1)}else if(q===`viaggio`){let e=J;y.opacity=Math.max(0,(1-e*2.8)*.9),b.visible=y.opacity>.01,S.visible=!1,E.visible=!0;let t=i.lerp(n.z-.2,-13.6,le(e));if(E.position.set(0,3.8,t),E.scale.set(1.15+e*1.25,.95+e*.9,1),T.uniforms.uOpacity.value=e<.86?1:(1-e)*7,H.visible=!0,H.scale.set(.85+e*.55,k(.28+e*.88),1),V.uniforms.uOpacity.value=.95,c.targetDummy&&t<r.z+.6){let e=k((r.z+.6-t)/3.8);c.targetDummy.root.position.x=r.x+e*1.3,c.targetDummy.root.rotation.z=-e*.48}}else if(q===`impatto`){let e=J;if(tt||(tt=!0,c.shatteredStand=!0,c.onShake(.95,.68),c.onFlash(`#d8f8ff`,.62)),E.visible=!1,b.visible=!1,de.visible=!0,de.scale.set(1.65-e*.95,1,1.65-e*.95),D.uniforms.uOpacity.value=(1-e)*1.05,M.visible=!0,M.scale.setScalar(.8+O(e)*5.8),M.rotation.z=K*1.5,j.opacity=(1-e)*.95,R.visible=!0,R.scale.set(oe(Math.min(1,e*1.4)),O(Math.min(1,e*1.25)),1),L.uniforms.uOpacity.value=k(e*1.7),B.visible=!0,B.scale.copy(R.scale),z.opacity=k(e*1.5)*.48,c.backStand){let t=O(e);c.backStand.position.y=c.backStandBasePos.y-t*2.15,c.backStand.rotation.x=-t*.26,c.backStand.rotation.z=t*.065,c.backStand.scale.set(1+t*.2,1-t*.16,1)}F.visible=!0;let t=e*1.18;for(let e=0;e<46;e++){let n=I[e],r=n.x0+n.vx*t,i=Math.max(.18,n.y0+n.vy*t-6.4*t*t),a=n.z0+n.vz*t;Q.position.set(r,i,a),Q.rotation.set(n.rx+n.rotSpeed*t,n.ry+n.rotSpeed*t*.7,0),Q.scale.setScalar(n.scale),Q.updateMatrix(),F.setMatrixAt(e,Q.matrix)}F.instanceMatrix.needsUpdate=!0,c.skyTint.setHex(1971776),c.skyTintMix=Math.max(c.skyTintMix,e*.56)}else{de.visible=!1,M.visible=!1,R.visible=!0;let e=1+Math.sin(K*2)*.032;R.scale.set(e,1,1),L.uniforms.uOpacity.value=1,B.visible=!0,B.scale.set(e*1.05,1.02,1),z.opacity=.42+Math.sin(K*3.2)*.1,H.visible=!0,V.uniforms.uOpacity.value=.84+Math.sin(K*3)*.14,H.scale.set(1.05,1.28,1),W.visible=!0,U.opacity=.8;for(let e=0;e<10;e++){let t=Math.sin(K*16+e*3.7)>.35?1:.001,n=e%2==0?1:-1,r=1.4+e%5*2.4;Q.position.set(n*(1.85+Math.sin(K+e)*.35),r,-14.8),Q.rotation.set(0,0,n*.45+Math.sin(K*8+e)*.18),Q.scale.set(t*.9,t*.85,1),Q.updateMatrix(),W.setMatrixAt(e,Q.matrix)}W.instanceMatrix.needsUpdate=!0,F.visible=!0;let t=c.gravityScale;for(let e=0;e<46;e++){let n=I[e],r=e<14?2.2+e%5*1.4+Math.sin(K*1.6+e)*.45:t<.6?.9+Math.sin(K*1.4+e)*.35:0,i=e<14?.55:2.1,a=Math.max(.22,n.y0+n.vy*i-6.4*i*i);Q.position.set(n.x0+n.vx*i*.72,e<14?r:a+r,n.z0+n.vz*i*.7),Q.rotation.set(n.rx+K*(e<14?.4:0)+n.rotSpeed*1.1,n.ry+n.rotSpeed*.8,0),Q.scale.setScalar(n.scale),Q.updateMatrix(),F.setMatrixAt(e,Q.matrix)}F.instanceMatrix.needsUpdate=!0}},Y=()=>{K=0,q=`carica`,J=0,tt=!1,G=!1,b.visible=!1,S.visible=!1,E.visible=!1,de.visible=!1,M.visible=!1,F.visible=!1,R.visible=!1,B.visible=!1,H.visible=!1,W.visible=!1};return{id:`squarcio-cielo`,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,accent:`#5ce6ff`,drawCallBudget:nn,get phase(){return q},get phaseProgress(){return J},get active(){return G},get elapsed(){return K},update:nt,reset:Y,dispose:()=>{Y(),e.remove(f),p.forEach(e=>e.dispose()),g.forEach(e=>e.dispose())}}}},{id:`caduta-luna`,index:2,label:`Caduta Luna`,shortLabel:`Luna`,summary:`Luna precipita, cratere luminoso e gravità ridotta`,accent:`#a9bfff`,createEffect:function(e,n){let{targetPos:r,arenaState:s}=n,c=s.sharedTextures,l=se(2002),u=new re;u.name=`Magic_CadutaLuna`,e.add(u);let d=[],f=[],p=e=>(d.push(e),e),g=e=>(f.push(e),e),_=g(new a({map:c.ring,color:0xbacaff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),v=new h(p(new m(8.8,8.8)),_);v.rotation.x=-Math.PI/2,v.position.set(r.x,8.6,r.z),v.visible=!1,u.add(v);let y=g(new te({map:c.moon,color:0xd0d8f8,emissive:3886486,emissiveIntensity:.52,roughness:.82,metalness:.06})),b=new h(p(new t(2.55,28,20)),y);b.visible=!1,u.add(b);let S=g(new x({map:c.glow,color:9349375,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),C=new w(S);C.visible=!1,u.add(C);let T=g(de(0xfff4c8,0xff8a2b,0xc82218,4.8)),E=new h(p(new ae(3.25,10.6,18,6,!0)),T);E.visible=!1,u.add(E);let D=g(new a({map:c.ring,color:0xc2d8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),A=new h(p(new m(9.4,9.4)),D);A.rotation.set(-Math.PI*.42,.16,0),A.position.set(r.x,1.35,r.z),A.visible=!1,u.add(A);let j=g(new a({map:c.crack,color:8697087,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),M=new h(p(new m(11.4,11.4)),j);M.rotation.x=-Math.PI/2,M.position.set(r.x,.04,r.z),M.visible=!1,u.add(M);let I=g(new a({map:c.ring,color:0xe6eeff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),L=new h(p(new m(3,3)),I);L.rotation.x=-Math.PI/2,L.position.set(r.x,.25,r.z),L.visible=!1,u.add(L);let R=g(ue(0xe8f2ff,6065407,{speed:3.6,stretch:2.2,softness:1.5,opacityScale:.85})),z=new h(p(new ee(3.8,2.4,16.5,18,1,!0)),R);z.position.set(r.x,7.6,r.z),z.visible=!1,u.add(z);let B=p(new ne(.35,0)),V=g(new te({color:0x9ea2b8,emissive:2503782,emissiveIntensity:.28,roughness:.88,metalness:.08})),H=new ie(B,V,52);H.frustumCulled=!1,H.visible=!1,u.add(H);let et=Array.from({length:52},(e,t)=>{let n=t<22;return{isRim:n,a:t/(n?22:30)*Math.PI*2+l()*.4,r:n?2.55+l()*1.15:1.2+l()*4.8,baseY:n?.16:.85+l()*3.8,scale:n?.9+l()*1.1:.34+l()*.58,phase:l()*Math.PI*2,speed:.45+l()*.85}}),U=p(new o(.09,0)),W=g(new a({color:0xd4e6ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),G=new ie(U,W,42);G.frustumCulled=!1,G.visible=!1,u.add(G);let K=!0,q=0,J=`carica`,tt=0,nt=!1,Y=e=>{if(!K)return;q+=e;let t=ce(q,P);if(J=t.phase,tt=t.progress,T.uniforms.uTime.value=q,R.uniforms.uTime.value=q,J===`carica`){let e=tt;v.visible=!0,v.rotation.z=q*1.6,v.scale.setScalar(.3+oe(e)*.95),_.opacity=k(e*1.45)*.94,b.visible=!0,b.position.set(r.x+1.7,13.4,r.z-2),b.scale.setScalar(.3+O(e)*.72),b.rotation.y=q*.45,C.visible=!0,C.position.copy(b.position),C.scale.setScalar(4.2+e*4.8),S.opacity=e*.85,s.skyTint.setHex(1580100),s.skyTintMix=Math.max(s.skyTintMix,e*.56)}else if(J===`viaggio`){let t=tt,n=le(t);b.visible=!0,b.position.set(i.lerp(r.x+1.7,r.x,n),i.lerp(13.4,.95,n),i.lerp(r.z-2,r.z,n)),b.scale.setScalar(1),b.rotation.x+=e*1.6,C.visible=!0,C.position.copy(b.position),C.scale.setScalar(9),S.opacity=.92,E.visible=!0,E.position.set(b.position.x+.45,b.position.y+3.8,b.position.z-.55),E.rotation.z=-.22,E.rotation.x=.16,T.uniforms.uOpacity.value=(1-t*.15)*.96,_.opacity=(1-t)*.75}else if(J===`impatto`){let e=tt;nt||(nt=!0,s.gravityScale=.35,s.onShake(1.05,.82),s.onFlash(`#e6eeff`,.7)),v.visible=!1,E.visible=!1,b.visible=!0,b.position.set(r.x,.65-O(e)*.58,r.z),C.position.copy(b.position),C.scale.setScalar(8.4),S.opacity=.7,z.visible=!0,z.scale.set(.65+O(e)*.95,1,.65+O(e)*.95),R.uniforms.uOpacity.value=(1-e*.78)*.92,A.visible=!0,A.rotation.z=q*.75,A.scale.setScalar(.5+oe(e)*.65),D.opacity=k(e*1.4)*.72,M.visible=!0,M.scale.setScalar(.55+O(e)*.9),j.opacity=.98,L.visible=!0,L.scale.setScalar(1+O(e)*6.5),I.opacity=(1-e)*.98,H.visible=!0;let t=O(e);for(let e=0;e<52;e++){let n=et[e],i=n.isRim?n.baseY+t*.45:n.baseY*t*1.6;N.position.set(r.x+Math.cos(n.a)*(n.r*(.45+.55*t)),i,r.z+Math.sin(n.a)*(n.r*(.45+.55*t))),N.rotation.set(q*n.speed+e,q*.6,0),N.scale.setScalar(n.scale),N.updateMatrix(),H.setMatrixAt(e,N.matrix)}H.instanceMatrix.needsUpdate=!0,s.targetDummy&&(s.targetDummy.root.position.set(r.x+1.85,O(e)*2.2,r.z+1.25),s.targetDummy.root.rotation.x=e*.65)}else{L.visible=!1,M.visible=!0,j.opacity=.78+Math.sin(q*2.2)*.14,z.visible=!0,z.scale.setScalar(1.05+Math.sin(q*1.4)*.05),R.uniforms.uOpacity.value=.32,A.visible=!0,A.rotation.z=q*.32,A.scale.setScalar(1.12),D.opacity=.68,b.visible=!0,b.position.set(r.x,.06,r.z),b.rotation.y+=e*.12,C.visible=!0,C.position.set(r.x,.9,r.z),C.scale.setScalar(8.2+Math.sin(q*1.8)*.65),S.opacity=.6,H.visible=!0;for(let e=0;e<52;e++){let t=et[e],n=t.isRim?0:Math.sin(q*t.speed+t.phase)*.62,i=t.isRim?0:q*.12;N.position.set(r.x+Math.cos(t.a+i)*t.r,t.baseY+n,r.z+Math.sin(t.a+i)*t.r),N.rotation.set(q*.4*t.speed+e,q*.3,0),N.scale.setScalar(t.scale),N.updateMatrix(),H.setMatrixAt(e,N.matrix)}H.instanceMatrix.needsUpdate=!0,G.visible=!0,W.opacity=.88;for(let e=0;e<42;e++){let t=(q*.34+e*.17)%1,n=e*2.39996+q*.28,i=1.4+e%6*.85;N.position.set(r.x+Math.cos(n)*i,t*7.8,r.z+Math.sin(n)*i),N.scale.setScalar(Math.sin(t*Math.PI)*1.4),N.rotation.set(q,q*.7,0),N.updateMatrix(),G.setMatrixAt(e,N.matrix)}G.instanceMatrix.needsUpdate=!0,s.targetDummy&&(s.targetDummy.root.position.y=2.15+Math.sin(q*1.2)*.42)}},rt=()=>{q=0,J=`carica`,tt=0,nt=!1,K=!1,v.visible=!1,b.visible=!1,C.visible=!1,E.visible=!1,A.visible=!1,M.visible=!1,L.visible=!1,z.visible=!1,H.visible=!1,G.visible=!1};return{id:`caduta-luna`,label:`Caduta Luna`,shortLabel:`Luna`,accent:`#a9bfff`,drawCallBudget:F,get phase(){return J},get phaseProgress(){return tt},get active(){return K},get elapsed(){return q},update:Y,reset:rt,dispose:()=>{rt(),e.remove(u),d.forEach(e=>e.dispose()),f.forEach(e=>e.dispose())}}}},{id:`mare-celeste`,index:3,label:`Mare Celeste`,shortLabel:`Mare`,summary:`Oceano sopra l’arena crolla e allaga la pedana`,accent:`#4ad4ff`,createEffect:function(e,t){let{arenaRadius:n,arenaState:r}=t,s=r.sharedTextures,c=se(3003),l=new re;l.name=`Magic_MareCeleste`,e.add(l);let te=[],d=[],f=e=>(te.push(e),e),p=e=>(d.push(e),e),g=p(M(s.water)),_=new h(f(new m((n+1.2)*2,(n+1.2)*2,22,22)),g);_.rotation.x=Math.PI/2,_.position.y=8.4,_.visible=!1,l.add(_);let ne=p(new a({map:s.ring,color:0xc2f6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),v=new h(f(new m(13.2,13.2)),ne);v.rotation.x=-Math.PI/2,v.position.y=8.25,v.visible=!1,l.add(v);let y=p(j(749496,0xe8fdff)),b=new h(f(new ee(n*.94,n*.98,9.6,36,1,!0)),y);b.position.y=4.6,b.visible=!1,l.add(b);let x=f(new ae(.88,5.2,12,1,!0));x.translate(0,2.6,0);let S=p(j(2668784,0xf2ffff)),C=new ie(x,S,12);C.frustumCulled=!1,C.visible=!1,l.add(C);let w=p(new a({map:s.ring,color:0xe6fcff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),T=new h(f(new m(4.4,4.4)),w);T.rotation.x=-Math.PI/2,T.position.y=.42,T.visible=!1,l.add(T);let E=f(new o(.12,0)),D=p(new a({color:9170687,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),A=new ie(E,D,68);A.frustumCulled=!1,A.visible=!1,l.add(A);let ue=Array.from({length:68},()=>({a:c()*Math.PI*2,r:c()*(n-.25),hOff:c()*6.5,speed:.7+c()*1.1,scale:.55+c()*1.25})),de=p(M(s.water)),N=f(new m((n-.08)*2,(n-.08)*2,28,28)),P=new h(N,de);P.rotation.x=-Math.PI/2,P.position.y=.4,P.visible=!1,l.add(P);let F=p(new a({color:0xf2fdff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),I=new h(f(new u(n-.62,n-.12,42)),F);I.rotation.x=-Math.PI/2,I.position.y=.45,I.visible=!1,l.add(I);let L=p(new a({map:s.glow,color:3725567,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),R=new h(f(new m(14,14)),L);R.rotation.x=-Math.PI/2,R.position.y=.48,R.visible=!1,l.add(R);let z=!0,B=0,V=`carica`,H=0,et=!1,U=e=>{if(!z)return;B+=e;let t=ce(B,ot);if(V=t.phase,H=t.progress,g.uniforms.uTime.value=B,de.uniforms.uTime.value=B,y.uniforms.uTime.value=B,S.uniforms.uTime.value=B,s.water.offset.x=B*.14%1,s.water.offset.y=B*.09%1,V===`carica`){let e=H;_.visible=!0,_.scale.setScalar(.25+oe(e)*.78),_.position.y=8.4+Math.sin(B*3)*.14,g.uniforms.uOpacity.value=k(e*1.4)*.9,v.visible=!0,v.rotation.z=-B*1.3,v.scale.setScalar(.35+O(e)*.75),ne.opacity=k(e*1.35)*.85,r.skyTint.setHex(1458798),r.skyTintMix=Math.max(r.skyTintMix,e*.45)}else if(V===`viaggio`){let e=H,t=le(e);_.visible=!0,_.position.y=i.lerp(8.4,.8,t),g.uniforms.uOpacity.value=.95,ne.opacity=(1-e)*.82,b.visible=!0,b.scale.set(1,.3+e*.9,1),b.position.y=i.lerp(7.2,3.4,t),y.uniforms.uOpacity.value=.88,A.visible=!0,D.opacity=.85;let n=_.position.y;for(let e=0;e<68;e++){let t=ue[e],r=(B*(1.2+t.speed*.5)+t.hOff*.17)%1,a=i.lerp(Math.max(1.2,n-.35),.35,r);at.position.set(Math.cos(t.a)*t.r,a,Math.sin(t.a)*t.r),at.scale.set(t.scale*.28,t.scale*3.1,t.scale*.28),at.rotation.set(0,0,0),at.updateMatrix(),A.setMatrixAt(e,at.matrix)}A.instanceMatrix.needsUpdate=!0}else if(V===`impatto`){let e=H;et||(et=!0,r.onShake(.85,.65),r.onFlash(`#aef8ff`,.6)),_.visible=!1,v.visible=!1;let t=(1-e)*.85;y.uniforms.uOpacity.value=t,b.visible=t>.01,C.visible=!0;let i=Math.sin(e*Math.PI)*1.55;S.uniforms.uOpacity.value=(1-e*.45)*.95;for(let e=0;e<12;e++){let t=e/12*Math.PI*2,r=n-.85;at.position.set(Math.cos(t)*r,.25,Math.sin(t)*r),at.rotation.set(0,-t,-.22),at.scale.set(.95,Math.max(.05,i),.95),at.updateMatrix(),C.setMatrixAt(e,at.matrix)}C.instanceMatrix.needsUpdate=!0,T.visible=!0,T.scale.setScalar(1+O(e)*3.4),w.opacity=(1-e)*.98,P.visible=!0,P.position.y=.1+O(e)*.34,de.uniforms.uOpacity.value=k(e*1.6)*.86,I.visible=!0,F.opacity=k(e*1.5)*.82,R.visible=!0,L.opacity=k(e*1.5)*.28,A.visible=!0,D.opacity=(1-e*.4)*.92;for(let t=0;t<68;t++){let n=ue[t],r=Math.sin(e*Math.PI)*(2.2+n.speed*2.1);at.position.set(Math.cos(n.a)*(n.r*(.82+e*.22)),.42+r,Math.sin(n.a)*(n.r*(.82+e*.22))),at.scale.setScalar(n.scale),at.updateMatrix(),A.setMatrixAt(t,at.matrix)}A.instanceMatrix.needsUpdate=!0}else{T.visible=!1,b.visible=!1,C.visible=!1,P.visible=!0,P.position.y=.42+Math.sin(B*2)*.05,de.uniforms.uOpacity.value=.84,I.visible=!0,I.position.y=P.position.y+.06,F.opacity=.56+Math.sin(B*2.8)*.18,R.visible=!0,L.opacity=.2+Math.sin(B*1.9)*.06,A.visible=!0,D.opacity=.54;for(let e=0;e<68;e++){let t=ue[e],n=Math.abs(Math.sin(B*t.speed*1.8+t.hOff))*.36;at.position.set(Math.cos(t.a+B*.06)*t.r,P.position.y+n,Math.sin(t.a+B*.06)*t.r),at.scale.setScalar(t.scale*.36),at.updateMatrix(),A.setMatrixAt(e,at.matrix)}A.instanceMatrix.needsUpdate=!0,r.targetDummy&&(r.targetDummy.root.position.y=.34+Math.sin(B*2.3)*.12,r.targetDummy.root.rotation.z=Math.sin(B*1.6)*.14)}},W=()=>{B=0,V=`carica`,H=0,et=!1,z=!1,_.visible=!1,v.visible=!1,b.visible=!1,C.visible=!1,T.visible=!1,A.visible=!1,P.visible=!1,I.visible=!1,R.visible=!1};return{id:`mare-celeste`,label:`Mare Celeste`,shortLabel:`Mare`,accent:`#4ad4ff`,drawCallBudget:st,get phase(){return V},get phaseProgress(){return H},get active(){return z},get elapsed(){return B},update:U,reset:W,dispose:()=>{W(),e.remove(l),te.forEach(e=>e.dispose()),d.forEach(e=>e.dispose())}}}},{id:`foresta-primordiale`,index:4,label:`Foresta Primordiale`,shortLabel:`Foresta`,summary:`Radici e alberi spaccano l’arena e imprigionano il bersaglio`,accent:`#6ee062`,createEffect:function(e,t){let{targetPos:o,arenaState:s}=t,c=s.sharedTextures,l=se(4004),u=new re;u.name=`Magic_ForestaPrimordiale`,e.add(u);let d=[],f=[],g=[],v=e=>(d.push(e),e),x=e=>(f.push(e),e),ae=e=>(g.push(e),e.frustumCulled=!1,e.instanceMatrix.setUsage(y),e.visible=!1,u.add(e),e),w=new C(o.x,0,o.z-2.75),T=x(new a({map:c.ring,color:9305970,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),E=new h(v(new m(8.4,8.4)),T);E.rotation.x=-Math.PI/2,E.position.set(o.x,.05,o.z),E.visible=!1,u.add(E);let le=x(new a({map:c.crack,color:7667550,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),A=new h(v(new m(13.2,13.2)),le);A.rotation.x=-Math.PI/2,A.position.set(o.x,.04,o.z-.7),A.visible=!1,u.add(A);let de=x(new te({vertexColors:!0,roughness:.94,metalness:0,flatShading:!0})),j=[],M=[],N=[];j.push(W([new C(0,-.9,0),new C(.2,2.1,.18),new C(-.14,4.6,.62),new C(.24,7,1.18),new C(.04,8.9,1.78),new C(-.12,10.3,2.25)],1.72,.42,9,12,q,tt,1.3));for(let[e,t,n,r]of[[.95,2.6,.55,.62],[-.85,4.4,.75,.5],[.7,6.3,1.15,.42],[-.55,1.2,-.7,.72]]){let i=new S(r,0);i.scale(1,1.35,1),i.translate(e,t,n),j.push(K(i,4993048))}[[-.36,1,5.4],[.38,1,5.2],[-1,.42,4.3],[1,.38,4.5],[-.92,-.55,3.9],[.95,-.5,4.1],[-.25,-1,3.6],[.3,-1,3.8]].forEach(([e,t,n],r)=>{let i=1/Math.hypot(e,t),a=e*i,o=t*i,s=(l()-.5)*.7;j.push(W([new C(a*.55,1.75,o*.55),new C(a*n*.34-o*s*.4,.62,o*n*.34+a*s*.4),new C(a*n*.68-o*s,.16,o*n*.68+a*s),new C(a*n,.52,o*n)],.62,.09,7,9,J,nt,2.1+r))}),[[6,-1,.55,5.2,2],[6.5,1,.5,5.4,2.2],[7.1,-.85,-.35,4.6,2.4],[7.6,.9,-.3,4.8,2.5],[8.2,-.45,.95,4.4,2.3],[8.6,.5,.9,4.2,2.4],[9.2,-.15,-.7,3.6,2.1],[9.6,.2,.45,3.2,1.9]].forEach(([e,t,n,r,i],a)=>{let o=1/Math.hypot(t,n),s=t*o,c=n*o,ee=.1*Math.sin(e),u=.35+e*.16,te=new C(ee+s*r*.52,e+i*.42,u+c*r*.52),d=new C(ee+s*r,e+i,u+c*r);M.push(d),j.push(W([new C(ee,e,u),te,d],.44-a*.02,.07,7,8,J,tt,4.2+a));let f=new C(te.x+s*1.5+(l()-.5),te.y+1.7,te.z+c*1.5);if(M.push(f),j.push(W([te.clone(),f],.16,.04,5,5,tt,nt,7.7+a)),n>.4){let e=2.2+l()*1.4,t=new C(te.x+(l()-.5)*.5,te.y-e,te.z+.3);N.push(t),j.push(W([te.clone(),new C(te.x+.18,te.y-e*.55,te.z+.12),t],.055,.025,5,6,nt,nt,9.1+a))}});let P=new h(v(G(j)),de);P.position.copy(w),P.visible=!1,u.add(P);let F=x(new te({vertexColors:!0,emissive:3124794,emissiveIntensity:.55,roughness:.85,metalness:.04,flatShading:!0})),I=[];for(let e=0;e<4;e++){let t=e/4*Math.PI*2,n=[];for(let e=0;e<=14;e++){let r=e/14,a=t+r*Math.PI*4.3,o=i.lerp(1.02,.7,r);n.push(new C(Math.cos(a)*o,-.15+r*3,Math.sin(a)*o))}I.push(W(n,.2,.075,6,28,q,nt,12+e))}for(let[e,t,n,r]of[[.78,.92,.125,.1],[1.82,.82,.11,-.08]]){let i=new b(t,n,6,22);i.rotateX(Math.PI/2+r),i.translate(0,e,0),I.push(K(i,4993048))}for(let e=0;e<5;e++){let t=e/5*Math.PI*2+.35,n=Math.cos(t),r=Math.sin(t);I.push(W([new C(n*1.3,-.2,r*1.3),new C(n*1.02,1.5,r*1.02),new C(n*.55,2.75,r*.55),new C(n*.12,3.3,r*.12)],.17,.045,6,10,J,nt,17+e))}let L=new h(v(G(I)),F);L.position.set(o.x,0,o.z),L.visible=!1,u.add(L);let R=v(G([W([new C(0,-.4,0),new C(.12,1.7,.05),new C(-.06,3.3,.12)],.34,.13,7,7,q,tt,21),W([new C(0,2.3,.08),new C(-.95,3.35,.3)],.13,.04,5,4,J,nt,22),W([new C(0,2.7,.1),new C(.9,3.8,-.15)],.12,.04,5,4,J,nt,23)])),z=[2.75,2.25,1.72,1.25,.78,.3,-.25,-.85,-1.45,-2.05,-2.6,3.1].map((e,t)=>{let n=4.3+l()*2.9,r=Math.sin(e)*n,i=-Math.cos(e)*n*.82-.6;i>2.6&&Math.abs(r)<3.4&&(r=Math.sign(r||1)*(3.4+l())),i=Math.max(i,-6.4);let a=r<-3.2;return{x:r,z:i,scale:(.92+l()*.5)*(a?.78:1),rot:l()*Math.PI*2,delay:.12+t%6*.09+l()*.05}}),B=ae(new ie(R,de,z.length)),Y=v(new S(1,1));{let e=Y.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getX(t),r=e.getY(t),i=e.getZ(t),a=Math.sin(n*12.9898+r*78.233+i*37.719)*43758.5453,o=.88+(a-Math.floor(a))*.3;e.setXYZ(t,n*o,r*o*.72,i*o)}Y.computeVertexNormals()}let rt=x(new te({color:0xffffff,roughness:.92,metalness:0,flatShading:!0,emissive:864016,emissiveIntensity:.5})),it=[],at=[1989670,2783792,1526304,3507514,2190138,4889662];M.forEach((e,t)=>{it.push({pos:e.clone().add(w).add(new C(0,.55,0)),scale:1.55+l()*.95,rot:l()*Math.PI*2,delay:.25+t%5*.07,sway:1})});for(let e=0;e<20;e++){let e=l()*Math.PI*2,t=Math.sqrt(l());it.push({pos:new C(o.x+Math.cos(e)*t*5.9,9.3+(l()-.35)*1.8-t*1.15,o.z-.7+Math.sin(e)*t*3.4),scale:1.6+l()*1.05,rot:l()*Math.PI*2,delay:.3+t*.35,sway:1})}for(let e=0;e<7;e++)it.push({pos:new C(o.x+(l()-.5)*7.6,7.6+l()*1,o.z+.6+l()*2.2),scale:1.15+l()*.8,rot:l()*Math.PI*2,delay:.45+e*.05,sway:1});N.forEach((e,t)=>{it.push({pos:e.clone().add(w),scale:.42+l()*.22,rot:l()*Math.PI*2,delay:.55+t*.04,sway:1.6})}),z.forEach(e=>{for(let t=0;t<2;t++)it.push({pos:new C(o.x+e.x+(t===0?0:(l()-.5)*1.5),(t===0?3.85:3.25)*e.scale,o.z+e.z+(t===0?.1:(l()-.5)*1.2)),scale:(t===0?1.35:.95)*e.scale,rot:l()*Math.PI*2,delay:e.delay+.18+t*.08,sway:0})});let ot=ae(new ie(Y,rt,it.length));it.forEach((e,t)=>{H.setHex(at[t%at.length]),H.offsetHSL((l()-.5)*.03,0,(l()-.5)*.05),ot.setColorAt(t,H)}),ot.instanceColor&&(ot.instanceColor.needsUpdate=!0);let st=v(new p(1.15,.24,.92)),X=x(new te({color:0xffffff,roughness:.95,flatShading:!0})),ct=[],lt=(e,t,n,r,i)=>{for(let a=0;a<n;a++){let o=a/n*Math.PI*2+l()*.4,s=r+l()*(i-r);ct.push({x:e+Math.cos(o)*s,z:t+Math.sin(o)*s,angle:o,tilt:.45+l()*.65,scale:.8+l()*1.15,delay:l()*.25})}};lt(w.x,w.z,13,1.7,3.1),lt(o.x,o.z,9,1.25,2.15),lt(o.x,o.z+1.4,6,2.6,4.2);let Z=ae(new ie(st,X,ct.length));ct.forEach((e,t)=>{H.setHex([0x9a8d76,8747622,0xb0a189,7825743][t%4]),Z.setColorAt(t,H)}),Z.instanceColor&&(Z.instanceColor.needsUpdate=!0);let ut=v(new ne(.21,0)),dt=x(new te({color:0xffffff,roughness:.96,flatShading:!0})),Q=ae(new ie(ut,dt,44)),en=Array.from({length:44},(e,t)=>{let n=t<44*.55,r=l()*Math.PI*2,i=n?1.2+l()*1.6:.7+l()*.9,a=1+l()*1.9;return H.setHex([7031850,9075294,5521439,0x9c8b6d][t%4]),Q.setColorAt(t,H),{ox:(n?w.x:o.x)+Math.cos(r)*i,oz:(n?w.z:o.z)+Math.sin(r)*i,vx:Math.cos(r)*a,vz:Math.sin(r)*a,vy:2.6+l()*2.8,scale:.55+l()*1.25,spin:3+l()*6,delay:l()*.16}});Q.instanceColor&&(Q.instanceColor.needsUpdate=!0);let tn=x(ue(0xeaffc4,5234780,{speed:1.15,stretch:1.2,softness:1.25,opacityScale:.42})),nn=[];for(let[e,t,n,r,i,a]of[[o.x-.6,o.z+.4,-.16,.05,.85,2.5],[o.x+2.9,o.z+1.8,-.24,-.08,.55,1.7],[o.x-3.4,o.z+2.4,-.12,.14,.5,1.55],[o.x+.9,o.z-2.2,-.2,-.16,.65,1.9]]){let o=new ee(i,a,12.5,12,1,!0);o.rotateZ(n),o.rotateX(r),o.translate(e,5.6,t),nn.push(K(o,0xffffff))}let rn=new h(v(G(nn)),tn);rn.visible=!1,u.add(rn);let an=v(new m(.34,.34)),on=x(new a({map:c.leaf,transparent:!0,opacity:0,side:2,depthWrite:!1})),sn=ae(new ie(an,on,66)),cn=Array.from({length:66},()=>({x:(l()-.5)*11,z:(l()-.5)*7.5,phase:l(),speed:.1+l()*.09,scale:.75+l()*.7})),ln=new Float32Array(252),un=v(new n),dn=new D(ln,3);dn.setUsage(y),un.setAttribute(`position`,dn);let er=x(new _({map:c.glow,color:0xb6ff8f,size:.34,transparent:!0,opacity:0,depthWrite:!1,blending:2,sizeAttenuation:!0,toneMapped:!1})),tr=new r(un,er);tr.frustumCulled=!1,tr.visible=!1,u.add(tr);let nr=Array.from({length:84},()=>({angle:l()*Math.PI*2,radius:.6+l()*5.6,phase:l(),speed:.07+l()*.1,drift:.25+l()*.6})),rr=x(new a({map:c.ring,color:0xc9ffa8,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),ir=new h(v(new m(3.2,3.2)),rr);ir.rotation.x=-Math.PI/2,ir.position.set(o.x,.16,o.z-.8),ir.visible=!1,u.add(ir);let ar=!0,$=0,or=`carica`,sr=0,cr=!1,lr=!1,ur=e=>{if(!ar)return;$+=e;let t=ce($,et);or=t.phase,sr=t.progress,tn.uniforms.uTime.value=$;let n=k(($-et.chargeEnd)/.62),r=O(n),a=k(($-.98)/.55),c=n>=1?Math.sin(($-1.44)*5.2)*Math.exp(-($-1.44)*2.6):0;if(or===`carica`){let e=sr;E.visible=!0,E.rotation.z=$*1.5,E.scale.setScalar(.25+oe(e)*1),T.opacity=k(e*1.5)*.95,A.visible=!0,A.scale.setScalar(.3+O(e)*.48),le.opacity=.25+e*.65,s.onShake(.05+e*.1,.2)}else A.visible=!0,A.scale.setScalar(.78+r*.3),le.opacity=or===`conseguenze`?.55+Math.sin($*2.1)*.13:.92,E.visible=or!==`conseguenze`,E.visible&&(E.rotation.z=$*1.5,E.scale.setScalar(1.25+r*.55),T.opacity=or===`viaggio`?.75:(1-sr)*.7);if(n>0){cr||(cr=!0,s.onShake(.55,.5)),P.visible=!0;let e=oe(n);P.scale.set(.62+r*.38,Math.max(.02,e),.62+r*.38),P.position.y=-1.5*(1-r),P.rotation.z=c*.035+Math.sin($*.7)*.006*r,P.rotation.x=c*.02}if(a>0){L.visible=!0;let e=i.lerp(1.3,1,O(a)),t=or===`conseguenze`?1+Math.sin($*2.6)*.022:1;L.scale.set(e*t,Math.max(.03,oe(a)),e*t),L.rotation.y=(1-O(a))*1.15+$*.045*a,F.emissiveIntensity=.5+a*.35+Math.sin($*3.4)*.16}if($>.95){B.visible=!0;for(let e=0;e<z.length;e++){let t=z[e],n=oe(k(($-.95-t.delay)/.55));V.position.set(o.x+t.x,0,o.z+t.z),V.rotation.set(0,t.rot,0),V.scale.set(t.scale,Math.max(.01,n*t.scale),t.scale),V.updateMatrix(),B.setMatrixAt(e,V.matrix)}B.instanceMatrix.needsUpdate=!0}if(n>.08){ot.visible=!0;let e=1+Math.sin($*1.15)*.018;for(let t=0;t<it.length;t++){let n=it[t],i=oe(k(($-et.chargeEnd-n.delay)/.5)),a=Math.max(.001,i*n.scale*(n.sway>0?e:1));V.position.copy(n.pos),n.sway>0&&(V.position.x+=Math.sin($*.7+n.rot)*.09*n.sway*r,V.position.y+=Math.sin($*.9+n.rot*2)*.05*n.sway),V.rotation.set(0,n.rot+$*.02*n.sway,0),V.scale.set(a,a*.82,a),V.updateMatrix(),ot.setMatrixAt(t,V.matrix)}ot.instanceMatrix.needsUpdate=!0}if(n>0){Z.visible=!0;for(let e=0;e<ct.length;e++){let t=ct[e],r=oe(k((n-t.delay)/Math.max(.2,1-t.delay)));V.position.set(t.x+Math.cos(t.angle)*r*.22,.05+Math.sin(t.tilt*r)*.42*t.scale,t.z+Math.sin(t.angle)*r*.22),V.rotation.set(Math.sin(t.angle)*t.tilt*r,-t.angle,-Math.cos(t.angle)*t.tilt*r),V.scale.setScalar(t.scale),V.updateMatrix(),Z.setMatrixAt(e,V.matrix)}Z.instanceMatrix.needsUpdate=!0}if($>.9){Q.visible=!0;for(let e=0;e<44;e++){let t=en[e],n=Math.max(0,$-.9-t.delay),r=2*t.vy/9.8,i=Math.min(n,r);V.position.set(t.ox+t.vx*i,Math.max(.1*t.scale,t.vy*n-4.9*n*n),t.oz+t.vz*i),V.rotation.set(i*t.spin+e,i*t.spin*.7,e*1.3),V.scale.setScalar(t.scale),V.updateMatrix(),Q.setMatrixAt(e,V.matrix)}Q.instanceMatrix.needsUpdate=!0}if($>1.25){rn.visible=!0;let e=k(($-1.25)/.5);tn.uniforms.uOpacity.value=e*(or===`conseguenze`?.72+Math.sin($*1.3)*.13:.9),s.skyTint.setHex(1919526),s.skyTintMix=Math.max(s.skyTintMix,e*.42)}if($>1.3){sn.visible=!0,on.opacity=k(($-1.3)/.6)*.94;for(let e=0;e<66;e++){let t=cn[e],n=(t.phase+$*t.speed)%1;V.position.set(o.x+t.x+Math.sin($*1.4+e*2.1)*.55,8.8*(1-n)+.3,o.z+t.z+Math.cos($*1.1+e*1.7)*.4),V.rotation.set($*2.1+e,$*1.5+e*.6,$*1.2),V.scale.setScalar(t.scale),V.updateMatrix(),sn.setMatrixAt(e,V.matrix)}sn.instanceMatrix.needsUpdate=!0}tr.visible=!0,er.opacity=k($/.9)*.85;for(let e=0;e<84;e++){let t=nr[e],n=(t.phase+$*t.speed)%1,i=t.angle+$*t.drift*.35;ln[e*3]=o.x+Math.cos(i)*t.radius,ln[e*3+1]=.25+n*(2.2+r*4.6),ln[e*3+2]=o.z-.6+Math.sin(i)*t.radius*.82}if(un.getAttribute(`position`).needsUpdate=!0,or===`impatto`){lr||(lr=!0,s.onShake(.88,.6),s.onFlash(`#b4ff9c`,.5)),ir.visible=!0;let e=sr;ir.scale.setScalar(.6+O(e)*3.4),rr.opacity=(1-e)*.85}else ir.visible=!1;if(s.targetDummy){let e=O(a);s.targetDummy.root.position.y=e*.26+(or===`conseguenze`?Math.sin($*1.7)*.03:0),s.targetDummy.root.rotation.z=or===`impatto`?Math.sin(sr*Math.PI*3)*.13*e:Math.sin($*2.3)*.045*e,s.targetDummy.root.rotation.x=Math.sin($*1.9+1)*.035*e}},dr=()=>{$=0,or=`carica`,sr=0,cr=!1,lr=!1,ar=!1,E.visible=!1,A.visible=!1,P.visible=!1,L.visible=!1,B.visible=!1,ot.visible=!1,Z.visible=!1,Q.visible=!1,rn.visible=!1,sn.visible=!1,tr.visible=!1,ir.visible=!1,s.targetDummy&&(s.targetDummy.root.position.y=0,s.targetDummy.root.rotation.set(0,0,0))};return{id:`foresta-primordiale`,label:`Foresta Primordiale`,shortLabel:`Foresta`,accent:`#6ee062`,drawCallBudget:U,get phase(){return or},get phaseProgress(){return sr},get active(){return ar},get elapsed(){return $},update:ur,reset:dr,dispose:()=>{dr(),e.remove(u),g.forEach(e=>e.dispose()),d.forEach(e=>e.dispose()),f.forEach(e=>e.dispose())}}}},{id:`sole-nero`,index:5,label:`Sole Nero`,shortLabel:`Sole Nero`,summary:`Eclissi totale, lance d’ombra e fuoco potenziato`,accent:`#ff702e`,createEffect:function(e,n){let{targetPos:r,arenaRadius:i,arenaState:s}=n,c=s.sharedTextures,u=se(5005),d=new re;d.name=`Magic_SoleNero`,e.add(d);let f=[],p=[],g=e=>(f.push(e),e),_=e=>(p.push(e),e),ne=_(new a({color:196870})),v=new h(g(new t(2.05,24,18)),ne);v.position.set(r.x,7.6,r.z+2.6),v.visible=!1,d.add(v);let y=_(new l({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${A}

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
    `})),b=new h(g(new m(11.6,11.6)),y);b.position.set(r.x,7.6,r.z+2.5),b.rotation.y=Math.PI/2,b.visible=!1,d.add(b);let x=_(new a({map:c.ring,color:0xffc066,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),S=new h(g(new m(5.6,5.6)),x);S.position.set(r.x,7.6,r.z+2.7),S.rotation.order=`YZX`,S.rotation.y=Math.PI/2,S.visible=!1,d.add(S);let C=g(new ae(.28,4.8,5));C.translate(0,2.4,0);let w=_(new te({color:1706018,emissive:8524854,emissiveIntensity:.68,roughness:.24,metalness:.72})),T=new ie(C,w,26);T.frustumCulled=!1,T.visible=!1,d.add(T);let E=Array.from({length:26},(e,t)=>({a:t/26*Math.PI*2+(u()-.5)*.16,rad:t<10?.95+u()*.65:2.15+u()*2.25,inwardTilt:.2+u()*.3,scale:.68+u()*.72})),D=g(new ae(.95,7,12,5,!0));D.translate(0,3.5,0);let le=_(de(0xffe08a,0xff4c12,8128544,4.6)),j=new ie(D,le,8);j.frustumCulled=!1,j.visible=!1,d.add(j);let M=_(new a({map:c.glow,color:5113370,transparent:!0,opacity:0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-1})),N=new h(g(new m(11.4,11.4)),M);N.rotation.x=-Math.PI/2,N.position.set(r.x,.04,r.z),N.visible=!1,d.add(N);let P=_(new a({map:c.crack,color:0xff561c,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),F=new h(g(new m(10.6,10.6)),P);F.rotation.x=-Math.PI/2,F.position.set(r.x,.045,r.z),F.visible=!1,d.add(F);let I=_(new a({map:c.ring,color:0xff8028,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),L=new h(g(new m(3.2,3.2)),I);L.rotation.x=-Math.PI/2,L.position.set(r.x,.25,r.z),L.visible=!1,d.add(L);let R=g(new o(.075,0)),z=_(new a({color:0xff9a36,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),B=new ie(R,z,56);B.frustumCulled=!1,B.visible=!1,d.add(B);let V=_(ue(0xffb454,0xd8182a,{speed:6,stretch:2.6,softness:1.4,opacityScale:.95})),H=new h(g(new ee(.75,2.35,10.8,16,1,!0)),V);H.position.set(r.x,4.8,r.z),H.visible=!1,d.add(H);let et=!0,U=0,W=`carica`,G=0,K=!1,q=e=>{if(!et)return;U+=e;let t=ce(U,ut);if(W=t.phase,G=t.progress,y.uniforms.uTime.value=U,le.uniforms.uTime.value=U,V.uniforms.uTime.value=U,W===`carica`){let e=G;v.visible=!0,v.scale.setScalar(.2+oe(e)*.85),b.visible=!0,b.scale.setScalar(.35+O(e)*.72),y.uniforms.uOpacity.value=k(e*1.5),S.visible=!0,S.rotation.z=U*1.8,S.scale.setScalar(.25+oe(e)*.85),x.opacity=e*.92,s.skyTint.setHex(1443090),s.skyTintMix=Math.max(s.skyTintMix,e*.78),N.visible=!0,M.opacity=e*.65,N.scale.setScalar(.35+e*.68)}else if(W===`viaggio`){let e=G;v.visible=!0,v.scale.setScalar(1),b.visible=!0,b.scale.setScalar(1.06+Math.sin(U*8)*.04),y.uniforms.uOpacity.value=1,S.rotation.z=U*2.4,T.visible=!0;let t=O(e);for(let e=0;e<26;e++){let n=E[e],i=r.x+Math.cos(n.a)*n.rad,a=r.z+Math.sin(n.a)*n.rad;Z.position.set(i,-.4+t*.35,a),Z.rotation.set(-Math.sin(n.a)*n.inwardTilt,0,Math.cos(n.a)*n.inwardTilt),Z.scale.set(n.scale*.92,Math.max(.05,t*n.scale),n.scale*.92),Z.updateMatrix(),T.setMatrixAt(e,Z.matrix)}T.instanceMatrix.needsUpdate=!0,F.visible=!0,P.opacity=e*.85}else if(W===`impatto`){let e=G;K||(K=!0,s.fireBoost=2.65,s.onShake(.92,.72),s.onFlash(`#ff6622`,.62)),H.visible=!0,H.scale.set(1.25-e*.72,1,1.25-e*.72),V.uniforms.uOpacity.value=(1-e)*.96,L.visible=!0,L.scale.setScalar(1+O(e)*5.6),I.opacity=(1-e)*.98,F.visible=!0,P.opacity=.95,M.opacity=.84,s.skyTint.setHex(1180687),s.skyTintMix=.84,j.visible=!0,le.uniforms.uOpacity.value=k(e*1.6)*.98;for(let t=0;t<8;t++){let n=t/8*Math.PI*2+.35,r=i-1.15,a=.88+Math.sin(U*9+t*1.7)*.22;Z.position.set(Math.cos(n)*r,0,Math.sin(n)*r),Z.rotation.set(0,n,0),Z.scale.set(1,oe(e)*a,1),Z.updateMatrix(),j.setMatrixAt(t,Z.matrix)}j.instanceMatrix.needsUpdate=!0,s.targetDummy&&(s.targetDummy.root.rotation.x=-O(e)*.42,s.targetDummy.root.position.y=Math.sin(e*Math.PI)*.78),B.visible=!0,z.opacity=.95;for(let e=0;e<56;e++){let t=(U*.65+e*.13)%1,n=e*2.39996,i=.9+e%7*.85;Z.position.set(r.x+Math.cos(n)*i,t*7.8,r.z+Math.sin(n)*i),Z.scale.setScalar(Math.sin(t*Math.PI)*1.55),Z.rotation.set(U*3,U*2,0),Z.updateMatrix(),B.setMatrixAt(e,Z.matrix)}B.instanceMatrix.needsUpdate=!0}else{H.visible=!1,L.visible=!1,v.visible=!0,b.visible=!0,b.scale.setScalar(1.04+Math.sin(U*2.2)*.04),y.uniforms.uOpacity.value=1,S.visible=!0,S.rotation.z=U*.55,x.opacity=.75,F.visible=!0,P.opacity=.7+Math.sin(U*3)*.16,T.visible=!0;for(let e=0;e<26;e++){let t=E[e],n=r.x+Math.cos(t.a)*t.rad,i=r.z+Math.sin(t.a)*t.rad;Z.position.set(n,-.08,i),Z.rotation.set(-Math.sin(t.a)*t.inwardTilt,0,Math.cos(t.a)*t.inwardTilt),Z.scale.set(t.scale*.94,t.scale,t.scale*.94),Z.updateMatrix(),T.setMatrixAt(e,Z.matrix)}T.instanceMatrix.needsUpdate=!0,j.visible=!0,le.uniforms.uOpacity.value=.82;for(let e=0;e<8;e++){let t=e/8*Math.PI*2+.35,n=i-1.15,r=.72+Math.sin(U*8+e*1.9)*.22;Z.position.set(Math.cos(t)*n,0,Math.sin(t)*n),Z.rotation.set(0,t,0),Z.scale.set(.9,r,.9),Z.updateMatrix(),j.setMatrixAt(e,Z.matrix)}j.instanceMatrix.needsUpdate=!0,B.visible=!0,z.opacity=.9;for(let e=0;e<56;e++){let t=(U*.48+e*.13)%1,n=e*2.39996+U*.18,i=1+e%7*.85;Z.position.set(r.x+Math.cos(n)*i,t*8.4,r.z+Math.sin(n)*i),Z.scale.setScalar(Math.sin(t*Math.PI)*1.4),Z.rotation.set(U*2,U,0),Z.updateMatrix(),B.setMatrixAt(e,Z.matrix)}B.instanceMatrix.needsUpdate=!0}},J=()=>{U=0,W=`carica`,G=0,K=!1,et=!1,v.visible=!1,b.visible=!1,S.visible=!1,T.visible=!1,j.visible=!1,N.visible=!1,F.visible=!1,L.visible=!1,B.visible=!1,H.visible=!1};return{id:`sole-nero`,label:`Sole Nero`,shortLabel:`Sole Nero`,accent:`#ff702e`,drawCallBudget:dt,get phase(){return W},get phaseProgress(){return G},get active(){return et},get elapsed(){return U},update:q,reset:J,dispose:()=>{J(),e.remove(d),f.forEach(e=>e.dispose()),p.forEach(e=>e.dispose())}}}},{id:`gravita-rovesciata`,index:6,label:`Gravità Rovesciata`,shortLabel:`Gravità`,summary:`Detriti e bersaglio sollevati, poi schianto devastante`,accent:`#c27bff`,createEffect:function(e,n){let{targetPos:r,arenaState:o}=n,c=o.sharedTextures,u=se(6006),d=new re;d.name=`Magic_GravitaRovesciata`,e.add(d);let f=[],g=[],_=e=>(f.push(e),e),ne=e=>(g.push(e),e),v=ne(new l({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      ${A}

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
    `})),y=new h(_(new m(13.6,13.6)),v);y.rotation.x=-Math.PI/2,y.position.set(r.x,.055,r.z),y.visible=!1,d.add(y);let b=ne(new a({map:c.ring,color:0xd08eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),x=new h(_(new m(6.8,6.8)),b);x.rotation.x=-Math.PI/2,x.position.set(r.x,.1,r.z),x.visible=!1,d.add(x);let ae=ne(ue(0xf2d8ff,9320703,{speed:-5.5,stretch:2.8,softness:1.5,opacityScale:.34})),S=new h(_(new ee(4.6,3.2,12.8,20,1,!0)),ae);S.position.set(r.x,6,r.z),S.visible=!1,d.add(S);let C=ne(new a({map:c.ring,color:0xe6c8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new h(_(new m(5.6,5.6)),C);w.rotation.x=-Math.PI/2,w.position.set(r.x,.5,r.z),w.visible=!1,d.add(w);let T=new h(_(new m(7.2,7.2)),C);T.rotation.x=-Math.PI/2,T.position.set(r.x,7.4,r.z),T.visible=!1,d.add(T);let E=_(new p(.5,.38,.44)),D=ne(new te({color:0xbba88c,emissive:4988282,emissiveIntensity:.38,roughness:.85,metalness:.08})),de=new ie(E,D,64);de.frustumCulled=!1,de.visible=!1,d.add(de);let j=Array.from({length:64},(e,t)=>({a:t/64*Math.PI*2+u()*.4,r:.8+u()*4.8,maxH:3.6+u()*4.4,scale:.52+u()*1.05,rotSpeed:(u()-.5)*5,phase:u()*Math.PI*2})),M=ne(new a({map:c.crack,color:0xc27bff,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),N=new h(_(new m(11.4,11.4)),M);N.rotation.x=-Math.PI/2,N.position.set(r.x,.04,r.z),N.visible=!1,d.add(N);let P=_(new p(.07,1.85,.07)),F=ne(new a({color:0xe8c8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),I=new ie(P,F,38);I.frustumCulled=!1,I.visible=!1,d.add(I);let L=ne(new l({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uColor:{value:new s(0xc878ff)}},vertexShader:`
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
      ${A}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.2);
        float band = smoothstep(0.72, 0.94, sin(vUv.y * 28.0 - uTime * 14.0) * 0.5 + 0.5);
        float n = fbm(vec2(vUv.x * 16.0, vUv.y * 8.0 - uTime * 6.0));
        vec3 col = mix(uColor, vec3(1.0), fresnel * 0.65 + band * 0.4);
        float alpha = clamp(fresnel * 1.15 + band * 0.35 * n, 0.0, 1.0) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `})),R=new h(_(new t(1.85,24,16,0,Math.PI*2,0,Math.PI/2)),L);R.position.set(r.x,0,r.z),R.visible=!1,d.add(R);let z=!0,B=0,V=`carica`,H=0,et=!1,U=e=>{if(!z)return;B+=e;let t=ce(B,rt);if(V=t.phase,H=t.progress,v.uniforms.uTime.value=B,ae.uniforms.uTime.value=B,L.uniforms.uTime.value=B,V===`carica`){let e=H;y.visible=!0,v.uniforms.uOpacity.value=k(e*1.45),x.visible=!0,x.rotation.z=B*2.4,x.scale.setScalar(.3+oe(e)*1.45),b.opacity=k(e*1.5)*.92,I.visible=!0,F.opacity=e*.78;for(let e=0;e<38;e++){let t=(B*1.6+e*.23)%1,n=e*2.39996,i=1+e%6*.85;Y.position.set(r.x+Math.cos(n)*i,t*7.2,r.z+Math.sin(n)*i),Y.rotation.set(0,0,0),Y.scale.setScalar(1),Y.updateMatrix(),I.setMatrixAt(e,Y.matrix)}I.instanceMatrix.needsUpdate=!0,o.skyTint.setHex(2625602),o.skyTintMix=Math.max(o.skyTintMix,e*.56)}else if(V===`viaggio`){let e=H;o.gravityScale=-1;let t=O(e);y.visible=!0,v.uniforms.uOpacity.value=.72,S.visible=!0,ae.uniforms.uOpacity.value=.65+Math.sin(B*8)*.14,w.visible=!0,w.position.y=.5+t*6,w.rotation.z=-B*3.4,C.opacity=.95,T.visible=!0,T.rotation.z=B*2.8,de.visible=!1;for(let e=0;e<64;e++){let n=j[e];Y.position.set(Math.cos(n.a+B*.2)*n.r,.22+t*n.maxH,Math.sin(n.a+B*.2)*n.r),Y.rotation.set(B*n.rotSpeed,B*n.rotSpeed*.6,e),Y.scale.setScalar(n.scale),Y.updateMatrix(),de.setMatrixAt(e,Y.matrix)}de.instanceMatrix.needsUpdate=!0,o.targetDummy&&(o.targetDummy.root.position.y=t*5.6,o.targetDummy.root.rotation.x=t*Math.PI*1.15,o.targetDummy.root.rotation.z=Math.sin(B*4.5)*.28),I.visible=!0,F.opacity=.92;for(let e=0;e<38;e++){let t=(B*2.4+e*.23)%1,n=e*2.39996,i=1+e%6*.85;Y.position.set(r.x+Math.cos(n)*i,t*8.6,r.z+Math.sin(n)*i),Y.scale.set(1.05,1.85,1.05),Y.updateMatrix(),I.setMatrixAt(e,Y.matrix)}I.instanceMatrix.needsUpdate=!0}else if(V===`impatto`){let e=H,t=le(Math.min(1,e*2.1)),n=k((e-.45)/.55);e>.42&&!et&&(et=!0,o.gravityScale=1,o.onShake(1.08,.78),o.onFlash(`#e4c0ff`,.68)),S.visible=e<.45,ae.uniforms.uOpacity.value=(1-e*2.2)*.68,T.visible=!1,C.opacity=(1-e)*.75,b.opacity=(1-e)*.85,v.uniforms.uOpacity.value=(1-e*.55)*.9,de.visible=!1;for(let e=0;e<64;e++){let r=j[e],a=i.lerp(.22+r.maxH,.18,t),o=n>0?Math.sin(n*Math.PI)*.78:0;Y.position.set(Math.cos(r.a)*(r.r+n*.55),a+o,Math.sin(r.a)*(r.r+n*.55)),Y.rotation.set(B*r.rotSpeed*(1-n*.8),B*.8,e),Y.scale.setScalar(r.scale),Y.updateMatrix(),de.setMatrixAt(e,Y.matrix)}de.instanceMatrix.needsUpdate=!0,o.targetDummy&&(o.targetDummy.root.position.y=i.lerp(5.6,0,t),o.targetDummy.root.rotation.x=i.lerp(Math.PI*1.15,Math.PI*.48,t)),e>.42&&(R.visible=!0,R.scale.setScalar(.85+O(n)*4.2),L.uniforms.uOpacity.value=(1-n)*.96,N.visible=!0,N.scale.setScalar(.6+O(n)*.5),M.opacity=k(n*1.45)*.94)}else{R.visible=!1,S.visible=!1,w.visible=!1,T.visible=!1,x.visible=!1,y.visible=!0,v.uniforms.uOpacity.value=.42,N.visible=!0,M.opacity=.72+Math.sin(B*2.4)*.14,I.visible=!0,F.opacity=.42;for(let e=0;e<38;e++){let t=(B*.65+e*.23)%1,n=e*2.39996,i=1.2+e%6*.85;Y.position.set(r.x+Math.cos(n)*i,t*5.8,r.z+Math.sin(n)*i),Y.scale.set(.75,.75,.75),Y.updateMatrix(),I.setMatrixAt(e,Y.matrix)}I.instanceMatrix.needsUpdate=!0,de.visible=!1;for(let e=0;e<64;e++){let t=j[e],n=e%4==0?.68+Math.sin(B*1.6+t.phase)*.28:0;Y.position.set(Math.cos(t.a)*(t.r+.55),.18+n,Math.sin(t.a)*(t.r+.55)),Y.rotation.set(.3+e*.4,t.a,.2),Y.scale.setScalar(t.scale),Y.updateMatrix(),de.setMatrixAt(e,Y.matrix)}de.instanceMatrix.needsUpdate=!0}},W=()=>{B=0,V=`carica`,H=0,et=!1,z=!1,y.visible=!1,x.visible=!1,S.visible=!1,w.visible=!1,T.visible=!1,de.visible=!1,N.visible=!1,I.visible=!1,R.visible=!1};return{id:`gravita-rovesciata`,label:`Gravità Rovesciata`,shortLabel:`Gravità`,accent:`#c27bff`,drawCallBudget:it,get phase(){return V},get phaseProgress(){return H},get active(){return z},get elapsed(){return B},update:U,reset:W,dispose:()=>{W(),e.remove(d),f.forEach(e=>e.dispose()),g.forEach(e=>e.dispose())}}}},{id:`drago-tempesta`,index:7,label:`Drago Tempesta`,shortLabel:`Drago`,summary:`Drago di fulmini attraversa l’arena con scarica finale`,accent:`#4cd8ff`,createEffect:function(e,t){let{casterPos:r,targetPos:o,arenaState:c}=t,u=(r.x+o.x)/2,d=(r.z+o.z)/2,p=c.sharedTextures,g=se(7007),_=new re;_.name=`Magic_DragoTempesta`,e.add(_);let ne=[],v=[],y=e=>(ne.push(e),e),b=e=>(v.push(e),e),S=b(new a({map:p.ring,color:6479103,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),C=new h(y(new m(20.5,20.5)),S);C.rotation.x=-Math.PI/2,C.position.set(u,10.9,d),C.visible=!1,_.add(C);let D=new h(y(new m(13,13)),S);D.rotation.x=-Math.PI/2,D.position.set(u,9.7,d),D.visible=!1,_.add(D);let le={uTime:{value:0},uFlash:{value:0},uOpacity:{value:0}},de=b(new l({transparent:!0,depthWrite:!1,side:2,uniforms:le,vertexShader:`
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
      `})),j=e=>{let t=[],r=[],i=[],a=new E,o=new f;e.forEach((e,n)=>{let s=new m(e.w,e.h);o.set(e.rot[0],e.rot[1],e.rot[2]),a.makeRotationFromEuler(o),a.setPosition(e.pos[0],e.pos[1],e.pos[2]),s.applyMatrix4(a);let c=s.getAttribute(`position`),ee=s.getAttribute(`uv`);for(let e=0;e<c.count;e++)t.push(c.getX(e),c.getY(e),c.getZ(e)),r.push(ee.getX(e),ee.getY(e));let l=s.getIndex();for(let e=0;e<l.count;e++)i.push(l.getX(e)+n*4);s.dispose()});let s=new n;return s.setAttribute(`position`,new T(t,3)),s.setAttribute(`uv`,new T(r,2)),s.setIndex(i),y(s)},M=[];for(let e=0;e<6;e++)M.push({w:34-Math.abs(e-2.5)*1.8,h:34-Math.abs(e-2.5)*1.8,pos:[u-1.4+Math.cos(e*1.7)*1.3,8.35+e*.48,d+Math.sin(e*1.7)*1],rot:[-Math.PI/2+(e-2.5)*.15,0,e*1.05]});for(let e=0;e<5;e++)M.push({w:34,h:10,pos:[u-5.4+e*2.2,10.7+e%2*.55,d+(e-2)*1.5],rot:[(e-2)*.07,Math.PI/2+(e-2)*.22,0]});for(let e=0;e<3;e++)M.push({w:14.5-e*1.8,h:14.5-e*1.8,pos:[o.x+Math.cos(e*2.2)*.8,7.9+e*.58,o.z+Math.sin(e*2.2)*.7],rot:[-Math.PI/2+(e-1)*.22,0,e*1.4]});let N=new h(j(M),de);N.frustumCulled=!1,N.visible=!1,N.renderOrder=1,_.add(N);let P=(e,t=0,n=1)=>{if(N.visible=e>.02,!N.visible)return;le.uTime.value=nn,le.uOpacity.value=Math.min(1,e*1.18);let r=n*(1+t*.07);N.scale.set(r,1,r),N.rotation.y=nn*.05*(1+t*1.8);let i=Math.max(0,Math.sin(nn*16.5)*Math.sin(nn*4.3+.6)),a=+(Math.sin(nn*26+1.2)>.6),o=Math.min(1,e/.85);le.uFlash.value=Math.min(1.25,Math.max(i*1.3,a))*o*(.75+t*.45)},F=y(new ee(.36,.44,.96,7));F.rotateX(Math.PI/2);let V=b(new l({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:.96}},vertexShader:`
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
      ${A}

      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.1);
        float arc = fbm(vec2(vUv.x * 8.0 - uTime * 8.5, vUv.y * 12.0 + uTime * 4.5));
        float bolt = smoothstep(0.60, 0.72, arc);
        vec3 baseCol = mix(vColor * 0.45, vColor * 1.35, fresnel + bolt * 0.6);
        vec3 col = mix(baseCol, vec3(0.95, 1.0, 1.0), smoothstep(0.55, 0.9, fresnel + bolt * 0.85));
        gl_FragColor = vec4(col, uOpacity * clamp(0.62 + fresnel * 0.45 + bolt * 0.4, 0.0, 1.0));
      }
    `})),H=new ie(F,V,56),et=new s;for(let e=0;e<56;e++){let t=e/55;t<.22?et.setHex(0xf2feff).lerp(new s(4972799),t/.22):t<.65?et.setHex(4972799).lerp(new s(2059263),(t-.22)/.43):et.setHex(2059263).lerp(new s(7022832),(t-.65)/.35),H.setColorAt(e,et)}H.instanceColor&&(H.instanceColor.needsUpdate=!0),H.frustumCulled=!1,H.visible=!1,_.add(H);let U=y(new ae(.24,.85,4));U.translate(0,.34,0);let W=b(new a({color:0xdffbff,transparent:!0,opacity:.92,blending:2,depthWrite:!1,toneMapped:!1})),G=new ie(U,W,28);G.frustumCulled=!1,G.visible=!1,_.add(G);let K=y(new ae(.72,2.45,4));K.rotateX(Math.PI/2);let q=b(new te({color:795736,emissive:4579583,emissiveIntensity:1.35,roughness:.22,metalness:.58,toneMapped:!1})),J=new h(K,q);J.visible=!1,_.add(J);let tt=b(new x({map:p.glow,color:4641535,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),nt=new w(tt);nt.scale.setScalar(3.4),nt.visible=!1,_.add(nt);let Y=y(new ae(.14,1.8,5));Y.rotateX(-Math.PI*.62);let rt=new ie(Y,W,2);rt.frustumCulled=!1,rt.visible=!1,_.add(rt);let it=b(ue(0xffffff,4115199,{speed:11,stretch:4,softness:1.35,opacityScale:1.15})),at=new h(y(new ee(.95,1.85,13.5,16,1,!0)),it);at.position.set(o.x,6.2,o.z),at.visible=!1,_.add(at);let ot=y(new m(1.15,4.4)),st=b(new a({map:p.bolt,color:0x9ef4ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),X=new ie(ot,st,34);X.frustumCulled=!1,X.visible=!1,X.renderOrder=2,_.add(X);let ct=Array.from({length:34},(e,t)=>({a:g()*Math.PI*2,r:.9+g()*4.5,phase:g()*10,x:u-1.6+(g()*2-1)*3.4,z:d+(g()*2-1)*11.5,y:8.7+g()*2.6,s:1.35+g()*1.5,cloud:t<18})),lt=(e,t,n,r)=>{if(X.visible=e>.02||t>.02,st.opacity=.85,X.visible){for(let i=0;i<34;i++){let a=ct[i];if(a.cloud){let t=Math.sin(nn*6.3+a.phase*3.1)+Math.sin(nn*21+a.phase)>1.72-e*.85?1:.001;I.position.set(a.x,a.y,a.z),I.rotation.set(0,Math.PI/2,0),I.rotateZ(Math.sin(nn*17+a.phase)*.16),I.scale.set(t*a.s,t*a.s*1.25,1)}else{let e=(Math.sin(nn*26+a.phase)>.05?1:.01)*t*r;I.position.set(o.x+Math.cos(a.a)*a.r,n,o.z+Math.sin(a.a)*a.r),I.rotation.set(0,a.a,Math.sin(nn*20+i)*.22),I.scale.set(Math.max(.001,e),Math.max(.001,e),1)}I.updateMatrix(),X.setMatrixAt(i,I.matrix)}X.instanceMatrix.needsUpdate=!0}},Z=b(new a({map:p.crack,color:5433599,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),ut=new h(y(new m(11.2,11.2)),Z);ut.rotation.x=-Math.PI/2,ut.position.set(o.x,.04,o.z),ut.visible=!1,_.add(ut);let dt=b(new a({map:p.ring,color:0xc2f8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),Q=new h(y(new m(3.2,3.2)),dt);Q.rotation.x=-Math.PI/2,Q.position.set(o.x,.25,o.z),Q.visible=!1,_.add(Q);let en=(e,t)=>{let n=k(e),r=.7+e*Math.PI*3.1,a=i.lerp(3.5,.22,n),s=i.lerp(9.4,1.35,n*n*(3-2*n))+Math.max(0,-e)*2.4;t.set(o.x+Math.cos(r)*a,s,o.z+Math.sin(r)*a*.72)},tn=!0,nn=0,rn=`carica`,an=0,on=!1,sn=e=>{if(!tn)return;nn+=e;let t=ce(nn,z);if(rn=t.phase,an=t.progress,V.uniforms.uTime.value=nn,it.uniforms.uTime.value=nn,rn===`carica`){let e=an;C.visible=!0,C.rotation.z=nn*2.6,C.scale.setScalar(.32+oe(e)*.88),D.visible=!0,D.rotation.z=-nn*3.8,D.scale.setScalar(.28+oe(e)*.85),S.opacity=k(e*1.45)*.92,P(k(e*1.25),0,1.18-O(e)*.18),lt(.3+e*.7,0,2.2,1),c.skyTint.setHex(858680),c.skyTintMix=Math.max(c.skyTintMix,e*.68)}else if(rn===`viaggio`){let e=an;H.visible=!0,G.visible=!0,J.visible=!0,rt.visible=!0,nt.visible=!0,tt.opacity=.78;let t=-.12+e*1.12;en(t,L),en(t+.03,R),J.position.copy(L),J.lookAt(R),nt.position.copy(L);for(let e=0;e<2;e++){let t=e===0?-1:1;I.position.copy(L),I.quaternion.copy(J.quaternion),I.translateX(t*.36),I.translateY(.32),I.translateZ(-.78),I.rotateZ(t*-.45),I.scale.setScalar(1),I.updateMatrix(),rt.setMatrixAt(e,I.matrix)}rt.instanceMatrix.needsUpdate=!0;for(let e=0;e<56;e++){let n=t-(e+1)*.0125;en(n,L),en(n+.02,R);let r=1-e/61*.76;if(I.position.copy(L),I.lookAt(R),I.scale.set(r*1.05,r*1.05,1.08),I.updateMatrix(),H.setMatrixAt(e,I.matrix),e%2==0){let t=e/2;I.translateY(r*.16),I.rotateX(-.78),I.scale.set(r*.88,r*.92,r*1.15),I.updateMatrix(),G.setMatrixAt(t,I.matrix)}}H.instanceMatrix.needsUpdate=!0,G.instanceMatrix.needsUpdate=!0,P(1-e*.1,e),C.rotation.z=nn*2.6,D.rotation.z=-nn*3.8,S.opacity=.78,lt(1,1,2.2,1)}else if(rn===`impatto`){let e=an;on||(on=!0,c.onShake(1.05,.72),c.onFlash(`#c2f6ff`,.74)),P(.9*(1-e*.25),1),C.rotation.z=nn*1.8,D.rotation.z=-nn*2.6,S.opacity=.62,lt(1,.75,1.8,.92),H.visible=!1,G.visible=!1,J.visible=!1,rt.visible=!1,nt.visible=!1,at.visible=!0,at.rotation.y=nn*14,at.scale.set(1.5-e*.65,1,1.5-e*.65),it.uniforms.uOpacity.value=1-e*.55,Q.visible=!0,Q.scale.setScalar(1+O(e)*6),dt.opacity=(1-e)*.98,ut.visible=!0,Z.opacity=.98,c.targetDummy&&(c.targetDummy.root.position.x=o.x+Math.sin(nn*45)*.16,c.targetDummy.root.rotation.z=Math.sin(nn*38)*.18)}else at.visible=!1,Q.visible=!1,ut.visible=!0,Z.opacity=.66+Math.sin(nn*8)*.2,C.visible=!0,C.rotation.z=nn*.65,D.visible=!0,D.rotation.z=-nn*1.1,S.opacity=.48,P(.78,.4),lt(.75,.85,1.65,.85)},cn=()=>{nn=0,rn=`carica`,an=0,on=!1,tn=!1,C.visible=!1,N.visible=!1,D.visible=!1,H.visible=!1,G.visible=!1,J.visible=!1,rt.visible=!1,nt.visible=!1,at.visible=!1,X.visible=!1,ut.visible=!1,Q.visible=!1};return{id:`drago-tempesta`,label:`Drago Tempesta`,shortLabel:`Drago`,accent:`#4cd8ff`,drawCallBudget:B,get phase(){return rn},get phaseProgress(){return an},get active(){return tn},get elapsed(){return nn},update:sn,reset:cn,dispose:()=>{cn(),e.remove(_),ne.forEach(e=>e.dispose()),v.forEach(e=>e.dispose())}}}},{id:`tempo-fermato`,index:8,label:`Tempo Fermato`,shortLabel:`Tempo`,summary:`Orologio bloccato, bersaglio/detriti/magie congelati e desaturazione`,accent:`#f4df9a`,createEffect:function(e,n){let{casterPos:r,arenaState:s}=n,ee=n.casterSide===`rival`?1:-1,u=n.casterSide===`rival`?-1.17:1.97,te=r.x+ee*.15,d=3.7,f=r.z-1.7,g=s.sharedTextures,_=se(8008),ne=new re;ne.name=`Magic_TempoFermato`,e.add(ne);let v=[],y=[],b=e=>(v.push(e),e),x=e=>(y.push(e),e),ae=x(new a({map:g.clock,color:0xffe9aa,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),S=new h(b(new m(5.2,5.2)),ae);S.position.set(te,d,f),S.rotation.order=`YZX`,S.rotation.y=u,S.rotation.z=-Math.PI/2,S.visible=!1,ne.add(S);let C=x(new a({map:g.ring,color:0xffe49e,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new h(b(new m(6.2,6.2)),C);w.position.set(r.x+ee*.35,d,f),w.rotation.order=`YZX`,w.rotation.y=u,w.visible=!1,ne.add(w);let T=x(new a({color:0xfffbe6,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),E=b(new p(.16,2.35,.05));E.translate(0,1.05,0);let D=new h(E,T);D.position.set(r.x+ee*.05,d,f),D.rotation.order=`YZX`,D.rotation.y=u,D.visible=!1,ne.add(D);let le=b(new p(.24,1.55,.06));le.translate(0,.68,0);let A=new h(le,T);A.position.set(r.x+ee*.05,d,f),A.rotation.order=`YZX`,A.rotation.y=u,A.visible=!1,ne.add(A);let ue=x(new a({color:0xffe9aa,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),de=b(new c(.09,4.6,4,10)),j=new h(de,ue);j.position.set(te,d,f),j.visible=!1,ne.add(j);let M=x(new l({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),N=new h(b(new t(1,28,18)),M);N.position.set(r.x,1.6,r.z),N.visible=!1,ne.add(N);let P=x(new a({map:g.clock,color:0xe6eeff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),F=new h(b(new m(13.2,13.2)),P);F.rotation.x=-Math.PI/2,F.position.set(0,.05,-.5),F.visible=!1,ne.add(F);let I=new h(b(new m(10.8,10.8)),C);I.rotation.x=-Math.PI/2,I.position.set(0,7.6,-.8),I.visible=!1,ne.add(I);let L=b(new o(.15,0)),R=x(new a({color:0xecf4ff,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),z=new ie(L,R,64);z.frustumCulled=!1,z.visible=!1,ne.add(z);let B=Array.from({length:64},()=>{let e=_()*Math.PI*2,t=1+_()*5.8;return{x:Math.cos(e)*t,y:.7+_()*6.2,z:Math.sin(e)*t,rx:_()*Math.PI,ry:_()*Math.PI,s:.55+_()*1.25}}),V=x(new a({map:g.ring,color:0xfff0b8,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),H=new h(b(new m(3.6,3.6)),V);H.rotation.x=-Math.PI/2,H.position.set(0,.16,0),H.visible=!1,ne.add(H);let et=!0,U=0,W=`carica`,G=0,K=!1;for(let e=0;e<64;e++){let t=B[e];rn.position.set(t.x,t.y,t.z),rn.rotation.set(t.rx,t.ry,0),rn.scale.set(t.s*.65,t.s*2.1,t.s*.65),rn.updateMatrix(),z.setMatrixAt(e,rn.matrix)}z.instanceMatrix.needsUpdate=!0;let q=e=>{if(!et)return;U+=e;let t=ce(U,an);if(W=t.phase,G=t.progress,M.uniforms.uTime.value=U,W===`carica`){let e=G;S.visible=!0;let t=.2+oe(e)*.85;S.scale.set(t*.55,t,t),j.visible=!0,j.scale.set(1,.2+oe(e)*.85,1),ue.opacity=k(e*1.5)*.95,S.rotation.z=-Math.PI/2+U*2.2,ae.opacity=k(e*1.5)*.94,w.visible=!0;let n=.25+O(e)*.82;w.scale.set(n*.55,n,n),w.rotation.z=-U*1.6,C.opacity=k(e*1.4)*.72,D.visible=!0,D.rotation.z=-Math.PI/2-U*11.2,A.visible=!0,A.rotation.z=-Math.PI/2-U*2.4,T.opacity=k(e*1.5)*.98}else if(W===`viaggio`){let e=G;N.visible=!0,N.scale.setScalar(.5+O(e)*18),M.uniforms.uOpacity.value=(1-e*.55)*.85,S.rotation.z=i.lerp(S.rotation.z,-Math.PI/2,k(e*4.5)),D.rotation.z=i.lerp(D.rotation.z,-Math.PI/2,k(e*5.2)),A.rotation.z=i.lerp(A.rotation.z,-Math.PI/2,k(e*4.2)),w.rotation.z=-U*(1.6-e*1.5),s.desaturation=O(e)*.88,s.skyTint.setHex(7238528),s.skyTintMix=Math.max(s.skyTintMix,e*.52)}else if(W===`impatto`){let e=G;K||(K=!0,s.timeFrozen=!0,s.desaturation=.94,s.onShake(.72,.44),s.onFlash(`#f4f8ff`,.72)),N.visible=!1,S.rotation.z=-Math.PI/2,D.rotation.z=-Math.PI/2,A.rotation.z=-Math.PI/2,H.visible=!0,H.scale.setScalar(1+O(e)*4.8),V.opacity=(1-e)*.65,ae.opacity=.72,j.visible=!0,ue.opacity=.9,C.opacity=.28,I.visible=!0,I.scale.setScalar(.85+O(e)*.25),F.visible=!0,P.opacity=k(e*1.6)*.36,z.visible=!0,R.opacity=k(e*1.8)*.78}else H.visible=!1,S.visible=!0,ae.opacity=.58,j.visible=!0,ue.opacity=.85,w.visible=!0,C.opacity=.26,I.visible=!0,D.visible=!0,D.rotation.z=-Math.PI/2,A.visible=!0,A.rotation.z=-Math.PI/2,F.visible=!0,P.opacity=.34,z.visible=!0,R.opacity=.78,s.timeFrozen=!0,s.desaturation=.94},J=()=>{U=0,W=`carica`,G=0,K=!1,et=!1,S.visible=!1,w.visible=!1,D.visible=!1,A.visible=!1,j.visible=!1,N.visible=!1,F.visible=!1,I.visible=!1,z.visible=!1,H.visible=!1,s.timeFrozen=!1,s.desaturation=0};return{id:`tempo-fermato`,label:`Tempo Fermato`,shortLabel:`Tempo`,accent:`#f4df9a`,drawCallBudget:on,get phase(){return W},get phaseProgress(){return G},get active(){return et},get elapsed(){return U},update:q,reset:J,dispose:()=>{J(),e.remove(ne),v.forEach(e=>e.dispose()),y.forEach(e=>e.dispose())}}}},{id:`muro-guardiano`,index:9,label:`Muro Guardiano`,shortLabel:`Scudo`,summary:`Portale difensivo scolpito cade dal cielo con fumo giada e barriera esagonale`,accent:`#4df0c8`,createEffect:function(t,r){let{casterPos:o,targetPos:c,arenaState:u}=r,d=u.sharedTextures,g=se(9009),_=new re;_.name=`Magic_MuroGuardiano`,t.add(_);let y=i.lerp(o.x,c.x,.23),b=i.lerp(o.z,c.z,.23),x=Math.atan2(c.x-o.x,c.z-o.z),ae=[],S=[],C=e=>(ae.push(e),e),w=e=>(S.push(e),e),D=new re;D.position.set(y,15,b),D.rotation.y=x,D.visible=!1,_.add(D);let de=w(new a({map:d.ring,color:6488020,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),j=new h(C(new m(10.8,10.8)),de);j.rotation.x=-Math.PI/2,j.position.set(y,10.6,b),j.visible=!1,_.add(j);let M=w(new te({map:d.guardianGateBack,color:0xc2ccd2,roughness:.72,metalness:.28})),N=new h(C(new p(5.9,6.2,1.05)),M);N.position.set(0,3.1,0),D.add(N);let P=new v;P.moveTo(-4.15,0),P.quadraticCurveTo(-3.2,.22,-2.55,1.15),P.lineTo(2.55,1.15),P.quadraticCurveTo(3.2,.22,4.15,0),P.quadraticCurveTo(3.25,-.18,2.95,-.12),P.lineTo(-2.95,-.12),P.quadraticCurveTo(-3.25,-.18,-4.15,0);let F=C(new e(P,{depth:1.55,bevelEnabled:!0,bevelThickness:.08,bevelSize:.08,bevelSegments:2}));F.translate(0,0,-.775);let I=w(new te({color:2237996,emissive:730144,emissiveIntensity:.35,roughness:.52,metalness:.42})),L=new h(F,I);L.position.set(0,6.22,0),D.add(L);let R=new v;R.moveTo(-.34,0),R.quadraticCurveTo(-.56,.42,-.3,1.12),R.quadraticCurveTo(-.08,1.48,.16,1.66),R.quadraticCurveTo(.24,1.12,.34,.56),R.quadraticCurveTo(.42,.22,.28,0),R.closePath();let z=C(new e(R,{depth:.32,bevelEnabled:!0,bevelThickness:.04,bevelSize:.03,bevelSegments:2}));z.translate(0,0,-.16);let B=w(new te({color:6046256,emissive:1977382,emissiveIntensity:.28,roughness:.44,metalness:.58})),V=new ie(z,B,15);V.frustumCulled=!1;let H=0;for(let e of[-1,1])X.position.set(e*2.95,3.65,.18),X.rotation.set(0,e===-1?Math.PI:0,-.62),X.scale.set(1.95,2.55,1.35),X.updateMatrix(),V.setMatrixAt(H++,X.matrix);for(let e=0;e<11;e++){let t=e/10,n=i.lerp(-2.55,2.55,t),r=5.42+Math.sin(t*Math.PI)*.26,a=(.5-t)*.65,o=.52+Math.sin(t*Math.PI)*.18;X.position.set(n,r,.64),X.rotation.set(0,0,a),X.scale.set(.76,o,.72),X.updateMatrix(),V.setMatrixAt(H++,X.matrix)}for(let e of[-1,1])X.position.set(e*2.38,6.95,.2),X.rotation.set(0,e===-1?Math.PI:0,-.32),X.scale.set(.88,.92,.88),X.updateMatrix(),V.setMatrixAt(H++,X.matrix);V.instanceMatrix.needsUpdate=!0,D.add(V);let et=w(new a({map:d.guardianGate,transparent:!0,opacity:1,toneMapped:!1})),U=new h(C(new m(5.65,5.95)),et);U.position.set(0,3.05,.56),D.add(U);let W=w(new l({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new s(0xd8fff2)},uRim:{value:new s(2548916)}},vertexShader:`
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
      ${A}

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
    `})),G=new h(C(new m(7.2,6.5)),W);G.position.set(0,3.18,.98),G.visible=!1,D.add(G);let K=w(new a({map:d.crack,color:0xd8fff2,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),q=(()=>{let e=[],t=[],r=[],i=new E,a=new f;[{pos:[0,3.1,.64],rotY:0},{pos:[0,3.1,-.64],rotY:Math.PI}].forEach((n,o)=>{let s=new m(5.7,6);a.set(0,n.rotY,0),i.makeRotationFromEuler(a),i.setPosition(n.pos[0],n.pos[1],n.pos[2]),s.applyMatrix4(i);let c=s.getAttribute(`position`),ee=s.getAttribute(`uv`);for(let n=0;n<c.count;n++)e.push(c.getX(n),c.getY(n),c.getZ(n)),t.push(ee.getX(n),ee.getY(n));let l=s.getIndex();for(let e=0;e<l.count;e++)r.push(l.getX(e)+o*4);s.dispose()});let o=new n;return o.setAttribute(`position`,new T(e,3)),o.setAttribute(`uv`,new T(t,2)),o.setIndex(r),C(o)})(),J=new h(q,K);J.visible=!1,J.renderOrder=3,D.add(J);let tt=r.guardianCracked===!0,nt=w(ue(0xd8fff2,2085024,{speed:9,stretch:2.8,softness:1.4,opacityScale:.38})),Y=new h(C(new ee(2.8,3.9,18,16,1,!0)),nt);Y.position.set(y,8.8,b),Y.visible=!1,_.add(Y);let rt=w(new a({map:d.ring,color:8323035,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),it=new h(C(new m(3.8,3.8)),rt);it.rotation.x=-Math.PI/2,it.position.set(y,.22,b),it.visible=!1,_.add(it);let at=C(new m(4.2,3.6)),ot=w(new a({map:d.glow,color:5672318,transparent:!0,opacity:0,depthWrite:!1,side:2})),st=new ie(at,ot,22);st.frustumCulled=!1,st.visible=!1,_.add(st);let Z=Array.from({length:22},(e,t)=>{let n=t%2==0?-1:1;return{side:n,xBase:y+n*(2.15+g()*1.9),yBase:.72+g()*2.2,zOff:b+(g()-.5)*1.5,scale:1.15+g()*.9,speed:.65+g()*.8,phase:g()*Math.PI*2}}),ut=C(new ne(.28,0)),dt=w(new te({color:9273972,roughness:.9,metalness:.05})),Q=new ie(ut,dt,36);Q.frustumCulled=!1,Q.visible=!1,_.add(Q);let en=Math.max(2,r.arenaRadius-1.15),tn=(e,t)=>{let n=Math.hypot(e,t);if(n<=en)return[e,t];let r=en/n;return[e*r,t*r]},nn=Array.from({length:36},(e,t)=>{let n=t%2==0?-1:1;return{x0:y+(g()-.5)*3.8,z0:b+(g()-.5)*1.4,vx:n*(.65+g()*1.65),vy:1.9+g()*4,vz:(g()-.5)*2.8,rot:(g()-.5)*6.5,s:.42+g()*.68}}),rn=w(new a({map:d.crack,color:5436104,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),an=new h(C(new m(11.4,10.6)),rn);an.rotation.x=-Math.PI/2,an.position.set(y,.045,b),an.visible=!1,_.add(an);let on=!0,sn=0,cn=`carica`,ln=0,un=!1,dn=e=>{if(!on)return;sn+=e;let t=ce(sn,ct);if(cn=t.phase,ln=t.progress,W.uniforms.uTime.value=sn,nt.uniforms.uTime.value=sn,cn===`carica`){let e=ln;j.visible=!0,j.rotation.z=sn*2.1,j.scale.setScalar(.35+oe(e)*.8),de.opacity=k(e*1.45)*.92,an.visible=!0,an.scale.set(.35+e*.4,.25+e*.35,1),rn.opacity=e*.45,u.skyTint.setHex(796708),u.skyTintMix=Math.max(u.skyTintMix,e*.62)}else if(cn===`viaggio`){let e=ln,t=le(e);j.visible=!0,de.opacity=(1-e*.6)*.88,D.visible=!0,D.position.y=i.lerp(15.5,0,t),D.scale.set(1,1+(1-t)*.08,1),Y.visible=!0,Y.scale.set(1+(1-t)*.35,1,1+(1-t)*.35),nt.uniforms.uOpacity.value=.82,an.visible=!0,rn.opacity=.62}else if(cn===`impatto`){let e=ln;un||(un=!0,u.onShake(1.06,.72),u.onFlash(`#9affdf`,.68)),j.visible=!1,Y.visible=e<.55,nt.uniforms.uOpacity.value=(1-e*1.8)*.75;let t=e<.35?Math.sin(e/.35*Math.PI)*.32:0,n=e<.2?1-Math.sin(e/.2*Math.PI)*.065:1;if(D.visible=!0,D.position.y=t-.14*O(e),D.scale.set(1/Math.sqrt(n),n,1),G.visible=!0,G.scale.set(.85+oe(Math.min(1,e*1.6))*.15,.9+O(e)*.1,1),W.uniforms.uOpacity.value=k(e*1.65)*.72,tt){let t=k((e-.22)/.5);J.visible=t>.01,K.opacity=O(t)*.95,J.scale.setScalar(.55+O(t)*.45),W.uniforms.uOpacity.value*=1-t*.45,D.position.z=b+O(t)*.14,D.rotation.x=-O(t)*.035}it.visible=!0,it.scale.setScalar(1+O(e)*5.8),rt.opacity=(1-e)*.95,an.visible=!0,an.scale.setScalar(.75+O(e)*.35),rn.opacity=.96,st.visible=!0,ot.opacity=k(e*2.1)*.74;let r=O(e);for(let e=0;e<22;e++){let t=Z[e];X.position.set(t.xBase*(.45+r*.65),t.yBase*(.55+r*.45),t.zOff+r*.38),X.rotation.set(0,0,sn*.25*t.side+t.phase),X.scale.setScalar(t.scale*(.5+r*.7)),X.updateMatrix(),st.setMatrixAt(e,X.matrix)}st.instanceMatrix.needsUpdate=!0,Q.visible=!0;let i=e*1.1;for(let e=0;e<36;e++){let t=nn[e],[n,r]=tn(t.x0+t.vx*i,t.z0+t.vz*i);X.position.set(n,Math.max(.16,.2+t.vy*i-6.8*i*i),r),X.rotation.set(t.rot*i,t.rot*i*.6,0),X.scale.setScalar(t.s),X.updateMatrix(),Q.setMatrixAt(e,X.matrix)}Q.instanceMatrix.needsUpdate=!0,u.targetDummy&&(u.targetDummy.root.position.z=u.targetDummy.basePos.z-O(e)*1.4,u.targetDummy.root.rotation.x=-O(e)*.22),u.skyTint.setHex(664610),u.skyTintMix=.72}else{Y.visible=!1,it.visible=!1,D.visible=!0,D.position.y=-.14,D.scale.set(1,1,1),G.visible=!0,G.scale.set(1,1,1),W.uniforms.uOpacity.value=.34+Math.sin(sn*2.4)*.06,tt&&(J.visible=!0,K.opacity=.82+Math.sin(sn*7)*.13,J.scale.setScalar(1),W.uniforms.uOpacity.value*=.55,D.position.z=b+.14,D.rotation.x=-.035),an.visible=!0,rn.opacity=.72+Math.sin(sn*2.2)*.14,st.visible=!0,ot.opacity=.74;for(let e=0;e<22;e++){let t=Z[e];X.position.set(t.xBase+Math.sin(sn*t.speed+t.phase)*.22,t.yBase+Math.cos(sn*.8+t.phase)*.18,t.zOff+.34),X.rotation.set(0,0,sn*.12*t.side+t.phase),X.scale.setScalar(t.scale*(1.06+Math.sin(sn*1.2+t.phase)*.08)),X.updateMatrix(),st.setMatrixAt(e,X.matrix)}st.instanceMatrix.needsUpdate=!0,Q.visible=!0;for(let e=0;e<36;e++){let t=nn[e],n=1.1,[r,i]=tn(t.x0+t.vx*n,t.z0+t.vz*n);X.position.set(r,.16,i),X.rotation.set(t.rot*n,t.rot*.6,0),X.scale.setScalar(t.s),X.updateMatrix(),Q.setMatrixAt(e,X.matrix)}Q.instanceMatrix.needsUpdate=!0}},er=()=>{sn=0,cn=`carica`,ln=0,un=!1,on=!1,j.visible=!1,D.visible=!1,D.position.set(y,15,b),D.rotation.y=x,D.scale.set(1,1,1),G.visible=!1,J.visible=!1,K.opacity=0,D.position.z=b,D.rotation.x=0,Y.visible=!1,it.visible=!1,st.visible=!1,Q.visible=!1,an.visible=!1};return{id:`muro-guardiano`,label:`Muro Guardiano`,shortLabel:`Scudo`,accent:`#4df0c8`,drawCallBudget:lt,get phase(){return cn},get phaseProgress(){return ln},get active(){return on},get elapsed(){return sn},update:dn,reset:er,dispose:()=>{er(),t.remove(_),ae.forEach(e=>e.dispose()),S.forEach(e=>e.dispose())}}}}];export{sn as MAGIC_DEFINITIONS};