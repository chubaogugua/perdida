/* Kambili languages: translates the words just before they reach the screen.
   The app's own logic keeps working in English underneath. */
(function () {
  const TOK = /⟦(\d+)⟧/g;
  const ih = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  const setRaw = (el, v) => ih.set.call(el, v), getRaw = el => ih.get.call(el);
  const SKIP = {SCRIPT: 1, STYLE: 1, SVG: 1, svg: 1, TEXTAREA: 1, CODE: 1, PRE: 1};
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const sa = Element.prototype.setAttribute;
  const norm = s => String(s).replace(/\s+/g, ' ').trim();
  const hasText = el => { for (const c of el.childNodes) if (c.nodeType === 3 && c.nodeValue.replace(/⟦\d+⟧/g, '').trim()) return true; return false; };
  const ICON = 'svg,img,input,select,textarea,button';
  // A "block" is the smallest element that holds a whole sentence: it has its own text, and its parent is not already a block.
  function blocks(root) {
    const res = [];
    const walk = el => {
      for (const c of el.children) {
        if (SKIP[c.tagName] || c.hasAttribute('data-noi18n')) continue;
        if (hasText(c)) res.push(c); else walk(c);
      }
    };
    walk(root);
    return res;
  }
  const api = window.KI18N = {norm, blocks, ATTRS, TOK, ICON, hasText};

  let DICT = null, PATS = null, LANG = 'en';
  // Exact keys first; keys with ⟦n⟧ gaps become patterns, grouped by their first fixed word for speed.
  const CACHE = {};
  function load(lang, dict) {
    LANG = lang; DICT = dict || null; PATS = null;
    if (dict) CACHE[lang] = dict;
    if (!DICT) return;
    PATS = [];
    for (const k in DICT) {
      if (k.indexOf('⟦') < 0) continue;
      const parts = k.split(/⟦\d+⟧/);
      const order = [...k.matchAll(TOK)].map(m => +m[1]);
      const fixed = parts.join('').replace(/<[^>]*>/g, '').trim();
      if (fixed.replace(/[^\p{L}]/gu, '').length < 2) continue;
      const re = new RegExp('^' + parts.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]*?)') + '$');
      PATS.push({re, order, k, len: fixed.length});
    }
    PATS.sort((a, b) => b.len - a.len);
  }
  api.load = load;
  api.lang = () => LANG;

  function tr(s) {
    if (!DICT) return s;
    const n = norm(s);
    if (!n) return s;
    if (DICT[n] !== undefined) return DICT[n];
    for (const p of PATS) {
      const m = p.re.exec(n);
      if (!m) continue;
      const vals = {};
      p.order.forEach((idx, i) => { const v = m[i + 1]; vals[idx] = trPiece(v); });
      return DICT[p.k].replace(TOK, (_, i) => vals[i] !== undefined ? vals[i] : '');
    }
    return s;
  }
  // A gap may itself hold translatable words (for example "stories are"), or HTML.
  function trPiece(v) {
    if (!v || !/\p{L}/u.test(v)) return v;
    const n = norm(v);
    if (DICT[n] !== undefined) return DICT[n];
    if (/[<]/.test(v)) return trHTML(v);
    return v;
  }
  api.tr = tr;

  function trFragment(root) {
    for (const el of blocks(root)) {
      const hasIcon = !!el.querySelector(ICON);
      const before = hasIcon ? '' : norm(getRaw(el)), after = hasIcon ? '' : tr(before);
      if (!hasIcon && after !== before) { if (el.__kEn === undefined) el.__kEn = getRaw(el); setRaw(el, after); }
      else { // the whole block is not known: try its own text pieces
        for (const c of el.childNodes) if (c.nodeType === 3 && c.nodeValue.trim()) { const t = tr(c.nodeValue); if (t !== c.nodeValue) { if (c.__kEn === undefined) c.__kEn = c.nodeValue; } if (t !== c.nodeValue) c.nodeValue = (/^\s/.test(c.nodeValue) ? ' ' : '') + t + (/\s$/.test(c.nodeValue) ? ' ' : ''); }
        trFragment(el);
      }
    }
    root.querySelectorAll && root.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(el => {
      for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { const t = tr(v); if (t !== v) { el.__kAttr = el.__kAttr || {}; if (!(a in el.__kAttr)) el.__kAttr[a] = v; sa.call(el, a, t); } } }
    });
  }
  function trHTML(h) {
    if (!DICT || h == null) return h;
    const s = String(h);
    if (!/\p{L}/u.test(s)) return s;
    if (s.indexOf('<') < 0) return tr(s);
    const tpl = document.createElement('template');
    setRaw(tpl, s);
    trFragment(tpl.content);
    return getRaw(tpl);
  }
  api.trHTML = trHTML;

  // Hook the ways the app puts words on screen.
  Object.defineProperty(Element.prototype, 'innerHTML', {configurable: true, get() { return ih.get.call(this); },
    set(v) { if (!SKIP[this.tagName] && typeof v === 'string') { this.__kSrc = v; this.__kEn = undefined; } ih.set.call(this, (DICT && !SKIP[this.tagName]) ? trHTML(v) : v); }});
  const oh = Object.getOwnPropertyDescriptor(Element.prototype, 'outerHTML');
  Object.defineProperty(Element.prototype, 'outerHTML', {configurable: true, get() { return oh.get.call(this); },
    set(v) { oh.set.call(this, (DICT && !SKIP[this.tagName]) ? trHTML(v) : v); }});
  const iah = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function (pos, v) { return iah.call(this, pos, DICT ? trHTML(v) : v); };
  const tc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  Object.defineProperty(Node.prototype, 'textContent', {configurable: true, get() { return tc.get.call(this); },
    set(v) { if (this.nodeType === 1 && typeof v === 'string') { this.__kTxt = v; this.__kSrc = undefined; this.__kEn = undefined; } tc.set.call(this, (DICT && this.nodeType === 1 && !SKIP[this.tagName] && typeof v === 'string') ? tr(v) : v); }});
  Element.prototype.setAttribute = function (a, v) { if (ATTRS.includes(a) && typeof v === 'string') { this.__kAttr = this.__kAttr || {}; this.__kAttr[a] = v; } return sa.call(this, a, (DICT && ATTRS.includes(a) && typeof v === 'string') ? tr(v) : v); };
  api.translateTree = el => { if (DICT) trFragment(el); };
  // Change language in place: put the English back, then translate again with the new words.
  api.retranslate = root => {
    root = root || document.body;
    const all = [root, ...root.querySelectorAll('*')];
    for (const el of all) {
      if (!el.isConnected || el.id === 'view' || (el.closest && el.closest('#view'))) continue;
      if (el.__kSrc !== undefined) { const v = el.__kSrc; el.innerHTML = v; continue; }
      if (el.__kTxt !== undefined) { el.textContent = el.__kTxt; continue; }
      if (el.__kEn !== undefined) { const v = el.__kEn; el.__kEn = undefined; setRaw(el, v); }
    }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (n.__kEn !== undefined) { n.nodeValue = n.__kEn; n.__kEn = undefined; }
    for (const el of [root, ...root.querySelectorAll('*')]) if (el.__kAttr) for (const a in el.__kAttr) sa.call(el, a, el.__kAttr[a]);
    if (DICT) trFragment(root);
  };
  api.cached = lang => CACHE[lang];
})();
