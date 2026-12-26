// Renders every page. Data comes from briefings.js (Editors' Daily 5) and store.js (Community Articles).
// Uses textContent only — never innerHTML with user data.
(function () {
  const S = window.TL;
  const page = document.body.dataset.page;
  const searchIndex = window.TL_SEARCH || { articles: {}, briefings: {} };
  const articleHref = id => searchIndex.articles[id] || "article.html?id=" + encodeURIComponent(id);
  const briefingHref = (date, issue) => searchIndex.briefings[date + ":" + issue] || `briefing.html?d=${encodeURIComponent(date)}&issue=${issue}`;
  function storyMetadata({ title, text, image, url, authors, date, section }) {
    document.title = title + " — The Teenagers' Lens";
    const description = String(text || "").replace(/[*#>]/g, "").replace(/\s+/g, " ").trim().slice(0, 165);
    const meta = (key, value, property = false) => {
      const attr = property ? "property" : "name";
      let n = document.querySelector(`meta[${attr}="${key}"]`);
      if (!n) { n = document.createElement("meta"); n.setAttribute(attr, key); document.head.append(n); }
      n.content = value;
    };
    const absolute = new URL(url, location.href).href;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.append(canonical); }
    canonical.href = absolute;
    meta("description", description); meta("author", authors.join(", "));
    meta("og:title", title, true); meta("og:description", description, true); meta("og:url", absolute, true); meta("og:type", "article", true);
    meta("og:image", new URL(image || "hero-skyline.jpg", location.href).href, true);
    if (date) meta("article:published_time", date, true);
    let schema = document.getElementById("story-schema");
    if (!schema) { schema = document.createElement("script"); schema.id = "story-schema"; schema.type = "application/ld+json"; document.head.append(schema); }
    const data = { "@context": "https://schema.org", "@type": String(section || "").startsWith("Opinion") ? "Article" : "NewsArticle", headline: title, description, url: absolute, mainEntityOfPage: absolute, author: authors.map(name => ({ "@type": "Person", name })), publisher: { "@type": "NewsMediaOrganization", name: "The Teenagers' Lens", url: "https://teenagerslens.github.io/" }, inLanguage: "en", articleSection: section || "Editors' Daily 5" };
    if (date) data.datePublished = date;
    if (image) data.image = [new URL(image, location.href).href];
    schema.textContent = JSON.stringify(data);
  }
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
    if (!me.needsProfile && me.role === "editor") {
      const st = el("a", "nav-review", "Studio"); st.href = "studio.html"; if (page === "studio") st.setAttribute("aria-current", "page"); who.append(st);
      const r = el("a", "nav-review", "Admin"); r.href = "review.html"; if (page === "review") r.setAttribute("aria-current", "page"); who.append(r);
    }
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
      if (navigator.connection?.saveData) return;
      preloadScene(deck[(idx + 1) % deck.length]);
      if (!matchMedia("(max-width: 820px)").matches && !navigator.connection?.saveData) preloadScene(deck[(idx + 2) % deck.length]);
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
    let cleanBody = m ? raw.slice(m[0].length).trim() : raw;
    const sm = cleanBody.match(/^::sub (.+)(?:\n\s*\n|\n|$)/);
    if (sm) cleanBody = cleanBody.slice(sm[0].length).trim();
    const image = safeImgSrc(a && (a.image_url || a.image)) || bodyImg;
    return { image, subtitle: sm ? sm[1].trim() : "", cleanBody };
  }

  // Safe mini-markdown: **bold**, *italic*, [text](https://…), "## subheading", "- bullets", "> quote". textContent only.
  function inline(parent, text) {
    const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.append(text.slice(last, m.index));
      if (m[1] != null) parent.append(el("strong", null, m[1]));
      else if (m[2] != null) parent.append(el("em", null, m[2]));
      else { const href = S.safeUrl(m[4]); const n = el(href ? "a" : "span", null, m[3]); if (href) { n.href = href; n.target = "_blank"; n.rel = "noopener noreferrer"; } parent.append(n); }
      last = re.lastIndex;
    }
    if (last < text.length) parent.append(text.slice(last));
  }
  const IMG_BLOCK = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)\s*([\s\S]*)$/;
  function renderBody(box, text) {
    text.split(/\n\s*\n/).forEach(blk => {
      blk = blk.trim(); if (!blk) return;
      let n;
      if (/^#{1,3}\s+/.test(blk)) {
        const nl = blk.indexOf("\n"), head = nl < 0 ? blk : blk.slice(0, nl), rest = nl < 0 ? "" : blk.slice(nl + 1).trim();
        n = el("h3", "article-subhead"); inline(n, head.replace(/^#{1,3}\s+/, ""));
        if (rest) { box.append(n); const r = document.createElement("div"); renderBody(r, rest); box.append(...r.childNodes); return; }
      }
      else if (/^[-•]\s+/.test(blk)) { n = el("ul"); blk.split("\n").forEach(l => { const li = el("li"); inline(li, l.replace(/^[-•]\s+/, "")); n.append(li); }); }
      else if (/^>\s?/.test(blk)) { n = el("blockquote"); inline(n, blk.replace(/^>\s?/gm, "")); }
      else if (IMG_BLOCK.test(blk)) {
        // "![alt](https://…)" on its own block, optional caption on the next line.
        const m = blk.match(IMG_BLOCK), src = safeImgSrc(m[2]);
        if (src) n = mediaFigure(src, m[1], m[3].trim() || null, "article-inline-media");
        else { n = el("p"); inline(n, blk); }
      }
      else { n = el("p"); inline(n, blk); }
      box.append(n);
    });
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
    const storyHref = briefingDate ? briefingHref(briefingDate, i + 1) : null;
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
    mount.replaceChildren();
    storyMetadata({ title: issue.headline, text: issue.fact, image: safeImgSrc(issue.image), url: briefingHref(b.date, issueNum), authors: ["Dohyun Lee", "Olivia Han"], date: b.date });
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
    shell.append(top, el("h1", "briefing-title", issue.headline),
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

    shell.append(linkList(issue.sources), subscribeBox());
    engagementSection(shell, "briefing:" + b.date + ":" + issueNum);

    const pager = el("nav", "story-pager");
    pager.setAttribute("aria-label", "Daily 5 story navigation");
    if (idx > 0) {
      const prev = el("a", "permalink", "← Previous: " + b.issues[idx - 1].headline);
      prev.href = briefingHref(b.date, idx);
      pager.append(prev);
    }
    if (idx + 1 < (b.issues || []).length) {
      const next = el("a", "permalink", "Next: " + b.issues[idx + 1].headline + " →");
      next.href = briefingHref(b.date, idx + 2);
      pager.append(next);
    }

    mount.append(shell, pager, backRow);
  }

  // Email sign-up (Buttondown). Shown on the home page and at the end of every briefing and article.
  function subscribeBox() {
    const box = el("section", "subscribe-box");
    box.id = "subscribe";
    box.setAttribute("aria-labelledby", "subscribe-title");
    box.innerHTML = `
      <h2 id="subscribe-title">Get The Teenagers' Lens Weekly by email</h2>
      <p>We're getting our newsletter ready. Sign up and we'll email you when it starts. Free.</p>
      <form action="https://buttondown.com/api/emails/embed-subscribe/teenagerslens" method="post" target="_blank" rel="noopener">
        <label for="subscribe-email" class="visually-hidden">Email address</label>
        <input type="email" name="email" id="subscribe-email" placeholder="you@example.com" autocomplete="email" aria-describedby="subscribe-note" required>
        <button type="submit">Subscribe</button>
      </form>
      <small id="subscribe-note">Under 14? A parent or guardian must agree before you sign up. Buttondown, our email service, handles your address. Unsubscribe anytime.</small>`;
    return box;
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
      if (descEl) descEl.textContent = "Columns and perspectives by teen writers across Politics, Econ, Tech, Environment, Culture, Sports, and Book.";
    } else if (titleEl && activeType && activeType.toLowerCase() === "article") {
      titleEl.textContent = "Articles";
      document.title = "Articles — The Teenagers' Lens";
      if (descEl) descEl.textContent = "Fact-checked reporting by teen writers across Politics, Econ, Tech, Environment, Culture, Sports, and Book.";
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
    link.href = opts.edit ? "write.html?id=" + encodeURIComponent(a.id) : articleHref(a.id);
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
    const id = document.body.dataset.articleId || new URLSearchParams(location.search).get("id");
    let a;
    try { a = id && await S.article(id); } catch (e) { return fail(mount, e); }
    if (!a) {
      mount.replaceChildren(el("p", "muted", "Article not found, or it hasn't been published yet."));
      const robots = document.createElement("meta"); robots.name = "robots"; robots.content = "noindex"; document.head.append(robots);
      document.getElementById("story-schema")?.remove(); return;
    }
    mount.replaceChildren();
    document.title = a.title + " — The Teenagers' Lens";
    if (a.status && a.status !== "published") mount.append(el("p", "notice", "Not public yet — status: " + (S.STATUS[a.status] || a.status)));
    const top = el("div", "card-top");
    top.append(...categoryBadges(a.category));
    if (a.by_editor) top.append(igBadge());
    if (a.sample) top.append(sampleBadge());
    const { image, subtitle, cleanBody } = extractArticleMedia(a);
    storyMetadata({ title: a.title, text: subtitle || cleanBody, image, url: articleHref(a.id), authors: [a.author_name], date: a.published_at, section: a.category });
    mount.append(top, el("h1", "briefing-title", a.title));
    if (subtitle) mount.append(el("p", "article-subtitle", subtitle));
    mount.append(el("p", "byline", byline(a) + (a.published_at ? " · " + niceDate(a.published_at) : "")));
    if (image) mount.append(mediaFigure(image, a.title, null, "article-hero-media", true));
    const body = el("div", "article-body");
    renderBody(body, cleanBody);
    mount.append(body, linkList(a.sources));
    if (!a.status || a.status === "published") {
      mount.append(subscribeBox());
      engagementSection(mount, "article:" + a.id);
    }
  }

  // ---------- Reader Engagement: Reactions + Member-only Comments ----------
  function reactionSvg(kind) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("width", "16"); svg.setAttribute("height", "16");
    svg.setAttribute("fill", "none"); svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9"); svg.setAttribute("stroke-linecap", "round"); svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(ns, "path");
    if (kind === "like") {
      p.setAttribute("d", "M12 20.4s-7.5-4.7-9.4-9.1C1.2 8 3 4.8 6.4 4.5c2-.2 3.7.9 4.6 2.3.9-1.4 2.6-2.5 4.6-2.3 3.4.3 5.2 3.5 3.8 6.8-1.9 4.4-9.4 9.1-9.4 9.1Z");
    } else {
      p.setAttribute("d", "M12 3l1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8L12 3Z");
    }
    svg.append(p);
    return svg;
  }

  function targetLinkFromKey(key) {
    const s = String(key || "");
    if (s.startsWith("article:")) return { href: "article.html?id=" + encodeURIComponent(s.slice(8)), label: "Article" };
    if (s.startsWith("briefing:")) {
      const parts = s.split(":");
      if (parts.length >= 3) return { href: `briefing.html?d=${encodeURIComponent(parts[1])}&issue=${encodeURIComponent(parts[2])}`, label: `Daily 5 · ${parts[1]} #${parts[2]}` };
    }
    return { href: "articles.html", label: s || "Story" };
  }

  async function engagementSection(mount, targetKey) {
    const wrap = el("section", "engagement");
    wrap.setAttribute("aria-label", "Reader reactions and discussion");
    mount.append(wrap);

    const me = await sessionP;
    let reactState, cmtState;
    try {
      [reactState, cmtState] = await Promise.all([S.reactions(targetKey), S.comments(targetKey)]);
    } catch (e) {
      wrap.append(el("p", "muted", "Could not load reader discussion right now."));
      return;
    }

    if (!reactState.ready && !cmtState.ready) {
      wrap.append(el("p", "muted engagement-pending", "Reader reactions and member comments will open here once enabled by the editors."));
      return;
    }

    // 1) Reactions Bar
    const reactWrap = el("div", "reaction-bar");
    const reactPrompt = el("span", "reaction-label", "Reader response");
    const reactBtns = el("div", "reaction-buttons");
    const reactMsg = msgBox();
    const btns = {};

    [["like", "Like"], ["thoughtful", "Thoughtful"]].forEach(([kind, label]) => {
      const b = el("button", "react-btn"); b.type = "button"; b.dataset.kind = kind;
      const countEl = el("span", "react-count", "0");
      b.append(reactionSvg(kind), el("span", "react-text", label), countEl);
      b.onclick = async () => {
        reactMsg.replaceChildren();
        if (!me) {
          reactMsg.append("Log in to react to stories. ", (() => { const a = el("a", "permalink", "Log in →"); a.href = "write.html"; return a; })());
          return;
        }
        if (me.needsProfile) {
          reactMsg.append("Finish your public profile first. ", (() => { const a = el("a", "permalink", "Complete profile →"); a.href = "write.html"; return a; })());
          return;
        }
        if (me.suspended) { reactMsg.textContent = "Your account is paused."; return; }
        b.disabled = true;
        try {
          reactState = await S.toggleReaction(targetKey, kind);
          paintReactions();
        } catch (err) {
          reactMsg.textContent = err.message;
        } finally {
          b.disabled = false;
        }
      };
      btns[kind] = { b, countEl };
      reactBtns.append(b);
    });

    function paintReactions() {
      [["like", "Like"], ["thoughtful", "Thoughtful"]].forEach(([kind]) => {
        const active = !!(reactState.mine && reactState.mine[kind]);
        btns[kind].b.setAttribute("aria-pressed", String(active));
        btns[kind].b.classList.toggle("is-active", active);
        btns[kind].countEl.textContent = String((reactState.counts && reactState.counts[kind]) || 0);
      });
    }
    paintReactions();
    reactWrap.append(reactPrompt, reactBtns);
    wrap.append(reactWrap, reactMsg);

    // 2) Member-only Comments
    const cmtWrap = el("div", "comments-section");
    const head = el("div", "comments-head");
    const countBadge = el("span", "comments-count", String((cmtState.items || []).length));
    const titleH = el("h3", "comments-title");
    titleH.append("Reader Discussion ", countBadge);
    head.append(titleH, el("p", "comments-rule", "Members only · Public name & grade shown · Keep discussion respectful."));
    cmtWrap.append(head);

    const formArea = el("div", "comment-composer");
    if (!me) {
      const gate = el("div", "comment-gate");
      gate.append(el("p", null, "Sign in with a free teen reporter account to share your perspective on this story."));
      const loginLink = el("a", "btn", "Log in to comment");
      loginLink.href = "write.html";
      gate.append(loginLink);
      formArea.append(gate);
    } else if (me.needsProfile) {
      const gate = el("div", "comment-gate");
      gate.append(el("p", null, "Complete your public name and grade on the Write page before commenting."));
      const profLink = el("a", "btn", "Complete profile");
      profLink.href = "write.html";
      gate.append(profLink);
      formArea.append(gate);
    } else if (me.suspended) {
      formArea.append(el("p", "notice", "Your account is paused, so you can't post comments right now."));
    } else {
      const f = el("form", "comment-form");
      const asLine = el("p", "comment-as", "Commenting as " + byline({ author_name: me.display_name, author_grade: me.grade, by_editor: me.role === "editor" }));
      const ta = input("textarea", "comment_body", { rows: "3", maxlength: "1000", required: "", placeholder: "Share a thoughtful perspective or follow-up question…" });
      const foot = el("div", "comment-form-foot");
      const counter = el("span", "hint comment-counter", "0 / 1000");
      ta.oninput = () => { counter.textContent = ta.value.trim().length + " / 1000"; };
      const submitBtn = el("button", "btn", "Post comment");
      const cm = msgBox();
      foot.append(counter, submitBtn);
      f.append(asLine, ta, foot, cm);
      f.onsubmit = async e => {
        e.preventDefault();
        cm.textContent = "";
        submitBtn.disabled = true;
        try {
          await S.addComment(targetKey, ta.value);
          ta.value = "";
          counter.textContent = "0 / 1000";
          await reloadComments();
        } catch (err) {
          cm.textContent = err.message;
        } finally {
          submitBtn.disabled = false;
        }
      };
      formArea.append(f);
    }
    cmtWrap.append(formArea);

    const listEl = el("div", "comment-list");
    cmtWrap.append(listEl);
    wrap.append(cmtWrap);

    function renderComments(items) {
      countBadge.textContent = String(items.length);
      listEl.replaceChildren();
      if (!items.length) {
        listEl.append(el("p", "muted comment-empty", "No comments yet. Be the first member to start the conversation."));
        return;
      }
      items.forEach(c => {
        const item = el("article", "comment-item");
        const meta = el("div", "comment-meta");
        const who = el("div", "comment-who");
        who.append(el("span", "comment-author", byline(c)));
        if (c.created_at) who.append(el("span", "comment-date", niceDate(c.created_at)));
        meta.append(who);
        const tools = el("div", "comment-tools");
        const itemMsg = msgBox();
        if (me && !me.needsProfile && c.author_id === me.id) {
          tools.append(act("Delete", "comment-action danger", async () => {
            await S.deleteOwnComment(c.id);
            await reloadComments();
          }, itemMsg, "Delete your comment?"));
        } else if (me && me.role === "editor") {
          tools.append(act("Hide", "comment-action danger", async () => {
            await S.moderateComment(c.id, "hide");
            await reloadComments();
          }, itemMsg, "Hide this comment from public view?"));
        }
        if (tools.children.length) meta.append(tools);
        const bodyP = el("p", "comment-body", c.body);
        item.append(meta, bodyP);
        if (itemMsg.textContent) item.append(itemMsg);
        else item.append(itemMsg);
        listEl.append(item);
      });
    }

    async function reloadComments() {
      cmtState = await S.comments(targetKey);
      renderComments(cmtState.items || []);
    }

    renderComments(cmtState.items || []);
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
      if (!cur || !["pending", "changes_requested", "removed"].includes(cur.status)) { mount.append(el("p", "muted", "This article can't be edited.")); cur = null; }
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
    const addHead = el("button", "btn-ghost", "+ Add subheading here"); addHead.type = "button";
    addHead.onclick = () => {
      const s = body.selectionStart, e = body.selectionEnd, v = body.value;
      const pre = s && !v.slice(0, s).endsWith("\n\n") ? (v.slice(0, s).endsWith("\n") ? "\n" : "\n\n") : "";
      body.value = v.slice(0, s) + pre + "## " + v.slice(e);
      body.focus(); body.selectionStart = body.selectionEnd = s + pre.length + 3;
    };
    const coverInput = input("url", "image_url", { placeholder: "https://… (optional editorial image URL)" });
    const coverFile = input("file", "cover_file", { accept: "image/jpeg,image/png,image/webp" });
    const coverNote = el("p", "hint");
    const imageOk = url => new Promise(res => { const i = new Image(); const t = setTimeout(() => res(false), 8000); i.onload = () => { clearTimeout(t); res(true); }; i.onerror = () => { clearTimeout(t); res(false); }; i.src = url; });
    const BAD_IMG = "That link isn't a photo. Right-click the photo and choose “Copy image address”, or upload the file instead.";
    coverFile.onchange = async () => {
      const file = coverFile.files[0]; if (!file) return;
      coverNote.textContent = "Uploading…";
      try { coverInput.value = await S.uploadImage(file); coverNote.textContent = "Photo uploaded ✓"; }
      catch (err) { coverNote.textContent = err.message; coverFile.value = ""; }
    };
    coverInput.onchange = async () => {
      if (!coverInput.value.trim()) { coverNote.textContent = ""; return; }
      coverNote.textContent = "Checking photo…";
      coverNote.textContent = (await imageOk(coverInput.value.trim())) ? "Photo found ✓" : BAD_IMG;
    };

    const catRow = el("div", "cat-row");
    catRow.append(field("Main Category", sec), field("Subcategory", sub));

    f.append(field("Title", input("text", "title", { required: "", minlength: "5", maxlength: "150" })),
      field("Subtitle (optional)", input("text", "subtitle", { maxlength: "200", placeholder: "One line under the title" })),
      catRow,
      field("Cover image (optional)", coverInput, "Paste a direct link to a photo (right-click → Copy image address), or upload one below."),
      field("Or upload a photo", coverFile, "JPG, PNG or WebP, up to 3 MB."), coverNote,
      field("Article", body, "At least 300 characters. Blank line between paragraphs. Formatting: ## Subheading, **bold**, *italic*, - bullet, > quote, [text](https://…). Keep facts and opinion separate."),
      addHead,
      el("p", "field-label", "Sources (at least 2 links)"), srcWrap, more,
      el("button", "btn", cur ? "Resubmit for review" : "Submit for review"), m);

    if (cur) {
      const { image, subtitle, cleanBody } = extractArticleMedia(cur);
      f.elements.title.value = cur.title; f.elements.subtitle.value = subtitle; body.value = cleanBody;
      if (image) coverInput.value = image;
      const parsed = S.parseCategory(cur.category);
      sec.value = S.SECTIONS.includes(parsed.section) ? parsed.section : "Article";
      sub.value = S.SUBCATEGORIES.includes(parsed.topic) ? parsed.topic : "Politics";
      cur.sources.forEach(s => addSrc(s.url));
      if (cur.review_note) mount.append(el("p", "notice", "Editor's note: " + cur.review_note));
    }
    while (srcWrap.children.length < 2) addSrc();

    const pvBtn = el("button", "btn-ghost", "Preview how it will look"); pvBtn.type = "button";
    const pv = el("div", "write-preview"); pv.hidden = true;
    pvBtn.onclick = () => {
      pv.replaceChildren(el("p", "field-label", "Preview — this is how your article will appear (sample, not published)"));
      const top = el("div", "card-top"); top.append(...categoryBadges(S.formatCategory(sec.value || "Article", sub.value || "Politics")));
      pv.append(top, el("h2", "briefing-title", f.elements.title.value || "Your title here"));
      if (f.elements.subtitle.value.trim()) pv.append(el("p", "article-subtitle", f.elements.subtitle.value.trim()));
      pv.append(el("p", "byline", byline({ ...me, author_name: me.display_name, author_grade: me.grade, by_editor: me.role === "editor" }) + " · " + niceDate(new Date().toISOString())));
      const img = safeImgSrc(coverInput.value); if (img) pv.append(mediaFigure(img, f.elements.title.value, null, "article-hero-media", true));
      const box = el("div", "article-body"); renderBody(box, body.value.trim() || "Your article text appears here."); pv.append(box);
      const urls = [...srcWrap.querySelectorAll("input[type=url]")].map(i => i.value).filter(i => S.safeUrl(i));
      if (urls.length) pv.append(linkList(urls.map(url => ({ url }))));
      pv.hidden = false; pv.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    f.insertBefore(pvBtn, f.querySelector("button.btn"));
    f.append(pv);

    f.onsubmit = async e => {
      e.preventDefault();
      const a = { title: f.elements.title.value, subtitle: f.elements.subtitle.value, body: body.value,
        image_url: coverInput.value,
        category: S.formatCategory(sec.value, sub.value),
        sources: [...srcWrap.querySelectorAll("input[type=url]")].map(i => i.value).filter(Boolean) };
      if (a.image_url.trim() && !(await imageOk(a.image_url.trim()))) { m.textContent = BAD_IMG; coverNote.textContent = BAD_IMG; return; }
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
    mine.forEach(a => list.append(articleCard(a, { status: true, edit: ["pending", "changes_requested", "removed"].includes(a.status) })));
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
      const { image, subtitle, cleanBody } = extractArticleMedia(a);
      const body = el("div", "article-body");
      if (subtitle) body.append(el("p", "article-subtitle", subtitle));
      renderBody(body, cleanBody);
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
        const note = input("textarea", "note", { rows: "2", placeholder: "Reason or what to change (the reporter sees this)" });
        actions.append(act("Send back for changes", "btn-ghost", async () => { await S.manage(a.id, "changes", note.value); redraw(); }, m));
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

  async function commentsTab(mount, redraw) {
    const res = await S.adminComments();
    if (!res.ready) {
      mount.append(el("p", "notice", "Comments tables aren't installed yet. Run site/engagement.sql once in Supabase SQL Editor."));
      return;
    }
    const list = res.items || [];
    const vis = list.filter(c => c.status === "visible").length;
    const hid = list.filter(c => c.status === "hidden").length;
    mount.append(el("p", null, vis + " visible, " + hid + " hidden."));
    if (!list.length) return mount.append(el("p", "muted", "No reader comments yet."));
    list.forEach(c => {
      const card = el("article", "card comment-admin-card");
      const top = el("div", "card-top");
      top.append(el("span", "status " + (c.status === "visible" ? "status-published" : "status-removed"), c.status === "visible" ? "Visible" : "Hidden"));
      const t = targetLinkFromKey(c.target_key);
      const tLink = el("a", "chip-static", t.label + " ↗");
      tLink.href = t.href;
      top.append(tLink);
      const m = msgBox(), actions = el("div", "actions");
      if (c.status === "visible") {
        actions.append(act("Hide", "btn-ghost", async () => { await S.moderateComment(c.id, "hide"); redraw(); }, m));
      } else {
        actions.append(act("Restore", "btn-ghost", async () => { await S.moderateComment(c.id, "restore"); redraw(); }, m));
      }
      actions.append(act("Delete", "btn-ghost danger", async () => { await S.moderateComment(c.id, "delete"); redraw(); }, m, "Delete this comment permanently?"));
      card.append(
        top,
        el("p", "byline", byline(c) + (c.author_email ? " · " + c.author_email : "") + (c.created_at ? " · " + niceDate(c.created_at) : "")),
        el("p", "comment-body", c.body),
        actions, m
      );
      mount.append(card);
    });
  }

  async function adminPage(mount) {
    const me = await sessionP;
    if (!me || me.needsProfile || me.role !== "editor") return mount.append(el("p", "muted", "This page is for the Co-Editors only."));
    const TABS = [["review", "Review queue"], ["published", "Published"], ["comments", "Comments"], ["members", "Members"]];
    let cur = TABS.find(t => t[0] === location.hash.slice(1)) ? location.hash.slice(1) : "review";
    const bar = el("div", "section-tabs"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Admin sections");
    const body = el("div");
    async function draw() {
      bar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.val === cur)));
      body.replaceChildren();
      try {
        if (cur === "review") await reviewTab(body);
        else if (cur === "published") await publishedTab(body, draw);
        else if (cur === "comments") await commentsTab(body, draw);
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

  // ---------- Co-Editors' Real-Time Studio ----------
  const PHRASE_BANK = [
    { group: "Attribution & Evidence", items: [
      "According to official records reviewed by…",
      "Data published by… indicates that…",
      "Officials confirmed in a statement that…",
      "Two independent reports verified that…"
    ]},
    { group: "Balanced Contrast", items: [
      "Supporters argue…, while critics warn…",
      "Proponents point to…, yet opponents counter that…",
      "Analysts remain divided over whether…",
      "The policy highlights a central trade-off between…"
    ]},
    { group: "Analysis & Transitions", items: [
      "The shift comes amid broader debate over…",
      "For students and families, the immediate impact is…",
      "Crucially, the figures do not yet reflect…",
      "Looking ahead, attention turns to…"
    ]},
    { group: "Opinion Framing", items: [
      "The stronger case rests on…",
      "Even accounting for…, the evidence suggests…",
      "Rather than treating this as isolated, we should ask…",
      "A fairer standard would balance…"
    ]}
  ];

  function defaultIgSlides(headline) {
    return [
      { kicker: "THE TEENAGERS' LENS", title: headline || "Headline goes here", body: "Fact-checked global reporting · No side taken", bgImage: "" },
      { kicker: "01 · WHAT HAPPENED", title: "Core verified facts", body: "", bgImage: "" },
      { kicker: "02 · BACKGROUND", title: "How we got here", body: "", bgImage: "" },
      { kicker: "03 · KEY DATA", title: "Verified numbers & context", body: "", bgImage: "" },
      { kicker: "04 · PERSPECTIVES", title: "Two sides of the debate", body: "", bgImage: "" },
      { kicker: "05 · WHY IT MATTERS", title: "What this means for teens", body: "", bgImage: "" },
      { kicker: "READ FULL STORY", title: "Full report & 2+ sources at teenagerslens.github.io", body: "Written by Co-Editors · Follow @teenagerslens", bgImage: "" }
    ];
  }

  function defaultStudioState() {
    const today = new Date().toISOString().slice(0, 10);
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    return {
      activeSlotId: "slot-1",
      slots: [
        {
          id: "slot-1", date: today, section: "Article", topic: "Politics",
          leadEditor: "Dohyun Lee", reviewer: "Olivia Han", status: "Drafting",
          headline: "", imageUrl: "", hook: "", prependHook: true, body: "",
          sources: ["", ""], revisionNotes: "", aiFeedback: "",
          useSlide7: true,
          igSlides: defaultIgSlides(""),
          igCaption: "New story on The Teenagers' Lens — read the full verified piece via the link in bio.\n\n#TheTeenagersLens #YouthJournalism #GlobalNews #FactChecked",
          articleId: ""
        },
        {
          id: "slot-2", date: tomorrow, section: "Opinion", topic: "Politics",
          leadEditor: "Olivia Han", reviewer: "Dohyun Lee", status: "Planned",
          headline: "", imageUrl: "", hook: "", prependHook: true, body: "",
          sources: ["", ""], revisionNotes: "", aiFeedback: "",
          useSlide7: true,
          igSlides: defaultIgSlides(""),
          igCaption: "New opinion piece on The Teenagers' Lens — join the conversation at teenagerslens.github.io.\n\n#TheTeenagersLens #TeenOpinion #GlobalAffairs",
          articleId: ""
        }
      ],
      customPhrases: [],
      igQueue: []
    };
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file."));
        img.onload = () => {
          const max = 960;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function studioPage(mount) {
    const me = await sessionP;
    if (!me) {
      mount.append(el("p", "notice", "Sign in with a Co-Editor account (role=editor) to open the shared Studio."));
      authForms(mount);
      return;
    }
    if (me.needsProfile || me.role !== "editor") {
      mount.append(el("p", "notice", "Access restricted: Co-Editors' Studio is reserved for editors (Dohyun Lee & Olivia Han)."));
      return;
    }

    let loaded;
    try { loaded = await S.studioLoad(); } catch (e) { return fail(mount, e); }
    let state = (loaded && loaded.data && Array.isArray(loaded.data.slots) && loaded.data.slots.length)
      ? loaded.data : defaultStudioState();
    let cloudReady = !!(loaded && loaded.cloudReady);
    let activeSlideIdx = 0;
    let saveTimer = null;
    let remoteChannel = null;
    const TAB_ID = Math.random().toString(36).slice(2, 10);

    const getSlot = () => state.slots.find(s => s.id === state.activeSlotId) || state.slots[0];
    const normalizeSlot = s => {
      if (!Array.isArray(s.sources) || s.sources.length < 2) s.sources = (s.sources || []).concat(["", ""]).slice(0, Math.max(2, (s.sources || []).length));
      if (!Array.isArray(s.igSlides) || s.igSlides.length < 7) s.igSlides = defaultIgSlides(s.headline);
      if (typeof s.prependHook !== "boolean") s.prependHook = true;
      if (typeof s.useSlide7 !== "boolean") s.useSlide7 = true;
      return s;
    };
    state.slots.forEach(normalizeSlot);

    // Top Collaboration Bar
    const collabBar = el("div", "studio-collab-bar");
    const presenceWrap = el("div", "studio-presence");
    const syncBadge = el("span", "studio-sync-badge", cloudReady ? "Cloud Sync Ready" : "Live Broadcast + Local");
    const setupNotice = el("p", "notice studio-setup-notice");
    setupNotice.textContent = "Cloud draft table (studio_workspace) is not active yet — live Presence & Broadcast sync work across open browsers now. Run site/studio.sql once in Supabase SQL Editor for persistent cloud drafts.";
    if (cloudReady) setupNotice.hidden = true;

    const barActions = el("div", "studio-top-actions");
    const copyLinkBtn = el("button", "btn-ghost", "Copy Studio Link"); copyLinkBtn.type = "button";
    const saveNowBtn = el("button", "btn-ghost", "Save Sync"); saveNowBtn.type = "button";
    barActions.append(copyLinkBtn, saveNowBtn);
    collabBar.append(presenceWrap, syncBadge, barActions);

    const statusMsg = msgBox();
    mount.append(collabBar, setupNotice, statusMsg);

    const renderPresence = list => {
      presenceWrap.replaceChildren(el("span", "studio-meta-label", "Active now:"));
      const seen = new Map();
      (list || []).forEach(u => { if (u && u.name) seen.set(u.id || u.name, u); });
      if (!seen.size) seen.set(me.id, { name: me.display_name });
      seen.forEach(u => {
        const pill = el("span", "presence-pill");
        pill.append(el("span", "presence-dot"), el("span", null, u.name));
        presenceWrap.append(pill);
      });
    };
    renderPresence([{ id: me.id, name: me.display_name }]);

    async function persist(immediate) {
      syncBadge.textContent = "Saving…";
      // Tag every local change so this tab can ignore its own save echoing back from the database.
      state._tab = TAB_ID; state._rev = Date.now();
      if (remoteChannel) remoteChannel.sendPatch({ fullData: state, by: me.display_name });
      const run = async () => {
        try {
          const res = await S.studioSave(state, me.display_name);
          cloudReady = !!res.cloudReady;
          setupNotice.hidden = cloudReady;
          const t = new Date(res.updated_at || Date.now()).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
          syncBadge.textContent = (cloudReady ? "Synced · " : "Broadcast · ") + t;
        } catch (err) {
          syncBadge.textContent = "Sync error";
          statusMsg.textContent = err.message;
        }
      };
      if (saveTimer) clearTimeout(saveTimer);
      if (immediate) return run();
      saveTimer = setTimeout(run, 750);
    }

    copyLinkBtn.onclick = async () => {
      try { await navigator.clipboard.writeText(location.href); statusMsg.textContent = "Copied Studio URL for your co-editor."; }
      catch { statusMsg.textContent = location.href; }
    };
    saveNowBtn.onclick = () => persist(true);

    // 1. Bi-Daily Publishing Log
    const logSec = el("section", "studio-panel");
    const logHead = el("div", "studio-panel-head");
    logHead.append(el("h2", "section-label", "1. Bi-Daily Publishing Log (Article ↔ Opinion)"));
    const addSlotBtn = el("button", "btn-ghost", "+ Next Bi-Daily Slot"); addSlotBtn.type = "button";
    logHead.append(addSlotBtn);
    const logGrid = el("div", "studio-log-grid");
    logSec.append(logHead, logGrid);

    // Editor Two-Column Grid (Workspace Left / Tools & IG Right)
    const workspaceGrid = el("div", "studio-grid");
    const mainCol = el("div", "studio-col");
    const sideCol = el("div", "studio-col");
    workspaceGrid.append(mainCol, sideCol);

    // Studio tabs: Write desk | Instagram desk (remembered in the URL hash so links can open either one)
    const tabBar = el("div", "studio-tabs");
    tabBar.setAttribute("role", "tablist");
    const writeTabBtn = el("button", "studio-tab", "✍️ Write");
    const igTabBtn = el("button", "studio-tab", "📸 Instagram");
    const writePane = el("div", "studio-pane");
    const igPane = el("div", "studio-pane");
    [writeTabBtn, igTabBtn].forEach(b => { b.type = "button"; b.setAttribute("role", "tab"); });
    tabBar.append(writeTabBtn, igTabBtn);
    writePane.append(logSec, workspaceGrid);
    // Instagram desk removed from the site (2026-12-13): carousels are now made and approved in the editor chat.
    // ponytail: the IG builder code below is detached, not deleted; remove it if the tab never comes back.
    mount.append(writePane);
    const showTab = name => {
      const ig = name === "instagram";
      writePane.hidden = ig; igPane.hidden = !ig;
      writeTabBtn.setAttribute("aria-selected", String(!ig));
      igTabBtn.setAttribute("aria-selected", String(ig));
      history.replaceState(null, "", ig ? "#instagram" : location.pathname + location.search);
    };
    writeTabBtn.onclick = () => showTab("write");
    igTabBtn.onclick = () => showTab("instagram");
    showTab("write");

    // 2. Co-Editors & Revision Notes
    const coSec = el("section", "studio-panel");
    coSec.append(el("h2", "section-label", "2. Co-Editors & Revision Notes"));
    const metaRow = el("div", "studio-row-4");
    const slotDate = input("date", "slotDate");
    const slotSection = input("select", "slotSection");
    slotSection.append(new Option("Article", "Article"), new Option("Opinion", "Opinion"));
    const slotTopic = input("select", "slotTopic");
    S.SUBCATEGORIES.forEach(t => slotTopic.append(new Option(t, t)));
    const slotStatus = input("select", "slotStatus");
    ["Planned", "Drafting", "Ready", "Submitted", "Published"].forEach(st => slotStatus.append(new Option(st, st)));
    metaRow.append(field("Target Date", slotDate), field("Format", slotSection), field("Topic", slotTopic), field("Slot Status", slotStatus));

    const editorRow = el("div", "studio-row-2");
    const leadSel = input("select", "leadEditor");
    ["Dohyun Lee", "Olivia Han"].forEach(n => leadSel.append(new Option(n, n)));
    const revSel = input("select", "reviewer");
    ["Olivia Han", "Dohyun Lee"].forEach(n => revSel.append(new Option(n, n)));
    editorRow.append(field("Lead Writer", leadSel), field("Reviewing Co-Editor", revSel));

    const revNotes = input("textarea", "revisionNotes", { rows: "3", placeholder: "Leave edit requests, angle checks, or handoff notes for your co-editor…" });
    const stampBtn = el("button", "btn-ghost", "+ Stamp My Initials & Time"); stampBtn.type = "button";
    coSec.append(metaRow, editorRow, field("Shared Revision Notes", revNotes), stampBtn);

    // 3. Headline & Cover Media
    const headSec = el("section", "studio-panel");
    headSec.append(el("h2", "section-label", "3. Headline"));
    const headlineInput = input("text", "headline", { maxlength: "150", placeholder: "Write a clear, neutral English headline (5–150 chars)…" });
    const headlineCount = el("span", "studio-counter", "0 / 150 chars");
    const coverInput = input("url", "imageUrl", { placeholder: "https://… (optional cover photo URL for article card)" });
    headSec.append(field("Headline", headlineInput), headlineCount, field("Article Cover Image URL (optional)", coverInput));

    // 4. Hook & Intro
    const hookSec = el("section", "studio-panel");
    hookSec.append(el("h2", "section-label", "4. Hook & Intro"));
    const hookInput = input("textarea", "hook", { rows: "3", placeholder: "Opening 1–3 sentences that draw the reader in without spin…" });
    const prependCheck = check("prependHook", "Prepend Hook & Intro above Body when submitting to Articles");
    hookSec.append(field("Opening Hook & Lead Paragraph", hookInput), prependCheck);

    // 5. Article / Opinion Body + Live Counters + Direct Articles Table Actions
    const bodySec = el("section", "studio-panel");
    bodySec.append(el("h2", "section-label", "5. Article / Opinion Body"));
    const bodyInput = input("textarea", "body", { rows: "15", placeholder: "Draft your Article or Opinion here. Separate paragraphs with a blank line…" });
    const badgeBar = el("div", "studio-live-badges");
    const charBadge = el("span", "live-badge");
    const wordBadge = el("span", "live-badge");
    const srcBadge = el("span", "live-badge");
    const catBadge = el("span", "live-badge");
    badgeBar.append(charBadge, wordBadge, srcBadge, catBadge);

    const submitRow = el("div", "studio-submit-row");
    const submitQueueBtn = el("button", "btn-ghost", "Submit to Articles Queue"); submitQueueBtn.type = "button";
    const publishLiveBtn = el("button", "btn", "Approve & Publish Live"); publishLiveBtn.type = "button";
    const publishedLinkWrap = el("span", "studio-pub-link");
    const articleMsg = msgBox();
    submitRow.append(submitQueueBtn, publishLiveBtn, publishedLinkWrap);
    bodySec.append(field("Full Draft (English)", bodyInput, "Must reach 300+ characters and include 2+ verified https:// sources before submitting to site."), badgeBar, submitRow, articleMsg);

    // 7. Cross-Verified Sources (2+ URLs)
    const srcSec = el("section", "studio-panel");
    srcSec.append(el("h2", "section-label", "7. Cross-Verified Sources (2+ URLs)"));
    const srcListWrap = el("div", "studio-src-list");
    const addSrcBtn = el("button", "btn-ghost", "+ Add Source URL"); addSrcBtn.type = "button";
    srcSec.append(srcListWrap, addSrcBtn);

    mainCol.append(coSec, headSec, hookSec, bodySec, srcSec);

    // 6. English Expression Phrase Bank
    const phraseSec = el("section", "studio-panel");
    phraseSec.append(el("h2", "section-label", "6. English Expression Phrase Bank"));
    phraseSec.append(el("p", "muted studio-help", "Click any phrase to insert it at your cursor in the Article / Opinion Body."));
    const phraseGroupsWrap = el("div", "phrase-groups");
    const customPhraseRow = el("div", "studio-inline-add");
    const customPhraseInput = input("text", "customPhrase", { placeholder: "Add custom editorial phrase…" });
    const customPhraseBtn = el("button", "btn-ghost", "+ Save"); customPhraseBtn.type = "button";
    customPhraseRow.append(customPhraseInput, customPhraseBtn);
    phraseSec.append(phraseGroupsWrap, customPhraseRow);

    // 8. AI Editorial Feedback Notes
    const aiSec = el("section", "studio-panel");
    aiSec.append(el("h2", "section-label", "8. AI Editorial Feedback"));
    const aiFeedbackInput = input("textarea", "aiFeedback", { rows: "20", placeholder: "Paste neutral-tone checks, grammar fixes, or AI-cliche review notes here (internal only)…" });
    const aiFeedbackBtn = el("button", "btn", "✨ Get AI Feedback"); aiFeedbackBtn.type = "button";
    const aiFeedbackMsg = el("p", "muted studio-help", "Reads your draft and adds notes on English, AI-sounding phrases and facts to verify. It never rewrites your body.");
    aiSec.append(aiFeedbackBtn, aiFeedbackMsg, field("Editorial Feedback Notes", aiFeedbackInput));
    aiFeedbackBtn.onclick = async () => {
      const s = getSlot();
      aiFeedbackBtn.disabled = true;
      aiFeedbackMsg.textContent = "AI is reading your draft… (about 20–40 seconds)";
      try {
        const data = await S.aiFeedback({
          section: s.section, headline: s.headline || "", hook: s.hook || "", body: s.body || "",
          sources: s.sources || []
        });
        s.aiFeedback = data.feedback; // each run replaces the old notes
        aiFeedbackInput.value = s.aiFeedback;
        persist(true);
        aiFeedbackMsg.textContent = "Done. Previous notes were replaced.";
      } catch (err) {
        aiFeedbackMsg.textContent = err.message || "AI Feedback failed.";
      } finally { aiFeedbackBtn.disabled = false; }
    };

    // 9. Instagram (@teenagerslens) 6-7 Slide Carousel Copy + Live 4:5 Post Demo Viewer + Upload to Instagram
    const igSec = el("section", "studio-panel");
    const igSecHead = el("div", "studio-panel-head");
    igSecHead.append(el("h2", "section-label", "Instagram Carousel · @teenagerslens (6–7 slides)"));
    const syncIgBtn = el("button", "btn", "✨ Build post from Write draft"); syncIgBtn.type = "button";
    igSecHead.append(syncIgBtn);

    const igLayout = el("div", "studio-ig-layout");
    const igEditorCol = el("div", "studio-ig-editor");
    const slideTabs = el("div", "studio-slide-tabs");
    const slide7Toggle = check("useSlide7", "Include Slide 7 (CTA slide)");
    const slideKicker = input("text", "slideKicker", { placeholder: "Slide top kicker (e.g. 01 · WHAT HAPPENED)" });
    const slideTitle = input("text", "slideTitle", { placeholder: "Slide bold headline…" });
    const slideBody = input("textarea", "slideBody", { rows: "3", placeholder: "Short, crisp card text (1–2 sentences)…" });
    const slideBgUrl = input("url", "slideBgUrl", { placeholder: "https://… or attach photo below" });
    const slideBgFile = input("file", "slideBgFile", { accept: "image/*" });
    const clearBgBtn = el("button", "btn-ghost", "Clear Slide Photo"); clearBgBtn.type = "button";
    const bgFileRow = el("div", "studio-bg-row");
    bgFileRow.append(slideBgFile, clearBgBtn);
    const igCaptionInput = input("textarea", "igCaption", { rows: "4", placeholder: "Instagram caption & hashtags…" });
    const igCopyRow = el("div", "studio-submit-row");
    const copyIgAllBtn = el("button", "btn-ghost", "Copy All Slides & Caption"); copyIgAllBtn.type = "button";
    const uploadIgBtn = el("button", "btn", "Upload to Instagram"); uploadIgBtn.type = "button";
    igCopyRow.append(copyIgAllBtn, uploadIgBtn);
    const igMsg = msgBox();
    // Photo finder: searches openly licensed photos (Openverse) with keywords pulled from the slide text
    const finderBox = el("div", "studio-photo-finder");
    const finderRow = el("div", "studio-inline-add");
    const finderQuery = input("text", "photoQuery", { placeholder: "Keywords, e.g. supreme court korea" });
    const finderBtn = el("button", "btn-ghost", "🔎 Search"); finderBtn.type = "button";
    const finderSuggestBtn = el("button", "btn-ghost", "Keywords from slide"); finderSuggestBtn.type = "button";
    const aiPickBtn = el("button", "btn", "✨ AI Pick for this slide"); aiPickBtn.type = "button";
    finderRow.append(finderQuery, finderSuggestBtn, finderBtn, aiPickBtn);
    const finderGrid = el("div", "studio-photo-grid");
    const finderNote = el("p", "muted studio-help", "✨ AI Pick reads the slide and article, searches openly licensed photos and looks at them to choose the best fits (with reasons). 🔎 Search is a plain keyword search. Picking a photo sets this slide's background and adds a photo credit to the caption.");
    finderBox.append(el("p", "field-label", "AI Photo Finder"), finderRow, finderNote, finderGrid);

    const textRow = el("div", "studio-row-2");
    textRow.append(field("Slide Kicker", slideKicker), field("Slide Headline", slideTitle));
    igEditorCol.append(slideTabs, slide7Toggle, textRow,
      field("Slide Body Copy", slideBody), finderBox, field("Slide Background Photo (URL or Upload)", slideBgUrl), bgFileRow,
      field("Instagram Post Caption", igCaptionInput), igCopyRow, igMsg);

    // Live 4:5 Instagram Post Demo Viewer
    const igPreviewCol = el("div", "studio-ig-preview-wrap");
    const igPhone = el("div", "ig-mock");
    const igTopBar = el("div", "ig-mock-head");
    const igAvatar = el("div", "ig-mock-avatar", "TL");
    const igMeta = el("div", "ig-mock-user");
    igMeta.append(el("strong", null, "teenagerslens"), el("span", null, "The Teenagers' Lens · Daily Edition"));
    igTopBar.append(igAvatar, igMeta, el("span", "ig-mock-dots", "•••"));

    const igStage = el("div", "ig-mock-stage");
    const igBgImg = document.createElement("img"); igBgImg.className = "ig-mock-bg"; igBgImg.alt = "";
    const igScrim = el("div", "ig-mock-scrim");
    const igContent = el("div", "ig-mock-content");
    const igPvKicker = el("span", "ig-mock-kicker");
    const igPvTitle = el("h3", "ig-mock-title");
    const igPvBody = el("p", "ig-mock-body");
    const igPvFoot = el("div", "ig-mock-foot");
    const igPvBrand = el("span", null, "@teenagerslens");
    const igPvNum = el("span", null, "1 / 7");
    igPvFoot.append(igPvBrand, igPvNum);
    igContent.append(igPvKicker, igPvTitle, igPvBody, igPvFoot);

    const igPrevBtn = el("button", "ig-nav ig-nav-prev", "‹"); igPrevBtn.type = "button"; igPrevBtn.setAttribute("aria-label", "Previous slide");
    const igNextBtn = el("button", "ig-nav ig-nav-next", "›"); igNextBtn.type = "button"; igNextBtn.setAttribute("aria-label", "Next slide");
    const igCountPill = el("span", "ig-count-pill", "1/7");
    igStage.append(igBgImg, igScrim, igContent, igPrevBtn, igNextBtn, igCountPill);

    const igActionBar = el("div", "ig-mock-actions", "♡   💬   ↗");
    const igDotRow = el("div", "ig-mock-dots-row");
    const igCapPreview = el("p", "ig-mock-caption");
    igPhone.append(igTopBar, igStage, igActionBar, igDotRow, igCapPreview);

    const igQueueBox = el("div", "ig-queue-box");
    igPreviewCol.append(el("p", "field-label", "Live 4:5 Instagram Feed Preview"), igPhone, igQueueBox);

    igLayout.append(igEditorCol, igPreviewCol);
    igSec.append(igSecHead, igLayout);

    sideCol.append(phraseSec, aiSec);
    igPane.append(igSec); // own tab, full width: slide editor beside the 4:5 preview

    // Helpers
    function composeBodyForSubmit(slot) {
      const hook = (slot.hook || "").trim();
      const body = (slot.body || "").trim();
      if (slot.prependHook && hook) return body ? hook + "\n\n" + body : hook;
      return body;
    }

    function insertAtCursor(txt) {
      const s = getSlot();
      const start = bodyInput.selectionStart ?? bodyInput.value.length;
      const end = bodyInput.selectionEnd ?? bodyInput.value.length;
      const before = bodyInput.value.slice(0, start);
      const after = bodyInput.value.slice(end);
      const spacer = before && !/\s$/.test(before) ? " " : "";
      bodyInput.value = before + spacer + txt + after;
      s.body = bodyInput.value;
      const pos = start + spacer.length + txt.length;
      bodyInput.focus();
      bodyInput.setSelectionRange(pos, pos);
      updateCounters();
      persist(false);
    }

    function updateCounters() {
      const s = getSlot();
      const combined = composeBodyForSubmit(s);
      const chars = combined.length;
      const words = combined ? combined.trim().split(/\s+/).filter(Boolean).length : 0;
      const mins = Math.max(1, Math.round(words / 180));
      const validSrcs = new Set((s.sources || []).map(S.safeUrl).filter(Boolean)).size;
      const hLen = (s.headline || "").trim().length;

      headlineCount.textContent = `${hLen} / 150 chars` + (hLen > 0 && hLen < 5 ? " (min 5)" : "");
      charBadge.textContent = chars >= 300 ? `✓ ${chars} chars (300+ met)` : `${chars} / 300 chars`;
      charBadge.className = "live-badge " + (chars >= 300 ? "is-ok" : "is-warn");
      wordBadge.textContent = `${words} words · ~${mins} min read`;
      wordBadge.className = "live-badge";
      srcBadge.textContent = validSrcs >= 2 ? `✓ ${validSrcs} sources (2+ met)` : `${validSrcs} / 2+ sources`;
      srcBadge.className = "live-badge " + (validSrcs >= 2 ? "is-ok" : "is-warn");
      catBadge.textContent = S.formatCategory(s.section, s.topic);
      catBadge.className = "live-badge";
    }

    function renderLog() {
      logGrid.replaceChildren();
      state.slots.forEach(s => {
        const card = el("button", "studio-slot-card" + (s.id === state.activeSlotId ? " is-active" : ""));
        card.type = "button";
        const top = el("div", "studio-slot-top");
        top.append(el("span", "issue-topic", s.section + " · " + s.topic), el("span", "slot-status-pill", s.status || "Drafting"));
        const title = el("strong", "slot-title", (s.headline || "").trim() || "(Untitled " + s.section + " draft)");
        const meta = el("span", "slot-meta", `${s.date} · ${s.leadEditor}`);
        card.append(top, title, meta);
        card.onclick = () => { state.activeSlotId = s.id; activeSlideIdx = 0; renderAll(); persist(false); };
        logGrid.append(card);
      });
    }

    function renderSources() {
      const s = getSlot();
      srcListWrap.replaceChildren();
      s.sources.forEach((val, idx) => {
        const row = el("div", "studio-src-row");
        const inp = input("url", "src_" + idx, { placeholder: "https://… (verified outlet #" + (idx + 1) + ")" });
        inp.value = val || "";
        const st = el("span", "src-valid-dot " + (S.safeUrl(val) ? "is-ok" : ""), S.safeUrl(val) ? "✓" : "·");
        inp.oninput = () => {
          s.sources[idx] = inp.value;
          const okUrl = !!S.safeUrl(inp.value);
          st.textContent = okUrl ? "✓" : "·";
          st.className = "src-valid-dot " + (okUrl ? "is-ok" : "");
          updateCounters();
          persist(false);
        };
        row.append(inp, st);
        if (s.sources.length > 2) {
          const rm = el("button", "btn-ghost studio-mini-btn", "×"); rm.type = "button";
          rm.onclick = () => { s.sources.splice(idx, 1); renderSources(); updateCounters(); persist(false); };
          row.append(rm);
        }
        srcListWrap.append(row);
      });
    }

    function renderPhraseBank() {
      phraseGroupsWrap.replaceChildren();
      const groups = state.customPhrases && state.customPhrases.length
        ? [...PHRASE_BANK, { group: "Saved Team Phrases", items: state.customPhrases }]
        : PHRASE_BANK;
      groups.forEach(g => {
        const box = el("div", "phrase-group");
        box.append(el("span", "phrase-group-title", g.group));
        const chips = el("div", "phrase-chips");
        g.items.forEach(txt => {
          const b = el("button", "chip phrase-chip", txt); b.type = "button";
          b.onclick = () => insertAtCursor(txt);
          chips.append(b);
        });
        box.append(chips);
        phraseGroupsWrap.append(box);
      });
    }

    function activeSlideList(s) {
      return s.useSlide7 ? s.igSlides.slice(0, 7) : s.igSlides.slice(0, 6);
    }

    function renderIgPreview() {
      const s = getSlot();
      const slides = activeSlideList(s);
      if (activeSlideIdx >= slides.length) activeSlideIdx = slides.length - 1;
      if (activeSlideIdx < 0) activeSlideIdx = 0;
      const cur = slides[activeSlideIdx] || { kicker: "", title: "", body: "", bgImage: "" };

      slideTabs.replaceChildren();
      slides.forEach((_, idx) => {
        const b = el("button", "chip" + (idx === activeSlideIdx ? " is-selected" : ""), "S" + (idx + 1));
        b.type = "button";
        b.setAttribute("aria-pressed", String(idx === activeSlideIdx));
        b.onclick = () => { activeSlideIdx = idx; renderIgEditorFields(); renderIgPreview(); };
        slideTabs.append(b);
      });

      const bg = cur.bgImage || safeImgSrc(s.imageUrl) || "";
      if (bg) {
        igBgImg.src = bg;
        igBgImg.hidden = false;
        igStage.classList.add("has-photo");
      } else {
        igBgImg.removeAttribute("src");
        igBgImg.hidden = true;
        igStage.classList.remove("has-photo");
      }

      igPvKicker.textContent = cur.kicker || (activeSlideIdx === 0 ? "THE TEENAGERS' LENS" : `SLIDE ${activeSlideIdx + 1}`);
      igPvTitle.textContent = cur.title || s.headline || "Slide headline";
      igPvBody.textContent = cur.body || (activeSlideIdx === 0 ? (s.hook || "Draft preview copy appears live here.") : "");
      igPvNum.textContent = `${activeSlideIdx + 1} / ${slides.length}`;
      igCountPill.textContent = `${activeSlideIdx + 1}/${slides.length}`;
      igPrevBtn.disabled = activeSlideIdx === 0;
      igNextBtn.disabled = activeSlideIdx === slides.length - 1;

      igDotRow.replaceChildren();
      slides.forEach((_, idx) => {
        const d = el("span", "ig-dot" + (idx === activeSlideIdx ? " is-active" : ""));
        igDotRow.append(d);
      });

      igCapPreview.replaceChildren();
      igCapPreview.append(el("strong", null, "teenagerslens "), document.createTextNode(s.igCaption || ""));
    }

    function renderIgEditorFields() {
      const s = getSlot();
      const slides = activeSlideList(s);
      const cur = slides[activeSlideIdx] || s.igSlides[0];
      slide7Toggle.querySelector("input").checked = !!s.useSlide7;
      slideKicker.value = cur.kicker || "";
      slideTitle.value = cur.title || "";
      slideBody.value = cur.body || "";
      slideBgUrl.value = (cur.bgImage && !cur.bgImage.startsWith("data:")) ? cur.bgImage : "";
      igCaptionInput.value = s.igCaption || "";
    }

    function renderIgQueue() {
      igQueueBox.replaceChildren();
      const q = state.igQueue || [];
      if (!q.length) return;
      igQueueBox.append(el("p", "field-label", `Instagram Upload Queue (${q.length})`));
      q.slice(0, 4).forEach(item => {
        const row = el("div", "ig-queue-item");
        const top = el("div", "studio-slot-top");
        top.append(el("strong", null, item.headline || "Carousel Draft"), el("span", "slot-status-pill", item.status));
        const meta = el("p", "byline", `${item.slideCount} slides · queued by ${item.queuedBy} · ${niceDate(item.queuedAt)}`);
        const copyBtn = el("button", "btn-ghost studio-mini-btn", "Copy IG Bundle JSON"); copyBtn.type = "button";
        copyBtn.onclick = async () => {
          try { await navigator.clipboard.writeText(JSON.stringify(item, null, 2)); igMsg.textContent = "Copied queued Instagram JSON bundle."; }
          catch { igMsg.textContent = "Clipboard unavailable."; }
        };
        row.append(top, meta, copyBtn);
        igQueueBox.append(row);
      });
    }

    function renderAll() {
      const s = normalizeSlot(getSlot());
      renderLog();
      slotDate.value = s.date || "";
      slotSection.value = s.section || "Article";
      slotTopic.value = s.topic || "Politics";
      slotStatus.value = s.status || "Drafting";
      leadSel.value = s.leadEditor || "Dohyun Lee";
      revSel.value = s.reviewer || "Olivia Han";
      revNotes.value = s.revisionNotes || "";
      headlineInput.value = s.headline || "";
      coverInput.value = s.imageUrl || "";
      hookInput.value = s.hook || "";
      prependCheck.querySelector("input").checked = !!s.prependHook;
      bodyInput.value = s.body || "";
      aiFeedbackInput.value = s.aiFeedback || "";
      publishedLinkWrap.replaceChildren();
      if (s.articleId) {
        const lnk = el("a", "permalink", "View Article →");
        lnk.href = "article.html?id=" + encodeURIComponent(s.articleId);
        publishedLinkWrap.append(lnk);
      }
      renderSources();
      renderPhraseBank();
      renderIgEditorFields();
      renderIgPreview();
      renderIgQueue();
      updateCounters();
    }

    // Bindings
    addSlotBtn.onclick = () => {
      const last = state.slots[state.slots.length - 1];
      const baseMs = last && last.date ? new Date(last.date + "T00:00:00Z").getTime() : Date.now();
      const nextDate = new Date(baseMs + 86400000).toISOString().slice(0, 10);
      const nextSec = last && last.section === "Article" ? "Opinion" : "Article";
      const nextLead = last && last.leadEditor === "Dohyun Lee" ? "Olivia Han" : "Dohyun Lee";
      const id = "slot-" + Date.now().toString(36);
      state.slots.push(normalizeSlot({
        id, date: nextDate, section: nextSec, topic: "Politics",
        leadEditor: nextLead, reviewer: nextLead === "Dohyun Lee" ? "Olivia Han" : "Dohyun Lee",
        status: "Planned", headline: "", imageUrl: "", hook: "", prependHook: true, body: "",
        sources: ["", ""], revisionNotes: "", aiFeedback: "", useSlide7: true, igSlides: defaultIgSlides(""),
        igCaption: defaultStudioState().slots[0].igCaption, articleId: ""
      }));
      state.activeSlotId = id;
      activeSlideIdx = 0;
      renderAll();
      persist(true);
    };

    const bindSlotField = (node, key, opts = {}) => {
      const ev = node.tagName === "SELECT" || node.type === "checkbox" || node.type === "date" ? "change" : "input";
      node.addEventListener(ev, () => {
        const s = getSlot();
        s[key] = node.type === "checkbox" ? node.checked : node.value;
        if (opts.refreshLog) renderLog();
        if (opts.refreshCounters) updateCounters();
        if (opts.refreshPreview) renderIgPreview();
        persist(false);
      });
    };
    bindSlotField(slotDate, "date", { refreshLog: true });
    bindSlotField(slotSection, "section", { refreshLog: true, refreshCounters: true });
    bindSlotField(slotTopic, "topic", { refreshLog: true, refreshCounters: true });
    bindSlotField(slotStatus, "status", { refreshLog: true });
    bindSlotField(leadSel, "leadEditor", { refreshLog: true });
    bindSlotField(revSel, "reviewer");
    bindSlotField(revNotes, "revisionNotes");
    bindSlotField(headlineInput, "headline", { refreshLog: true, refreshCounters: true, refreshPreview: true });
    bindSlotField(coverInput, "imageUrl", { refreshPreview: true });
    bindSlotField(hookInput, "hook", { refreshCounters: true, refreshPreview: true });
    bindSlotField(prependCheck.querySelector("input"), "prependHook", { refreshCounters: true });
    bindSlotField(bodyInput, "body", { refreshCounters: true });
    bindSlotField(aiFeedbackInput, "aiFeedback");

    stampBtn.onclick = () => {
      const s = getSlot();
      const stamp = `[${me.display_name} · ${new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}] `;
      revNotes.value = revNotes.value ? revNotes.value.trimEnd() + "\n" + stamp : stamp;
      s.revisionNotes = revNotes.value;
      revNotes.focus();
      persist(false);
    };

    addSrcBtn.onclick = () => {
      const s = getSlot();
      if (s.sources.length < 6) { s.sources.push(""); renderSources(); persist(false); }
    };

    customPhraseBtn.onclick = () => {
      const v = customPhraseInput.value.trim();
      if (!v) return;
      state.customPhrases = state.customPhrases || [];
      if (!state.customPhrases.includes(v)) state.customPhrases.push(v);
      customPhraseInput.value = "";
      renderPhraseBank();
      persist(true);
    };

    // IG Bindings
    slide7Toggle.querySelector("input").onchange = e => {
      const s = getSlot();
      s.useSlide7 = e.target.checked;
      renderIgPreview();
      persist(false);
    };
    const bindSlideField = (node, key) => {
      node.addEventListener("input", () => {
        const s = getSlot();
        const cur = s.igSlides[activeSlideIdx];
        if (!cur) return;
        cur[key] = node.value;
        renderIgPreview();
        persist(false);
      });
    };
    bindSlideField(slideKicker, "kicker");
    bindSlideField(slideTitle, "title");
    bindSlideField(slideBody, "body");
    bindSlideField(slideBgUrl, "bgImage");

    slideBgFile.onchange = async () => {
      const f = slideBgFile.files && slideBgFile.files[0];
      if (!f) return;
      try {
        const dataUrl = await compressImageFile(f);
        const s = getSlot();
        s.igSlides[activeSlideIdx].bgImage = dataUrl;
        renderIgPreview();
        persist(false);
      } catch (err) { igMsg.textContent = err.message; }
      slideBgFile.value = "";
    };
    clearBgBtn.onclick = () => {
      const s = getSlot();
      s.igSlides[activeSlideIdx].bgImage = "";
      slideBgUrl.value = "";
      renderIgPreview();
      persist(false);
    };
    // ---- Photo finder ----
    // ponytail: keyword extraction is a stopword filter, not an LLM; swap in a real model call if a server/API key is added later.
    const STOP = new Set("the a an and or of to in on for at by with from is are was were be as it its this that these those what how why who when where will would can could should about into over after before than then their there our your his her they them we you i not no yes new swipe read more full story here goes".split(" "));
    const suggestKeywords = () => {
      const s = getSlot();
      const cur = activeSlideList(s)[activeSlideIdx] || {};
      const text = [cur.title, cur.body, s.headline].filter(Boolean).join(" ");
      const words = (text.toLowerCase().match(/[a-z][a-z'-]{2,}/g) || []).filter(w => !STOP.has(w));
      return [...new Set(words)].slice(0, 4).join(" ");
    };
    async function findPhotos() {
      const q = (finderQuery.value || "").trim() || suggestKeywords();
      if (!q) { igMsg.textContent = "Type a few keywords or write the slide headline first."; return; }
      finderQuery.value = q;
      finderBtn.disabled = true;
      finderGrid.replaceChildren(el("p", "muted", "Searching openly licensed photos…"));
      try {
        const url = "https://api.openverse.org/v1/images/?page_size=12&license_type=modification&mature=false&q=" + encodeURIComponent(q);
        const res = await fetch(url);
        if (!res.ok) throw new Error("Photo search is busy (HTTP " + res.status + "). Try again in a minute.");
        const data = await res.json();
        const items = (data.results || []).filter(r => S.safeUrl(r.url) && S.safeUrl(r.thumbnail || r.url));
        finderGrid.replaceChildren();
        if (!items.length) { finderGrid.append(el("p", "muted", "No photos found — try broader keywords.")); return; }
        items.forEach(r => {
          const b = el("button", "studio-photo-pick"); b.type = "button";
          b.title = (r.title || "Photo") + " — " + (r.creator || "unknown") + " · CC " + String(r.license || "").toUpperCase();
          const img = document.createElement("img");
          img.src = S.safeUrl(r.thumbnail || r.url); img.alt = r.title || "Photo option"; img.loading = "lazy";
          b.append(img);
          b.onclick = () => pickPhoto(r);
          finderGrid.append(b);
        });
      } catch (err) {
        finderGrid.replaceChildren(el("p", "muted", err.message || "Photo search failed."));
      } finally { finderBtn.disabled = false; }
    }
    function pickPhoto(r) {
      const s = getSlot();
      const cur = s.igSlides[activeSlideIdx];
      if (!cur) return;
      cur.bgImage = S.safeUrl(r.url);
      const lic = "CC " + String(r.license || "").toUpperCase() + (r.license_version ? " " + r.license_version : "");
      const credit = "📷 " + (r.creator || "Unknown") + " / " + lic + " via Openverse";
      if (!(s.igCaption || "").includes(credit)) s.igCaption = ((s.igCaption || "").trim() + "\n" + credit).trim();
      igCaptionInput.value = s.igCaption;
      slideBgUrl.value = cur.bgImage;
      renderIgPreview();
      persist(false);
      igMsg.textContent = "Photo set for slide " + (activeSlideIdx + 1) + ". Credit added to caption: " + credit;
    }
    async function aiPick() {
      const s = getSlot();
      const cur = activeSlideList(s)[activeSlideIdx] || {};
      aiPickBtn.disabled = true;
      finderGrid.replaceChildren(el("p", "muted", "AI is reading the slide and looking at photos… (about 10–20 seconds)"));
      try {
        const data = await S.aiPhotoPick({
          headline: s.headline || "", kicker: cur.kicker || "", slideTitle: cur.title || "",
          slideBody: cur.body || "", article: [s.hook, s.body].filter(Boolean).join("\n\n").slice(0, 3000)
        });
        finderGrid.replaceChildren();
        if (data && data.queries) finderQuery.value = data.queries[0] || finderQuery.value;
        const picks = (data && data.picks) || [];
        if (!picks.length) { finderGrid.append(el("p", "muted", "AI found no good fit — try 🔎 Search with your own keywords.")); return; }
        picks.forEach(r => {
          const card = el("div", "studio-ai-pick");
          const b = el("button", "studio-photo-pick"); b.type = "button";
          b.title = (r.title || "Photo") + " — " + (r.creator || "unknown");
          const img = document.createElement("img");
          img.src = S.safeUrl(r.thumbnail || r.url); img.alt = r.title || "AI photo pick"; img.loading = "lazy";
          b.append(img);
          b.onclick = () => pickPhoto(r);
          card.append(b, el("p", "studio-ai-reason", r.reason || ""));
          finderGrid.append(card);
        });
      } catch (err) {
        finderGrid.replaceChildren(el("p", "muted", err.message || "AI Photo Pick failed."));
      } finally { aiPickBtn.disabled = false; }
    }
    aiPickBtn.onclick = aiPick;
    finderSuggestBtn.onclick = () => { finderQuery.value = suggestKeywords(); findPhotos(); };
    finderBtn.onclick = findPhotos;
    finderQuery.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); findPhotos(); } });

    igCaptionInput.oninput = () => {
      const s = getSlot();
      s.igCaption = igCaptionInput.value;
      renderIgPreview();
      persist(false);
    };
    igPrevBtn.onclick = () => { if (activeSlideIdx > 0) { activeSlideIdx--; renderIgEditorFields(); renderIgPreview(); } };
    igNextBtn.onclick = () => {
      const max = activeSlideList(getSlot()).length - 1;
      if (activeSlideIdx < max) { activeSlideIdx++; renderIgEditorFields(); renderIgPreview(); }
    };

    // AI turns the Write-tab draft into slides 1-6 + caption. Photos and slide 7 stay as they are.
    const draftKey = s => [s.section, s.headline, s.hook, s.body].map(v => v || "").join("\u0000");
    async function buildIgFromDraft() {
      const s = getSlot();
      if (!(s.headline || s.hook || s.body || "").trim()) { igMsg.textContent = "Write a headline, hook or body in the Write tab first."; return; }
      syncIgBtn.disabled = true;
      igMsg.textContent = "AI is turning your Write draft into a carousel… (about 20–40 seconds)";
      try {
        const data = await S.aiIgDraft({
          section: s.section, headline: s.headline || "", hook: s.hook || "", body: s.body || "", sources: s.sources || []
        });
        (data.slides || []).forEach((sl, i) => {
          if (!s.igSlides[i]) return;
          Object.assign(s.igSlides[i], { kicker: sl.kicker, title: sl.title, body: sl.body });
        });
        if (!s.igSlides[0].bgImage) s.igSlides[0].bgImage = safeImgSrc(s.imageUrl) || "";
        // keep photo credits that were added by the photo finder
        const credits = (s.igCaption || "").split("\n").filter(l => l.startsWith("📷")).join("\n");
        s.igCaption = [data.caption || "", credits].filter(Boolean).join("\n\n");
        s.igDraftKey = draftKey(s);
        renderIgEditorFields();
        renderIgPreview();
        persist(true);
        igMsg.textContent = "Built slides 1–6 and the caption from your Write draft. Edit anything you like.";
      } catch (err) {
        igMsg.textContent = err.message || "AI post drafting failed.";
      } finally { syncIgBtn.disabled = false; }
    }
    syncIgBtn.onclick = buildIgFromDraft;
    // Opening the Instagram tab rebuilds the post when the Write draft changed since the last build.
    igTabBtn.addEventListener("click", () => {
      const s = getSlot();
      if (syncIgBtn.disabled || !(s.headline || s.hook || s.body || "").trim() || s.igDraftKey === draftKey(s)) return;
      const hasText = activeSlideList(s).slice(1, 6).some(sl => (sl.body || "").trim());
      if (hasText && !confirm("Your Write draft changed. Rebuild the Instagram slides and caption from it? (Photos stay.)")) {
        s.igDraftKey = draftKey(s); persist(false); return;
      }
      buildIgFromDraft();
    });

    copyIgAllBtn.onclick = async () => {
      const s = getSlot();
      const text = activeSlideList(s).map((sl, idx) => `Slide ${idx + 1} [${sl.kicker}]\n${sl.title}\n${sl.body}`).join("\n\n---\n\n")
        + "\n\n=== CAPTION ===\n" + (s.igCaption || "");
      try { await navigator.clipboard.writeText(text); igMsg.textContent = "Copied all carousel slides + caption!"; }
      catch { igMsg.textContent = "Clipboard blocked by browser."; }
    };

    uploadIgBtn.onclick = async () => {
      const s = getSlot();
      const slides = activeSlideList(s);
      const filledCount = slides.filter(sl => (sl.title || sl.body || "").trim()).length;
      if (filledCount < 3) {
        igMsg.textContent = "Fill in at least 3 carousel slides before queuing an Instagram upload.";
        return;
      }
      if (!(s.igCaption || "").trim()) {
        igMsg.textContent = "Add an Instagram caption before queuing upload.";
        return;
      }
      const entry = {
        id: "igq-" + Date.now().toString(36),
        slotId: s.id,
        headline: (s.headline || slides[0].title || "Untitled Carousel").trim(),
        slideCount: slides.length,
        slides: slides.map(sl => ({ kicker: sl.kicker, title: sl.title, body: sl.body, hasCustomPhoto: !!sl.bgImage })),
        caption: s.igCaption.trim(),
        sources: (s.sources || []).map(S.safeUrl).filter(Boolean),
        queuedBy: me.display_name,
        queuedAt: new Date().toISOString(),
        status: "Pending Editor Approval"
      };
      state.igQueue = [entry, ...(state.igQueue || [])].slice(0, 12);
      renderIgQueue();
      await persist(true);
      igMsg.textContent = "Queued for @teenagerslens upload! Final live Instagram posting runs only after Co-Editor approval (never exposes API tokens in browser).";
    };

    // Direct Articles Table Integration
    async function submitArticleFlow(publishNow) {
      const s = getSlot();
      articleMsg.textContent = "";
      const payload = {
        title: s.headline || "",
        image_url: s.imageUrl || "",
        body: composeBodyForSubmit(s),
        category: S.formatCategory(s.section, s.topic),
        sources: (s.sources || []).filter(Boolean)
      };
      const errs = S.checkArticle(payload);
      if (errs.length) { articleMsg.textContent = errs.join(" "); return; }
      if (publishNow && !confirm("Publish this " + s.section + " live on The Teenagers' Lens now?")) return;
      submitQueueBtn.disabled = true; publishLiveBtn.disabled = true;
      try {
        if (publishNow) {
          const res = await S.publishDirect(payload);
          s.status = "Published";
          if (res && res.id) s.articleId = res.id;
          articleMsg.textContent = "Published live to The Teenagers' Lens!";
        } else {
          const newId = await S.submit(payload);
          s.status = "Submitted";
          if (newId) s.articleId = newId;
          articleMsg.textContent = "Submitted to Review Queue! Visible in Admin -> Review queue.";
        }
        renderAll();
        await persist(true);
      } catch (err) {
        articleMsg.textContent = err.message;
      } finally {
        submitQueueBtn.disabled = false; publishLiveBtn.disabled = false;
      }
    }
    submitQueueBtn.onclick = () => submitArticleFlow(false);
    publishLiveBtn.onclick = () => submitArticleFlow(true);

    // Connect live Realtime Presence & Broadcast
    renderAll();
    try {
      remoteChannel = await S.studioConnect(me, patch => {
        if (patch && patch.fullData && Array.isArray(patch.fullData.slots)) {
          const incoming = patch.fullData;
          if (incoming._tab === TAB_ID) return;                          // our own save echoing back
          if ((incoming._rev || 0) < (state._rev || 0)) return;          // older than what we already have
          // Keep whatever is in the box being typed in right now (value + cursor).
          const ae = document.activeElement;
          const keep = ae && mount.contains(ae) && (ae.tagName === "TEXTAREA" || (ae.tagName === "INPUT" && /^(text|url|search)$/.test(ae.type)))
            ? { node: ae, v: ae.value, s: ae.selectionStart, e: ae.selectionEnd } : null;
          state = incoming;
          state.slots.forEach(normalizeSlot);
          renderAll();
          if (keep && document.contains(keep.node)) {
            if (keep.node.value !== keep.v) {
              keep.node.value = keep.v;
              keep.node.dispatchEvent(new Event("input", { bubbles: true }));
            }
            try { keep.node.setSelectionRange(keep.s, keep.e); } catch {}
          }
          syncBadge.textContent = "Updated by " + (patch.by || "Co-Editor");
        }
      }, list => renderPresence(list));
    } catch {}
  }

  // ---------- Page router ----------
  if (page === "home") {
    const latest = $("latest");
    if (briefings[0]) {
      briefingBlock(briefings[0], latest);
      const more = el("a", "permalink", "Open this briefing →");
      more.href = "briefing.html?d=" + encodeURIComponent(briefings[0].date);
      latest.append(more, subscribeBox());
    } else latest.append(el("p", "muted", "No briefings yet."));
    archive($("archive"), briefings[0] && briefings[0].date);
    community($("community"), 6);
  }
  if (page === "briefing") {
    const sp = new URLSearchParams(location.search);
    const d = document.body.dataset.briefingDate || sp.get("d");
    const issueIdx = parseInt(document.body.dataset.issue || sp.get("issue"), 10);
    const b = briefings.find(x => x.date === d) || briefings[0];
    if (b && issueIdx >= 1 && issueIdx <= (b.issues || []).length) {
      briefingSingleView(b, issueIdx, $("briefing"));
    } else if (b) {
      briefingBlock(b, $("briefing"));
      $("briefing").append(subscribeBox());
      document.title = (b.title || b.date) + " — The Teenagers' Lens";
    } else $("briefing").append(el("p", "muted", "Briefing not found."));
  }
  if (page === "articles") community($("community"));
  if (page === "article") articlePage($("article"));
  if (page === "write") writePage($("write"));
  if (page === "review") adminPage($("review"));
  if (page === "studio") studioPage($("studio"));
})();
