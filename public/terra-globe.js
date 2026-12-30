(() => {
  "use strict";

  const DEG2RAD = Math.PI / 180;
  const TEXTURE_URL = "/assets/earth-night.jpg";
  const FOCAL = 2.65;
  const REST_DIST = 3.15;
  const REST_PROJ_RADIUS = FOCAL / Math.sqrt(REST_DIST * REST_DIST - 1.0);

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
    uniform float u_scale;
    uniform float u_camDist;
    uniform mat3 u_rotMat;
    uniform vec3 u_targetDir;
    uniform float u_flight;
    uniform float u_time;
    uniform float u_texReady;
    uniform sampler2D u_tex;

    const float PI = 3.14159265359;
    const float TWO_PI = 6.28318530718;
    const float FOCAL = 2.65;

    void main() {
      vec2 p = (gl_FragCoord.xy - u_center) / max(1.0, u_scale);
      vec3 ro = vec3(0.0, 0.0, u_camDist);
      vec3 rd = normalize(vec3(p, -FOCAL));

      // Ray-unit-sphere intersection (sphere centered at origin, radius 1.0)
      float b = dot(ro, rd);
      float c = dot(ro, ro) - 1.0;
      float disc = b * b - c;

      // Sunlit crescent from right / slightly upper-front
      vec3 sunDir = normalize(vec3(0.92, 0.14, 0.22));

      // Miss: render soft atmospheric outer crescent fading cleanly to #000000
      if (disc < 0.0) {
        float closestDist = sqrt(max(0.0, dot(ro, ro) - b * b));
        float dOut = max(0.0, closestDist - 1.0);
        vec3 outerPos = ro + rd * (-b);
        vec3 outerN = normalize(outerPos);
        float outerSun = smoothstep(-0.22, 0.86, dot(outerN, sunDir));
        float halo = exp(-dOut * 22.0);
        vec3 outerCol = vec3(0.30, 0.54, 0.90) * halo * outerSun * 0.48;
        outerCol += vec3(0.06, 0.12, 0.24) * exp(-dOut * 34.0) * 0.18;
        gl_FragColor = vec4(outerCol, 1.0);
        return;
      }

      float sqrtDisc = sqrt(disc);
      float hitT = -b - sqrtDisc;
      vec3 hitPos = ro + rd * hitT;
      vec3 n = normalize(hitPos);

      // Rotate camera-space surface normal into Earth-fixed coordinates via SLERP matrix
      vec3 ep = normalize(u_rotMat * n);

      float lon = atan(ep.x, ep.z);
      float lat = asin(clamp(ep.y, -1.0, 1.0));
      vec2 uv = vec2(
        fract(0.5 + lon / TWO_PI),
        clamp(0.5 - lat / PI, 0.001, 0.999)
      );

      vec3 tex = texture2D(u_tex, uv).rgb * u_texReady;

      // Color grading: deep nocturnal navy Earth + warm golden city lights
      float lum = max(tex.r, max(tex.g, tex.b));
      float landMask = smoothstep(0.015, 0.22, tex.b * 0.65 + tex.g * 0.35 + tex.r * 0.15);
      float city = smoothstep(0.12, 0.86, lum);

      vec3 baseOcean = vec3(0.006, 0.015, 0.050);
      vec3 baseLand = vec3(0.026, 0.060, 0.152);
      vec3 base = mix(baseOcean, baseLand, landMask);
      base += vec3(0.020, 0.042, 0.098) * smoothstep(0.03, 0.32, lum);

      vec3 warmLight = mix(vec3(1.0, 0.72, 0.28), vec3(1.0, 0.94, 0.74), city);
      vec3 lights = warmLight * pow(city, 1.12) * (1.58 + 0.22 * u_flight);

      // Directional limb shading (right softly lit, left melts into space)
      float shade = 0.56 + 0.44 * smoothstep(-0.68, 0.78, dot(n, sunDir));
      vec3 col = base * shade + lights * (0.78 + 0.22 * shade);

      // True Fresnel atmospheric rim glow on sunlit right crescent
      float viewDot = max(dot(n, -rd), 0.0);
      float rim = 1.0 - viewDot;
      float sunRim = smoothstep(-0.18, 0.84, dot(n, sunDir));
      vec3 atmo = vec3(0.42, 0.66, 0.96) * pow(rim, 3.0) * sunRim * 1.28
                + vec3(0.86, 0.94, 1.00) * pow(rim, 9.5) * sunRim * 1.40;
      vec3 shadowRim = vec3(0.09, 0.19, 0.40) * pow(rim, 4.4) * 0.34;
      col += atmo + shadowRim;

      // Active-region pinpoint beacon + breathing pulse ring (softly dims mid-flight)
      float ang = acos(clamp(dot(ep, normalize(u_targetDir)), -1.0, 1.0));
      float dotGlow = smoothstep(0.025, 0.005, ang);
      float pulseT = fract(u_time * 0.42);
      float pulseR = mix(0.018, 0.075, pulseT);
      float pulseRing = smoothstep(0.009, 0.0, abs(ang - pulseR)) * (1.0 - pulseT) * 0.60;
      float beaconFade = 1.0 - 0.55 * u_flight;
      col += vec3(0.96, 0.87, 0.62) * (dotGlow * 0.88 + pulseRing) * beaconFade;

      // Smooth anti-aliased sphere edge against outer halo
      float edgeMask = smoothstep(0.0, 0.018, sqrtDisc);
      float outerSunEdge = smoothstep(-0.22, 0.86, dot(n, sunDir));
      vec3 edgeHalo = vec3(0.30, 0.54, 0.90) * outerSunEdge * 0.48
                    + vec3(0.06, 0.12, 0.24) * 0.18;
      col = mix(edgeHalo, col, edgeMask);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // ==================== Quaternion & Matrix Math ====================

  function latLonToVec3(latDeg, lonDeg) {
    const lat = latDeg * DEG2RAD;
    const lon = lonDeg * DEG2RAD;
    const cl = Math.cos(lat);
    return [cl * Math.sin(lon), Math.sin(lat), cl * Math.cos(lon)];
  }

  // Returns unit quaternion matching M = Ry(lon) * Rx(lat), mapping camera (0,0,1) -> lat/lon surface normal
  function quatFromLatLon(latDeg, lonDeg) {
    const lat = latDeg * DEG2RAD;
    const lon = lonDeg * DEG2RAD;
    const cl = Math.cos(lat);
    const sl = Math.sin(lat);
    const co = Math.cos(lon);
    const so = Math.sin(lon);

    // Row-major entries of M = Ry(lon) * Rx(lat)
    const m00 = co;
    const m01 = -so * sl;
    const m02 = so * cl;
    const m10 = 0;
    const m11 = cl;
    const m12 = sl;
    const m20 = -so;
    const m21 = -co * sl;
    const m22 = co * cl;

    const trace = m00 + m11 + m22;
    let x, y, z, w;
    if (trace > 0) {
      const s = 0.5 / Math.sqrt(trace + 1.0);
      w = 0.25 / s;
      x = (m21 - m12) * s;
      y = (m02 - m20) * s;
      z = (m10 - m01) * s;
    } else if (m00 > m11 && m00 > m22) {
      const s = 2.0 * Math.sqrt(1.0 + m00 - m11 - m22);
      w = (m21 - m12) / s;
      x = 0.25 * s;
      y = (m01 + m10) / s;
      z = (m02 + m20) / s;
    } else if (m11 > m22) {
      const s = 2.0 * Math.sqrt(1.0 + m11 - m00 - m22);
      w = (m02 - m20) / s;
      x = (m01 + m10) / s;
      y = 0.25 * s;
      z = (m12 + m21) / s;
    } else {
      const s = 2.0 * Math.sqrt(1.0 + m22 - m00 - m11);
      w = (m10 - m01) / s;
      x = (m02 + m20) / s;
      y = (m12 + m21) / s;
      z = 0.25 * s;
    }

    const len = Math.hypot(x, y, z, w) || 1;
    return [x / len, y / len, z / len, w / len];
  }

  function quatMul(a, b) {
    return [
      a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
      a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
      a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
    ];
  }

  function quatDot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  }

  function quatSlerp(a, b, t) {
    let bx = b[0], by = b[1], bz = b[2], bw = b[3];
    let dot = quatDot(a, b);
    if (dot < 0) {
      dot = -dot;
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    }
    if (dot > 0.9995) {
      const rx = a[0] + t * (bx - a[0]);
      const ry = a[1] + t * (by - a[1]);
      const rz = a[2] + t * (bz - a[2]);
      const rw = a[3] + t * (bw - a[3]);
      const l = Math.hypot(rx, ry, rz, rw) || 1;
      return [rx / l, ry / l, rz / l, rw / l];
    }
    const theta0 = Math.acos(Math.min(1, dot));
    const sinTheta0 = Math.sin(theta0);
    const theta = theta0 * t;
    const s0 = Math.sin(theta0 - theta) / sinTheta0;
    const s1 = Math.sin(theta) / sinTheta0;
    return [
      s0 * a[0] + s1 * bx,
      s0 * a[1] + s1 * by,
      s0 * a[2] + s1 * bz,
      s0 * a[3] + s1 * bw,
    ];
  }

  // Returns column-major Float32Array(9) for WebGL uniformMatrix3fv
  function quatToMat3(q, out) {
    const x = q[0], y = q[1], z = q[2], w = q[3];
    const xx = x * x, yy = y * y, zz = z * z;
    const xy = x * y, xz = x * z, yz = y * z;
    const wx = w * x, wy = w * y, wz = w * z;

    // Column 0
    out[0] = 1 - 2 * (yy + zz);
    out[1] = 2 * (xy + wz);
    out[2] = 2 * (xz - wy);
    // Column 1
    out[3] = 2 * (xy - wz);
    out[4] = 1 - 2 * (xx + zz);
    out[5] = 2 * (yz + wx);
    // Column 2
    out[6] = 2 * (xz + wy);
    out[7] = 2 * (yz - wx);
    out[8] = 1 - 2 * (xx + yy);
    return out;
  }

  function easeInOutQuint(t) {
    return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
  }

  // ==================== State ====================

  let canvas = null;
  let gl = null;
  let ctx2d = null;
  let program = null;
  let earthTexture = null;
  let uniforms = {};
  let texReady = 0;

  let curQuat = quatFromLatLon(REGION_COORDS.cn.lat, REGION_COORDS.cn.lon);
  let targetQuat = curQuat.slice();
  let startQuat = curQuat.slice();
  let targetDir = latLonToVec3(REGION_COORDS.cn.lat, REGION_COORDS.cn.lon);
  let rotMatBuf = new Float32Array(9);

  let animStartTime = -1; // -1 latches on next RAF frame so DOM churn never eats opening frames
  let animDuration = 1600;
  let animAngleRad = 0;
  let animating = false;

  let rafId = null;
  let initialized = false;
  let hidden = false;
  let startClock = performance.now();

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
      earthTexture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, earthTexture);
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
    let camDist = REST_DIST;
    let flightBell = 0;

    if (animating) {
      if (animStartTime < 0) animStartTime = now;
      const t = Math.min(1, (now - animStartTime) / Math.max(1, animDuration));
      const e = easeInOutQuint(t);
      curQuat = quatSlerp(startQuat, targetQuat, e);

      // Google Earth-style orbital pull-back and smooth zoom-in landing
      flightBell = Math.sin(Math.PI * t);
      const lift = 0.72 * Math.min(1, animAngleRad / 1.4);
      camDist = REST_DIST + lift * flightBell;

      if (t >= 1) {
        animating = false;
        curQuat = targetQuat.slice();
        camDist = REST_DIST;
        flightBell = 0;
      }
    }

    // Gentle orbital micro-sway when idle
    let renderQuat = curQuat;
    if (!animating) {
      const swayLon = Math.sin(elapsedSec * 0.34) * 1.0 * DEG2RAD;
      const swayLat = Math.cos(elapsedSec * 0.25) * 0.4 * DEG2RAD;
      const qSway = quatMul(
        [0, Math.sin(swayLon * 0.5), 0, Math.cos(swayLon * 0.5)],
        [Math.sin(swayLat * 0.5), 0, 0, Math.cos(swayLat * 0.5)]
      );
      renderQuat = quatMul(curQuat, qSway);
    }

    if (gl && program) {
      const w = canvas.width;
      const h = canvas.height;
      const isDesktop = window.innerWidth > 900;
      const cx = isDesktop ? w * 0.64 : w * 0.5;
      const cy = isDesktop ? h * 0.52 : h * 0.64;
      const targetRadiusPx = isDesktop
        ? Math.min(w * 0.40, h * 0.43)
        : Math.min(w * 0.46, h * 0.36);
      const scale = targetRadiusPx / REST_PROJ_RADIUS;

      quatToMat3(renderQuat, rotMatBuf);

      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);

      if (earthTexture) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, earthTexture);
        gl.uniform1i(uniforms.tex, 0);
      }

      gl.uniform2f(uniforms.res, w, h);
      gl.uniform2f(uniforms.center, cx, cy);
      gl.uniform1f(uniforms.scale, scale);
      gl.uniform1f(uniforms.camDist, camDist);
      gl.uniformMatrix3fv(uniforms.rotMat, false, rotMatBuf);
      gl.uniform3f(uniforms.targetDir, targetDir[0], targetDir[1], targetDir[2]);
      gl.uniform1f(uniforms.flight, flightBell);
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
      scale: gl.getUniformLocation(program, "u_scale"),
      camDist: gl.getUniformLocation(program, "u_camDist"),
      rotMat: gl.getUniformLocation(program, "u_rotMat"),
      targetDir: gl.getUniformLocation(program, "u_targetDir"),
      flight: gl.getUniformLocation(program, "u_flight"),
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
    const nextQuat = quatFromLatLon(coord.lat, coord.lon);
    targetDir = latLonToVec3(coord.lat, coord.lon);

    if (instant) {
      curQuat = nextQuat.slice();
      targetQuat = nextQuat.slice();
      animating = false;
      return;
    }

    const dot = Math.min(1, Math.abs(quatDot(curQuat, nextQuat)));
    const angleRad = 2 * Math.acos(dot);

    startQuat = curQuat.slice();
    targetQuat = nextQuat.slice();
    animAngleRad = angleRad;

    if (angleRad < 0.005) {
      curQuat = nextQuat.slice();
      animating = false;
      return;
    }

    // Silky Google-Earth-style flight duration: 1350ms to 2100ms
    animDuration = Math.min(2100, Math.max(1350, 1150 + angleRad * 380));
    animStartTime = -1;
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
