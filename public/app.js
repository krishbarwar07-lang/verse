/* verse — app logic: routing, views, accounts, ratings, community poems, poem-of-the-day recommender */
(() => {
  'use strict';

  const { THEMES, LANGS, LIMITS, NO_TRANSLATION_NEEDED } = window.VERSE_SHARED;
  const RTL = new Set(window.VERSE_SHARED.RTL);
  const API = window.VerseAPI;

  /* ── the poem collection: bundled classics + community poems from the server ── */
  const BUNDLED = Array.isArray(window.POEMS) ? window.POEMS : [];
  let POEMS = BUNDLED.slice();
  let BY_ID = new Map(POEMS.map(p => [p.id, p]));

  function setCommunity(list) {
    POEMS = BUNDLED.concat(list || []);
    BY_ID = new Map(POEMS.map(p => [p.id, p]));
  }
  async function syncCommunity() {
    const { poems } = await API.poems();
    setCommunity(poems);
  }

  const langGroup = l => (l === 'en' || l === 'hi') ? l : 'other';
  const langName = l => LANGS[l] || l;

  /* ── browser storage (guest history, preferences, today's pick) ── */
  const KEYS = { read: 'verse.read', potd: 'verse.potd', prefs: 'verse.prefs' };
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode etc. */ }
  }
  function forget(key) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  }

  const state = {
    online: false,      // could we reach the server at startup?
    user: null,         // { username, joinedAt, favThemes, isAdmin } when signed in
    read: {},           // { [poemId]: { readAt, rating|null } } — from the server when signed in, else localStorage
    potd: null,         // { date, poemId }
    prefs: Object.assign({ mode: 'both', lang: 'all', explore: 'theme', sort: 'recent', people: 'newest' }, load(KEYS.prefs, {}))
  };

  // today's pick is remembered per account, so two people on one computer get their own
  const potdKey = () => KEYS.potd + (state.user ? ':' + state.user.username : '');

  const persist = {
    read: () => { if (!state.user) save(KEYS.read, state.read); },
    potd: () => save(potdKey(), state.potd),
    prefs: () => save(KEYS.prefs, state.prefs)
  };

  /** Switch the app to whoever /api/me says is signed in (or to guest mode). */
  function applyMe(me) {
    state.user = (me && me.user) || null;
    state.read = state.user ? (me.reads || {}) : load(KEYS.read, {});
    state.potd = load(potdKey(), null);
    renderAccount();
  }

  /** After signing in: move any guest history into the account, then reload from the server. */
  async function afterSignIn() {
    const guest = load(KEYS.read, {});
    if (Object.keys(guest).length) {
      try {
        await API.importReads(guest);
        forget(KEYS.read);
      } catch (err) {
        toast(`couldn’t copy your guest shelf: ${err.message}`);
      }
    }
    applyMe(await API.me());
  }

  /* ── helpers ──────────────────────────────────────────────────── */
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'value') el.value = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const art = text => h('pre', { class: 'art', 'aria-hidden': 'true' }, text);
  const divider = (t = '· · ~ * ~ · ·') => h('div', { class: 'divider', 'aria-hidden': 'true' }, t);
  const enc = s => encodeURIComponent(s);
  const empty = (...kids) => h('p', { class: 'empty' }, ...kids);

  let toastTimer;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 4000);
  }

  /** "古池や (The Old Pond)" → { main: "古池や", sub: "The Old Pond" } for non-English poems. */
  function splitTitle(p) {
    const m = p.lang !== 'en' && /^(.*?)\s*\(([^()]+)\)$/.exec(p.title);
    return m ? { main: m[1], sub: m[2] } : { main: p.title, sub: null };
  }

  function todayStr(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function prettyDate(ts, withWeekday) {
    const d = new Date(ts);
    return d.toLocaleDateString('en-GB', withWeekday
      ? { weekday: 'long', day: 'numeric', month: 'long' }
      : { day: 'numeric', month: 'short', year: 'numeric' }).toLowerCase();
  }
  function hashStr(s) {
    let x = 2166136261;
    for (const c of s) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619); }
    return x >>> 0;
  }
  function seededRandom(seed) {          // mulberry32
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ── reading history & ratings ────────────────────────────────── */
  function saveFailed(err) {
    if (err.status === 401) {
      toast('you’ve been signed out — please sign in again');
      applyMe({ user: null });
    } else {
      toast(`not saved: ${err.message}`);
    }
  }

  function markRead(id) {
    if (state.read[id]) return;
    state.read[id] = { readAt: Date.now(), rating: null };
    if (state.user) API.markRead(id).catch(saveFailed);
    else persist.read();
  }
  function setRating(id, n) {
    const entry = state.read[id] || { readAt: Date.now(), rating: null };
    entry.rating = entry.rating === n ? null : n;   // clicking the same star again clears it
    state.read[id] = entry;
    if (state.user) API.setRating(id, entry.rating).catch(saveFailed);
    else persist.read();
    return entry.rating;
  }
  const ratingOf = id => state.read[id]?.rating ?? null;
  const isMine = p => !!(state.user && p.author && p.author === state.user.username);

  /* ── recommender ──────────────────────────────────────────────── */
  /**
   * Builds a taste scorecard. Each rating adds (stars − 3) to that poem's themes,
   * poet and language group; each favourite theme picked at signup adds +2.
   */
  function affinity() {
    const a = { theme: {}, poet: {}, lang: {} };
    let rated = 0;
    for (const [id, entry] of Object.entries(state.read)) {
      const p = BY_ID.get(id);
      if (!p || !entry.rating) continue;
      rated++;
      const w = entry.rating - 3;                    // -2 … +2
      for (const t of p.themes) a.theme[t] = (a.theme[t] || 0) + w;
      a.poet[p.poet] = (a.poet[p.poet] || 0) + w;
      const g = langGroup(p.lang);
      a.lang[g] = (a.lang[g] || 0) + w;
    }
    const fav = state.user ? state.user.favThemes : [];
    for (const t of fav) a.theme[t] = (a.theme[t] || 0) + 2;
    return { a, rated, signals: rated + fav.length };
  }

  /** Rank candidate poems for a given date. Deterministic for the same date + history. */
  function rankFor(dateStr, exclude = new Set()) {
    const { a, signals } = affinity();
    const rand = seededRandom(hashStr('verse:' + dateStr));

    const candidate = p => !exclude.has(p.id) && !isMine(p);
    let pool = POEMS.filter(p => candidate(p) && !state.read[p.id]);
    if (!pool.length) pool = POEMS.filter(p => candidate(p) && (ratingOf(p.id) ?? 3) >= 3);   // re-offer the ones you liked
    if (!pool.length) pool = POEMS.filter(candidate);

    const scored = pool.map(p => {
      const r = rand();
      if (!signals) return { p, score: r };          // nothing known yet: a plain (seeded) random pick
      const themeAff = p.themes.reduce((s, t) => s + (a.theme[t] || 0), 0) / Math.sqrt(p.themes.length);
      const score = themeAff + 1.5 * (a.poet[p.poet] || 0) + 0.5 * (a.lang[langGroup(p.lang)] || 0) + r * 2.5;
      return { p, score };
    });
    scored.sort((x, y) => y.score - x.score);
    return scored.map(s => s.p);
  }

  function poemOfTheDay() {
    const date = todayStr();
    if (state.potd && state.potd.date === date && BY_ID.has(state.potd.poemId)) {
      return BY_ID.get(state.potd.poemId);
    }
    const pick = rankFor(date)[0];
    if (!pick) return null;
    state.potd = { date, poemId: pick.id };
    persist.potd();
    return pick;
  }

  /* ── components ───────────────────────────────────────────────── */
  function starsInput(id) {
    const wrap = h('div', { class: 'stars', role: 'group', 'aria-label': 'Your rating' },
      h('span', { class: 'label' }, 'your rating'));
    const buttons = [];
    const paint = () => {
      const r = ratingOf(id) || 0;
      buttons.forEach((b, i) => {
        b.classList.toggle('on', i < r);
        b.textContent = i < r ? '★' : '☆';
        b.setAttribute('aria-pressed', String(i + 1 === r));
      });
    };
    for (let i = 1; i <= 5; i++) {
      const b = h('button', {
        type: 'button',
        'aria-label': `${i} star${i > 1 ? 's' : ''}`,
        title: `${i} / 5`,
        onclick: () => { setRating(id, i); paint(); },
        onmouseenter: () => buttons.forEach((x, j) => { x.classList.toggle('hover', j < i); x.textContent = j < i ? '★' : '☆'; }),
      });
      buttons.push(b);
      wrap.append(b);
    }
    wrap.addEventListener('mouseleave', () => { buttons.forEach(x => x.classList.remove('hover')); paint(); });
    paint();
    return wrap;
  }

  function starsStatic(r) {
    if (!r) return h('span', { class: 'muted', title: 'not rated' }, '· · · · ·');
    return h('span', { class: 'stars-static', 'aria-label': `${r} of 5 stars` },
      '★'.repeat(r), h('span', { class: 'off' }, '☆'.repeat(5 - r)));
  }

  function textBlock(text, lang, cls, label) {
    return h('div', null,
      label ? h('div', { class: 'block-label' }, label) : null,
      h('pre', { class: 'poem-text' + (cls ? ' ' + cls : ''), lang, dir: RTL.has(lang) ? 'rtl' : null }, text));
  }

  function byLine(p) {
    const who = p.community
      ? h('a', { href: `#/profile/${enc(p.author)}` }, p.poet)
      : h('a', { href: `#/explore/poet/${enc(p.poet)}` }, p.poet);
    return h('div', { class: 'poem-by' },
      '— ', who,
      p.year ? `, ${p.year}` : '',
      h('span', { class: 'tag' }, langName(p.lang)),
      p.community ? h('span', { class: 'tag' }, 'community') : null,
      p.note ? h('span', { class: 'tag' }, p.note) : null);
  }

  async function deletePoem(p) {
    if (!confirm(`Delete “${p.title}”? This can’t be undone.`)) return;
    try {
      await API.deletePoem(p.id);
      delete state.read[p.id];
      await syncCommunity();
      toast('poem deleted');
      go('#/explore/community');
    } catch (err) {
      toast(`couldn’t delete: ${err.message}`);
    }
  }

  function poemCard(p, { kicker } = {}) {
    if (!isMine(p)) markRead(p.id);     // your own poems don't count as "read"
    const hasTr = !!p.translation;
    const body = h('div', { class: 'poem-body' });

    const renderBody = () => {
      body.replaceChildren();
      const mode = hasTr ? state.prefs.mode : 'original';
      if (mode !== 'translation') {
        body.append(textBlock(p.text, p.lang, null, hasTr && mode === 'both' ? langName(p.lang) : null));
        if (p.translit) body.append(textBlock(p.translit, 'en', 'translit', 'transliteration'));
      }
      if (hasTr && mode !== 'original') {
        body.append(h('div', null,
          textBlock(p.translation, 'en', 'translation', mode === 'both' ? 'english' : null),
          p.translator ? h('div', { class: 'credit' }, `— tr. ${p.translator === 'verse' ? 'verse (original rendering)' : p.translator}`) : null));
      }
    };

    const toggle = hasTr ? (() => {
      const opts = [['original', 'original'], ['translation', 'english'], ['both', 'both']];
      const btns = opts.map(([val, label]) => h('button', {
        type: 'button', 'aria-pressed': String(state.prefs.mode === val),
        onclick: () => {
          state.prefs.mode = val; persist.prefs();
          btns.forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === val)));
          renderBody();
        }
      }, `[${label}]`));
      return h('div', { class: 'toggle', role: 'group', 'aria-label': 'Show' }, btns);
    })() : null;

    renderBody();

    const canEdit = p.community && isMine(p);
    const canDelete = p.community && (canEdit || state.user?.isAdmin);
    const actions = (canEdit || canDelete) ? h('div', { class: 'actions' },
      canEdit ? h('a', { href: `#/edit/${enc(p.id)}` }, '[edit]') : null,
      canDelete ? h('button', { type: 'button', class: 'danger', onclick: () => deletePoem(p) }, '[delete]') : null) : null;

    return h('article', { class: 'card' },
      ['tl', 'tr', 'bl', 'br'].map(c => h('span', { class: 'corner ' + c, 'aria-hidden': 'true' }, '+')),
      h('div', { class: 'poem-meta' },
        kicker ? h('div', { class: 'label' }, kicker) : null,
        h('h2', { class: 'poem-title', lang: p.lang, dir: RTL.has(p.lang) ? 'rtl' : null }, splitTitle(p).main),
        splitTitle(p).sub ? h('div', { class: 'poem-subtitle' }, splitTitle(p).sub) : null,
        byLine(p),
        actions),
      toggle,
      body,
      h('div', { class: 'poem-foot' },
        h('div', { class: 'themes' }, p.themes.map(t => h('a', { href: `#/explore/theme/${t}` }, `#${(THEMES[t] || t).replace(/ /g, '')}`))),
        starsInput(p.id)));
  }

  /**
   * One line in a list of poems.
   * opts.rating — show this rating instead of the viewer's own (used on other people's profiles)
   * opts.check  — false hides the ✓ read marker
   * opts.stars  — false hides the stars
   */
  function poemRow(p, extra, opts = {}) {
    const rating = 'rating' in opts ? opts.rating : ratingOf(p.id);
    const showCheck = opts.check !== false;
    const showStars = opts.stars !== false && ('rating' in opts || state.read[p.id]);
    return h('li', null, h('a', { class: 'row', href: `#/poem/${enc(p.id)}` },
      showCheck ? h('span', { class: 'check', 'aria-label': state.read[p.id] ? 'read' : 'unread' }, state.read[p.id] ? '✓' : ' ') : null,
      h('span', { class: 'name' },
        h('bdi', { class: 'poem-name', lang: p.lang }, splitTitle(p).main),
        splitTitle(p).sub ? h('span', { class: 'poem-name-sub' }, ` ${splitTitle(p).sub}`) : null,
        h('span', { class: 'poet-line' }, `${p.poet} · ${langName(p.lang)}${extra ? ' · ' + extra : ''}`)),
      h('span', { class: 'leader', 'aria-hidden': 'true' }),
      showStars ? starsStatic(rating) : null));
  }

  function themeChecks(selected, { max } = {}) {
    const box = h('div', { class: 'checks' });
    const sync = () => {
      if (!max) return;
      const n = box.querySelectorAll('input:checked').length;
      box.querySelectorAll('input').forEach(i => { i.disabled = !i.checked && n >= max; });
    };
    for (const [key, label] of Object.entries(THEMES)) {
      box.append(h('label', { class: 'check-label' },
        h('input', { type: 'checkbox', value: key, checked: selected.includes(key), onchange: sync }),
        ` ${label}`));
    }
    sync();
    return box;
  }
  const checkedValues = box => [...box.querySelectorAll('input:checked')].map(i => i.value);

  function field(label, input, hint) {
    return h('div', { class: 'field' },
      h('label', { for: input.id }, label),
      input,
      hint ? h('div', { class: 'hint' }, hint) : null);
  }

  /* ── ASCII art ────────────────────────────────────────────────── */
  const MOON = String.raw`
       *        .           ·
   .        _..._      *
       ·  .'  .-''    .         ·
         /   /           *
    *   |   |      .
         \   \         ·      .
   ·      '.  '-._    *
            '-...-'       ·
`;
  const BOOK = String.raw`
     _________   _________
    /         \ /         \
   |  ~~~~~~~  |  ~~~~~~~  |
   |  ~~~~~~   |  ~~~~~~   |
   |  ~~~~~~~  |  ~~~~~~~  |
   |  ~~~~     |  ~~~~~    |
    \_________/ \_________/
`;
  const LANTERN = String.raw`
        .
       /_\
      |.' |
      | * |      the shelf is empty —
      |___|      go read something.
       \_/
`;
  const TREE = String.raw`
       .-.        .-.        .-.
      (   )  *   (   )  .   (   )
     (     )    (     )    (     )
       '|'        '|'        '|'
   . . .|. . . . . |. . . . . |. . .
`;
  const QUILL = String.raw`
               ,
              /|
             / |
            /  |
           / ~ |      ink & paper
          /____|
            ||
     ~~~~~~~||~~~~~~~~
`;
  const KEY = String.raw`
       .--.
      /.-. '----------.
      \'-' .--"--""-"-'
       '--'
`;
  const CROWD = String.raw`
      o       o   .   o       o
     /|\  *  /|\     /|\  .  /|\
     / \     / \  ·  / \     / \
   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
`;
  const READER = String.raw`
        .-"""-.
       / .===. \
       \/ 6 6 \/
       ( \___/ )
   ___ooo__V__ooo___
`;

  /* ── views ────────────────────────────────────────────────────── */
  function viewToday() {
    const p = poemOfTheDay();
    if (!p) return [empty('no poems found — is poems.js loaded?')];
    const { rated, signals } = affinity();
    const kicker = `poem of the day · ${prettyDate(Date.now(), true)}`;
    const next = rankFor(todayStr() + ':more', new Set([p.id])).slice(0, 3);

    let note;
    if (rated) note = `picked using ${rated} poem${rated > 1 ? 's' : ''} you’ve rated${signals > rated ? ' and your favourite themes' : ''}. rate more to sharpen tomorrow’s pick.`;
    else if (signals) note = 'picked using your favourite themes. rate with the stars — tomorrow’s pick will lean toward what you love.';
    else note = 'rate poems with the stars — tomorrow’s pick will lean toward what you love.';

    return [
      art(MOON),
      poemCard(p, { kicker }),
      h('p', { class: 'page-sub after-card' }, note,
        !state.user && state.online ? [' ', h('a', { href: '#/signup', class: 'accent' }, '[sign up]'), ' to keep your shelf on every device.'] : null),
      divider(),
      next.length ? h('section', { class: 'more' },
        h('h3', null, 'you might also like'),
        h('ul', { class: 'rows' }, next.map(q => poemRow(q)))) : null
    ];
  }

  function langFilterOk(p) {
    const f = state.prefs.lang;
    return f === 'all' || langGroup(p.lang) === f;
  }

  function controlGroup(label, key, options, onChange) {
    const btns = options.map(([val, text]) => h('button', {
      type: 'button', 'aria-pressed': String(state.prefs[key] === val),
      onclick: () => { state.prefs[key] = val; persist.prefs(); onChange(val); }
    }, `[${text}]`));
    return h('div', { class: 'group', role: 'group', 'aria-label': label }, h('span', { class: 'label' }, label), btns);
  }

  function viewExplore(mode, key) {
    if (!['theme', 'poet', 'community'].includes(mode)) mode = state.prefs.explore;
    state.prefs.explore = mode; persist.prefs();

    const controls = h('div', { class: 'controls' },
      controlGroup('by', 'explore', [['theme', 'theme'], ['poet', 'poet'], ['community', 'community']], v => go(`#/explore/${v}`)),
      controlGroup('language', 'lang', [['all', 'all'], ['en', 'english'], ['hi', 'hindi'], ['other', 'other']], () => render()));

    const poems = POEMS.filter(langFilterOk);

    // newest poems written by readers
    if (mode === 'community') {
      const list = poems.filter(p => p.community).sort((x, y) => y.createdAt - x.createdAt);
      return [
        art(QUILL),
        h('h1', { class: 'page-title' }, 'community'),
        h('p', { class: 'page-sub' }, 'poems written and shared by readers. ',
          h('a', { href: '#/write', class: 'accent' }, '→ add your own')),
        controls,
        !state.online ? empty('the server isn’t reachable right now, so community poems can’t load.')
          : list.length ? h('ul', { class: 'rows' }, list.map(p => poemRow(p, prettyDate(p.createdAt))))
          : empty('no community poems yet — be the first.')
      ];
    }

    // a single theme or poet
    if (key) {
      const list = mode === 'theme'
        ? poems.filter(p => p.themes.includes(key))
        : poems.filter(p => p.poet === key);
      const title = mode === 'theme' ? (THEMES[key] || key) : key;
      const readCount = list.filter(p => state.read[p.id]).length;
      return [
        h('a', { class: 'back', href: `#/explore/${mode}` }, `← all ${mode === 'theme' ? 'themes' : 'poets'}`),
        h('h1', { class: 'page-title' }, mode === 'theme' ? `#${title}` : title),
        h('p', { class: 'page-sub' }, `${list.length} poem${list.length === 1 ? '' : 's'} · ${readCount} read`),
        controls,
        list.length
          ? h('ul', { class: 'rows' }, list.map(p => poemRow(p, mode === 'poet' ? p.year : null)))
          : empty('nothing here in this language — try [all].')
      ];
    }

    // all themes / all poets
    let groups;
    if (mode === 'theme') {
      groups = Object.keys(THEMES).map(t => ({ key: t, name: `#${THEMES[t]}`, list: poems.filter(p => p.themes.includes(t)) }));
    } else {
      const m = new Map();
      for (const p of poems) { if (!m.has(p.poet)) m.set(p.poet, []); m.get(p.poet).push(p); }
      groups = [...m].map(([poet, list]) => ({
        key: poet, name: poet, list,
        sub: [...new Set(list.map(p => langName(p.lang)))].join(', ')
      })).sort((x, y) => y.list.length - x.list.length || x.name.localeCompare(y.name));
    }
    groups = groups.filter(g => g.list.length);

    return [
      art(TREE),
      h('h1', { class: 'page-title' }, 'explore'),
      h('p', { class: 'page-sub' }, `${poems.length} poems · ${new Set(poems.map(p => p.poet)).size} poets · ${new Set(poems.map(p => p.lang)).size} languages`),
      controls,
      h('ul', { class: 'rows' }, groups.map(g => {
        const read = g.list.filter(p => state.read[p.id]).length;
        return h('li', null, h('a', { class: 'row', href: `#/explore/${mode}/${enc(g.key)}` },
          h('span', { class: 'name' }, g.name, g.sub ? h('span', { class: 'poet-line' }, g.sub) : null),
          h('span', { class: 'leader', 'aria-hidden': 'true' }),
          h('span', { class: 'count' }, `${read}/${g.list.length}`)));
      }))
    ];
  }

  function viewPoem(id) {
    const p = BY_ID.get(id);
    if (!p) return [empty('that poem wandered off.'), h('a', { class: 'back', href: '#/explore' }, '← explore')];
    return [
      h('a', { class: 'back', href: '#', onclick: e => { e.preventDefault(); history.length > 1 ? history.back() : go('#/explore'); } }, '← back'),
      poemCard(p),
    ];
  }

  function viewRead() {
    const entries = Object.entries(state.read)
      .map(([id, e]) => ({ p: BY_ID.get(id), ...e }))
      .filter(e => e.p);

    const intro = state.user
      ? h('p', { class: 'page-sub' }, 'every poem you’ve opened, with your ratings. ',
          h('a', { href: `#/profile/${enc(state.user.username)}`, class: 'accent' }, '→ your public profile'))
      : h('p', { class: 'page-sub' }, 'you’re reading as a guest — this shelf lives only in this browser. ',
          state.online ? [h('a', { href: '#/signup', class: 'accent' }, '[sign up]'), ' to keep it everywhere.'] : null);

    if (!entries.length) {
      return [h('h1', { class: 'page-title' }, 'your shelf'), intro,
        h('div', { class: 'empty' }, art(LANTERN)), empty(h('a', { href: '#/today', class: 'accent' }, '→ today’s poem'))];
    }

    if (state.prefs.sort === 'rating') {
      entries.sort((x, y) => (y.rating || 0) - (x.rating || 0) || y.readAt - x.readAt);
    } else {
      entries.sort((x, y) => y.readAt - x.readAt);
    }

    const rated = entries.filter(e => e.rating);
    const avg = rated.length ? (rated.reduce((s, e) => s + e.rating, 0) / rated.length).toFixed(1) : '–';
    const { a } = affinity();
    const favTheme = Object.entries(a.theme).filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1])[0];
    const mix = entries.reduce((m, e) => { const g = langGroup(e.p.lang); m[g] = (m[g] || 0) + 1; return m; }, {});

    return [
      art(BOOK),
      h('h1', { class: 'page-title' }, 'your shelf'),
      intro,
      h('div', { class: 'stats' },
        h('span', null, 'read ', h('b', null, `${entries.length}/${POEMS.length}`)),
        h('span', null, 'rated ', h('b', null, rated.length)),
        h('span', null, 'avg ', h('b', null, avg), ' ★'),
        h('span', null, 'favourite ', h('b', null, favTheme ? `#${THEMES[favTheme[0]]}` : '–')),
        h('span', null, `en ${mix.en || 0} · hi ${mix.hi || 0} · other ${mix.other || 0}`)),
      h('div', { class: 'controls' },
        controlGroup('sort', 'sort', [['recent', 'recent'], ['rating', 'rating']], () => render())),
      h('ul', { class: 'rows' }, entries.map(e => poemRow(e.p, prettyDate(e.readAt))))
    ];
  }

  /* sign in / sign up */
  function viewAuth(mode) {
    const isSignup = mode === 'signup';
    if (state.user) {
      return [empty('you’re signed in as ', h('a', { href: `#/profile/${enc(state.user.username)}`, class: 'accent' }, `@${state.user.username}`), '.')];
    }
    if (!state.online) return [empty('the server isn’t reachable right now — accounts are unavailable. you can still read as a guest.')];

    const error = h('p', { class: 'form-error', role: 'alert' });
    const user = h('input', {
      id: 'f-user', name: 'username', required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false',
      minlength: LIMITS.usernameMin, maxlength: LIMITS.usernameMax
    });
    const pass = h('input', {
      id: 'f-pass', name: 'password', type: 'password', required: true,
      autocomplete: isSignup ? 'new-password' : 'current-password',
      minlength: isSignup ? LIMITS.passwordMin : null, maxlength: LIMITS.passwordMax
    });
    const themes = isSignup ? themeChecks([]) : null;
    const submit = h('button', { type: 'submit', class: 'btn' }, isSignup ? '[ create account ]' : '[ sign in ]');

    const form = h('form', {
      class: 'form',
      onsubmit: async e => {
        e.preventDefault();
        error.textContent = '';
        submit.disabled = true;
        try {
          const res = isSignup
            ? await API.signup(user.value, pass.value, checkedValues(themes))
            : await API.login(user.value, pass.value);
          await afterSignIn();
          toast(isSignup ? `welcome, @${res.user.username}` : `welcome back, @${res.user.username}`);
          go('#/today');
        } catch (err) {
          error.textContent = err.message;
        } finally {
          submit.disabled = false;
        }
      }
    },
      field('username', user, isSignup ? `${LIMITS.usernameMin}–${LIMITS.usernameMax} characters: letters, numbers or _ — shown on your profile and poems` : null),
      field('password', pass, isSignup ? `at least ${LIMITS.passwordMin} characters` : null),
      isSignup ? h('fieldset', { class: 'field' },
        h('legend', null, 'favourite themes (optional)'),
        h('div', { class: 'hint' }, 'your first poems of the day will lean toward these.'),
        themes) : null,
      error,
      submit);

    return [
      art(KEY),
      h('h1', { class: 'page-title' }, isSignup ? 'create an account' : 'sign in'),
      h('p', { class: 'page-sub' },
        isSignup ? 'keep your shelf and ratings on every device, get a public profile, and share your own poems. '
                 : 'welcome back. ',
        isSignup ? ['already have one? ', h('a', { href: '#/login', class: 'accent' }, '[sign in]')]
                 : ['new here? ', h('a', { href: '#/signup', class: 'accent' }, '[create an account]')]),
      Object.keys(state.read).length ? h('p', { class: 'hint' }, `the ${Object.keys(state.read).length} poem(s) on your guest shelf will be added to your account.`) : null,
      form
    ];
  }

  /* write / edit a poem */
  function viewWrite(editId) {
    if (!state.online) return [art(QUILL), empty('the server isn’t reachable right now, so poems can’t be shared.')];
    if (!state.user) {
      return [art(QUILL), h('h1', { class: 'page-title' }, 'write'),
        empty('sign in to share your own poems. ',
          h('a', { href: '#/login', class: 'accent' }, '[sign in]'), ' or ',
          h('a', { href: '#/signup', class: 'accent' }, '[create an account]'))];
    }

    const existing = editId ? BY_ID.get(editId) : null;
    if (editId && (!existing || !isMine(existing))) return [empty('you can only edit your own poems.')];
    const v = existing || { title: '', lang: 'en', themes: [], text: '', translation: '', translit: '' };

    const title = h('input', { id: 'f-title', required: true, maxlength: LIMITS.title, value: v.title });
    const lang = h('select', { id: 'f-lang' },
      Object.entries(LANGS).map(([code, name]) => h('option', { value: code, selected: code === v.lang }, name)));
    const themes = themeChecks(v.themes, { max: LIMITS.maxThemes });
    const text = h('textarea', { id: 'f-text', class: 'poem-input', rows: 14, required: true, maxlength: LIMITS.text, value: v.text });
    const translation = h('textarea', { id: 'f-translation', class: 'poem-input', rows: 8, maxlength: LIMITS.translation, value: v.translation || '' });
    const translit = h('textarea', { id: 'f-translit', class: 'poem-input', rows: 6, maxlength: LIMITS.translit, value: v.translit || '' });
    const trHint = h('div', { class: 'hint' });
    const confirmBox = h('input', { type: 'checkbox', id: 'f-confirm', checked: !!existing });
    const error = h('p', { class: 'form-error', role: 'alert' });
    const submit = h('button', { type: 'submit', class: 'btn' }, existing ? '[ save changes ]' : '[ share poem ]');

    const syncLang = () => {
      text.setAttribute('lang', lang.value);
      text.setAttribute('dir', RTL.has(lang.value) ? 'rtl' : 'ltr');
      trHint.textContent = NO_TRANSLATION_NEEDED.includes(lang.value)
        ? 'optional.'
        : 'required — readers who don’t know this language will read this.';
    };
    lang.addEventListener('change', syncLang);
    syncLang();

    const form = h('form', {
      class: 'form',
      onsubmit: async e => {
        e.preventDefault();
        error.textContent = '';
        const payload = {
          title: title.value, lang: lang.value, themes: checkedValues(themes),
          text: text.value, translation: translation.value, translit: translit.value,
          confirmOriginal: confirmBox.checked
        };
        submit.disabled = true;
        try {
          const { poem } = existing ? await API.updatePoem(existing.id, payload) : await API.createPoem(payload);
          await syncCommunity();
          toast(existing ? 'saved' : 'your poem is live');
          go(`#/poem/${enc(poem.id)}`);
        } catch (err) {
          error.textContent = err.message;
          if (err.status === 401) applyMe({ user: null });
        } finally {
          submit.disabled = false;
        }
      }
    },
      field('title', title),
      field('language', lang),
      h('fieldset', { class: 'field' },
        h('legend', null, `themes (1–${LIMITS.maxThemes})`),
        themes),
      field('poem', text, 'line breaks and blank lines between stanzas are kept exactly as you type them.'),
      h('div', { class: 'field' }, h('label', { for: 'f-translation' }, 'english translation'), translation, trHint),
      h('details', { class: 'field', open: !!v.translit },
        h('summary', null, 'transliteration (optional)'),
        h('div', { class: 'hint' }, 'how the original sounds, written in english letters — handy for non-latin scripts.'),
        translit),
      h('label', { class: 'check-label confirm', for: 'f-confirm' }, confirmBox,
        ' I wrote this poem myself, or it is in the public domain.'),
      error,
      h('div', { class: 'form-actions' },
        submit,
        existing ? h('button', { type: 'button', class: 'danger', onclick: () => deletePoem(existing) }, '[ delete ]') : null));

    return [
      art(QUILL),
      h('h1', { class: 'page-title' }, existing ? 'edit your poem' : 'write'),
      h('p', { class: 'page-sub' }, existing
        ? 'changes show up for everyone right away.'
        : 'share a poem of your own. it’s public as soon as you post it, under ', h('b', null, `@${state.user.username}`), '.'),
      form
    ];
  }

  /* public profile */
  async function viewProfile(username) {
    if (!state.online) return [empty('the server isn’t reachable right now, so profiles can’t load.')];
    let data;
    try {
      data = await API.profile(username);
    } catch (err) {
      return [empty(err.message)];
    }
    const { user, stats, isMe } = data;
    const asPoem = r => BY_ID.get(r.poemId) || { id: r.poemId, title: r.title, poet: r.poet, lang: r.lang };

    const favEditor = isMe ? (() => {
      const box = themeChecks(user.favThemes);
      const btn = h('button', {
        type: 'button', class: 'btn small',
        onclick: async () => {
          btn.disabled = true;
          try {
            const res = await API.updateMe(checkedValues(box));
            state.user = res.user;
            toast('favourite themes saved — tomorrow’s pick will use them');
          } catch (err) { toast(`not saved: ${err.message}`); }
          finally { btn.disabled = false; }
        }
      }, '[ save ]');
      return h('details', { class: 'field' },
        h('summary', null, 'favourite themes'),
        h('div', { class: 'hint' }, 'your poem of the day leans toward these, along with your ratings.'),
        box, btn);
    })() : null;

    const signOut = isMe ? h('button', {
      type: 'button', class: 'danger',
      onclick: async () => {
        try { await API.logout(); } catch { /* signing out locally anyway */ }
        applyMe({ user: null });
        toast('signed out');
        go('#/today');
      }
    }, '[ sign out ]') : null;

    return [
      art(READER),
      h('h1', { class: 'page-title' }, `@${user.username}`),
      h('p', { class: 'page-sub' }, `reading since ${prettyDate(user.joinedAt)}`, isMe ? ' · this is you' : ''),
      h('div', { class: 'stats' },
        h('span', null, 'read ', h('b', null, stats.read)),
        h('span', null, 'rated ', h('b', null, stats.rated)),
        h('span', null, 'avg ', h('b', null, stats.avgRating ?? '–'), ' ★'),
        h('span', null, 'favourite ', h('b', null, stats.favTheme ? `#${THEMES[stats.favTheme]}` : '–')),
        h('span', null, 'poems written ', h('b', null, stats.written))),
      user.favThemes.length && !isMe ? h('p', { class: 'hint' }, 'loves: ', user.favThemes.map(t => `#${THEMES[t]}`).join(' ')) : null,
      favEditor,
      data.poems.length ? [
        divider(),
        h('section', { class: 'more' },
          h('h3', null, isMe ? 'poems you’ve shared' : `poems by @${user.username}`),
          h('ul', { class: 'rows' }, data.poems.map(p => poemRow(BY_ID.get(p.id) || p, prettyDate(p.createdAt), { check: false, stars: false }))))
      ] : null,
      divider(),
      h('section', { class: 'more' },
        h('h3', null, isMe ? 'everything you’ve read' : `what @${user.username} has read`),
        data.reads.length
          ? h('ul', { class: 'rows' }, data.reads.map(r => poemRow(asPoem(r), prettyDate(r.readAt), { check: false, rating: r.rating })))
          : empty('nothing yet.')),
      signOut ? h('div', { class: 'form-actions' }, signOut) : null
    ];
  }

  /* everyone who has signed up */
  async function viewPeople() {
    if (!state.online) return [art(CROWD), empty('the server isn’t reachable right now, so readers can’t load.')];
    let users;
    try {
      ({ users } = await API.users());
    } catch (err) {
      return [art(CROWD), empty(err.message)];
    }

    const sorts = {
      newest: (x, y) => y.joinedAt - x.joinedAt,
      read:   (x, y) => y.read - x.read || y.joinedAt - x.joinedAt,
      poems:  (x, y) => y.written - x.written || y.read - x.read
    };
    if (!sorts[state.prefs.people]) state.prefs.people = 'newest';
    users.sort(sorts[state.prefs.people]);

    const me = state.user?.username;
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

    return [
      art(CROWD),
      h('h1', { class: 'page-title' }, 'people'),
      h('p', { class: 'page-sub' }, `${plural(users.length, 'reader')} on verse. tap a name to see what they’ve read and written.`),
      h('div', { class: 'controls' },
        controlGroup('sort', 'people', [['newest', 'newest'], ['read', 'most read'], ['poems', 'most poems']], () => render())),
      users.length
        ? h('ul', { class: 'rows people' }, users.map(u => h('li', null,
            h('a', { class: 'row', href: `#/profile/${enc(u.username)}` },
              h('span', { class: 'name' },
                `@${u.username}`,
                u.username === me ? h('span', { class: 'tag' }, 'you') : null,
                h('span', { class: 'poet-line' }, `joined ${prettyDate(u.joinedAt)}`)),
              h('span', { class: 'leader', 'aria-hidden': 'true' }),
              h('span', { class: 'count' },
                `${u.read} read · ${u.rated} rated · ${plural(u.written, 'poem')}`)))))
        : empty('no one has signed up yet — ', h('a', { href: '#/signup', class: 'accent' }, '[be the first]'))
    ];
  }

  /* ── header account link ──────────────────────────────────────── */
  function renderAccount() {
    const slot = document.getElementById('account');
    if (!slot) return;
    if (!state.online) { slot.replaceChildren(); return; }
    slot.replaceChildren(state.user
      ? h('a', { href: `#/profile/${enc(state.user.username)}`, 'data-tab': 'me' }, `@${state.user.username}`)
      : h('a', { href: '#/login', 'data-tab': 'login' }, '[ sign in ]'));
  }

  /* ── router ───────────────────────────────────────────────────── */
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

  let renderSeq = 0;
  async function render() {
    const seq = ++renderSeq;
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(s => {
      try { return decodeURIComponent(s); } catch { return s; }
    });
    const [section, ...rest] = parts;
    let nodes, tab;
    switch (section) {
      case 'explore': nodes = viewExplore(rest[0], rest[1]); tab = 'explore'; break;
      case 'poem':    nodes = viewPoem(rest[0]); tab = null; break;
      case 'read':    nodes = viewRead(); tab = 'read'; break;
      case 'write':   nodes = viewWrite(); tab = 'write'; break;
      case 'edit':    nodes = viewWrite(rest[0]); tab = 'write'; break;
      case 'login':   nodes = viewAuth('login'); tab = 'login'; break;
      case 'signup':  nodes = viewAuth('signup'); tab = 'login'; break;
      case 'people':  nodes = viewPeople(); tab = 'people'; break;
      case 'profile': nodes = viewProfile(rest[0] || ''); tab = state.user && rest[0] === state.user.username ? 'me' : 'people'; break;
      default:        nodes = viewToday(); tab = 'today';
    }

    document.querySelectorAll('.tabs a').forEach(a => {
      const on = a.dataset.tab === tab;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });

    const view = document.getElementById('view');
    if (nodes instanceof Promise) {
      view.replaceChildren(empty('loading…'));
      nodes = await nodes;
      if (seq !== renderSeq) return;      // the reader navigated away while this was loading
    }
    view.replaceChildren(...nodes.flat().filter(Boolean));
  }

  let lastSection = null;
  window.addEventListener('hashchange', () => {
    render();
    const section = location.hash.split('/')[1] || 'today';
    // scroll to top when moving between pages, but not when only toggling filters
    if (section !== lastSection || section === 'poem' || section === 'explore') window.scrollTo(0, 0);
    lastSection = section;
  });

  /* ── startup ──────────────────────────────────────────────────── */
  function logCollection() {
    const count = g => POEMS.filter(p => langGroup(p.lang) === g).length;
    const pct = g => Math.round(100 * count(g) / (POEMS.length || 1));
    const community = POEMS.filter(p => p.community).length;
    console.info(`[verse] ${POEMS.length} poems (${community} from the community) — english ${pct('en')}% · hindi ${pct('hi')}% · other ${pct('other')}%`);
    const missing = BUNDLED.filter(p => p.lang !== 'en' && p.lang !== 'hi' && !p.translation);
    if (missing.length) console.warn('[verse] non-English poems missing a translation:', missing.map(p => p.id));
    const badThemes = BUNDLED.filter(p => p.themes.some(t => !THEMES[t]));
    if (badThemes.length) console.warn('[verse] unknown themes on:', badThemes.map(p => p.id));
    if (new Set(BUNDLED.map(p => p.id)).size !== BUNDLED.length) console.warn('[verse] duplicate poem ids');
  }

  async function boot() {
    document.getElementById('view').replaceChildren(empty('loading…'));
    try {
      const [me, community] = await Promise.all([API.me(), API.poems()]);
      state.online = true;
      setCommunity(community.poems);
      applyMe(me);
    } catch (err) {
      // No server (e.g. index.html opened straight from disk): carry on as a guest with the classics.
      console.warn('[verse] server unavailable — running in guest mode:', err.message);
      state.online = false;
      applyMe({ user: null });
    }
    logCollection();
    lastSection = location.hash.split('/')[1] || 'today';
    render();
  }

  boot();
})();
