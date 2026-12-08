/* ============================================================
 *  墨韵 · AI 诗社  ——  诗格引擎  v1.6 / v1.7
 *  依体裁定句数字数，依风骨取象，偶句押同一韵部，可藏头；
 *  每句产出结构成分，据以敷衍「诗意大意」与「逐句赏析」。
 * ============================================================ */

(function () {
  'use strict';

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const len = s => Array.from(s).length;
  const lastChar = s => Array.from(s).pop() || '';
  const sharesChar = (a, b) => Array.from(a).some(ch => b.includes(ch));

  /* 尽量不重复地取词 */
  function pickFresh(arr, used, keyFn) {
    if (!arr || !arr.length) return '';
    let x = pick(arr), k = keyFn ? keyFn(x) : x;
    for (let i = 0; i < 8 && used.has(k); i++) {
      x = pick(arr); k = keyFn ? keyFn(x) : x;
    }
    used.add(k);
    return x;
  }

  /* ---------------- 风骨归一化 ---------------- */
  function resolveStyle(opts) {
    if (opts.mode === 'imitate') {
      const p = POETS.find(x => x.id === opts.poetId) || POETS[0];
      return {
        name: p.name + '体', plainName: p.name, seal: p.seal,
        images: p.images, ones: p.ones, tones: p.tones, verbs: p.verbs,
        places: p.places, adj: p.adj, titles: p.titles, notes: p.notes
      };
    }
    const m = MOODS.find(x => x.id === opts.moodId) || MOODS[0];
    return {
      name: m.name + '意境', plainName: m.name, seal: m.seal,
      images: m.images, ones: m.ones, tones: m.tones, verbs: m.verbs,
      places: m.places, adj: m.adj, titles: m.titles, notes: m.notes
    };
  }

  /* ---------------- 题面解析 ---------------- */
  function resolveTopic(raw, style) {
    const input = (raw || '').trim().replace(/\s+/g, '');
    let label = '';
    let images = [];
    let char = '';

    if (input) {
      label = Array.from(input).slice(0, 2).join('');
      const keys = Object.keys(TOPIC_MAP);
      const hit = keys.filter(k => input.includes(k) || k.includes(input)).sort((a, b) => b.length - a.length)[0];
      if (hit) images = TOPIC_MAP[hit].slice();
      if (len(input) === 2) images.unshift(input);
      else if (len(input) === 1) char = input;
    }
    if (!images.length) images = style.images.slice();
    if (!label) {
      const w = pick(style.images.length ? style.images : I2);
      label = Array.from(w).slice(0, 2).join('');
    }
    return { label, images: images.filter(w => len(w) === 2), char };
  }

  /* ---------------- 取词器 ---------------- */
  function makeCtx(opts) {
    const form = FORMS.find(f => f.id === opts.formId) || FORMS[1];
    const rhymeKey = pick(RHYME_KEYS);
    const rg = RHYME_GROUPS[rhymeKey];
    const style = resolveStyle(opts);
    const topic = resolveTopic(opts.topic, style);
    return {
      form, rg, rhymeKey, style, topic,
      topicChar: topic.char,
      chars: form.chars,
      usedImg: new Set(), usedRhyme: new Set(), usedAdj: new Set(),
      usedPlace: new Set(), usedPlain: new Set()
    };
  }

  function img2(c) {
    if (c.topic.images.length && Math.random() < .3) return pickFresh(c.topic.images, c.usedImg);
    if (c.style.images.length && Math.random() < .6) return pickFresh(c.style.images, c.usedImg);
    return pickFresh(I2, c.usedImg);
  }
  function one(c) {
    if (c.topicChar && Math.random() < .28) return c.topicChar;
    if (c.style.ones.length && Math.random() < .55) return pick(c.style.ones);
    return pick(I1);
  }
  function place(c) { return pickFresh(c.style.places.length ? c.style.places : PLACE2, c.usedPlace); }
  function adj(c) {
    /* 各家叠词仅五六个，用尽即退回通用库，免得一篇里「沉沉」两见 */
    const freshStyle = c.style.adj.filter(w => !c.usedAdj.has(w));
    const freshAll = ADJ2.filter(w => !c.usedAdj.has(w));
    const pool = freshStyle.length ? freshStyle : (freshAll.length ? freshAll : ADJ2);
    const w = pick(pool);
    c.usedAdj.add(w);
    return w;
  }
  function r2(c) {
    const pool = (c.rg.r2obj && c.rg.r2obj.length) ? c.rg.r2obj : c.rg.r2;
    return pickFresh(pool, c.usedRhyme, w => w.slice(-1));
  }
  function plain(c) { return pick(PLAIN_TAIL2); }

  /* 三字短语拆为「动词 / 宾语」，供大意与赏析取用 */
  function splitTail(w) {
    const a = Array.from(w);
    return { text: w, verb: a[0] || '', obj: a.slice(1).join('') };
  }

  /* 押韵句尾：取本韵手写的通顺动宾短语，末字必押韵 */
  function r3(c) {
    const pool = R3_FIXED[c.rhymeKey];
    let w;
    if (pool && pool.length) w = pickFresh(pool, c.usedRhyme, lastChar);
    else w = pick(R3_PREFIX) + r2(c);   /* 兜底仍守三字与押韵 */
    return splitTail(w);
  }
  /* 白脚句尾：滤去末字与本首同韵者，使奇句不韵 */
  function p3(c) {
    const pool = P3_FIXED.filter(w => !c.rg.chars.includes(lastChar(w)));
    let w = pickFresh(pool.length ? pool : P3_FIXED, c.usedPlain);
    if (!w) w = pick(R3_PREFIX) + plain(c);
    return splitTail(w);
  }

  /* 主语：依动词取适配之象，免生「寒潭满春衣」一类硬配；
     仍留少许机会给题面与各家专属意象。 */
  function subjectFor(c, tail) {
    const pool = SUBJ_BY_VERB[tail.verb];
    if (pool && Math.random() < .84) {
      let w = '';
      for (let i = 0; i < 10; i++) {
        w = pickFresh(pool, c.usedImg);
        /* 避开「晚山对青山」「残菊对残棋」一类同字相撞 */
        if (!tail.text.includes(w) && !sharesChar(w, tail.obj) && !sharesChar(w, tail.verb)) break;
      }
      return w;
    }
    return img2(c);
  }

  /* 藏头衬字候选：汇合意象、处所、题面、韵语诸库，命中率更高 */
  const HEAD_POOL = (() => {
    const s = new Set();
    I2.forEach(w => { if (len(w) === 2) s.add(w); });
    PLACE2.forEach(w => { if (len(w) === 2) s.add(w); });
    Object.keys(TOPIC_MAP).forEach(k => TOPIC_MAP[k].forEach(w => { if (len(w) === 2) s.add(w); }));
    Object.keys(RHYME_GROUPS).forEach(k => RHYME_GROUPS[k].r2.forEach(w => { if (len(w) === 2) s.add(w); }));
    return Array.from(s);
  })();

  /* 藏头衬字：尽量与冠首字凑成现成意象（小→小楼，春→春烟） */
  function headMate(c, H) {
    const pool = HEAD_POOL.concat(c.topic.images, c.style.images)
      .filter(w => len(w) === 2 && Array.from(w)[0] === H);
    return pool.length ? Array.from(pick(pool))[1] : one(c);
  }

  /* ---------------- 造句 ----------------
     骨架字数恒定：
       五言  意象(2) + 短语(3)          明月照西窗
       七言  处所/叠词(2) + 意象(2) + 短语(3)   江上孤舟入潇湘
       藏头  首字 + 衬字(1) [+ 意象(2)] + 短语(3)
     一律不用「随机动词 + 随机名词」硬接，故读来较前顺遂。 */
  function buildLine(c, idx, H) {
    const mustRhyme = c.form.rhyme.includes(idx);
    const tail = mustRhyme ? r3(c) : p3(c);
    const is5 = c.chars === 5;

    let placeWord = '', adjWord = '', image = '', head = H || '';
    let text = '';

    if (H) {
      /* 藏头：冠首字 + 衬字合成意象；七言再缀一象，凑足字数 */
      image = H + headMate(c, H);
      if (!is5) {
        let extra = img2(c);
        for (let i = 0; i < 6 && sharesChar(image, extra); i++) extra = img2(c);
        image += extra;
      }
      text = image + tail.text;
    } else if (is5) {
      /* 五言：意象(2) + 动宾短语(3)；间以一处所领起 */
      image = Math.random() < .14 ? place(c) : subjectFor(c, tail);
      text = image + tail.text;
    } else {
      /* 七言：处所 / 叠词(2) + 意象(2) + 短语(3)，不作两象硬并列 */
      const r = Math.random();
      image = subjectFor(c, tail);
      if (r < .55) {
        placeWord = place(c);
        text = placeWord + image + tail.text;
      } else {
        adjWord = adj(c);
        text = adjWord + image + tail.text;
      }
    }

    /* 极端兜底：字数恒定 */
    while (len(text) < c.chars) text += pick(ADV1);
    if (len(text) > c.chars) text = Array.from(text).slice(0, c.chars).join('');

    return {
      text, image, place: placeWord, adj: adjWord, head,
      verb: tail.verb, obj: tail.obj, tail: tail.text,
      rhyme: mustRhyme, rhymeKey: c.rhymeKey
    };
  }

  /* ---------------- 标题 / 总评 ---------------- */
  function makeTitle(c) {
    const t = c.topic.label || '山';
    let title = '';
    for (let i = 0; i < 8; i++) {
      title = pick(TITLE_TPL).replace('{t}', t);
      if (!/(.)\1/.test(title)) break;
    }
    if (len(title) > 7) title = Array.from(title).slice(0, 7).join('');
    return title;
  }

  function makeAnalysis(c) {
    const a = c.topic.images.length ? c.topic.images[0] : pick(I2);
    const b = c.topic.images.length > 1 ? c.topic.images[1]
      : (c.style.images.length ? pick(c.style.images) : pick(I2));
    const note = pick(c.style.notes);
    const end = pick(END_NOTES);
    const topicWord = c.topicRaw || c.topic.label;
    return '此篇为' + c.form.label + '，押' + c.rg.name + '韵，依' + c.style.plainName +
      '笔意，取「' + a + '」「' + b + '」诸象入篇。' + note +
      '题旨「' + topicWord + '」隐隐贯于首尾，' + end;
  }

  /* ---------------- 诗意大意（白话串讲） ---------------- */
  function plainSentence(o) {
    const vp = VERB_PLAIN[o.verb] || ((o.verb || '映') + '着');
    const lead = o.place ? '在' + o.place + '，' : '';
    const subj = (o.adj || '') + (o.image || '此景');
    return lead + subj + vp + o.obj;
  }

  function makeSummary(c, objs) {
    const conn = objs.length === 4
      ? ['起笔写', '继而写', '一转写', '结处以']
      : ['起笔写', '承以写', '再写', '又写', '后半一转，写', '更写', '渐逼题旨，写', '结处以'];
    const parts = objs.map((o, i) => (conn[i] || '又写') + plainSentence(o));
    let s = parts.join('，') + '。';
    const img = objs[0].image || pick(I2);
    s += '合而观之，通篇借「' + img + '」等象，依' + c.style.plainName +
      '之笔写「' + (c.topicRaw || c.topic.label) + '」，' + pick(SUMMARY_END) + '。';
    return s;
  }

  /* ---------------- 逐句赏析 ---------------- */
  function makeAppreciations(c, objs) {
    const pos = objs.length === 4
      ? ['起', '承', '转', '合']
      : ['起', '承', '承', '转', '转', '合', '合', '收'];
    const used = new Set(), usedR = new Set(), usedP = new Set();
    return objs.map((o, i) => {
      const p = pos[i] || '承';
      const pool = APPR_TPL[p] || APPR_TPL['承'];
      const tpl = pickFresh(pool, used);
      let t = tpl
        .replace('{img}', o.image || '此景')
        .replace('{v}', o.verb || '')
        .replace('{obj}', o.obj || '')
        .replace('{place}', o.place || '')
        .replace('{line}', o.text);
      t += '；' + (o.rhyme
        ? '句末「' + lastChar(o.tail) + '」字入' + c.rg.name + '韵，' + pickFresh(RHYME_NOTE, usedR)
        : pickFresh(PLAIN_NOTE, usedP)) + '。';
      return { line: o.text, pos: p, text: t };
    });
  }

  /* ---------------- 落款 ---------------- */
  function cnNum(n) {
    const d = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    if (n <= 10) return d[n];
    if (n < 20) return '十' + d[n - 10];
    const t = Math.floor(n / 10), r = n % 10;
    return d[t] + '十' + (r ? d[r] : '');
  }
  function cnDate() {
    const d = new Date();
    const map = { '0': '〇', '1': '一', '2': '二', '3': '三', '4': '四', '5': '五', '6': '六', '7': '七', '8': '八', '9': '九' };
    const y = String(d.getFullYear()).split('').map(ch => map[ch]).join('');
    return y + '年' + cnNum(d.getMonth() + 1) + '月' + cnNum(d.getDate()) + '日';
  }

  /* ---------------- 主入口 ---------------- */
  function generatePoem(opts) {
    const c = makeCtx(opts);
    c.topicRaw = (opts.topic || '').trim() || c.topic.label;

    /* 藏头处理 */
    const rawHeads = Array.from((opts.acrostic || '').replace(/[^\u4e00-\u9fa5]/g, ''));
    const acrosticUsed = rawHeads.length > 0;
    const heads = [];
    for (let i = 0; i < c.form.lines; i++) {
      heads.push(rawHeads[i] || (acrosticUsed ? pick(I1) : null));
    }

    const objs = [];
    for (let i = 0; i < c.form.lines; i++) {
      objs.push(buildLine(c, i, heads[i]));
    }
    const lines = objs.map(o => o.text);

    const title = makeTitle(c);
    const analysis = makeAnalysis(c);
    const summary = makeSummary(c, objs);
    const appreciations = makeAppreciations(c, objs);
    const dateCN = cnDate();
    const headText = rawHeads.join('');
    const meta = c.form.label + ' · ' + c.rg.name + '韵 · ' + c.style.name +
      (acrosticUsed ? ' · 藏头「' + headText + '」' : '');
    const signLines = [c.style.name + ' · 墨韵 AI 拟作', dateCN + ' 灯下'];

    /* 录副之时，连同小注、大意、逐句赏析一并抄去 */
    const fullText = '《' + title + '》\n' + lines.join('\n') +
      '\n\n—— ' + signLines[0] + '\n   ' + signLines[1] +
      '\n\n【笺外小注】\n' + analysis +
      '\n\n【诗意大意】\n' + summary +
      '\n\n【逐句赏析】\n' +
      appreciations.map(a => a.line + '　〔' + a.pos + '〕' + a.text).join('\n');

    return {
      title, lines, meta, analysis, summary, appreciations, fullText, dateCN,
      styleName: c.style.name, seal: c.style.seal,
      formLabel: c.form.label, rhymeName: c.rg.name,
      acrosticUsed, headText,
      mode: opts.mode
    };
  }

  window.PoemEngine = { generatePoem };
  window.PoemData = { POETS, MOODS, FORMS, INITIAL_LOGS, INSPIRATIONS, RHYME_GROUPS, R3_FIXED, P3_FIXED };
})();
