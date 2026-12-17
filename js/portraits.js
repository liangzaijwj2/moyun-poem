/* ============================================================
 *  十 家 绣 像  ——  古风水墨线描肖像（纯 SVG，无外部资源）
 *  每幅由巾冠 / 须眉 / 衣袍 / 配景器物 / 背景意象 / 钤印合成，
 *  配置驱动，可无限缩放，风格与宣纸墨色相合。
 * ============================================================ */

(function () {
  'use strict';

  const INK  = '#3a332a';
  const HAIR = '#3b332b';

  /* 十家形貌配置：hat 巾冠 / beard 须 / prop 配景器物 / scenes 背景意象 */
  const CFG = {
    libai: {
      name: '李白', sealChar: '青',
      hat: 'dao',   beard: 'long', prop: 'cup',
      scenes: ['moon', 'cloud'],
      robe: '#8fa9ad', hatColor: '#4d666c', bg: '#7fa8b3'
    },
    dufu: {
      name: '杜甫', sealChar: '少',
      hat: 'ru',    beard: 'long', prop: 'scroll',
      scenes: ['boat', 'hill'],
      robe: '#9a8a76', hatColor: '#5b5145', bg: '#a08b70'
    },
    wangwei: {
      name: '王维', sealChar: '摩',
      hat: 'ru',    beard: 'short', prop: 'qin',
      scenes: ['bamboo', 'hill'],
      robe: '#a8b9a2', hatColor: '#5c6f60', bg: '#8fae9f'
    },
    sushi: {
      name: '苏轼', sealChar: '东',
      hat: 'dongpo', beard: 'long', prop: 'staff',
      scenes: ['rain', 'moon'],
      robe: '#b0986f', hatColor: '#6a5a41', bg: '#b9a375'
    },
    liqingzhao: {
      name: '李清照', sealChar: '易',
      hat: 'female', beard: 'none', prop: 'fan',
      scenes: ['wildgoose', 'flower'],
      robe: '#b9a2ae', hatColor: HAIR, bg: '#c0a3ae'
    },
    baijuyi: {
      name: '白居易', sealChar: '乐',
      hat: 'futou', beard: 'long', prop: 'pipa',
      scenes: ['grass', 'smoke'],
      robe: '#b5a38a', hatColor: '#4c4238', bg: '#b3a184'
    },
    dumu: {
      name: '杜牧', sealChar: '樊',
      hat: 'ru',    beard: 'short', prop: 'flag',
      scenes: ['maple', 'cloud'],
      robe: '#b58a7c', hatColor: '#4e4038', bg: '#c08b74'
    },
    taoyuanming: {
      name: '陶渊明', sealChar: '靖',
      hat: 'gejin', beard: 'long', prop: 'chrys',
      scenes: ['hill', 'flower'],
      robe: '#b6aa79', hatColor: '#8a7a55', bg: '#bdb073'
    },
    xinqiiji: {
      name: '辛弃疾', sealChar: '稼',
      hat: 'wu',    beard: 'long', prop: 'sword',
      scenes: ['fire', 'cloud'],
      robe: '#8d7f78', hatColor: '#4a4038', bg: '#9a8576'
    },
    lishangyin: {
      name: '李商隐', sealChar: '义',
      hat: 'ru',    beard: 'thin', prop: 'se',
      scenes: ['candle', 'star'],
      robe: '#98a0b4', hatColor: '#4b4a58', bg: '#9aa6bd'
    }
  };

  /* 线描辅助 */
  const L = (d, w, color, op) =>
    `<path d="${d}" fill="none" stroke="${color || INK}" stroke-width="${w || 1.1}"` +
    ` stroke-linecap="round" stroke-linejoin="round"${op != null ? ` opacity="${op}"` : ''}/>`;

  /* 小花（菊 / 黄花 / 落花） */
  function flower(x, y, r, color, op) {
    let s = `<g fill="${color}" opacity="${op == null ? .72 : op}">`;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      s += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(r * .46).toFixed(1)}"/>`;
    }
    return s + `<circle cx="${x}" cy="${y}" r="${(r * .3).toFixed(1)}" fill="#fff3d0"/></g>`;
  }

  /* ---------------- 背景意象 ---------------- */
  function scene(kind, c) {
    switch (kind) {
      case 'moon':
        return `<circle cx="86" cy="34" r="10.5" fill="#fff8e6" opacity=".92"/>` +
               L('M76 34 a10.5 10.5 0 0 1 21 0', .7, c.ink, .28) +
               L('M72 46 q8 -4 16 0 M76 51 q7 -3 13 0', .9, c.ink, .2);
      case 'cloud':
        return L('M12 38 q7 -6 14 -1 q8 -5 14 2 M14 44 q10 -3 20 0', .95, c.ink, .22) +
               L('M18 30 q6 -4 12 0', .8, c.ink, .16);
      case 'boat':
        return `<path d="M12 130 q14 7 28 0 l-4 6 h-20 z" fill="${c.ink}" opacity=".3"/>` +
               L('M26 130 v-16', 1, c.ink, .42) +
               `<path d="M26 116 q10 5 0 11 z" fill="${c.ink}" opacity=".22"/>`;
      case 'hill':
        return L('M8 116 q12 -16 24 -4 q10 -12 20 -2', 1.1, c.ink, .26) +
               L('M70 114 q12 -14 24 -2', 1.1, c.ink, .22) +
               L('M14 122 q10 -8 18 -2', .8, c.ink, .16);
      case 'bamboo':
        return L('M18 24 v82 M27 34 v72', 1.5, '#5f7a5e', .5) +
               `<path d="M18 48 q-9 -6 -11 -2 q6 5 11 2 M18 64 q9 -6 11 -2 q-6 5 -11 2 M27 74 q-9 -5 -11 -1 q6 5 11 1" fill="#6f8a68" opacity=".55"/>` +
               L('M15 56 h6 M24 84 h6', .9, '#5f7a5e', .55);
      case 'rain':
        return L('M20 26 l-5 12 M34 22 l-5 12 M48 28 l-5 12 M62 22 l-5 12 M76 28 l-5 12 M90 24 l-5 12 M28 42 l-4 10 M56 42 l-4 10', .9, c.ink, .26);
      case 'grass':
        return L('M14 132 q2 -9 7 -11 M21 132 q0 -8 -4 -11 M94 132 q-2 -9 -7 -11 M101 132 q0 -8 4 -11', 1.1, '#7e8f5d', .55) +
               flower(16, 118, 3, '#c9b063', .6) + flower(98, 118, 3, '#c9b063', .6);
      case 'smoke':
        return L('M22 122 q-5 -8 2 -14 q-4 -8 3 -14 q-3 -7 2 -12', 1.1, c.ink, .22) +
               L('M96 120 q-4 -7 2 -12 q-3 -7 3 -12', .9, c.ink, .16);
      case 'maple':
        return `<g fill="#b1553c" opacity=".62"><path d="M86 26 l3 -6 3 5 4 -3 -1 6 4 3 -6 1 -2 6 -3 -5 -5 3 1 -6 -4 -3 6 -1 z"/>` +
               `<path d="M24 54 l2 -5 3 4 3 -2 -1 5 3 2 -5 1 -1 5 -2 -4 -4 2 1 -5 -3 -2 5 -1 z"/></g>` +
               L('M88 40 q3 8 0 14 M26 66 q-3 8 0 12', .8, '#a05a3c', .4);
      case 'wildgoose':
        return L('M72 32 q4 -4 8 0 q4 -4 8 0 M80 40 q4 -4 8 0 q4 -4 8 0 M68 46 q3 -3 6 0 q3 -3 6 0', 1.15, c.ink, .42);
      case 'flower':
        return flower(24, 100, 5, '#d8b455', .8) + flower(94, 120, 4, '#d8b455', .7) +
               L('M24 105 q-2 14 0 24 M94 124 q2 8 0 14', 1, '#7e8f5d', .5);
      case 'fire':
        return L('M16 46 v34', 1.4, c.ink, .5) +
               `<path d="M16 48 q13 2 13 9 q-13 4 -13 11 z" fill="#a5352a" opacity=".48" stroke="${INK}" stroke-width=".8"/>` +
               `<path d="M92 116 q-5 -10 0 -18 q6 8 0 18 z" fill="#c9763c" opacity=".6"/>`;
      case 'candle':
        return `<circle cx="90" cy="90" r="10" fill="#e8b45e" opacity=".18"/>` +
               `<rect x="87" y="98" width="6" height="18" rx="1" fill="#efe0bd" stroke="${INK}" stroke-width=".9"/>` +
               `<path d="M90 98 q-4 -7 0 -13 q4 6 0 13 z" fill="#d9963f" opacity=".9"/>` +
               L('M84 116 h12', 1.2, c.ink, .45);
      case 'star':
        return `<g fill="${c.ink}" opacity=".38"><circle cx="22" cy="30" r="1.5"/><circle cx="32" cy="42" r="1"/>` +
               `<circle cx="18" cy="58" r="1.1"/><circle cx="100" cy="52" r="1.3"/><circle cx="104" cy="72" r="1"/></g>`;
      default:
        return '';
    }
  }

  /* ---------------- 巾冠发式 ---------------- */
  function hat(kind, c) {
    const h = c.hatColor;
    switch (kind) {
      case 'dao':                                   /* 太白 · 高冠飘带 */
        return `<path d="M46 44 L47 26 Q60 20 73 26 L74 44 Z" fill="${h}" stroke="${INK}" stroke-width="1.2"/>` +
               L('M47 34 h26', .9, INK, .4) +
               L('M74 30 q14 4 18 16 M73 37 q12 6 14 16', 1.1, h, .75);
      case 'ru':                                    /* 儒巾 */
        return `<path d="M45 44 L45 32 Q60 26 75 32 L75 44 Z" fill="${h}" stroke="${INK}" stroke-width="1.2"/>` +
               L('M45 38 h30', .9, INK, .38) + L('M60 27 v-5', 1.2, h, .9);
      case 'dongpo':                                /* 东坡巾 · 方筒 */
        return `<path d="M45 45 L45 24 L75 24 L75 45 Z" fill="${h}" stroke="${INK}" stroke-width="1.2"/>` +
               `<path d="M40 24 L80 24 L80 28 L40 28 Z" fill="${h}" stroke="${INK}" stroke-width="1"/>` +
               L('M45 36 h30', .9, INK, .32);
      case 'futou':                                 /* 幞头展翅 */
        return `<path d="M44 44 Q60 28 76 44 Z" fill="${h}" stroke="${INK}" stroke-width="1.2"/>` +
               `<path d="M32 37 h12 M76 37 h12" stroke="${h}" stroke-width="3.2" stroke-linecap="round"/>` +
               L('M60 30 v-5', 1.1, h, .85);
      case 'female':                                /* 发髻 · 簪 · 垂发 */
        return `<path d="M45 42 q-5 16 -2 28 M75 42 q5 16 2 28" fill="none" stroke="${HAIR}" stroke-width="4" stroke-linecap="round" opacity=".85"/>` +
               `<path d="M45 44 Q44 28 60 28 Q76 28 75 44 Q60 39 45 44 Z" fill="${HAIR}" opacity=".92"/>` +
               `<ellipse cx="60" cy="25" rx="8" ry="6" fill="${HAIR}"/>` +
               L('M50 26 L72 21', 1.5, '#c8a45e', .95) + `<circle cx="72" cy="21" r="2" fill="#c8a45e"/>`;
      case 'gejin':                                 /* 靖节 · 葛巾漉酒 */
        return `<path d="M44 45 Q45 28 60 27 Q75 28 76 45 Q60 40 44 45 Z" fill="${h}" stroke="${INK}" stroke-width="1.2"/>` +
               L('M76 38 q12 4 14 14 M74 43 q10 6 10 14', 1.1, h, .7);
      case 'wu':                                    /* 武巾红缨 */
        return `<path d="M44 44 L46 28 Q60 24 74 28 L76 44 Z" fill="${h}" stroke="${INK}" stroke-width="1.2"/>` +
               L('M46 34 h28', .9, INK, .38) +
               L('M60 24 v-9', 1.4, '#a5352a', .9) + `<circle cx="60" cy="14" r="3.2" fill="#a5352a" opacity=".92"/>`;
      default:
        return '';
    }
  }

  /* ---------------- 须眉 ---------------- */
  function beard(kind) {
    switch (kind) {
      case 'long':
        return `<path d="M53 66 Q49 84 60 96 Q71 84 67 66 Q60 71 53 66 Z" fill="${HAIR}" opacity=".82"/>` +
               L('M60 96 q-4 8 -2 14 M60 96 q4 8 2 14', 1, HAIR, .55) +
               L('M60 67 q-6 5 -11 3 M60 67 q6 5 11 3', 1, HAIR, .85);
      case 'short':
        return `<path d="M55 67 Q54 78 60 83 Q66 78 65 67 Z" fill="${HAIR}" opacity=".8"/>` +
               L('M60 67 q-5 4 -9 2 M60 67 q5 4 9 2', .9, HAIR, .8);
      case 'thin':
        return `<path d="M56 68 Q55 84 60 90 Q65 84 64 68 Z" fill="${HAIR}" opacity=".55"/>` +
               L('M60 67 q-5 4 -9 2 M60 67 q5 4 9 2', .85, HAIR, .7);
      default:
        return '';
    }
  }

  /* ---------------- 人物本体 ---------------- */
  function person(c) {
    let s = '';
    /* 袍身与交领 */
    s += `<path d="M52 76 C 40 78 32 90 28 152 L92 152 C 88 90 80 78 68 76 L60 90 Z"` +
         ` fill="${c.robe}" fill-opacity=".88" stroke="${INK}" stroke-width="1.25" stroke-linejoin="round"/>`;
    s += `<path d="M52 76 L60 90 L68 76" fill="#f7efdc" stroke="${INK}" stroke-width="1.1"/>`;
    s += L('M60 90 v42', 1, INK, .48);
    /* 宽袖 */
    s += `<path d="M40 82 C 26 88 20 108 22 130 L34 127 C 32 108 36 94 46 88 Z"` +
         ` fill="${c.robe}" fill-opacity=".85" stroke="${INK}" stroke-width="1.15"/>`;
    s += `<path d="M80 82 C 94 88 100 108 98 130 L86 127 C 88 108 84 94 74 88 Z"` +
         ` fill="${c.robe}" fill-opacity=".85" stroke="${INK}" stroke-width="1.15"/>`;
    s += L('M33 127 q4 2 8 0 M87 127 q-4 2 -8 0', 1, INK, .55);
    /* 腰带 */
    s += L('M31 124 Q60 130 89 124', 1.5, c.ink, .5);
    s += L('M56 126 h8', 1.2, '#a5352a', .6);
    /* 颈、面、耳 */
    s += `<path d="M55 70 h10 v8 h-10 z" fill="#f3e5cd" stroke="${INK}" stroke-width="1"/>`;
    s += `<ellipse cx="60" cy="55" rx="14" ry="17.5" fill="#f6ead3" stroke="${INK}" stroke-width="1.2"/>`;
    s += `<path d="M46 54 q-3 1 -1 6 M74 54 q3 1 1 6" fill="none" stroke="${INK}" stroke-width="1"/>`;
    /* 巾冠 */
    s += hat(c.hat, c);
    /* 眉眼鼻 */
    s += L('M50 52 q4 -2.6 8 .3', .95) + L('M62 52.3 q4 -2.9 8 -.3', .95);
    s += L('M52 58 q3 2 6 0 M62 58 q3 2 6 0', .95);
    s += L('M60 58 v6', .85, INK, .55);
    /* 须（先于口，免掩唇） */
    s += beard(c.beard);
    s += L('M56 68 q4 2.4 8 0', 1);
    return s;
  }

  /* ---------------- 配景器物（各人所持所伴） ---------------- */
  function prop(kind, c) {
    switch (kind) {
      case 'cup':                                   /* 举杯邀月 */
        return `<path d="M84 86 l11 0 -1.4 8 -8.2 0 z" fill="#f0e2c0" stroke="${INK}" stroke-width="1"/>` +
               L('M84.6 89 h9.8', .8, INK, .45) +
               L('M89 80 q-3 -5 1 -9', 1, INK, .26) +
               L('M100 132 L109 102', 2.3, '#6b6255', .8) +
               L('M97 136 l6 -6', 3, '#5b4c3a', .85);
      case 'scroll':                                /* 书卷 */
        return `<path d="M82 112 q11 -5 22 0 l0 12 q-11 -5 -22 0 z" fill="#f2e6cb" stroke="${INK}" stroke-width="1"/>` +
               L('M80 110 v16 M106 110 v16', 2.2, '#8a7250', .9) +
               L('M86 118 q8 -2 14 0 M86 121 q8 -2 14 0', .6, INK, .38);
      case 'qin':                                   /* 膝上横琴 */
        return `<path d="M20 130 q38 -10 76 0 l-2 8 q-36 -9 -72 0 z" fill="#a98a5f" stroke="${INK}" stroke-width="1.1"/>` +
               L('M24 132 q36 -8 68 0 M24 134 q36 -8 68 0 M24 136 q36 -8 68 0', .55, INK, .48);
      case 'staff':                                 /* 竹杖 */
        return L('M100 146 L92 78', 2.6, '#8a7a4f', .95) +
               L('M94.6 100 l4 1 M96.6 120 l4 1', 1, INK, .55);
      case 'fan':                                   /* 团扇 */
        return `<circle cx="94" cy="96" r="12" fill="#f6ead3" stroke="${INK}" stroke-width="1.2"/>` +
               L('M94 108 v18', 2.2, '#8a6b45', .9) +
               L('M86 94 q8 -6 16 0 M88 100 q6 -4 12 0', .8, c.ink, .38);
      case 'pipa':                                  /* 琵琶 */
        return `<ellipse cx="26" cy="118" rx="11" ry="17" fill="#c6a26c" stroke="${INK}" stroke-width="1.2" transform="rotate(-18 26 118)"/>` +
               `<path d="M31 102 l6 -14" stroke="#8a6b45" stroke-width="4" stroke-linecap="round"/>` +
               L('M20 106 l5 22 M25 104 l5 24 M30 106 l4 20', .6, INK, .5);
      case 'flag':                                  /* 酒旗 */
        return L('M98 128 V54', 1.7, '#6b5b45', .95) +
               `<path d="M98 56 q14 3 14 11 q-14 4 -14 12 z" fill="#a5352a" opacity=".55" stroke="${INK}" stroke-width=".8"/>` +
               L('M102 62 q6 1 6 5', .8, '#fff3d0', .6);
      case 'chrys':                                 /* 采菊 */
        return `<path d="M28 138 q-6 -22 -2 -38" fill="none" stroke="#7e8f5d" stroke-width="1.6"/>` +
               flower(26, 96, 5.2, '#d8b455', .85) +
               `<path d="M27 118 q-9 -4 -10 2 q7 4 10 -2" fill="#7e8f5d" opacity=".6"/>`;
      case 'sword':                                 /* 挑灯看剑 */
        return L('M26 136 L92 96', 2.7, '#5d5750', .92) +
               L('M84 99 l6 9', 1.9, INK, .85) +
               `<path d="M22 140 l8 -8" stroke="#6b4a35" stroke-width="3.4" stroke-linecap="round"/>` +
               `<rect x="12" y="110" width="7" height="16" rx="1" fill="#efe0bd" stroke="${INK}" stroke-width=".9"/>` +
               `<path d="M15.5 110 q-4 -7 0 -12 q4 5 0 12 z" fill="#d9963f" opacity=".9"/>`;
      case 'se':                                    /* 锦瑟 */
        return `<path d="M78 126 q18 -12 36 -4 l-3 12 q-16 -7 -30 2 z" fill="#c6a26c" stroke="${INK}" stroke-width="1.2"/>` +
               L('M84 126 l22 -3 M83 130 l22 -3 M82 134 l22 -3', .6, INK, .48);
      default:
        return '';
    }
  }

  /* ---------------- 合成一幅 ---------------- */
  function render(id) {
    const c = CFG[id];
    if (!c) return '';
    c.ink = c.ink || INK;
    const scenes = (c.scenes || []).map(k => scene(k, c)).join('');
    return `<svg class="portrait-svg" viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg"` +
           ` role="img" aria-label="${c.name}绣像" preserveAspectRatio="xMidYMid meet">` +
           /* 圆光 */
           `<circle cx="60" cy="70" r="52" fill="${c.bg}" opacity=".13"/>` +
           `<circle cx="60" cy="70" r="52" fill="none" stroke="${INK}" stroke-opacity=".2" stroke-width=".8"/>` +
           scenes +
           /* 远山淡影 */
           `<path d="M8 141 Q 26 125 42 138 Q 58 126 76 138 Q 96 123 112 140 L112 160 L8 160 Z" fill="${INK}" opacity=".09"/>` +
           `<path d="M8 149 Q 34 139 60 149 Q 86 139 112 149 L112 160 L8 160 Z" fill="${INK}" opacity=".07"/>` +
           person(c) +
           prop(c.prop, c) +
           /* 钤印 */
           `<rect x="6" y="138" width="15" height="15" rx="1.5" fill="#a5352a" opacity=".88"/>` +
           `<text x="13.5" y="149.5" text-anchor="middle" font-size="9.5" fill="#fff7ec" font-family="serif">${c.sealChar}</text>` +
           `</svg>`;
  }

  window.PoetPortraits = { render, CFG, ids: Object.keys(CFG) };
})();
