/* ============================================================
   PHOTO SQUARE — Language Manager (EN / BN)
   ============================================================ */

export class LanguageManager {
  constructor() {
    const urlLang = new URLSearchParams(location.search).get('lang');
    if (urlLang === 'bn' || urlLang === 'en') { try { localStorage.setItem('ps-lang', urlLang); } catch {} }
    this.current = (urlLang === 'bn' || urlLang === 'en') ? urlLang : (localStorage.getItem('ps-lang') || 'en');
    this.translations = {};
    // Phrase table (English text -> Bengali) from bn.json "phrases": covers
    // plain labels and text other modules inject later (banner, gift ideas,
    // form errors, lightbox caption). Originals are remembered for EN.
    this.phrases = null;
    this.origText = new WeakMap();
    this.origAttr = new WeakMap();
    // Set early so modules that read <html lang> during init see the choice.
    document.documentElement.setAttribute('lang', this.current);
    // Build lang base URL — try multiple strategies
    try {
      // import.meta.url gives us the URL of this JS file
      const moduleUrl = import.meta.url;
      // We need to go from /js/modules/language.js to /lang/
      const base = moduleUrl.substring(0, moduleUrl.lastIndexOf('/js/'));
      this.langBaseUrl = base + '/lang/';
    } catch {
      // Fallback: use root-relative path
      this.langBaseUrl = 'lang/';
    }
    this.init();
  }

  async init() {
    try {
      await this.loadTranslations(this.current);
      if (this.current === 'bn') await this.ensurePhrases();
      this.applyTranslations();
      this.watchInjected();
    } catch (e) {
      console.warn('Language init failed:', e);
    }
    this.bindToggle();
    document.documentElement.setAttribute('lang', this.current);
    document.documentElement.setAttribute('dir', 'ltr');
    // Update toggle button text to match current language
    document.querySelectorAll('.nav__lang-toggle, .lang-toggle-btn').forEach(btn => {
      btn.textContent = this.current === 'en' ? 'EN | বাং' : 'বাং | EN';
    });
  }

  async ensurePhrases() {
    if (this.phrases) return;
    if (this.current === 'bn' && this.translations.phrases) {
      this.phrases = this.translations.phrases;
    } else {
      try {
        const res = await fetch(this.langBaseUrl + 'bn.json');
        this.phrases = res.ok ? ((await res.json()).phrases || {}) : {};
      } catch { this.phrases = {}; }
    }
  }

  translatePhrases(root) {
    if (!this.phrases || !root) return;
    const toBn = this.current === 'bn';
    const SKIP = 'script,style,noscript,svg,template,textarea,[data-i18n],[data-i18n-html],[data-no-i18n]';
    const norm = v => v.replace(/\s+/g, ' ').trim();
    const swap = (v, orig) => {
      const key = norm(v);
      if (!key) return null;
      if (toBn) return this.phrases[key] || null;
      return orig || null; // only restore text this manager translated
    };
    const base = root.nodeType === 1 ? root : root.parentElement;
    if (!base || (base.closest && base.closest(SKIP))) return;

    // text nodes
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentElement && !n.parentElement.closest(SKIP) && /\S/.test(n.nodeValue)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
    });
    const nodes = [];
    if (root.nodeType === 3) nodes.push(root); else { let n; while ((n = walker.nextNode())) nodes.push(n); }
    for (const n of nodes) {
      const v = n.nodeValue;
      const out = swap(v, toBn ? null : this.origText.get(n));
      if (out == null) continue;
      if (toBn && !this.origText.has(n)) this.origText.set(n, norm(v));
      const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
      const next = lead + out + trail;
      if (next !== v) n.nodeValue = next;
    }

    // attributes
    if (root.nodeType !== 1) return;
    const els = [root, ...root.querySelectorAll('[aria-label],[placeholder],[title]')];
    for (const el of els) {
      if (!el.getAttribute || el.closest(SKIP)) continue;
      for (const a of ['aria-label', 'placeholder', 'title']) {
        const v = el.getAttribute(a);
        if (!v) continue;
        let store = this.origAttr.get(el);
        const out = swap(v, toBn ? null : store && store[a]);
        if (out == null || out === v) continue;
        if (toBn) { if (!store) { store = {}; this.origAttr.set(el, store); } if (!(a in store)) store[a] = norm(v); }
        el.setAttribute(a, out);
      }
    }
  }

  watchInjected() {
    if (this.observer) return;
    this.observer = new MutationObserver(records => {
      if (this.current !== 'bn') return;
      for (const r of records) for (const n of r.addedNodes) {
        if (n.nodeType === 1 || n.nodeType === 3) this.translatePhrases(n);
      }
    });
    this.observer.observe(document.body, { childList: true, subtree: true });
  }

  async loadTranslations(lang) {
    try {
      const fileUrl = this.langBaseUrl + `${lang}.json`;
      const res = await fetch(fileUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.translations = await res.json();
    } catch (e) {
      // Fallback: try root-relative path
      try {
        const res2 = await fetch(`lang/${lang}.json`);
        if (res2.ok) {
          this.translations = await res2.json();
          return;
        }
      } catch {}
      console.warn('Could not load translations for', lang, '— using inline defaults');
      this.translations = {};
    }
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((acc, key) => acc && acc[key], obj);
  }

  applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = this.getNestedValue(this.translations, key);
      if (val) el.textContent = val;
    });

    // Our own strings that contain simple markup (<strong>, <a>)
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      const val = this.getNestedValue(this.translations, key);
      if (val) el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = this.getNestedValue(this.translations, key);
      if (val) el.placeholder = val;
    });

    this.translatePhrases(document.body);
  }

  async switchLanguage(lang) {
    if (lang === this.current) return;

    // Fade out
    document.body.style.transition = 'opacity 0.3s ease';
    document.body.style.opacity = '0.7';

    this.current = lang;
    localStorage.setItem('ps-lang', lang);

    await this.loadTranslations(lang);
    await this.ensurePhrases();
    this.applyTranslations();
    this.watchInjected();

    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', 'ltr');

    // Update toggle buttons
    document.querySelectorAll('.nav__lang-toggle, .lang-toggle-btn').forEach(btn => {
      btn.textContent = lang === 'en' ? 'EN | বাং' : 'বাং | EN';
    });

    // Fade in
    document.body.style.opacity = '1';

    setTimeout(() => { document.body.style.transition = ''; }, 400);
  }

  bindToggle() {
    document.querySelectorAll('.nav__lang-toggle, .lang-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.switchLanguage(this.current === 'en' ? 'bn' : 'en');
      });
    });
  }

  t(key) {
    return this.getNestedValue(this.translations, key) || key;
  }
}
