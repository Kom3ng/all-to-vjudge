// ==UserScript==
// @name         All to VJudge - 各类 OJ 一键跳转 VJudge
// @namespace    https://github.com/Kom3ng/all-to-vjudge
// @homepageURL  https://github.com/Kom3ng/all-to-vjudge
// @supportURL   https://github.com/Kom3ng/all-to-vjudge/issues
// @version      1.0.1
// @description  支持 Codeforces、AtCoder、洛谷、POJ、HDU、ZOJ、UVA、SPOJ、QOJ、LOJ、UOJ、CSES、CodeChef、Timus、Kattis、Aizu、DMOJ、LightOJ、EOJ、OpenJudge、DarkBZOJ、TopCoder、51Nod、HackerRank、EOlymp、Yosupo 等 26 个 OJ 题目页一键跳转 VJudge 对应题目
// @author       Ast3ng
// @license      MIT
// @icon         https://vjudge.net/static/images/logo.ico
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_openInTab
// @run-at       document-idle
// @match        https://codeforces.com/*
// @match        https://codeforc.es/*
// @match        https://codeforces.ml/*
// @match        https://mirror.codeforces.com/*
// @match        https://m1.codeforces.com/*
// @match        https://m2.codeforces.com/*
// @match        https://m3.codeforces.com/*
// @match        https://atcoder.jp/*
// @match        https://www.luogu.com.cn/*
// @match        https://luogu.com.cn/*
// @match        https://www.luogu.com/*
// @match        https://luogu.com/*
// @match        http://poj.org/*
// @match        https://poj.org/*
// @match        http://acm.hdu.edu.cn/*
// @match        https://acm.hdu.edu.cn/*
// @match        https://zoj.pintia.cn/*
// @match        http://acm.zju.edu.cn/*
// @match        https://acm.zju.edu.cn/*
// @match        https://onlinejudge.org/*
// @match        http://onlinejudge.org/*
// @match        https://uva.onlinejudge.org/*
// @match        https://www.spoj.com/*
// @match        https://spoj.com/*
// @match        https://qoj.ac/*
// @match        https://loj.ac/*
// @match        https://uoj.ac/*
// @match        https://cses.fi/*
// @match        https://www.codechef.com/*
// @match        https://codechef.com/*
// @match        https://acm.timus.ru/*
// @match        http://acm.timus.ru/*
// @match        https://timus.online/*
// @match        https://*.kattis.com/*
// @match        https://onlinejudge.u-aizu.ac.jp/*
// @match        https://judge.u-aizu.ac.jp/*
// @match        http://judge.u-aizu.ac.jp/*
// @match        https://dmoj.ca/*
// @match        https://lightoj.com/*
// @match        https://acm.ecnu.edu.cn/*
// @match        http://bailian.openjudge.cn/*
// @match        https://bailian.openjudge.cn/*
// @match        http://poj.openjudge.cn/*
// @match        https://poj.openjudge.cn/*
// @match        https://darkbzoj.cc/*
// @match        https://hydro.ac/d/bzoj/*
// @match        https://community.topcoder.com/*
// @match        https://archive.topcoder.com/*
// @match        https://www.51nod.com/*
// @match        https://51nod.com/*
// @match        https://www.hackerrank.com/*
// @match        https://hackerrank.com/*
// @match        https://www.eolymp.com/*
// @match        https://eolymp.com/*
// @match        https://basecamp.eolymp.com/*
// @match        https://judge.yosupo.jp/*
// ==/UserScript==

