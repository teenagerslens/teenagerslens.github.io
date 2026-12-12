// Renders every page. Data comes from briefings.js (Editors' Daily 5) and store.js (Community Articles).
// Uses textContent only — never innerHTML with user data.
(function () {
  const S = window.TL;
  const page = document.body.dataset.page;
  const $ = id => document.getElementById(id);

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  const niceDate = iso => {
    const d = new Date(iso && iso.length === 10 ? iso + "T00:00:00" : iso);
    return isNaN(d) ? (iso || "") : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  const igBadge = () => el("span", "badge-ig", "Instagram pick");
  const sampleBadge = () => el("span", "badge-sample", "Sample");
  const byline = a => a.by_editor ? `${a.author_name} · Co-Editor-in-Chief` : `${a.author_name} · Grade ${a.author_grade}`;
  const fail = (mount, e) => { mount.replaceChildren(el("p", "error", e.message || String(e))); };

  function linkList(sources) {
    const p = el("p", "sources");
    p.append(el("span", "sources-label", "Sources: "));
    (sources || []).forEach((s, k) => {
      const href = S.safeUrl(s.url);
      const a = el(href ? "a" : "span", null, s.name || host(s.url));
      if (href) { a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; }
      if (k) p.append(" · ");
      p.append(a);
    });
    return p;
  }

  // ---------- Shared chrome: demo banner + account links ----------
  if (!S.LIVE) {
    const b = el("div", "demo-banner");
    b.append(el("strong", null, "DEMO"), " Accounts and articles are saved only in this browser. Editor test login: dohyun@demo.lens / demo1234");
    document.body.prepend(b);
  }
  const who = $("who");
  const sessionP = S.session().catch(() => null);
  sessionP.then(me => {
    if (!who) return;
    if (!me) { const a = el("a", "nav-cta", "Log in"); a.href = "write.html"; who.append(a); return; }
    if (!me.needsProfile && me.role === "editor") { const r = el("a", "nav-review", "Admin"); r.href = "review.html"; if (page === "review") r.setAttribute("aria-current", "page"); who.append(r); }
    const out = el("button", "linklike", "Log out");
    out.onclick = async () => { await S.signOut(); location.href = "index.html"; };
    who.append(out);
  });

  // Live edition clock + automatic time-of-day theme (morning / day / sunset / night)
  const TOD_META = {
    morning: { label: "Morning", icon: "🌅" },
    day: { label: "Day", icon: "☀️" },
    sunset: { label: "Sunset", icon: "🌇" },
    night: { label: "Night", icon: "🌙" }
  };
  const TOD_ORDER = ["morning", "day", "sunset", "night"];
  const detectTod = h => (h >= 5 && h < 11) ? "morning" : (h >= 11 && h < 17) ? "day" : (h >= 17 && h < 21) ? "sunset" : "night";
  let todOverride = null;
  try { const saved = sessionStorage.getItem("tl_tod"); if (TOD_ORDER.includes(saved)) todOverride = saved; } catch {}

  const clockBtn = document.querySelector(".edition-clock");
  const clockEl = document.querySelector(".edition-clock-time");
  const applyTod = () => {
    const now = new Date();
    const tod = todOverride || detectTod(now.getHours());
    document.documentElement.dataset.tod = tod;
    if (clockEl) {
      const t = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
      let tz = "LOCAL";
      try {
        const part = Intl.DateTimeFormat("en-US", { timeZoneName: "short" }).formatToParts(now).find(p => p.type === "timeZoneName");
        if (part && part.value) tz = part.value.replace(/^GMT\+9$/, "KST");
      } catch {}
      const meta = TOD_META[tod];
      clockEl.textContent = `${t} ${tz} · ${meta.label.toUpperCase()}${todOverride ? " (PREVIEW)" : ""}`;
    }
  };
  applyTod();
  setInterval(applyTod, 30000);
  if (clockBtn) {
    clockBtn.setAttribute("role", "button");
    clockBtn.setAttribute("tabindex", "0");
    clockBtn.title = "Click to preview Morning / Day / Sunset / Night themes";
    const cycleTod = () => {
      const current = document.documentElement.dataset.tod || detectTod(new Date().getHours());
      if (!todOverride) {
        todOverride = TOD_ORDER[(TOD_ORDER.indexOf(current) + 1) % TOD_ORDER.length];
      } else {
        const nextIdx = TOD_ORDER.indexOf(todOverride) + 1;
        todOverride = nextIdx >= TOD_ORDER.length ? null : TOD_ORDER[nextIdx];
      }
      try { if (todOverride) sessionStorage.setItem("tl_tod", todOverride); else sessionStorage.removeItem("tl_tod"); } catch {}
      applyTod();
    };
    clockBtn.onclick = cycleTod;
    clockBtn.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cycleTod(); } };
  }

  // Live world cities (timezone + coordinates for real-time local clock, sunrise/sunset, and weather)
  const WORLD_CITIES = {
    "New York": { tz: "America/New_York", lat: 40.7128, lon: -74.0060 },
    "Seoul":    { tz: "Asia/Seoul",       lat: 37.5665, lon: 126.9780 },
    "London":   { tz: "Europe/London",    lat: 51.5072, lon: -0.1276 },
    "Tokyo":    { tz: "Asia/Tokyo",       lat: 35.6762, lon: 139.6503 },
    "Paris":    { tz: "Europe/Paris",     lat: 48.8566, lon: 2.3522 },
    "Sydney":   { tz: "Australia/Sydney", lat: -33.8688, lon: 151.2093 },
    "Rome":     { tz: "Europe/Rome",      lat: 41.9028, lon: 12.4964 }
  };

  // Shuffled multi-city world-scene hero slideshow (7 cities, 10 scenes)
  const WORLD_SCENES = [
    { src: "hero-skyline.jpg", city: "New York", place: "Library Skyline" },
    { src: "hero-newyork-bridge.jpg", city: "New York", place: "Brooklyn Bridge" },
    { src: "hero-seoul.jpg", city: "Seoul", place: "Bukchon & Namsan" },
    { src: "hero-seoul-hanriver.jpg", city: "Seoul", place: "Han River" },
    { src: "hero-london.jpg", city: "London", place: "St. Paul's & Thames" },
    { src: "hero-london-tower.jpg", city: "London", place: "Tower Bridge" },
    { src: "hero-tokyo.jpg", city: "Tokyo", place: "Tokyo Tower & Fuji" },
    { src: "hero-paris.jpg", city: "Paris", place: "Seine & Eiffel" },
    { src: "hero-sydney.jpg", city: "Sydney", place: "Harbour & Opera" },
    { src: "hero-rome.jpg", city: "Rome", place: "Tiber & St. Peter's" }
  ];

  // Classify Open-Meteo WMO weather codes into visual atmosphere states
  function classifyWmo(code, precip) {
    const c = Number(code);
    if (c === 0) return { kind: "clear", label: "Clear", iconDay: "☀️", iconNight: "🌙", intensity: 0 };
    if (c === 1) return { kind: "clear", label: "Mainly Clear", iconDay: "🌤️", iconNight: "🌙", intensity: 0 };
    if (c === 2) return { kind: "partly-cloudy", label: "Partly Cloudy", iconDay: "⛅", iconNight: "☁️", intensity: 0 };
    if (c === 3) return { kind: "overcast", label: "Cloudy", iconDay: "☁️", iconNight: "☁️", intensity: 0 };
    if (c === 45 || c === 48) return { kind: "fog", label: "Foggy", iconDay: "🌫️", iconNight: "🌫️", intensity: 0 };
    if (c >= 51 && c <= 57) return { kind: "drizzle", label: "Drizzle", iconDay: "🌦️", iconNight: "🌧️", intensity: c >= 55 ? 0.55 : 0.35 };
    if (c === 61 || c === 80) return { kind: "rain", label: "Light Rain", iconDay: "🌧️", iconNight: "🌧️", intensity: 0.6 };
    if (c === 63 || c === 66 || c === 81) return { kind: "rain", label: "Rain", iconDay: "🌧️", iconNight: "🌧️", intensity: 0.85 };
    if (c === 65 || c === 67 || c === 82) return { kind: "rain", label: "Heavy Rain", iconDay: "🌧️", iconNight: "🌧️", intensity: 1.15 };
    if (c === 71 || c === 77 || c === 85) return { kind: "snow", label: "Light Snow", iconDay: "❄️", iconNight: "❄️", intensity: 0.6 };
    if (c === 73 || c === 75 || c === 86) return { kind: "snow", label: "Snow", iconDay: "❄️", iconNight: "❄️", intensity: 1.0 };
    if (c >= 95) return { kind: "storm", label: "Storm", iconDay: "⛈️", iconNight: "⛈️", intensity: 1.3 };
    if (precip > 0.2) return { kind: "rain", label: "Rain", iconDay: "🌧️", iconNight: "🌧️", intensity: 0.75 };
    return { kind: "clear", label: "Clear", iconDay: "☀️", iconNight: "🌙", intensity: 0 };
  }

  function parseIsoMinutes(isoStr) {
    if (!isoStr || typeof isoStr !== "string") return null;
    const m = isoStr.match(/T(\d{2}):(\d{2})/);
    return m ? (parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) : null;
  }

  function getCityClock(cityName, weatherData) {
    const info = WORLD_CITIES[cityName];
    const now = new Date();
    let hour = now.getHours(), minute = now.getMinutes(), timeText = "";
    if (info) {
      try {
        const parts = new Intl.DateTimeFormat("en-US", {
          timeZone: info.tz, hour: "2-digit", minute: "2-digit", hour12: false
        }).formatToParts(now);
        const hPart = parts.find(p => p.type === "hour");
        const mPart = parts.find(p => p.type === "minute");
        if (hPart && mPart) {
          hour = parseInt(hPart.value, 10) % 24;
          minute = parseInt(mPart.value, 10);
        }
        timeText = new Intl.DateTimeFormat("en-US", {
          timeZone: info.tz, hour: "numeric", minute: "2-digit", hour12: true
        }).format(now);
      } catch {
        timeText = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
      }
    }
    const nowMin = hour * 60 + minute;
    const riseMin = (weatherData && weatherData.sunriseMin != null) ? weatherData.sunriseMin : 390; // 06:30 fallback
    const setMin = (weatherData && weatherData.sunsetMin != null) ? weatherData.sunsetMin : 1110;  // 18:30 fallback
    let tod = "night";
    if (nowMin >= riseMin - 45 && nowMin < riseMin + 45) tod = "dawn";
    else if (nowMin >= riseMin + 45 && nowMin < Math.min(riseMin + 210, 720)) tod = "morning";
    else if (nowMin >= Math.min(riseMin + 210, 720) && nowMin < setMin - 75) tod = "day";
    else if (nowMin >= setMin - 75 && nowMin < setMin + 40) tod = "sunset";
    else tod = "night";
    return { hour, minute, nowMin, timeText, tod };
  }

  const WEATHER_CACHE_KEY = "tl_world_weather_v1";
  const WEATHER_TTL_MS = 10 * 60 * 1000;
  const worldWeather = {};

  function loadCachedWeather() {
    try {
      const raw = sessionStorage.getItem(WEATHER_CACHE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.ts || (Date.now() - parsed.ts) > WEATHER_TTL_MS || !parsed.cities) return false;
      Object.assign(worldWeather, parsed.cities);
      return Object.keys(parsed.cities).length > 0;
    } catch { return false; }
  }

  async function fetchWorldWeather(onUpdate) {
    const cityNames = Object.keys(WORLD_CITIES);
    const lats = cityNames.map(c => WORLD_CITIES[c].lat).join(",");
    const lons = cityNames.map(c => WORLD_CITIES[c].lon).join(",");
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,weather_code,is_day,cloud_cover,precipitation,wind_speed_10m&daily=sunrise,sunset&timezone=auto&forecast_days=1`;
    const ctrl = ("AbortController" in window) ? new AbortController() : null;
    const to = ctrl ? setTimeout(() => ctrl.abort(), 7000) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : [data];
      cityNames.forEach((name, i) => {
        const item = list[i];
        if (!item || !item.current) return;
        const cur = item.current;
        const w = classifyWmo(cur.weather_code, cur.precipitation);
        worldWeather[name] = {
          temp: Math.round(Number(cur.temperature_2m)),
          code: cur.weather_code,
          isDay: cur.is_day === 1,
          cloudCover: Number(cur.cloud_cover || 0),
          precip: Number(cur.precipitation || 0),
          wind: Number(cur.wind_speed_10m || 0),
          sunriseMin: item.daily && item.daily.sunrise ? parseIsoMinutes(item.daily.sunrise[0]) : null,
          sunsetMin: item.daily && item.daily.sunset ? parseIsoMinutes(item.daily.sunset[0]) : null,
          kind: w.kind,
          label: w.label,
          iconDay: w.iconDay,
          iconNight: w.iconNight,
          intensity: w.intensity
        };
      });
      try { sessionStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ ts: Date.now(), cities: worldWeather })); } catch {}
      if (onUpdate) onUpdate();
    } catch {
      // Network offline or blocked: local time-of-day still runs seamlessly
    } finally {
      if (to) clearTimeout(to);
    }
  }

  // Lightweight HTML5 canvas renderer for live rain, storm lightning, snow, and night stars
  function createWeatherCanvas(canvas, lightningEl) {
    if (!canvas) return { setState() {}, setPaused() {} };
    const ctx = canvas.getContext("2d");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0, height = 0, dpr = 1;
    let rafId = null, flashTimer = null, paused = false;
    let state = { tod: "day", kind: "clear", intensity: 0, wind: 0, cloudCover: 0 };
    let particles = [], splashes = [], stars = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildParticles();
      if (reducedMotion) drawStatic();
    };

    const rebuildParticles = () => {
      particles = [];
      splashes = [];
      stars = [];
      if (!width || !height) return;
      const areaScale = Math.min(1.35, Math.max(0.55, (width * height) / (1280 * 720)));

      // Stars on clear or partly-cloudy nights (sky area only, fading softly toward horizon)
      if (state.tod === "night" && (state.kind === "clear" || state.kind === "partly-cloudy")) {
        const starFactor = state.kind === "partly-cloudy" ? 0.5 : 1;
        const count = Math.round(105 * areaScale * starFactor);
        const skyLimit = height * 0.46;
        for (let i = 0; i < count; i++) {
          const y = Math.pow(Math.random(), 1.15) * skyLimit;
          const horizonFade = Math.max(0.18, 1 - (y / skyLimit) * 0.78);
          stars.push({
            x: Math.random() * width,
            y,
            r: 0.5 + Math.random() * 1.25,
            baseAlpha: (0.28 + Math.random() * 0.62) * horizonFade,
            phase: Math.random() * Math.PI * 2,
            speed: 0.008 + Math.random() * 0.022
          });
        }
      }

      if (state.kind === "drizzle" || state.kind === "rain" || state.kind === "storm") {
        const base = state.kind === "drizzle" ? 95 : state.kind === "storm" ? 280 : 200;
        const count = Math.round(base * Math.max(0.5, state.intensity || 0.75) * areaScale);
        const windDrift = Math.min(6.2, Math.max(1.8, (state.wind || 10) / 6.5)) * (state.kind === "storm" ? 1.45 : 1);
        for (let i = 0; i < count; i++) {
          const depth = 0.4 + Math.random() * 0.8;
          particles.push({
            x: Math.random() * (width + 200) - 80,
            y: Math.random() * height,
            len: (state.kind === "drizzle" ? 12 : 20) * depth + Math.random() * 14,
            vy: (state.kind === "drizzle" ? 10 : 16) * depth + Math.random() * 6,
            vx: -windDrift * depth,
            alpha: (state.kind === "drizzle" ? 0.24 : 0.36) * depth,
            w: depth > 0.92 ? 1.35 : 0.9
          });
        }
      } else if (state.kind === "snow") {
        const count = Math.round(115 * Math.max(0.55, state.intensity || 0.8) * areaScale);
        const windDrift = Math.min(1.8, (state.wind || 6) / 14);
        for (let i = 0; i < count; i++) {
          const depth = 0.4 + Math.random() * 0.85;
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.1 + depth * 2.4,
            vy: (0.65 + depth * 1.35) * (0.85 + Math.random() * 0.35),
            vx: windDrift * depth,
            phase: Math.random() * Math.PI * 2,
            sway: 0.4 + Math.random() * 0.9,
            alpha: 0.42 + depth * 0.48
          });
        }
      }
    };

    const stopLoop = () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      clearTimeout(flashTimer);
      flashTimer = null;
      if (lightningEl) lightningEl.classList.remove("is-flash");
    };

    const scheduleLightning = () => {
      clearTimeout(flashTimer);
      if (paused || reducedMotion || state.kind !== "storm" || !lightningEl) return;
      const delay = 3600 + Math.random() * 5200;
      flashTimer = setTimeout(() => {
        if (paused || state.kind !== "storm") return;
        lightningEl.classList.add("is-flash");
        setTimeout(() => lightningEl.classList.remove("is-flash"), 95);
        if (Math.random() < 0.55) {
          setTimeout(() => {
            if (paused || state.kind !== "storm") return;
            lightningEl.classList.add("is-flash");
            setTimeout(() => lightningEl.classList.remove("is-flash"), 120);
          }, 170);
        }
        scheduleLightning();
      }, delay);
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      if (!stars.length) return;
      for (const s of stars) {
        ctx.fillStyle = `rgba(240, 246, 255, ${s.baseAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      if (paused) { rafId = null; return; }
      ctx.clearRect(0, 0, width, height);

      // Draw twinkling night stars
      if (stars.length) {
        for (const s of stars) {
          s.phase += s.speed;
          const a = s.baseAlpha * (0.55 + 0.45 * Math.sin(s.phase));
          ctx.fillStyle = `rgba(240, 246, 255, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw rain / storm streaks
      if (state.kind === "drizzle" || state.kind === "rain" || state.kind === "storm") {
        const isDark = state.tod === "night" || state.kind === "storm";
        ctx.lineCap = "round";
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y > height + 20) {
            if (splashes.length < 28 && Math.random() < 0.25) {
              splashes.push({ x: p.x, y: height - 4 - Math.random() * 24, r: 1, maxR: 5 + Math.random() * 6, alpha: 0.35 });
            }
            p.y = -p.len - Math.random() * 40;
            p.x = Math.random() * (width + 180) - 60;
          }
          if (p.x < -80) p.x = width + 60;
          ctx.strokeStyle = isDark
            ? `rgba(205, 224, 255, ${p.alpha.toFixed(2)})`
            : `rgba(232, 242, 255, ${(p.alpha * 1.15).toFixed(2)})`;
          ctx.lineWidth = p.w;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.4, p.y + p.len);
          ctx.stroke();
        }
        // Subtle raindrop splash ripples near bottom
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i];
          sp.r += 0.45;
          sp.alpha -= 0.025;
          if (sp.alpha <= 0 || sp.r >= sp.maxR) { splashes.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(220, 236, 255, ${sp.alpha.toFixed(2)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y, sp.r * 1.8, sp.r * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (state.kind === "snow") {
        for (const p of particles) {
          p.phase += 0.02;
          p.x += p.vx + Math.sin(p.phase) * p.sway;
          p.y += p.vy;
          if (p.y > height + 10) { p.y = -10; p.x = Math.random() * width; }
          if (p.x > width + 10) p.x = -10;
          if (p.x < -10) p.x = width + 10;
          ctx.fillStyle = `rgba(248, 252, 255, ${p.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      stopLoop();
      const needsAnim = !paused && !reducedMotion && (particles.length > 0 || stars.length > 0);
      if (needsAnim) {
        rafId = requestAnimationFrame(tick);
        if (state.kind === "storm") scheduleLightning();
      } else {
        drawStatic();
      }
    };

    if ("ResizeObserver" in window) {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }
    resize();

    return {
      setState(next) {
        state = Object.assign({ tod: "day", kind: "clear", intensity: 0, wind: 0, cloudCover: 0 }, next);
        rebuildParticles();
        syncLoop();
      },
      setPaused(isPaused) {
        paused = !!isPaused;
        syncLoop();
      }
    };
  }

  // Shuffle while avoiding back-to-back scenes from the same city
  function smartShuffle(arr, avoidFirstCity) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    for (let i = 0; i < a.length; i++) {
      const prevCity = i === 0 ? avoidFirstCity : a[i - 1].city;
      if (prevCity && a[i].city === prevCity) {
        const swap = a.findIndex((x, k) => k > i && x.city !== prevCity);
        if (swap !== -1) [a[i], a[swap]] = [a[swap], a[i]];
      }
    }
    return a;
  }

  const slideEls = [...document.querySelectorAll(".hero-slides .hero-slide")];
  if (slideEls.length === 2) {
    const heroFrame = document.querySelector(".hero-frame.hero-fullscreen");
    const weatherCanvas = createWeatherCanvas($("weather-canvas"), document.querySelector(".atmo-lightning"));
    const urlParams = new URLSearchParams(location.search);
    const previewTod = urlParams.get("preview_tod");
    const previewWeather = urlParams.get("preview_weather");

    let deck = smartShuffle(WORLD_SCENES);
    let idx = 0, front = 0, timer = null;
    const preloaded = new Set();
    const labelEl = $("scene-label");
    const liveEl = $("scene-live");
    const pillBtn = $("scene-pill");

    const PREVIEW_W_META = {
      clear: { label: "Clear", iconDay: "☀️", iconNight: "🌙", intensity: 0 },
      "partly-cloudy": { label: "Partly Cloudy", iconDay: "⛅", iconNight: "☁️", intensity: 0 },
      overcast: { label: "Cloudy", iconDay: "☁️", iconNight: "☁️", intensity: 0 },
      fog: { label: "Foggy", iconDay: "🌫️", iconNight: "🌫️", intensity: 0 },
      drizzle: { label: "Drizzle", iconDay: "🌦️", iconNight: "🌧️", intensity: 0.45 },
      rain: { label: "Rain", iconDay: "🌧️", iconNight: "🌧️", intensity: 0.9 },
      storm: { label: "Storm", iconDay: "⛈️", iconNight: "⛈️", intensity: 1.3 },
      snow: { label: "Snow", iconDay: "❄️", iconNight: "❄️", intensity: 0.95 }
    };

    const applySceneAtmosphere = () => {
      const scene = deck[idx];
      const w = worldWeather[scene.city] || null;
      const clock = getCityClock(scene.city, w);
      const tod = (previewTod && ["dawn", "morning", "day", "sunset", "night"].includes(previewTod)) ? previewTod : clock.tod;
      const wOverride = (previewWeather && PREVIEW_W_META[previewWeather]) ? PREVIEW_W_META[previewWeather] : null;
      const kind = wOverride ? previewWeather : (w ? w.kind : "clear");
      const intensity = wOverride ? wOverride.intensity : (w ? w.intensity : 0);
      const wind = w ? w.wind : 8;
      const cloudCover = w ? w.cloudCover : 0;

      if (heroFrame) {
        heroFrame.dataset.sceneTod = tod;
        heroFrame.dataset.sceneWeather = kind;
      }
      weatherCanvas.setState({ tod, kind, intensity, wind, cloudCover });

      if (labelEl) {
        labelEl.textContent = `${scene.city.toUpperCase()} · ${scene.place.toUpperCase()} · ${idx + 1}/${deck.length}`;
      }
      if (liveEl) {
        const isNight = tod === "night";
        if (wOverride) {
          const icon = isNight ? wOverride.iconNight : wOverride.iconDay;
          liveEl.textContent = `${clock.timeText} · ${icon} ${wOverride.label}`;
        } else if (w) {
          const icon = isNight ? w.iconNight : w.iconDay;
          liveEl.textContent = `${clock.timeText} · ${icon} ${w.temp}°C ${w.label}`;
        } else {
          const todIcon = isNight ? "🌙" : tod === "sunset" ? "🌇" : tod === "dawn" ? "🌅" : "☀️";
          liveEl.textContent = `${clock.timeText} · ${todIcon}`;
        }
      }
    };

    const preloadScene = s => {
      if (!s || preloaded.has(s.src)) return;
      preloaded.add(s.src);
      const img = new Image();
      img.src = s.src;
    };
    const preloadAhead = () => {
      preloadScene(deck[(idx + 1) % deck.length]);
      preloadScene(deck[(idx + 2) % deck.length]);
    };

    loadCachedWeather();
    slideEls[0].style.backgroundImage = `url("${deck[0].src}")`;
    slideEls[0].classList.add("is-active");
    preloaded.add(deck[0].src);
    applySceneAtmosphere();
    if ("requestIdleCallback" in window) requestIdleCallback(preloadAhead); else setTimeout(preloadAhead, 400);

    // Fetch real-time weather for all 7 cities (and refresh every 10 minutes)
    fetchWorldWeather(applySceneAtmosphere);
    setInterval(() => fetchWorldWeather(applySceneAtmosphere), WEATHER_TTL_MS);
    setInterval(applySceneAtmosphere, 60000);

    const advance = () => {
      const prevCity = deck[idx].city;
      idx = (idx + 1) % deck.length;
      if (idx === 0) deck = smartShuffle(WORLD_SCENES, prevCity);
      const next = 1 - front;
      slideEls[next].style.backgroundImage = `url("${deck[idx].src}")`;
      void slideEls[next].offsetWidth;
      slideEls[next].classList.add("is-active");
      slideEls[front].classList.remove("is-active");
      front = next;
      applySceneAtmosphere();
      preloadAhead();
    };

    const startAuto = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      clearInterval(timer);
      timer = setInterval(advance, 5500);
    };
    startAuto();

    if (pillBtn) pillBtn.onclick = () => { advance(); startAuto(); };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearInterval(timer);
        weatherCanvas.setPaused(true);
      } else {
        weatherCanvas.setPaused(false);
        applySceneAtmosphere();
        startAuto();
      }
    });
  } else {
    // Subpages: pick a random world scene for the compact banner
    const compactHero = document.querySelector(".hero-frame.hero-compact");
    if (compactHero) {
      const pick = WORLD_SCENES[Math.floor(Math.random() * WORLD_SCENES.length)];
      compactHero.style.setProperty("--banner-img", `url("${pick.src}")`);
    }
  }

  // ---------- Scroll reveal for story cards ----------
  const revealObserver = ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    ? new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) { en.target.classList.add("is-visible"); revealObserver.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" })
    : null;
  function attachReveal(node, delayMs) {
    if (!revealObserver || !node) return;
    node.classList.add("js-reveal");
    if (delayMs) node.style.transitionDelay = delayMs + "ms";
    revealObserver.observe(node);
  }

  // ---------- Editors' Daily 5 ----------
  const briefings = (window.BRIEFINGS || []).slice().sort((a, b) => b.date.localeCompare(a.date));

  function safeImgSrc(src) {
    const raw = String(src || "").trim();
    if (!raw) return null;
    if (/^[a-zA-Z0-9._-]+$/.test(raw)) return raw;
    return S.safeUrl(raw);
  }

  function extractArticleMedia(a) {
    const raw = String((a && a.body) || "").trim();
    const m = raw.match(/^!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)\s*(?:\n\s*\n|\n|$)/);
    const bodyImg = m ? S.safeUrl(m[1]) : null;
    const cleanBody = m ? raw.slice(m[0].length).trim() : raw;
    const image = safeImgSrc(a && (a.image_url || a.image)) || bodyImg;
    return { image, cleanBody };
  }

  function storyMetaLine(text, sourceCount) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 180));
    const parts = [`${mins} MIN READ`];
    if (sourceCount > 0) parts.push(`${sourceCount} ${sourceCount === 1 ? "SOURCE" : "SOURCES"}`);
    return parts.join(" · ");
  }

  function mediaFigure(src, alt, caption, cls, eager) {
    const fig = el("figure", cls);
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt || "";
    img.loading = eager ? "eager" : "lazy";
    img.decoding = "async";
    fig.append(img);
    if (caption) fig.append(el("figcaption", "media-caption", caption));
    return fig;
  }

  function issueCard(issue, i, briefingDate) {
    const art = el("article", i === 0 ? "issue issue-lead" : "issue issue-story");
    const storyHref = briefingDate ? `briefing.html?d=${encodeURIComponent(briefingDate)}&issue=${i + 1}` : null;
    const copy = el("div", "issue-copy");
    const head = el("header", "issue-head");
    head.append(el("span", "issue-num", String(i + 1).padStart(2, "0")));
    if (issue.topic) head.append(el("span", "issue-topic", issue.topic));
    const h3 = el("h3", "issue-headline");
    if (storyHref) {
      const a = el("a", null, issue.headline);
      a.href = storyHref;
      h3.append(a);
    } else {
      h3.textContent = issue.headline;
    }
    copy.append(head, h3);

    const bullets = Array.isArray(issue.bullets) && issue.bullets.length
      ? issue.bullets
      : [issue.fact, issue.why].filter(Boolean);
    const ul = el("ul", "issue-bullets");
    bullets.slice(0, 3).forEach(pt => ul.append(el("li", null, pt)));
    copy.append(ul);

    const storyText = (issue.story || []).join(" ") || (issue.fact + " " + issue.why);
    const foot = el("div", "story-read-row");
    foot.append(el("span", "story-meta", storyMetaLine(storyText, (issue.sources || []).length)));
    if (storyHref) {
      const readMore = el("a", "story-read-link", "Read story →");
      readMore.href = storyHref;
      foot.append(readMore);
    }
    copy.append(foot);

    const imgSrc = safeImgSrc(issue.image);
    if (imgSrc) {
      const fig = mediaFigure(imgSrc, issue.headline, issue.imageCaption, "issue-media", i < 2);
      if (storyHref) {
        const imgEl = fig.querySelector("img");
        const imgLink = el("a", "issue-media-link");
        imgLink.href = storyHref;
        imgLink.setAttribute("aria-label", issue.headline);
        imgEl.replaceWith(imgLink);
        imgLink.append(imgEl);
      }
      if (i === 0) art.append(copy, fig);
      else art.append(fig, copy);
    } else {
      art.append(copy);
    }
    attachReveal(art, Math.min(i * 60, 240));
    return art;
  }

  function briefingSingleView(b, issueNum, mount) {
    const idx = issueNum - 1;
    const issue = (b.issues || [])[idx];
    if (!issue) return mount.append(el("p", "muted", "Story not found."));
    document.title = issue.headline + " — The Teenagers' Lens";
    const backRow = el("div", "inline-links story-top-links");
    const allLink = el("a", "permalink", "All 5 stories from " + niceDate(b.date) + " →");
    allLink.href = "briefing.html?d=" + encodeURIComponent(b.date);
    backRow.append(allLink);

    const top = el("div", "card-top");
    top.append(el("span", "issue-num", String(issueNum).padStart(2, "0")));
    if (issue.topic) top.append(el("span", "issue-topic", issue.topic));
    top.append(el("span", "dateline", niceDate(b.date) + " · Editors' Daily 5"));
    if (b.sample) top.append(sampleBadge());

    const shell = el("article", "article-shell");
    shell.append(top, el("h2", "briefing-title", issue.headline),
      el("p", "byline", "By Dohyun Lee & Olivia Han · Co-Editors-in-Chief · " + storyMetaLine((issue.story || []).join(" ") || issue.fact, (issue.sources || []).length)));

    const imgSrc = safeImgSrc(issue.image);
    if (imgSrc) shell.append(mediaFigure(imgSrc, issue.headline, issue.imageCaption, "article-hero-media", true));

    if (Array.isArray(issue.bullets) && issue.bullets.length) {
      const box = el("div", "story-facts-box");
      box.append(el("span", "label", "Key verified facts"));
      const ul = el("ul", "issue-bullets");
      issue.bullets.forEach(pt => ul.append(el("li", null, pt)));
      box.append(ul);
      shell.append(box);
    }

    const body = el("div", "article-body");
    const paras = Array.isArray(issue.story) && issue.story.length ? issue.story : [issue.fact];
    paras.forEach(p => body.append(el("p", null, p)));
    shell.append(body);

    if (issue.why) {
      const why = el("div", "why");
      why.append(el("span", "label", "Why it matters"), el("p", null, issue.why));
      shell.append(why);
    }

    shell.append(linkList(issue.sources));

    const pager = el("nav", "story-pager");
    pager.setAttribute("aria-label", "Daily 5 story navigation");
    if (idx > 0) {
      const prev = el("a", "permalink", "← Previous: " + b.issues[idx - 1].headline);
      prev.href = `briefing.html?d=${encodeURIComponent(b.date)}&issue=${idx}`;
      pager.append(prev);
    }
    if (idx + 1 < (b.issues || []).length) {
      const next = el("a", "permalink", "Next: " + b.issues[idx + 1].headline + " →");
      next.href = `briefing.html?d=${encodeURIComponent(b.date)}&issue=${idx + 2}`;
      pager.append(next);
    }

    mount.append(shell, pager, backRow);
  }

  function briefingBlock(b, mount) {
    const top = el("div", "briefing-top");
    top.append(el("p", "dateline", niceDate(b.date) + " · by the Co-Editors"), igBadge());
    if (b.sample) top.append(sampleBadge());
    const issues = el("div", "issues");
    (b.issues || []).forEach((it, i) => issues.append(issueCard(it, i, b.date)));
    mount.append(top, el("h2", "briefing-title", b.title || "Today's Five"), issues);
  }

  function archive(mount, skipDate) {
    const ul = el("ul", "archive");
    briefings.filter(b => b.date !== skipDate).forEach(b => {
      const a = el("a");
      a.href = "briefing.html?d=" + encodeURIComponent(b.date);
      a.append(el("time", null, b.date), el("span", null, b.title || "Five Issues"));
      if (b.sample) a.append(sampleBadge());
      const li = el("li"); li.append(a); ul.append(li);
    });
    if (!ul.children.length) ul.append(el("li", "muted", "No earlier briefings yet."));
    mount.append(ul);
  }

  // Highlight active section link on articles.html (?type=Article or ?type=Opinion)
  if (page === "articles") {
    const activeType = new URLSearchParams(location.search).get("type");
    document.querySelectorAll(".nav-pill a[data-nav-type]").forEach(a => {
      if (activeType && a.dataset.navType.toLowerCase() === activeType.toLowerCase()) a.setAttribute("aria-current", "page");
      else if (!activeType && a.dataset.navType === "Article") a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const titleEl = document.querySelector(".hero-compact-title h1");
    const descEl = document.querySelector(".hero-compact-title p");
    if (titleEl && activeType && activeType.toLowerCase() === "opinion") {
      titleEl.textContent = "Opinion";
      document.title = "Opinion — The Teenagers' Lens";
      if (descEl) descEl.textContent = "Columns and perspectives by teen writers across Politics, Econ, Tech, Environment, Sports, and Book.";
    } else if (titleEl && activeType && activeType.toLowerCase() === "article") {
      titleEl.textContent = "Articles";
      document.title = "Articles — The Teenagers' Lens";
      if (descEl) descEl.textContent = "Fact-checked reporting by teen writers across Politics, Econ, Tech, Environment, Sports, and Book.";
    }
  }

  // ---------- Community Articles & Opinion ----------
  function categoryBadges(rawCategory) {
    const { section, topic } = S.parseCategory(rawCategory);
    const sec = el("span", "chip-section chip-section-" + section.toLowerCase(), section);
    const sub = el("span", "chip-static", topic);
    return [sec, sub];
  }

  function articleCard(a, opts = {}) {
    const card = el("article", "card");
    const { image, cleanBody } = extractArticleMedia(a);
    if (image && !opts.status) {
      card.append(mediaFigure(image, a.title, null, "card-media", false));
    }
    const top = el("div", "card-top");
    top.append(...categoryBadges(a.category));
    if (a.by_editor) top.append(igBadge());
    if (a.sample) top.append(sampleBadge());
    if (opts.status) top.append(el("span", "status status-" + a.status, S.STATUS[a.status] || a.status));
    const h = el("h3", "card-title");
    const link = el("a", null, a.title);
    link.href = (opts.edit ? "write.html?id=" : "article.html?id=") + encodeURIComponent(a.id);
    h.append(link);
    card.append(top, h, el("p", "byline", byline(a) + (a.published_at ? " · " + niceDate(a.published_at) : "")));
    if (!opts.status) {
      card.append(el("p", "excerpt", cleanBody.slice(0, 155).trim() + (cleanBody.length > 155 ? "…" : "")));
      card.append(el("p", "story-meta", storyMetaLine(cleanBody, (a.sources || []).length)));
    }
    if (opts.status && a.review_note) {
      const n = el("p", "review-note"); n.append(el("strong", null, "Editor's note: "), a.review_note); card.append(n);
    }
    return card;
  }

  async function community(mount, limit) {
    let all;
    try { all = await S.published(); } catch (e) { return fail(mount, e); }
    const params = new URLSearchParams(location.search);
    const rawType = params.get("type");
    let curSection = S.SECTIONS.find(s => rawType && s.toLowerCase() === rawType.toLowerCase()) || "All";
    const rawTopic = params.get("topic") || params.get("cat");
    let curTopic = S.SUBCATEGORIES.find(t => rawTopic && t.toLowerCase() === rawTopic.toLowerCase()) || "All";

    const secBar = el("div", "section-tabs");
    secBar.setAttribute("role", "group"); secBar.setAttribute("aria-label", "Filter by main category");
    const topicBar = el("div", "chips");
    topicBar.setAttribute("role", "group"); topicBar.setAttribute("aria-label", "Filter by subcategory");
    const list = el("div", "cards");

    function draw() {
      secBar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.val === curSection)));
      topicBar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.val === curTopic)));
      const shown = all.filter(a => {
        const p = S.parseCategory(a.category);
        return (curSection === "All" || p.section === curSection) && (curTopic === "All" || p.topic === curTopic);
      });
      list.replaceChildren(...shown.slice(0, limit || Infinity).map(a => articleCard(a)));
      if (!shown.length) {
        const label = curSection === "All" ? "stories" : curSection.toLowerCase() + " pieces";
        const sub = curTopic === "All" ? "" : ` in ${curTopic}`;
        list.append(el("p", "muted", `No ${label}${sub} yet. Be the first — write one!`));
      }
    }

    [["All", "All"], ["Article", "Article"], ["Opinion", "Opinion"]].forEach(([val, label]) => {
      const b = el("button", "section-tab", label); b.type = "button"; b.dataset.val = val;
      b.onclick = () => { curSection = val; draw(); };
      secBar.append(b);
    });
    [["All", "All Topics"], ...S.SUBCATEGORIES.map(t => [t, t])].forEach(([val, label]) => {
      const b = el("button", "chip", label); b.type = "button"; b.dataset.val = val;
      b.onclick = () => { curTopic = val; draw(); };
      topicBar.append(b);
    });
    mount.append(secBar, topicBar, list);
    draw();
  }

  async function articlePage(mount) {
    const id = new URLSearchParams(location.search).get("id");
    let a;
    try { a = id && await S.article(id); } catch (e) { return fail(mount, e); }
    if (!a) return mount.append(el("p", "muted", "Article not found, or it hasn't been published yet."));
    document.title = a.title + " — The Teenagers' Lens";
    if (a.status && a.status !== "published") mount.append(el("p", "notice", "Not public yet — status: " + (S.STATUS[a.status] || a.status)));
    const top = el("div", "card-top");
    top.append(...categoryBadges(a.category));
    if (a.by_editor) top.append(igBadge());
    if (a.sample) top.append(sampleBadge());
    const { image, cleanBody } = extractArticleMedia(a);
    mount.append(top, el("h2", "briefing-title", a.title), el("p", "byline", byline(a) + (a.published_at ? " · " + niceDate(a.published_at) : "")));
    if (image) mount.append(mediaFigure(image, a.title, null, "article-hero-media", true));
    const body = el("div", "article-body");
    cleanBody.split(/\n\s*\n/).forEach(p => body.append(el("p", null, p.trim())));
    mount.append(body, linkList(a.sources));
  }

  // ---------- Write: login / sign-up / article form ----------
  function field(label, input, hint) {
    const w = el("label", "field");
    w.append(el("span", "field-label", label), input);
    if (hint) w.append(el("span", "hint", hint));
    return w;
  }
  function input(type, name, attrs = {}) {
    const i = el(type === "textarea" ? "textarea" : type === "select" ? "select" : "input");
    if (type !== "textarea" && type !== "select") i.type = type;
    i.name = name;
    Object.entries(attrs).forEach(([k, v]) => i.setAttribute(k, v));
    return i;
  }
  function check(name, text, required) {
    const w = el("label", "check");
    const c = input("checkbox", name); if (required) c.required = true;
    w.append(c, el("span", null, text));
    return w;
  }
  const msgBox = () => { const m = el("p", "form-msg"); m.setAttribute("role", "alert"); return m; };

  function googleIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("width", "18"); svg.setAttribute("height", "18"); svg.setAttribute("aria-hidden", "true");
    [["#EA4335", "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"],
     ["#4285F4", "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"],
     ["#FBBC05", "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"],
     ["#34A853", "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"]
    ].forEach(([fill, d]) => { const p = document.createElementNS(ns, "path"); p.setAttribute("fill", fill); p.setAttribute("d", d); svg.append(p); });
    return svg;
  }

  function profileFields() {
    const grade = input("select", "grade", { required: "" });
    grade.append(new Option("Choose…", ""), ...S.GRADES.map(g => new Option("Grade " + g, g)));
    const guardian = check("guardian_consent", "My parent or guardian has read the rules and agrees that I can join.");
    guardian.hidden = true;
    const under = check("under14", "I am under 14.");
    under.querySelector("input").onchange = e => { guardian.hidden = !e.target.checked; guardian.querySelector("input").required = e.target.checked; };
    const rules = el("ul", "rules");
    ["Write your own words — no plagiarism or AI-written articles.", "No hate, bullying or personal attacks.",
      "Every article needs at least 2 source links.", "Editors may ask for changes or decline an article."].forEach(r => rules.append(el("li", null, r)));
    return [
      field("Public name", input("text", "display_name", { required: "", maxlength: "40", placeholder: "e.g. Minji K." }), "Shown with your grade. First name + last initial is safest. Don't add your school."),
      field("Grade", grade),
      under, guardian, el("p", "field-label", "Community rules"), rules,
      check("rules_agreed", "I agree to the community rules.", true)
    ];
  }

  function authForms(mount) {
    mount.append(el("p", null, "Log in to write for The Teenagers' Lens. New here? Sign in with Google or create a reporter account below."));
    if (S.LIVE) {
      const gWrap = el("div", "form");
      const gm = msgBox();
      const gBtn = el("button", "btn-google"); gBtn.type = "button";
      gBtn.append(googleIcon(), el("span", null, "Continue with Google"));
      gBtn.onclick = async () => { try { await S.signInWithGoogle(); } catch (err) { gm.textContent = err.message; } };
      gWrap.append(gBtn, gm);
      const div = el("p", "auth-divider"); div.append(el("span", null, "or use email"));
      mount.append(gWrap, div);
    }

    const login = el("form", "form");
    const lm = msgBox();
    login.append(el("h2", "section-label", "Log in with email"),
      field("Email", input("email", "email", { required: "", autocomplete: "email" })),
      field("Password", input("password", "password", { required: "", autocomplete: "current-password" })),
      el("button", "btn", "Log in"), lm);
    login.onsubmit = async e => {
      e.preventDefault();
      try { await S.signIn(login.email.value, login.password.value); location.reload(); } catch (err) { lm.textContent = err.message; }
    };

    const su = el("form", "form");
    const sm = msgBox();
    su.append(el("h2", "section-label", "Create a reporter account"),
      field("Email", input("email", "email", { required: "", autocomplete: "email" }), "Private — never shown on the site."),
      field("Password", input("password", "password", { required: "", minlength: "8", autocomplete: "new-password" }), "At least 8 characters."),
      ...profileFields(),
      el("button", "btn", "Create account"), sm);
    su.onsubmit = async e => {
      e.preventDefault();
      const f = su.elements;
      try {
        const r = await S.signUp({ email: f.email.value, password: f.password.value, display_name: f.display_name.value, grade: f.grade.value,
          under14: f.under14.checked, guardian_consent: f.guardian_consent.checked, rules_agreed: f.rules_agreed.checked });
        if (r.needsConfirm) sm.textContent = "Almost done — check your email and click the confirmation link, then log in.";
        else location.reload();
      } catch (err) { sm.textContent = err.message; }
    };
    mount.append(login, su);
  }

  function profileSetupForm(mount) {
    mount.append(el("p", "notice", "You're signed in with Google! Finish setting up your reporter profile to start writing."));
    const f = el("form", "form");
    const m = msgBox();
    f.append(el("h2", "section-label", "Complete your reporter profile"),
      ...profileFields(),
      el("button", "btn", "Save profile & start writing"), m);
    f.onsubmit = async e => {
      e.preventDefault();
      const els = f.elements;
      try {
        await S.completeProfile({ display_name: els.display_name.value, grade: els.grade.value,
          under14: els.under14.checked, guardian_consent: els.guardian_consent.checked, rules_agreed: els.rules_agreed.checked });
        location.reload();
      } catch (err) { m.textContent = err.message; }
    };
    mount.append(f);
  }

  async function articleForm(mount, me) {
    const editId = new URLSearchParams(location.search).get("id");
    let cur = null;
    if (editId) {
      cur = (await S.mine()).find(a => a.id === editId);
      if (!cur || !["pending", "changes_requested"].includes(cur.status)) { mount.append(el("p", "muted", "This article can't be edited.")); cur = null; }
    }
    mount.append(el("p", "byline", "Writing as " + byline({ ...me, author_name: me.display_name, author_grade: me.grade, by_editor: me.role === "editor" })));
    const f = el("form", "form");
    const m = msgBox();
    const sec = input("select", "section", { required: "" });
    sec.append(new Option("Choose…", ""),
      new Option("Article — fact-based reporting", "Article"),
      new Option("Opinion — commentary & perspective", "Opinion"));
    const sub = input("select", "subcategory", { required: "" });
    sub.append(new Option("Choose…", ""), ...S.SUBCATEGORIES.map(c => new Option(c, c)));
    const srcWrap = el("div", "sources-inputs");
    const addSrc = v => { const i = input("url", "source", { placeholder: "https://…" }); i.value = v || ""; srcWrap.append(i); };
    const more = el("button", "btn-ghost", "+ Add another source"); more.type = "button";
    more.onclick = () => { if (srcWrap.children.length < 6) addSrc(); };
    const body = input("textarea", "body", { required: "", rows: "14", minlength: "300" });
    const coverInput = input("url", "image_url", { placeholder: "https://… (optional editorial image URL)" });

    const catRow = el("div", "cat-row");
    catRow.append(field("Main Category", sec), field("Subcategory", sub));

    f.append(field("Title", input("text", "title", { required: "", minlength: "5", maxlength: "150" })),
      catRow,
      field("Cover image (optional)", coverInput, "Direct link to a photo or illustration that fits your story."),
      field("Article", body, "At least 300 characters. Leave a blank line between paragraphs. Keep facts and your opinion clearly separate."),
      el("p", "field-label", "Sources (at least 2 links)"), srcWrap, more,
      el("button", "btn", cur ? "Resubmit for review" : "Submit for review"), m);

    if (cur) {
      const { image, cleanBody } = extractArticleMedia(cur);
      f.elements.title.value = cur.title; body.value = cleanBody;
      if (image) coverInput.value = image;
      const parsed = S.parseCategory(cur.category);
      sec.value = S.SECTIONS.includes(parsed.section) ? parsed.section : "Article";
      sub.value = S.SUBCATEGORIES.includes(parsed.topic) ? parsed.topic : "Politics";
      cur.sources.forEach(s => addSrc(s.url));
      if (cur.review_note) mount.append(el("p", "notice", "Editor's note: " + cur.review_note));
    }
    while (srcWrap.children.length < 2) addSrc();

    f.onsubmit = async e => {
      e.preventDefault();
      const a = { title: f.elements.title.value, body: body.value,
        image_url: coverInput.value,
        category: S.formatCategory(sec.value, sub.value),
        sources: [...srcWrap.querySelectorAll("input")].map(i => i.value).filter(Boolean) };
      try { await S.submit(a, cur && cur.id); location.href = "write.html?sent=1"; } catch (err) { m.textContent = err.message; }
    };
    mount.append(f);
  }

  async function writePage(mount) {
    const me = await sessionP;
    if (!me) return authForms(mount);
    if (me.needsProfile) return profileSetupForm(mount);
    if (me.suspended) mount.append(el("p", "notice", "Your account is paused, so you can't submit articles right now. Contact the editors if you think this is a mistake."));
    if (new URLSearchParams(location.search).get("sent")) mount.append(el("p", "notice ok", "Sent! Your article is waiting for review by the editors."));
    if (!me.suspended) await articleForm(mount, me);
    const mine = await S.mine();
    mount.append(el("h2", "section-label", "My articles"));
    const list = el("div", "cards");
    mine.forEach(a => list.append(articleCard(a, { status: true, edit: ["pending", "changes_requested"].includes(a.status) })));
    if (!mine.length) list.append(el("p", "muted", "Nothing yet."));
    mount.append(list);
  }

  // ---------- Admin (editors only; RLS + editor-only SQL functions enforce this in live mode) ----------
  const act = (label, cls, fn, msg, ask) => {
    const b = el("button", cls, label); b.type = "button";
    b.onclick = async () => {
      if (ask && !confirm(ask)) return;
      b.disabled = true;
      try { await fn(); } catch (e) { msg.textContent = e.message; b.disabled = false; }
    };
    return b;
  };

  async function reviewTab(mount) {
    const q = await S.queue();
    mount.append(el("p", null, q.length + " article(s) waiting for review."));
    q.forEach(a => {
      const card = el("article", "card review");
      const top = el("div", "card-top"); top.append(...categoryBadges(a.category));
      if (a.sample) top.append(sampleBadge());
      const { image, cleanBody } = extractArticleMedia(a);
      const body = el("div", "article-body");
      cleanBody.split(/\n\s*\n/).forEach(p => body.append(el("p", null, p.trim())));
      const note = input("textarea", "note", { rows: "3", placeholder: "Note to the reporter (required for changes / decline)" });
      const m = msgBox();
      const actions = el("div", "actions");
      [["approve", "Approve & publish", "btn"], ["changes", "Request changes", "btn-ghost"], ["reject", "Decline", "btn-ghost danger"]].forEach(([op, label, cls]) =>
        actions.append(act(label, cls, async () => { await S.review(a.id, op, note.value); card.replaceChildren(el("p", "notice ok", "Done: " + label + " — “" + a.title + "”")); }, m)));
      const headNodes = [top, el("h3", "card-title", a.title), el("p", "byline", byline(a) + " · submitted " + niceDate(a.created_at))];
      if (image) headNodes.push(mediaFigure(image, a.title, null, "article-hero-media", false));
      card.append(...headNodes, body, linkList(a.sources), field("Note", note), actions, m);
      mount.append(card);
    });
  }

  async function publishedTab(mount, redraw) {
    const list = await S.managed();
    mount.append(el("p", null, list.filter(a => a.status === "published").length + " live, " + list.filter(a => a.status === "removed").length + " taken down."));
    list.forEach(a => {
      const card = articleCard(a, { status: true });
      const m = msgBox(), actions = el("div", "actions");
      if (a.status === "published") {
        const note = input("textarea", "note", { rows: "2", placeholder: "Why it's being taken down (the reporter sees this)" });
        actions.append(act("Take down", "btn-ghost", async () => { await S.manage(a.id, "remove", note.value); redraw(); }, m));
        card.append(field("Note", note));
      } else actions.append(act("Put back online", "btn-ghost", async () => { await S.manage(a.id, "restore"); redraw(); }, m));
      actions.append(act("Delete for good", "btn-ghost danger", async () => { await S.manage(a.id, "delete"); redraw(); }, m,
        "Delete “" + a.title + "” for good? This can't be undone."));
      card.append(actions, m);
      mount.append(card);
    });
    if (!list.length) mount.append(el("p", "muted", "No published articles yet."));
  }

  async function membersTab(mount, me, redraw) {
    const all = await S.members();
    const search = input("text", "q", { placeholder: "Search name or email" });
    const list = el("div", "cards");
    mount.append(el("p", null, all.length + " member(s) · " + all.filter(u => u.role === "editor").length + " editor(s) · " +
      all.filter(u => u.suspended).length + " paused."), field("Search", search), list);
    const draw = () => {
      const t = search.value.trim().toLowerCase();
      list.replaceChildren(...all.filter(u => !t || (u.display_name + " " + (u.email || "")).toLowerCase().includes(t)).map(u => {
        const card = el("article", "card member");
        const top = el("div", "card-top");
        top.append(el("span", "status " + (u.role === "editor" ? "status-published" : "status-pending"), u.role === "editor" ? "Editor" : "Reporter"));
        if (u.suspended) top.append(el("span", "status status-rejected", "Paused"));
        if (u.under14) top.append(el("span", "status " + (u.guardian_consent ? "status-changes_requested" : "status-rejected"), "Under 14 · guardian " + (u.guardian_consent ? "agreed" : "missing")));
        const m = msgBox(), actions = el("div", "actions");
        if (u.id === me.id) actions.append(el("span", "muted", "This is you."));
        else {
          const run = (label, cls, op, ask) => actions.append(act(label, cls, async () => { await S.member(u.id, op); redraw(); }, m, ask));
          if (u.role === "reporter") run("Make editor", "btn-ghost", "make_editor", "Give " + u.display_name + " full editor rights (review, publish, manage members)?");
          else run("Make reporter", "btn-ghost", "make_reporter", "Remove editor rights from " + u.display_name + "?");
          if (u.suspended) run("Restore", "btn-ghost", "restore");
          else if (u.role === "reporter") run("Pause account", "btn-ghost danger", "suspend", "Pause " + u.display_name + "? They won't be able to submit or resubmit articles.");
        }
        card.append(top, el("h3", "card-title", u.display_name + " · Grade " + u.grade),
          el("p", "byline", (u.email || "") + (u.created_at ? " · joined " + niceDate(u.created_at) : "")),
          el("p", "muted", u.total + " article(s) · " + u.published + " published · " + u.pending + " waiting"), actions, m);
        return card;
      }));
      if (!list.children.length) list.append(el("p", "muted", "No members match."));
    };
    search.oninput = draw; draw();
  }

  async function adminPage(mount) {
    const me = await sessionP;
    if (!me || me.needsProfile || me.role !== "editor") return mount.append(el("p", "muted", "This page is for the Co-Editors only."));
    const TABS = [["review", "Review queue"], ["published", "Published"], ["members", "Members"]];
    let cur = TABS.find(t => t[0] === location.hash.slice(1)) ? location.hash.slice(1) : "review";
    const bar = el("div", "section-tabs"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Admin sections");
    const body = el("div");
    async function draw() {
      bar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.val === cur)));
      body.replaceChildren();
      try {
        if (cur === "review") await reviewTab(body);
        else if (cur === "published") await publishedTab(body, draw);
        else await membersTab(body, me, draw);
      } catch (e) { fail(body, e); }
    }
    TABS.forEach(([val, label]) => {
      const b = el("button", "section-tab", label); b.type = "button"; b.dataset.val = val;
      b.onclick = () => { cur = val; history.replaceState(null, "", "#" + val); draw(); };
      bar.append(b);
    });
    mount.append(bar, body);
    draw();
  }

  // ---------- Page router ----------
  if (page === "home") {
    const latest = $("latest");
    if (briefings[0]) {
      briefingBlock(briefings[0], latest);
      const more = el("a", "permalink", "Open this briefing →");
      more.href = "briefing.html?d=" + encodeURIComponent(briefings[0].date);
      latest.append(more);
    } else latest.append(el("p", "muted", "No briefings yet."));
    archive($("archive"), briefings[0] && briefings[0].date);
    community($("community"), 6);
  }
  if (page === "briefing") {
    const sp = new URLSearchParams(location.search);
    const d = sp.get("d");
    const issueIdx = parseInt(sp.get("issue"), 10);
    const b = briefings.find(x => x.date === d) || briefings[0];
    if (b && issueIdx >= 1 && issueIdx <= (b.issues || []).length) {
      briefingSingleView(b, issueIdx, $("briefing"));
    } else if (b) {
      briefingBlock(b, $("briefing"));
      document.title = (b.title || b.date) + " — The Teenagers' Lens";
    } else $("briefing").append(el("p", "muted", "Briefing not found."));
  }
  if (page === "articles") community($("community"));
  if (page === "article") articlePage($("article"));
  if (page === "write") writePage($("write"));
  if (page === "review") adminPage($("review"));
})();
