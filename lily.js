/* ============================================================================
   FOR ITISHREE — 3D TYPOGRAPHIC WHITE LILY (22,000 WORDS IN 120 LANGUAGES)
   ============================================================================ */

(function () {
  "use strict";

  const LANGS = window.LILY_LANGUAGES || [{ lang: "English", text: "I love Itishree" }];
  const LILY_MUSIC_FILE = "kaun-tujhe.mp3";
  const TOTAL_SENTENCES = 22000;
  const ATLAS_COLS = 8;
  const ATLAS_ROWS = 16; // 128 slots >= 120 languages
  const TILE_W = 320;
  const TILE_H = 112;
  const DEFAULT_ZOOM = 3.25;
  const MIN_ZOOM = 0.55;
  const MAX_ZOOM = 5.6;

  /* --------------------------------------------------------------------------
     1. BUILD FONT TEXTURE ATLAS FOR ALL 120 LANGUAGES
     -------------------------------------------------------------------------- */
  function createLanguageAtlas(langs) {
    const canvas = document.createElement("canvas");
    canvas.width = ATLAS_COLS * TILE_W;
    canvas.height = ATLAS_ROWS * TILE_H;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";

    langs.forEach((entry, idx) => {
      if (idx >= ATLAS_COLS * ATLAS_ROWS) return;
      const col = idx % ATLAS_COLS;
      const row = Math.floor(idx / ATLAS_COLS);
      const cx = col * TILE_W + TILE_W * 0.5;
      const cy = row * TILE_H + TILE_H * 0.5;

      let fontSize = 40;
      const maxTextWidth = TILE_W - 26;
      ctx.font = `500 ${fontSize}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;
      let measured = ctx.measureText(entry.text).width;

      while (measured > maxTextWidth && fontSize > 17) {
        fontSize -= 2;
        ctx.font = `500 ${fontSize}px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;
        measured = ctx.measureText(entry.text).width;
      }

      ctx.fillText(entry.text, cx, cy);
    });

    return canvas;
  }

  /* --------------------------------------------------------------------------
     2. GENERATE 22,000 PARAMETRIC 3D WHITE LILY COORDINATES
     -------------------------------------------------------------------------- */
  function generateLilyData(count, langCount) {
    const scatterPos = new Float32Array(count * 3);
    const budPos = new Float32Array(count * 3);
    const bloomPos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const meta = new Float32Array(count * 4); // [tileIndex, scale, stemThreshold, partKind]

    let ptr = 0;

    function pushWord(bx, by, bz, x, y, z, r, g, b, scale, stemT, partKind) {
      if (ptr >= count) return;
      const i3 = ptr * 3;
      const i4 = ptr * 4;

      // Scattered 3D constellation coordinates before converging into the lily
      const sAng = Math.random() * Math.PI * 2;
      const sPhi = Math.acos(2 * Math.random() - 1);
      const sRad = 2.0 + Math.random() * 4.4;
      scatterPos[i3] = Math.sin(sPhi) * Math.cos(sAng) * sRad;
      scatterPos[i3 + 1] = Math.cos(sPhi) * sRad * 0.72;
      scatterPos[i3 + 2] = Math.sin(sPhi) * Math.sin(sAng) * sRad;

      budPos[i3] = bx;
      budPos[i3 + 1] = by;
      budPos[i3 + 2] = bz;

      bloomPos[i3] = x;
      bloomPos[i3 + 1] = y;
      bloomPos[i3 + 2] = z;

      colors[i3] = r;
      colors[i3 + 1] = g;
      colors[i3 + 2] = b;

      meta[i4] = Math.floor(Math.random() * langCount);
      meta[i4 + 1] = scale;
      meta[i4 + 2] = stemT;
      meta[i4 + 3] = partKind; // 0: stem, 1: leaf, 2: petal, 3: stamen/pistil

      ptr += 1;
    }

    const stemCenter = (t) => ({
      x: 0.065 * Math.sin(t * Math.PI * 0.95),
      y: -1.62 + t * 1.84,
      z: 0.04 * Math.cos(t * Math.PI * 0.8),
    });

    // A) Curved Emerald Stem (~2,100 words)
    const stemCount = 2100;
    for (let i = 0; i < stemCount; i++) {
      const t = Math.random();
      const c = stemCenter(t);
      const angle = Math.random() * Math.PI * 2;
      const rad = (0.044 - 0.008 * t) * (0.72 + 0.28 * Math.random());

      const x = c.x + Math.cos(angle) * rad;
      const y = c.y;
      const z = c.z + Math.sin(angle) * rad;

      const mix = 0.25 + 0.65 * t;
      const r = 0.22 + 0.14 * mix;
      const g = 0.48 + 0.24 * mix;
      const b = 0.31 + 0.12 * mix;

      pushWord(x, y, z, x, y, z, r, g, b, 0.056 + Math.random() * 0.025, t * 0.95, 0);
    }

    // B) 3 Lanceolate Lily Leaves (~3,300 words)
    const leafSpecs = [
      { stemT: 0.26, azim: 0.55, len: 0.98, droop: 0.42 },
      { stemT: 0.45, azim: 2.65, len: 0.9, droop: 0.36 },
      { stemT: 0.64, azim: 4.75, len: 0.82, droop: 0.28 },
    ];
    const wordsPerLeaf = 1100;

    leafSpecs.forEach((leaf) => {
      const base = stemCenter(leaf.stemT);
      const cosA = Math.cos(leaf.azim);
      const sinA = Math.sin(leaf.azim);

      for (let i = 0; i < wordsPerLeaf; i++) {
        // Slight bias along edges and central rib for crisp botanical leaf definition
        const u = Math.pow(Math.random(), 0.85);
        const rawV = Math.random() * 2 - 1;
        const v = i % 4 === 0 ? Math.sign(rawV) * (0.78 + 0.22 * Math.random()) : rawV;

        const widthProfile = 0.145 * Math.sin(Math.PI * Math.pow(u, 0.72));
        const localSide = v * widthProfile;
        const forward = u * leaf.len;
        const archY = 0.24 * Math.sin(u * Math.PI * 0.85) - leaf.droop * Math.pow(u, 1.75);
        const creaseY = 0.025 * Math.abs(v);

        const lx = forward;
        const lz = localSide;
        const ly = archY + creaseY;

        const wx = base.x + lx * cosA - lz * sinA;
        const wz = base.z + lx * sinA + lz * cosA;
        const wy = base.y + ly;

        const tipGlow = 0.16 * u;
        const rib = 1 - Math.abs(v);
        const r = 0.24 + tipGlow + rib * 0.08;
        const g = 0.55 + tipGlow * 0.9 + rib * 0.12;
        const b = 0.35 + tipGlow * 0.7;

        pushWord(
          wx,
          wy,
          wz,
          wx,
          wy,
          wz,
          r,
          g,
          b,
          0.064 + Math.random() * 0.026,
          leaf.stemT + u * 0.32,
          1
        );
      }
    });

    // C) 6 Pointed Recurved White Lily Petals (2 Whorls x 3 Petals = ~15,000 words)
    const top = stemCenter(1.0);
    const petalConfigs = [];
    for (let k = 0; k < 3; k++) {
      petalConfigs.push({
        angle: (k * Math.PI * 2) / 3,
        outer: true,
        maxW: 0.31,
        len: 1.24,
        lift: 0.68,
        curl: 0.52,
        baseOffsetY: 0.0,
      });
    }
    for (let k = 0; k < 3; k++) {
      petalConfigs.push({
        angle: (k * Math.PI * 2) / 3 + Math.PI / 3,
        outer: false,
        maxW: 0.36,
        len: 1.2,
        lift: 0.75,
        curl: 0.44,
        baseOffsetY: 0.03,
      });
    }

    const wordsPerPetal = 2500;
    petalConfigs.forEach((p, pIdx) => {
      const cosP = Math.cos(p.angle);
      const sinP = Math.sin(p.angle);

      for (let i = 0; i < wordsPerPetal; i++) {
        const u = Math.pow(Math.random(), 0.92);
        let v = Math.random() * 2 - 1;
        // Emphasize petal veins & outer rim so the lily silhouette reads super sharply
        if (i % 5 === 0) {
          v = Math.sign(v || 1) * (0.86 + 0.14 * Math.random());
        } else if (i % 7 === 0) {
          v = (Math.random() - 0.5) * 0.18;
        }

        // Lily petal width: narrow trumpet throat flaring wide, then tapering to pointed apex
        const widthEnv = p.maxW * Math.sin(Math.PI * Math.pow(u, 0.7)) * (1 - 0.14 * u * u);
        const side = v * widthEnv;
        const wavyEdge = 0.024 * Math.sin(u * 13.5) * v * v;

        // 1) Closed Bud Coordinate (tightly clasped vertical teardrop)
        const budR = 0.032 + 0.17 * Math.sin(Math.PI * Math.pow(u, 0.85)) + (p.outer ? 0.015 : 0);
        const budY = top.y + p.baseOffsetY + u * 0.84;
        const budSide = side * 0.42;

        const bx = top.x + budR * cosP - budSide * sinP;
        const bz = top.z + budR * sinP + budSide * cosP;
        const by = budY;

        // 2) Full Bloom Coordinate (chalice trumpet flaring outward & recurving backward at tip)
        const flareR = 0.05 + p.len * Math.pow(u, 1.08);
        const cupArch = p.lift * Math.sin(u * Math.PI * 0.64);
        const recurveDrop = p.curl * Math.pow(Math.max(0, u - 0.5), 1.68);
        const transverseCup = 0.065 * (1 - 0.35 * u) * (1 - v * v);

        const bloomY = top.y + p.baseOffsetY + cupArch - recurveDrop + transverseCup + wavyEdge;
        const wx = top.x + flareR * cosP - side * sinP;
        const wz = top.z + flareR * sinP + side * cosP;

        // White lily color gradient: soft chartreuse throat -> crisp luminous snow white -> pearl blush tip
        let r, g, b;
        if (u < 0.22) {
          const k = u / 0.22;
          r = 0.78 + 0.21 * k;
          g = 0.89 + 0.1 * k;
          b = 0.68 + 0.31 * k;
        } else if (u > 0.84) {
          const k = (u - 0.84) / 0.16;
          r = 0.99;
          g = 0.99 - 0.06 * k;
          b = 0.99 - 0.08 * k;
        } else {
          // Subtle midrib warmth
          const vein = 1 - Math.min(1, Math.abs(v) * 4);
          r = 0.97 + 0.03 * (1 - vein);
          g = 0.98 + 0.02 * (1 - vein);
          b = 0.96 + 0.04 * (1 - vein);
        }

        const scale = 0.052 + Math.random() * 0.028;
        pushWord(bx, by, bz, wx, bloomY, wz, r, g, b, scale, 0.96 + pIdx * 0.006, 2);
      }
    });

    // D) 6 Arched Golden-Tipped Stamens + Central Pistil (remaining words)
    const remaining = count - ptr;
    const pistilCount = Math.floor(remaining * 0.22);
    const stamenCount = remaining - pistilCount;

    // Central Pistil
    for (let i = 0; i < pistilCount; i++) {
      const u = Math.random();
      const ang = Math.random() * Math.PI * 2;
      const rad = u > 0.88 ? 0.035 * Math.random() : 0.014 * Math.random();
      const x = top.x + Math.cos(ang) * rad;
      const z = top.z + Math.sin(ang) * rad;
      const y = top.y + 0.04 + u * 0.62;
      pushWord(
        x,
        y * 0.92,
        z,
        x,
        y,
        z,
        0.78,
        0.9,
        0.68,
        0.046 + Math.random() * 0.018,
        0.95,
        3
      );
    }

    // 6 Stamens with Golden Pollen Anthers
    for (let i = 0; i < stamenCount; i++) {
      const sIdx = i % 6;
      const ang = (sIdx * Math.PI * 2) / 6 + Math.PI / 6;
      const cosS = Math.cos(ang);
      const sinS = Math.sin(ang);

      const u = Math.random();
      const isAnther = u > 0.82;

      const bRad = 0.035 * u;
      const bx = top.x + bRad * cosS;
      const bz = top.z + bRad * sinS;
      const by = top.y + 0.04 + u * 0.56;

      const archOut = 0.28 * Math.pow(u, 1.35);
      const wx = top.x + archOut * cosS + (isAnther ? (Math.random() - 0.5) * 0.05 : 0);
      const wz = top.z + archOut * sinS + (isAnther ? (Math.random() - 0.5) * 0.05 : 0);
      const wy = top.y + 0.04 + 0.58 * Math.sin(u * Math.PI * 0.55) + (isAnther ? (Math.random() - 0.5) * 0.025 : 0);

      // Golden-amber anther vs pale ivory-sage filament
      const r = isAnther ? 0.96 : 0.86;
      const g = isAnther ? 0.72 : 0.92;
      const b = isAnther ? 0.28 : 0.78;

      pushWord(
        bx,
        by,
        bz,
        wx,
        wy,
        wz,
        r,
        g,
        b,
        isAnther ? 0.058 : 0.042,
        0.98,
        3
      );
    }

    return { count: ptr, scatterPos, budPos, bloomPos, colors, meta };
  }

  /* --------------------------------------------------------------------------
     3. WEBGL2 INSTANCED TYPOGRAPHIC RENDERER
     -------------------------------------------------------------------------- */
  class LilyWebGLRenderer {
    constructor(canvas, atlasCanvas, lilyData) {
      this.canvas = canvas;
      this.data = lilyData;
      this.gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
      if (!this.gl) {
        throw new Error("WebGL2 unavailable");
      }

      this.rotY = 0.35;
      this.rotX = 0.28;
      this.zoom = DEFAULT_ZOOM;
      this.targetZoom = DEFAULT_ZOOM;
      this.gatherAmount = 0;
      this.stemGrowth = 0;
      this.bloomAmount = 0;
      this.quoteGlow = 0;

      this.initShaders();
      this.initBuffers();
      this.initTexture(atlasCanvas);
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    initShaders() {
      const gl = this.gl;

      const vsSource = `#version 300 es
        precision highp float;

        in vec2 aCorner;
        in vec3 aScatterPos;
        in vec3 aBudPos;
        in vec3 aBloomPos;
        in vec3 aColor;
        in vec4 aMeta; // [tileIndex, scale, stemT, partKind]

        uniform float uTime;
        uniform float uGather;
        uniform float uStemGrowth;
        uniform float uBloom;
        uniform float uQuoteGlow;
        uniform float uRotY;
        uniform float uRotX;
        uniform float uZoom;
        uniform float uFocusY;
        uniform float uAspect;
        uniform float uFov;
        uniform float uCols;
        uniform float uRows;

        out vec2 vUv;
        out vec3 vColor;
        out float vAlpha;

        void main() {
          float tileIdx = aMeta.x;
          float wordScale = aMeta.y;
          float stemT = aMeta.z;
          float partKind = aMeta.w;

          // Smooth convergence from scattered galaxy -> formed flower
          float gatherDelay = clamp(stemT * 0.22 + fract(tileIdx * 0.37) * 0.16, 0.0, 0.42);
          float gT = clamp((uGather - gatherDelay) / (1.0 - gatherDelay), 0.0, 1.0);
          float gEase = gT * gT * (3.0 - 2.0 * gT);

          // Vortex swirl as phrases fly together
          float swirlAng = (1.0 - gEase) * (2.6 + fract(tileIdx * 0.19) * 1.4);
          float swC = cos(swirlAng), swS = sin(swirlAng);
          vec3 swirledScatter = vec3(
            aScatterPos.x * swC - aScatterPos.z * swS,
            aScatterPos.y,
            aScatterPos.x * swS + aScatterPos.z * swC
          );

          // Stem & leaf visibility stays glowing during gather, sharpens during stem
          float growthVis = 1.0;
          if (partKind < 1.5) {
            growthVis = mix(0.75, 1.0, smoothstep(stemT - 0.12, stemT + 0.04, uStemGrowth));
          } else {
            growthVis = mix(0.75, 1.0, smoothstep(0.05, 0.45, uStemGrowth));
          }

          // Smooth bud -> bloom unfurl
          float bloomT = clamp((uBloom - (partKind == 2.0 ? 0.0 : 0.15)) / 0.85, 0.0, 1.0);
          float easedBloom = bloomT * bloomT * (3.0 - 2.0 * bloomT);
          vec3 formedPos = mix(aBudPos, aBloomPos, easedBloom);
          vec3 pos = mix(swirledScatter, formedPos, gEase);

          // Gentle botanical breeze sway
          float swayAmt = max(0.0, (pos.y + 1.5)) * 0.024 * gEase;
          pos.x += sin(uTime * 1.15 + pos.y * 1.4 + tileIdx * 0.13) * swayAmt;
          pos.z += cos(uTime * 0.95 + pos.x * 1.6 + tileIdx * 0.07) * swayAmt * 0.7;

          // Shift vertically toward flower head smoothly as user zooms in
          pos.y += uFocusY * gEase;

          // Orbit rotation (Y then X)
          float cy = cos(uRotY), sy = sin(uRotY);
          vec3 p1 = vec3(pos.x * cy - pos.z * sy, pos.y, pos.x * sy + pos.z * cy);

          float cx = cos(uRotX), sx = sin(uRotX);
          vec3 viewPos = vec3(p1.x, p1.y * cx - p1.z * sx, p1.y * sx + p1.z * cx);

          viewPos.z -= uZoom;

          // Fade cleanly before passing behind the camera lens
          float nearFade = smoothstep(0.08, 0.34, -viewPos.z);

          // Camera-facing billboard quad scaled by tile aspect (320 / 112)
          float aspectScale = 2.857;
          float sizeBoost = mix(1.25, 1.0, gEase);
          vec2 offset = vec2(aCorner.x * wordScale * aspectScale, aCorner.y * wordScale) * sizeBoost;
          viewPos.xy += offset * growthVis;

          vec4 clipPos = vec4(
            (viewPos.x * uFov) / uAspect,
            viewPos.y * uFov,
            -viewPos.z * 0.12,
            max(0.06, -viewPos.z)
          );
          gl_Position = clipPos;

          // Tile UV inside 8x16 language atlas
          float col = mod(tileIdx, uCols);
          float row = floor(tileIdx / uCols);
          vec2 quadUv = vec2(aCorner.x + 0.5, 0.5 - aCorner.y);
          vUv = vec2((col + quadUv.x) / uCols, (row + quadUv.y) / uRows);

          // Quote-phase golden pulse
          vec3 tint = mix(aColor, aColor * vec3(1.04, 1.0, 0.92), uQuoteGlow * 0.45);
          vColor = tint;

          float baseAlpha = partKind == 2.0 ? 0.34 : (partKind == 3.0 ? 0.58 : 0.52);
          float macroBoost = smoothstep(2.2, 0.65, uZoom) * 0.24;
          float depthFade = clamp(1.25 - (-viewPos.z - uZoom) * 0.18, 0.42, 1.12);
          vAlpha = (baseAlpha + macroBoost) * growthVis * depthFade * nearFade;
        }
      `;

      const fsSource = `#version 300 es
        precision highp float;

        in vec2 vUv;
        in vec3 vColor;
        in float vAlpha;

        uniform sampler2D uAtlas;

        out vec4 outColor;

        void main() {
          vec4 tex = texture(uAtlas, vUv);
          float alpha = tex.a * vAlpha;
          if (alpha < 0.015) discard;
          outColor = vec4(vColor * alpha, alpha);
        }
      `;

      const compile = (type, src) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(shader));
        }
        return shader;
      };

      const program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, vsSource));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fsSource));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program));
      }

      this.program = program;
      gl.useProgram(program);

      this.uniforms = {
        uTime: gl.getUniformLocation(program, "uTime"),
        uGather: gl.getUniformLocation(program, "uGather"),
        uStemGrowth: gl.getUniformLocation(program, "uStemGrowth"),
        uBloom: gl.getUniformLocation(program, "uBloom"),
        uQuoteGlow: gl.getUniformLocation(program, "uQuoteGlow"),
        uRotY: gl.getUniformLocation(program, "uRotY"),
        uRotX: gl.getUniformLocation(program, "uRotX"),
        uZoom: gl.getUniformLocation(program, "uZoom"),
        uFocusY: gl.getUniformLocation(program, "uFocusY"),
        uAspect: gl.getUniformLocation(program, "uAspect"),
        uFov: gl.getUniformLocation(program, "uFov"),
        uCols: gl.getUniformLocation(program, "uCols"),
        uRows: gl.getUniformLocation(program, "uRows"),
      };
    }

    initBuffers() {
      const gl = this.gl;
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);

      // Quad corners
      const quad = new Float32Array([
        -0.5, -0.5,
         0.5, -0.5,
         0.5,  0.5,
        -0.5, -0.5,
         0.5,  0.5,
        -0.5,  0.5,
      ]);
      const quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
      const locCorner = gl.getAttribLocation(this.program, "aCorner");
      gl.enableVertexAttribArray(locCorner);
      gl.vertexAttribPointer(locCorner, 2, gl.FLOAT, false, 0, 0);

      const bindInstanced = (name, array, size) => {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, array, gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(this.program, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(loc, 1);
      };

      bindInstanced("aScatterPos", this.data.scatterPos, 3);
      bindInstanced("aBudPos", this.data.budPos, 3);
      bindInstanced("aBloomPos", this.data.bloomPos, 3);
      bindInstanced("aColor", this.data.colors, 3);
      bindInstanced("aMeta", this.data.meta, 4);

      gl.bindVertexArray(null);
    }

    initTexture(atlasCanvas) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const aniso =
        gl.getExtension("EXT_texture_filter_anisotropic") ||
        gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
      if (aniso) {
        const maxAniso = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
        gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxAniso));
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }

    render(timeSec) {
      const gl = this.gl;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE); // luminous typographic light accumulation

      gl.useProgram(this.program);
      gl.bindVertexArray(this.vao);

      const aspect = this.canvas.width / Math.max(1, this.canvas.height);
      const fov = aspect < 0.85 ? 1.75 * (aspect / 0.85) : 1.75;
      const zoomClose = Math.max(0, Math.min(1, (DEFAULT_ZOOM - this.zoom) / (DEFAULT_ZOOM - MIN_ZOOM)));
      const focusY = 0.28 - 0.82 * zoomClose;

      gl.uniform1f(this.uniforms.uTime, timeSec);
      gl.uniform1f(this.uniforms.uGather, this.gatherAmount);
      gl.uniform1f(this.uniforms.uStemGrowth, this.stemGrowth);
      gl.uniform1f(this.uniforms.uBloom, this.bloomAmount);
      gl.uniform1f(this.uniforms.uQuoteGlow, this.quoteGlow);
      gl.uniform1f(this.uniforms.uRotY, this.rotY);
      gl.uniform1f(this.uniforms.uRotX, this.rotX);
      gl.uniform1f(this.uniforms.uZoom, this.zoom);
      gl.uniform1f(this.uniforms.uFocusY, focusY);
      gl.uniform1f(this.uniforms.uAspect, aspect);
      gl.uniform1f(this.uniforms.uFov, fov);
      gl.uniform1f(this.uniforms.uCols, ATLAS_COLS);
      gl.uniform1f(this.uniforms.uRows, ATLAS_ROWS);

      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, this.data.count);
    }
  }

  /* --------------------------------------------------------------------------
     4. CANVAS2D FALLBACK (if WebGL2 is unavailable)
     -------------------------------------------------------------------------- */
  class LilyCanvas2DFallback {
    constructor(canvas, lilyData) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.data = lilyData;
      this.rotY = 0.35;
      this.rotX = 0.28;
      this.zoom = DEFAULT_ZOOM;
      this.targetZoom = DEFAULT_ZOOM;
      this.gatherAmount = 0;
      this.stemGrowth = 0;
      this.bloomAmount = 0;
      this.quoteGlow = 0;
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      this.canvas.width = window.innerWidth * dpr;
      this.canvas.height = window.innerHeight * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    render() {
      const ctx = this.ctx;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const cy = Math.cos(this.rotY);
      const sy = Math.sin(this.rotY);
      const cx = Math.cos(this.rotX);
      const sx = Math.sin(this.rotX);
      const scaleF = Math.min(w, h) * 0.48;

      ctx.font = '10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = "center";

      // Sample every 6th point for smooth 2D fallback performance
      for (let i = 0; i < this.data.count; i += 6) {
        const i3 = i * 3;
        const sx = this.data.scatterPos[i3];
        const sy = this.data.scatterPos[i3 + 1];
        const sz = this.data.scatterPos[i3 + 2];

        const bx = this.data.budPos[i3];
        const by = this.data.budPos[i3 + 1];
        const bz = this.data.budPos[i3 + 2];

        const fx = this.data.bloomPos[i3];
        const fy = this.data.bloomPos[i3 + 1];
        const fz = this.data.bloomPos[i3 + 2];

        const zoomClose = Math.max(0, Math.min(1, (DEFAULT_ZOOM - this.zoom) / (DEFAULT_ZOOM - MIN_ZOOM)));
        const focusY = 0.28 - 0.82 * zoomClose;
        const tx = bx + (fx - bx) * this.bloomAmount;
        const ty = by + (fy - by) * this.bloomAmount + focusY;
        const tz = bz + (fz - bz) * this.bloomAmount;
        const x = sx + (tx - sx) * this.gatherAmount;
        const y = sy + (ty - sy) * this.gatherAmount;
        const z = sz + (tz - sz) * this.gatherAmount;

        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx - this.zoom;

        const persp = scaleF / Math.max(0.5, -z2);
        const px = w * 0.5 + x1 * persp;
        const py = h * 0.5 - y2 * persp;

        const r = Math.round(this.data.colors[i3] * 255);
        const g = Math.round(this.data.colors[i3 + 1] * 255);
        const b = Math.round(this.data.colors[i3 + 2] * 255);
        const lang = LANGS[this.data.meta[i * 4] % LANGS.length];

        ctx.fillStyle = `rgba(${r},${g},${b},0.48)`;
        ctx.fillText(lang.text, px, py);
      }
    }
  }

  /* --------------------------------------------------------------------------
     5. BOOT, PHASE TIMELINE & INTERACTIONS
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("lily-canvas");
    const sentencesEl = document.getElementById("hud-sentences");
    const languagesEl = document.getElementById("hud-languages");
    const langTotalEl = document.getElementById("hud-lang-total");
    const spotlightLang = document.getElementById("spotlight-lang");
    const spotlightText = document.getElementById("spotlight-text");
    const phaseBtns = Array.from(document.querySelectorAll(".phase-btn"));
    const replayBtn = document.getElementById("lily-replay-btn");
    const musicBtn = document.getElementById("lily-music-btn");
    const zoomInBtn = document.getElementById("zoom-in-btn");
    const zoomOutBtn = document.getElementById("zoom-out-btn");
    const zoomResetBtn = document.getElementById("zoom-reset-btn");
    const entryOverlay = document.getElementById("lily-entry");
    const enterBtn = document.getElementById("lily-enter-btn");

    langTotalEl.textContent = `/ ${LANGS.length}`;

    const atlasCanvas = createLanguageAtlas(LANGS);
    const lilyData = generateLilyData(TOTAL_SENTENCES, LANGS.length);

    let renderer;
    try {
      renderer = new LilyWebGLRenderer(canvas, atlasCanvas, lilyData);
    } catch (_) {
      renderer = new LilyCanvas2DFallback(canvas, lilyData);
    }

    // Background music playback: Kaun Tujhe (auto-starts if allowed, or on first tap)
    const audioEl = new Audio(encodeURI(LILY_MUSIC_FILE));
    audioEl.loop = true;
    audioEl.volume = 0.55;
    let musicPlaying = false;
    let userPaused = false;
    let audioFailed = false;

    audioEl.addEventListener("error", () => {
      audioFailed = true;
      musicBtn.style.display = "none";
    });

    function updateMusicUI() {
      if (musicPlaying) {
        musicBtn.textContent = "Kaun Tujhe: On ♪";
        musicBtn.classList.add("is-active");
      } else if (userPaused) {
        musicBtn.textContent = "Kaun Tujhe: Off";
        musicBtn.classList.remove("is-active");
      } else {
        musicBtn.textContent = "Play Kaun Tujhe ♪";
        musicBtn.classList.remove("is-active");
      }
    }

    function startMusic() {
      if (audioFailed || musicPlaying || userPaused) return;
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            musicPlaying = true;
            updateMusicUI();
          })
          .catch(() => {
            updateMusicUI();
          });
      }
    }

    startMusic();

    const unlockOnGesture = (e) => {
      if (e.target && e.target.closest && e.target.closest("#lily-music-btn")) return;
      if (!musicPlaying && !userPaused && !audioFailed) {
        startMusic();
      }
    };
    document.addEventListener("pointerdown", unlockOnGesture);
    document.addEventListener("keydown", unlockOnGesture);

    musicBtn.addEventListener("click", () => {
      if (audioFailed) return;
      if (musicPlaying) {
        audioEl.pause();
        musicPlaying = false;
        userPaused = true;
        updateMusicUI();
      } else {
        userPaused = false;
        startMusic();
      }
    });

    // Phase timeline state
    const PHASE_TARGETS = {
      gather: { gather: 1.0, stem: 0.72, bloom: 0.0, quote: 0.0 },
      bud: { gather: 1.0, stem: 0.94, bloom: 0.0, quote: 0.0 },
      stem: { gather: 1.0, stem: 1.0, bloom: 0.14, quote: 0.0 },
      bloom: { gather: 1.0, stem: 1.0, bloom: 1.0, quote: 0.65 },
    };

    let hasEntered = !entryOverlay;
    let autoTimeline = true;
    let timelineStart = performance.now();
    let activePhase = "gather";

    function enterLilyExperience() {
      if (hasEntered) return;
      hasEntered = true;
      userPaused = false;
      startMusic();
      timelineStart = performance.now();
      autoTimeline = true;
      setPhase("gather", false);
      if (entryOverlay) {
        entryOverlay.classList.add("is-hidden");
        setTimeout(() => entryOverlay.remove(), 900);
      }
    }

    if (enterBtn) {
      enterBtn.addEventListener("click", enterLilyExperience);
    }

    document.addEventListener("keydown", (e) => {
      if (!hasEntered && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        enterLilyExperience();
      }
    });

    function setPhase(phase, manual = false) {
      activePhase = phase;
      if (manual) {
        autoTimeline = false;
        if (phase === "gather") {
          renderer.gatherAmount = 0;
          renderer.bloomAmount = 0;
          renderer.quoteGlow = 0;
        }
      }
      phaseBtns.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.phase === phase);
      });
    }

    phaseBtns.forEach((btn) => {
      btn.addEventListener("click", () => setPhase(btn.dataset.phase, true));
    });

    replayBtn.addEventListener("click", () => {
      autoTimeline = true;
      timelineStart = performance.now();
      renderer.gatherAmount = 0;
      renderer.stemGrowth = 0;
      renderer.bloomAmount = 0;
      renderer.quoteGlow = 0;
      setPhase("gather", false);
    });

    // Smooth Zoom Helpers & UI Buttons
    function setTargetZoom(nextZoom) {
      renderer.targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
    }

    function toggleMacroZoom() {
      const isMacro = renderer.targetZoom < 1.65;
      setTargetZoom(isMacro ? DEFAULT_ZOOM : 1.05);
    }

    if (zoomInBtn) {
      zoomInBtn.addEventListener("click", () => setTargetZoom(renderer.targetZoom * 0.78));
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener("click", () => setTargetZoom(renderer.targetZoom * 1.28));
    }
    if (zoomResetBtn) {
      zoomResetBtn.addEventListener("click", () => setTargetZoom(DEFAULT_ZOOM));
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "=" || e.key === "+") setTargetZoom(renderer.targetZoom * 0.82);
      if (e.key === "-" || e.key === "_") setTargetZoom(renderer.targetZoom * 1.22);
      if (e.key === "0") setTargetZoom(DEFAULT_ZOOM);
    });

    // Orbit Drag, Pinch, Double-Tap & Scroll Zoom Interaction
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velY = 0;
    let velX = 0;
    let lastPinchDist = 0;
    let lastTapTime = 0;

    canvas.addEventListener("dblclick", toggleMacroZoom);

    canvas.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerType === "touch") return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.006;
      velX = dy * 0.005;
      renderer.rotY += velY;
      renderer.rotX = Math.max(-0.55, Math.min(1.05, renderer.rotX + velX));
    });

    const endDrag = () => {
      dragging = false;
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    canvas.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          const now = performance.now();
          if (now - lastTapTime < 280) {
            toggleMacroZoom();
            lastTapTime = 0;
          } else {
            lastTapTime = now;
          }
          dragging = true;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
          dragging = false;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          lastPinchDist = Math.hypot(dx, dy);
        }
      },
      { passive: true }
    );

    canvas.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 1 && dragging) {
          const dx = e.touches[0].clientX - lastX;
          const dy = e.touches[0].clientY - lastY;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;
          velY = dx * 0.007;
          velX = dy * 0.0055;
          renderer.rotY += velY;
          renderer.rotX = Math.max(-0.55, Math.min(1.05, renderer.rotX + velX));
        } else if (e.touches.length === 2) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          if (lastPinchDist > 0 && dist > 0) {
            setTargetZoom(renderer.targetZoom * (lastPinchDist / dist));
          }
          lastPinchDist = dist;
        }
      },
      { passive: true }
    );

    canvas.addEventListener(
      "touchend",
      () => {
        dragging = false;
        lastPinchDist = 0;
      },
      { passive: true }
    );

    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = Math.exp(e.deltaY * 0.0012);
        setTargetZoom(renderer.targetZoom * factor);
      },
      { passive: false }
    );

    // Cycle live language spotlight every 1.4s
    let langTick = 0;
    setInterval(() => {
      langTick = (langTick + 1) % LANGS.length;
      const item = LANGS[langTick];
      spotlightLang.textContent = item.lang;
      spotlightText.textContent = item.text;
    }, 1400);

    // Animation loop (slow, unhurried flower formation)
    let lastTime = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (hasEntered) {
        if (autoTimeline) {
          const elapsed = (now - timelineStart) / 1000;
          if (elapsed < 5.2) {
            if (activePhase !== "gather") setPhase("gather", false);
          } else if (elapsed < 7.4) {
            if (activePhase !== "bud") setPhase("bud", false);
          } else if (elapsed < 9.6) {
            if (activePhase !== "stem") setPhase("stem", false);
          } else {
            if (activePhase !== "bloom") setPhase("bloom", false);
          }
        }

        const target = PHASE_TARGETS[activePhase];
        renderer.gatherAmount += (target.gather - renderer.gatherAmount) * Math.min(1, dt * 0.65);
        renderer.stemGrowth += (target.stem - renderer.stemGrowth) * Math.min(1, dt * 0.9);
        renderer.bloomAmount += (target.bloom - renderer.bloomAmount) * Math.min(1, dt * 0.55);
        renderer.quoteGlow += (target.quote - renderer.quoteGlow) * Math.min(1, dt * 0.8);
      }
      renderer.zoom += (renderer.targetZoom - renderer.zoom) * Math.min(1, dt * 9.0);

      if (zoomResetBtn) {
        const mag = (DEFAULT_ZOOM / Math.max(MIN_ZOOM, renderer.zoom)).toFixed(1);
        zoomResetBtn.textContent = `${mag}x`;
      }

      if (!dragging) {
        renderer.rotY += dt * 0.22 + velY;
        renderer.rotX = Math.max(-0.55, Math.min(1.05, renderer.rotX + velX));
        velY *= 0.92;
        velX *= 0.92;
      }

      // Live HUD telemetry progress
      const displayedSentences = Math.round(
        TOTAL_SENTENCES *
          Math.min(1, renderer.gatherAmount * 0.5 + renderer.stemGrowth * 0.2 + renderer.bloomAmount * 0.3)
      );
      const displayedLangs = Math.round(
        LANGS.length *
          Math.min(1, renderer.gatherAmount * 0.55 + renderer.stemGrowth * 0.2 + renderer.bloomAmount * 0.25)
      );
      sentencesEl.textContent = displayedSentences.toLocaleString();
      languagesEl.textContent = String(displayedLangs);

      renderer.render(now / 1000);
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  });
})();
