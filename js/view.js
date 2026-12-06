/*
 * Rudi Runs – view: WebGL post-processing (bloom, streaks, depth of field, grading, grain)
 * with automatic 2D fallback, plus layout() which sizes the game to the viewport.
 */
/* ---------- WebGL post-processing: bloom, anamorphic streaks, tilt-shift DOF, grading, grain ---------- */
let GLP = null;
function initGL() {
  try {
    const gc = document.createElement('canvas');
    gc.className = 'glc';
    const gl =
      gc.getContext('webgl', {
        alpha: false,
        antialias: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
      }) || gc.getContext('experimental-webgl');
    if (!gl) return null;
    const VS =
      'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    const H_ = 'precision mediump float;varying vec2 uv;';
    const FS = {
      copy: H_ + 'uniform sampler2D t;void main(){gl_FragColor=texture2D(t,uv);}',
      bright:
        H_ +
        'uniform sampler2D t;uniform float th;void main(){vec3 c=texture2D(t,uv).rgb;float l=dot(c,vec3(.299,.587,.114));float k=smoothstep(th,th+.22,l);gl_FragColor=vec4(c*k*(.6+l),1.);}',
      blur:
        H_ +
        'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,uv).rgb*.227;c+=texture2D(t,uv+d*1.385).rgb*.316;c+=texture2D(t,uv-d*1.385).rgb*.316;c+=texture2D(t,uv+d*3.231).rgb*.070;c+=texture2D(t,uv-d*3.231).rgb*.070;gl_FragColor=vec4(c,1.);}',
      // light shafts from the moon: a radial blur of the bloom, soft enough for a quarter-size
      // pass; stored divided by 6 (the weights add up to 5.97), so the 8-bit texture never clips
      rays:
        H_ +
        'uniform sampler2D t;uniform vec2 moon;void main(){vec2 md=moon-uv;vec3 gr=vec3(0.);float dec=1.;for(int i=0;i<12;i++){gr+=texture2D(t,uv+md*(float(i)/12.)*.55).rgb*dec;dec*=.86;}gl_FragColor=vec4(gr/6.,1.);}',
      // noise for fog and frost only where it shows: the fog band and the frosted edges
      comp:
        H_ +
        `uniform sampler2D src,blm,wide,dofT,rays;uniform float time,bi,laneY,night,fogA,horiz;uniform vec3 tint,SP;uniform vec2 res;uniform vec4 L0,L1,L2,L3;
   float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
   float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p*=2.03;a*=.5;}return v;}
   vec3 lampL(vec4 L,vec2 u,float fog){if(L.z<=0.)return vec3(0.);vec2 d=(u-L.xy)*vec2(res.x/res.y,1.);float r=length(d);float dy=max(0.,L.y-u.y);float cone=smoothstep(.0,.02,dy)*exp(-abs(d.x)*14./(1.+dy*6.))*exp(-dy*2.5);return vec3(1.,.78,.5)*L.z*(exp(-r*11.)*.16+cone*.1)*(.35+fog);}
   vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 c=uv-.5;float r2=dot(c,c);vec3 col;vec2 ca=vec2(c.x,max(c.y,0.))*r2*.012;col.r=texture2D(src,uv+ca).r;col.g=texture2D(src,uv).g;col.b=texture2D(src,uv-ca).b;
    float dy=uv.y-laneY;float dof=smoothstep(.2,.55,dy)*.5+smoothstep(.2,.34,-dy)*.2;col=mix(col,texture2D(dofT,uv).rgb,clamp(dof,0.,.85));
    vec3 b=texture2D(blm,uv).rgb,w=texture2D(wide,uv).rgb;col+=b*bi+w*vec3(.5,.68,1.)*.55*bi;
    float l=dot(col,vec3(.299,.587,.114));col=mix(col,col*vec3(.86,.93,1.16),(1.-smoothstep(0.,.45,l))*.4);col=mix(col,col*vec3(1.08,1.,.88),smoothstep(.5,1.,l)*.3);
    col=mix(vec3(l),col,1.2);col=(col-.5)*1.08+.5;col+=tint*.03;float fz=smoothstep(laneY-.05,horiz,uv.y)*(1.-smoothstep(horiz,horiz+.25,uv.y));float fog=fz>0.?fbm(uv*vec2(3.,7.)+vec2(time*.03,time*.008))*fz:0.;
    col+=vec3(.55,.5,.75)*fog*fogA*.13;col+=lampL(L0,uv,fog)+lampL(L1,uv,fog)+lampL(L2,uv,fog)+lampL(L3,uv,fog);
    if(SP.z>0.){vec2 d=(uv-SP.xy)*vec2(res.x/res.y,1.);col+=vec3(.55,.75,1.)*SP.z*exp(-length(d)*9.)*.6;}
    col+=texture2D(rays,uv).rgb*.36*(1.+night);
    float e=max(abs(c.x),max(c.y,0.)*1.1);float fr=e>.41?smoothstep(.41,.5,e)*smoothstep(.45,.75,fbm(uv*vec2(22.,40.))):0.;col=mix(col,vec3(.85,.92,1.),fr*.16);
    col=mix(col,aces(col*1.2),.35);col*=1.-r2*.5;
    float n=fract(sin(dot(uv*res+time*61.7,vec2(12.9898,78.233)))*43758.5453);col+=(n-.5)*.032;gl_FragColor=vec4(clamp(col,0.,1.),1.);}`,
    };
    const sh = (ty, src) => {
      const s_ = gl.createShader(ty);
      gl.shaderSource(s_, src);
      gl.compileShader(s_);
      if (!gl.getShaderParameter(s_, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s_);
      return s_;
    };
    const vs = sh(gl.VERTEX_SHADER, VS),
      P = {};
    for (const k in FS) {
      const pr = gl.createProgram();
      gl.attachShader(pr, vs);
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS[k]));
      gl.bindAttribLocation(pr, 0, 'p');
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw 'link';
      P[k] = pr;
    }
    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const mkTex = (w, h) => {
      const t_ = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t_);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      return t_;
    };
    const fbo = (w, h) => {
      const t_ = mkTex(w, h),
        f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t_, 0);
      return { t: t_, f, w, h };
    };
    const srcT = mkTex();
    // the canvas is uploaded upside down for GL every frame: set once, it stays
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    // uniform location by name, looked up once per program
    const loc = (pr, k) => {
      const U = pr.u || (pr.u = {});
      return k in U ? U[k] : (U[k] = gl.getUniformLocation(pr, k));
    };
    function pass(pr, out, tex, uni) {
      gl.useProgram(pr);
      gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null);
      gl.viewport(0, 0, out ? out.w : cw, out ? out.h : ch);
      let u = 0;
      for (const k in tex) {
        gl.activeTexture(gl.TEXTURE0 + u);
        gl.bindTexture(gl.TEXTURE_2D, tex[k]);
        gl.uniform1i(loc(pr, k), u);
        u++;
      }
      for (const k in uni) {
        const v = uni[k],
          l = loc(pr, k);
        if (typeof v === 'number') gl.uniform1f(l, v);
        else if (v.length === 2) gl.uniform2fv(l, v);
        else if (v.length === 3) gl.uniform3fv(l, v);
        else gl.uniform4fv(l, v);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const TINT = [
      [1, 0.35, 0.6],
      [0.35, 0.5, 1],
      [0.5, 0.6, 1],
      [1, 0.6, 0.25],
      [0.4, 0.55, 1],
      [0.35, 1, 0.8],
      [1, 0.3, 0.75],
      [1, 0.6, 0.3],
      [0.3, 0.9, 1],
      [1, 0.4, 0.55],
    ];
    // uniforms of the passes that change, updated in place: no new objects per frame
    const BU = { th: 0 },
      RU = { moon: new Float32Array(2) },
      CU = {
        time: 0,
        bi: 0,
        laneY: 0,
        night: 0,
        tint: TINT[0],
        res: new Float32Array(2),
        fogA: 0,
        horiz: 0,
        L0: new Float32Array(4),
        L1: new Float32Array(4),
        L2: new Float32Array(4),
        L3: new Float32Array(4),
        SP: new Float32Array(3),
      },
      LS = [CU.L0, CU.L1, CU.L2, CU.L3];
    // the passes of one frame [program, target (null: screen), textures, uniforms]: depth of
    // field (half size), bloom with its wide streaks and the moon's light shafts (quarter size),
    // then the composite on screen
    let F = {},
      chain = [],
      cw = 0,
      ch = 0;
    function resize(w, h) {
      gc.width = w;
      gc.height = h;
      cw = w;
      ch = h;
      const h2 = [Math.max(1, w >> 1), Math.max(1, h >> 1)],
        q = [Math.max(1, w >> 2), Math.max(1, h >> 2)];
      F = {
        d1: fbo(...h2),
        d2: fbo(...h2),
        b1: fbo(...q),
        b2: fbo(...q),
        w1: fbo(...q),
        w2: fbo(...q),
        r: fbo(...q),
      };
      const blur = (dx, dy, f) => ({ d: new Float32Array([dx / f.w, dy / f.h]) });
      chain = [
        [P.copy, F.d1, { t: srcT }, {}],
        [P.bright, F.b1, { t: F.d1.t }, BU],
        [P.blur, F.d2, { t: F.d1.t }, blur(1, 0, F.d1)],
        [P.blur, F.d1, { t: F.d2.t }, blur(0, 1, F.d1)],
        [P.blur, F.d2, { t: F.d1.t }, blur(2, 0, F.d1)],
        [P.blur, F.d1, { t: F.d2.t }, blur(0, 2, F.d1)],
        [P.blur, F.b2, { t: F.b1.t }, blur(1, 0, F.b1)],
        [P.blur, F.b1, { t: F.b2.t }, blur(0, 1, F.b1)],
        [P.blur, F.b2, { t: F.b1.t }, blur(2.5, 0, F.b1)],
        [P.blur, F.b1, { t: F.b2.t }, blur(0, 2.5, F.b1)],
        [P.copy, F.w1, { t: F.b1.t }, {}],
        [P.blur, F.w2, { t: F.w1.t }, blur(6, 0, F.w1)],
        [P.blur, F.w1, { t: F.w2.t }, blur(14, 0, F.w1)],
        [P.rays, F.r, { t: F.b1.t }, RU],
        [P.comp, null, { src: srcT, blm: F.b1.t, wide: F.w1.t, dofT: F.d1.t, rays: F.r.t }, CU],
      ];
      // fixed for a layout: moon, street line and horizon
      RU.moon[0] = (W - 52) / W;
      RU.moon[1] = 1 - Math.max(30, G * 0.18) / H;
      CU.res[0] = cw;
      CU.res[1] = ch;
      CU.laneY = 1 - (G - 10) / H;
      CU.horiz = 1 - (G - G * 0.42) / H;
    }
    function render() {
      if (!cw) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, srcT);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      BU.th = 0.62 - night * 0.08;
      // up to four street lamps in view light the fog
      const Z = ZC[zIdx % NZ];
      let k = 0;
      if (Z && Z.lampY)
        for (const p of LXc) {
          if (k > 3) break;
          if (p < -30 || p > W + 30) continue;
          const L = LS[k++];
          L[0] = p / W;
          L[1] = 1 - Z.lampY / H;
          L[2] = (0.85 + 0.15 * Math.sin(t * 11 + p)) * (0.8 + night * 0.5);
          L[3] = 0;
        }
      while (k < 4) LS[k++].fill(0);
      CU.time = t % 100;
      CU.bi = 0.7 + night * 0.45;
      CU.night = night;
      CU.tint = TINT[zIdx % NZ];
      CU.fogA = 0.6 + night * 0.6 + gust * 0.6;
      if (spark) {
        CU.SP[0] = spark.x / W;
        CU.SP[1] = 1 - spark.y / H;
        CU.SP[2] = spark.i;
      } else CU.SP.fill(0);
      for (const p of chain) pass(p[0], p[1], p[2], p[3]);
    }
    // frees the GPU memory at once (in the background iOS would otherwise keep or purge it)
    function kill() {
      gc.remove();
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext && !gl.isContextLost()) ext.loseContext();
    }
    gc.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (GLP && GLP.gc === gc) glOff();
    });
    return { gc, resize, render, kill };
  } catch (e) {
    return null;
  }
}