(function () {
  'use strict';

  const VJUDGE_MIRRORS = ['https://vjudge.net', 'https://vjudge.net.cn'];

  const SPOJ_CATEGORY_SLUGS = new Set([
    'classical',
    'challenge',
    'partial',
    'tutorial',
    'riddle',
    'basics',
    'tag',
    'tags',
  ]);

  const CODECHEF_RESERVED_SLUGS = new Set([
    'school',
    'easy',
    'medium',
    'hard',
    'challenge',
    'extcontest',
    'old',
  ]);

  /**
   * Build the full VJudge problem URL from OJ prefix and problem ID.
   * @param {string} oj
   * @param {string} problemId
   * @param {string} [baseUrl='https://vjudge.net']
   * @returns {string}
   */
  function buildVJudgeUrl(oj, problemId, baseUrl = 'https://vjudge.net') {
    const normalizedBase = (baseUrl || 'https://vjudge.net').replace(/\/+$/, '');
    return `${normalizedBase}/problem/${encodeURIComponent(oj)}-${encodeURIComponent(problemId)}`;
  }

  /**
   * Safely query elements on a real or mock document.
   * @param {Document|null|undefined} doc
   * @param {string} selector
   * @returns {Array<Element>}
   */
  function safeQueryAll(doc, selector) {
    if (!doc || typeof doc.querySelectorAll !== 'function') {
      return [];
    }
    try {
      return Array.from(doc.querySelectorAll(selector));
    } catch {
      return [];
    }
  }

  /**
   * Safely extract text content from an element.
   * @param {Element|null|undefined} el
   * @returns {string}
   */
  function getElText(el) {
    if (!el) return '';
    return String(el.textContent || el.innerText || '').trim();
  }

  /**
   * Safely extract attribute value from an element.
   * @param {Element|null|undefined} el
   * @param {string} attr
   * @returns {string}
   */
  function getElAttr(el, attr) {
    if (!el) return '';
    if (typeof el.getAttribute === 'function') {
      return String(el.getAttribute(attr) || '');
    }
    return String(el[attr] || '');
  }

  /**
   * Ordered list of OJ problem URL/DOM resolution rules.
   */
  const OJ_RULES = [
    {
      name: 'Codeforces',
      hosts: [
        'codeforces.com',
        'codeforc.es',
        'codeforces.ml',
        'mirror.codeforces.com',
        'm1.codeforces.com',
        'm2.codeforces.com',
        'm3.codeforces.com',
      ],
      resolve(urlObj) {
        const path = urlObj.pathname;
        let m = path.match(/^\/problemset\/problem\/(\d+)\/([A-Za-z0-9]+)\/?$/);
        if (m) {
          return { oj: 'CodeForces', problemId: `${m[1]}${m[2].toUpperCase()}` };
        }
        m = path.match(/^\/contest\/(\d+)\/problem\/([A-Za-z0-9]+)\/?$/);
        if (m) {
          return { oj: 'CodeForces', problemId: `${m[1]}${m[2].toUpperCase()}` };
        }
        m = path.match(/^\/gym\/(\d+)\/problem\/([A-Za-z0-9]+)\/?$/);
        if (m) {
          return { oj: 'Gym', problemId: `${m[1]}${m[2].toUpperCase()}` };
        }
        m = path.match(/^\/problemset\/gymProblem\/(\d+)\/([A-Za-z0-9]+)\/?$/);
        if (m) {
          return { oj: 'Gym', problemId: `${m[1]}${m[2].toUpperCase()}` };
        }
        m = path.match(/^\/problemsets\/acmsguru\/problem\/\d+\/(\d+)\/?$/);
        if (m) {
          return { oj: 'SGU', problemId: m[1] };
        }
        return null;
      },
    },
    {
      name: 'AtCoder',
      hosts: ['atcoder.jp'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/contests\/[^/]+\/tasks\/([^/]+)\/?$/);
        if (!m) return null;
        return { oj: 'AtCoder', problemId: m[1] };
      },
    },
    {
      name: 'Luogu',
      hosts: ['www.luogu.com.cn', 'luogu.com.cn', 'www.luogu.com', 'luogu.com'],
      needsDom: true,
      resolve(urlObj, doc) {
        const m = urlObj.pathname.match(/^\/problem\/([^/]+)\/?$/);
        if (!m) return null;
        const rawId = m[1];

        if (/^(?:P|B)\d+$/i.test(rawId)) {
          return { oj: '洛谷', problemId: rawId.toUpperCase() };
        }

        const cfMatch = rawId.match(/^CF(\d+)([A-Za-z]\d*)$/i);
        if (cfMatch) {
          const contestNum = parseInt(cfMatch[1], 10);
          const problemId = `${cfMatch[1]}${cfMatch[2].toUpperCase()}`;
          return {
            oj: contestNum >= 100000 ? 'Gym' : 'CodeForces',
            problemId,
          };
        }

        const atMatch = rawId.match(/^AT_([A-Za-z0-9_]+)$/);
        if (atMatch) {
          return { oj: 'AtCoder', problemId: atMatch[1] };
        }

        const uvaMatch = rawId.match(/^UVA(\d+)$/i);
        if (uvaMatch) {
          return { oj: 'UVA', problemId: uvaMatch[1] };
        }

        if (/^SP\d+$/i.test(rawId)) {
          const links = safeQueryAll(doc, 'a[href*="spoj.com/problems/"]');
          for (const link of links) {
            const href = getElAttr(link, 'href');
            const spojMatch = href.match(/spoj\.com\/problems\/([A-Za-z0-9_]+)/i);
            if (spojMatch && !SPOJ_CATEGORY_SLUGS.has(spojMatch[1].toLowerCase())) {
              return { oj: 'SPOJ', problemId: spojMatch[1] };
            }
          }
          return null;
        }

        return null;
      },
    },
    {
      name: 'POJ',
      hosts: ['poj.org'],
      resolve(urlObj) {
        if (!/^\/problem\/?$/.test(urlObj.pathname)) return null;
        const id = urlObj.searchParams.get('id');
        if (!id || !/^\d+$/.test(id)) return null;
        return { oj: 'POJ', problemId: id };
      },
    },
    {
      name: 'HDU',
      hosts: ['acm.hdu.edu.cn'],
      resolve(urlObj) {
        if (!/^\/showproblem\.php\/?$/.test(urlObj.pathname)) return null;
        const pid = urlObj.searchParams.get('pid');
        if (!pid || !/^\d+$/.test(pid)) return null;
        return { oj: 'HDU', problemId: pid };
      },
    },
    {
      name: 'ZOJ',
      hosts: ['acm.zju.edu.cn', 'zoj.pintia.cn'],
      needsDom: true,
      resolve(urlObj, doc) {
        if (urlObj.hostname === 'acm.zju.edu.cn') {
          const code = urlObj.searchParams.get('problemCode');
          if (code && /^\d+$/.test(code)) {
            return { oj: 'ZOJ', problemId: code };
          }
          return null;
        }

        if (urlObj.hostname === 'zoj.pintia.cn') {
          if (!/^\/problem-sets\/\d+\/exam\/problems\//.test(urlObj.pathname)) {
            return null;
          }
          const candidates = [];
          if (doc && doc.title) {
            candidates.push(String(doc.title));
          }
          for (const el of safeQueryAll(doc, 'h1, h2, h3, [class*="title"], [class*="Title"]')) {
            const text = getElText(el);
            if (text) candidates.push(text);
          }
          for (const text of candidates) {
            let m = text.match(/(?:ZOJ\s*)?(\d{4})\s*[-–—:]/);
            if (m) return { oj: 'ZOJ', problemId: m[1] };
            m = text.match(/^(\d{4})\b/);
            if (m) return { oj: 'ZOJ', problemId: m[1] };
          }
          return null;
        }

        return null;
      },
    },
    {
      name: 'UVA',
      hosts: ['onlinejudge.org', 'uva.onlinejudge.org'],
      needsDom: true,
      resolve(urlObj, doc) {
        const extMatch = urlObj.pathname.match(/^\/external\/\d+\/(\d+)\.(?:pdf|html)$/i);
        if (extMatch) {
          return { oj: 'UVA', problemId: extMatch[1] };
        }

        const page = urlObj.searchParams.get('page');
        if (page === 'show_problem') {
          const mediaEls = safeQueryAll(
            doc,
            'a[href*="/external/"], iframe[src*="/external/"], embed[src*="/external/"]'
          );
          for (const el of mediaEls) {
            const target = getElAttr(el, 'href') || getElAttr(el, 'src');
            const m = target.match(/\/external\/\d+\/(\d+)\.(?:pdf|html)/i);
            if (m) {
              return { oj: 'UVA', problemId: m[1] };
            }
          }

          for (const el of safeQueryAll(doc, 'h3, h2, .componentheading, .contentheading')) {
            const text = getElText(el);
            const m = text.match(/^\s*(\d{3,5})\s*-/);
            if (m) {
              return { oj: 'UVA', problemId: m[1] };
            }
          }
        }

        return null;
      },
    },
    {
      name: 'SPOJ',
      hosts: ['www.spoj.com', 'spoj.com'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/problems\/([A-Za-z0-9_]+)\/?$/);
        if (!m) return null;
        if (SPOJ_CATEGORY_SLUGS.has(m[1].toLowerCase())) return null;
        return { oj: 'SPOJ', problemId: m[1] };
      },
    },
    {
      name: 'QOJ',
      hosts: ['qoj.ac'],
      resolve(urlObj) {
        let m = urlObj.pathname.match(/^\/problem\/(\d+)\/?$/);
        if (m) return { oj: 'QOJ', problemId: m[1] };
        m = urlObj.pathname.match(/^\/contest\/\d+\/problem\/(\d+)\/?$/);
        if (m) return { oj: 'QOJ', problemId: m[1] };
        return null;
      },
    },
    {
      name: 'LibreOJ',
      hosts: ['loj.ac'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/(?:p|problem)\/(\d+)\/?$/);
        if (!m) return null;
        return { oj: 'LibreOJ', problemId: m[1] };
      },
    },
    {
      name: 'UniversalOJ',
      hosts: ['uoj.ac'],
      resolve(urlObj) {
        let m = urlObj.pathname.match(/^\/problem\/(\d+)\/?$/);
        if (m) return { oj: 'UniversalOJ', problemId: m[1] };
        m = urlObj.pathname.match(/^\/contest\/\d+\/problem\/(\d+)\/?$/);
        if (m) return { oj: 'UniversalOJ', problemId: m[1] };
        return null;
      },
    },
    {
      name: 'CSES',
      hosts: ['cses.fi'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/problemset\/task\/(\d+)\/?$/);
        if (!m) return null;
        return { oj: 'CSES', problemId: m[1] };
      },
    },
    {
      name: 'CodeChef',
      hosts: ['www.codechef.com', 'codechef.com'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/(?:.+\/)?problems\/([A-Za-z0-9_]+)\/?$/);
        if (!m) return null;
        if (CODECHEF_RESERVED_SLUGS.has(m[1].toLowerCase())) return null;
        return { oj: 'CodeChef', problemId: m[1] };
      },
    },
    {
      name: 'Timus',
      hosts: ['acm.timus.ru', 'timus.online'],
      resolve(urlObj) {
        if (!/^\/problem\.aspx\/?$/i.test(urlObj.pathname)) return null;
        const num = urlObj.searchParams.get('num');
        if (!num || !/^\d+$/.test(num)) return null;
        return { oj: 'Ural', problemId: num };
      },
    },
    {
      name: 'Kattis',
      hosts: (host) => host === 'kattis.com' || host.endsWith('.kattis.com'),
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/(?:contests\/[^/]+\/)?problems\/([a-z0-9_.-]+)\/?$/);
        if (!m) return null;
        return { oj: 'Kattis', problemId: m[1] };
      },
    },
    {
      name: 'Aizu',
      hosts: ['onlinejudge.u-aizu.ac.jp', 'judge.u-aizu.ac.jp'],
      resolve(urlObj) {
        if (urlObj.hostname === 'judge.u-aizu.ac.jp') {
          if (!/^\/onlinejudge\/description\.jsp\/?$/.test(urlObj.pathname)) return null;
          const id = urlObj.searchParams.get('id');
          if (!id || !/^[A-Za-z0-9_]+$/.test(id)) return null;
          return { oj: 'Aizu', problemId: id };
        }

        let m = urlObj.pathname.match(/^\/problems\/([A-Za-z0-9_]+)\/?$/);
        if (m) return { oj: 'Aizu', problemId: m[1] };
        m = urlObj.pathname.match(/^\/courses\/lesson\/\d+\/[^/]+\/[^/]+\/([A-Za-z0-9_]+)\/?$/);
        if (m) return { oj: 'Aizu', problemId: m[1] };
        m = urlObj.pathname.match(/^\/challenges\/sources\/[^/]+\/[^/]+\/([A-Za-z0-9_]+)\/?$/);
        if (m) return { oj: 'Aizu', problemId: m[1] };
        return null;
      },
    },
    {
      name: 'DMOJ',
      hosts: ['dmoj.ca'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/problem\/([A-Za-z0-9_]+)\/?$/);
        if (!m) return null;
        return { oj: 'DMOJ', problemId: m[1] };
      },
    },
    {
      name: 'LightOJ',
      hosts: ['lightoj.com'],
      needsDom: true,
      resolve(urlObj, doc) {
        const m = urlObj.pathname.match(/^\/problem\/([^/]+)\/?$/);
        if (!m) return null;
        const segment = m[1];
        const numMatch = segment.match(/^(?:loj-)?(\d+)$/i);
        if (numMatch) {
          return { oj: 'LightOJ', problemId: numMatch[1] };
        }

        const candidates = [];
        if (doc && doc.title) candidates.push(String(doc.title));
        for (const el of safeQueryAll(doc, 'h1, h2, h3, nav, [class*="breadcrumb"], [class*="title"]')) {
          const text = getElText(el);
          if (text) candidates.push(text);
        }
        if (doc && doc.body) {
          const bodyText = getElText(doc.body);
          if (bodyText) candidates.push(bodyText.slice(0, 1000));
        }

        for (const text of candidates) {
          const lojMatch = text.match(/\bLOJ-(\d{4})\b/i);
          if (lojMatch) {
            return { oj: 'LightOJ', problemId: lojMatch[1] };
          }
        }
        return null;
      },
    },
    {
      name: 'EOJ',
      hosts: ['acm.ecnu.edu.cn'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/problem\/(\d+)\/?$/);
        if (!m) return null;
        return { oj: 'EOJ', problemId: m[1] };
      },
    },
    {
      name: 'OpenJudge',
      hosts: ['bailian.openjudge.cn', 'poj.openjudge.cn'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/practice\/(\d+)\/?$/);
        if (!m) return null;
        const oj = urlObj.hostname === 'bailian.openjudge.cn' ? 'OpenJ_Bailian' : 'OpenJ_POJ';
        return { oj, problemId: m[1] };
      },
    },
    {
      name: 'HYSBZ',
      hosts: ['darkbzoj.cc', 'hydro.ac'],
      resolve(urlObj) {
        if (urlObj.hostname === 'darkbzoj.cc') {
          const m = urlObj.pathname.match(/^\/problem\/(\d+)\/?$/);
          if (!m) return null;
          return { oj: 'HYSBZ', problemId: m[1] };
        }
        if (urlObj.hostname === 'hydro.ac') {
          const m = urlObj.pathname.match(/^\/d\/bzoj\/p\/(\d+)\/?$/);
          if (!m) return null;
          return { oj: 'HYSBZ', problemId: m[1] };
        }
        return null;
      },
    },
    {
      name: 'TopCoder',
      hosts: ['community.topcoder.com', 'archive.topcoder.com'],
      resolve(urlObj) {
        if (!/^\/stat\/?$/.test(urlObj.pathname)) return null;
        if (urlObj.searchParams.get('c') !== 'problem_statement') return null;
        const pm = urlObj.searchParams.get('pm');
        if (!pm || !/^\d+$/.test(pm)) return null;
        return { oj: 'TopCoder', problemId: pm };
      },
    },
    {
      name: '51Nod',
      hosts: ['www.51nod.com', '51nod.com'],
      resolve(urlObj) {
        if (!/^\/Challenge\/Problem\.html\/?$/i.test(urlObj.pathname)) return null;
        const hash = urlObj.hash || '';
        const m = hash.match(/problemId=(\d+)/i);
        if (!m) return null;
        return { oj: '51Nod', problemId: m[1] };
      },
    },
    {
      name: 'HackerRank',
      hosts: ['www.hackerrank.com', 'hackerrank.com'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/challenges\/([a-z0-9-]+)(?:\/problem)?\/?$/i);
        if (!m) return null;
        return { oj: 'HackerRank', problemId: m[1].toLowerCase() };
      },
    },
    {
      name: 'EOlymp',
      hosts: ['www.eolymp.com', 'eolymp.com', 'basecamp.eolymp.com'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/(?:[a-z]{2}\/)?problems\/(\d+)\/?$/);
        if (!m) return null;
        return { oj: 'EOlymp', problemId: m[1] };
      },
    },
    {
      name: 'Yosupo',
      hosts: ['judge.yosupo.jp'],
      resolve(urlObj) {
        const m = urlObj.pathname.match(/^\/problem\/([a-z0-9_]+)\/?$/i);
        if (!m) return null;
        return { oj: 'Yosupo', problemId: m[1] };
      },
    },
  ];

  /**
   * Check whether a rule applies to a given hostname.
   * @param {object} rule
   * @param {string} hostname
   * @returns {boolean}
   */
  function matchRuleHost(rule, hostname) {
    if (typeof rule.hosts === 'function') {
      return Boolean(rule.hosts(hostname));
    }
    return Array.isArray(rule.hosts) && rule.hosts.includes(hostname);
  }

  /**
   * Find the matching OJ rule for a hostname.
   * @param {string} hostname
   * @returns {object|null}
   */
  function findRuleForHost(hostname) {
    const lowerHost = String(hostname || '').toLowerCase();
    for (const rule of OJ_RULES) {
      if (matchRuleHost(rule, lowerHost)) {
        return rule;
      }
    }
    return null;
  }

  /**
   * Resolve a problem URL (and optional DOM document) to a VJudge target descriptor.
   * @param {string} urlString
   * @param {Document|null} [doc=null]
   * @param {string} [baseUrl='https://vjudge.net']
   * @returns {{oj: string, problemId: string, code: string, url: string, ruleName: string}|null}
   */
  function resolveVJudgeTarget(urlString, doc = null, baseUrl = 'https://vjudge.net') {
    let urlObj;
    try {
      urlObj = new URL(urlString);
    } catch {
      return null;
    }

    const rule = findRuleForHost(urlObj.hostname);
    if (!rule) return null;

    const result = rule.resolve(urlObj, doc);
    if (!result || !result.oj || !result.problemId) return null;

    const code = `${result.oj}-${result.problemId}`;
    return {
      oj: result.oj,
      problemId: result.problemId,
      code,
      url: buildVJudgeUrl(result.oj, result.problemId, baseUrl),
      ruleName: rule.name,
    };
  }

  // Export pure helpers when loaded in Node.js for unit testing
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      OJ_RULES,
      VJUDGE_MIRRORS,
      buildVJudgeUrl,
      resolveVJudgeTarget,
    };
    return;
  }

  // ---------------------------------------------------------------------------
  // Browser / Tampermonkey UI & Runtime
  // ---------------------------------------------------------------------------
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const STORAGE_KEYS = {
    MIRROR: 'vjudge_mirror',
    OPEN_NEW_TAB: 'open_new_tab',
    BTN_POS: 'btn_pos',
  };

  function gmGet(key, fallback) {
    try {
      if (typeof GM_getValue === 'function') {
        const val = GM_getValue(key, fallback);
        return val === undefined ? fallback : val;
      }
    } catch {
      // ignore storage errors
    }
    return fallback;
  }

  function gmSet(key, value) {
    try {
      if (typeof GM_setValue === 'function') {
        GM_setValue(key, value);
      }
    } catch {
      // ignore storage errors
    }
  }

  function getMirror() {
    const mirror = gmGet(STORAGE_KEYS.MIRROR, VJUDGE_MIRRORS[0]);
    return VJUDGE_MIRRORS.includes(mirror) ? mirror : VJUDGE_MIRRORS[0];
  }

  function getOpenNewTab() {
    return Boolean(gmGet(STORAGE_KEYS.OPEN_NEW_TAB, true));
  }

  function getSavedPos() {
    const pos = gmGet(STORAGE_KEYS.BTN_POS, null);
    if (
      pos &&
      typeof pos.left === 'number' &&
      typeof pos.top === 'number' &&
      Number.isFinite(pos.left) &&
      Number.isFinite(pos.top)
    ) {
      return pos;
    }
    return null;
  }

  function openVJudgeUrl(url) {
    if (!url) return;
    if (getOpenNewTab()) {
      if (typeof GM_openInTab === 'function') {
        GM_openInTab(url, { active: true, insert: true });
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    } else {
      window.location.assign(url);
    }
  }

  const HOST_ID = 'all-to-vjudge-host';
  let currentTarget = null;
  let hostEl = null;
  let shadowRoot = null;
  let pillEl = null;
  let jumpBtnEl = null;
  let codeSpanEl = null;
  let copyBtnEl = null;
  let copyFeedbackTimer = null;
  let menuCommandIds = [];
  let domObserver = null;
  let observeTimer = null;
  let lastCheckedUrl = '';

  const SHADOW_STYLES = `
    :host {
      all: initial;
      position: fixed;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    }
    .vj-pill {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      height: 36px;
      padding: 3px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.94);
      color: #1e293b;
      border: 1px solid rgba(15, 23, 42, 0.12);
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.08);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      user-select: none;
      touch-action: none;
      transition: transform 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease;
    }
    .vj-pill:hover {
      box-shadow: 0 10px 26px rgba(15, 23, 42, 0.18), 0 3px 8px rgba(15, 23, 42, 0.1);
    }
    .vj-pill.dragging {
      opacity: 0.88;
      transform: scale(1.03);
      cursor: grabbing;
    }
    .vj-jump {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 28px;
      padding: 0 10px 0 4px;
      border: none;
      border-radius: 9999px;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      line-height: 1;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s ease;
    }
    .vj-jump:hover {
      background: rgba(37, 99, 235, 0.08);
    }
    .vj-jump:active {
      background: rgba(37, 99, 235, 0.14);
    }
    .vj-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 9999px;
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      color: #ffffff;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.2px;
      flex-shrink: 0;
    }
    .vj-code {
      max-width: 190px;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .vj-copy {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      padding: 0;
      border: none;
      border-radius: 9999px;
      background: transparent;
      color: #64748b;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .vj-copy:hover {
      background: rgba(15, 23, 42, 0.07);
      color: #0f172a;
    }
    .vj-copy.copied {
      color: #16a34a;
      background: rgba(22, 163, 74, 0.12);
    }
    .vj-copy svg {
      width: 14px;
      height: 14px;
      display: block;
    }
    @media (prefers-color-scheme: dark) {
      .vj-pill {
        background: rgba(24, 24, 27, 0.92);
        color: #f4f4f5;
        border-color: rgba(255, 255, 255, 0.14);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
      }
      .vj-jump:hover {
        background: rgba(59, 130, 246, 0.18);
      }
      .vj-copy {
        color: #a1a1aa;
      }
      .vj-copy:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #ffffff;
      }
      .vj-copy.copied {
        color: #4ade80;
        background: rgba(74, 222, 128, 0.16);
      }
    }
  `;

  const COPY_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';

  const CHECK_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

  function applyHostPosition(pos) {
    if (!hostEl) return;
    if (pos) {
      const rect = hostEl.getBoundingClientRect();
      const width = rect.width || 180;
      const height = rect.height || 36;
      const maxLeft = Math.max(8, window.innerWidth - width - 8);
      const maxTop = Math.max(8, window.innerHeight - height - 8);
      const left = Math.min(Math.max(8, pos.left), maxLeft);
      const top = Math.min(Math.max(8, pos.top), maxTop);
      hostEl.style.left = `${left}px`;
      hostEl.style.top = `${top}px`;
      hostEl.style.right = 'auto';
      hostEl.style.bottom = 'auto';
    } else {
      hostEl.style.left = 'auto';
      hostEl.style.top = 'auto';
      hostEl.style.right = '24px';
      hostEl.style.bottom = '24px';
    }
  }

  function clampHostToViewport() {
    if (!hostEl) return;
    const saved = getSavedPos();
    if (saved) {
      applyHostPosition(saved);
    }
  }

  function copyProblemCode() {
    if (!currentTarget) return;
    const text = currentTarget.code;
    const showCopied = () => {
      if (!copyBtnEl) return;
      copyBtnEl.classList.add('copied');
      copyBtnEl.innerHTML = CHECK_ICON_SVG;
      copyBtnEl.title = `已复制 ${text}`;
      clearTimeout(copyFeedbackTimer);
      copyFeedbackTimer = setTimeout(() => {
        if (!copyBtnEl) return;
        copyBtnEl.classList.remove('copied');
        copyBtnEl.innerHTML = COPY_ICON_SVG;
        copyBtnEl.title = `复制题号 ${text}`;
      }, 1400);
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(showCopied).catch(() => {
        fallbackCopyText(text);
        showCopied();
      });
    } else {
      fallbackCopyText(text);
      showCopied();
    }
  }

  function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
    } catch {
      // ignore copy fallback errors
    }
    textarea.remove();
  }

  function ensureUI() {
    if (hostEl && document.body && document.body.contains(hostEl)) {
      return;
    }
    if (!document.body) return;

    const existing = document.getElementById(HOST_ID);
    if (existing) {
      existing.remove();
    }

    hostEl = document.createElement('div');
    hostEl.id = HOST_ID;
    shadowRoot = hostEl.attachShadow({ mode: 'open' });

    const styleEl = document.createElement('style');
    styleEl.textContent = SHADOW_STYLES;

    pillEl = document.createElement('div');
    pillEl.className = 'vj-pill';

    jumpBtnEl = document.createElement('button');
    jumpBtnEl.type = 'button';
    jumpBtnEl.className = 'vj-jump';

    const badgeEl = document.createElement('span');
    badgeEl.className = 'vj-badge';
    badgeEl.textContent = 'VJ';

    codeSpanEl = document.createElement('span');
    codeSpanEl.className = 'vj-code';

    jumpBtnEl.appendChild(badgeEl);
    jumpBtnEl.appendChild(codeSpanEl);

    copyBtnEl = document.createElement('button');
    copyBtnEl.type = 'button';
    copyBtnEl.className = 'vj-copy';
    copyBtnEl.innerHTML = COPY_ICON_SVG;

    pillEl.appendChild(jumpBtnEl);
    pillEl.appendChild(copyBtnEl);
    shadowRoot.appendChild(styleEl);
    shadowRoot.appendChild(pillEl);
    document.body.appendChild(hostEl);

    applyHostPosition(getSavedPos());

    // Drag & click handling with 5px drag threshold
    let pointerActive = false;
    let dragged = false;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;

    pillEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      pointerActive = true;
      dragged = false;
      startX = e.clientX;
      startY = e.clientY;
      const rect = hostEl.getBoundingClientRect();
      originLeft = rect.left;
      originTop = rect.top;
    });

    window.addEventListener('pointermove', (e) => {
      if (!pointerActive) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragged && Math.hypot(dx, dy) > 5) {
        dragged = true;
        pillEl.classList.add('dragging');
      }
      if (dragged) {
        applyHostPosition({ left: originLeft + dx, top: originTop + dy });
      }
    });

    window.addEventListener('pointerup', () => {
      if (!pointerActive) return;
      pointerActive = false;
      if (dragged) {
        pillEl.classList.remove('dragging');
        const rect = hostEl.getBoundingClientRect();
        gmSet(STORAGE_KEYS.BTN_POS, { left: Math.round(rect.left), top: Math.round(rect.top) });
        setTimeout(() => {
          dragged = false;
        }, 0);
      }
    });

    jumpBtnEl.addEventListener('click', (e) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (currentTarget) {
        openVJudgeUrl(currentTarget.url);
      }
    });

    copyBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (dragged) {
        e.preventDefault();
        return;
      }
      copyProblemCode();
    });
  }

  function removeUI() {
    if (hostEl) {
      hostEl.remove();
      hostEl = null;
      shadowRoot = null;
      pillEl = null;
      jumpBtnEl = null;
      codeSpanEl = null;
      copyBtnEl = null;
    }
  }

  function renderUI() {
    if (!currentTarget) {
      removeUI();
      return;
    }
    ensureUI();
    if (!hostEl) return;
    codeSpanEl.textContent = currentTarget.code;
    jumpBtnEl.title = `跳转到 ${currentTarget.url} (快捷键 Alt+V)`;
    if (!copyBtnEl.classList.contains('copied')) {
      copyBtnEl.title = `复制题号 ${currentTarget.code}`;
    }
    clampHostToViewport();
  }

  function registerMenuCommands() {
    if (typeof GM_registerMenuCommand !== 'function') return;

    if (typeof GM_unregisterMenuCommand === 'function') {
      for (const id of menuCommandIds) {
        try {
          GM_unregisterMenuCommand(id);
        } catch {
          // ignore
        }
      }
    }
    menuCommandIds = [];

    const mirror = getMirror();
    const nextMirror = mirror === VJUDGE_MIRRORS[0] ? VJUDGE_MIRRORS[1] : VJUDGE_MIRRORS[0];
    const openNewTab = getOpenNewTab();

    const addCmd = (title, fn) => {
      const id = GM_registerMenuCommand(title, fn);
      if (id !== undefined) menuCommandIds.push(id);
    };

    if (currentTarget) {
      addCmd(`跳转到 ${currentTarget.code} (Alt+V)`, () => {
        openVJudgeUrl(currentTarget.url);
      });
    }

    addCmd(`切换镜像站：当前 ${mirror.replace('https://', '')} → ${nextMirror.replace('https://', '')}`, () => {
      gmSet(STORAGE_KEYS.MIRROR, nextMirror);
      refreshState();
      registerMenuCommands();
    });

    addCmd(`打开方式：当前${openNewTab ? '新标签页' : '当前页'}`, () => {
      gmSet(STORAGE_KEYS.OPEN_NEW_TAB, !openNewTab);
      registerMenuCommands();
    });

    addCmd('重置悬浮按钮位置', () => {
      gmSet(STORAGE_KEYS.BTN_POS, null);
      if (hostEl) applyHostPosition(null);
    });
  }

  function stopDomObserver() {
    if (domObserver) {
      domObserver.disconnect();
      domObserver = null;
    }
  }

  function startDomObserverIfNeeded(urlString) {
    let urlObj;
    try {
      urlObj = new URL(urlString);
    } catch {
      stopDomObserver();
      return;
    }

    const rule = findRuleForHost(urlObj.hostname);
    if (!rule || !rule.needsDom || currentTarget) {
      stopDomObserver();
      return;
    }

    if (domObserver || !document.body || typeof MutationObserver !== 'function') {
      return;
    }

    domObserver = new MutationObserver(() => {
      clearTimeout(observeTimer);
      observeTimer = setTimeout(() => {
        refreshState();
      }, 180);
    });

    domObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  function refreshState() {
    const href = window.location.href;
    const prevCode = currentTarget ? currentTarget.code : null;
    const prevUrl = currentTarget ? currentTarget.url : null;
    const urlChanged = href !== lastCheckedUrl;
    lastCheckedUrl = href;

    currentTarget = resolveVJudgeTarget(href, document, getMirror());
    renderUI();
    startDomObserverIfNeeded(href);

    const nextCode = currentTarget ? currentTarget.code : null;
    const nextUrl = currentTarget ? currentTarget.url : null;
    if (urlChanged || prevCode !== nextCode || prevUrl !== nextUrl) {
      registerMenuCommands();
    }
  }

  function isEditableElement(el) {
    if (!el) return false;
    const tag = el.tagName ? el.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return Boolean(el.isContentEditable);
  }

  function hookHistoryNavigation() {
    const notifyRouteChange = () => {
      setTimeout(refreshState, 50);
    };

    const rawPushState = history.pushState;
    history.pushState = function (...args) {
      const ret = rawPushState.apply(this, args);
      notifyRouteChange();
      return ret;
    };

    const rawReplaceState = history.replaceState;
    history.replaceState = function (...args) {
      const ret = rawReplaceState.apply(this, args);
      notifyRouteChange();
      return ret;
    };

    window.addEventListener('popstate', notifyRouteChange);
    window.addEventListener('hashchange', notifyRouteChange);
  }

  function initBrowser() {
    refreshState();
    hookHistoryNavigation();
    window.addEventListener('resize', clampHostToViewport);

    window.addEventListener('keydown', (e) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key.toLowerCase() === 'v') {
        if (isEditableElement(document.activeElement)) return;
        if (currentTarget) {
          e.preventDefault();
          openVJudgeUrl(currentTarget.url);
        }
      }
    });
  }

  initBrowser();
})();
