/* ============================================================
 *  墨韵 · AI 诗社  ——  交互 / 诗人小传 / 诗囊 / 开发日志
 * ============================================================ */

(function () {
  'use strict';

  const D = window.PoemData;
  const $  = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const get = id => document.getElementById(id);

  const LOG_KEY     = 'moyun_devlog_v2';
  const LOG_KEY_OLD = 'moyun_devlog_v1';
  const FAV_KEY     = 'moyun_favs_v1';
  const MODAL_IDS   = ['helpModal', 'poetModal', 'favModal'];

  const state = {
    mode: 'imitate',
    poetId: 'libai',
    poetDetailId: 'libai',
    moodId: 'qingkuang',
    formImitate: 'qijue',
    formFree: 'qijue',
    lastOpts: null,
    lastPoem: null,
    logs: [],
    favs: []
  };

  /* ---------------- 初始化渲染 ---------------- */
  function renderPoets() {
    const box = get('poetGrid');
    box.innerHTML = '';
    D.POETS.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'poet-card' + (p.id === state.poetId ? ' active' : '');
      b.dataset.id = p.id;
      b.title = p.desc;

      const n = document.createElement('span');
      n.className = 'poet-name'; n.textContent = p.name;
      const z = document.createElement('span');
      z.className = 'poet-zi'; z.textContent = p.zi;

      const foot = document.createElement('span');
      foot.className = 'poet-foot';
      const t = document.createElement('span');
      t.className = 'poet-tag'; t.textContent = p.tag;
      const d = document.createElement('span');
      d.className = 'poet-detail';
      d.dataset.id = p.id;
      d.setAttribute('role', 'button');
      d.setAttribute('tabindex', '0');
      d.setAttribute('aria-label', '查看' + p.name + '小传');
      d.title = '查看' + p.name + '生平与诗风';
      d.textContent = '详情 ›';
      foot.append(t, d);

      const pic = document.createElement('span');
      pic.className = 'poet-portrait';
      pic.setAttribute('aria-hidden', 'true');
      pic.innerHTML = window.PoetPortraits.render(p.id);

      b.append(pic, n, z, foot);
      box.appendChild(b);
    });
  }

  function renderChips(containerId, activeId) {
    const box = get(containerId);
    box.innerHTML = '';
    D.FORMS.forEach(f => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (f.id === activeId ? ' active' : '');
      b.dataset.id = f.id;
      b.textContent = f.label;
      b.title = f.lines + '句 · 每句' + f.chars + '字 · 偶句押韵';
      box.appendChild(b);
    });
  }

  function renderMoods() {
    const box = get('moodGroup');
    box.innerHTML = '';
    D.MOODS.forEach(m => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (m.id === state.moodId ? ' active' : '');
      b.dataset.id = m.id;
      b.textContent = m.name;
      b.title = m.desc;
      box.appendChild(b);
    });
  }

  function poetName() {
    const p = D.POETS.find(x => x.id === state.poetId);
    return p ? p.name : D.POETS[0].name;
  }
  function formLabel(id) {
    const f = D.FORMS.find(x => x.id === id);
    return f ? f.label : D.FORMS[1].label;
  }
  function moodName() {
    const m = D.MOODS.find(x => x.id === state.moodId);
    return m ? m.name : D.MOODS[0].name;
  }

  function updateNotes() {
    get('imitateNote').textContent = poetName() + '体 · ' + formLabel(state.formImitate);
    const acro = get('acrosticInput').value.trim();
    get('freeNote').textContent = moodName() + ' · ' + formLabel(state.formFree) + (acro ? ' · 藏头' : '');
    get('tabHint').textContent = state.mode === 'imitate' ? '依所选古人之笔意推演' : '不依某家，随题成篇';
    const f = D.FORMS.find(x => x.id === state.formFree);
    const n = f ? f.lines : 4;
    get('acrosticTip').textContent = n === 4
      ? '绝句四句，宜题四字；不足则补，多则截。'
      : '律诗八句，宜题八字；不足则补，多则截。';
  }

  /* ---------------- 弹层 ---------------- */
  function closeAllModals() {
    MODAL_IDS.forEach(id => get(id).classList.add('hidden'));
  }
  function openModal(id) {
    closeAllModals();
    get(id).classList.remove('hidden');
    get(id).scrollTop = 0;
  }

  /* ---------------- 诗人小传 ---------------- */
  function fillChips(containerId, items, cls) {
    const box = get(containerId);
    box.innerHTML = '';
    (items || []).forEach(t => {
      const s = document.createElement('span');
      s.className = cls;
      s.textContent = t;
      box.appendChild(s);
    });
  }

  function openPoetDetail(id) {
    const p = D.POETS.find(x => x.id === id);
    if (!p) return;
    state.poetDetailId = id;

    get('poetPortrait').innerHTML = window.PoetPortraits.render(id);
    get('portraitCaption').textContent = '「' + (p.caption || p.desc) + '」';
    fillChips('poetTraits', p.traits || [], 'trait-chip');
    get('poetSeal').textContent = p.seal;
    get('poetName').textContent = Array.from(p.name).join(' ');
    get('poetDynasty').textContent = p.dynasty || '—';
    get('poetTag').textContent = p.tag;
    get('poetZi').textContent = p.zi;
    get('poetLife').textContent = p.life || '';
    get('poetQuote').textContent = '「' + p.desc + '」';
    get('poetBio').textContent = p.bio || p.desc;
    get('poetStyle').textContent = p.styleText || (p.notes && p.notes[0]) || p.desc;
    fillChips('poetWorks', p.works || [], 'work-chip');
    fillChips('poetImages', (p.images || []).slice(0, 12), 'image-chip');

    openModal('poetModal');
  }

  function usePoet(id) {
    if (!id) return;
    state.poetId = id;
    state.mode = 'imitate';
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === 'imitate'));
    $$('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-imitate'));
    $$('.poet-card').forEach(c => c.classList.toggle('active', c.dataset.id === id));
    updateNotes();
    closeAllModals();
    $('.workbench').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- 成诗 ---------------- */
  function collectOpts() {
    if (state.mode === 'imitate') {
      return {
        mode: 'imitate',
        poetId: state.poetId,
        formId: state.formImitate,
        topic: get('topicImitate').value.trim(),
        acrostic: ''
      };
    }
    return {
      mode: 'free',
      moodId: state.moodId,
      formId: state.formFree,
      topic: get('topicFree').value.trim(),
      acrostic: get('acrosticInput').value.trim()
    };
  }

  function renderPoem(poem) {
    const body = get('poemBody');
    body.innerHTML = '';
    const nodes = [];

    const h = document.createElement('h2');
    h.className = 'poem-title';
    h.textContent = poem.title;
    nodes.push(h);

    (poem.lines || []).forEach(line => {
      const p = document.createElement('p');
      p.className = 'poem-line';
      p.textContent = line;
      nodes.push(p);
    });

    const s1 = document.createElement('div');
    s1.className = 'poem-sign';
    s1.textContent = poem.styleName + ' · 墨韵 AI 拟作';
    nodes.push(s1);

    const s2 = document.createElement('div');
    s2.className = 'poem-sign';
    s2.textContent = poem.dateCN + ' 灯下';
    nodes.push(s2);

    const seal = document.createElement('div');
    seal.className = 'seal seal-poem';
    Array.from(poem.seal || '墨韵').forEach(ch => {
      const sp = document.createElement('span');
      sp.textContent = ch;
      seal.appendChild(sp);
    });
    nodes.push(seal);

    nodes.forEach((node, i) => {
      node.style.animationDelay = (0.08 + i * 0.26) + 's';
      body.appendChild(node);
    });
  }

  function renderAppreciation(poem) {
    const apps = poem.appreciations || [];
    /* 旧版所藏之作无赏析数据，则两节隐去，不显空栏 */
    get('summarySection').classList.toggle('hidden', !poem.summary);
    get('apprSection').classList.toggle('hidden', !apps.length);
    get('summaryText').textContent = poem.summary || '';

    const box = get('appreciationList');
    box.innerHTML = '';
    apps.forEach(a => {
      const item = document.createElement('div');
      item.className = 'appr-item';

      const pos = document.createElement('span');
      pos.className = 'appr-pos';
      pos.textContent = a.pos || '句';

      const main = document.createElement('div');
      main.className = 'appr-main';
      const line = document.createElement('div');
      line.className = 'appr-line';
      line.textContent = a.line || '';
      const txt = document.createElement('div');
      txt.className = 'appr-text';
      txt.textContent = a.text || '';
      main.append(line, txt);

      item.append(pos, main);
      box.appendChild(item);
    });
  }

  function displayPoem(poem) {
    get('poemEmpty').classList.add('hidden');
    get('poemBody').classList.remove('hidden');
    renderPoem(poem);
    get('poemMeta').textContent = poem.meta || '';
    get('analysisText').textContent = poem.analysis || '';
    get('analysis').classList.remove('hidden');
    renderAppreciation(poem);
    get('regenBtn').disabled = false;
    get('copyBtn').disabled = false;
    updateFavBtn();
  }

  function generate(opts) {
    const use = opts || collectOpts();
    state.lastOpts = use;
    const poem = window.PoemEngine.generatePoem(use);
    state.lastPoem = poem;
    displayPoem(poem);

    if (window.innerWidth < 820) {
      $('.scroll-wrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /* ---------------- 诗囊 · 收藏 ---------------- */
  function loadFavs() {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) { /* 存储不可用时退回空囊 */ }
    return [];
  }
  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(state.favs)); }
    catch (e) { /* 隐私模式下静默降级为内存态 */ }
  }
  function isFaved() {
    return !!state.lastPoem && state.favs.some(f => f.fullText === state.lastPoem.fullText);
  }
  function updateFavCount() {
    const n = state.favs.length;
    get('favCount').textContent = n;
    get('favHeadCount').textContent = n + ' 首';
  }
  function updateFavBtn() {
    const btn = get('favBtn');
    const on = isFaved();
    btn.classList.toggle('faved', on);
    btn.textContent = on ? '♥ 已 入 囊' : '♡ 收 藏';
    btn.title = on ? '点此从诗囊中取出' : '钤印收进诗囊';
    btn.disabled = !state.lastPoem;
  }
  function toggleFav() {
    if (!state.lastPoem) return;
    if (isFaved()) {
      state.favs = state.favs.filter(f => f.fullText !== state.lastPoem.fullText);
    } else {
      state.favs.unshift(Object.assign({}, state.lastPoem, {
        id: 'fav-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        savedAt: nowStr()
      }));
    }
    saveFavs();
    updateFavCount();
    updateFavBtn();
    renderFavs();
  }

  function renderFavs() {
    const box = get('favList');
    box.innerHTML = '';
    updateFavCount();

    if (!state.favs.length) {
      const empty = document.createElement('div');
      empty.className = 'fav-empty';
      const seal = document.createElement('div');
      seal.className = 'fav-empty-seal'; seal.textContent = '空';
      const p = document.createElement('p');
      p.textContent = '囊中尚无一字';
      const sub = document.createElement('p');
      sub.className = 'fav-empty-sub';
      sub.textContent = '成篇之后点「收藏」，得意之作便钤印入囊';
      empty.append(seal, p, sub);
      box.appendChild(empty);
      return;
    }

    state.favs.forEach(f => {
      const item = document.createElement('div');
      item.className = 'fav-item';

      const top = document.createElement('div');
      top.className = 'fav-item-top';
      const title = document.createElement('span');
      title.className = 'fav-item-title';
      title.textContent = '《' + f.title + '》';
      const time = document.createElement('span');
      time.className = 'fav-item-time';
      time.textContent = f.savedAt || '';
      top.append(title, time);

      const meta = document.createElement('p');
      meta.className = 'fav-item-meta';
      meta.textContent = f.meta || '';

      const preview = document.createElement('div');
      preview.className = 'fav-item-preview';
      (f.lines || []).forEach(line => {
        const s = document.createElement('span');
        s.textContent = line;
        preview.appendChild(s);
      });

      const acts = document.createElement('div');
      acts.className = 'fav-item-actions';
      const mk = (act, text, cls) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fav-act' + (cls ? ' ' + cls : '');
        b.dataset.act = act;
        b.dataset.id = f.id;
        b.textContent = text;
        return b;
      };
      acts.append(
        mk('show', '展 笺'),
        mk('copy', '录 副'),
        mk('del', '删 去', 'del')
      );

      item.append(top, meta, preview, acts);
      box.appendChild(item);
    });
  }

  function showFav(id) {
    const f = state.favs.find(x => String(x.id) === String(id));
    if (!f) return;
    state.lastPoem = f;
    displayPoem(f);
    closeAllModals();
    $('.scroll-wrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function openFavModal() {
    renderFavs();
    openModal('favModal');
  }

  /* ---------------- 开发日志 ---------------- */
  function loadLogs() {
    let raw = null;
    try { raw = localStorage.getItem(LOG_KEY); } catch (e) { /* ignore */ }
    let arr = [];
    if (raw) {
      try { const v = JSON.parse(raw); if (Array.isArray(v)) arr = v; }
      catch (e) { /* 损坏数据按空处理 */ }
    }

    /* 以版本号为凭，把尚未入志的系统预置记录补进来；
       日后每次更新追加新志，旧机亦能自动见到。 */
    D.INITIAL_LOGS.forEach(x => {
      const id = 'seed-' + String(x.ver).replace(/\./g, '');
      const exists = arr.some(l => l && (
        String(l.id) === id || (l.seed && l.ver === x.ver)
      ));
      if (!exists) arr.push(Object.assign({}, x, { id, seed: true }));
    });

    /* 首次启用新志：把旧版里用户亲手所记的条目迁过来 */
    if (!raw) {
      try {
        const oldRaw = localStorage.getItem(LOG_KEY_OLD);
        if (oldRaw) {
          const old = JSON.parse(oldRaw);
          if (Array.isArray(old)) {
            old.forEach(l => {
              if (l && !/^init/.test(String(l.id)) && !/^seed/.test(String(l.id)) &&
                  !arr.some(a => String(a.id) === String(l.id))) {
                arr.push(l);
              }
            });
          }
        }
      } catch (e) { /* 旧数据不可读则略过 */ }
    }

    /* 时日倒序，最新者居首 */
    arr.sort((a, b) => String(b.time || '').localeCompare(String(a.time || '')));
    saveLogs(arr);
    return arr;
  }

  function saveLogs(arr) {
    try { localStorage.setItem(LOG_KEY, JSON.stringify(arr || state.logs)); }
    catch (e) { /* 隐私模式下静默降级为内存态 */ }
  }

  function nextVersion() {
    let max = 3;
    state.logs.forEach(l => {
      const m = /^v1\.(\d+)$/.exec(l.ver || '');
      if (m) max = Math.max(max, Number(m[1]));
    });
    return 'v1.' + (max + 1);
  }

  function renderLogs() {
    const box = get('logList');
    box.innerHTML = '';
    state.logs.forEach(item => {
      const wrap = document.createElement('div');
      wrap.className = 'log-item';

      const top = document.createElement('div');
      top.className = 'log-item-top';

      const time = document.createElement('span');
      time.className = 'log-time';
      time.textContent = item.time;
      top.appendChild(time);

      if (item.ver) {
        const ver = document.createElement('span');
        ver.className = 'log-ver';
        ver.textContent = item.ver;
        top.appendChild(ver);
      }

      /* 系统预置之志为存档，不予删去；手记之条则可各自删 */
      if (!item.seed) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'log-del';
        del.dataset.id = item.id;
        del.title = '删去此则';
        del.setAttribute('aria-label', '删去此则');
        del.textContent = '×';
        top.appendChild(del);
      }

      const text = document.createElement('p');
      text.className = 'log-text';
      text.textContent = item.text;

      wrap.append(top, text);
      box.appendChild(wrap);
    });
    get('logCount').textContent = state.logs.length;
  }

  function nowStr() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
      ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function flash(btn, text) {
    const old = btn.dataset.label || btn.textContent;
    btn.dataset.label = old;
    btn.textContent = text;
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = old; }, 1700);
  }

  async function copyText(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
      flash(btn, '✓ 已录副');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
      ta.remove();
      flash(btn, ok ? '✓ 已录副' : '请手选复制');
    }
  }

  /* ---------------- 事件 ---------------- */
  function bind() {
    $$('.tab').forEach(tab => tab.addEventListener('click', () => {
      $$('.tab').forEach(t => t.classList.toggle('active', t === tab));
      $$('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + tab.dataset.tab));
      state.mode = tab.dataset.tab;
      updateNotes();
    }));

    get('poetGrid').addEventListener('click', e => {
      const detail = e.target.closest('.poet-detail');
      if (detail) { openPoetDetail(detail.dataset.id); return; }
      const card = e.target.closest('.poet-card');
      if (!card) return;
      state.poetId = card.dataset.id;
      $$('.poet-card').forEach(c => c.classList.toggle('active', c === card));
      updateNotes();
    });
    get('poetGrid').addEventListener('keydown', e => {
      const detail = e.target.closest('.poet-detail');
      if (detail && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        e.stopPropagation();
        openPoetDetail(detail.dataset.id);
      }
    });

    ['formImitate', 'formFree'].forEach(id => {
      get(id).addEventListener('click', e => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        if (id === 'formImitate') state.formImitate = chip.dataset.id;
        else state.formFree = chip.dataset.id;
        $$('#' + id + ' .chip').forEach(c => c.classList.toggle('active', c === chip));
        updateNotes();
      });
    });

    get('moodGroup').addEventListener('click', e => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      state.moodId = chip.dataset.id;
      $$('#moodGroup .chip').forEach(c => c.classList.toggle('active', c === chip));
      updateNotes();
    });

    $$('.inspire-btn').forEach(btn => btn.addEventListener('click', () => {
      const target = get(btn.dataset.target);
      const list = D.INSPIRATIONS;
      let w = list[Math.floor(Math.random() * list.length)];
      if (w === target.value.trim()) w = list[(list.indexOf(w) + 3) % list.length];
      target.value = w;
      updateNotes();
    }));

    get('acrosticInput').addEventListener('input', updateNotes);
    get('clearAcrostic').addEventListener('click', () => {
      get('acrosticInput').value = '';
      updateNotes();
    });

    get('genImitate').addEventListener('click', () => generate());
    get('genFree').addEventListener('click', () => generate());
    get('regenBtn').addEventListener('click', () => generate(state.lastOpts));
    get('copyBtn').addEventListener('click', () => {
      if (state.lastPoem) copyText(state.lastPoem.fullText, get('copyBtn'));
    });
    get('favBtn').addEventListener('click', toggleFav);

    /* 弹层：凡例 / 诗人小传 / 诗囊 */
    get('helpBtn').addEventListener('click', () => openModal('helpModal'));
    get('favOpenBtn').addEventListener('click', openFavModal);
    get('poetUseBtn').addEventListener('click', () => usePoet(state.poetDetailId));
    ['helpClose', 'poetClose', 'favClose'].forEach(id => {
      get(id).addEventListener('click', () => get(id.replace('Close', 'Modal')).classList.add('hidden'));
    });
    MODAL_IDS.forEach(id => {
      const m = get(id);
      m.addEventListener('click', e => { if (e.target === m) m.classList.add('hidden'); });
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllModals(); });

    /* 诗囊内操作 */
    get('favList').addEventListener('click', e => {
      const btn = e.target.closest('.fav-act');
      if (!btn) return;
      const f = state.favs.find(x => String(x.id) === String(btn.dataset.id));
      if (!f) return;
      if (btn.dataset.act === 'show') {
        showFav(f.id);
      } else if (btn.dataset.act === 'copy') {
        copyText(f.fullText, btn);
      } else if (btn.dataset.act === 'del') {
        state.favs = state.favs.filter(x => String(x.id) !== String(f.id));
        saveFavs();
        renderFavs();
        updateFavBtn();
      }
    });

    /* 开发日志 */
    get('logForm').addEventListener('submit', e => {
      e.preventDefault();
      const text = get('logContent').value.trim();
      if (!text) return;
      const ver = get('logVersion').value.trim() || nextVersion();
      state.logs.unshift({
        id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        time: nowStr(), ver, text
      });
      saveLogs();
      renderLogs();
      get('logList').scrollTop = 0;
      get('logContent').value = '';
      get('logVersion').value = '';
      flash(e.target.querySelector('.log-submit'), '✓ 已记入志中');
    });

    get('logList').addEventListener('click', e => {
      const btn = e.target.closest('.log-del');
      if (!btn) return;
      state.logs = state.logs.filter(l => String(l.id) !== String(btn.dataset.id));
      saveLogs();
      renderLogs();
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    state.logs = loadLogs();
    state.favs = loadFavs();
    renderPoets();
    renderChips('formImitate', state.formImitate);
    renderChips('formFree', state.formFree);
    renderMoods();
    renderLogs();
    renderFavs();
    updateFavCount();
    updateNotes();
    updateFavBtn();
    bind();
    get('footYear').textContent = new Date().getFullYear() + ' 年 · 诗社主人谨识';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