// the post-processing is built anew after every return from the background: iOS can drop
// the context or leave its textures undefined while the app sleeps, which smears the picture
function glOn() {
  if (GLP) return;
  GLP = initGL();
  if (!GLP) return;
  cv.after(GLP.gc);
  cv.style.visibility = 'hidden';
  if (W) GLP.resize(W * S, H * S);
}
function glOff() {
  if (!GLP) return;
  GLP.kill();
  GLP = null;
  cv.style.visibility = 'visible';
}

// iOS only ('standalone' exists only in Safari); display-mode also covers manifest "fullscreen"
const IOS_APP =
  'standalone' in navigator &&
  (navigator.standalone ||
    matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);
// sizes the game to the viewport; true if the size changed (then everything is built anew and
// the caller draws, outside a round)
function layout() {
  const port = innerHeight > innerWidth * 1.1,
    cab = scr.parentNode,
    chrome = cab.offsetHeight - scr.offsetHeight,
    avail = innerHeight - chrome - cab.offsetTop - (innerWidth > 600 ? 20 : 0),
    // touch devices: the screen is fixed to the viewport (see CSS) and always fills it
    full = getComputedStyle(scr).position === 'fixed';
  let w = 320,
    h = 180;
  scr.style.bottom = scr.style.height = '';
  if (full || port) {
    cab.style.maxWidth = '';
    document.documentElement.style.setProperty('--gw', 'none');
  }
  if (full) {
    // iOS home-screen app: the fixed viewport ends one status bar above the bottom edge,
    // so always size the screen to the whole display. Independent of when the viewport
    // settles (instant loads from the service worker measure too early).
    if (IOS_APP) {
      scr.style.bottom = 'auto';
      scr.style.height = (port ? Math.max : Math.min)(screen.width, screen.height) + 'px';
    }
    // logical size follows the screen's aspect ratio exactly, so nothing is stretched:
    // portrait keeps ~216 px width, landscape keeps ~180 px height
    const r = scr.clientHeight / scr.clientWidth;
    if (port) {
      h = Math.round(Math.min(520, Math.max(300, 216 * r)));
      w = Math.round(h / r);
    } else {
      w = Math.round(Math.min(480, Math.max(240, 180 / r)));
      h = Math.round(w * r);
    }
  } else if (port) {
    w = 216;
    h = Math.round(Math.min(520, Math.max(300, (w * avail) / (scr.clientWidth || 300))));
  } else {
    cab.style.maxWidth = Math.max(280, (avail * 16) / 9) + cab.offsetWidth - scr.offsetWidth + 'px';
    document.documentElement.style.setProperty('--gw', cab.style.maxWidth);
  }
  if (w === W && h === H) return false;
  if (st === 'run') pause();
  W = w;
  H = h;
  PORT = port;
  G = port ? H - 58 : H - 22;
  DX = port ? 22 : 34;
  maxSpd = port ? 200 : 235;
  cv.width = W * S;
  cv.height = H * S;
  main.imageSmoothingEnabled = false;
  if (GLP) GLP.resize(W * S, H * S);
  scr.style.aspectRatio = W + '/' + H;
  build();
  return true;
}
