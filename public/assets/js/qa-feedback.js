/**
 * qa-feedback.js — Pure HTML/CSS/JS visual QA feedback tool
 * Single file, no external dependencies
 * Activate: <script src="assets/js/qa-feedback.js"></script>
 * Remove: delete the line above
 */
(function () {
  'use strict';

  // ── Constants ──

  const PFX = 'qa-feedback-';
  const SPFX = 'qa-settings-';
  const STORAGE_KEY = 'qa-feedbacks-' + location.pathname;
  const SHORTCUTS_KEY = 'qa-shortcuts';

  const DEFAULT_KEYS = {
    toggle:  { alt: true, key: 'q' },
    element: { key: '1' },
    text:    { key: '2' },
    area:    { key: '3' },
    export:  { key: 'e' },
    reset:   { key: 'r' },
  };

  const SHORTCUT_LABELS = {
    toggle:  'ON/OFF',
    element: 'Element',
    text:    'Text',
    area:    'Area',
    export:  'Export',
    reset:   'Reset',
  };

  // ── State ──

  let inspectMode = false;
  let selectionMode = 'element'; // 'element' | 'text' | 'area'
  let feedbacks = [];
  let nextId = 1;
  let multiSelectBuffer = [];
  let animPaused = false;
  let detailLevel = 'standard';
  let collapsed = false;
  let shortcutKeys = JSON.parse(JSON.stringify(DEFAULT_KEYS));

  // drag state
  let panelDrag = { active: false, ox: 0, oy: 0 };
  let areaDrag = { active: false, sx: 0, sy: 0, el: null };

  // ── Utils ──

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  function isQA(el) {
    while (el) {
      if (el.classList && (el.className.includes(PFX) || el.className.includes(SPFX))) return true;
      el = el.parentElement;
    }
    return false;
  }

  function isInputFocused() {
    const tag = document.activeElement?.tagName;
    return tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT';
  }

  function ts() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function fileName() {
    return location.pathname.split('/').pop() || 'index.html';
  }

  function getSelector(el) {
    if (el.id && !el.id.startsWith(PFX)) return `#${el.id}`;
    const parts = [];
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      let part = cur.tagName.toLowerCase();
      if (cur.id && !cur.id.startsWith(PFX)) { parts.unshift(`#${cur.id}`); break; }
      if (cur.className && typeof cur.className === 'string') {
        const cls = cur.className.split(/\s+/).filter(c => c && !c.startsWith(PFX) && !c.startsWith(SPFX));
        if (cls.length) part += '.' + cls.join('.');
      }
      const parent = cur.parentElement;
      if (parent) {
        const sibs = Array.from(parent.children).filter(s => s.tagName === cur.tagName);
        if (sibs.length > 1) part += `:nth-child(${sibs.indexOf(cur)+1})`;
      }
      parts.unshift(part);
      cur = cur.parentElement;
    }
    return parts.join(' > ');
  }

  function getSection(el) {
    let cur = el;
    while (cur) {
      if (['SECTION','HEADER','FOOTER','NAV','MAIN','ASIDE'].includes(cur.tagName))
        return cur.id || cur.className?.split(/\s+/)[0] || cur.tagName.toLowerCase();
      cur = cur.parentElement;
    }
    return 'body';
  }

  function getInfo(el) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const p = el.parentElement;
    const sibs = p ? Array.from(p.children) : [];
    return {
      selector: getSelector(el),
      tagName: el.tagName,
      classes: (typeof el.className === 'string' ? el.className.split(/\s+/).filter(c => c && !c.startsWith(PFX) && !c.startsWith(SPFX)) : []),
      id: el.id || '',
      textContent: (el.textContent || '').trim().substring(0, 120),
      section: getSection(el),
      bbox: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      styles: {
        color: cs.color, fontSize: cs.fontSize, fontWeight: cs.fontWeight,
        fontFamily: cs.fontFamily, backgroundColor: cs.backgroundColor,
        padding: cs.padding, margin: cs.margin, border: cs.border,
        lineHeight: cs.lineHeight, display: cs.display, textAlign: cs.textAlign,
      },
      parentSelector: p ? getSelector(p) : '',
      siblingCount: sibs.length,
      siblingIndex: sibs.indexOf(el) + 1,
      el: el,
    };
  }

  // ── Shortcut helpers ──

  function loadShortcuts() {
    try {
      const saved = localStorage.getItem(SHORTCUTS_KEY);
      if (saved) shortcutKeys = JSON.parse(saved);
    } catch(e) { /* ignore */ }
  }

  function matchShortcut(e, cfg) {
    if (cfg.alt && !e.altKey) return false;
    if (cfg.ctrl && !e.ctrlKey && !e.metaKey) return false;
    if (cfg.shift && !e.shiftKey) return false;
    return e.key.toLowerCase() === cfg.key.toLowerCase();
  }

  function shortcutLabel(cfg) {
    let s = '';
    if (cfg.alt) s += navigator.platform.includes('Mac') ? '\u2325' : 'Alt+';
    if (cfg.ctrl) s += navigator.platform.includes('Mac') ? '\u2318' : 'Ctrl+';
    if (cfg.shift) s += 'Shift+';
    s += cfg.key.toUpperCase();
    return s;
  }

  // ── sessionStorage ──

  function saveFeedbacks() {
    const data = feedbacks.map(fb => {
      const copy = Object.assign({}, fb);
      delete copy.el;
      if (copy.elements) copy.elements = copy.elements.map(e => { const c = Object.assign({}, e); delete c.el; return c; });
      return copy;
    });
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ feedbacks: data, nextId })); } catch(e) { /* */ }
  }

  function restoreFeedbacks() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      feedbacks = data.feedbacks || [];
      nextId = data.nextId || 1;
      feedbacks.forEach(fb => {
        if (fb.elements) {
          fb.elements.forEach(info => {
            try { const found = document.querySelector(info.selector); if (found) { info.el = found; addOverlay(found, fb.id); } } catch(e) { /* */ }
          });
        }
      });
      updatePanel();
    } catch(e) { /* */ }
  }

  // ── Overlays ──

  function addOverlay(el, id) {
    const r = el.getBoundingClientRect();
    const ov = document.createElement('div');
    ov.className = `${PFX}overlay`;
    ov.dataset.fbId = id;
    ov.style.cssText = `position:fixed;left:${r.left-2}px;top:${r.top-2}px;width:${r.width+4}px;height:${r.height+4}px;border:2px solid #E02424;border-radius:4px;pointer-events:none;z-index:99980;`;
    document.body.appendChild(ov);

    const badge = document.createElement('div');
    badge.className = `${PFX}badge-num`;
    badge.dataset.fbId = id;
    badge.textContent = id;
    badge.style.cssText = `position:fixed;left:${r.right-10}px;top:${r.top-10}px;width:20px;height:20px;background:#E02424;color:#fff;border-radius:50%;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:99981;font-family:-apple-system,BlinkMacSystemFont,sans-serif;`;
    badge.addEventListener('click', (e) => { e.stopPropagation(); showEditPopup(id); });
    document.body.appendChild(badge);
  }

  function removeOverlaysForId(id) {
    $$(`.${PFX}overlay[data-fb-id="${id}"]`).forEach(el => el.remove());
    $$(`.${PFX}badge-num[data-fb-id="${id}"]`).forEach(el => el.remove());
  }

  function removeAllOverlays() {
    $$(`.${PFX}overlay`).forEach(el => el.remove());
    $$(`.${PFX}badge-num`).forEach(el => el.remove());
    $$(`.${PFX}hover`).forEach(el => el.remove());
    $$(`.${PFX}area-box`).forEach(el => el.remove());
  }

  let hoverOv = null;
  function showHover(el) {
    hideHover();
    if (!el || isQA(el)) return;
    const r = el.getBoundingClientRect();
    hoverOv = document.createElement('div');
    hoverOv.className = `${PFX}hover`;
    hoverOv.style.cssText = `position:fixed;left:${r.left-2}px;top:${r.top-2}px;width:${r.width+4}px;height:${r.height+4}px;border:2px solid #1C64F2;border-radius:4px;pointer-events:none;z-index:99990;`;
    document.body.appendChild(hoverOv);
  }
  function hideHover() { if (hoverOv) { hoverOv.remove(); hoverOv = null; } }

  // ── Feedback popup ──

  function makePopupDraggable(popup) {
    const header = $(`.${PFX}popup-header`, popup);
    if (!header) return;
    let dragging = false, ox = 0, oy = 0;
    header.style.cursor = 'move';
    header.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON') return;
      dragging = true;
      const rect = popup.getBoundingClientRect();
      ox = e.clientX - rect.left;
      oy = e.clientY - rect.top;
      e.preventDefault();
    });
    document.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const x = Math.max(0, Math.min(e.clientX - ox, window.innerWidth - 100));
      const y = Math.max(0, Math.min(e.clientY - oy, window.innerHeight - 50));
      popup.style.left = x + 'px';
      popup.style.top = y + 'px';
      popup.style.right = 'auto';
      popup.style.bottom = 'auto';
      popup.style.position = 'fixed';
    });
    document.addEventListener('mouseup', () => { dragging = false; });
  }

  function closeFeedbackPopup() {
    const p = $(`.${PFX}popup`);
    if (p) p.remove();
  }

  function showFeedbackPopup(infos, type, selectedText) {
    closeFeedbackPopup();
    const popup = document.createElement('div');
    popup.className = `${PFX}popup`;

    const selectorLabel = type === 'area'
      ? `Area: x:${infos.x} y:${infos.y} w:${infos.w} h:${infos.h}`
      : type === 'text'
        ? `Text: "${(selectedText||'').substring(0, 60)}"`
        : infos.map(i => i.selector).join(', ');

    const topPos = Math.min(window.innerHeight - 300, (type === 'area' ? infos.y : (infos[0]?.bbox?.y || 200)));

    popup.style.cssText = `position:fixed;left:50%;top:${topPos}px;transform:translateX(-50%);z-index:99998;`;
    popup.innerHTML = `
      <div class="${PFX}popup-inner">
        <div class="${PFX}popup-header"><span>QA Feedback</span></div>
        <div class="${PFX}popup-selector">${selectorLabel}</div>
        <div class="${PFX}popup-tabs">
          <button class="${PFX}popup-tab ${PFX}tab-active" data-cat="UI">🎨 UI</button>
          <button class="${PFX}popup-tab" data-cat="\uae30\ub2a5">⚙️ \uae30\ub2a5</button>
          <button class="${PFX}popup-tab" data-cat="\ud14d\uc2a4\ud2b8">📝 \ud14d\uc2a4\ud2b8</button>
        </div>
        <textarea class="${PFX}popup-input" placeholder="Describe the issue..."></textarea>
        <div class="${PFX}popup-btns">
          <button class="${PFX}btn" data-act="cancel">Cancel</button>
          <button class="${PFX}btn ${PFX}btn-primary" data-act="save">Save</button>
        </div>
      </div>
    `;
    document.body.appendChild(popup);
    makePopupDraggable(popup);

    let cat = 'UI';
    $$(`.${PFX}popup-tab`, popup).forEach(tab => {
      tab.addEventListener('click', () => {
        $$(`.${PFX}popup-tab`, popup).forEach(t => t.classList.remove(`${PFX}tab-active`));
        tab.classList.add(`${PFX}tab-active`);
        cat = tab.dataset.cat;
      });
    });

    const ta = $(`.${PFX}popup-input`, popup);
    ta.focus();

    function save() {
      const text = ta.value.trim();
      if (!text) return;
      const id = nextId++;
      const fb = { id, category: cat, content: text, type, timestamp: ts() };
      if (type === 'area') {
        fb.area = infos;
        fb.elements = [];
      } else if (type === 'text') {
        fb.selectedText = selectedText;
        fb.elements = infos.map(i => { const c = Object.assign({}, i); delete c.el; return c; });
        if (infos[0]?.el) addOverlay(infos[0].el, id);
      } else {
        fb.elements = infos.map(i => { const c = Object.assign({}, i); delete c.el; return c; });
        infos.forEach(i => { if (i.el) addOverlay(i.el, id); });
      }
      feedbacks.push(fb);
      closeFeedbackPopup();
      saveFeedbacks();
      updatePanel();
    }

    $('[data-act="save"]', popup).addEventListener('click', save);
    $('[data-act="cancel"]', popup).addEventListener('click', closeFeedbackPopup);
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save(); });
  }

  // ── Edit popup ──

  function showEditPopup(fbId) {
    const fb = feedbacks.find(f => f.id === fbId);
    if (!fb) return;
    closeFeedbackPopup();

    const popup = document.createElement('div');
    popup.className = `${PFX}popup`;
    popup.style.cssText = `position:fixed;left:50%;top:${Math.min(window.innerHeight-300, 200)}px;transform:translateX(-50%);z-index:99998;`;

    const cats = ['UI', '\uae30\ub2a5', '\ud14d\uc2a4\ud2b8'];
    const tabsHtml = cats.map(c =>
      `<button class="${PFX}popup-tab ${c === fb.category ? PFX+'tab-active' : ''}" data-cat="${c}">${c === 'UI' ? '🎨 UI' : c === '\uae30\ub2a5' ? '⚙️ \uae30\ub2a5' : '📝 \ud14d\uc2a4\ud2b8'}</button>`
    ).join('');

    popup.innerHTML = `
      <div class="${PFX}popup-inner">
        <div class="${PFX}popup-header"><span>Edit Feedback #${fbId}</span></div>
        <div class="${PFX}popup-tabs">${tabsHtml}</div>
        <textarea class="${PFX}popup-input">${fb.content}</textarea>
        <div class="${PFX}popup-btns">
          <button class="${PFX}btn ${PFX}btn-danger" data-act="delete">Delete</button>
          <button class="${PFX}btn" data-act="cancel">Cancel</button>
          <button class="${PFX}btn ${PFX}btn-primary" data-act="save">Save</button>
        </div>
      </div>
    `;
    document.body.appendChild(popup);
    makePopupDraggable(popup);

    let cat = fb.category;
    $$(`.${PFX}popup-tab`, popup).forEach(tab => {
      tab.addEventListener('click', () => {
        $$(`.${PFX}popup-tab`, popup).forEach(t => t.classList.remove(`${PFX}tab-active`));
        tab.classList.add(`${PFX}tab-active`);
        cat = tab.dataset.cat;
      });
    });

    $('[data-act="save"]', popup).addEventListener('click', () => {
      const text = $(`.${PFX}popup-input`, popup).value.trim();
      if (!text) return;
      fb.content = text;
      fb.category = cat;
      closeFeedbackPopup();
      saveFeedbacks();
      updatePanel();
    });

    $('[data-act="delete"]', popup).addEventListener('click', () => {
      removeOverlaysForId(fbId);
      feedbacks = feedbacks.filter(f => f.id !== fbId);
      closeFeedbackPopup();
      saveFeedbacks();
      updatePanel();
    });

    $('[data-act="cancel"]', popup).addEventListener('click', closeFeedbackPopup);
  }

  // ── Export modal ──

  function closeExportModal() {
    const m = $(`.${PFX}export-modal`);
    if (m) m.remove();
  }

  function showExportModal() {
    if (feedbacks.length === 0) return;
    closeExportModal();
    const md = generateMarkdown();

    const modal = document.createElement('div');
    modal.className = `${PFX}export-modal`;
    modal.innerHTML = `
      <div class="${PFX}export-inner">
        <div class="${PFX}popup-header"><span>Markdown Output</span></div>
        <pre class="${PFX}export-pre">${md.replace(/</g,'&lt;')}</pre>
        <div class="${PFX}popup-btns">
          <button class="${PFX}btn" data-act="close">Close</button>
          <button class="${PFX}btn ${PFX}btn-primary" data-act="copy">Copy</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    $('[data-act="copy"]', modal).addEventListener('click', () => {
      navigator.clipboard.writeText(md).then(
        () => toast('Copied to clipboard!'),
        () => toast('Copy failed')
      );
    });
    $('[data-act="close"]', modal).addEventListener('click', closeExportModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeExportModal(); });
  }

  // ── Markdown ──

  function generateMarkdown() {
    const lvl = detailLevel;
    const lines = [];
    const circled = '\u2460\u2461\u2462\u2463\u2464\u2465\u2466\u2467\u2468\u2469';

    lines.push(`# QA \ud53c\ub4dc\ubc31 \u2014 ${fileName()}`);
    lines.push(`> \uac80\uc218\uc77c: ${ts()}`);
    lines.push(`> \ucd1d \ud53c\ub4dc\ubc31: ${feedbacks.length}\uac74`);
    lines.push(`> \uc0c1\uc138\ub3c4: ${lvl}`);
    lines.push('');
    lines.push('---');

    feedbacks.forEach((fb, i) => {
      const num = i < 10 ? circled[i] : `(${i+1})`;
      const tag = fb.category ? `[${fb.category}] ` : '';
      const el0 = fb.elements?.[0];
      const heading = el0 ? `${el0.tagName} \u2014 ${el0.section || 'body'}` : (fb.type === 'area' ? 'Area' : 'Text');

      lines.push('');
      lines.push(`## ${num} ${tag}${heading}`);

      if (fb.type === 'area') {
        lines.push(`- **\uc694\uc18c**: Area x:${fb.area.x} y:${fb.area.y} w:${fb.area.w} h:${fb.area.h}`);
        lines.push(`- **\ud53c\ub4dc\ubc31**: ${fb.content}`);
        return;
      }

      if (fb.type === 'text') {
        if (el0) lines.push(`- **\uc694\uc18c**: \`${el0.selector}\``);
        if (fb.selectedText) lines.push(`- **\uc120\ud0dd \ud14d\uc2a4\ud2b8**: "${fb.selectedText}"`);
        lines.push(`- **\ud53c\ub4dc\ubc31**: ${fb.content}`);
        return;
      }

      // element
      fb.elements.forEach((el, ei) => {
        if (fb.elements.length > 1 && ei > 0) lines.push(`  - \ucd94\uac00 \uc694\uc18c: \`${el.selector}\``);
        else lines.push(`- **\uc694\uc18c**: \`${el.selector}\``);

        if (lvl !== 'compact') {
          lines.push(`- **\ud604\uc7ac \ud14d\uc2a4\ud2b8**: "${el.textContent}"`);
        }

        if (lvl === 'detailed' || lvl === 'forensic') {
          const bb = el.bbox;
          if (bb) lines.push(`- **\ubc14\uc6b4\ub529 \ubc15\uc2a4**: x:${bb.x} y:${bb.y} w:${bb.w} h:${bb.h}`);
        }

        if (lvl === 'forensic' && el.styles) {
          lines.push(`- **\uacc4\uc0b0\ub41c CSS**:`);
          Object.entries(el.styles).forEach(([k, v]) => {
            lines.push(`  - ${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${v}`);
          });
        }
      });

      lines.push(`- **\ud53c\ub4dc\ubc31**: ${fb.content}`);
    });

    return lines.join('\n');
  }

  // ── Toast ──

  function toast(msg) {
    const t = document.createElement('div');
    t.className = `${PFX}toast`;
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add(`${PFX}toast-show`));
    setTimeout(() => { t.classList.remove(`${PFX}toast-show`); setTimeout(() => t.remove(), 300); }, 2000);
  }

  // ── Panel ──

  function updatePanel() {
    const badge = $(`.${PFX}panel-badge`);
    if (badge) badge.textContent = feedbacks.length;

    const list = $(`.${PFX}list`);
    if (!list) return;

    if (feedbacks.length === 0) {
      list.innerHTML = `<div class="${PFX}empty">No feedback yet.</div>`;
      return;
    }

    list.innerHTML = feedbacks.map((fb, i) =>
      `<div class="${PFX}list-item">
        <div class="${PFX}list-header">#${fb.id} [${fb.category||'UI'}]</div>
        <div class="${PFX}list-sel">${fb.elements?.[0]?.selector || fb.type}</div>
        <div class="${PFX}list-text">${fb.content.substring(0,60)}</div>
      </div>`
    ).join('');
  }

  function updateHints() {
    const map = {
      toggle: $(`.${PFX}btn-toggle`),
      element: $(`.${PFX}btn-mode[data-mode="element"]`),
      text: $(`.${PFX}btn-mode[data-mode="text"]`),
      area: $(`.${PFX}btn-mode[data-mode="area"]`),
      export: $(`.${PFX}btn-export`),
      reset: $(`.${PFX}btn-reset`),
    };
    Object.entries(map).forEach(([key, btn]) => {
      if (!btn) return;
      const hint = btn.querySelector(`.${PFX}hint`);
      if (hint) hint.textContent = `(${shortcutLabel(shortcutKeys[key])})`;
    });
  }

  function setMode(mode) {
    selectionMode = mode;
    $$(`.${PFX}btn-mode`).forEach(b => {
      b.classList.toggle(`${PFX}btn-active`, b.dataset.mode === mode);
    });
  }

  function toggleInspect() {
    inspectMode = !inspectMode;
    const btn = $(`.${PFX}btn-toggle`);
    if (btn) {
      btn.classList.toggle(`${PFX}btn-active`, inspectMode);
      const label = btn.querySelector(`.${PFX}btn-label`);
      if (label) label.textContent = inspectMode ? 'ON' : 'OFF';
    }
    document.body.style.cursor = inspectMode ? 'crosshair' : '';
    if (!inspectMode) {
      hideHover();
      multiSelectBuffer = [];
    }
  }

  function resetAll() {
    feedbacks = [];
    nextId = 1;
    multiSelectBuffer = [];
    removeAllOverlays();
    closeFeedbackPopup();
    closeExportModal();
    sessionStorage.removeItem(STORAGE_KEY);
    updatePanel();
    toast('All feedback cleared');
  }

  function buildPanel() {
    const panel = document.createElement('div');
    panel.className = `${PFX}panel-wrap`;
    panel.innerHTML = `
      <div class="${PFX}panel">
        <div class="${PFX}panel-header" id="${PFX}drag">
          <span>QA Feedback</span>
          <span class="${PFX}panel-badge">${feedbacks.length}</span>
          <button class="${PFX}panel-collapse">\u2013</button>
        </div>
        <div class="${PFX}panel-body">
          <div class="${PFX}row">
            <button class="${PFX}btn ${PFX}btn-toggle"><span class="${PFX}btn-label">OFF</span> <span class="${PFX}hint">(${shortcutLabel(shortcutKeys.toggle)})</span></button>
          </div>
          <div class="${PFX}row">
            <button class="${PFX}btn ${PFX}btn-mode ${PFX}btn-active" data-mode="element">🖱️ <span class="${PFX}hint">(${shortcutLabel(shortcutKeys.element)})</span></button>
            <button class="${PFX}btn ${PFX}btn-mode" data-mode="text">✏️ <span class="${PFX}hint">(${shortcutLabel(shortcutKeys.text)})</span></button>
            <button class="${PFX}btn ${PFX}btn-mode" data-mode="area">⬜ <span class="${PFX}hint">(${shortcutLabel(shortcutKeys.area)})</span></button>
          </div>
          <div class="${PFX}row">
            <button class="${PFX}btn ${PFX}btn-pause">⏸</button>
            <button class="${PFX}btn ${PFX}btn-export ${PFX}btn-primary">📋 <span class="${PFX}hint">(${shortcutLabel(shortcutKeys.export)})</span></button>
            <button class="${PFX}btn ${PFX}btn-reset ${PFX}btn-danger">🔄 <span class="${PFX}hint">(${shortcutLabel(shortcutKeys.reset)})</span></button>
          </div>
          <div class="${PFX}row">
            <select class="${PFX}select">
              <option value="compact">Compact</option>
              <option value="standard" selected>Standard</option>
              <option value="detailed">Detailed</option>
              <option value="forensic">Forensic</option>
            </select>
            <button class="${PFX}btn ${PFX}btn-settings">⚙️</button>
          </div>
          <div class="${PFX}list"><div class="${PFX}empty">No feedback yet.</div></div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    // Panel drag
    const header = $(`.${PFX}panel-header`);
    header.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON') return;
      panelDrag.active = true;
      const r = panel.getBoundingClientRect();
      panelDrag.ox = e.clientX - r.left;
      panelDrag.oy = e.clientY - r.top;
      e.preventDefault();
    });
    header.addEventListener('touchstart', (e) => {
      if (e.target.tagName === 'BUTTON') return;
      panelDrag.active = true;
      const t = e.touches[0];
      const r = panel.getBoundingClientRect();
      panelDrag.ox = t.clientX - r.left;
      panelDrag.oy = t.clientY - r.top;
      e.preventDefault();
    }, { passive: false });

    document.addEventListener('mousemove', (e) => {
      if (!panelDrag.active) return;
      panel.style.left = (e.clientX - panelDrag.ox) + 'px';
      panel.style.top = (e.clientY - panelDrag.oy) + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    });
    document.addEventListener('touchmove', (e) => {
      if (!panelDrag.active) return;
      const t = e.touches[0];
      panel.style.left = (t.clientX - panelDrag.ox) + 'px';
      panel.style.top = (t.clientY - panelDrag.oy) + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    }, { passive: false });
    document.addEventListener('mouseup', () => { panelDrag.active = false; });
    document.addEventListener('touchend', () => { panelDrag.active = false; });

    // Collapse
    $(`.${PFX}panel-collapse`).addEventListener('click', () => {
      collapsed = !collapsed;
      $(`.${PFX}panel-body`).style.display = collapsed ? 'none' : 'block';
      $(`.${PFX}panel-collapse`).textContent = collapsed ? '+' : '\u2013';
    });

    // Toggle
    $(`.${PFX}btn-toggle`).addEventListener('click', toggleInspect);

    // Mode buttons
    $$(`.${PFX}btn-mode`).forEach(b => {
      b.addEventListener('click', () => setMode(b.dataset.mode));
    });

    // Pause
    $(`.${PFX}btn-pause`).addEventListener('click', () => {
      animPaused = !animPaused;
      $(`.${PFX}btn-pause`).classList.toggle(`${PFX}btn-active`, animPaused);
      if (animPaused) {
        let s = document.getElementById(`${PFX}pause-style`);
        if (!s) { s = document.createElement('style'); s.id = `${PFX}pause-style`; document.head.appendChild(s); }
        s.textContent = `*,*::before,*::after{animation-play-state:paused!important;transition:none!important;}`;
      } else {
        const s = document.getElementById(`${PFX}pause-style`);
        if (s) s.remove();
      }
    });

    // Export
    $(`.${PFX}btn-export`).addEventListener('click', showExportModal);

    // Reset
    $(`.${PFX}btn-reset`).addEventListener('click', resetAll);

    // Detail level
    $(`.${PFX}select`).addEventListener('change', (e) => { detailLevel = e.target.value; });

    // Settings
    $(`.${PFX}btn-settings`).addEventListener('click', () => { setTimeout(showSettings, 100); });
  }

  // ── Settings popup ──

  function showSettings() {
    if ($(`.${SPFX}overlay`)) return;
    const draft = JSON.parse(JSON.stringify(shortcutKeys));

    const overlay = document.createElement('div');
    overlay.className = `${SPFX}overlay`;

    let rowsHtml = Object.entries(SHORTCUT_LABELS).map(([key, label]) =>
      `<div class="${SPFX}row">
        <span class="${SPFX}label">${label}</span>
        <span class="${SPFX}key" data-key="${key}">${shortcutLabel(draft[key])}</span>
        <button class="${SPFX}change" data-key="${key}">Change</button>
      </div>`
    ).join('');

    overlay.innerHTML = `
      <div class="${SPFX}popup">
        <h3>⚙️ Shortcut Settings</h3>
        ${rowsHtml}
        <div class="${SPFX}btns">
          <button class="${SPFX}btn" data-act="defaults">Defaults</button>
          <button class="${SPFX}btn" data-act="close">Close</button>
          <button class="${SPFX}btn ${SPFX}btn-primary" data-act="save">Save</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    // Prevent events from reaching the page
    ['mousedown','mouseup','mousemove'].forEach(evt => {
      overlay.addEventListener(evt, (e) => e.stopPropagation());
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });

    // Change buttons
    $$(`.${SPFX}change`, overlay).forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        const display = $(`.${SPFX}key[data-key="${key}"]`, overlay);
        display.textContent = 'Press key...';
        btn.textContent = '...';

        function onKey(e) {
          e.preventDefault();
          e.stopPropagation();
          if (['Alt','Control','Shift','Meta'].includes(e.key)) return;
          if (e.key === 'Escape') {
            display.textContent = shortcutLabel(draft[key]);
            btn.textContent = 'Change';
            document.removeEventListener('keydown', onKey, true);
            return;
          }
          const cfg = { key: e.key.toLowerCase() };
          if (e.altKey) cfg.alt = true;
          if (e.ctrlKey || e.metaKey) cfg.ctrl = true;
          if (e.shiftKey) cfg.shift = true;
          draft[key] = cfg;
          display.textContent = shortcutLabel(cfg);
          btn.textContent = 'Change';
          document.removeEventListener('keydown', onKey, true);
        }
        document.addEventListener('keydown', onKey, true);
      });
    });

    // Defaults
    $('[data-act="defaults"]', overlay).addEventListener('click', () => {
      Object.assign(draft, JSON.parse(JSON.stringify(DEFAULT_KEYS)));
      Object.entries(draft).forEach(([key, cfg]) => {
        const display = $(`.${SPFX}key[data-key="${key}"]`, overlay);
        if (display) display.textContent = shortcutLabel(cfg);
      });
    });

    // Close
    $('[data-act="close"]', overlay).addEventListener('click', () => overlay.remove());

    // Save
    $('[data-act="save"]', overlay).addEventListener('click', () => {
      shortcutKeys = JSON.parse(JSON.stringify(draft));
      try { localStorage.setItem(SHORTCUTS_KEY, JSON.stringify(shortcutKeys)); } catch(e) { /* */ }
      updateHints();
      overlay.remove();
      toast('Shortcuts saved');
    });
  }

  // ── Keyboard shortcuts ──

  function bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (isInputFocused()) return;
      if ($(`.${SPFX}overlay`)) return;

      if (matchShortcut(e, shortcutKeys.toggle)) {
        e.preventDefault();
        toggleInspect();
        return;
      }

      if (e.key === 'Escape') {
        closeFeedbackPopup();
        closeExportModal();
        return;
      }

      if (inspectMode) {
        if (matchShortcut(e, shortcutKeys.element)) { setMode('element'); return; }
        if (matchShortcut(e, shortcutKeys.text)) { setMode('text'); return; }
        if (matchShortcut(e, shortcutKeys.area)) { setMode('area'); return; }
        if (matchShortcut(e, shortcutKeys.reset)) { resetAll(); return; }
      }

      if (matchShortcut(e, shortcutKeys.export) && feedbacks.length > 0) {
        showExportModal();
      }
    });
  }

  // ── Inspect events ──

  function bindInspect() {
    // Hover
    document.addEventListener('mousemove', (e) => {
      if (!inspectMode || selectionMode !== 'element') { hideHover(); return; }
      if (isQA(e.target)) { hideHover(); return; }
      showHover(e.target);
    });

    // Element click
    document.addEventListener('click', (e) => {
      if (!inspectMode) return;
      if (isQA(e.target)) return;
      if (selectionMode !== 'element') return;
      e.preventDefault();
      e.stopPropagation();

      const info = getInfo(e.target);
      hideHover();

      if (e.shiftKey) {
        multiSelectBuffer.push(info);
        addOverlay(e.target, '~');
      } else {
        if (multiSelectBuffer.length > 0) {
          multiSelectBuffer.push(info);
          showFeedbackPopup(multiSelectBuffer, 'element');
          $$(`.${PFX}overlay[data-fb-id="~"]`).forEach(el => el.remove());
          $$(`.${PFX}badge-num[data-fb-id="~"]`).forEach(el => el.remove());
          multiSelectBuffer = [];
        } else {
          showFeedbackPopup([info], 'element');
        }
      }
    }, true);

    // Text selection
    document.addEventListener('mouseup', (e) => {
      if (!inspectMode || selectionMode !== 'text') return;
      if (isQA(e.target)) return;
      const sel = window.getSelection();
      const text = sel?.toString().trim();
      if (text && text.length > 0) {
        const el = sel.anchorNode?.parentElement;
        const info = el ? getInfo(el) : null;
        showFeedbackPopup(info ? [info] : [], 'text', text);
        sel.removeAllRanges();
      }
    });

    // Area selection
    document.addEventListener('mousedown', (e) => {
      if (!inspectMode || selectionMode !== 'area') return;
      if (isQA(e.target)) return;
      if (e.button !== 0) return;
      areaDrag.active = true;
      areaDrag.sx = e.clientX;
      areaDrag.sy = e.clientY;
      const box = document.createElement('div');
      box.className = `${PFX}area-box`;
      document.body.appendChild(box);
      areaDrag.el = box;
    });

    document.addEventListener('mousemove', (e) => {
      if (!areaDrag.active || !areaDrag.el) return;
      const x = Math.min(e.clientX, areaDrag.sx);
      const y = Math.min(e.clientY, areaDrag.sy);
      const w = Math.abs(e.clientX - areaDrag.sx);
      const h = Math.abs(e.clientY - areaDrag.sy);
      areaDrag.el.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:2px dashed #F59E0B;background:rgba(245,158,11,0.08);z-index:99991;pointer-events:none;`;
    });

    document.addEventListener('mouseup', (e) => {
      if (!areaDrag.active) return;
      areaDrag.active = false;
      const box = areaDrag.el;
      if (box) {
        const x = Math.min(e.clientX, areaDrag.sx);
        const y = Math.min(e.clientY, areaDrag.sy);
        const w = Math.abs(e.clientX - areaDrag.sx);
        const h = Math.abs(e.clientY - areaDrag.sy);
        if (w > 10 && h > 10) {
          showFeedbackPopup({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }, 'area');
        }
        box.remove();
      }
      areaDrag.el = null;
    });

    // Touch
    document.addEventListener('touchend', (e) => {
      if (!inspectMode) return;
      if (isQA(e.target)) return;
      const touch = e.changedTouches[0];
      const el = document.elementFromPoint(touch.clientX, touch.clientY);
      if (!el || isQA(el)) return;
      e.preventDefault();
      showFeedbackPopup([getInfo(el)], 'element');
    }, { passive: false });
  }

  // ── CSS ──

  function injectStyles() {
    const s = document.createElement('style');
    s.id = `${PFX}styles`;
    s.textContent = `
      .${PFX}panel-wrap{position:fixed;bottom:20px;right:20px;z-index:99999;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;color:#1f2937;user-select:none;-webkit-user-select:none;}
      .${PFX}panel{background:#fff;border:1px solid #d1d5db;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,.15);width:280px;overflow:hidden;}
      .${PFX}panel-header{background:#1f2937;color:#fff;padding:8px 12px;display:flex;align-items:center;gap:8px;cursor:grab;font-weight:600;font-size:13px;}
      .${PFX}panel-header:active{cursor:grabbing;}
      .${PFX}panel-badge{background:#E02424;color:#fff;border-radius:10px;padding:1px 6px;font-size:11px;font-weight:700;min-width:16px;text-align:center;}
      .${PFX}panel-collapse{margin-left:auto;background:none;border:none;color:#9ca3af;cursor:pointer;font-size:16px;padding:0 4px;line-height:1;}
      .${PFX}panel-collapse:hover{color:#fff;}
      .${PFX}panel-body{padding:8px 10px;max-height:400px;overflow-y:auto;}
      .${PFX}row{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px;}
      .${PFX}btn{padding:5px 8px;border:1px solid #d1d5db;border-radius:6px;background:#f9fafb;cursor:pointer;font-size:11px;font-family:inherit;color:#374151;display:inline-flex;align-items:center;gap:3px;}
      .${PFX}btn:hover{background:#e5e7eb;border-color:#9ca3af;}
      .${PFX}btn-active,.${PFX}btn.${PFX}btn-active{background:#1C64F2;color:#fff;border-color:#1C64F2;}
      .${PFX}btn-primary{background:#1C64F2;color:#fff;border-color:#1C64F2;}
      .${PFX}btn-primary:hover{background:#1a56db;}
      .${PFX}btn-danger{color:#E02424;border-color:#fca5a5;}
      .${PFX}btn-danger:hover{background:#fef2f2;}
      .${PFX}hint{font-size:9px;opacity:.7;}
      .${PFX}select{padding:4px 6px;border:1px solid #d1d5db;border-radius:6px;font-size:11px;font-family:inherit;background:#f9fafb;color:#374151;cursor:pointer;}
      .${PFX}list{margin-top:6px;display:flex;flex-direction:column;gap:4px;}
      .${PFX}list-item{background:#f3f4f6;border-radius:6px;padding:6px 8px;font-size:11px;}
      .${PFX}list-header{font-weight:600;color:#111827;}
      .${PFX}list-sel{color:#6b7280;font-family:monospace;font-size:10px;word-break:break-all;}
      .${PFX}list-text{color:#374151;margin-top:2px;}
      .${PFX}empty{color:#9ca3af;text-align:center;padding:12px 0;font-size:11px;}
      .${PFX}popup{z-index:99998;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;}
      .${PFX}popup-inner{background:#fff;border-radius:12px;padding:16px;width:340px;max-width:90vw;box-shadow:0 12px 40px rgba(0,0,0,.2);}
      .${PFX}popup-header{display:flex;align-items:center;justify-content:space-between;font-weight:600;margin-bottom:8px;padding:4px 0;user-select:none;}
      .${PFX}popup-selector{font-family:monospace;font-size:11px;color:#6b7280;margin-bottom:8px;word-break:break-all;}
      .${PFX}popup-tabs{display:flex;gap:4px;margin-bottom:8px;}
      .${PFX}popup-tab{padding:4px 8px;border:1px solid #d1d5db;border-radius:6px;background:#f9fafb;cursor:pointer;font-size:11px;font-family:inherit;color:#374151;}
      .${PFX}popup-tab:hover{background:#e5e7eb;}
      .${PFX}tab-active{background:#1C64F2;color:#fff;border-color:#1C64F2;}
      .${PFX}popup-input{width:100%;border:1px solid #d1d5db;border-radius:8px;padding:8px;font-size:13px;font-family:inherit;resize:vertical;min-height:50px;box-sizing:border-box;margin-bottom:8px;}
      .${PFX}popup-input:focus{outline:none;border-color:#1C64F2;box-shadow:0 0 0 3px rgba(28,100,242,.15);}
      .${PFX}popup-btns{display:flex;gap:6px;justify-content:flex-end;}
      .${PFX}export-modal{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.3);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
      .${PFX}export-inner{background:#fff;border-radius:12px;padding:16px;width:500px;max-width:90vw;max-height:80vh;display:flex;flex-direction:column;box-shadow:0 12px 40px rgba(0,0,0,.2);}
      .${PFX}export-pre{background:#f3f4f6;border-radius:8px;padding:12px;font-size:12px;font-family:monospace;overflow:auto;flex:1;white-space:pre-wrap;word-break:break-word;margin:8px 0;}
      .${PFX}toast{position:fixed;top:20px;right:20px;background:#065f46;color:#fff;padding:8px 16px;border-radius:8px;font-size:13px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;z-index:100001;opacity:0;transition:opacity .3s;box-shadow:0 4px 12px rgba(0,0,0,.15);}
      .${PFX}toast-show{opacity:1;}
      .${SPFX}overlay{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.3);z-index:100000;display:flex;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;}
      .${SPFX}popup{background:#fff;border-radius:12px;padding:20px;width:360px;max-width:90vw;box-shadow:0 12px 40px rgba(0,0,0,.2);}
      .${SPFX}popup h3{margin:0 0 16px;font-size:15px;color:#111827;}
      .${SPFX}row{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #f3f4f6;}
      .${SPFX}label{flex:1;font-size:12px;color:#374151;}
      .${SPFX}key{background:#f3f4f6;padding:3px 8px;border-radius:4px;font-family:monospace;font-size:12px;min-width:40px;text-align:center;}
      .${SPFX}change{padding:3px 8px;border:1px solid #d1d5db;border-radius:4px;background:#f9fafb;cursor:pointer;font-size:11px;font-family:inherit;}
      .${SPFX}change:hover{background:#e5e7eb;}
      .${SPFX}btns{display:flex;gap:8px;justify-content:flex-end;margin-top:16px;}
      .${SPFX}btn{padding:6px 12px;border:1px solid #d1d5db;border-radius:6px;background:#f9fafb;cursor:pointer;font-size:12px;font-family:inherit;color:#374151;}
      .${SPFX}btn:hover{background:#e5e7eb;}
      .${SPFX}btn-primary{background:#1C64F2;color:#fff;border-color:#1C64F2;}
      .${SPFX}btn-primary:hover{background:#1a56db;}
      @media(max-width:480px){.${PFX}panel{width:240px;}.${PFX}popup-inner{width:280px;}}
    `;
    document.head.appendChild(s);
  }

  // ── Init ──

  function init() {
    if ($(`.${PFX}panel-wrap`)) return;
    loadShortcuts();
    injectStyles();
    buildPanel();
    bindKeyboard();
    bindInspect();
    updateHints();
    restoreFeedbacks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
