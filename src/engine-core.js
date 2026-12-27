function installOrefarerZH(env) {
  'use strict';
  var pageWin = env.pageWin || env.win || window;
  var doc = env.doc || pageWin.document;
  var VERSION = env.version || '1.0.0';
  var LANG_KEY = 'orefarer-zh-lang';
  var DICT = env.dict || {};
  var RULES = env.rules || [];
  var BLOCK_RULES = env.blockRules || [];
  var HTML_BLOCKS = env.htmlBlocks || {};
  var WIKI_MAP = env.wikiMap || {};
  var exists = pageWin.__orefarerZH;
  if (exists && exists.version === VERSION) return exists;

  function norm(s) {
    return String(s)
      .replace(/\u00A0/g, ' ')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[’‘‚‛]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var NORM_DICT = Object.create(null);
  var LOWER_DICT = Object.create(null);
  var dictCount = 0, skippedEmpty = 0;
  Object.keys(DICT).forEach(function (src) {
    var val = DICT[src];
    if (typeof val !== 'string' || !val) { skippedEmpty++; return; }
    var k = norm(src);
    if (!k) return;
    if (!(k in NORM_DICT)) { NORM_DICT[k] = val; dictCount++; }
    var lk = k.toLowerCase();
    if (!(lk in LOWER_DICT)) LOWER_DICT[lk] = val;
  });

  var compiled = [];
  RULES.forEach(function (r, idx) {
    if (!r || typeof r.re !== 'string' || typeof r.to !== 'string') return;
    try {
      var src = r.re;
      if (src.charAt(0) !== '^') src = '^' + src;
      if (src.charAt(src.length - 1) !== '$') src = src + '$';
      compiled.push({ id: r.id || ('rule-' + idx), re: new RegExp(src, r.flags || ''), to: r.to, tr: r.tr, raw: r });
    } catch (e) {
      // A malformed optional rule must not stop the localisation layer.
      if (pageWin.console && console.warn) console.warn('[Orefarer ZH] bad rule', r.id, e.message);
    }
  });
  var compiledBlocks = [];
  BLOCK_RULES.forEach(function (r, idx) {
    if (!r || typeof r.re !== 'string' || typeof r.to !== 'string') return;
    try {
      var src = r.re;
      if (src.charAt(0) !== '^') src = '^' + src;
      if (src.charAt(src.length - 1) !== '$') src = src + '$';
      compiledBlocks.push({ id: r.id || ('block-' + idx), re: new RegExp(src, r.flags || ''), to: r.to });
    } catch (e) {}
  });

  function getStoredLang() {
    try {
      if (env.gm && typeof env.gm.getValue === 'function') {
        var gv = env.gm.getValue('lang', '');
        if (gv === 'zh' || gv === 'en') return gv;
      }
    } catch (e) {}
    try {
      var v = pageWin.localStorage.getItem(LANG_KEY);
      if (v === 'zh' || v === 'en') return v;
    } catch (e) {}
    return 'zh';
  }

  var state = {
    lang: getStoredLang(),
    started: false,
    textStats: { translated: 0, examined: 0 },
    attrStats: { translated: 0, examined: 0 },
    rulesHit: Object.create(null),
    menuIds: []
  };

  function hasLatinWord(s) { return /[A-Za-z]{2,}/.test(s); }
  // Compact game timers use single-letter units (19m 55s); they still need to enter capture/rule translation.
  function hasCompactDuration(s) { return /\d+\s*(?:h|m(?!³)|s)(?![A-Za-z])/i.test(String(s)); }
  function hasTranslatableSource(s) { return hasLatinWord(s) || hasCompactDuration(s); }

  function latinResidue(out) {
    // Used only to reject half-translated composed candidates.
    var cleaned = String(out)
      .replace(/\b(?:Orefarer|Pro|Discord|Stripe|Google Play|Pay2win|Pay2play|UTC|XP|TP|ID|HP|CP|VS|Esc|Enter|Shift|Ctrl|Alt|Meta|Tab|Backspace|Delete|Arrow|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|WebP|PNG|SVG|JSON|API|URL|MMO|CEO|UI)\b/g, '')
      .replace(/\bT\d+\b/g, '')
      .replace(/\bm³(?:\/s)?\b/g, '')
      .replace(/\b(?:h|m|s)\b/g, '');
    return /[A-Za-z]{3,}/.test(cleaned);
  }

  function translateExact(core) {
    var key = norm(core);
    if (!key) return null;
    if (Object.prototype.hasOwnProperty.call(NORM_DICT, key)) return NORM_DICT[key];
    var lk = key.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(LOWER_DICT, lk)) return LOWER_DICT[lk];
    return null;
  }

  function applyRules(rules, core, hitKind, depth) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      var m = r.re.exec(core);
      if (!m) continue;
      var out = null;
      if (r.tr && r.tr.length) {
        var groups = m.slice(0);
        for (var t = 0; t < r.tr.length; t++) {
          var gi = r.tr[t];
          var gv = groups[gi];
          if (gv != null && hasTranslatableSource(gv)) {
            var gt = translateCore(gv, (depth || 0) + 1);
            // Keep names/user data intact when a captured value has no translation.
            if (gt != null) groups[gi] = gt;
          }
        }
        out = r.to.replace(/\$(\d+)/g, function (_, n) { return groups[Number(n)] != null ? groups[Number(n)] : ''; });
      } else {
        out = core.replace(r.re, r.to);
      }
      if (hitKind === 'rule') state.rulesHit[r.id] = (state.rulesHit[r.id] || 0) + 1;
      return out;
    }
    return null;
  }

  function translateCore(core, depth) {
    depth = depth || 0;
    if (!core || !hasTranslatableSource(core)) return null;
    var direct = translateExact(core);
    if (direct != null) return direct;
    var ruled = applyRules(compiled, core, 'rule', depth);
    if (ruled != null) return ruled;
    if (depth >= 12) return null;

    // Generated headings often leave a trailing/leading middle-dot separator as its own text node.
    if (/ \u00b7$/.test(core)) {
      var left = translateCore(core.slice(0, -2), depth + 1);
      if (left != null) return left + ' ·';
    }
    if (/^\u00b7 /.test(core)) {
      var right = translateCore(core.slice(2), depth + 1);
      if (right != null) return '· ' + right;
    }

    // Safe composite: "Part · Part" where every English-bearing part can be localised.
    if (core.indexOf(' · ') !== -1) {
      var segs = core.split(' · ');
      var outs = [], ok = true;
      for (var i = 0; i < segs.length; i++) {
        var seg = segs[i];
        if (!hasLatinWord(seg)) { outs.push(seg); continue; }
        var t = translateCore(seg, depth + 1);
        if (t == null || latinResidue(t)) { ok = false; break; }
        outs.push(t);
      }
      if (ok) return outs.join(' · ');
    }
    // Safe composite: "Part, Part" for generated attribute descriptions.
    if (core.indexOf(', ') !== -1) {
      var csegs = [], cstart = 0, cdepth = 0;
      for (var cp = 0; cp < core.length; cp++) {
        var cc = core.charAt(cp);
        if (cc === '(') cdepth++;
        else if (cc === ')' && cdepth > 0) cdepth--;
        else if (cdepth === 0 && cc === ',' && core.charAt(cp + 1) === ' ') { csegs.push(core.slice(cstart, cp)); cstart = cp + 2; cp++; }
      }
      csegs.push(core.slice(cstart));
      var couts = [], cok = true;
      for (var ci = 0; ci < csegs.length; ci++) {
        var cseg = csegs[ci];
        if (!hasLatinWord(cseg)) { couts.push(cseg); continue; }
        var ct = translateCore(cseg, depth + 1);
        if (ct == null || latinResidue(ct)) { cok = false; break; }
        couts.push(ct);
      }
      if (cok) return couts.join('，');
    }
    // Safe composite: compound names whose words are all independently localised.
    var qm = /^([\d,.]+) (.+)$/.exec(core);
    if (qm) {
      var qrest = translateCore(qm[2], depth + 1);
      if (qrest != null && !latinResidue(qrest)) return qm[1] + ' ' + qrest;
    }
    if (core.indexOf(' ') !== -1) {
      var words = core.split(/\s+/);
      var wouts = [], wok = true;
      for (var wi = 0; wi < words.length; wi++) {
        var word = words[wi];
        if (!hasLatinWord(word)) { wouts.push(word); continue; }
        var wt = translateCore(word, depth + 1);
        if (wt == null || latinResidue(wt)) { wok = false; break; }
        wouts.push(wt);
      }
      if (wok) return wouts.join('');
    }
    // Safe composite: "Label (123)" keeping numeric parentheticals.
    var pm = /^([^()]+?)\s*\((\d[\d,]*)\)$/.exec(core);
    if (pm) {
      var pre = translateCore(pm[1], depth + 1);
      if (pre != null && !latinResidue(pre)) return pre + '（' + pm[2] + '）';
    }
    return null;
  }

  function translateRaw(raw) {
    if (typeof raw !== 'string' || !raw) return raw;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw);
    if (!m) return raw;
    var lead = m[1], core = m[2], tail = m[3];
    if (!core || !hasTranslatableSource(core)) return raw;
    var out = translateCore(core, 0);
    if (out == null) return raw;
    // Chinese typography polish: no spaces between Han characters / before Chinese punctuation.
    out = out.replace(/([\u3400-\u9fff])[ \t]+(?=[\u3400-\u9fff])/g, '$1').replace(/[ \t]+([，。；：！？、）])/g, '$1').replace(/(（)[ \t]+/g, '$1');
    return lead + out + tail;
  }

  var textCache = new WeakMap();
  var attrCache = new WeakMap();
  var buttonBlockCache = new WeakMap();
  var wikiCache = new WeakMap();
  var narrativeCache = new WeakMap();
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CANVAS: 1, IFRAME: 1 };
  var ATTRS = ['title', 'aria-label', 'placeholder', 'alt', 'data-tooltip'];
  var USER_SELECTOR = '[data-zh-ui],.chat-message,.news-comment,.player-name,.chat-message-body,.chat-message-content';

  function skipTextParent(el) {
    if (!el) return true;
    if (el.nodeType === 1) {
      if (SKIP_TAGS[String(el.tagName || '').toUpperCase()]) return true;
      if (el.isContentEditable) return true;
      if (el.closest) {
        var hit = el.closest(USER_SELECTOR);
        if (hit) return true;
      }
    }
    return false;
  }
  function skipAttrElement(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.closest && el.closest('[data-zh-ui]')) return true;
    if (el.closest && el.closest('.chat-message,.news-comment,.player-name')) return true;
    return false;
  }

  function processButtonBlock(block) {
    if (state.lang !== 'zh' || !block) return false;
    var cur = block.textContent || '';
    var prev = buttonBlockCache.get(block);
    if (prev && cur === prev.lastOut) return true;
    var btns = Array.prototype.slice.call(block.querySelectorAll('button[data-coordinate-x]'));
    if (!btns.length) return false;
    var translated = translateRaw(cur);
    if (translated === cur) { buttonBlockCache.set(block, { lastOut: cur }); return false; }
    function splitAround(str) {
      var parts = [], pos = 0;
      for (var j = 0; j < btns.length; j++) {
        var bt = (btns[j].textContent || '').trim();
        var idx = str.indexOf(bt, pos);
        if (idx < 0) return null;
        parts.push(str.slice(pos, idx)); pos = idx + bt.length;
      }
      parts.push(str.slice(pos));
      return parts;
    }
    var pieces = splitAround(translated), opieces = splitAround(cur);
    if (!pieces || !opieces) { buttonBlockCache.set(block, { lastOut: cur }); return false; }
    var groups = [[]];
    for (var k = 0; k < block.childNodes.length; k++) {
      var ch = block.childNodes[k];
      if (ch.nodeType === 3) groups[groups.length - 1].push(ch);
      else if (ch.nodeType === 1 && ch.matches && ch.matches('button[data-coordinate-x]')) groups.push([]);
    }
    if (groups.length !== pieces.length) { buttonBlockCache.set(block, { lastOut: cur }); return false; }
    for (var g = 0; g < groups.length; g++) {
      if (!groups[g].length && (pieces[g] || opieces[g])) { buttonBlockCache.set(block, { lastOut: cur }); return false; }
    }
    for (var m = 0; m < groups.length; m++) {
      var gNodes = groups[m];
      for (var ni = 0; ni < gNodes.length; ni++) {
        var val = ni === 0 ? pieces[m] : '';
        var oval = ni === 0 ? opieces[m] : '';
        gNodes[ni].nodeValue = val;
        textCache.set(gNodes[ni], { orig: oval, lastOut: val, lastLang: 'zh' });
      }
    }
    buttonBlockCache.set(block, { lastOut: block.textContent });
    return true;
  }

  function wikiIdFor(art) {
    try {
      var panel = art.closest('[role="tabpanel"]');
      var label = panel && panel.getAttribute('aria-labelledby');
      var m = /-([a-z0-9-]+)-tab$/.exec(label || '');
      if (m && WIKI_MAP[m[1]]) return m[1];
    } catch (e) {}
    return null;
  }

  function localizeWikiArticle(art) {
    if (!art || state.lang !== 'zh') return false;
    var id = wikiIdFor(art);
    if (!id) return false;
    var guide = WIKI_MAP[id];
    var cur = art.innerHTML;
    var rec = wikiCache.get(art);
    if (rec && rec.id === id && cur === rec.lastOut) return true;
    if (rec && rec.id === id && rec.orig === guide.html) return true;
    wikiCache.set(art, { id: id, orig: cur, lastOut: guide.html });
    art.innerHTML = guide.html;
    return true;
  }

  function processWikiArticles(root) {
    if (state.lang !== 'zh' || !root || !Object.keys(WIKI_MAP).length) return;
    if (root.nodeType === 1) {
      var self = root.matches && root.matches('article.lore-story.news-markdown') ? root : null;
      if (self) { localizeWikiArticle(self); return; }
      var nearest = root.closest && root.closest('article.lore-story.news-markdown');
      if (nearest) { localizeWikiArticle(nearest); return; }
    }
    if (root.querySelectorAll) {
      var arts = root.querySelectorAll('article.lore-story.news-markdown');
      for (var i = 0; i < arts.length; i++) localizeWikiArticle(arts[i]);
    }
  }

  function restoreWikiArticles() {
    if (!doc) return;
    var arts = doc.querySelectorAll('article.lore-story.news-markdown');
    for (var i = 0; i < arts.length; i++) {
      var rec = wikiCache.get(arts[i]);
      if (rec && arts[i].innerHTML === rec.lastOut) arts[i].innerHTML = rec.orig;
    }
  }

  function normHtml(s) { return String(s || '').replace(/\s+/g, ' ').trim().replace(/\s*\/>/g, '>'); }

  function localizeNarrativeBlock(el) {
    if (state.lang !== 'zh' || !el || el.nodeType !== 1) return false;
    var parentArt = el.closest && el.closest('article.lore-story.news-markdown');
    if (parentArt) { var pr = wikiCache.get(parentArt); if (pr && parentArt.innerHTML === pr.lastOut) return false; }
    var rec = narrativeCache.get(el);
    if (rec) {
      if (rec.lastOut != null && el.innerHTML === rec.lastOut) return true;
      if (rec.lastText != null && el.textContent === rec.lastText) return true;
    }
    var raw = el.innerHTML;
    var out = HTML_BLOCKS[normHtml(raw)];
    if (out != null) {
      narrativeCache.set(el, { origHtml: raw, lastOut: out, lastText: null });
      el.innerHTML = out;
      el.setAttribute('data-zh-rich', 'rich');
      return true;
    }
    if (compiledBlocks.length && !el.querySelector('button,a,input,select,textarea')) {
      var txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt && hasLatinWord(txt)) {
        for (var i = 0; i < compiledBlocks.length; i++) {
          var rule = compiledBlocks[i];
          if (!rule.re.test(txt)) continue;
          var tt = txt.replace(rule.re, rule.to).replace(/([\u3400-\u9fff])[ \t]+(?=[\u3400-\u9fff])/g, '$1');
          narrativeCache.set(el, { origHtml: raw, lastOut: null, lastText: tt });
          el.textContent = tt;
          el.setAttribute('data-zh-rich', 'plain');
          return true;
        }
      }
    }
    return false;
  }

  function processNarrativeBlocks(root) {
    if (state.lang !== 'zh' || !compiledBlocks.length || !root) return;
    var sel = 'h1,h2,h3,h4,p,li,strong';
    if (root.nodeType === 1) {
      if (root.matches && root.matches(sel)) localizeNarrativeBlock(root);
      if (root.querySelectorAll) {
        var list = root.querySelectorAll(sel);
        for (var i = 0; i < list.length; i++) localizeNarrativeBlock(list[i]);
      }
    }
  }

  function restoreNarrativeBlocks() {
    if (!doc) return;
    var rich = doc.querySelectorAll('[data-zh-rich]');
    for (var i = 0; i < rich.length; i++) {
      var el = rich[i], rec = narrativeCache.get(el);
      if (!rec) { el.removeAttribute('data-zh-rich'); continue; }
      var ours = (rec.lastOut != null && el.innerHTML === rec.lastOut) || (rec.lastText != null && el.textContent === rec.lastText);
      if (ours) { el.innerHTML = rec.origHtml; el.removeAttribute('data-zh-rich'); }
    }
  }

  function processText(node) {
    if (!node || node.nodeType !== 3) return;
    var parent = node.parentNode;
    if (state.lang === 'zh' && parent && parent.closest) {
      if (parent.closest('[data-zh-rich]')) return;
      var inside = parent.closest('article.lore-story.news-markdown');
      if (inside) { var insideRec = wikiCache.get(inside); if (insideRec && inside.innerHTML === insideRec.lastOut) return; }
    }
    if (state.lang === 'zh' && parent && parent.closest) {
      var rich = parent.closest('.level-notice-copy strong');
      // Notification history renders the same rich message as <p> text nodes around coordinate buttons.
      if (!rich) rich = parent.closest('.notification-log p');
      if (rich && rich.querySelector('button[data-coordinate-x]')) { processButtonBlock(rich); return; }
    }
    if (skipTextParent(parent)) return;
    var cur = node.nodeValue;
    if (cur == null) return;
    var rec = textCache.get(node);
    if (!rec) {
      rec = { orig: cur, lastOut: cur, lastLang: null };
      textCache.set(node, rec);
    } else if (cur !== rec.lastOut) {
      // The framework rewrote the node; trust the new English source.
      rec.orig = cur;
    }
    // Some selects (station job categories, fleet filters, inventory filters) render
    // <option>{label}</option> without an explicit value, so the browser derives the
    // value from the visible text. Translating that text alone would send a Chinese
    // value to handlers that compare against the original English name and silently
    // break the dropdown. Pin the original label as an explicit value first.
    if (state.lang === 'zh' && parent && parent.nodeName === 'OPTION' &&
        !parent.hasAttribute('value') && rec.orig) {
      parent.setAttribute('value', rec.orig);
    }
    state.textStats.examined++;
    var desired;
    if (state.lang === 'en') desired = rec.orig;
    else {
      var trimmedOrig = rec.orig.trim();
      var inMapHoverList = parent && parent.closest && parent.closest('.map-hover-dialog li');
      if (trimmedOrig === 's' && parent && parent.closest && parent.closest('.travel-arrival-time')) {
        // Travel ETA renders [number, p.units.s] as two text nodes: the lone s is the seconds unit.
        desired = '秒';
      } else if (inMapHoverList && (trimmedOrig === 's' || trimmedOrig === '')) {
        // Map tooltip composes [count, p.mapHover.otherPlayer, plural-suffix, space, here] as sibling nodes.
        // Chinese has no plural suffix, and the separator space before 在此处 is dropped too.
        desired = '';
      } else if ((trimmedOrig === 'Printer' || trimmedOrig === 'Fabricator') && parent && parent.closest && parent.closest('p.status')) {
        // Manual XP lines render [sentence, amount, role, suffix] as separate text nodes; use profession titles here, not machine names.
        var manualLine = parent.closest('p.status');
        if (manualLine && /(?:Legacy manuals are used first|将优先使用旧版手册|Collect to consume the manual|收取后将消耗手册)/.test(manualLine.textContent || '')) desired = trimmedOrig === 'Printer' ? '打印师' : '制造师';
        else desired = translateRaw(rec.orig);
      } else if (parent && parent.closest && parent.closest('.shipyard-upgrade')) {
        // v0.10.1 upgrade checkbox renders ["Upgrade existing ", "ship"|"container"] as sibling text nodes.
        if (trimmedOrig === 'Upgrade existing') desired = '升级现有';
        else if (trimmedOrig === 'ship') desired = '飞船';
        else if (trimmedOrig === 'container') desired = '容器';
        else desired = translateRaw(rec.orig);
      } else if ((trimmedOrig === 'Existing' || trimmedOrig === 'ship' || trimmedOrig === 'container') &&
                 parent && parent.nodeName === 'LABEL' && parent.querySelector('select')) {
        // Source picker label: ["Existing ", "ship"|"container", <select>].
        if (trimmedOrig === 'Existing') desired = '现有';
        else desired = trimmedOrig === 'ship' ? '飞船' : '容器';
      } else if ((trimmedOrig === 'Upgrade an existing' || trimmedOrig === 'ship' || trimmedOrig === 'container') &&
                 parent && parent.nodeName === 'P' && /Upgrade an existing|升级现有/.test(parent.textContent || '')) {
        // Upgrade hint paragraph: ["Upgrade an existing ", "ship"|"container", " to reuse materials ..."].
        if (trimmedOrig === 'Upgrade an existing') desired = '升级现有';
        else desired = trimmedOrig === 'ship' ? '飞船' : '容器';
      } else if (trimmedOrig === ' ' && parent && parent.nodeName === 'P' && /% chance to recover|% 概率回收/.test(parent.textContent || '')) {
        // Blueprint recovery hint inserts a standalone space between percent and blueprint name.
        desired = '';
      } else {
        desired = translateRaw(rec.orig);
      }
    }
    rec.lastOut = desired;
    rec.lastLang = state.lang;
    if (cur !== desired) node.nodeValue = desired;
    if (desired !== rec.orig && state.lang === 'zh') state.textStats.translated++;
  }

  function processAttr(el, name) {
    if (!el || el.nodeType !== 1 || !el.hasAttribute || !el.hasAttribute(name)) return;
    if (skipAttrElement(el)) return;
    var cur = el.getAttribute(name);
    if (cur == null) return;
    var m = attrCache.get(el);
    if (!m) { m = Object.create(null); attrCache.set(el, m); }
    var rec = m[name];
    if (!rec) { rec = { orig: cur, lastOut: cur, lastLang: null }; m[name] = rec; }
    else if (cur !== rec.lastOut) rec.orig = cur;
    state.attrStats.examined++;
    var desired = state.lang === 'en' ? rec.orig : translateRaw(rec.orig);
    rec.lastOut = desired;
    rec.lastLang = state.lang;
    if (cur !== desired) el.setAttribute(name, desired);
    if (desired !== rec.orig && state.lang === 'zh') state.attrStats.translated++;
  }

  function processElementAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    for (var i = 0; i < ATTRS.length; i++) processAttr(el, ATTRS[i]);
  }

  function processRoot(root) {
    if (!root) return;
    if (root.nodeType === 3) { processText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (state.lang === 'zh' && root.nodeType === 1 && root.closest) {
      var nearArt = root.closest('article.lore-story.news-markdown');
      if (nearArt && localizeWikiArticle(nearArt)) return;
    }
    processWikiArticles(root);
    processNarrativeBlocks(root);
    if (state.lang === 'zh' && root.nodeType === 1 && root.closest && root.closest('[data-zh-rich]')) return;
    if (root.nodeType === 1) {
      processElementAttrs(root);
      var els = root.querySelectorAll('*');
      for (var j = 0; j < els.length; j++) {
        if (els[j].closest && els[j].closest('article.lore-story.news-markdown')) {
          var ea = els[j].closest('article.lore-story.news-markdown'); var er = wikiCache.get(ea);
          if (er && ea.innerHTML === er.lastOut) continue;
        }
        processElementAttrs(els[j]);
      }
    }
    var walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) processText(n);
  }

  function scanAll() {
    processRoot(doc.body || doc.documentElement);
    applyTitle();
    if (env.mirrored) ensureSettingsRow();
  }

  var originalTitle = null, translatedTitle = null;
  function applyTitle() {
    try {
      if (originalTitle === null || (state.lang === 'zh' && translatedTitle !== null && doc.title !== translatedTitle && doc.title !== originalTitle)) originalTitle = doc.title;
      if (state.lang === 'zh') {
        translatedTitle = translateExact(originalTitle);
        if (translatedTitle === null) translatedTitle = originalTitle === 'Orefarer' ? '星矿远航' : originalTitle;
        if (doc.title !== translatedTitle) doc.title = translatedTitle;
      } else if (originalTitle !== null) {
        doc.title = originalTitle;
      }
    } catch (e) {}
  }

  // Optional whole-block translation for rich narrative HTML (server-rendered lore/news/events).
  function processHtmlBlocks(root) {
    if (state.lang !== 'zh' || !HTML_BLOCKS || !Object.keys(HTML_BLOCKS).length) return;
    if (!root || root.nodeType !== 1 && root.nodeType !== 9) return;
    var scope = root.nodeType === 9 ? root.body : root;
    if (!scope) return;
    var candidates = scope.querySelectorAll('p,li,h1,h2,h3,h4,strong');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.closest('[data-zh-ui]')) continue;
      if (el.dataset && el.dataset.zhBlockDone === '1') continue;
      var raw = el.innerHTML;
      var key = raw.replace(/\s+/g, ' ').trim();
      var translated = HTML_BLOCKS[key];
      if (translated != null) {
        el.innerHTML = translated;
        if (el.dataset) el.dataset.zhBlockDone = '1';
      }
    }
  }

  var mo = null;
  var sweepTimer = null;
  function queueSweep() {
    if (sweepTimer) return;
    sweepTimer = pageWin.setTimeout(function () {
      sweepTimer = null;
      if (state.lang === 'zh') scanAll();
    }, 80);
  }

  function onMutations(muts) {
    if (state.lang === 'zh') {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'childList') {
          if (m.target && m.target.nodeType === 1) processElementAttrs(m.target);
          for (var j = 0; j < m.addedNodes.length; j++) processRoot(m.addedNodes[j]);
        } else if (m.type === 'characterData') {
          processText(m.target);
        } else if (m.type === 'attributes') {
          processAttr(m.target, m.attributeName);
        }
      }
    }
    if (env.mirrored) ensureSettingsRow();
    queueSweep();
  }

  function ensureSettingsRow() {
    if (!env.mirrored || !doc.body) return;
    var host = doc.querySelector('.settings-dialog .general-settings');
    if (!host) return;
    var existing = host.querySelector('[data-zh-ui="language-row"]');
    if (existing) {
      var sel0 = existing.querySelector('select');
      if (sel0 && sel0.value !== state.lang) sel0.value = state.lang;
      return;
    }
    var wrap = doc.createElement('div');
    wrap.setAttribute('data-zh-ui', 'language-row');
    wrap.className = 'station-form ore-farer-language-row';
    wrap.style.marginTop = '12px';
    wrap.style.paddingTop = '12px';
    wrap.style.borderTop = '1px solid rgba(255,255,255,.12)';
    var label = doc.createElement('label');
    label.textContent = '语言 / Language';
    var select = doc.createElement('select');
    select.setAttribute('data-zh-ui', 'language-select');
    select.setAttribute('aria-label', 'Language / 语言');
    var o1 = doc.createElement('option'); o1.value = 'zh'; o1.textContent = '简体中文';
    var o2 = doc.createElement('option'); o2.value = 'en'; o2.textContent = 'English (original)';
    select.appendChild(o1); select.appendChild(o2);
    select.value = state.lang;
    select.addEventListener('change', function () { setLanguage(select.value, true); });
    label.appendChild(select);
    wrap.appendChild(label);
    host.appendChild(wrap);
  }

  function persistLanguage(lang) {
    try {
      if (env.gm && typeof env.gm.setValue === 'function') env.gm.setValue('lang', lang);
    } catch (e) {}
    try { pageWin.localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    try { doc.cookie = 'orefarer_zh_lang=' + lang + '; Path=/; SameSite=Lax'; } catch (e) {}
  }

  var UPDATE_SCRIPT_ID = '9643';
  var UPDATE_API_URL = 'https://scriptcat.org/api/v2/scripts/' + UPDATE_SCRIPT_ID;
  var UPDATE_PAGE_URL = 'https://scriptcat.org/zh-CN/script-show-page/' + UPDATE_SCRIPT_ID;
  var UPDATE_ENABLED_KEY = 'updateNoticesEnabled';
  var UPDATE_DISMISSED_KEY = 'updateDismissedVersion';

  function updateChannelAvailable() {
    return !env.mirrored && !!(env.gm && typeof env.gm.xmlhttpRequest === 'function');
  }

  function readUpdatePref(key, fallback) {
    try {
      if (!env.gm || typeof env.gm.getValue !== 'function') return fallback;
      var raw = env.gm.getValue(key, fallback);
      if (typeof raw === 'boolean') return raw;
      if (typeof raw === 'string') {
        var v = raw.trim().toLowerCase();
        if (v === '0' || v === 'false') return false;
        if (v === '1' || v === 'true') return true;
        return raw;
      }
      return raw == null ? fallback : raw;
    } catch (e) { return fallback; }
  }

  function saveUpdatePref(key, value) {
    try { if (env.gm && typeof env.gm.setValue === 'function') env.gm.setValue(key, value); } catch (e) {}
  }

  function parseVersion(raw) {
    var m = /^[vV]?\s*(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(raw || '').trim());
    if (!m) return null;
    return { parts: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] || '' };
  }

  function isNewerVersion(remote, current) {
    var a = parseVersion(remote), b = parseVersion(current);
    if (!a || !b) return false;
    for (var i = 0; i < 3; i++) {
      if (a.parts[i] !== b.parts[i]) return a.parts[i] > b.parts[i];
    }
    if (a.pre === b.pre) return false;
    if (!a.pre) return true;
    if (!b.pre) return false;
    return a.pre > b.pre;
  }

  function versionFromScriptCatResponse(text) {
    try {
      var j = JSON.parse(text);
      var raw = j && j.data && ((j.data.script && j.data.script.version) || j.data.version);
      var p = parseVersion(raw);
      if (!p) return null;
      return p.parts.join('.') + (p.pre ? '-' + p.pre : '');
    } catch (e) { return null; }
  }

  var updateState = {
    enabled: readUpdatePref(UPDATE_ENABLED_KEY, true) !== false,
    dismissedVersion: String(readUpdatePref(UPDATE_DISMISSED_KEY, '') || '').trim(),
    latestVersion: null,
    status: 'idle',
    manualVisible: false,
    requestId: 0
  };
  var updateHost = null, updateTitleEl = null, updateMessageEl = null, updateLinkEl = null, updateCloseEl = null;

  function isUpdateNoticeClosed() { return !updateState.enabled || !!updateState.dismissedVersion; }

  function requestLatestVersion(callback) {
    var finished = false;
    function done(err, version) { if (finished) return; finished = true; callback(err, version); }
    var opts = {
      method: 'GET',
      url: UPDATE_API_URL + '?t=' + Date.now(),
      timeout: 12000,
      headers: { 'Accept': 'application/json', 'Cache-Control': 'no-cache' },
      onload: function (res) {
        if (!res || res.status < 200 || res.status >= 300) { done('http'); return; }
        var version = versionFromScriptCatResponse(res.responseText || '');
        if (!version) { done('invalid'); return; }
        done(null, version);
      },
      onerror: function () { done('network'); },
      ontimeout: function () { done('timeout'); },
      onabort: function () { done('abort'); }
    };
    try {
      var handle = env.gm.xmlhttpRequest(opts);
      if (handle === null) done('unavailable');
    } catch (e) { done('unavailable'); }
  }

  function ensureUpdateHost() {
    if (updateHost && updateHost.parentNode) return;
    var host = doc.createElement('div');
    host.setAttribute('data-zh-ui', 'update-notice');
    host.setAttribute('role', 'status');
    host.setAttribute('aria-live', 'polite');
    host.style.cssText = 'position:fixed;right:18px;top:72px;z-index:2147483000;box-sizing:border-box;width:min(360px,calc(100vw - 24px));padding:14px 42px 14px 16px;background:#1b1c1f;color:#efe9dc;border:1px solid #c79856;border-radius:10px;box-shadow:0 10px 32px rgba(0,0,0,.45);font:14px/1.55 system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif;text-align:left;';
    var stop = function (ev) { ev.stopPropagation(); };
    ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu'].forEach(function (name) { host.addEventListener(name, stop); });
    updateTitleEl = doc.createElement('div');
    updateTitleEl.style.cssText = 'font-weight:700;color:#f2c47f;font-size:15px;line-height:1.35;margin-bottom:4px;';
    updateMessageEl = doc.createElement('div');
    updateMessageEl.style.cssText = 'color:#ece7dc;overflow-wrap:anywhere;';
    updateLinkEl = doc.createElement('a');
    updateLinkEl.href = UPDATE_PAGE_URL;
    updateLinkEl.target = '_blank';
    updateLinkEl.rel = 'noopener noreferrer';
    updateLinkEl.style.cssText = 'display:inline-block;margin-top:9px;color:#f2c47f;font-weight:600;text-decoration:underline;text-underline-offset:2px;';
    updateCloseEl = doc.createElement('button');
    updateCloseEl.type = 'button';
    updateCloseEl.textContent = '×';
    updateCloseEl.style.cssText = 'position:absolute;top:6px;right:7px;width:30px;height:30px;padding:0;border:0;background:transparent;color:#d8d1c3;font:22px/1.1 sans-serif;cursor:pointer;border-radius:6px;';
    updateCloseEl.addEventListener('click', function (ev) { ev.preventDefault(); dismissUpdateNotice(); });
    host.appendChild(updateTitleEl);
    host.appendChild(updateMessageEl);
    host.appendChild(updateLinkEl);
    host.appendChild(updateCloseEl);
    updateHost = host;
    (doc.body || doc.documentElement).appendChild(host);
  }

  function shouldShowUpdateNotice() {
    if (!updateChannelAvailable()) return false;
    if (updateState.status === 'update') {
      if (updateState.manualVisible) return true;
      return updateState.enabled && updateState.dismissedVersion !== updateState.latestVersion;
    }
    if (updateState.status === 'checking' || updateState.status === 'latest' || updateState.status === 'error') return updateState.manualVisible;
    return false;
  }

  function renderUpdateNotice() {
    if (!shouldShowUpdateNotice()) { if (updateHost) updateHost.style.display = 'none'; return; }
    ensureUpdateHost();
    var zh = state.lang === 'zh', kind = updateState.status, remote = updateState.latestVersion || '';
    var title = '', message = '', link = '';
    if (kind === 'update') {
      title = zh ? '发现新版本 v' + remote : 'Update available: v' + remote;
      message = zh ? '当前版本 v' + VERSION + '，ScriptCat 已发布 v' + remote + '。' : 'You have v' + VERSION + '. ScriptCat has released v' + remote + '.';
      link = zh ? '前往 ScriptCat 更新' : 'Update on ScriptCat';
    } else if (kind === 'latest') {
      title = zh ? '已是最新版本' : 'You are up to date';
      message = zh ? '当前脚本 v' + VERSION + ' 已是 ScriptCat 上的最新版本。' : 'v' + VERSION + ' is the latest version on ScriptCat.';
    } else if (kind === 'error') {
      title = zh ? '检查更新失败' : 'Update check failed';
      message = zh ? '无法连接 ScriptCat，请稍后重试。' : 'Could not reach ScriptCat. Please try again later.';
    } else {
      title = zh ? '正在检查更新' : 'Checking for updates';
      message = zh ? '正在连接 ScriptCat…' : 'Connecting to ScriptCat…';
    }
    updateHost.setAttribute('data-update-kind', kind);
    updateTitleEl.textContent = title;
    updateMessageEl.textContent = message;
    updateLinkEl.textContent = link;
    updateLinkEl.style.display = kind === 'update' ? 'inline-block' : 'none';
    var closeLabel = zh ? '关闭更新提示' : 'Dismiss update notice';
    updateCloseEl.setAttribute('aria-label', closeLabel);
    updateCloseEl.title = closeLabel;
    updateHost.style.display = 'block';
  }

  function dismissUpdateNotice() {
    if (updateState.status === 'update' && updateState.latestVersion) {
      updateState.dismissedVersion = updateState.latestVersion;
      saveUpdatePref(UPDATE_DISMISSED_KEY, updateState.dismissedVersion);
    }
    updateState.manualVisible = false;
    renderUpdateNotice();
    refreshMenu();
  }

  function checkForUpdates(manual) {
    if (!updateChannelAvailable()) {
      if (manual) { updateState.status = 'error'; updateState.manualVisible = true; renderUpdateNotice(); }
      return false;
    }
    var reqId = ++updateState.requestId;
    if (manual) {
      updateState.status = 'checking';
      updateState.manualVisible = true;
      renderUpdateNotice();
    }
    requestLatestVersion(function (err, remote) {
      if (reqId !== updateState.requestId) return;
      if (err || !remote) {
        if (manual) { updateState.status = 'error'; updateState.manualVisible = true; renderUpdateNotice(); }
        return;
      }
      var prefChanged = false;
      updateState.latestVersion = remote;
      if (isNewerVersion(remote, VERSION)) {
        updateState.status = 'update';
        if (manual) {
          updateState.manualVisible = true;
          if (updateState.dismissedVersion) { updateState.dismissedVersion = ''; saveUpdatePref(UPDATE_DISMISSED_KEY, ''); prefChanged = true; }
        } else {
          updateState.manualVisible = false;
          if (updateState.dismissedVersion && updateState.dismissedVersion !== remote) { updateState.dismissedVersion = ''; saveUpdatePref(UPDATE_DISMISSED_KEY, ''); prefChanged = true; }
        }
      } else {
        updateState.status = 'latest';
        if (!manual) updateState.manualVisible = false;
      }
      renderUpdateNotice();
      if (prefChanged) refreshMenu();
    });
    return true;
  }

  function toggleUpdateNotices() {
    var closed = isUpdateNoticeClosed();
    if (closed) {
      updateState.enabled = true;
      updateState.dismissedVersion = '';
      saveUpdatePref(UPDATE_ENABLED_KEY, true);
      saveUpdatePref(UPDATE_DISMISSED_KEY, '');
      updateState.manualVisible = false;
      refreshMenu();
      if (updateState.latestVersion && isNewerVersion(updateState.latestVersion, VERSION)) {
        updateState.status = 'update';
        renderUpdateNotice();
      } else {
        updateState.status = 'idle';
        renderUpdateNotice();
        checkForUpdates(false);
      }
    } else {
      updateState.enabled = false;
      saveUpdatePref(UPDATE_ENABLED_KEY, false);
      updateState.manualVisible = false;
      renderUpdateNotice();
      refreshMenu();
    }
  }

  function refreshMenu() {
    if (!env.gm || typeof env.gm.registerMenuCommand !== 'function') return;
    var zh = state.lang === 'zh';
    var label = zh ? '当前语言：简体中文 → 切换 English (Alt+L)' : 'Current language: English → 切换简体中文 (Alt+L)';
    try {
      if (typeof env.gm.unregisterMenuCommand === 'function') {
        for (var i = 0; i < state.menuIds.length; i++) env.gm.unregisterMenuCommand(state.menuIds[i]);
      }
    } catch (e) {}
    state.menuIds = [];
    function add(labelText, handler) {
      try {
        var id = env.gm.registerMenuCommand(labelText, handler);
        if (id != null) state.menuIds.push(id);
      } catch (e) {}
    }
    add(label, function () { setLanguage(state.lang === 'zh' ? 'en' : 'zh', true); });
    if (!env.mirrored) {
      var closed = isUpdateNoticeClosed();
      add(zh ? '检查更新' : 'Check for updates', function () { checkForUpdates(true); });
      add(zh ? (closed ? '恢复更新提示（当前已关闭）' : '更新提示：已开启（点此关闭）') : (closed ? 'Restore update notices (currently off)' : 'Update notices: on (click to turn off)'), toggleUpdateNotices);
    }
  }

  function setLanguage(lang, persist) {
    lang = lang === 'en' ? 'en' : 'zh';
    if (persist !== false) persistLanguage(lang);
    // The local mirror rewrites API/WS narrative payloads server-side; a reload guarantees
    // that mixed rich-text blocks switch cleanly between original English and Chinese.
    if (env.mirrored && state.started && lang !== state.lang) {
      try { pageWin.location.reload(); } catch (e) {}
      return;
    }
    state.lang = lang;
    try { doc.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'; } catch (e) {}
    state.textStats.translated = 0; state.attrStats.translated = 0;
    if (lang === 'en') { restoreWikiArticles(); restoreNarrativeBlocks(); }
    if (state.started) {
      scanAll();
      processHtmlBlocks(doc);
      if (lang === 'zh') {
        HTML_BLOCKS_APPLIED();
      }
    }
    refreshMenu();
    renderUpdateNotice();
    try {
      pageWin.dispatchEvent(new CustomEvent('orefarer-zh-change', { detail: { lang: lang, version: VERSION } }));
    } catch (e) {}
  }

  // Kept separate so the hot path stays allocation-free when there are no extra blocks.
  function HTML_BLOCKS_APPLIED() {
    if (htmlBlockElements.length) {
      for (var i = 0; i < htmlBlockElements.length; i++) {
        var el = htmlBlockElements[i];
        if (!el.isConnected) continue;
        var rule = el.__zhHtmlRule;
        if (rule && el.innerHTML !== rule.out) el.innerHTML = rule.out;
      }
    }
  }

  var htmlBlockElements = [];
  function applyBlockRules(root) {
    if (state.lang !== 'zh' || !compiledBlocks.length) return;
    var scope = root && root.nodeType === 9 ? root.body : root;
    if (!scope) return;
    var nodes = scope.querySelectorAll ? scope.querySelectorAll('p,li,h1,h2,h3,h4,strong') : [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest('[data-zh-ui]')) continue;
      if (el.hasAttribute('data-zh-block-out')) continue;
      var text = el.textContent;
      if (!text || !hasLatinWord(text)) continue;
      var tx = text.replace(/\s+/g, ' ').trim();
      for (var r = 0; r < compiledBlocks.length; r++) {
        var rule = compiledBlocks[r];
        if (!rule.re.test(tx)) continue;
        var out = tx.replace(rule.re, rule.to);
        el.setAttribute('data-zh-block-out', '1');
        el.textContent = out;
        break;
      }
    }
  }

  function start() {
    if (state.started) return;
    state.started = true;
    try { doc.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en'; } catch (e) {}
    persistLanguage(state.lang);
    refreshMenu();
    scanAll();
    if (HTML_BLOCKS && Object.keys(HTML_BLOCKS).length) processHtmlBlocks(doc);
    applyBlockRules(doc);
    mo = new MutationObserver(onMutations);
    mo.observe(doc.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    doc.addEventListener('keydown', function (ev) {
      if (ev.altKey && !ev.ctrlKey && !ev.metaKey && (ev.key === 'l' || ev.key === 'L')) {
        ev.preventDefault(); ev.stopPropagation();
        setLanguage(state.lang === 'zh' ? 'en' : 'zh', true);
      }
    }, true);
    doc.addEventListener('animationend', queueSweep, true);
    doc.addEventListener('transitionend', queueSweep, true);
    if (env.mirrored) {
      var tries = 0;
      var timer = pageWin.setInterval(function () {
        tries++; ensureSettingsRow();
        if (tries > 100) pageWin.clearInterval(timer);
      }, 200);
    } else {
      // Compare with the published ScriptCat version after the game has started rendering.
      pageWin.setTimeout(function () { checkForUpdates(false); }, 900);
    }
  }

  var api = {
    version: VERSION,
    get language() { return state.lang; },
    get dictSize() { return dictCount; },
    get ruleCount() { return compiled.length; },
    translate: function (s) { return translateRaw(String(s)); },
    translateCore: function (s) { return translateCore(String(s), 0); },
    scan: function () { scanAll(); if (state.lang === 'zh') { processHtmlBlocks(doc); applyBlockRules(doc); } },
    setLanguage: setLanguage,
    toggleLanguage: function () { setLanguage(state.lang === 'zh' ? 'en' : 'zh', true); },
    checkForUpdates: function (manual) { if (env.mirrored) return false; return checkForUpdates(manual !== false); },
    toggleUpdateNotices: function () { if (!env.mirrored) toggleUpdateNotices(); },
    getUpdateState: function () {
      return {
        enabled: updateState.enabled, dismissedVersion: updateState.dismissedVersion, latestVersion: updateState.latestVersion,
        status: updateState.status, manualVisible: updateState.manualVisible, noticeVisible: !!(updateHost && updateHost.style.display !== 'none')
      };
    },
    getStats: function () {
      return {
        version: VERSION, language: state.lang, dictSize: dictCount, ruleCount: compiled.length,
        blockRuleCount: compiledBlocks.length, text: state.textStats, attrs: state.attrStats,
        rulesHit: state.rulesHit, skippedEmpty: skippedEmpty
      };
    },
    _cache: { text: textCache, attr: attrCache }
  };
  pageWin.__orefarerZH = api;
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  return api;
}
