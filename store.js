// Data layer for Community Articles. Same async API in two modes:
//  - DEMO: localStorage only (no keys in config.js)
//  - LIVE: Supabase Auth + Postgres, permissions enforced by RLS in supabase.sql
(function () {
  const cfg = window.TL_CONFIG || {};
  const LIVE = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);

  const SECTIONS = ["Article", "Opinion"];
  const SUBCATEGORIES = ["Politics", "Econ", "Tech", "Environment", "Culture", "Sports", "Book"];
  const CATEGORIES = SECTIONS.flatMap(s => SUBCATEGORIES.map(t => `${s} · ${t}`));
  const STATUS = { pending: "Waiting for review", changes_requested: "Changes requested", rejected: "Not accepted", published: "Published", removed: "Taken down" };
  const GRADES = ["6", "7", "8", "9", "10", "11", "12"];
  const REACTION_KINDS = ["like", "thoughtful"];
  const isMissingEngagement = msg => /article_reactions|article_comments|public_reaction_counts|public_comments|admin_comment|42P01|schema cache/i.test(String(msg || ""));

  function parseCategory(raw) {
    const str = String(raw || "").trim();
    const parts = str.split(/\s*[·|/>]\s*/);
    if (parts.length >= 2 && SECTIONS.includes(parts[0])) {
      return { section: parts[0], topic: parts[1] };
    }
    if (str === "Opinion") return { section: "Opinion", topic: "Politics" };
    return { section: "Article", topic: str || "Politics" };
  }
  const formatCategory = (section, topic) => `${section} · ${topic}`;

  function safeUrl(u) {
    try { const p = new URL(String(u).trim()); return /^https?:$/.test(p.protocol) ? p.href : null; } catch { return null; }
  }

  function splitCover(raw) {
    const text = String(raw || "").trim();
    const m = text.match(/^!\[cover\]\((https?:\/\/[^\s)]+)\)\s*(?:\n\s*\n|\n|$)/);
    const image = m ? safeUrl(m[1]) : null;
    let rest = m ? text.slice(m[0].length).trim() : text;
    const sm = rest.match(/^::sub (.+)(?:\n\s*\n|\n|$)/);
    if (sm) rest = rest.slice(sm[0].length).trim();
    return { image, subtitle: sm ? sm[1].trim() : "", body: rest };
  }

  // Shared checks (the database repeats the important ones).
  function checkArticle(a) {
    const errs = [];
    const title = (a.title || "").trim(), body = splitCover(a.body || "").body, cat = (a.category || "").trim();
    const coverRaw = (a.image_url || "").trim();
    if (title.length < 5 || title.length > 150) errs.push("Title must be 5–150 characters.");
    if (body.length < 300) errs.push("Body must be at least 300 characters.");
    if (!cat || cat.length > 40) errs.push("Pick a category (or type your own, max 40 characters).");
    if (coverRaw && !safeUrl(coverRaw)) errs.push("Cover image URL must start with https:// or http://.");
    const urls = (a.sources || []).map(safeUrl).filter(Boolean);
    if (new Set(urls).size < 2) errs.push("Add at least 2 different source links (starting with https://).");
    return errs;
  }

  function checkProfile(p) {
    const errs = [];
    const n = (p.display_name || "").trim();
    if (n.length < 1 || n.length > 40) errs.push("Public name is required (max 40 characters).");
    if (!GRADES.includes(String(p.grade))) errs.push("Pick your grade.");
    if (p.under14 && !p.guardian_consent) errs.push("Under 14: a parent or guardian must agree before you can join.");
    if (!p.rules_agreed) errs.push("You must agree to the community rules.");
    return errs;
  }

  function checkSignup(p) {
    const errs = [];
    if (!/^\S+@\S+\.\S+$/.test(p.email || "")) errs.push("Enter a valid email.");
    if ((p.password || "").length < 8) errs.push("Password must be at least 8 characters.");
    return errs.concat(checkProfile(p));
  }

  const clean = a => {
    const pureBody = splitCover(a.body || "").body;
    const img = safeUrl(a.image_url || "");
    const sub = (a.subtitle || "").replace(/\s+/g, " ").trim().slice(0, 200);
    const withSub = sub ? `::sub ${sub}\n\n${pureBody}` : pureBody;
    return {
      title: a.title.trim(),
      body: img ? `![cover](${img})\n\n${withSub}` : withSub,
      category: a.category.trim(),
      sources: [...new Set(a.sources.map(safeUrl).filter(Boolean))].map(url => ({ url }))
    };
  };

  // ---------- DEMO (localStorage) ----------
  // ponytail: demo stores passwords in plain localStorage — preview only, never real accounts.
  function demoApi() {
    const K = { users: "tl_users", arts: "tl_articles", me: "tl_me", reacts: "tl_reactions", comments: "tl_comments" };
    const load = k => JSON.parse(localStorage.getItem(k) || "null");
    const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const now = () => new Date().toISOString();

    if (!load(K.users)) {
      save(K.users, [
        { id: "ed-dohyun", email: "dohyun@demo.lens", password: "demo1234", display_name: "Dohyun Lee", grade: "12", role: "editor" },
        { id: "ed-olivia", email: "olivia@demo.lens", password: "demo1234", display_name: "Olivia Han", grade: "12", role: "editor" },
        { id: "rp-sample", email: "reporter@demo.lens", password: "demo1234", display_name: "Sample Reporter", grade: "10", role: "reporter" }
      ]);
      const filler = " This is placeholder text for the layout preview. A real article explains what happened, why it matters, and who is affected, and every claim is backed by the sources listed below.";
      save(K.arts, [
        { id: "a-sample1", author_id: "rp-sample", status: "published", sample: true, category: "Article · Tech", title: "Sample: How phone bans changed our lunch break",
          body: "Sample article." + filler.repeat(3), sources: [{ url: "https://example.com/a" }, { url: "https://example.org/b" }], created_at: now(), published_at: now() },
        { id: "a-sample2", author_id: "rp-sample", status: "pending", sample: true, category: "Opinion · Tech", title: "Sample: Can AI tutors help with homework?",
          body: "Sample pending article." + filler.repeat(3), sources: [{ url: "https://example.com/c" }, { url: "https://example.org/d" }], created_at: now() }
      ]);
    }
    if (!load(K.reacts)) {
      save(K.reacts, [
        { target_key: "article:a-sample1", user_id: "ed-olivia", kind: "like", created_at: now() },
        { target_key: "article:a-sample1", user_id: "ed-dohyun", kind: "thoughtful", created_at: now() }
      ]);
    }
    if (!load(K.comments)) {
      save(K.comments, [
        { id: "c-sample1", target_key: "article:a-sample1", author_id: "ed-olivia", status: "visible",
          body: "Interesting look at how rules play out in daily school life — did teachers notice a change in afternoon classes too?",
          created_at: now() }
      ]);
    }

    const users = () => load(K.users) || [];
    const arts = () => load(K.arts) || [];
    const reacts = () => load(K.reacts) || [];
    const cmts = () => load(K.comments) || [];
    const me = () => { const id = load(K.me); return users().find(u => u.id === id) || null; };
    const pub = u => u && { id: u.id, display_name: u.display_name, grade: u.grade, role: u.role, suspended: !!u.suspended };
    const editor = () => { const m = me(); if (!m || m.role !== "editor") throw new Error("Editors only."); return m; };
    const withAuthor = a => {
      const u = users().find(x => x.id === a.author_id) || {};
      return { ...a, author_name: u.display_name, author_grade: u.grade, by_editor: u.role === "editor" };
    };
    const canSee = (a, m) => a.status === "published" || (m && (m.role === "editor" || m.id === a.author_id));

    return {
      async session() { return pub(me()); },
      async signUp(p) {
        const errs = checkSignup(p); if (errs.length) throw new Error(errs.join(" "));
        const list = users();
        if (list.some(u => u.email.toLowerCase() === p.email.toLowerCase())) throw new Error("That email already has an account.");
        const u = { id: uid(), email: p.email, password: p.password, display_name: p.display_name.trim(), grade: String(p.grade), role: "reporter",
          under14: !!p.under14, guardian_consent: !!p.guardian_consent, rules_agreed_at: now() };
        list.push(u); save(K.users, list); save(K.me, u.id);
        return { needsConfirm: false };
      },
      async signIn(email, password) {
        const u = users().find(x => x.email.toLowerCase() === String(email).toLowerCase() && x.password === password);
        if (!u) throw new Error("Wrong email or password.");
        save(K.me, u.id);
      },
      async signInWithGoogle() { throw new Error("Google sign-in is only available in LIVE mode."); },
      async completeProfile() { throw new Error("Profile setup is only needed after Google sign-in in LIVE mode."); },
      async signOut() { localStorage.removeItem(K.me); },
      async published() {
        return arts().filter(a => a.status === "published").map(withAuthor).sort((a, b) => b.published_at.localeCompare(a.published_at));
      },
      async article(id) {
        const a = arts().find(x => x.id === id);
        return a && canSee(a, me()) ? withAuthor(a) : null;
      },
      async mine() {
        const m = me(); if (!m) return [];
        return arts().filter(a => a.author_id === m.id).map(withAuthor).sort((a, b) => b.created_at.localeCompare(a.created_at));
      },
      async submit(a, id) {
        const m = me(); if (!m) throw new Error("Please log in first.");
        if (m.suspended) throw new Error("Your account is paused. Contact the editors.");
        const errs = checkArticle(a); if (errs.length) throw new Error(errs.join(" "));
        const list = arts();
        if (id) {
          const cur = list.find(x => x.id === id);
          if (!cur || cur.author_id !== m.id || !["pending", "changes_requested", "removed"].includes(cur.status)) throw new Error("You can't edit this article.");
          Object.assign(cur, clean(a), { status: "pending" });
          save(K.arts, list);
          return cur.id;
        }
        const row = { id: uid(), author_id: m.id, status: "pending", created_at: now(), ...clean(a) };
        list.push(row);
        save(K.arts, list);
        return row.id;
      },
      async publishDirect(a) {
        const id = await this.submit(a);
        await this.review(id, "approve", null);
        return { id };
      },
      async studioLoad() {
        editor();
        const saved = load("tl_studio");
        return { cloudReady: true, data: saved, updated_at: saved?.updated_at || null, updated_by: saved?.updated_by || null };
      },
      async studioSave(data, updatedBy) {
        editor();
        const wrapped = { ...data, updated_at: now(), updated_by: updatedBy || "Co-Editor" };
        save("tl_studio", wrapped);
        return { cloudReady: true, updated_at: wrapped.updated_at, updated_by: wrapped.updated_by };
      },
      async studioConnect(meUser, onRemote, onPresence) {
        if (onPresence) onPresence([{ id: meUser.id, name: meUser.display_name, role: meUser.role }]);
        let bc = null;
        if (typeof BroadcastChannel !== "undefined") {
          bc = new BroadcastChannel("tl_studio_demo");
          bc.onmessage = ev => { if (ev.data && onRemote) onRemote(ev.data); };
        }
        return {
          sendPatch(payload) { if (bc) bc.postMessage(payload); },
          close() { if (bc) bc.close(); }
        };
      },
      async queue() {
        const m = me(); if (!m || m.role !== "editor") return [];
        return arts().filter(a => a.status === "pending").map(withAuthor).sort((a, b) => a.created_at.localeCompare(b.created_at));
      },
      async review(id, action, note) {
        const m = me(); if (!m || m.role !== "editor") throw new Error("Editors only.");
        note = (note || "").trim();
        if (action !== "approve" && !note) throw new Error("Write a note so the reporter knows why.");
        const list = arts(), a = list.find(x => x.id === id && x.status === "pending");
        if (!a) throw new Error("This article is no longer waiting for review.");
        a.status = { approve: "published", changes: "changes_requested", reject: "rejected" }[action];
        a.review_note = note || null; a.reviewed_by = m.id; a.reviewed_at = now();
        if (action === "approve") a.published_at = now();
        save(K.arts, list);
      },
      async members() {
        editor(); const as = arts();
        return users().map(u => {
          const mine = as.filter(a => a.author_id === u.id);
          return { id: u.id, email: u.email, display_name: u.display_name, grade: u.grade, role: u.role, suspended: !!u.suspended,
            under14: !!u.under14, guardian_consent: !!u.guardian_consent, created_at: u.rules_agreed_at || "",
            total: mine.length, published: mine.filter(a => a.status === "published").length, pending: mine.filter(a => a.status === "pending").length };
        });
      },
      async member(id, action) {
        const m = editor(); if (id === m.id) throw new Error("You can't change your own account here.");
        const list = users(), u = list.find(x => x.id === id); if (!u) throw new Error("Member not found.");
        if (action === "suspend" && u.role === "editor") throw new Error("Editors can't be suspended. Make them a reporter first.");
        const change = { make_editor: { role: "editor", suspended: false }, make_reporter: { role: "reporter" }, suspend: { suspended: true }, restore: { suspended: false } }[action];
        if (!change) throw new Error("Unknown action");
        Object.assign(u, change);
        save(K.users, list);
      },
      async managed() {
        editor();
        return arts().filter(a => ["published", "removed"].includes(a.status)).map(withAuthor).sort((a, b) => (b.published_at || "").localeCompare(a.published_at || ""));
      },
      async uploadImage() { throw new Error("Photo upload works on the live site. In this demo, paste an image link instead."); },
      async manage(id, action, note) {
        const m = editor(); note = (note || "").trim();
        let list = arts(); const a = list.find(x => x.id === id);
        if (!a) throw new Error("This article changed in the meantime. Refresh the page.");
        if (action === "remove") { if (!note) throw new Error("Write a note so the reporter knows why."); Object.assign(a, { status: "removed", review_note: note, reviewed_by: m.id, reviewed_at: now() }); }
        else if (action === "changes") { if (!note) throw new Error("Write a note so the reporter knows what to change."); Object.assign(a, { status: "changes_requested", review_note: note, reviewed_by: m.id, reviewed_at: now() }); }
        else if (action === "restore") Object.assign(a, { status: "published", review_note: null, reviewed_by: m.id, reviewed_at: now() });
        else if (action === "delete") list = list.filter(x => x.id !== id);
        save(K.arts, list);
      },
      async reactions(targetKey) {
        const m = me();
        const rows = reacts().filter(r => r.target_key === targetKey);
        const counts = { like: 0, thoughtful: 0 };
        const mine = { like: false, thoughtful: false };
        rows.forEach(r => {
          if (counts[r.kind] !== undefined) counts[r.kind]++;
          if (m && r.user_id === m.id && mine[r.kind] !== undefined) mine[r.kind] = true;
        });
        return { ready: true, counts, mine };
      },
      async toggleReaction(targetKey, kind) {
        if (!REACTION_KINDS.includes(kind)) throw new Error("Unknown reaction.");
        const m = me();
        if (!m) throw new Error("Please log in to react.");
        if (m.suspended) throw new Error("Your account is paused.");
        let list = reacts();
        const idx = list.findIndex(r => r.target_key === targetKey && r.user_id === m.id && r.kind === kind);
        if (idx >= 0) list.splice(idx, 1);
        else list.push({ target_key: targetKey, user_id: m.id, kind, created_at: now() });
        save(K.reacts, list);
        return this.reactions(targetKey);
      },
      async comments(targetKey) {
        const list = cmts().filter(c => c.target_key === targetKey && c.status === "visible")
          .sort((a, b) => a.created_at.localeCompare(b.created_at))
          .map(c => {
            const u = users().find(x => x.id === c.author_id) || {};
            return { ...c, author_name: u.display_name || "Member", author_grade: u.grade || "", by_editor: u.role === "editor" };
          });
        return { ready: true, items: list };
      },
      async addComment(targetKey, body) {
        const m = me();
        if (!m) throw new Error("Please log in to post a comment.");
        if (m.suspended) throw new Error("Your account is paused, so you can't post comments right now.");
        const cleanBody = String(body || "").trim();
        if (cleanBody.length < 2) throw new Error("Write at least 2 characters.");
        if (cleanBody.length > 1000) throw new Error("Comments must be 1,000 characters or fewer.");
        const list = cmts();
        const row = { id: uid(), target_key: targetKey, author_id: m.id, body: cleanBody, status: "visible", created_at: now() };
        list.push(row);
        save(K.comments, list);
        return { ...row, author_name: m.display_name, author_grade: m.grade, by_editor: m.role === "editor" };
      },
      async deleteOwnComment(id) {
        const m = me();
        if (!m) throw new Error("Please log in first.");
        const list = cmts();
        const target = list.find(c => c.id === id);
        if (!target || target.author_id !== m.id) throw new Error("You can only delete your own comments.");
        save(K.comments, list.filter(c => c.id !== id));
      },
      async adminComments() {
        editor();
        return {
          ready: true,
          items: cmts().slice().sort((a, b) => b.created_at.localeCompare(a.created_at)).map(c => {
            const u = users().find(x => x.id === c.author_id) || {};
            return { ...c, author_name: u.display_name || "Member", author_grade: u.grade || "", by_editor: u.role === "editor", author_email: u.email || "" };
          })
        };
      },
      async moderateComment(id, action) {
        editor();
        let list = cmts();
        const c = list.find(x => x.id === id);
        if (!c) throw new Error("Comment not found.");
        if (action === "hide") c.status = "hidden";
        else if (action === "restore") c.status = "visible";
        else if (action === "delete") list = list.filter(x => x.id !== id);
        else throw new Error("Unknown action");
        save(K.comments, list);
      },
      async aiPhotoPick() { throw new Error("AI Photo Pick works on the live site only (demo mode has no AI server)."); },
      async aiFeedback() { throw new Error("AI Feedback works on the live site only (demo mode has no AI server)."); },
      async aiIgDraft() { throw new Error("AI post drafting works on the live site only (demo mode has no AI server)."); }
    };
  }

  // ---------- LIVE (Supabase) ----------
  function liveApi() {
    let sb;
    const ready = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload = () => { sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey); res(); };
      s.onerror = () => rej(new Error("Could not load Supabase."));
      document.head.append(s);
    });
    const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
    const flat = r => r && ({ ...r, author_name: r.profiles?.display_name, author_grade: r.profiles?.grade, by_editor: r.profiles?.role === "editor" });
    const JOIN = "*, profiles!author_id(display_name, grade, role)";
    async function user() { await ready; return (await sb.auth.getSession()).data.session?.user || null; }
    // AI features run in Edge Functions (the Anthropic key stays server-side); surface the server's error text.
    async function invokeFn(name, body) {
      await ready;
      const { data, error } = await sb.functions.invoke(name, { body });
      if (error) {
        let msg = error.message || "AI request failed.";
        try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch {}
        throw new Error(msg);
      }
      return data;
    }

    return {
      async session() {
        const u = await user(); if (!u) return null;
        const p = ok(await sb.from("profiles").select("id, display_name, grade, role, suspended").eq("id", u.id).maybeSingle());
        return p || { id: u.id, needsProfile: true };
      },
      async signUp(p) {
        const errs = checkSignup(p); if (errs.length) throw new Error(errs.join(" "));
        await ready;
        const data = ok(await sb.auth.signUp({ email: p.email, password: p.password, options: { data: {
          display_name: p.display_name.trim(), grade: String(p.grade), under14: !!p.under14, guardian_consent: !!p.guardian_consent, rules_agreed: !!p.rules_agreed } } }));
        return { needsConfirm: !data.session };
      },
      async signIn(email, password) { await ready; ok(await sb.auth.signInWithPassword({ email, password })); },
      async signInWithGoogle() {
        await ready;
        const redirectTo = new URL("write.html", location.href).href;
        ok(await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo } }));
      },
      async completeProfile(p) {
        const u = await user(); if (!u) throw new Error("Please log in first.");
        const errs = checkProfile(p); if (errs.length) throw new Error(errs.join(" "));
        ok(await sb.from("profiles").insert({
          id: u.id, display_name: p.display_name.trim(), grade: String(p.grade),
          under14: !!p.under14, guardian_consent: !!p.guardian_consent, rules_agreed_at: new Date().toISOString()
        }));
      },
      async signOut() { await ready; await sb.auth.signOut(); },
      async published() { await ready; return ok(await sb.from("public_articles").select("*").order("published_at", { ascending: false })); },
      async article(id) {
        await ready;
        const p = ok(await sb.from("public_articles").select("*").eq("id", id).maybeSingle());
        if (p) return p;
        if (!(await user())) return null;
        return flat(ok(await sb.from("articles").select(JOIN).eq("id", id).maybeSingle()));
      },
      async mine() {
        const u = await user(); if (!u) return [];
        return ok(await sb.from("articles").select(JOIN).eq("author_id", u.id).order("created_at", { ascending: false })).map(flat);
      },
      async submit(a, id) {
        const u = await user(); if (!u) throw new Error("Please log in first.");
        const errs = checkArticle(a); if (errs.length) throw new Error(errs.join(" "));
        const row = clean(a);
        if (id) {
          const res = ok(await sb.from("articles").update({ ...row, status: "pending" }).eq("id", id).select("id").single());
          return res && res.id;
        }
        const res = ok(await sb.from("articles").insert(row).select("id").single());
        return res && res.id;
      },
      async publishDirect(a) {
        const id = await this.submit(a);
        if (id) await this.review(id, "approve", null);
        return { id };
      },
      async studioLoad() {
        await ready;
        const res = await sb.from("studio_workspace").select("data, updated_by, updated_at").eq("id", "main").maybeSingle();
        if (res.error) {
          const msg = res.error.message || "";
          if (/studio_workspace|42P01|schema cache/i.test(msg)) {
            let local = null;
            try { local = JSON.parse(localStorage.getItem("tl_studio_backup") || "null"); } catch {}
            return { cloudReady: false, data: local, error: msg };
          }
          throw new Error(msg);
        }
        return { cloudReady: true, data: res.data ? res.data.data : null, updated_by: res.data?.updated_by, updated_at: res.data?.updated_at };
      },
      async studioSave(data, updatedBy) {
        try { localStorage.setItem("tl_studio_backup", JSON.stringify(data)); } catch {}
        await ready;
        const payload = { id: "main", data, updated_by: updatedBy || "Co-Editor", updated_at: new Date().toISOString() };
        const res = await sb.from("studio_workspace").upsert(payload, { onConflict: "id" }).select("updated_at, updated_by").single();
        if (res.error) {
          const msg = res.error.message || "";
          if (/studio_workspace|42P01|schema cache/i.test(msg)) {
            return { cloudReady: false, updated_at: payload.updated_at, updated_by: payload.updated_by };
          }
          throw new Error(msg);
        }
        return { cloudReady: true, updated_at: res.data.updated_at, updated_by: res.data.updated_by };
      },
      async studioConnect(meUser, onRemote, onPresence) {
        await ready;
        const tabId = Math.random().toString(36).slice(2, 10);
        const ch = sb.channel("tl-coeditor-studio", { config: { presence: { key: meUser.id } } });
        ch.on("broadcast", { event: "studio_patch" }, msg => {
          if (msg.payload && msg.payload._tab !== tabId && onRemote) onRemote(msg.payload);
        });
        ch.on("postgres_changes", { event: "*", schema: "public", table: "studio_workspace", filter: "id=eq.main" }, payload => {
          if (payload.new && payload.new.data && onRemote) onRemote({ fullData: payload.new.data, fromDb: true });
        });
        ch.on("presence", { event: "sync" }, () => {
          const state = ch.presenceState();
          const list = [];
          Object.values(state).forEach(arr => { if (arr && arr[0]) list.push(arr[0]); });
          if (onPresence) onPresence(list);
        });
        ch.subscribe(status => {
          if (status === "SUBSCRIBED") {
            ch.track({ id: meUser.id, name: meUser.display_name, role: meUser.role, online_at: new Date().toISOString() });
          }
        });
        return {
          sendPatch(payload) { ch.send({ type: "broadcast", event: "studio_patch", payload: { ...payload, _tab: tabId } }); },
          close() { sb.removeChannel(ch); }
        };
      },
      async queue() { await ready; return ok(await sb.from("articles").select(JOIN).eq("status", "pending").order("created_at")).map(flat); },
      async review(id, action, note) { await ready; ok(await sb.rpc("review_article", { p_id: id, p_action: action, p_note: note || null })); },
      async members() { await ready; return ok(await sb.rpc("admin_members")); },
      async member(id, action) { await ready; ok(await sb.rpc("admin_member", { p_id: id, p_action: action })); },
      async managed() { await ready; return ok(await sb.from("articles").select(JOIN).in("status", ["published", "removed"]).order("published_at", { ascending: false })).map(flat); },
      async uploadImage(file) {
        const u = await user(); if (!u) throw new Error("Please log in first.");
        const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];
        if (!ext) throw new Error("Use a JPG, PNG or WebP photo.");
        if (file.size > 3 * 1024 * 1024) throw new Error("Photo is too big. Keep it under 3 MB.");
        const path = `${u.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const up = await sb.storage.from("article-images").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
        if (up.error) throw new Error("Upload failed: " + up.error.message);
        return sb.storage.from("article-images").getPublicUrl(path).data.publicUrl;
      },
      async manage(id, action, note) { await ready; ok(await sb.rpc("admin_article", { p_id: id, p_action: action, p_note: note || null })); },
      async reactions(targetKey) {
        await ready;
        const counts = { like: 0, thoughtful: 0 };
        const mine = { like: false, thoughtful: false };
        const res = await sb.from("public_reaction_counts").select("kind, count").eq("target_key", targetKey);
        if (res.error) {
          if (isMissingEngagement(res.error.message)) return { ready: false, counts, mine };
          throw new Error(res.error.message);
        }
        (res.data || []).forEach(r => { if (counts[r.kind] !== undefined) counts[r.kind] = Number(r.count) || 0; });
        const u = await user();
        if (u) {
          const own = await sb.from("article_reactions").select("kind").eq("target_key", targetKey).eq("user_id", u.id);
          if (!own.error) (own.data || []).forEach(r => { if (mine[r.kind] !== undefined) mine[r.kind] = true; });
        }
        return { ready: true, counts, mine };
      },
      async toggleReaction(targetKey, kind) {
        if (!REACTION_KINDS.includes(kind)) throw new Error("Unknown reaction.");
        const u = await user();
        if (!u) throw new Error("Please log in to react.");
        const existing = await sb.from("article_reactions").select("kind").eq("target_key", targetKey).eq("user_id", u.id).eq("kind", kind).maybeSingle();
        if (existing.error) {
          if (isMissingEngagement(existing.error.message)) throw new Error("Reactions are being set up — check back shortly.");
          throw new Error(existing.error.message);
        }
        if (existing.data) {
          ok(await sb.from("article_reactions").delete().eq("target_key", targetKey).eq("user_id", u.id).eq("kind", kind));
        } else {
          const ins = await sb.from("article_reactions").insert({ target_key: targetKey, kind });
          if (ins.error && !/duplicate key|23505/i.test(ins.error.message || "")) throw new Error(ins.error.message);
        }
        return this.reactions(targetKey);
      },
      async comments(targetKey) {
        await ready;
        const res = await sb.from("public_comments").select("*").eq("target_key", targetKey).order("created_at", { ascending: true });
        if (res.error) {
          if (isMissingEngagement(res.error.message)) return { ready: false, items: [] };
          throw new Error(res.error.message);
        }
        return { ready: true, items: res.data || [] };
      },
      async addComment(targetKey, body) {
        const u = await user();
        if (!u) throw new Error("Please log in to post a comment.");
        const cleanBody = String(body || "").trim();
        if (cleanBody.length < 2) throw new Error("Write at least 2 characters.");
        if (cleanBody.length > 1000) throw new Error("Comments must be 1,000 characters or fewer.");
        const ins = await sb.from("article_comments").insert({ target_key: targetKey, body: cleanBody }).select("id").single();
        if (ins.error) {
          if (isMissingEngagement(ins.error.message)) throw new Error("Comments are being set up — check back shortly.");
          throw new Error(ins.error.message);
        }
        return ins.data;
      },
      async deleteOwnComment(id) {
        const u = await user();
        if (!u) throw new Error("Please log in first.");
        ok(await sb.from("article_comments").delete().eq("id", id).eq("author_id", u.id));
      },
      async adminComments() {
        await ready;
        const res = await sb.rpc("admin_comments");
        if (res.error) {
          if (isMissingEngagement(res.error.message)) return { ready: false, items: [] };
          throw new Error(res.error.message);
        }
        return { ready: true, items: res.data || [] };
      },
      async moderateComment(id, action) {
        await ready;
        ok(await sb.rpc("admin_comment", { p_id: id, p_action: action }));
      },
      // AI Photo Pick runs in the ai-photo-pick Edge Function (the Anthropic key stays server-side).
      aiPhotoPick(payload) { return invokeFn("ai-photo-pick", payload); },
      aiFeedback(payload) { return invokeFn("ai-feedback", payload); },
      aiIgDraft(payload) { return invokeFn("ai-ig-draft", payload); }
    };
  }

  window.TL = Object.assign(LIVE ? liveApi() : demoApi(), { LIVE, SECTIONS, SUBCATEGORIES, CATEGORIES, STATUS, GRADES, REACTION_KINDS, parseCategory, formatCategory, safeUrl, checkArticle });
})();
