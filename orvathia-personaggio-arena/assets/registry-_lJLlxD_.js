import{$t as e,Bt as t,Ft as n,G as r,H as i,Ht as a,I as o,K as s,L as c,M as l,Mt as u,N as d,Ot as f,P as p,Pt as m,St as h,Ut as g,V as _,W as v,X as ee,Xt as te,Y as y,Yt as b,Z as x,_t as ne,bt as S,et as re,kt as C,q as w,qt as T,tn as E,vt as ie,yt as D,z as O}from"./index-D4b1rIF5.js";import{a as k,i as ae,n as oe,o as se,r as ce,t as A}from"./magicMath-ByGq2pHo.js";var j=`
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
`;function le(e,t,n){return new a({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCoreColor:{value:new O(e)},uEdgeColor:{value:new O(t)},uSpeed:{value:n?.speed??4.5},uStretch:{value:n?.stretch??2.2},uSoftness:{value:n?.softness??1.6},uOpacityScale:{value:n?.opacityScale??1}},vertexShader:`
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
    `})}function ue(e,t,n,r=3.8){return new a({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uInner:{value:new O(e)},uMid:{value:new O(t)},uOuter:{value:new O(n)},uSpeed:{value:r}},vertexShader:`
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
    `})}function M(e,t){return new a({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uDeep:{value:new O(e)},uFoam:{value:new O(t)}},vertexShader:`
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
    `})}function de(e){return new a({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uMap:{value:e}},vertexShader:`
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
    `})}var N=new f,P={chargeEnd:.88,travelEnd:1.52,impactEnd:2.2},F=10,I=new f,L=new E,R=new E,z={chargeEnd:.72,travelEnd:1.76,impactEnd:2.34},B=12,V=new f,H=new O,et={chargeEnd:.82,travelEnd:1.48,impactEnd:2.12},U=12;function W(e,t,n,r,i,a,o,s){let l=new c(e),u=l.computeFrenetFrames(i,!1),d=[],f=[],m=[],h=[],g=new E,_=r+1;for(let e=0;e<=i;e++){let c=e/i;l.getPointAt(c,g);let p=u.normals[e],h=u.binormals[e],v=ne.lerp(t,n,c**.82)*(1+Math.sin(c*Math.PI)*.1);H.copy(a).lerp(o,c);for(let e=0;e<_;e++){let t=e/r*Math.PI*2,n=1+Math.sin(t*3+s+c*5)*.09,i=Math.sin(t)*v*n,a=Math.cos(t)*v*n;d.push(g.x+a*p.x+i*h.x,g.y+a*p.y+i*h.y,g.z+a*p.z+i*h.z),f.push(e/r,c);let o=.86+.14*Math.sin(t*3+s*1.7);m.push(H.r*o,H.g*o,H.b*o)}}for(let e=0;e<i;e++)for(let t=0;t<r;t++){let n=e*_+t,r=n+_;h.push(n,r,n+1,r,r+1,n+1)}let v=new p;return v.setAttribute(`position`,new y(d,3)),v.setAttribute(`uv`,new y(f,2)),v.setAttribute(`color`,new y(m,3)),v.setIndex(h),v.computeVertexNormals(),v}function G(e){let t=[],n=[],r=[],i=[];for(let a of e){let e=a.index?a.toNonIndexed():a,o=e.getAttribute(`position`),s=e.getAttribute(`normal`),c=e.getAttribute(`uv`),l=e.getAttribute(`color`);for(let e=0;e<o.count;e++)t.push(o.getX(e),o.getY(e),o.getZ(e)),n.push(s?s.getX(e):0,s?s.getY(e):1,s?s.getZ(e):0),r.push(c?c.getX(e):0,c?c.getY(e):0),i.push(l?l.getX(e):1,l?l.getY(e):1,l?l.getZ(e):1);e!==a&&e.dispose(),a.dispose()}let a=new p;return a.setAttribute(`position`,new y(t,3)),a.setAttribute(`normal`,new y(n,3)),a.setAttribute(`uv`,new y(r,2)),a.setAttribute(`color`,new y(i,3)),a}function K(e,t){H.setHex(t);let n=e.getAttribute(`position`).count,r=new Float32Array(n*3);for(let e=0;e<n;e++)r[e*3]=H.r,r[e*3+1]=H.g,r[e*3+2]=H.b;return e.setAttribute(`color`,new d(r,3)),e}var q=new O(3810322),J=new O(5913118),tt=new O(8016432),nt=new O(4160052),Y=new f,rt={chargeEnd:.78,travelEnd:1.72,impactEnd:2.38},it=9,at=new f,ot={chargeEnd:.85,travelEnd:1.44,impactEnd:2.12},st=9,X=new f,ct={chargeEnd:.72,travelEnd:1.18,impactEnd:1.88},lt=12,Z=new f,ut={chargeEnd:.88,travelEnd:1.48,impactEnd:2.15},dt=10,Q=new f,en=new E,tn={chargeEnd:.82,travelEnd:1.28,impactEnd:1.92},nn=10,rn=new f,an={chargeEnd:.85,travelEnd:1.48,impactEnd:2.02},on=10,sn=[{id:`squarcio-cielo`,index:1,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,summary:`Fendente verticale, spalti spezzati, fenditura cosmica permanente`,accent:`#5ce6ff`,createEffect:function(e,t){let{casterPos:n,targetPos:r,arenaState:o}=t,s=o.sharedTextures,c=oe(1001),l=new ee;l.name=`Magic_SquarcioDelCielo`,e.add(l);let d=[],f=[],p=e=>(d.push(e),e),m=e=>(f.push(e),e),g=m(new S({map:s.ring,color:8122111,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),_=new D(p(new u(3.8,3.8)),g);_.position.set(n.x,1.55,n.z-.15),_.rotation.order=`YZX`,_.rotation.y=Math.PI/2,_.visible=!1,l.add(_);let te=p(new C(.11,0)),y=m(new S({color:0xbef8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),b=new re(te,y,34);b.frustumCulled=!1,b.visible=!1,l.add(b);let x=Array.from({length:34},()=>{let e=c()*Math.PI*2,t=(c()-.4)*2.5;return new E(Math.cos(e)*(2+c()*1.8),t,Math.sin(e)*(1.2+c()*1.1))}),w=m(new a({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new O(0xf0feff)},uRim:{value:new O(4114687)}},vertexShader:`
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
    `})),T=new D(p(new u(5.6,11.4)),w);T.rotation.y=Math.PI/2,T.visible=!1,l.add(T);let ie=m(le(0xf4ffff,4379391,{speed:7.5,stretch:3,softness:1.4,opacityScale:1.05})),ue=new D(p(new i(.65,1.85,22.5,16,1,!0)),ie);ue.position.set(0,9.5,-12.6),ue.visible=!1,l.add(ue);let M=m(new S({map:s.ring,color:0xc28eff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),de=new D(p(new u(4.2,4.2)),M);de.position.set(0,3.4,-11.4),de.visible=!1,l.add(de);let N=p(new v(.42,0)),P=m(new h({color:0xcbb89e,roughness:.88,metalness:.05})),F=new re(N,P,46);F.frustumCulled=!1,F.visible=!1,l.add(F);let I=Array.from({length:46},(e,t)=>({x0:(c()-.5)*7.2,y0:1.4+c()*5.8,z0:-12.8+(c()-.5)*2.4,vx:(c()-.5)*9.5+(t%2==0?-2:2),vy:2.5+c()*6.8,vz:1.6+c()*7.5,rotSpeed:(c()-.5)*7.5,scale:.42+c()*.95,rx:c()*Math.PI,ry:c()*Math.PI})),L=m(new a({transparent:!0,depthWrite:!1,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),R=new D(p(new u(8.2,19.6)),L);R.name=`SquarcioRiftPlane`,R.position.set(0,6.2,-15.2),R.visible=!1,l.add(R);let z=m(new S({map:s.skyRift,color:0xae9eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),B=new D(p(new u(9,20.6)),z);B.name=`SquarcioRiftBack`,B.position.set(0,6.2,-15.5),B.visible=!1,l.add(B);let V=m(new a({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new O(0xeefeff)},uOuter:{value:new O(4114687)}},vertexShader:`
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
    `})),H=new D(p(new u(1.65,16.8)),V);H.rotation.x=-Math.PI/2,H.position.set(0,.035,(n.z+r.z)/2-2.2),H.visible=!1,l.add(H);let et=p(new u(1.1,4.4)),U=m(new S({map:s.bolt,color:0xaef6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),W=new re(et,U,10);W.name=`SquarcioRiftArcs`,W.frustumCulled=!1,W.visible=!1,l.add(W);let G=!0,K=0,q=`carica`,J=0,tt=!1,nt=e=>{if(!G)return;K+=e;let t=se(K,tn);if(q=t.phase,J=t.progress,L.uniforms.uTime.value=K,w.uniforms.uTime.value=K,ie.uniforms.uTime.value=K,V.uniforms.uTime.value=K,q===`carica`){let e=J;_.visible=!0,_.rotation.z=K*3.1,_.scale.setScalar(.3+ae(e)*.92),g.opacity=Math.sin(A(e)*Math.PI*.85)*.98,b.visible=!0,y.opacity=Math.min(1,e*1.45);let t=1-ce(e);for(let e=0;e<34;e++)en.copy(x[e]).multiplyScalar(.12+t*1.05),Q.position.set(n.x+en.x,1.55+en.y,n.z-.15+en.z),Q.rotation.set(K*5+e,K*3.5,0),Q.scale.set(.55+(1-t)*.65,1.25+(1-t)*.85,.55),Q.updateMatrix(),b.setMatrixAt(e,Q.matrix);b.instanceMatrix.needsUpdate=!0,H.visible=e>.45,V.uniforms.uOpacity.value=A((e-.45)/.55)*.72,H.scale.set(.52,.35,1)}else if(q===`viaggio`){let e=J;g.opacity=Math.max(0,(1-e*2.8)*.9),_.visible=g.opacity>.01,b.visible=!1,T.visible=!0;let t=ne.lerp(n.z-.2,-13.6,ce(e));if(T.position.set(0,3.8,t),T.scale.set(1.15+e*1.25,.95+e*.9,1),w.uniforms.uOpacity.value=e<.86?1:(1-e)*7,H.visible=!0,H.scale.set(.85+e*.55,A(.28+e*.88),1),V.uniforms.uOpacity.value=.95,o.targetDummy&&t<r.z+.6){let e=A((r.z+.6-t)/3.8);o.targetDummy.root.position.x=r.x+e*1.3,o.targetDummy.root.rotation.z=-e*.48}}else if(q===`impatto`){let e=J;if(tt||(tt=!0,o.shatteredStand=!0,o.onShake(.95,.68),o.onFlash(`#d8f8ff`,.62)),T.visible=!1,_.visible=!1,ue.visible=!0,ue.scale.set(1.65-e*.95,1,1.65-e*.95),ie.uniforms.uOpacity.value=(1-e)*1.05,de.visible=!0,de.scale.setScalar(.8+k(e)*5.8),de.rotation.z=K*1.5,M.opacity=(1-e)*.95,R.visible=!0,R.scale.set(ae(Math.min(1,e*1.4)),k(Math.min(1,e*1.25)),1),L.uniforms.uOpacity.value=A(e*1.7),B.visible=!0,B.scale.copy(R.scale),z.opacity=A(e*1.5)*.48,o.backStand){let t=k(e);o.backStand.position.y=o.backStandBasePos.y-t*2.15,o.backStand.rotation.x=-t*.26,o.backStand.rotation.z=t*.065,o.backStand.scale.set(1+t*.2,1-t*.16,1)}F.visible=!0;let t=e*1.18;for(let e=0;e<46;e++){let n=I[e],r=n.x0+n.vx*t,i=Math.max(.18,n.y0+n.vy*t-6.4*t*t),a=n.z0+n.vz*t;Q.position.set(r,i,a),Q.rotation.set(n.rx+n.rotSpeed*t,n.ry+n.rotSpeed*t*.7,0),Q.scale.setScalar(n.scale),Q.updateMatrix(),F.setMatrixAt(e,Q.matrix)}F.instanceMatrix.needsUpdate=!0,o.skyTint.setHex(1971776),o.skyTintMix=Math.max(o.skyTintMix,e*.56)}else{ue.visible=!1,de.visible=!1,R.visible=!0;let e=1+Math.sin(K*2)*.032;R.scale.set(e,1,1),L.uniforms.uOpacity.value=1,B.visible=!0,B.scale.set(e*1.05,1.02,1),z.opacity=.42+Math.sin(K*3.2)*.1,H.visible=!0,V.uniforms.uOpacity.value=.84+Math.sin(K*3)*.14,H.scale.set(1.05,1.28,1),W.visible=!0,U.opacity=.8;for(let e=0;e<10;e++){let t=Math.sin(K*16+e*3.7)>.35?1:.001,n=e%2==0?1:-1,r=1.4+e%5*2.4;Q.position.set(n*(1.85+Math.sin(K+e)*.35),r,-14.8),Q.rotation.set(0,0,n*.45+Math.sin(K*8+e)*.18),Q.scale.set(t*.9,t*.85,1),Q.updateMatrix(),W.setMatrixAt(e,Q.matrix)}W.instanceMatrix.needsUpdate=!0,F.visible=!0;let t=o.gravityScale;for(let e=0;e<46;e++){let n=I[e],r=e<14?2.2+e%5*1.4+Math.sin(K*1.6+e)*.45:t<.6?.9+Math.sin(K*1.4+e)*.35:0,i=e<14?.55:2.1,a=Math.max(.22,n.y0+n.vy*i-6.4*i*i);Q.position.set(n.x0+n.vx*i*.72,e<14?r:a+r,n.z0+n.vz*i*.7),Q.rotation.set(n.rx+K*(e<14?.4:0)+n.rotSpeed*1.1,n.ry+n.rotSpeed*.8,0),Q.scale.setScalar(n.scale),Q.updateMatrix(),F.setMatrixAt(e,Q.matrix)}F.instanceMatrix.needsUpdate=!0}},Y=()=>{K=0,q=`carica`,J=0,tt=!1,G=!1,_.visible=!1,b.visible=!1,T.visible=!1,ue.visible=!1,de.visible=!1,F.visible=!1,R.visible=!1,B.visible=!1,H.visible=!1,W.visible=!1};return{id:`squarcio-cielo`,label:`Squarcio del Cielo`,shortLabel:`Squarcio`,accent:`#5ce6ff`,drawCallBudget:nn,get phase(){return q},get phaseProgress(){return J},get active(){return G},get elapsed(){return K},update:nt,reset:Y,dispose:()=>{Y(),e.remove(l),d.forEach(e=>e.dispose()),f.forEach(e=>e.dispose())}}}},{id:`caduta-luna`,index:2,label:`Caduta Luna`,shortLabel:`Luna`,summary:`Luna precipita, cratere luminoso e gravità ridotta`,accent:`#a9bfff`,createEffect:function(e,t){let{targetPos:n,arenaState:r}=t,a=r.sharedTextures,o=oe(2002),s=new ee;s.name=`Magic_CadutaLuna`,e.add(s);let c=[],l=[],d=e=>(c.push(e),e),f=e=>(l.push(e),e),p=f(new S({map:a.ring,color:0xbacaff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),m=new D(d(new u(8.8,8.8)),p);m.rotation.x=-Math.PI/2,m.position.set(n.x,8.6,n.z),m.visible=!1,s.add(m);let g=f(new h({map:a.moon,color:0xd0d8f8,emissive:3886486,emissiveIntensity:.52,roughness:.82,metalness:.06})),y=new D(d(new T(2.55,28,20)),g);y.visible=!1,s.add(y);let x=f(new te({map:a.glow,color:9349375,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),w=new b(x);w.visible=!1,s.add(w);let E=f(ue(0xfff4c8,0xff8a2b,0xc82218,4.8)),ie=new D(d(new _(3.25,10.6,18,6,!0)),E);ie.visible=!1,s.add(ie);let O=f(new S({map:a.ring,color:0xc2d8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),j=new D(d(new u(9.4,9.4)),O);j.rotation.set(-Math.PI*.42,.16,0),j.position.set(n.x,1.35,n.z),j.visible=!1,s.add(j);let M=f(new S({map:a.crack,color:8697087,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),de=new D(d(new u(11.4,11.4)),M);de.rotation.x=-Math.PI/2,de.position.set(n.x,.04,n.z),de.visible=!1,s.add(de);let I=f(new S({map:a.ring,color:0xe6eeff,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),L=new D(d(new u(3,3)),I);L.rotation.x=-Math.PI/2,L.position.set(n.x,.25,n.z),L.visible=!1,s.add(L);let R=f(le(0xe8f2ff,6065407,{speed:3.6,stretch:2.2,softness:1.5,opacityScale:.85})),z=new D(d(new i(3.8,2.4,16.5,18,1,!0)),R);z.position.set(n.x,7.6,n.z),z.visible=!1,s.add(z);let B=d(new v(.35,0)),V=f(new h({color:0x9ea2b8,emissive:2503782,emissiveIntensity:.28,roughness:.88,metalness:.08})),H=new re(B,V,52);H.frustumCulled=!1,H.visible=!1,s.add(H);let et=Array.from({length:52},(e,t)=>{let n=t<22;return{isRim:n,a:t/(n?22:30)*Math.PI*2+o()*.4,r:n?2.55+o()*1.15:1.2+o()*4.8,baseY:n?.16:.85+o()*3.8,scale:n?.9+o()*1.1:.34+o()*.58,phase:o()*Math.PI*2,speed:.45+o()*.85}}),U=d(new C(.09,0)),W=f(new S({color:0xd4e6ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),G=new re(U,W,42);G.frustumCulled=!1,G.visible=!1,s.add(G);let K=!0,q=0,J=`carica`,tt=0,nt=!1,Y=e=>{if(!K)return;q+=e;let t=se(q,P);if(J=t.phase,tt=t.progress,E.uniforms.uTime.value=q,R.uniforms.uTime.value=q,J===`carica`){let e=tt;m.visible=!0,m.rotation.z=q*1.6,m.scale.setScalar(.3+ae(e)*.95),p.opacity=A(e*1.45)*.94,y.visible=!0,y.position.set(n.x+1.7,13.4,n.z-2),y.scale.setScalar(.3+k(e)*.72),y.rotation.y=q*.45,w.visible=!0,w.position.copy(y.position),w.scale.setScalar(4.2+e*4.8),x.opacity=e*.85,r.skyTint.setHex(1580100),r.skyTintMix=Math.max(r.skyTintMix,e*.56)}else if(J===`viaggio`){let t=tt,r=ce(t);y.visible=!0,y.position.set(ne.lerp(n.x+1.7,n.x,r),ne.lerp(13.4,.95,r),ne.lerp(n.z-2,n.z,r)),y.scale.setScalar(1),y.rotation.x+=e*1.6,w.visible=!0,w.position.copy(y.position),w.scale.setScalar(9),x.opacity=.92,ie.visible=!0,ie.position.set(y.position.x+.45,y.position.y+3.8,y.position.z-.55),ie.rotation.z=-.22,ie.rotation.x=.16,E.uniforms.uOpacity.value=(1-t*.15)*.96,p.opacity=(1-t)*.75}else if(J===`impatto`){let e=tt;nt||(nt=!0,r.gravityScale=.35,r.onShake(1.05,.82),r.onFlash(`#e6eeff`,.7)),m.visible=!1,ie.visible=!1,y.visible=!0,y.position.set(n.x,.65-k(e)*.58,n.z),w.position.copy(y.position),w.scale.setScalar(8.4),x.opacity=.7,z.visible=!0,z.scale.set(.65+k(e)*.95,1,.65+k(e)*.95),R.uniforms.uOpacity.value=(1-e*.78)*.92,j.visible=!0,j.rotation.z=q*.75,j.scale.setScalar(.5+ae(e)*.65),O.opacity=A(e*1.4)*.72,de.visible=!0,de.scale.setScalar(.55+k(e)*.9),M.opacity=.98,L.visible=!0,L.scale.setScalar(1+k(e)*6.5),I.opacity=(1-e)*.98,H.visible=!0;let t=k(e);for(let e=0;e<52;e++){let r=et[e],i=r.isRim?r.baseY+t*.45:r.baseY*t*1.6;N.position.set(n.x+Math.cos(r.a)*(r.r*(.45+.55*t)),i,n.z+Math.sin(r.a)*(r.r*(.45+.55*t))),N.rotation.set(q*r.speed+e,q*.6,0),N.scale.setScalar(r.scale),N.updateMatrix(),H.setMatrixAt(e,N.matrix)}H.instanceMatrix.needsUpdate=!0,r.targetDummy&&(r.targetDummy.root.position.set(n.x+1.85,k(e)*2.2,n.z+1.25),r.targetDummy.root.rotation.x=e*.65)}else{L.visible=!1,de.visible=!0,M.opacity=.78+Math.sin(q*2.2)*.14,z.visible=!0,z.scale.setScalar(1.05+Math.sin(q*1.4)*.05),R.uniforms.uOpacity.value=.32,j.visible=!0,j.rotation.z=q*.32,j.scale.setScalar(1.12),O.opacity=.68,y.visible=!0,y.position.set(n.x,.06,n.z),y.rotation.y+=e*.12,w.visible=!0,w.position.set(n.x,.9,n.z),w.scale.setScalar(8.2+Math.sin(q*1.8)*.65),x.opacity=.6,H.visible=!0;for(let e=0;e<52;e++){let t=et[e],r=t.isRim?0:Math.sin(q*t.speed+t.phase)*.62,i=t.isRim?0:q*.12;N.position.set(n.x+Math.cos(t.a+i)*t.r,t.baseY+r,n.z+Math.sin(t.a+i)*t.r),N.rotation.set(q*.4*t.speed+e,q*.3,0),N.scale.setScalar(t.scale),N.updateMatrix(),H.setMatrixAt(e,N.matrix)}H.instanceMatrix.needsUpdate=!0,G.visible=!0,W.opacity=.88;for(let e=0;e<42;e++){let t=(q*.34+e*.17)%1,r=e*2.39996+q*.28,i=1.4+e%6*.85;N.position.set(n.x+Math.cos(r)*i,t*7.8,n.z+Math.sin(r)*i),N.scale.setScalar(Math.sin(t*Math.PI)*1.4),N.rotation.set(q,q*.7,0),N.updateMatrix(),G.setMatrixAt(e,N.matrix)}G.instanceMatrix.needsUpdate=!0,r.targetDummy&&(r.targetDummy.root.position.y=2.15+Math.sin(q*1.2)*.42)}},rt=()=>{q=0,J=`carica`,tt=0,nt=!1,K=!1,m.visible=!1,y.visible=!1,w.visible=!1,ie.visible=!1,j.visible=!1,de.visible=!1,L.visible=!1,z.visible=!1,H.visible=!1,G.visible=!1};return{id:`caduta-luna`,label:`Caduta Luna`,shortLabel:`Luna`,accent:`#a9bfff`,drawCallBudget:F,get phase(){return J},get phaseProgress(){return tt},get active(){return K},get elapsed(){return q},update:Y,reset:rt,dispose:()=>{rt(),e.remove(s),c.forEach(e=>e.dispose()),l.forEach(e=>e.dispose())}}}},{id:`mare-celeste`,index:3,label:`Mare Celeste`,shortLabel:`Mare`,summary:`Oceano sopra l’arena crolla e allaga la pedana`,accent:`#4ad4ff`,createEffect:function(e,n){let{arenaRadius:r,arenaState:a}=n,o=a.sharedTextures,s=oe(3003),c=new ee;c.name=`Magic_MareCeleste`,e.add(c);let l=[],d=[],f=e=>(l.push(e),e),p=e=>(d.push(e),e),m=p(de(o.water)),h=new D(f(new u((r+1.2)*2,(r+1.2)*2,22,22)),m);h.rotation.x=Math.PI/2,h.position.y=8.4,h.visible=!1,c.add(h);let g=p(new S({map:o.ring,color:0xc2f6ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),v=new D(f(new u(13.2,13.2)),g);v.rotation.x=-Math.PI/2,v.position.y=8.25,v.visible=!1,c.add(v);let te=p(M(749496,0xe8fdff)),y=new D(f(new i(r*.94,r*.98,9.6,36,1,!0)),te);y.position.y=4.6,y.visible=!1,c.add(y);let b=f(new _(.88,5.2,12,1,!0));b.translate(0,2.6,0);let x=p(M(2668784,0xf2ffff)),w=new re(b,x,12);w.frustumCulled=!1,w.visible=!1,c.add(w);let T=p(new S({map:o.ring,color:0xe6fcff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),E=new D(f(new u(4.4,4.4)),T);E.rotation.x=-Math.PI/2,E.position.y=.42,E.visible=!1,c.add(E);let ie=f(new C(.12,0)),O=p(new S({color:9170687,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),j=new re(ie,O,68);j.frustumCulled=!1,j.visible=!1,c.add(j);let le=Array.from({length:68},()=>({a:s()*Math.PI*2,r:s()*(r-.25),hOff:s()*6.5,speed:.7+s()*1.1,scale:.55+s()*1.25})),ue=p(de(o.water)),N=f(new u((r-.08)*2,(r-.08)*2,28,28)),P=new D(N,ue);P.rotation.x=-Math.PI/2,P.position.y=.4,P.visible=!1,c.add(P);let F=p(new S({color:0xf2fdff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),I=new D(f(new t(r-.62,r-.12,42)),F);I.rotation.x=-Math.PI/2,I.position.y=.45,I.visible=!1,c.add(I);let L=p(new S({map:o.glow,color:3725567,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),R=new D(f(new u(14,14)),L);R.rotation.x=-Math.PI/2,R.position.y=.48,R.visible=!1,c.add(R);let z=!0,B=0,V=`carica`,H=0,et=!1,U=e=>{if(!z)return;B+=e;let t=se(B,ot);if(V=t.phase,H=t.progress,m.uniforms.uTime.value=B,ue.uniforms.uTime.value=B,te.uniforms.uTime.value=B,x.uniforms.uTime.value=B,o.water.offset.x=B*.14%1,o.water.offset.y=B*.09%1,V===`carica`){let e=H;h.visible=!0,h.scale.setScalar(.25+ae(e)*.78),h.position.y=8.4+Math.sin(B*3)*.14,m.uniforms.uOpacity.value=A(e*1.4)*.9,v.visible=!0,v.rotation.z=-B*1.3,v.scale.setScalar(.35+k(e)*.75),g.opacity=A(e*1.35)*.85,a.skyTint.setHex(1458798),a.skyTintMix=Math.max(a.skyTintMix,e*.45)}else if(V===`viaggio`){let e=H,t=ce(e);h.visible=!0,h.position.y=ne.lerp(8.4,.8,t),m.uniforms.uOpacity.value=.95,g.opacity=(1-e)*.82,y.visible=!0,y.scale.set(1,.3+e*.9,1),y.position.y=ne.lerp(7.2,3.4,t),te.uniforms.uOpacity.value=.88,j.visible=!0,O.opacity=.85;let n=h.position.y;for(let e=0;e<68;e++){let t=le[e],r=(B*(1.2+t.speed*.5)+t.hOff*.17)%1,i=ne.lerp(Math.max(1.2,n-.35),.35,r);at.position.set(Math.cos(t.a)*t.r,i,Math.sin(t.a)*t.r),at.scale.set(t.scale*.28,t.scale*3.1,t.scale*.28),at.rotation.set(0,0,0),at.updateMatrix(),j.setMatrixAt(e,at.matrix)}j.instanceMatrix.needsUpdate=!0}else if(V===`impatto`){let e=H;et||(et=!0,a.onShake(.85,.65),a.onFlash(`#aef8ff`,.6)),h.visible=!1,v.visible=!1;let t=(1-e)*.85;te.uniforms.uOpacity.value=t,y.visible=t>.01,w.visible=!0;let n=Math.sin(e*Math.PI)*1.55;x.uniforms.uOpacity.value=(1-e*.45)*.95;for(let e=0;e<12;e++){let t=e/12*Math.PI*2,i=r-.85;at.position.set(Math.cos(t)*i,.25,Math.sin(t)*i),at.rotation.set(0,-t,-.22),at.scale.set(.95,Math.max(.05,n),.95),at.updateMatrix(),w.setMatrixAt(e,at.matrix)}w.instanceMatrix.needsUpdate=!0,E.visible=!0,E.scale.setScalar(1+k(e)*3.4),T.opacity=(1-e)*.98,P.visible=!0,P.position.y=.1+k(e)*.34,ue.uniforms.uOpacity.value=A(e*1.6)*.86,I.visible=!0,F.opacity=A(e*1.5)*.82,R.visible=!0,L.opacity=A(e*1.5)*.28,j.visible=!0,O.opacity=(1-e*.4)*.92;for(let t=0;t<68;t++){let n=le[t],r=Math.sin(e*Math.PI)*(2.2+n.speed*2.1);at.position.set(Math.cos(n.a)*(n.r*(.82+e*.22)),.42+r,Math.sin(n.a)*(n.r*(.82+e*.22))),at.scale.setScalar(n.scale),at.updateMatrix(),j.setMatrixAt(t,at.matrix)}j.instanceMatrix.needsUpdate=!0}else{E.visible=!1,y.visible=!1,w.visible=!1,P.visible=!0,P.position.y=.42+Math.sin(B*2)*.05,ue.uniforms.uOpacity.value=.84,I.visible=!0,I.position.y=P.position.y+.06,F.opacity=.56+Math.sin(B*2.8)*.18,R.visible=!0,L.opacity=.2+Math.sin(B*1.9)*.06,j.visible=!0,O.opacity=.54;for(let e=0;e<68;e++){let t=le[e],n=Math.abs(Math.sin(B*t.speed*1.8+t.hOff))*.36;at.position.set(Math.cos(t.a+B*.06)*t.r,P.position.y+n,Math.sin(t.a+B*.06)*t.r),at.scale.setScalar(t.scale*.36),at.updateMatrix(),j.setMatrixAt(e,at.matrix)}j.instanceMatrix.needsUpdate=!0,a.targetDummy&&(a.targetDummy.root.position.y=.34+Math.sin(B*2.3)*.12,a.targetDummy.root.rotation.z=Math.sin(B*1.6)*.14)}},W=()=>{B=0,V=`carica`,H=0,et=!1,z=!1,h.visible=!1,v.visible=!1,y.visible=!1,w.visible=!1,E.visible=!1,j.visible=!1,P.visible=!1,I.visible=!1,R.visible=!1};return{id:`mare-celeste`,label:`Mare Celeste`,shortLabel:`Mare`,accent:`#4ad4ff`,drawCallBudget:st,get phase(){return V},get phaseProgress(){return H},get active(){return z},get elapsed(){return B},update:U,reset:W,dispose:()=>{W(),e.remove(c),l.forEach(e=>e.dispose()),d.forEach(e=>e.dispose())}}}},{id:`foresta-primordiale`,index:4,label:`Foresta Primordiale`,shortLabel:`Foresta`,summary:`Radici e alberi spaccano l’arena e imprigionano il bersaglio`,accent:`#6ee062`,createEffect:function(t,a){let{targetPos:o,arenaState:s}=a,c=s.sharedTextures,f=oe(4004),g=new ee;g.name=`Magic_ForestaPrimordiale`,t.add(g);let _=[],te=[],y=[],b=e=>(_.push(e),e),C=e=>(te.push(e),e),w=e=>(y.push(e),e.frustumCulled=!1,e.instanceMatrix.setUsage(r),e.visible=!1,g.add(e),e),T=new E(o.x,0,o.z-2.75),ie=C(new S({map:c.ring,color:9305970,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),O=new D(b(new u(8.4,8.4)),ie);O.rotation.x=-Math.PI/2,O.position.set(o.x,.05,o.z),O.visible=!1,g.add(O);let ce=C(new S({map:c.crack,color:7667550,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),j=new D(b(new u(13.2,13.2)),ce);j.rotation.x=-Math.PI/2,j.position.set(o.x,.04,o.z-.7),j.visible=!1,g.add(j);let ue=C(new h({vertexColors:!0,roughness:.94,metalness:0,flatShading:!0})),M=[],de=[],N=[];M.push(W([new E(0,-.9,0),new E(.2,2.1,.18),new E(-.14,4.6,.62),new E(.24,7,1.18),new E(.04,8.9,1.78),new E(-.12,10.3,2.25)],1.72,.42,9,12,q,tt,1.3));for(let[e,t,n,r]of[[.95,2.6,.55,.62],[-.85,4.4,.75,.5],[.7,6.3,1.15,.42],[-.55,1.2,-.7,.72]]){let i=new x(r,0);i.scale(1,1.35,1),i.translate(e,t,n),M.push(K(i,4993048))}[[-.36,1,5.4],[.38,1,5.2],[-1,.42,4.3],[1,.38,4.5],[-.92,-.55,3.9],[.95,-.5,4.1],[-.25,-1,3.6],[.3,-1,3.8]].forEach(([e,t,n],r)=>{let i=1/Math.hypot(e,t),a=e*i,o=t*i,s=(f()-.5)*.7;M.push(W([new E(a*.55,1.75,o*.55),new E(a*n*.34-o*s*.4,.62,o*n*.34+a*s*.4),new E(a*n*.68-o*s,.16,o*n*.68+a*s),new E(a*n,.52,o*n)],.62,.09,7,9,J,nt,2.1+r))}),[[6,-1,.55,5.2,2],[6.5,1,.5,5.4,2.2],[7.1,-.85,-.35,4.6,2.4],[7.6,.9,-.3,4.8,2.5],[8.2,-.45,.95,4.4,2.3],[8.6,.5,.9,4.2,2.4],[9.2,-.15,-.7,3.6,2.1],[9.6,.2,.45,3.2,1.9]].forEach(([e,t,n,r,i],a)=>{let o=1/Math.hypot(t,n),s=t*o,c=n*o,l=.1*Math.sin(e),u=.35+e*.16,d=new E(l+s*r*.52,e+i*.42,u+c*r*.52),p=new E(l+s*r,e+i,u+c*r);de.push(p),M.push(W([new E(l,e,u),d,p],.44-a*.02,.07,7,8,J,tt,4.2+a));let m=new E(d.x+s*1.5+(f()-.5),d.y+1.7,d.z+c*1.5);if(de.push(m),M.push(W([d.clone(),m],.16,.04,5,5,tt,nt,7.7+a)),n>.4){let e=2.2+f()*1.4,t=new E(d.x+(f()-.5)*.5,d.y-e,d.z+.3);N.push(t),M.push(W([d.clone(),new E(d.x+.18,d.y-e*.55,d.z+.12),t],.055,.025,5,6,nt,nt,9.1+a))}});let P=new D(b(G(M)),ue);P.position.copy(T),P.visible=!1,g.add(P);let F=C(new h({vertexColors:!0,emissive:3124794,emissiveIntensity:.55,roughness:.85,metalness:.04,flatShading:!0})),I=[];for(let e=0;e<4;e++){let t=e/4*Math.PI*2,n=[];for(let e=0;e<=14;e++){let r=e/14,i=t+r*Math.PI*4.3,a=ne.lerp(1.02,.7,r);n.push(new E(Math.cos(i)*a,-.15+r*3,Math.sin(i)*a))}I.push(W(n,.2,.075,6,28,q,nt,12+e))}for(let[t,n,r,i]of[[.78,.92,.125,.1],[1.82,.82,.11,-.08]]){let a=new e(n,r,6,22);a.rotateX(Math.PI/2+i),a.translate(0,t,0),I.push(K(a,4993048))}for(let e=0;e<5;e++){let t=e/5*Math.PI*2+.35,n=Math.cos(t),r=Math.sin(t);I.push(W([new E(n*1.3,-.2,r*1.3),new E(n*1.02,1.5,r*1.02),new E(n*.55,2.75,r*.55),new E(n*.12,3.3,r*.12)],.17,.045,6,10,J,nt,17+e))}let L=new D(b(G(I)),F);L.position.set(o.x,0,o.z),L.visible=!1,g.add(L);let R=b(G([W([new E(0,-.4,0),new E(.12,1.7,.05),new E(-.06,3.3,.12)],.34,.13,7,7,q,tt,21),W([new E(0,2.3,.08),new E(-.95,3.35,.3)],.13,.04,5,4,J,nt,22),W([new E(0,2.7,.1),new E(.9,3.8,-.15)],.12,.04,5,4,J,nt,23)])),z=[2.75,2.25,1.72,1.25,.78,.3,-.25,-.85,-1.45,-2.05,-2.6,3.1].map((e,t)=>{let n=4.3+f()*2.9,r=Math.sin(e)*n,i=-Math.cos(e)*n*.82-.6;i>2.6&&Math.abs(r)<3.4&&(r=Math.sign(r||1)*(3.4+f())),i=Math.max(i,-6.4);let a=r<-3.2;return{x:r,z:i,scale:(.92+f()*.5)*(a?.78:1),rot:f()*Math.PI*2,delay:.12+t%6*.09+f()*.05}}),B=w(new re(R,ue,z.length)),Y=b(new x(1,1));{let e=Y.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getX(t),r=e.getY(t),i=e.getZ(t),a=Math.sin(n*12.9898+r*78.233+i*37.719)*43758.5453,o=.88+(a-Math.floor(a))*.3;e.setXYZ(t,n*o,r*o*.72,i*o)}Y.computeVertexNormals()}let rt=C(new h({color:0xffffff,roughness:.92,metalness:0,flatShading:!0,emissive:864016,emissiveIntensity:.5})),it=[],at=[1989670,2783792,1526304,3507514,2190138,4889662];de.forEach((e,t)=>{it.push({pos:e.clone().add(T).add(new E(0,.55,0)),scale:1.55+f()*.95,rot:f()*Math.PI*2,delay:.25+t%5*.07,sway:1})});for(let e=0;e<20;e++){let e=f()*Math.PI*2,t=Math.sqrt(f());it.push({pos:new E(o.x+Math.cos(e)*t*5.9,9.3+(f()-.35)*1.8-t*1.15,o.z-.7+Math.sin(e)*t*3.4),scale:1.6+f()*1.05,rot:f()*Math.PI*2,delay:.3+t*.35,sway:1})}for(let e=0;e<7;e++)it.push({pos:new E(o.x+(f()-.5)*7.6,7.6+f()*1,o.z+.6+f()*2.2),scale:1.15+f()*.8,rot:f()*Math.PI*2,delay:.45+e*.05,sway:1});N.forEach((e,t)=>{it.push({pos:e.clone().add(T),scale:.42+f()*.22,rot:f()*Math.PI*2,delay:.55+t*.04,sway:1.6})}),z.forEach(e=>{for(let t=0;t<2;t++)it.push({pos:new E(o.x+e.x+(t===0?0:(f()-.5)*1.5),(t===0?3.85:3.25)*e.scale,o.z+e.z+(t===0?.1:(f()-.5)*1.2)),scale:(t===0?1.35:.95)*e.scale,rot:f()*Math.PI*2,delay:e.delay+.18+t*.08,sway:0})});let ot=w(new re(Y,rt,it.length));it.forEach((e,t)=>{H.setHex(at[t%at.length]),H.offsetHSL((f()-.5)*.03,0,(f()-.5)*.05),ot.setColorAt(t,H)}),ot.instanceColor&&(ot.instanceColor.needsUpdate=!0);let st=b(new l(1.15,.24,.92)),X=C(new h({color:0xffffff,roughness:.95,flatShading:!0})),ct=[],lt=(e,t,n,r,i)=>{for(let a=0;a<n;a++){let o=a/n*Math.PI*2+f()*.4,s=r+f()*(i-r);ct.push({x:e+Math.cos(o)*s,z:t+Math.sin(o)*s,angle:o,tilt:.45+f()*.65,scale:.8+f()*1.15,delay:f()*.25})}};lt(T.x,T.z,13,1.7,3.1),lt(o.x,o.z,9,1.25,2.15),lt(o.x,o.z+1.4,6,2.6,4.2);let Z=w(new re(st,X,ct.length));ct.forEach((e,t)=>{H.setHex([0x9a8d76,8747622,0xb0a189,7825743][t%4]),Z.setColorAt(t,H)}),Z.instanceColor&&(Z.instanceColor.needsUpdate=!0);let ut=b(new v(.21,0)),dt=C(new h({color:0xffffff,roughness:.96,flatShading:!0})),Q=w(new re(ut,dt,44)),en=Array.from({length:44},(e,t)=>{let n=t<44*.55,r=f()*Math.PI*2,i=n?1.2+f()*1.6:.7+f()*.9,a=1+f()*1.9;return H.setHex([7031850,9075294,5521439,0x9c8b6d][t%4]),Q.setColorAt(t,H),{ox:(n?T.x:o.x)+Math.cos(r)*i,oz:(n?T.z:o.z)+Math.sin(r)*i,vx:Math.cos(r)*a,vz:Math.sin(r)*a,vy:2.6+f()*2.8,scale:.55+f()*1.25,spin:3+f()*6,delay:f()*.16}});Q.instanceColor&&(Q.instanceColor.needsUpdate=!0);let tn=C(le(0xeaffc4,5234780,{speed:1.15,stretch:1.2,softness:1.25,opacityScale:.42})),nn=[];for(let[e,t,n,r,a,s]of[[o.x-.6,o.z+.4,-.16,.05,.85,2.5],[o.x+2.9,o.z+1.8,-.24,-.08,.55,1.7],[o.x-3.4,o.z+2.4,-.12,.14,.5,1.55],[o.x+.9,o.z-2.2,-.2,-.16,.65,1.9]]){let o=new i(a,s,12.5,12,1,!0);o.rotateZ(n),o.rotateX(r),o.translate(e,5.6,t),nn.push(K(o,0xffffff))}let rn=new D(b(G(nn)),tn);rn.visible=!1,g.add(rn);let an=b(new u(.34,.34)),on=C(new S({map:c.leaf,transparent:!0,opacity:0,side:2,depthWrite:!1})),sn=w(new re(an,on,66)),cn=Array.from({length:66},()=>({x:(f()-.5)*11,z:(f()-.5)*7.5,phase:f(),speed:.1+f()*.09,scale:.75+f()*.7})),ln=new Float32Array(252),un=b(new p),dn=new d(ln,3);dn.setUsage(r),un.setAttribute(`position`,dn);let er=C(new n({map:c.glow,color:0xb6ff8f,size:.34,transparent:!0,opacity:0,depthWrite:!1,blending:2,sizeAttenuation:!0,toneMapped:!1})),tr=new m(un,er);tr.frustumCulled=!1,tr.visible=!1,g.add(tr);let nr=Array.from({length:84},()=>({angle:f()*Math.PI*2,radius:.6+f()*5.6,phase:f(),speed:.07+f()*.1,drift:.25+f()*.6})),rr=C(new S({map:c.ring,color:0xc9ffa8,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2,toneMapped:!1})),ir=new D(b(new u(3.2,3.2)),rr);ir.rotation.x=-Math.PI/2,ir.position.set(o.x,.16,o.z-.8),ir.visible=!1,g.add(ir);let ar=!0,$=0,or=`carica`,sr=0,cr=!1,lr=!1,ur=e=>{if(!ar)return;$+=e;let t=se($,et);or=t.phase,sr=t.progress,tn.uniforms.uTime.value=$;let n=A(($-et.chargeEnd)/.62),r=k(n),i=A(($-.98)/.55),a=n>=1?Math.sin(($-1.44)*5.2)*Math.exp(-($-1.44)*2.6):0;if(or===`carica`){let e=sr;O.visible=!0,O.rotation.z=$*1.5,O.scale.setScalar(.25+ae(e)*1),ie.opacity=A(e*1.5)*.95,j.visible=!0,j.scale.setScalar(.3+k(e)*.48),ce.opacity=.25+e*.65,s.onShake(.05+e*.1,.2)}else j.visible=!0,j.scale.setScalar(.78+r*.3),ce.opacity=or===`conseguenze`?.55+Math.sin($*2.1)*.13:.92,O.visible=or!==`conseguenze`,O.visible&&(O.rotation.z=$*1.5,O.scale.setScalar(1.25+r*.55),ie.opacity=or===`viaggio`?.75:(1-sr)*.7);if(n>0){cr||(cr=!0,s.onShake(.55,.5)),P.visible=!0;let e=ae(n);P.scale.set(.62+r*.38,Math.max(.02,e),.62+r*.38),P.position.y=-1.5*(1-r),P.rotation.z=a*.035+Math.sin($*.7)*.006*r,P.rotation.x=a*.02}if(i>0){L.visible=!0;let e=ne.lerp(1.3,1,k(i)),t=or===`conseguenze`?1+Math.sin($*2.6)*.022:1;L.scale.set(e*t,Math.max(.03,ae(i)),e*t),L.rotation.y=(1-k(i))*1.15+$*.045*i,F.emissiveIntensity=.5+i*.35+Math.sin($*3.4)*.16}if($>.95){B.visible=!0;for(let e=0;e<z.length;e++){let t=z[e],n=ae(A(($-.95-t.delay)/.55));V.position.set(o.x+t.x,0,o.z+t.z),V.rotation.set(0,t.rot,0),V.scale.set(t.scale,Math.max(.01,n*t.scale),t.scale),V.updateMatrix(),B.setMatrixAt(e,V.matrix)}B.instanceMatrix.needsUpdate=!0}if(n>.08){ot.visible=!0;let e=1+Math.sin($*1.15)*.018;for(let t=0;t<it.length;t++){let n=it[t],i=ae(A(($-et.chargeEnd-n.delay)/.5)),a=Math.max(.001,i*n.scale*(n.sway>0?e:1));V.position.copy(n.pos),n.sway>0&&(V.position.x+=Math.sin($*.7+n.rot)*.09*n.sway*r,V.position.y+=Math.sin($*.9+n.rot*2)*.05*n.sway),V.rotation.set(0,n.rot+$*.02*n.sway,0),V.scale.set(a,a*.82,a),V.updateMatrix(),ot.setMatrixAt(t,V.matrix)}ot.instanceMatrix.needsUpdate=!0}if(n>0){Z.visible=!0;for(let e=0;e<ct.length;e++){let t=ct[e],r=ae(A((n-t.delay)/Math.max(.2,1-t.delay)));V.position.set(t.x+Math.cos(t.angle)*r*.22,.05+Math.sin(t.tilt*r)*.42*t.scale,t.z+Math.sin(t.angle)*r*.22),V.rotation.set(Math.sin(t.angle)*t.tilt*r,-t.angle,-Math.cos(t.angle)*t.tilt*r),V.scale.setScalar(t.scale),V.updateMatrix(),Z.setMatrixAt(e,V.matrix)}Z.instanceMatrix.needsUpdate=!0}if($>.9){Q.visible=!0;for(let e=0;e<44;e++){let t=en[e],n=Math.max(0,$-.9-t.delay),r=2*t.vy/9.8,i=Math.min(n,r);V.position.set(t.ox+t.vx*i,Math.max(.1*t.scale,t.vy*n-4.9*n*n),t.oz+t.vz*i),V.rotation.set(i*t.spin+e,i*t.spin*.7,e*1.3),V.scale.setScalar(t.scale),V.updateMatrix(),Q.setMatrixAt(e,V.matrix)}Q.instanceMatrix.needsUpdate=!0}if($>1.25){rn.visible=!0;let e=A(($-1.25)/.5);tn.uniforms.uOpacity.value=e*(or===`conseguenze`?.72+Math.sin($*1.3)*.13:.9),s.skyTint.setHex(1919526),s.skyTintMix=Math.max(s.skyTintMix,e*.42)}if($>1.3){sn.visible=!0,on.opacity=A(($-1.3)/.6)*.94;for(let e=0;e<66;e++){let t=cn[e],n=(t.phase+$*t.speed)%1;V.position.set(o.x+t.x+Math.sin($*1.4+e*2.1)*.55,8.8*(1-n)+.3,o.z+t.z+Math.cos($*1.1+e*1.7)*.4),V.rotation.set($*2.1+e,$*1.5+e*.6,$*1.2),V.scale.setScalar(t.scale),V.updateMatrix(),sn.setMatrixAt(e,V.matrix)}sn.instanceMatrix.needsUpdate=!0}tr.visible=!0,er.opacity=A($/.9)*.85;for(let e=0;e<84;e++){let t=nr[e],n=(t.phase+$*t.speed)%1,i=t.angle+$*t.drift*.35;ln[e*3]=o.x+Math.cos(i)*t.radius,ln[e*3+1]=.25+n*(2.2+r*4.6),ln[e*3+2]=o.z-.6+Math.sin(i)*t.radius*.82}if(un.getAttribute(`position`).needsUpdate=!0,or===`impatto`){lr||(lr=!0,s.onShake(.88,.6),s.onFlash(`#b4ff9c`,.5)),ir.visible=!0;let e=sr;ir.scale.setScalar(.6+k(e)*3.4),rr.opacity=(1-e)*.85}else ir.visible=!1;if(s.targetDummy){let e=k(i);s.targetDummy.root.position.y=e*.26+(or===`conseguenze`?Math.sin($*1.7)*.03:0),s.targetDummy.root.rotation.z=or===`impatto`?Math.sin(sr*Math.PI*3)*.13*e:Math.sin($*2.3)*.045*e,s.targetDummy.root.rotation.x=Math.sin($*1.9+1)*.035*e}},dr=()=>{$=0,or=`carica`,sr=0,cr=!1,lr=!1,ar=!1,O.visible=!1,j.visible=!1,P.visible=!1,L.visible=!1,B.visible=!1,ot.visible=!1,Z.visible=!1,Q.visible=!1,rn.visible=!1,sn.visible=!1,tr.visible=!1,ir.visible=!1,s.targetDummy&&(s.targetDummy.root.position.y=0,s.targetDummy.root.rotation.set(0,0,0))};return{id:`foresta-primordiale`,label:`Foresta Primordiale`,shortLabel:`Foresta`,accent:`#6ee062`,drawCallBudget:U,get phase(){return or},get phaseProgress(){return sr},get active(){return ar},get elapsed(){return $},update:ur,reset:dr,dispose:()=>{dr(),t.remove(g),y.forEach(e=>e.dispose()),_.forEach(e=>e.dispose()),te.forEach(e=>e.dispose())}}}},{id:`sole-nero`,index:5,label:`Sole Nero`,shortLabel:`Sole Nero`,summary:`Eclissi totale, lance d’ombra e fuoco potenziato`,accent:`#ff702e`,createEffect:function(e,t){let{targetPos:n,arenaRadius:r,arenaState:o}=t,s=o.sharedTextures,c=oe(5005),l=new ee;l.name=`Magic_SoleNero`,e.add(l);let d=[],f=[],p=e=>(d.push(e),e),m=e=>(f.push(e),e),g=m(new S({color:196870})),v=new D(p(new T(2.05,24,18)),g);v.position.set(n.x,7.6,n.z+2.6),v.visible=!1,l.add(v);let te=m(new a({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),y=new D(p(new u(11.6,11.6)),te);y.position.set(n.x,7.6,n.z+2.5),y.rotation.y=Math.PI/2,y.visible=!1,l.add(y);let b=m(new S({map:s.ring,color:0xffc066,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),x=new D(p(new u(5.6,5.6)),b);x.position.set(n.x,7.6,n.z+2.7),x.rotation.order=`YZX`,x.rotation.y=Math.PI/2,x.visible=!1,l.add(x);let ne=p(new _(.28,4.8,5));ne.translate(0,2.4,0);let w=m(new h({color:1706018,emissive:8524854,emissiveIntensity:.68,roughness:.24,metalness:.72})),E=new re(ne,w,26);E.frustumCulled=!1,E.visible=!1,l.add(E);let ie=Array.from({length:26},(e,t)=>({a:t/26*Math.PI*2+(c()-.5)*.16,rad:t<10?.95+c()*.65:2.15+c()*2.25,inwardTilt:.2+c()*.3,scale:.68+c()*.72})),O=p(new _(.95,7,12,5,!0));O.translate(0,3.5,0);let ce=m(ue(0xffe08a,0xff4c12,8128544,4.6)),M=new re(O,ce,8);M.frustumCulled=!1,M.visible=!1,l.add(M);let de=m(new S({map:s.glow,color:5113370,transparent:!0,opacity:0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-1})),N=new D(p(new u(11.4,11.4)),de);N.rotation.x=-Math.PI/2,N.position.set(n.x,.04,n.z),N.visible=!1,l.add(N);let P=m(new S({map:s.crack,color:0xff561c,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),F=new D(p(new u(10.6,10.6)),P);F.rotation.x=-Math.PI/2,F.position.set(n.x,.045,n.z),F.visible=!1,l.add(F);let I=m(new S({map:s.ring,color:0xff8028,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),L=new D(p(new u(3.2,3.2)),I);L.rotation.x=-Math.PI/2,L.position.set(n.x,.25,n.z),L.visible=!1,l.add(L);let R=p(new C(.075,0)),z=m(new S({color:0xff9a36,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),B=new re(R,z,56);B.frustumCulled=!1,B.visible=!1,l.add(B);let V=m(le(0xffb454,0xd8182a,{speed:6,stretch:2.6,softness:1.4,opacityScale:.95})),H=new D(p(new i(.75,2.35,10.8,16,1,!0)),V);H.position.set(n.x,4.8,n.z),H.visible=!1,l.add(H);let et=!0,U=0,W=`carica`,G=0,K=!1,q=e=>{if(!et)return;U+=e;let t=se(U,ut);if(W=t.phase,G=t.progress,te.uniforms.uTime.value=U,ce.uniforms.uTime.value=U,V.uniforms.uTime.value=U,W===`carica`){let e=G;v.visible=!0,v.scale.setScalar(.2+ae(e)*.85),y.visible=!0,y.scale.setScalar(.35+k(e)*.72),te.uniforms.uOpacity.value=A(e*1.5),x.visible=!0,x.rotation.z=U*1.8,x.scale.setScalar(.25+ae(e)*.85),b.opacity=e*.92,o.skyTint.setHex(1443090),o.skyTintMix=Math.max(o.skyTintMix,e*.78),N.visible=!0,de.opacity=e*.65,N.scale.setScalar(.35+e*.68)}else if(W===`viaggio`){let e=G;v.visible=!0,v.scale.setScalar(1),y.visible=!0,y.scale.setScalar(1.06+Math.sin(U*8)*.04),te.uniforms.uOpacity.value=1,x.rotation.z=U*2.4,E.visible=!0;let t=k(e);for(let e=0;e<26;e++){let r=ie[e],i=n.x+Math.cos(r.a)*r.rad,a=n.z+Math.sin(r.a)*r.rad;Z.position.set(i,-.4+t*.35,a),Z.rotation.set(-Math.sin(r.a)*r.inwardTilt,0,Math.cos(r.a)*r.inwardTilt),Z.scale.set(r.scale*.92,Math.max(.05,t*r.scale),r.scale*.92),Z.updateMatrix(),E.setMatrixAt(e,Z.matrix)}E.instanceMatrix.needsUpdate=!0,F.visible=!0,P.opacity=e*.85}else if(W===`impatto`){let e=G;K||(K=!0,o.fireBoost=2.65,o.onShake(.92,.72),o.onFlash(`#ff6622`,.62)),H.visible=!0,H.scale.set(1.25-e*.72,1,1.25-e*.72),V.uniforms.uOpacity.value=(1-e)*.96,L.visible=!0,L.scale.setScalar(1+k(e)*5.6),I.opacity=(1-e)*.98,F.visible=!0,P.opacity=.95,de.opacity=.84,o.skyTint.setHex(1180687),o.skyTintMix=.84,M.visible=!0,ce.uniforms.uOpacity.value=A(e*1.6)*.98;for(let t=0;t<8;t++){let n=t/8*Math.PI*2+.35,i=r-1.15,a=.88+Math.sin(U*9+t*1.7)*.22;Z.position.set(Math.cos(n)*i,0,Math.sin(n)*i),Z.rotation.set(0,n,0),Z.scale.set(1,ae(e)*a,1),Z.updateMatrix(),M.setMatrixAt(t,Z.matrix)}M.instanceMatrix.needsUpdate=!0,o.targetDummy&&(o.targetDummy.root.rotation.x=-k(e)*.42,o.targetDummy.root.position.y=Math.sin(e*Math.PI)*.78),B.visible=!0,z.opacity=.95;for(let e=0;e<56;e++){let t=(U*.65+e*.13)%1,r=e*2.39996,i=.9+e%7*.85;Z.position.set(n.x+Math.cos(r)*i,t*7.8,n.z+Math.sin(r)*i),Z.scale.setScalar(Math.sin(t*Math.PI)*1.55),Z.rotation.set(U*3,U*2,0),Z.updateMatrix(),B.setMatrixAt(e,Z.matrix)}B.instanceMatrix.needsUpdate=!0}else{H.visible=!1,L.visible=!1,v.visible=!0,y.visible=!0,y.scale.setScalar(1.04+Math.sin(U*2.2)*.04),te.uniforms.uOpacity.value=1,x.visible=!0,x.rotation.z=U*.55,b.opacity=.75,F.visible=!0,P.opacity=.7+Math.sin(U*3)*.16,E.visible=!0;for(let e=0;e<26;e++){let t=ie[e],r=n.x+Math.cos(t.a)*t.rad,i=n.z+Math.sin(t.a)*t.rad;Z.position.set(r,-.08,i),Z.rotation.set(-Math.sin(t.a)*t.inwardTilt,0,Math.cos(t.a)*t.inwardTilt),Z.scale.set(t.scale*.94,t.scale,t.scale*.94),Z.updateMatrix(),E.setMatrixAt(e,Z.matrix)}E.instanceMatrix.needsUpdate=!0,M.visible=!0,ce.uniforms.uOpacity.value=.82;for(let e=0;e<8;e++){let t=e/8*Math.PI*2+.35,n=r-1.15,i=.72+Math.sin(U*8+e*1.9)*.22;Z.position.set(Math.cos(t)*n,0,Math.sin(t)*n),Z.rotation.set(0,t,0),Z.scale.set(.9,i,.9),Z.updateMatrix(),M.setMatrixAt(e,Z.matrix)}M.instanceMatrix.needsUpdate=!0,B.visible=!0,z.opacity=.9;for(let e=0;e<56;e++){let t=(U*.48+e*.13)%1,r=e*2.39996+U*.18,i=1+e%7*.85;Z.position.set(n.x+Math.cos(r)*i,t*8.4,n.z+Math.sin(r)*i),Z.scale.setScalar(Math.sin(t*Math.PI)*1.4),Z.rotation.set(U*2,U,0),Z.updateMatrix(),B.setMatrixAt(e,Z.matrix)}B.instanceMatrix.needsUpdate=!0}},J=()=>{U=0,W=`carica`,G=0,K=!1,et=!1,v.visible=!1,y.visible=!1,x.visible=!1,E.visible=!1,M.visible=!1,N.visible=!1,F.visible=!1,L.visible=!1,B.visible=!1,H.visible=!1};return{id:`sole-nero`,label:`Sole Nero`,shortLabel:`Sole Nero`,accent:`#ff702e`,drawCallBudget:dt,get phase(){return W},get phaseProgress(){return G},get active(){return et},get elapsed(){return U},update:q,reset:J,dispose:()=>{J(),e.remove(l),d.forEach(e=>e.dispose()),f.forEach(e=>e.dispose())}}}},{id:`gravita-rovesciata`,index:6,label:`Gravità Rovesciata`,shortLabel:`Gravità`,summary:`Detriti e bersaglio sollevati, poi schianto devastante`,accent:`#c27bff`,createEffect:function(e,t){let{targetPos:n,arenaState:r}=t,o=r.sharedTextures,s=oe(6006),c=new ee;c.name=`Magic_GravitaRovesciata`,e.add(c);let d=[],f=[],p=e=>(d.push(e),e),m=e=>(f.push(e),e),g=m(new a({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),_=new D(p(new u(13.6,13.6)),g);_.rotation.x=-Math.PI/2,_.position.set(n.x,.055,n.z),_.visible=!1,c.add(_);let v=m(new S({map:o.ring,color:0xd08eff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),te=new D(p(new u(6.8,6.8)),v);te.rotation.x=-Math.PI/2,te.position.set(n.x,.1,n.z),te.visible=!1,c.add(te);let y=m(le(0xf2d8ff,9320703,{speed:-5.5,stretch:2.8,softness:1.5,opacityScale:.34})),b=new D(p(new i(4.6,3.2,12.8,20,1,!0)),y);b.position.set(n.x,6,n.z),b.visible=!1,c.add(b);let x=m(new S({map:o.ring,color:0xe6c8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),C=new D(p(new u(5.6,5.6)),x);C.rotation.x=-Math.PI/2,C.position.set(n.x,.5,n.z),C.visible=!1,c.add(C);let w=new D(p(new u(7.2,7.2)),x);w.rotation.x=-Math.PI/2,w.position.set(n.x,7.4,n.z),w.visible=!1,c.add(w);let E=p(new l(.5,.38,.44)),ie=m(new h({color:0xbba88c,emissive:4988282,emissiveIntensity:.38,roughness:.85,metalness:.08})),ue=new re(E,ie,64);ue.frustumCulled=!1,ue.visible=!1,c.add(ue);let M=Array.from({length:64},(e,t)=>({a:t/64*Math.PI*2+s()*.4,r:.8+s()*4.8,maxH:3.6+s()*4.4,scale:.52+s()*1.05,rotSpeed:(s()-.5)*5,phase:s()*Math.PI*2})),de=m(new S({map:o.crack,color:0xc27bff,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),N=new D(p(new u(11.4,11.4)),de);N.rotation.x=-Math.PI/2,N.position.set(n.x,.04,n.z),N.visible=!1,c.add(N);let P=p(new l(.07,1.85,.07)),F=m(new S({color:0xe8c8ff,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),I=new re(P,F,38);I.frustumCulled=!1,I.visible=!1,c.add(I);let L=m(new a({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uColor:{value:new O(0xc878ff)}},vertexShader:`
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
    `})),R=new D(p(new T(1.85,24,16,0,Math.PI*2,0,Math.PI/2)),L);R.position.set(n.x,0,n.z),R.visible=!1,c.add(R);let z=!0,B=0,V=`carica`,H=0,et=!1,U=e=>{if(!z)return;B+=e;let t=se(B,rt);if(V=t.phase,H=t.progress,g.uniforms.uTime.value=B,y.uniforms.uTime.value=B,L.uniforms.uTime.value=B,V===`carica`){let e=H;_.visible=!0,g.uniforms.uOpacity.value=A(e*1.45),te.visible=!0,te.rotation.z=B*2.4,te.scale.setScalar(.3+ae(e)*1.45),v.opacity=A(e*1.5)*.92,I.visible=!0,F.opacity=e*.78;for(let e=0;e<38;e++){let t=(B*1.6+e*.23)%1,r=e*2.39996,i=1+e%6*.85;Y.position.set(n.x+Math.cos(r)*i,t*7.2,n.z+Math.sin(r)*i),Y.rotation.set(0,0,0),Y.scale.setScalar(1),Y.updateMatrix(),I.setMatrixAt(e,Y.matrix)}I.instanceMatrix.needsUpdate=!0,r.skyTint.setHex(2625602),r.skyTintMix=Math.max(r.skyTintMix,e*.56)}else if(V===`viaggio`){let e=H;r.gravityScale=-1;let t=k(e);_.visible=!0,g.uniforms.uOpacity.value=.72,b.visible=!0,y.uniforms.uOpacity.value=.65+Math.sin(B*8)*.14,C.visible=!0,C.position.y=.5+t*6,C.rotation.z=-B*3.4,x.opacity=.95,w.visible=!0,w.rotation.z=B*2.8,ue.visible=!1;for(let e=0;e<64;e++){let n=M[e];Y.position.set(Math.cos(n.a+B*.2)*n.r,.22+t*n.maxH,Math.sin(n.a+B*.2)*n.r),Y.rotation.set(B*n.rotSpeed,B*n.rotSpeed*.6,e),Y.scale.setScalar(n.scale),Y.updateMatrix(),ue.setMatrixAt(e,Y.matrix)}ue.instanceMatrix.needsUpdate=!0,r.targetDummy&&(r.targetDummy.root.position.y=t*5.6,r.targetDummy.root.rotation.x=t*Math.PI*1.15,r.targetDummy.root.rotation.z=Math.sin(B*4.5)*.28),I.visible=!0,F.opacity=.92;for(let e=0;e<38;e++){let t=(B*2.4+e*.23)%1,r=e*2.39996,i=1+e%6*.85;Y.position.set(n.x+Math.cos(r)*i,t*8.6,n.z+Math.sin(r)*i),Y.scale.set(1.05,1.85,1.05),Y.updateMatrix(),I.setMatrixAt(e,Y.matrix)}I.instanceMatrix.needsUpdate=!0}else if(V===`impatto`){let e=H,t=ce(Math.min(1,e*2.1)),n=A((e-.45)/.55);e>.42&&!et&&(et=!0,r.gravityScale=1,r.onShake(1.08,.78),r.onFlash(`#e4c0ff`,.68)),b.visible=e<.45,y.uniforms.uOpacity.value=(1-e*2.2)*.68,w.visible=!1,x.opacity=(1-e)*.75,v.opacity=(1-e)*.85,g.uniforms.uOpacity.value=(1-e*.55)*.9,ue.visible=!1;for(let e=0;e<64;e++){let r=M[e],i=ne.lerp(.22+r.maxH,.18,t),a=n>0?Math.sin(n*Math.PI)*.78:0;Y.position.set(Math.cos(r.a)*(r.r+n*.55),i+a,Math.sin(r.a)*(r.r+n*.55)),Y.rotation.set(B*r.rotSpeed*(1-n*.8),B*.8,e),Y.scale.setScalar(r.scale),Y.updateMatrix(),ue.setMatrixAt(e,Y.matrix)}ue.instanceMatrix.needsUpdate=!0,r.targetDummy&&(r.targetDummy.root.position.y=ne.lerp(5.6,0,t),r.targetDummy.root.rotation.x=ne.lerp(Math.PI*1.15,Math.PI*.48,t)),e>.42&&(R.visible=!0,R.scale.setScalar(.85+k(n)*4.2),L.uniforms.uOpacity.value=(1-n)*.96,N.visible=!0,N.scale.setScalar(.6+k(n)*.5),de.opacity=A(n*1.45)*.94)}else{R.visible=!1,b.visible=!1,C.visible=!1,w.visible=!1,te.visible=!1,_.visible=!0,g.uniforms.uOpacity.value=.42,N.visible=!0,de.opacity=.72+Math.sin(B*2.4)*.14,I.visible=!0,F.opacity=.42;for(let e=0;e<38;e++){let t=(B*.65+e*.23)%1,r=e*2.39996,i=1.2+e%6*.85;Y.position.set(n.x+Math.cos(r)*i,t*5.8,n.z+Math.sin(r)*i),Y.scale.set(.75,.75,.75),Y.updateMatrix(),I.setMatrixAt(e,Y.matrix)}I.instanceMatrix.needsUpdate=!0,ue.visible=!1;for(let e=0;e<64;e++){let t=M[e],n=e%4==0?.68+Math.sin(B*1.6+t.phase)*.28:0;Y.position.set(Math.cos(t.a)*(t.r+.55),.18+n,Math.sin(t.a)*(t.r+.55)),Y.rotation.set(.3+e*.4,t.a,.2),Y.scale.setScalar(t.scale),Y.updateMatrix(),ue.setMatrixAt(e,Y.matrix)}ue.instanceMatrix.needsUpdate=!0}},W=()=>{B=0,V=`carica`,H=0,et=!1,z=!1,_.visible=!1,te.visible=!1,b.visible=!1,C.visible=!1,w.visible=!1,ue.visible=!1,N.visible=!1,I.visible=!1,R.visible=!1};return{id:`gravita-rovesciata`,label:`Gravità Rovesciata`,shortLabel:`Gravità`,accent:`#c27bff`,drawCallBudget:it,get phase(){return V},get phaseProgress(){return H},get active(){return z},get elapsed(){return B},update:U,reset:W,dispose:()=>{W(),e.remove(c),d.forEach(e=>e.dispose()),f.forEach(e=>e.dispose())}}}},{id:`drago-tempesta`,index:7,label:`Drago Tempesta`,shortLabel:`Drago`,summary:`Drago di fulmini attraversa l’arena con scarica finale`,accent:`#4cd8ff`,createEffect:function(e,t){let{casterPos:n,targetPos:r,arenaState:o}=t,c=(n.x+r.x)/2,l=(n.z+r.z)/2,d=o.sharedTextures,f=oe(7007),m=new ee;m.name=`Magic_DragoTempesta`,e.add(m);let g=[],v=[],x=e=>(g.push(e),e),C=e=>(v.push(e),e),w=C(new S({map:d.ring,color:6479103,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),T=new D(x(new u(20.5,20.5)),w);T.rotation.x=-Math.PI/2,T.position.set(c,10.9,l),T.visible=!1,m.add(T);let E=new D(x(new u(13,13)),w);E.rotation.x=-Math.PI/2,E.position.set(c,9.7,l),E.visible=!1,m.add(E);let ce={uTime:{value:0},uFlash:{value:0},uOpacity:{value:0}},ue=C(new a({transparent:!0,depthWrite:!1,side:2,uniforms:ce,vertexShader:`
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
      `})),M=e=>{let t=[],n=[],r=[],i=new ie,a=new s;e.forEach((e,o)=>{let s=new u(e.w,e.h);a.set(e.rot[0],e.rot[1],e.rot[2]),i.makeRotationFromEuler(a),i.setPosition(e.pos[0],e.pos[1],e.pos[2]),s.applyMatrix4(i);let c=s.getAttribute(`position`),l=s.getAttribute(`uv`);for(let e=0;e<c.count;e++)t.push(c.getX(e),c.getY(e),c.getZ(e)),n.push(l.getX(e),l.getY(e));let d=s.getIndex();for(let e=0;e<d.count;e++)r.push(d.getX(e)+o*4);s.dispose()});let o=new p;return o.setAttribute(`position`,new y(t,3)),o.setAttribute(`uv`,new y(n,2)),o.setIndex(r),x(o)},de=[];for(let e=0;e<6;e++)de.push({w:34-Math.abs(e-2.5)*1.8,h:34-Math.abs(e-2.5)*1.8,pos:[c-1.4+Math.cos(e*1.7)*1.3,8.35+e*.48,l+Math.sin(e*1.7)*1],rot:[-Math.PI/2+(e-2.5)*.15,0,e*1.05]});for(let e=0;e<5;e++)de.push({w:34,h:10,pos:[c-5.4+e*2.2,10.7+e%2*.55,l+(e-2)*1.5],rot:[(e-2)*.07,Math.PI/2+(e-2)*.22,0]});for(let e=0;e<3;e++)de.push({w:14.5-e*1.8,h:14.5-e*1.8,pos:[r.x+Math.cos(e*2.2)*.8,7.9+e*.58,r.z+Math.sin(e*2.2)*.7],rot:[-Math.PI/2+(e-1)*.22,0,e*1.4]});let N=new D(M(de),ue);N.frustumCulled=!1,N.visible=!1,N.renderOrder=1,m.add(N);let P=(e,t=0,n=1)=>{if(N.visible=e>.02,!N.visible)return;ce.uTime.value=nn,ce.uOpacity.value=Math.min(1,e*1.18);let r=n*(1+t*.07);N.scale.set(r,1,r),N.rotation.y=nn*.05*(1+t*1.8);let i=Math.max(0,Math.sin(nn*16.5)*Math.sin(nn*4.3+.6)),a=+(Math.sin(nn*26+1.2)>.6),o=Math.min(1,e/.85);ce.uFlash.value=Math.min(1.25,Math.max(i*1.3,a))*o*(.75+t*.45)},F=x(new i(.36,.44,.96,7));F.rotateX(Math.PI/2);let V=C(new a({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:.96}},vertexShader:`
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
    `})),H=new re(F,V,56),et=new O;for(let e=0;e<56;e++){let t=e/55;t<.22?et.setHex(0xf2feff).lerp(new O(4972799),t/.22):t<.65?et.setHex(4972799).lerp(new O(2059263),(t-.22)/.43):et.setHex(2059263).lerp(new O(7022832),(t-.65)/.35),H.setColorAt(e,et)}H.instanceColor&&(H.instanceColor.needsUpdate=!0),H.frustumCulled=!1,H.visible=!1,m.add(H);let U=x(new _(.24,.85,4));U.translate(0,.34,0);let W=C(new S({color:0xdffbff,transparent:!0,opacity:.92,blending:2,depthWrite:!1,toneMapped:!1})),G=new re(U,W,28);G.frustumCulled=!1,G.visible=!1,m.add(G);let K=x(new _(.72,2.45,4));K.rotateX(Math.PI/2);let q=C(new h({color:795736,emissive:4579583,emissiveIntensity:1.35,roughness:.22,metalness:.58,toneMapped:!1})),J=new D(K,q);J.visible=!1,m.add(J);let tt=C(new te({map:d.glow,color:4641535,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),nt=new b(tt);nt.scale.setScalar(3.4),nt.visible=!1,m.add(nt);let Y=x(new _(.14,1.8,5));Y.rotateX(-Math.PI*.62);let rt=new re(Y,W,2);rt.frustumCulled=!1,rt.visible=!1,m.add(rt);let it=C(le(0xffffff,4115199,{speed:11,stretch:4,softness:1.35,opacityScale:1.15})),at=new D(x(new i(.95,1.85,13.5,16,1,!0)),it);at.position.set(r.x,6.2,r.z),at.visible=!1,m.add(at);let ot=x(new u(1.15,4.4)),st=C(new S({map:d.bolt,color:0x9ef4ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),X=new re(ot,st,34);X.frustumCulled=!1,X.visible=!1,X.renderOrder=2,m.add(X);let ct=Array.from({length:34},(e,t)=>({a:f()*Math.PI*2,r:.9+f()*4.5,phase:f()*10,x:c-1.6+(f()*2-1)*3.4,z:l+(f()*2-1)*11.5,y:8.7+f()*2.6,s:1.35+f()*1.5,cloud:t<18})),lt=(e,t,n,i)=>{if(X.visible=e>.02||t>.02,st.opacity=.85,X.visible){for(let a=0;a<34;a++){let o=ct[a];if(o.cloud){let t=Math.sin(nn*6.3+o.phase*3.1)+Math.sin(nn*21+o.phase)>1.72-e*.85?1:.001;I.position.set(o.x,o.y,o.z),I.rotation.set(0,Math.PI/2,0),I.rotateZ(Math.sin(nn*17+o.phase)*.16),I.scale.set(t*o.s,t*o.s*1.25,1)}else{let e=(Math.sin(nn*26+o.phase)>.05?1:.01)*t*i;I.position.set(r.x+Math.cos(o.a)*o.r,n,r.z+Math.sin(o.a)*o.r),I.rotation.set(0,o.a,Math.sin(nn*20+a)*.22),I.scale.set(Math.max(.001,e),Math.max(.001,e),1)}I.updateMatrix(),X.setMatrixAt(a,I.matrix)}X.instanceMatrix.needsUpdate=!0}},Z=C(new S({map:d.crack,color:5433599,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),ut=new D(x(new u(11.2,11.2)),Z);ut.rotation.x=-Math.PI/2,ut.position.set(r.x,.04,r.z),ut.visible=!1,m.add(ut);let dt=C(new S({map:d.ring,color:0xc2f8ff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),Q=new D(x(new u(3.2,3.2)),dt);Q.rotation.x=-Math.PI/2,Q.position.set(r.x,.25,r.z),Q.visible=!1,m.add(Q);let en=(e,t)=>{let n=A(e),i=.7+e*Math.PI*3.1,a=ne.lerp(3.5,.22,n),o=ne.lerp(9.4,1.35,n*n*(3-2*n))+Math.max(0,-e)*2.4;t.set(r.x+Math.cos(i)*a,o,r.z+Math.sin(i)*a*.72)},tn=!0,nn=0,rn=`carica`,an=0,on=!1,sn=e=>{if(!tn)return;nn+=e;let t=se(nn,z);if(rn=t.phase,an=t.progress,V.uniforms.uTime.value=nn,it.uniforms.uTime.value=nn,rn===`carica`){let e=an;T.visible=!0,T.rotation.z=nn*2.6,T.scale.setScalar(.32+ae(e)*.88),E.visible=!0,E.rotation.z=-nn*3.8,E.scale.setScalar(.28+ae(e)*.85),w.opacity=A(e*1.45)*.92,P(A(e*1.25),0,1.18-k(e)*.18),lt(.3+e*.7,0,2.2,1),o.skyTint.setHex(858680),o.skyTintMix=Math.max(o.skyTintMix,e*.68)}else if(rn===`viaggio`){let e=an;H.visible=!0,G.visible=!0,J.visible=!0,rt.visible=!0,nt.visible=!0,tt.opacity=.78;let t=-.12+e*1.12;en(t,L),en(t+.03,R),J.position.copy(L),J.lookAt(R),nt.position.copy(L);for(let e=0;e<2;e++){let t=e===0?-1:1;I.position.copy(L),I.quaternion.copy(J.quaternion),I.translateX(t*.36),I.translateY(.32),I.translateZ(-.78),I.rotateZ(t*-.45),I.scale.setScalar(1),I.updateMatrix(),rt.setMatrixAt(e,I.matrix)}rt.instanceMatrix.needsUpdate=!0;for(let e=0;e<56;e++){let n=t-(e+1)*.0125;en(n,L),en(n+.02,R);let r=1-e/61*.76;if(I.position.copy(L),I.lookAt(R),I.scale.set(r*1.05,r*1.05,1.08),I.updateMatrix(),H.setMatrixAt(e,I.matrix),e%2==0){let t=e/2;I.translateY(r*.16),I.rotateX(-.78),I.scale.set(r*.88,r*.92,r*1.15),I.updateMatrix(),G.setMatrixAt(t,I.matrix)}}H.instanceMatrix.needsUpdate=!0,G.instanceMatrix.needsUpdate=!0,P(1-e*.1,e),T.rotation.z=nn*2.6,E.rotation.z=-nn*3.8,w.opacity=.78,lt(1,1,2.2,1)}else if(rn===`impatto`){let e=an;on||(on=!0,o.onShake(1.05,.72),o.onFlash(`#c2f6ff`,.74)),P(.9*(1-e*.25),1),T.rotation.z=nn*1.8,E.rotation.z=-nn*2.6,w.opacity=.62,lt(1,.75,1.8,.92),H.visible=!1,G.visible=!1,J.visible=!1,rt.visible=!1,nt.visible=!1,at.visible=!0,at.rotation.y=nn*14,at.scale.set(1.5-e*.65,1,1.5-e*.65),it.uniforms.uOpacity.value=1-e*.55,Q.visible=!0,Q.scale.setScalar(1+k(e)*6),dt.opacity=(1-e)*.98,ut.visible=!0,Z.opacity=.98,o.targetDummy&&(o.targetDummy.root.position.x=r.x+Math.sin(nn*45)*.16,o.targetDummy.root.rotation.z=Math.sin(nn*38)*.18)}else at.visible=!1,Q.visible=!1,ut.visible=!0,Z.opacity=.66+Math.sin(nn*8)*.2,T.visible=!0,T.rotation.z=nn*.65,E.visible=!0,E.rotation.z=-nn*1.1,w.opacity=.48,P(.78,.4),lt(.75,.85,1.65,.85)},cn=()=>{nn=0,rn=`carica`,an=0,on=!1,tn=!1,T.visible=!1,N.visible=!1,E.visible=!1,H.visible=!1,G.visible=!1,J.visible=!1,rt.visible=!1,nt.visible=!1,at.visible=!1,X.visible=!1,ut.visible=!1,Q.visible=!1};return{id:`drago-tempesta`,label:`Drago Tempesta`,shortLabel:`Drago`,accent:`#4cd8ff`,drawCallBudget:B,get phase(){return rn},get phaseProgress(){return an},get active(){return tn},get elapsed(){return nn},update:sn,reset:cn,dispose:()=>{cn(),e.remove(m),g.forEach(e=>e.dispose()),v.forEach(e=>e.dispose())}}}},{id:`tempo-fermato`,index:8,label:`Tempo Fermato`,shortLabel:`Tempo`,summary:`Orologio bloccato, bersaglio/detriti/magie congelati e desaturazione`,accent:`#f4df9a`,createEffect:function(e,t){let{casterPos:n,arenaState:r}=t,i=t.casterSide===`rival`?1:-1,s=t.casterSide===`rival`?-1.17:1.97,c=n.x+i*.15,d=3.7,f=n.z-1.7,p=r.sharedTextures,m=oe(8008),h=new ee;h.name=`Magic_TempoFermato`,e.add(h);let g=[],_=[],v=e=>(g.push(e),e),te=e=>(_.push(e),e),y=te(new S({map:p.clock,color:0xffe9aa,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),b=new D(v(new u(5.2,5.2)),y);b.position.set(c,d,f),b.rotation.order=`YZX`,b.rotation.y=s,b.rotation.z=-Math.PI/2,b.visible=!1,h.add(b);let x=te(new S({map:p.ring,color:0xffe49e,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),w=new D(v(new u(6.2,6.2)),x);w.position.set(n.x+i*.35,d,f),w.rotation.order=`YZX`,w.rotation.y=s,w.visible=!1,h.add(w);let E=te(new S({color:0xfffbe6,transparent:!0,opacity:0,side:2,depthWrite:!1,toneMapped:!1})),ie=v(new l(.16,2.35,.05));ie.translate(0,1.05,0);let O=new D(ie,E);O.position.set(n.x+i*.05,d,f),O.rotation.order=`YZX`,O.rotation.y=s,O.visible=!1,h.add(O);let ce=v(new l(.24,1.55,.06));ce.translate(0,.68,0);let j=new D(ce,E);j.position.set(n.x+i*.05,d,f),j.rotation.order=`YZX`,j.rotation.y=s,j.visible=!1,h.add(j);let le=te(new S({color:0xffe9aa,transparent:!0,opacity:0,blending:2,depthWrite:!1,toneMapped:!1})),ue=v(new o(.09,4.6,4,10)),M=new D(ue,le);M.position.set(c,d,f),M.visible=!1,h.add(M);let de=te(new a({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0}},vertexShader:`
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
    `})),N=new D(v(new T(1,28,18)),de);N.position.set(n.x,1.6,n.z),N.visible=!1,h.add(N);let P=te(new S({map:p.clock,color:0xe6eeff,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),F=new D(v(new u(13.2,13.2)),P);F.rotation.x=-Math.PI/2,F.position.set(0,.05,-.5),F.visible=!1,h.add(F);let I=new D(v(new u(10.8,10.8)),x);I.rotation.x=-Math.PI/2,I.position.set(0,7.6,-.8),I.visible=!1,h.add(I);let L=v(new C(.15,0)),R=te(new S({color:0xecf4ff,transparent:!0,opacity:0,depthWrite:!1,blending:2,toneMapped:!1})),z=new re(L,R,64);z.frustumCulled=!1,z.visible=!1,h.add(z);let B=Array.from({length:64},()=>{let e=m()*Math.PI*2,t=1+m()*5.8;return{x:Math.cos(e)*t,y:.7+m()*6.2,z:Math.sin(e)*t,rx:m()*Math.PI,ry:m()*Math.PI,s:.55+m()*1.25}}),V=te(new S({map:p.ring,color:0xfff0b8,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),H=new D(v(new u(3.6,3.6)),V);H.rotation.x=-Math.PI/2,H.position.set(0,.16,0),H.visible=!1,h.add(H);let et=!0,U=0,W=`carica`,G=0,K=!1;for(let e=0;e<64;e++){let t=B[e];rn.position.set(t.x,t.y,t.z),rn.rotation.set(t.rx,t.ry,0),rn.scale.set(t.s*.65,t.s*2.1,t.s*.65),rn.updateMatrix(),z.setMatrixAt(e,rn.matrix)}z.instanceMatrix.needsUpdate=!0;let q=e=>{if(!et)return;U+=e;let t=se(U,an);if(W=t.phase,G=t.progress,de.uniforms.uTime.value=U,W===`carica`){let e=G;b.visible=!0;let t=.2+ae(e)*.85;b.scale.set(t*.55,t,t),M.visible=!0,M.scale.set(1,.2+ae(e)*.85,1),le.opacity=A(e*1.5)*.95,b.rotation.z=-Math.PI/2+U*2.2,y.opacity=A(e*1.5)*.94,w.visible=!0;let n=.25+k(e)*.82;w.scale.set(n*.55,n,n),w.rotation.z=-U*1.6,x.opacity=A(e*1.4)*.72,O.visible=!0,O.rotation.z=-Math.PI/2-U*11.2,j.visible=!0,j.rotation.z=-Math.PI/2-U*2.4,E.opacity=A(e*1.5)*.98}else if(W===`viaggio`){let e=G;N.visible=!0,N.scale.setScalar(.5+k(e)*18),de.uniforms.uOpacity.value=(1-e*.55)*.85,b.rotation.z=ne.lerp(b.rotation.z,-Math.PI/2,A(e*4.5)),O.rotation.z=ne.lerp(O.rotation.z,-Math.PI/2,A(e*5.2)),j.rotation.z=ne.lerp(j.rotation.z,-Math.PI/2,A(e*4.2)),w.rotation.z=-U*(1.6-e*1.5),r.desaturation=k(e)*.88,r.skyTint.setHex(7238528),r.skyTintMix=Math.max(r.skyTintMix,e*.52)}else if(W===`impatto`){let e=G;K||(K=!0,r.timeFrozen=!0,r.desaturation=.94,r.onShake(.72,.44),r.onFlash(`#f4f8ff`,.72)),N.visible=!1,b.rotation.z=-Math.PI/2,O.rotation.z=-Math.PI/2,j.rotation.z=-Math.PI/2,H.visible=!0,H.scale.setScalar(1+k(e)*4.8),V.opacity=(1-e)*.65,y.opacity=.72,M.visible=!0,le.opacity=.9,x.opacity=.28,I.visible=!0,I.scale.setScalar(.85+k(e)*.25),F.visible=!0,P.opacity=A(e*1.6)*.36,z.visible=!0,R.opacity=A(e*1.8)*.78}else H.visible=!1,b.visible=!0,y.opacity=.58,M.visible=!0,le.opacity=.85,w.visible=!0,x.opacity=.26,I.visible=!0,O.visible=!0,O.rotation.z=-Math.PI/2,j.visible=!0,j.rotation.z=-Math.PI/2,F.visible=!0,P.opacity=.34,z.visible=!0,R.opacity=.78,r.timeFrozen=!0,r.desaturation=.94},J=()=>{U=0,W=`carica`,G=0,K=!1,et=!1,b.visible=!1,w.visible=!1,O.visible=!1,j.visible=!1,M.visible=!1,N.visible=!1,F.visible=!1,I.visible=!1,z.visible=!1,H.visible=!1,r.timeFrozen=!1,r.desaturation=0};return{id:`tempo-fermato`,label:`Tempo Fermato`,shortLabel:`Tempo`,accent:`#f4df9a`,drawCallBudget:on,get phase(){return W},get phaseProgress(){return G},get active(){return et},get elapsed(){return U},update:q,reset:J,dispose:()=>{J(),e.remove(h),g.forEach(e=>e.dispose()),_.forEach(e=>e.dispose())}}}},{id:`muro-guardiano`,index:9,label:`Muro Guardiano`,shortLabel:`Scudo`,summary:`Portale difensivo scolpito cade dal cielo con fumo giada e barriera esagonale`,accent:`#4df0c8`,createEffect:function(e,t){let{casterPos:n,targetPos:r,arenaState:o}=t,c=o.sharedTextures,d=oe(9009),f=new ee;f.name=`Magic_MuroGuardiano`,e.add(f);let m=ne.lerp(n.x,r.x,.23),_=ne.lerp(n.z,r.z,.23),te=Math.atan2(r.x-n.x,r.z-n.z),b=[],x=[],C=e=>(b.push(e),e),T=e=>(x.push(e),e),E=new ee;E.position.set(m,15,_),E.rotation.y=te,E.visible=!1,f.add(E);let ue=T(new S({map:c.ring,color:6488020,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),M=new D(C(new u(10.8,10.8)),ue);M.rotation.x=-Math.PI/2,M.position.set(m,10.6,_),M.visible=!1,f.add(M);let de=T(new h({map:c.guardianGateBack,color:0xc2ccd2,roughness:.72,metalness:.28})),N=new D(C(new l(5.9,6.2,1.05)),de);N.position.set(0,3.1,0),E.add(N);let P=new g;P.moveTo(-4.15,0),P.quadraticCurveTo(-3.2,.22,-2.55,1.15),P.lineTo(2.55,1.15),P.quadraticCurveTo(3.2,.22,4.15,0),P.quadraticCurveTo(3.25,-.18,2.95,-.12),P.lineTo(-2.95,-.12),P.quadraticCurveTo(-3.25,-.18,-4.15,0);let F=C(new w(P,{depth:1.55,bevelEnabled:!0,bevelThickness:.08,bevelSize:.08,bevelSegments:2}));F.translate(0,0,-.775);let I=T(new h({color:2237996,emissive:730144,emissiveIntensity:.35,roughness:.52,metalness:.42})),L=new D(F,I);L.position.set(0,6.22,0),E.add(L);let R=new g;R.moveTo(-.34,0),R.quadraticCurveTo(-.56,.42,-.3,1.12),R.quadraticCurveTo(-.08,1.48,.16,1.66),R.quadraticCurveTo(.24,1.12,.34,.56),R.quadraticCurveTo(.42,.22,.28,0),R.closePath();let z=C(new w(R,{depth:.32,bevelEnabled:!0,bevelThickness:.04,bevelSize:.03,bevelSegments:2}));z.translate(0,0,-.16);let B=T(new h({color:6046256,emissive:1977382,emissiveIntensity:.28,roughness:.44,metalness:.58})),V=new re(z,B,15);V.frustumCulled=!1;let H=0;for(let e of[-1,1])X.position.set(e*2.95,3.65,.18),X.rotation.set(0,e===-1?Math.PI:0,-.62),X.scale.set(1.95,2.55,1.35),X.updateMatrix(),V.setMatrixAt(H++,X.matrix);for(let e=0;e<11;e++){let t=e/10,n=ne.lerp(-2.55,2.55,t),r=5.42+Math.sin(t*Math.PI)*.26,i=(.5-t)*.65,a=.52+Math.sin(t*Math.PI)*.18;X.position.set(n,r,.64),X.rotation.set(0,0,i),X.scale.set(.76,a,.72),X.updateMatrix(),V.setMatrixAt(H++,X.matrix)}for(let e of[-1,1])X.position.set(e*2.38,6.95,.2),X.rotation.set(0,e===-1?Math.PI:0,-.32),X.scale.set(.88,.92,.88),X.updateMatrix(),V.setMatrixAt(H++,X.matrix);V.instanceMatrix.needsUpdate=!0,E.add(V);let et=T(new S({map:c.guardianGate,transparent:!0,opacity:1,toneMapped:!1})),U=new D(C(new u(5.65,5.95)),et);U.position.set(0,3.05,.56),E.add(U);let W=T(new a({transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1,uniforms:{uTime:{value:0},uOpacity:{value:0},uCore:{value:new O(0xd8fff2)},uRim:{value:new O(2548916)}},vertexShader:`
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
    `})),G=new D(C(new u(7.2,6.5)),W);G.position.set(0,3.18,.98),G.visible=!1,E.add(G);let K=T(new S({map:c.crack,color:0xd8fff2,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),q=(()=>{let e=[],t=[],n=[],r=new ie,i=new s;[{pos:[0,3.1,.64],rotY:0},{pos:[0,3.1,-.64],rotY:Math.PI}].forEach((a,o)=>{let s=new u(5.7,6);i.set(0,a.rotY,0),r.makeRotationFromEuler(i),r.setPosition(a.pos[0],a.pos[1],a.pos[2]),s.applyMatrix4(r);let c=s.getAttribute(`position`),l=s.getAttribute(`uv`);for(let n=0;n<c.count;n++)e.push(c.getX(n),c.getY(n),c.getZ(n)),t.push(l.getX(n),l.getY(n));let d=s.getIndex();for(let e=0;e<d.count;e++)n.push(d.getX(e)+o*4);s.dispose()});let a=new p;return a.setAttribute(`position`,new y(e,3)),a.setAttribute(`uv`,new y(t,2)),a.setIndex(n),C(a)})(),J=new D(q,K);J.visible=!1,J.renderOrder=3,E.add(J);let tt=t.guardianCracked===!0,nt=T(le(0xd8fff2,2085024,{speed:9,stretch:2.8,softness:1.4,opacityScale:.38})),Y=new D(C(new i(2.8,3.9,18,16,1,!0)),nt);Y.position.set(m,8.8,_),Y.visible=!1,f.add(Y);let rt=T(new S({map:c.ring,color:8323035,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2,toneMapped:!1})),it=new D(C(new u(3.8,3.8)),rt);it.rotation.x=-Math.PI/2,it.position.set(m,.22,_),it.visible=!1,f.add(it);let at=C(new u(4.2,3.6)),ot=T(new S({map:c.glow,color:5672318,transparent:!0,opacity:0,depthWrite:!1,side:2})),st=new re(at,ot,22);st.frustumCulled=!1,st.visible=!1,f.add(st);let Z=Array.from({length:22},(e,t)=>{let n=t%2==0?-1:1;return{side:n,xBase:m+n*(2.15+d()*1.9),yBase:.72+d()*2.2,zOff:_+(d()-.5)*1.5,scale:1.15+d()*.9,speed:.65+d()*.8,phase:d()*Math.PI*2}}),ut=C(new v(.28,0)),dt=T(new h({color:9273972,roughness:.9,metalness:.05})),Q=new re(ut,dt,36);Q.frustumCulled=!1,Q.visible=!1,f.add(Q);let en=Math.max(2,t.arenaRadius-1.15),tn=(e,t)=>{let n=Math.hypot(e,t);if(n<=en)return[e,t];let r=en/n;return[e*r,t*r]},nn=Array.from({length:36},(e,t)=>{let n=t%2==0?-1:1;return{x0:m+(d()-.5)*3.8,z0:_+(d()-.5)*1.4,vx:n*(.65+d()*1.65),vy:1.9+d()*4,vz:(d()-.5)*2.8,rot:(d()-.5)*6.5,s:.42+d()*.68}}),rn=T(new S({map:c.crack,color:5436104,transparent:!0,opacity:0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-1,toneMapped:!1})),an=new D(C(new u(11.4,10.6)),rn);an.rotation.x=-Math.PI/2,an.position.set(m,.045,_),an.visible=!1,f.add(an);let on=!0,sn=0,cn=`carica`,ln=0,un=!1,dn=e=>{if(!on)return;sn+=e;let t=se(sn,ct);if(cn=t.phase,ln=t.progress,W.uniforms.uTime.value=sn,nt.uniforms.uTime.value=sn,cn===`carica`){let e=ln;M.visible=!0,M.rotation.z=sn*2.1,M.scale.setScalar(.35+ae(e)*.8),ue.opacity=A(e*1.45)*.92,an.visible=!0,an.scale.set(.35+e*.4,.25+e*.35,1),rn.opacity=e*.45,o.skyTint.setHex(796708),o.skyTintMix=Math.max(o.skyTintMix,e*.62)}else if(cn===`viaggio`){let e=ln,t=ce(e);M.visible=!0,ue.opacity=(1-e*.6)*.88,E.visible=!0,E.position.y=ne.lerp(15.5,0,t),E.scale.set(1,1+(1-t)*.08,1),Y.visible=!0,Y.scale.set(1+(1-t)*.35,1,1+(1-t)*.35),nt.uniforms.uOpacity.value=.82,an.visible=!0,rn.opacity=.62}else if(cn===`impatto`){let e=ln;un||(un=!0,o.onShake(1.06,.72),o.onFlash(`#9affdf`,.68)),M.visible=!1,Y.visible=e<.55,nt.uniforms.uOpacity.value=(1-e*1.8)*.75;let t=e<.35?Math.sin(e/.35*Math.PI)*.32:0,n=e<.2?1-Math.sin(e/.2*Math.PI)*.065:1;if(E.visible=!0,E.position.y=t-.14*k(e),E.scale.set(1/Math.sqrt(n),n,1),G.visible=!0,G.scale.set(.85+ae(Math.min(1,e*1.6))*.15,.9+k(e)*.1,1),W.uniforms.uOpacity.value=A(e*1.65)*.72,tt){let t=A((e-.22)/.5);J.visible=t>.01,K.opacity=k(t)*.95,J.scale.setScalar(.55+k(t)*.45),W.uniforms.uOpacity.value*=1-t*.45,E.position.z=_+k(t)*.14,E.rotation.x=-k(t)*.035}it.visible=!0,it.scale.setScalar(1+k(e)*5.8),rt.opacity=(1-e)*.95,an.visible=!0,an.scale.setScalar(.75+k(e)*.35),rn.opacity=.96,st.visible=!0,ot.opacity=A(e*2.1)*.74;let r=k(e);for(let e=0;e<22;e++){let t=Z[e];X.position.set(t.xBase*(.45+r*.65),t.yBase*(.55+r*.45),t.zOff+r*.38),X.rotation.set(0,0,sn*.25*t.side+t.phase),X.scale.setScalar(t.scale*(.5+r*.7)),X.updateMatrix(),st.setMatrixAt(e,X.matrix)}st.instanceMatrix.needsUpdate=!0,Q.visible=!0;let i=e*1.1;for(let e=0;e<36;e++){let t=nn[e],[n,r]=tn(t.x0+t.vx*i,t.z0+t.vz*i);X.position.set(n,Math.max(.16,.2+t.vy*i-6.8*i*i),r),X.rotation.set(t.rot*i,t.rot*i*.6,0),X.scale.setScalar(t.s),X.updateMatrix(),Q.setMatrixAt(e,X.matrix)}Q.instanceMatrix.needsUpdate=!0,o.targetDummy&&(o.targetDummy.root.position.z=o.targetDummy.basePos.z-k(e)*1.4,o.targetDummy.root.rotation.x=-k(e)*.22),o.skyTint.setHex(664610),o.skyTintMix=.72}else{Y.visible=!1,it.visible=!1,E.visible=!0,E.position.y=-.14,E.scale.set(1,1,1),G.visible=!0,G.scale.set(1,1,1),W.uniforms.uOpacity.value=.34+Math.sin(sn*2.4)*.06,tt&&(J.visible=!0,K.opacity=.82+Math.sin(sn*7)*.13,J.scale.setScalar(1),W.uniforms.uOpacity.value*=.55,E.position.z=_+.14,E.rotation.x=-.035),an.visible=!0,rn.opacity=.72+Math.sin(sn*2.2)*.14,st.visible=!0,ot.opacity=.74;for(let e=0;e<22;e++){let t=Z[e];X.position.set(t.xBase+Math.sin(sn*t.speed+t.phase)*.22,t.yBase+Math.cos(sn*.8+t.phase)*.18,t.zOff+.34),X.rotation.set(0,0,sn*.12*t.side+t.phase),X.scale.setScalar(t.scale*(1.06+Math.sin(sn*1.2+t.phase)*.08)),X.updateMatrix(),st.setMatrixAt(e,X.matrix)}st.instanceMatrix.needsUpdate=!0,Q.visible=!0;for(let e=0;e<36;e++){let t=nn[e],n=1.1,[r,i]=tn(t.x0+t.vx*n,t.z0+t.vz*n);X.position.set(r,.16,i),X.rotation.set(t.rot*n,t.rot*.6,0),X.scale.setScalar(t.s),X.updateMatrix(),Q.setMatrixAt(e,X.matrix)}Q.instanceMatrix.needsUpdate=!0}},er=()=>{sn=0,cn=`carica`,ln=0,un=!1,on=!1,M.visible=!1,E.visible=!1,E.position.set(m,15,_),E.rotation.y=te,E.scale.set(1,1,1),G.visible=!1,J.visible=!1,K.opacity=0,E.position.z=_,E.rotation.x=0,Y.visible=!1,it.visible=!1,st.visible=!1,Q.visible=!1,an.visible=!1};return{id:`muro-guardiano`,label:`Muro Guardiano`,shortLabel:`Scudo`,accent:`#4df0c8`,drawCallBudget:lt,get phase(){return cn},get phaseProgress(){return ln},get active(){return on},get elapsed(){return sn},update:dn,reset:er,dispose:()=>{er(),e.remove(f),b.forEach(e=>e.dispose()),x.forEach(e=>e.dispose())}}}}];export{sn as MAGIC_DEFINITIONS};