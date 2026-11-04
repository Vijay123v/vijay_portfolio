// ============================================================================
// BOGGULA VIJAY SIMHA REDDY - 3D PORTRAIT & REVEAL ENGINE
// Premium WebGL Point Cloud + Halftone Photorealistic Face Reveal
// Features: 360° Drag & Touch Rotation, Initial Particle Orb, Hover Highlight,
// Dynamic Studio Lighting, Halftone Dissolve, Turntable Auto-Spin
// ============================================================================

(function () {
  'use strict';

  // Ensure Three core is loaded
  const THREE = window.__THREE_CORE__;
  if (!THREE) {
    console.error('Three.js core not initialized.');
    return;
  }

  const {
    ma: WebGLRenderer,
    Qi: Scene,
    Ri: OrthographicCamera,
    Te: Texture,
    is: CanvasTexture,
    Ue: Mesh,
    En: PlaneGeometry,
    Ie: ShaderMaterial,
    Je: BufferGeometry,
    Me: BufferAttribute,
    Ai: Points,
    Xt: Vector2,
    V: Vector3,
    Ht: Color,
    be: LinearFilter,
    Li: AdditiveBlending,
    Qn: ColorSpaceSRGBLinear,
    srgb: ColorSpaceEmpty
  } = THREE;

  // Configuration constants
  const PHOTO_W = 1672;
  const PHOTO_H = 941;
  const PHOTO_CX = 836;
  const SCALE_MUL = 0.88; // Scaled so full head, hair and neck fit comfortably inside viewport
  const PIVOT = [825, 540]; // Head pivot center [X, Y]
  const TARGET_CAM_Y = -370; // Brought down to center the face perfectly in viewport
  const MAX_YAW_HOVER = 30 * Math.PI / 180;
  const MAX_PITCH_HOVER = 9 * Math.PI / 180;
  const FLY_TIME = 1.9;
  const FLY_DELAY = 1.0;
  const BAND_TIME = 2.4;
  const REVEAL_DURATION = 3.6;
  const TURN_DURATION = 0.7;
  const REV_MIN = -60;
  const REV_MAX = 1130;
  const ACCENT_COLOR = [0.08, 0.78, 0.92]; // Vibrant Data Cyan
  const BG_COLOR = [0.024, 0.038, 0.06]; // Deep Space Data Obsidian (#060a0f)

  const ASSET_PATHS = {
    dots: 'dots.bin',
    photo: 'photo-cutout.png',
    font: 'Anton.woff2'
  };

  const ASSET_SIZES = {
    dots: 858010,
    photo: 1420799,
    font: 18612
  };

  // State management
  let isReady = false;
  let hasFlyStarted = false;
  let isRevealed = false;
  let autoSpin = false;
  let autoSpinSpeed = 0.007;
  let isDragging = false;
  let startX = 0, startY = 0;
  let dragYaw = 0, dragPitch = 0;
  let velYaw = 0, velPitch = 0;
  let targetYaw = 0, targetPitch = 0;
  let curYaw = 0, curPitch = 0;
  let cursorHighlight = 0;
  let isCursorOver = false;
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let smoothX = pointerX, smoothY = pointerY;

  let bgTitles = ['DATA ANALYST', 'DEVELOPER'];
  let currentTitleIdx = 0;
  let bgTextAlpha = 1.0;
  let bgTitleTimer = 0;

  let stateListeners = [];

  function notifyState() {
    stateListeners.forEach(cb => {
      try {
        cb({
          isReady,
          hasFlyStarted,
          isRevealed,
          autoSpin,
          dragYaw,
          dragPitch
        });
      } catch (e) {
        console.error(e);
      }
    });
  }

  // Shaders
  // 1. Point Cloud Vertex Shader - Enhanced with 360° visibility & dynamic studio lights
  const Vm = `
    attribute vec3 aNormal;
    attribute float aRand;
    attribute float aBright;
    uniform float uTime, uFly, uYaw, uPitch, uBand, uBandOn, uRev, uCursorOn, uPx, uRingR;
    uniform vec2 uRingC;
    uniform vec3 uCursor;
    uniform sampler2D uPhoto;
    varying float vA;
    varying vec3 vCol;

    float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

    void main() {
      vec3 p = position;
      float yimg = -p.y;
      float wh = 1.0 - 0.82 * smoothstep(470.0, 640.0, yimg);
      float ya = uYaw * wh;
      float pa = uPitch * wh;
      vec3 pv = vec3(${PIVOT[0]}.0, -${PIVOT[1]}.0, 0.0);
      vec3 q = p - pv;
      vec3 n = aNormal;

      // 3D Yaw rotation (Y-axis)
      float cy = cos(ya), sy = sin(ya);
      q = vec3(q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy);
      n = vec3(n.x * cy + n.z * sy, n.y, -n.x * sy + n.z * cy);

      // 3D Pitch rotation (X-axis)
      float cp = cos(pa), sp = sin(pa);
      q = vec3(q.x, q.y * cp + q.z * sp, -q.y * sp + q.z * cp);
      n = vec3(n.x, n.y * cp + n.z * sp, -n.y * sp + n.z * cp);

      vec3 r = q + pv;

      // Halftone reveal wipe: dots above band press flat onto photo
      float k = clamp((uRev - yimg) / 170.0, 0.0, 1.0);
      float ke = k * k * (3.0 - 2.0 * k);
      r.z *= (1.0 - ke);

      // Fly-in from initial center particle orb
      float d = hash(aRand * 91.7 + 3.1) * ${FLY_DELAY.toFixed(2)};
      float t = clamp((uFly - d) / ${FLY_TIME.toFixed(2)}, 0.0, 1.0);
      float e = 1.0 - pow(1.0 - t, 4.0);
      float ang = hash(aRand * 13.3 + 1.7) * 6.2831853;
      vec3 s0 = vec3(uRingC + uRingR * vec2(cos(ang), sin(ang)), 0.0);
      vec3 pos = mix(s0, r, e);
      pos.xy += vec2(-sin(ang), cos(ang)) * sin(3.14159265 * e) * (aRand - 0.5) * 320.0;

      // Clean front-face visibility to eliminate skull ghosting and make facial features razor sharp
      float facing = smoothstep(-0.20, 0.18, n.z);
      vec3 Lk = normalize(vec3(-0.55, 0.65, 0.62));
      float key = max(dot(n, Lk), 0.0);
      float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.5) * smoothstep(-0.2, 0.3, n.z);
      float base = 0.06 + 0.94 * pow(aBright, 1.35);
      float I = base * (0.65 + 0.48 * key) + rim * 0.22;

      // Cursor hover light interaction
      vec3 Lc = vec3(uCursor.xy - pos.xy, 140.0);
      float dist = length(Lc.xy);
      float diff = max(dot(n, normalize(Lc)), 0.0);
      I += uCursorOn * diff * exp(-dist * dist / (2.0 * 200.0 * 200.0)) * 1.6;

      // Sweep band
      float bd = (yimg - uBand) / 34.0;
      I += uBandOn * exp(-bd * bd) * (1.1 + 0.9 * aBright);

      // Photo sample
      vec3 photoC = texture2D(uPhoto, vec2(pos.x / ${PHOTO_W}.0, 1.0 - yimg / ${PHOTO_H}.0)).rgb;
      vCol = mix(vec3(${ACCENT_COLOR.join(',')}) * I * 3.0, photoC * 0.98, smoothstep(0.05, 0.75, k));
      vA = facing * smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.35, 1.0, k));

      gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
      gl_PointSize = uPx * (2.1 + 1.8 * aRand) * (0.85 + 0.35 * aBright);
    }
  `;

  const Hm = `
    varying float vA;
    varying vec3 vCol;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      float s = clamp(1.0 - d, 0.0, 1.0);
      s = s * s * (3.0 - 2.0 * s);
      gl_FragColor = vec4(vCol, s * vA);
    }
  `;

  // 2. Photo Cutout Mesh Shaders (Halftone dissolve reveal)
  const Wm = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const Xm = `
    uniform sampler2D uTex;
    uniform float uRev;
    varying vec2 vUv;
    void main() {
      vec4 c = texture2D(uTex, vUv);
      vec2 p = vec2(vUv.x * ${PHOTO_W}.0, (1.0 - vUv.y) * ${PHOTO_H}.0);
      const float cell = 8.0;
      vec2 g = (floor(p / cell) + 0.5) * cell;
      float t = clamp((uRev - 60.0 - p.y) / 230.0, 0.0, 1.0);
      float rad = t * 0.76;
      float m = 1.0 - smoothstep(rad - 0.05, rad + 0.02, length(p - g) / cell);
      m = mix(m, 1.0, step(0.99, t));
      gl_FragColor = vec4(c.rgb, c.a * m);
    }
  `;

  // 3. Typographic Background Shaders
  const qm = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const Ym = `
    uniform sampler2D uText, uPhoto;
    uniform vec2 uRes;
    uniform float uS, uBand, uTop, uBot;
    varying vec2 vUv;

    float sil(vec2 uv) { return texture2D(uPhoto, uv).a; }

    void main() {
      float a = texture2D(uText, vUv).a;
      float x = vUv.x * uRes.x, y = (1.0 - vUv.y) * uRes.y;
      float xi = ${PHOTO_CX}.0 + (x - uRes.x * 0.5) / uS;
      float yi = y / uS;
      vec2 pu = vec2(xi / ${PHOTO_W}.0, 1.0 - yi / ${PHOTO_H}.0);
      float r = 7.0 / uS / ${PHOTO_W}.0;
      float s = (sil(pu) + 0.25 * (sil(pu + vec2(r, 0.0)) + sil(pu - vec2(r, 0.0)) + sil(pu + vec2(0.0, r * 1.78)) + sil(pu - vec2(0.0, r * 1.78)))) / 2.0;
      s = clamp(s, 0.0, 1.0);
      float fade = 1.0 - smoothstep(uTop, uBot, y);
      vec3 grey = vec3(0.32, 0.40, 0.50);
      float dd = uBand - yi;
      float k1 = smoothstep(0.0, 140.0, dd), k2 = smoothstep(170.0, 560.0, dd);
      vec3 col = mix(grey, vec3(0.06, 0.68, 0.88), k1);
      col = mix(col, vec3(0.015, 0.028, 0.055), k2);
      float amt = a * fade * (1.0 - 0.66 * s);
      vec3 bg = vec3(${BG_COLOR.join(',')});
      float vig = 1.0 - 0.55 * pow(length(vUv - 0.5) * 1.25, 2.0);
      gl_FragColor = vec4(mix(bg * vig, col, amt), 1.0);
    }
  `;

  // 4. Ambient Dust Particles
  const Zm = `
    attribute float aSeed;
    uniform float uTime, uPx;
    varying float vA;
    void main() {
      vec3 p = position;
      p.x += sin(uTime * 0.11 + aSeed * 40.0) * 38.0 + sin(uTime * 0.05 + aSeed * 9.0) * 20.0;
      p.y += mod(uTime * (5.0 + aSeed * 9.0) + aSeed * 900.0, 1100.0) - 550.0 + sin(uTime * 0.2 + aSeed * 20.0) * 14.0;
      vA = (0.35 + 0.65 * abs(sin(uTime * 0.4 + aSeed * 30.0))) * 0.5;
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      gl_PointSize = uPx * (1.2 + 2.2 * aSeed);
    }
  `;

  const Jm = `
    varying float vA;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      float s = smoothstep(1.0, 0.0, d);
      gl_FragColor = vec4(vec3(0.08, 0.76, 0.96), s * s * vA * 0.7);
    }
  `;

  // 5. Noise Grain Layer
  const noiseVS = `
    void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
  `;
  const noiseFS = `
    uniform float uTime;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      float n = h(gl_FragCoord.xy + floor(uTime * 24.0) * 17.31);
      gl_FragColor = vec4(vec3(step(0.5, n)), 0.075 * abs(n - 0.5) * 2.0);
    }
  `;

  // Binary Dot Decoder
  function decodeDots(buffer) {
    const dv = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const magic = String.fromCharCode(...buffer.slice(0, 4));
    if (magic !== 'DOT1') throw new Error('Invalid dot file header: ' + magic);

    const count = dv.getUint32(4, true);
    const bMin = [8, 12, 16].map(o => dv.getFloat32(o, true));
    const bMax = [20, 24, 28].map(o => dv.getFloat32(o, true));
    let offset = 32;

    const u16Pos = new Uint16Array(buffer.buffer.slice(buffer.byteOffset + offset, buffer.byteOffset + offset + count * 6));
    offset += count * 6;

    const i8Norm = new Int8Array(buffer.buffer.slice(buffer.byteOffset + offset, buffer.byteOffset + offset + count * 3));
    offset += count * 3;

    const u8Rnd = buffer.subarray(offset, offset + count);
    offset += count;

    const u8Br = buffer.subarray(offset, offset + count);

    const pos = new Float32Array(count * 3);
    const nor = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    const br = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3]     = bMin[0] + (u16Pos[i * 3] / 65535) * (bMax[0] - bMin[0]);
      pos[i * 3 + 1] = -(bMin[1] + (u16Pos[i * 3 + 1] / 65535) * (bMax[1] - bMin[1]));
      pos[i * 3 + 2] = bMin[2] + (u16Pos[i * 3 + 2] / 65535) * (bMax[2] - bMin[2]);

      nor[i * 3]     = i8Norm[i * 3] / 127;
      nor[i * 3 + 1] = -i8Norm[i * 3 + 1] / 127;
      nor[i * 3 + 2] = i8Norm[i * 3 + 2] / 127;

      rnd[i] = u8Rnd[i] / 255;
      br[i]  = u8Br[i] / 255;
    }

    return { count, pos, nor, rnd, br };
  }

  // Asset Loader
  const loadProgress = { dots: 0, photo: 0, font: 0 };
  function updateProgress() {
    const total = ASSET_SIZES.dots + ASSET_SIZES.photo + ASSET_SIZES.font;
    const loaded = Math.min(loadProgress.dots, ASSET_SIZES.dots) +
                   Math.min(loadProgress.photo, ASSET_SIZES.photo) +
                   Math.min(loadProgress.font, ASSET_SIZES.font);
    const pct = Math.min(100, Math.floor((loaded / total) * 100));

    const pctEl = document.getElementById('pct');
    const ringEl = document.getElementById('ringfg');
    if (pctEl) pctEl.textContent = String(pct);
    if (ringEl) {
      const circ = 2 * Math.PI * 54;
      ringEl.style.strokeDashoffset = String(circ * (1 - pct / 100));
    }
  }

  async function decodeBase64Asset(key) {
    const ya = window.__ASSETS;
    if (!ya || !ya[key]) throw new Error('No embedded asset for ' + key);
    const c = ya[key].data;
    const l = new Uint8Array(Math.floor(c.length * 3 / 4) - (c.endsWith("==") ? 2 : c.endsWith("=") ? 1 : 0));
    const h = 4 * 24576;
    let m = 0;
    for (let u = 0; u < c.length; u += h) {
      const p = atob(c.slice(u, u + h));
      for (let _ = 0; _ < p.length; _++) l[m++] = p.charCodeAt(_);
      loadProgress[key] = m * (ASSET_SIZES[key] / l.length);
      updateProgress();
      await new Promise(_ => setTimeout(_, 0));
    }
    loadProgress[key] = ASSET_SIZES[key];
    updateProgress();
    return l;
  }

  async function fetchAsset(key) {
    // If opened via file:// protocol and embedded fallback is present, use fallback
    if (window.location.protocol === 'file:' && window.__ASSETS && window.__ASSETS[key]) {
      return decodeBase64Asset(key);
    }

    const path = ASSET_PATHS[key];
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error(`HTTP ${res.status} loading ${path}`);

      const len = +res.headers.get('content-length') || ASSET_SIZES[key];
      ASSET_SIZES[key] = len;

      const reader = res.body.getReader();
      const chunks = [];
      let received = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;
        loadProgress[key] = received;
        updateProgress();
      }

      const out = new Uint8Array(received);
      let pos = 0;
      for (const chunk of chunks) {
        out.set(chunk, pos);
        pos += chunk.length;
      }
      loadProgress[key] = Math.max(received, len);
      updateProgress();
      return out;
    } catch (err) {
      console.warn(`Fetch failed for ${path}, attempting embedded base64 fallback:`, err);
      if (window.__ASSETS && window.__ASSETS[key]) {
        return decodeBase64Asset(key);
      }
      throw err;
    }
  }

  async function loadAllAssets() {
    const [dotsBytes, photoBytes, fontBytes] = await Promise.all([
      fetchAsset('dots'),
      fetchAsset('photo'),
      fetchAsset('font')
    ]);

    // Load Anton Font
    try {
      const fontFace = new FontFace('Anton', fontBytes.buffer.slice(fontBytes.byteOffset, fontBytes.byteOffset + fontBytes.byteLength));
      await fontFace.load();
      document.fonts.add(fontFace);
    } catch (e) {
      console.warn('Font Anton loading warning:', e);
    }

    // Load Cutout Image
    const photoBlob = new Blob([photoBytes], { type: 'image/png' });
    const img = new Image();
    img.src = URL.createObjectURL(photoBlob);
    await img.decode();

    return { dotsBytes, img };
  }

  // Initialize WebGL Application
  async function init() {
    const canvas = document.getElementById('c');
    if (!canvas) {
      console.error('Canvas #c not found.');
      return;
    }

    let assets;
    try {
      assets = await loadAllAssets();
    } catch (err) {
      console.error('Error loading 3D assets:', err);
      const pctEl = document.getElementById('pct');
      if (pctEl) pctEl.textContent = '!';
      return;
    }

    const decoded = decodeDots(assets.dotsBytes);

    // Renderer
    const renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    renderer.outputColorSpace = ColorSpaceSRGBLinear;
    renderer.setClearColor(new Color(...BG_COLOR), 1);

    // Camera & Scene
    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, -3000, 3000);
    camera.position.z = 1000;

    // Photo texture
    const photoTexture = new Texture(assets.img);
    photoTexture.needsUpdate = true;
    photoTexture.colorSpace = ColorSpaceEmpty;
    photoTexture.minFilter = LinearFilter;
    photoTexture.generateMipmaps = false;
    photoTexture.premultiplyAlpha = false;

    // Uniforms
    const uniforms = {
      uTime: { value: 0 },
      uFly: { value: -1 },
      uYaw: { value: 0 },
      uPitch: { value: 0 },
      uBand: { value: -1000 },
      uBandOn: { value: 0 },
      uRev: { value: -1000 },
      uCursorOn: { value: 0 },
      uPx: { value: 1 },
      uRingR: { value: 70 },
      uRingC: { value: new Vector2(PHOTO_CX, TARGET_CAM_Y) },
      uCursor: { value: new Vector3(0, 0, 0) },
      uPhoto: { value: photoTexture }
    };

    // Background Typographic Quad
    const textCanvas = document.createElement('canvas');
    const textTex = new CanvasTexture(textCanvas);
    textTex.colorSpace = ColorSpaceEmpty;

    const bgUniforms = {
      uText: { value: textTex },
      uPhoto: { value: photoTexture },
      uRes: { value: new Vector2(1, 1) },
      uS: { value: 1 },
      uBand: { value: -1000 },
      uTop: { value: 0 },
      uBot: { value: 1 }
    };

    const bgQuad = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        vertexShader: qm,
        fragmentShader: Ym,
        uniforms: bgUniforms,
        depthTest: false,
        depthWrite: false
      })
    );
    bgQuad.frustumCulled = false;
    bgQuad.renderOrder = 0;
    scene.add(bgQuad);

    // Photo Cutout Plane (Mesh)
    const photoMesh = new Mesh(
      new PlaneGeometry(PHOTO_W, PHOTO_H),
      new ShaderMaterial({
        vertexShader: Wm,
        fragmentShader: Xm,
        uniforms: {
          uTex: { value: photoTexture },
          uRev: uniforms.uRev
        },
        transparent: true,
        depthTest: false,
        depthWrite: false
      })
    );
    photoMesh.position.set(PHOTO_W / 2, -PHOTO_H / 2, -10);
    photoMesh.renderOrder = 1;
    scene.add(photoMesh);

    // Floating Dust Particles
    const dustCount = 280;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeed = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3]     = PHOTO_CX + (Math.random() - 0.5) * 2200;
      dustPos[i * 3 + 1] = -420 + (Math.random() - 0.5) * 360;
      dustPos[i * 3 + 2] = 0;
      dustSeed[i]        = Math.random();
    }
    const dustGeo = new BufferGeometry();
    dustGeo.setAttribute('position', new BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('aSeed', new BufferAttribute(dustSeed, 1));

    const dustPoints = new Points(
      dustGeo,
      new ShaderMaterial({
        vertexShader: Zm,
        fragmentShader: Jm,
        uniforms: {
          uTime: uniforms.uTime,
          uPx: uniforms.uPx
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: AdditiveBlending
      })
    );
    dustPoints.frustumCulled = false;
    dustPoints.renderOrder = 2;
    scene.add(dustPoints);

    // 3D Head Point Cloud
    const headGeo = new BufferGeometry();
    headGeo.setAttribute('position', new BufferAttribute(decoded.pos, 3));
    headGeo.setAttribute('aNormal', new BufferAttribute(decoded.nor, 3));
    headGeo.setAttribute('aRand', new BufferAttribute(decoded.rnd, 1));
    headGeo.setAttribute('aBright', new BufferAttribute(decoded.br, 1));

    const headPoints = new Points(
      headGeo,
      new ShaderMaterial({
        vertexShader: Vm,
        fragmentShader: Hm,
        uniforms: uniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: AdditiveBlending
      })
    );
    headPoints.frustumCulled = false;
    headPoints.renderOrder = 3;
    scene.add(headPoints);

    // Subtle Noise Grain Overlay
    const noiseQuad = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        vertexShader: noiseVS,
        fragmentShader: noiseFS,
        uniforms: { uTime: uniforms.uTime },
        transparent: true,
        depthTest: false,
        depthWrite: false
      })
    );
    noiseQuad.frustumCulled = false;
    noiseQuad.renderOrder = 4;
    scene.add(noiseQuad);

    // Viewport Sizing & Projection
    let viewW = 1, viewH = 1, dpr = 1, scale = 1;
    function renderBgText() {
      const currentTitle = bgTitles[currentTitleIdx];
      const tw = Math.round(viewW * Math.min(dpr, 1.5));
      const th = Math.round(viewH * Math.min(dpr, 1.5));
      textCanvas.width = tw;
      textCanvas.height = th;

      const ctx = textCanvas.getContext('2d');
      ctx.clearRect(0, 0, tw, th);
      ctx.font = '200px Anton, sans-serif';

      const metrics = ctx.measureText(currentTitle);
      const fontSize = 200 * (tw * 0.98) / metrics.width;
      ctx.font = `${fontSize}px Anton, sans-serif`;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255, 255, 255, ${bgTextAlpha})`;

      const ascent = ctx.measureText(currentTitle).actualBoundingBoxAscent || (fontSize * 0.8);
      const textY = (th * 0.5) + (ascent / 2);
      ctx.fillText(currentTitle, tw / 2, textY);
      textTex.needsUpdate = true;

      const topPx = (textY - ascent) / (th / viewH);
      const botPx = textY / (th / viewH);
      bgUniforms.uTop.value = topPx + (botPx - topPx) * 0.1;
      bgUniforms.uBot.value = botPx + (botPx - topPx) * 0.04;
    }

    function onResize() {
      const container = canvas.parentElement || document.body;
      viewW = container.clientWidth || window.innerWidth;
      viewH = container.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      renderer.setPixelRatio(dpr);
      renderer.setSize(viewW, viewH, false);

      scale = (SCALE_MUL * viewH) / PHOTO_H;
      const camW = viewW / scale;
      const camH = viewH / scale;

      camera.left = -camW / 2;
      camera.right = camW / 2;
      camera.top = camH / 2;
      camera.bottom = -camH / 2;
      camera.updateProjectionMatrix();
      
      // Center directly on head pivot so face is brought down and centered cleanly
      camera.position.set(PHOTO_CX, TARGET_CAM_Y, 1000);

      uniforms.uPx.value = scale * dpr;
      uniforms.uRingC.value.set(PHOTO_CX, TARGET_CAM_Y);
      uniforms.uRingR.value = 72 / scale;

      bgUniforms.uRes.value.set(viewW, viewH);
      bgUniforms.uS.value = scale;

      renderBgText();
    }

    onResize();
    window.addEventListener('resize', onResize);

    // Glow element
    const glowEl = document.getElementById('glow');

    // Pointer events on canvas for 360° rotation & hover light
    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      autoSpin = false;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    });

    window.addEventListener('pointermove', (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      isCursorOver = true;

      if (isDragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        startX = e.clientX;
        startY = e.clientY;

        // 360-degree rotation sensitivity
        const deltaYaw = (dx / Math.min(viewW, 800)) * Math.PI * 2.2;
        const deltaPitch = -(dy / Math.min(viewH, 800)) * Math.PI * 1.5;

        dragYaw += deltaYaw;
        dragPitch += deltaPitch;

        // Clamp pitch to prevent unnatural flip
        dragPitch = Math.max(-Math.PI * 0.38, Math.min(Math.PI * 0.38, dragPitch));

        velYaw = deltaYaw * 0.5;
        velPitch = deltaPitch * 0.5;
      }
    });

    window.addEventListener('pointerup', (e) => {
      isDragging = false;
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    });

    window.addEventListener('pointercancel', () => {
      isDragging = false;
    });

    canvas.addEventListener('pointerenter', () => {
      isCursorOver = true;
    });

    canvas.addEventListener('pointerleave', () => {
      if (!isDragging) {
        isCursorOver = false;
      }
    });

    // Immediately initialize fly-in so the 3D dotted head is already assembled on the homepage
    const initTime = performance.now() / 1000 + 0.15;
    let flyStart = initTime;
    let bandStart = initTime + FLY_DELAY + FLY_TIME - 0.2;
    hasFlyStarted = true;
    let revealState = {
      mode: 'idle', // 'idle' | 'turn' | 'in' | 'out'
      t: 0,
      revealed: false,
      p: 0
    };

    const easeQuad = (s) => (s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2);
    const easeCustom = (s) => 0.55 * s + 0.45 * easeQuad(s);
    const clampVal = (v, min, max) => Math.min(max, Math.max(min, v));
    const lerpVal = (a, b, t) => a + (b - a) * t;

    function triggerFlyIn() {
      if (hasFlyStarted) return;
      hasFlyStarted = true;
      const now = performance.now() / 1000 + 0.1;
      flyStart = now;
      bandStart = now + FLY_DELAY + FLY_TIME - 0.2;
      notifyState();
    }

    function toggleReveal() {
      if (!isReady) return;
      if (revealState.mode !== 'idle') return;

      if (revealState.revealed) {
        revealState.mode = 'out';
        revealState.t = 0;
        revealState.p = 1;
      } else {
        revealState.mode = 'turn';
        revealState.t = 0;
      }
      notifyState();
    }

    // Animation Loop
    let lastTime = performance.now() / 1000;

    function animate(currentTimeMs) {
      const nowSec = currentTimeMs / 1000;
      const dt = Math.min(0.25, nowSec - lastTime);
      lastTime = nowSec;

      uniforms.uTime.value = nowSec;

      // Dynamic Title cycling every 5.5s
      bgTitleTimer += dt;
      if (bgTitleTimer > 5.5) {
        bgTitleTimer = 0;
        currentTitleIdx = (currentTitleIdx + 1) % bgTitles.length;
        renderBgText();
      }

      // Fly-in progress
      if (flyStart >= 0) {
        uniforms.uFly.value = nowSec - flyStart;
      }

      // Initial band sweep
      if (bandStart >= 0 && revealState.mode === 'idle' && !revealState.revealed) {
        const sweepProgress = clampVal((nowSec - bandStart) / BAND_TIME, 0, 1);
        uniforms.uBand.value = lerpVal(-60, 1000, easeQuad(sweepProgress));
        uniforms.uBandOn.value = sweepProgress > 0 && sweepProgress < 1 ? 1 : 0;
      }

      // Mark ready once fly-in completes
      if (flyStart >= 0 && (nowSec - flyStart) > (FLY_DELAY + FLY_TIME)) {
        if (!isReady) {
          isReady = true;
          notifyState();
        }
      }

      // Auto-spin turntable
      if (autoSpin) {
        dragYaw += autoSpinSpeed;
      } else if (!isDragging) {
        // Inertia damping
        dragYaw += velYaw;
        dragPitch += velPitch;
        velYaw *= 0.92;
        velPitch *= 0.92;
      }

      // Reveal Mode Transitions
      if (revealState.mode === 'turn') {
        revealState.t += dt;
        if (revealState.t >= TURN_DURATION && Math.abs(curYaw) < 0.03 && Math.abs(curPitch) < 0.02) {
          revealState.mode = 'in';
          revealState.t = 0;
          revealState.p = 0;
        }
      } else if (revealState.mode === 'in') {
        revealState.t += dt;
        revealState.p = clampVal(revealState.t / REVEAL_DURATION, 0, 1);
        if (revealState.p >= 1) {
          revealState.mode = 'idle';
          revealState.revealed = true;
          isRevealed = true;
          notifyState();
        }
      } else if (revealState.mode === 'out') {
        revealState.t += dt;
        revealState.p = clampVal(1 - revealState.t / REVEAL_DURATION, 0, 1);
        if (revealState.p <= 0) {
          revealState.mode = 'idle';
          revealState.revealed = false;
          isRevealed = false;
          notifyState();
        }
      }

      // Update Halftone & Photo Plane Uniforms
      if (revealState.mode === 'in' || revealState.mode === 'out' || revealState.revealed) {
        const revPos = lerpVal(REV_MIN, REV_MAX, easeCustom(revealState.p));
        uniforms.uRev.value = revealState.p <= 0 ? -1000 : revPos;
        bgUniforms.uBand.value = uniforms.uRev.value;
        uniforms.uBand.value = revPos;
        uniforms.uBandOn.value = (revealState.mode === 'in' || revealState.mode === 'out') ? 1 : 0;
      } else {
        uniforms.uRev.value = -1000;
        bgUniforms.uBand.value = -1000;
      }

      // Compute Target Yaw & Pitch
      const isIdleUnrevealed = revealState.mode === 'idle' && !revealState.revealed;
      let targetY = 0;
      let targetP = 0;
      let targetHighlight = 0;

      if (Math.abs(dragYaw) > 0.005 || Math.abs(dragPitch) > 0.005 || isDragging || autoSpin) {
        // User is actively rotating or auto-spinning 360°
        targetY = dragYaw;
        targetP = dragPitch;
        targetHighlight = isCursorOver ? 1 : 0.35;
      } else if (isIdleUnrevealed && isReady) {
        if (!isCursorOver) {
          // Ambient gentle breathing drift
          targetY = MAX_YAW_HOVER * 0.35 * Math.sin(nowSec * 0.55);
          targetP = MAX_PITCH_HOVER * 0.3 * Math.sin(nowSec * 0.37 + 1.0);
          targetHighlight = 0;
        } else {
          // Subtle hover parallax
          const centerX = viewW / 2;
          const centerY = (PIVOT[1] - 160) * scale;
          targetY = clampVal((smoothX - centerX) / (viewW * 0.42), -1, 1) * MAX_YAW_HOVER;
          targetP = clampVal(-(smoothY - centerY) / (viewH * 0.5), -1, 1) * MAX_PITCH_HOVER;
          targetHighlight = 1;
        }
      }

      // Easing interpolation for smooth fluid motion
      const easeSpeed = 1 - Math.exp(-dt * (revealState.mode === 'turn' ? 4.5 : 4.0));
      curYaw += (targetY - curYaw) * easeSpeed;
      curPitch += (targetP - curPitch) * easeSpeed;

      // Pointer smoothing
      cursorHighlight += (targetHighlight - cursorHighlight) * (1 - Math.exp(-dt * 6.0));
      smoothX += (pointerX - smoothX) * (1 - Math.exp(-dt * 14.0));
      smoothY += (pointerY - smoothY) * (1 - Math.exp(-dt * 14.0));

      // Apply to 3D Head Point Cloud
      uniforms.uYaw.value = curYaw;
      uniforms.uPitch.value = curPitch;
      uniforms.uCursorOn.value = cursorHighlight;
      uniforms.uCursor.value.set(
        PHOTO_CX + (smoothX - viewW / 2) / scale,
        -(viewH / scale / 2) - (smoothY - viewH / 2) / scale,
        0
      );

      // Apply 3D Perspective Rotation to Revealed Photo Mesh
      if (revealState.revealed || revealState.mode === 'in' || revealState.mode === 'out') {
        photoMesh.rotation.y = curYaw * 0.35;
        photoMesh.rotation.x = -curPitch * 0.35;
        photoMesh.position.x = (PHOTO_W / 2) + Math.sin(curYaw) * 35.0;
        photoMesh.position.y = (-PHOTO_H / 2) + Math.sin(curPitch) * 22.0;
      }

      // Update Cursor Glow Orb
      if (glowEl) {
        glowEl.style.opacity = String(cursorHighlight * 0.85);
        glowEl.style.transform = `translate(${smoothX}px, ${smoothY}px) translate(-50%, -50%)`;
      }

      // Render Scene
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }

    // Dismiss Preloader
    requestAnimationFrame(animate);
    await new Promise((r) => setTimeout(r, 300));
    const loaderEl = document.getElementById('loader');
    if (loaderEl) loaderEl.classList.add('gone');

    // Public Controller Interface
    window.Portrait3D = {
      isReady: () => isReady,
      hasFlyStarted: () => hasFlyStarted,
      isRevealed: () => isRevealed,
      isAutoSpin: () => autoSpin,
      startFlyIn: () => triggerFlyIn(),
      toggleReveal: () => toggleReveal(),
      reveal: () => {
        if (!isRevealed && revealState.mode === 'idle') toggleReveal();
      },
      backToDots: () => {
        if (isRevealed && revealState.mode === 'idle') toggleReveal();
      },
      toggleAutoSpin: (enable) => {
        if (typeof enable === 'boolean') {
          autoSpin = enable;
        } else {
          autoSpin = !autoSpin;
        }
        notifyState();
        return autoSpin;
      },
      resetAngle: () => {
        dragYaw = 0;
        dragPitch = 0;
        velYaw = 0;
        velPitch = 0;
        autoSpin = false;
        notifyState();
      },
      rotateBy: (dy, dp) => {
        dragYaw += dy;
        dragPitch += dp;
        notifyState();
      },
      onStateChange: (fn) => {
        if (typeof fn === 'function') {
          stateListeners.push(fn);
          // Initial notify
          fn({
            isReady,
            hasFlyStarted,
            isRevealed,
            autoSpin,
            dragYaw,
            dragPitch
          });
        }
      }
    };

    // Auto-trigger assemble after preloader closes if user hasn't clicked yet
    setTimeout(() => {
      // If user hasn't clicked particle yet after 1.2s, let prompt pulse
    }, 1200);
  }

  // Bootstrap when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
