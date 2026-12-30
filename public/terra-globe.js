(() => {
  "use strict";

  const DEG2RAD = Math.PI / 180;
  const TEXTURE_URL = "/assets/earth-night.jpg";

  const REGION_COORDS = {
    cn: { lat: 35.0, lon: 108.0 },
    us: { lat: 39.0, lon: -98.0 },
    jp: { lat: 36.2, lon: 138.2 },
    tr: { lat: 39.0, lon: 35.2 },
    hk: { lat: 22.3, lon: 114.2 },
    de: { lat: 50.5, lon: 10.5 },
    gb: { lat: 54.0, lon: -2.0 },
    ua: { lat: 49.0, lon: 31.5 },
  };

  const VERT_SRC = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;

    uniform vec2 u_res;
    uniform vec2 u_center;
    uniform float u_radius;
    uniform float u_lat;
    uniform float u_lon;
    uniform float u_targetLat;
    uniform float u_targetLon;
    uniform float u_time;
    uniform float u_texReady;
    uniform sampler2D u_tex;

    const float PI = 3.14159265359;
    const float TWO_PI = 6.28318530718;

    void main() {
      vec2 p = (gl_FragCoord.xy - u_center) / max(1.0, u_radius);
      float r2 = dot(p, p);
      float r = sqrt(r2);

      // Sunlit crescent coming from right / slightly top-front (matches cosmic night-Earth look)
      vec3 sunDir = normalize(vec3(0.92, 0.14, 0.20));

      // Outside sphere: soft outer atmospheric crescent fading cleanly to pure #000000
      if (r2 > 1.0) {
        vec3 outerN = normalize(vec3(p, 0.0));
        float outerSun = smoothstep(-0.22, 0.85, dot(outerN, sunDir));
        float halo = exp(-(r - 1.0) * 24.0);
        vec3 outerColor = vec3(0.30, 0.52, 0.86) * halo * outerSun * 0.44;
        // Subtle cool night edge on shadow side
        outerColor += vec3(0.06, 0.12, 0.24) * exp(-(r - 1.0) * 34.0) * 0.16;
        gl_FragColor = vec4(outerColor, 1.0);
        return;
      }

      // Surface normal on visible hemisphere (+X East/Right, +Y North/Up, +Z Front)
      vec3 n = vec3(p.x, p.y, sqrt(max(0.0, 1.0 - r2)));

      // Rotate view normal into Earth-fixed coordinates: pitch by u_lat (X), yaw by u_lon (Y)
      float clat = cos(u_lat);
      float slat = sin(u_lat);
      float x1 = n.x;
      float y1 = n.y * clat + n.z * slat;
      float z1 = -n.y * slat + n.z * clat;

      float clon = cos(u_lon);
      float slon = sin(u_lon);
      float px = x1 * clon + z1 * slon;
      float py = y1;
      float pz = -x1 * slon + z1 * clon;

      // Equirectangular UV with manual fract wrap for universal WebGL1 NPOT compatibility
      float lon = atan(px, pz);
      float lat = asin(clamp(py, -1.0, 1.0));
      vec2 uv = vec2(
        fract(0.5 + lon / TWO_PI),
        clamp(0.5 - lat / PI, 0.001, 0.999)
      );

      vec3 tex = texture2D(u_tex, uv).rgb * u_texReady;

      // Color grade: deep midnight-blue Earth + warm golden city lights
      float lum = max(tex.r, max(tex.g, tex.b));
      float landMask = smoothstep(0.015, 0.22, tex.b * 0.65 + tex.g * 0.35 + tex.r * 0.15);
      float city = smoothstep(0.14, 0.88, lum);

      vec3 baseOcean = vec3(0.005, 0.013, 0.044);
      vec3 baseLand = vec3(0.022, 0.052, 0.135);
      vec3 base = mix(baseOcean, baseLand, landMask);

      // Add subtle faint blue texture variation so continents read softly even unlit
      base += vec3(0.018, 0.036, 0.088) * smoothstep(0.04, 0.35, lum);

      vec3 warmLight = mix(vec3(1.0, 0.72, 0.28), vec3(1.0, 0.93, 0.72), city);
      vec3 lights = warmLight * pow(city, 1.15) * 1.48;

      // Directional limb shading (right softly lit, left melts into dark space)
      float shade = 0.56 + 0.44 * smoothstep(-0.68, 0.78, dot(n, sunDir));
      vec3 col = base * shade + lights * (0.78 + 0.22 * shade);

      // Sharp crescent atmospheric rim on sunlit right edge
      float rim = 1.0 - max(n.z, 0.0);
      float sunRim = smoothstep(-0.18, 0.82, dot(n, sunDir));
      vec3 atmo = vec3(0.42, 0.66, 0.96) * pow(rim, 3.2) * sunRim * 1.25
                + vec3(0.86, 0.94, 1.00) * pow(rim, 10.0) * sunRim * 1.35;
      vec3 shadowRim = vec3(0.09, 0.19, 0.40) * pow(rim, 4.5) * 0.34;
      col += atmo + shadowRim;

      // Subtle active-region beacon (Google Earth focus pinpoint + breathing pulse ring)
      vec3 targetVec = vec3(
        cos(u_targetLat) * sin(u_targetLon),
        sin(u_targetLat),
        cos(u_targetLat) * cos(u_targetLon)
      );
      float ang = acos(clamp(dot(normalize(vec3(px, py, pz)), targetVec), -1.0, 1.0));
      float dotGlow = smoothstep(0.024, 0.005, ang);
      float pulseT = fract(u_time * 0.38);
      float pulseR = mix(0.018, 0.072, pulseT);
      float pulseRing = smoothstep(0.008, 0.0, abs(ang - pulseR)) * (1.0 - pulseT) * 0.55;
      col += vec3(0.95, 0.86, 0.62) * (dotGlow * 0.78 + pulseRing);

      // Anti-aliased outer sphere edge
      float edgeMask = smoothstep(1.0, 0.991, r);
      col *= edgeMask;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  let canvas = null;
  let gl = null;
  let ctx2d = null;
  let program = null;
  let uniforms = {};
  let texReady = 0;

  let curLat = REGION_COORDS.cn.lat;
  let curLon = REGION_COORDS.cn.lon;
  let targetLat = curLat;
  let targetLon = curLon;

  let animStartLat = curLat;
  let animStartLon = curLon;
  let animDeltaLon = 0;
  let animStartTime = 0;
  let animDuration = 0;
  let animating = false;

  let rafId = null;
  let initialized = false;
  let hidden = false;
  let startClock = performance.now();

  const reduceMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function shortestLonDelta(fromLon, toLon) {
    return ((((toLon - fromLon) % 360) + 540) % 360) - 180;
  }

  function normalizeLon(lon) {
    return ((((lon + 180) % 360) + 360) % 360) - 180;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function compileShader(context, type, src) {
    const shader = context.createShader(type);
    context.shaderSource(shader, src);
    context.compileShader(shader);
    if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
      console.warn("[TerraGlobe] Shader compile error:", context.getShaderInfoLog(shader));
      context.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (gl) {
      gl.viewport(0, 0, w, h);
    }
  }

  function loadTexture() {
    if (!gl) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!gl) return;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      // NPOT-safe parameters for universal WebGL1 GPU compatibility
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.uniform1i(uniforms.tex, 0);
      texReady = 1.0;
    };
    img.onerror = () => {
      console.warn("[TerraGlobe] Failed to load texture:", TEXTURE_URL);
    };
    img.src = TEXTURE_URL;
  }

  function renderFallback2D() {
    if (!ctx2d || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx2d.fillStyle = "#000000";
    ctx2d.fillRect(0, 0, w, h);
    const isDesktop = window.innerWidth > 900;
    const cx = isDesktop ? w * 0.64 : w * 0.5;
    const cy = isDesktop ? h * 0.52 : h * 0.62;
    const radius = Math.min(w * 0.4, h * 0.43);

    const grad = ctx2d.createRadialGradient(
      cx + radius * 0.55,
      cy - radius * 0.1,
      radius * 0.1,
      cx,
      cy,
      radius * 1.1
    );
    grad.addColorStop(0, "rgba(28, 62, 128, 0.35)");
    grad.addColorStop(0.75, "rgba(6, 15, 38, 0.92)");
    grad.addColorStop(0.96, "rgba(130, 175, 235, 0.45)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx2d.beginPath();
    ctx2d.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx2d.fillStyle = grad;
    ctx2d.fill();
  }

  function draw(now) {
    if (hidden) {
      rafId = null;
      return;
    }

    const elapsedSec = (now - startClock) * 0.001;

    if (animating) {
      const t = Math.min(1, (now - animStartTime) / Math.max(1, animDuration));
      const e = easeInOutCubic(t);
      curLat = animStartLat + (targetLat - animStartLat) * e;
      curLon = normalizeLon(animStartLon + animDeltaLon * e);
      if (t >= 1) {
        animating = false;
        curLat = targetLat;
        curLon = targetLon;
      }
    }

    // Subtle alive orbital micro-sway when idle (keeps selected region centered)
    const swayLon = reduceMotion() || animating ? 0 : Math.sin(elapsedSec * 0.34) * 1.2;
    const swayLat = reduceMotion() || animating ? 0 : Math.cos(elapsedSec * 0.25) * 0.45;

    if (gl && program) {
      const w = canvas.width;
      const h = canvas.height;
      const isDesktop = window.innerWidth > 900;
      const cx = isDesktop ? w * 0.64 : w * 0.5;
      // gl_FragCoord.y is bottom-up
      const cy = isDesktop ? h * 0.52 : h * 0.64;
      const radius = isDesktop
        ? Math.min(w * 0.40, h * 0.43)
        : Math.min(w * 0.46, h * 0.36);

      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);

      gl.uniform2f(uniforms.res, w, h);
      gl.uniform2f(uniforms.center, cx, cy);
      gl.uniform1f(uniforms.radius, radius);
      gl.uniform1f(uniforms.lat, (curLat + swayLat) * DEG2RAD);
      gl.uniform1f(uniforms.lon, (curLon + swayLon) * DEG2RAD);
      gl.uniform1f(uniforms.targetLat, targetLat * DEG2RAD);
      gl.uniform1f(uniforms.targetLon, targetLon * DEG2RAD);
      gl.uniform1f(uniforms.time, elapsedSec);
      gl.uniform1f(uniforms.texReady, texReady);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    } else if (ctx2d) {
      renderFallback2D();
    }

    rafId = requestAnimationFrame(draw);
  }

  function startLoop() {
    if (rafId == null && !hidden) {
      rafId = requestAnimationFrame(draw);
    }
  }

  function initWebGL() {
    const opts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" };
    gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts);
    if (!gl) {
      ctx2d = canvas.getContext("2d");
      return false;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      gl = null;
      ctx2d = canvas.getContext("2d");
      return false;
    }

    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("[TerraGlobe] Program link error:", gl.getProgramInfoLog(program));
      gl = null;
      ctx2d = canvas.getContext("2d");
      return false;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(program);
    uniforms = {
      res: gl.getUniformLocation(program, "u_res"),
      center: gl.getUniformLocation(program, "u_center"),
      radius: gl.getUniformLocation(program, "u_radius"),
      lat: gl.getUniformLocation(program, "u_lat"),
      lon: gl.getUniformLocation(program, "u_lon"),
      targetLat: gl.getUniformLocation(program, "u_targetLat"),
      targetLon: gl.getUniformLocation(program, "u_targetLon"),
      time: gl.getUniformLocation(program, "u_time"),
      texReady: gl.getUniformLocation(program, "u_texReady"),
      tex: gl.getUniformLocation(program, "u_tex"),
    };

    loadTexture();
    return true;
  }

  function focusRegion(regionCode, instant = false) {
    const code = String(regionCode || "cn").toLowerCase();
    const coord = REGION_COORDS[code] || REGION_COORDS.cn;

    if (instant || reduceMotion()) {
      curLat = coord.lat;
      curLon = coord.lon;
      targetLat = coord.lat;
      targetLon = coord.lon;
      animating = false;
      return;
    }

    const deltaLon = shortestLonDelta(curLon, coord.lon);
    const deltaLat = coord.lat - curLat;
    const dist = Math.hypot(deltaLon, deltaLat);

    targetLat = coord.lat;
    targetLon = coord.lon;

    if (dist < 0.15) {
      curLat = targetLat;
      curLon = targetLon;
      animating = false;
      return;
    }

    animStartLat = curLat;
    animStartLon = curLon;
    animDeltaLon = deltaLon;
    animStartTime = performance.now();
    // Scale flight duration smoothly between 900ms and 1650ms by spherical distance
    animDuration = Math.min(1650, Math.max(900, 720 + dist * 6.0));
    animating = true;
    startLoop();
  }

  function init(canvasId = "terraGlobeCanvas", initialRegion = "cn") {
    canvas = document.getElementById(canvasId);
    if (!canvas) return;
    if (initialized) {
      focusRegion(initialRegion, false);
      return;
    }
    initialized = true;

    resize();
    initWebGL();
    focusRegion(initialRegion, true);

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      hidden = document.hidden;
      if (!hidden) startLoop();
    });

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (rafId != null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    startLoop();
  }

  window.TerraGlobe = { init, focusRegion };
})();
