const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  OJ_RULES,
  VJUDGE_MIRRORS,
  buildVJudgeUrl,
  resolveVJudgeTarget,
} = require('../all-to-vjudge.user.js');

/**
 * Create a minimal mock Document object for DOM-assisted rules.
 * @param {{ title?: string, bodyText?: string, selectors?: Record<string, Array<object>> }} opts
 */
function createMockDoc({ title = '', bodyText = '', selectors = {} } = {}) {
  return {
    title,
    body: bodyText ? { textContent: bodyText } : null,
    querySelectorAll(selector) {
      if (Object.prototype.hasOwnProperty.call(selectors, selector)) {
        return selectors[selector];
      }
      for (const [key, value] of Object.entries(selectors)) {
        const parts = key.split(',').map((s) => s.trim());
        const reqParts = selector.split(',').map((s) => s.trim());
        if (reqParts.some((p) => parts.includes(p))) {
          return value;
        }
      }
      return [];
    },
  };
}

function makeEl({ textContent = '', attrs = {} } = {}) {
  return {
    textContent,
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
  };
}

test('buildVJudgeUrl generates canonical URLs and normalizes trailing slashes', () => {
  assert.equal(
    buildVJudgeUrl('CodeForces', '1900A'),
    'https://vjudge.net/problem/CodeForces-1900A'
  );
  assert.equal(
    buildVJudgeUrl('AtCoder', 'abc300_a', 'https://vjudge.net.cn/'),
    'https://vjudge.net.cn/problem/AtCoder-abc300_a'
  );
  assert.equal(
    buildVJudgeUrl('洛谷', 'P4779'),
    'https://vjudge.net/problem/%E6%B4%9B%E8%B0%B7-P4779'
  );
  assert.deepEqual(VJUDGE_MIRRORS, ['https://vjudge.net', 'https://vjudge.net.cn']);
});

test('Codeforces, Gym, and SGU rules', () => {
  const cases = [
    ['https://codeforces.com/problemset/problem/1900/a', 'CodeForces-1900A'],
    ['https://codeforces.com/contest/1900/problem/B2/', 'CodeForces-1900B2'],
    ['https://mirror.codeforces.com/contest/4/problem/A', 'CodeForces-4A'],
    ['https://codeforc.es/problemset/problem/1/A', 'CodeForces-1A'],
    ['https://m1.codeforces.com/contest/1000/problem/C', 'CodeForces-1000C'],
    ['https://codeforces.com/gym/102951/problem/a', 'Gym-102951A'],
    ['https://codeforces.com/problemset/gymProblem/102951/B', 'Gym-102951B'],
    ['https://codeforces.com/problemsets/acmsguru/problem/99999/101', 'SGU-101'],
  ];
  for (const [url, expected] of cases) {
    const res = resolveVJudgeTarget(url);
    assert.ok(res, `Expected match for ${url}`);
    assert.equal(res.code, expected);
  }
});

test('AtCoder rules', () => {
  const res = resolveVJudgeTarget('https://atcoder.jp/contests/abc300/tasks/abc300_a');
  assert.equal(res?.code, 'AtCoder-abc300_a');
  assert.equal(
    resolveVJudgeTarget('https://atcoder.jp/contests/arc150/tasks/arc150_b/').code,
    'AtCoder-arc150_b'
  );
  assert.equal(
    resolveVJudgeTarget('https://atcoder.jp/contests/abc300/tasks/abc300_a/editorial'),
    null
  );
});

test('Luogu and RMJ smart routing', () => {
  const p4779 = resolveVJudgeTarget('https://www.luogu.com.cn/problem/P4779');
  assert.equal(p4779?.code, '洛谷-P4779');
  assert.equal(p4779?.url, 'https://vjudge.net/problem/%E6%B4%9B%E8%B0%B7-P4779');
  assert.equal(resolveVJudgeTarget('https://www.luogu.com.cn/problem/P1001')?.code, '洛谷-P1001');
  assert.equal(resolveVJudgeTarget('https://luogu.com.cn/problem/p1001')?.code, '洛谷-P1001');
  assert.equal(resolveVJudgeTarget('https://www.luogu.com/problem/B2002')?.code, '洛谷-B2002');
  assert.equal(
    resolveVJudgeTarget('https://www.luogu.com.cn/problem/CF1900a')?.code,
    'CodeForces-1900A'
  );
  assert.equal(
    resolveVJudgeTarget('https://www.luogu.com.cn/problem/CF102951A')?.code,
    'Gym-102951A'
  );
  assert.equal(
    resolveVJudgeTarget('https://www.luogu.com.cn/problem/AT_abc300_a')?.code,
    'AtCoder-abc300_a'
  );
  assert.equal(resolveVJudgeTarget('https://www.luogu.com.cn/problem/UVA100')?.code, 'UVA-100');

  // SP problem without DOM cannot determine SPOJ slug
  assert.equal(resolveVJudgeTarget('https://www.luogu.com.cn/problem/SP1'), null);

  // SP problem with DOM link to spoj.com
  const spojDoc = createMockDoc({
    selectors: {
      'a[href*="spoj.com/problems/"]': [
        makeEl({ attrs: { href: 'https://www.spoj.com/problems/TEST/' } }),
      ],
    },
  });
  assert.equal(
    resolveVJudgeTarget('https://www.luogu.com.cn/problem/SP1', spojDoc)?.code,
    'SPOJ-TEST'
  );

  // Private / user / team problems
  assert.equal(resolveVJudgeTarget('https://www.luogu.com.cn/problem/U12345'), null);
  assert.equal(resolveVJudgeTarget('https://www.luogu.com.cn/problem/T12345'), null);
});

test('POJ, HDU, Timus, OpenJudge, DarkBZOJ, Hydro BZOJ, EOJ, QOJ, LOJ, UOJ, CSES, DMOJ, Yosupo', () => {
  const cases = [
    ['http://poj.org/problem?id=1000', 'POJ-1000'],
    ['https://poj.org/problem?id=2388', 'POJ-2388'],
    ['http://acm.hdu.edu.cn/showproblem.php?pid=1001', 'HDU-1001'],
    ['https://acm.timus.ru/problem.aspx?space=1&num=1000', 'Ural-1000'],
    ['https://timus.online/problem.aspx?num=1001', 'Ural-1001'],
    ['http://bailian.openjudge.cn/practice/1000/', 'OpenJ_Bailian-1000'],
    ['https://poj.openjudge.cn/practice/1001', 'OpenJ_POJ-1001'],
    ['https://darkbzoj.cc/problem/1000', 'HYSBZ-1000'],
    ['https://hydro.ac/d/bzoj/p/1001', 'HYSBZ-1001'],
    ['https://acm.ecnu.edu.cn/problem/1000', 'EOJ-1000'],
    ['https://qoj.ac/problem/1234', 'QOJ-1234'],
    ['https://qoj.ac/contest/500/problem/2100', 'QOJ-2100'],
    ['https://loj.ac/p/100', 'LibreOJ-100'],
    ['https://loj.ac/problem/101', 'LibreOJ-101'],
    ['https://uoj.ac/problem/1', 'UniversalOJ-1'],
    ['https://uoj.ac/contest/80/problem/800', 'UniversalOJ-800'],
    ['https://cses.fi/problemset/task/1068/', 'CSES-1068'],
    ['https://dmoj.ca/problem/aplusb', 'DMOJ-aplusb'],
    ['https://judge.yosupo.jp/problem/aplusb', 'Yosupo-aplusb'],
  ];
  for (const [url, expected] of cases) {
    assert.equal(resolveVJudgeTarget(url)?.code, expected, `Failed for ${url}`);
  }
});

test('SPOJ, CodeChef, Kattis, Aizu, TopCoder, 51Nod, HackerRank, EOlymp', () => {
  const cases = [
    ['https://www.spoj.com/problems/TEST/', 'SPOJ-TEST'],
    ['https://spoj.com/problems/PRIME1', 'SPOJ-PRIME1'],
    ['https://www.codechef.com/problems/FLOW001', 'CodeChef-FLOW001'],
    ['https://www.codechef.com/START100D/problems/SURPLUS', 'CodeChef-SURPLUS'],
    ['https://open.kattis.com/problems/hello', 'Kattis-hello'],
    ['https://itu.kattis.com/contests/abc/problems/twostones', 'Kattis-twostones'],
    ['https://onlinejudge.u-aizu.ac.jp/problems/ITP1_1_A', 'Aizu-ITP1_1_A'],
    ['https://onlinejudge.u-aizu.ac.jp/courses/lesson/2/ITP1/1/ITP1_1_A', 'Aizu-ITP1_1_A'],
    ['https://onlinejudge.u-aizu.ac.jp/challenges/sources/ICPC/Prelim/1616', 'Aizu-1616'],
    ['http://judge.u-aizu.ac.jp/onlinejudge/description.jsp?id=0000', 'Aizu-0000'],
    ['https://community.topcoder.com/stat?c=problem_statement&pm=12345', 'TopCoder-12345'],
    ['https://archive.topcoder.com/stat?c=problem_statement&pm=6789', 'TopCoder-6789'],
    ['https://www.51nod.com/Challenge/Problem.html#problemId=1000', '51Nod-1000'],
    ['https://www.hackerrank.com/challenges/solve-me-first/problem', 'HackerRank-solve-me-first'],
    ['https://hackerrank.com/challenges/simple-array-sum', 'HackerRank-simple-array-sum'],
    ['https://www.eolymp.com/en/problems/1', 'EOlymp-1'],
    ['https://basecamp.eolymp.com/problems/8526', 'EOlymp-8526'],
  ];
  for (const [url, expected] of cases) {
    assert.equal(resolveVJudgeTarget(url)?.code, expected, `Failed for ${url}`);
  }
});

test('DOM-assisted resolution for UVA, LightOJ, and ZOJ', () => {
  // UVA direct PDF
  assert.equal(
    resolveVJudgeTarget('https://onlinejudge.org/external/1/100.pdf')?.code,
    'UVA-100'
  );

  // UVA show_problem via external PDF link in DOM
  const uvaPdfDoc = createMockDoc({
    selectors: {
      'a[href*="/external/"], iframe[src*="/external/"], embed[src*="/external/"]': [
        makeEl({ attrs: { href: '/external/1/100.pdf' } }),
      ],
    },
  });
  assert.equal(
    resolveVJudgeTarget(
      'https://onlinejudge.org/index.php?option=com_onlinejudge&Itemid=8&page=show_problem&problem=36',
      uvaPdfDoc
    )?.code,
    'UVA-100'
  );

  // UVA show_problem fallback via heading text
  const uvaHeadingDoc = createMockDoc({
    selectors: {
      'h3, h2, .componentheading, .contentheading': [makeEl({ textContent: '100 - The 3n + 1 problem' })],
    },
  });
  assert.equal(
    resolveVJudgeTarget(
      'https://uva.onlinejudge.org/index.php?option=com_onlinejudge&page=show_problem&problem=36',
      uvaHeadingDoc
    )?.code,
    'UVA-100'
  );

  // LightOJ numeric URL and slug URL with DOM
  assert.equal(resolveVJudgeTarget('https://lightoj.com/problem/1001')?.code, 'LightOJ-1001');
  assert.equal(resolveVJudgeTarget('https://lightoj.com/problem/loj-1001')?.code, 'LightOJ-1001');
  const lightojDoc = createMockDoc({
    title: 'Greetings from LightOJ - LOJ-1000 | LightOJ',
  });
  assert.equal(
    resolveVJudgeTarget('https://lightoj.com/problem/greetings-from-lightoj', lightojDoc)?.code,
    'LightOJ-1000'
  );

  // ZOJ legacy & PTA DOM
  assert.equal(
    resolveVJudgeTarget('http://acm.zju.edu.cn/onlinejudge/showProblem.do?problemCode=1001')?.code,
    'ZOJ-1001'
  );
  const zojPtaDoc = createMockDoc({
    title: '1001 - A + B Problem - PTA',
  });
  assert.equal(
    resolveVJudgeTarget(
      'https://zoj.pintia.cn/problem-sets/91827364500/exam/problems/type/7?problemSetProblemId=91827364501',
      zojPtaDoc
    )?.code,
    'ZOJ-1001'
  );
});

test('Negative cases return null', () => {
  const negatives = [
    'https://codeforces.com/',
    'https://codeforces.com/contest/1900/problems',
    'https://codeforces.com/contest/1900/standings',
    'https://atcoder.jp/contests/abc300/tasks',
    'https://www.luogu.com.cn/problem/list',
    'https://www.spoj.com/problems/classical/',
    'https://www.spoj.com/problems/challenge',
    'https://www.codechef.com/problems/school',
    'https://www.codechef.com/problems/easy',
    'https://poj.org/problemlist',
    'http://acm.hdu.edu.cn/listproblem.php?vol=1',
    'https://example.com/problem/1000',
    'not-a-valid-url',
  ];
  for (const url of negatives) {
    assert.equal(resolveVJudgeTarget(url), null, `Expected null for ${url}`);
  }
});

test('All @match metadata rules cover all rule hosts and test URLs', () => {
  const scriptSrc = fs.readFileSync(path.join(__dirname, '..', 'all-to-vjudge.user.js'), 'utf8');
  const matchLines = [...scriptSrc.matchAll(/^\/\/\s*@match\s+(\S+)/gm)].map((m) => m[1]);
  assert.ok(matchLines.length >= 26, 'Expected at least 26 @match directives');

  function matchesTampermonkeyPattern(urlStr, pattern) {
    const m = pattern.match(/^(\*|https?):\/\/([^/]+)(\/.*)$/);
    if (!m) return false;
    const [, schemePat, hostPat, pathPat] = m;
    const u = new URL(urlStr);
    if (schemePat !== '*' && u.protocol !== `${schemePat}:`) return false;
    if (hostPat.startsWith('*.')) {
      const suffix = hostPat.slice(2);
      if (u.hostname !== suffix && !u.hostname.endsWith(`.${suffix}`)) return false;
    } else if (u.hostname !== hostPat) {
      return false;
    }
    const pathRegex = new RegExp(
      '^' + pathPat.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'
    );
    return pathRegex.test(u.pathname + u.search);
  }

  const sampleUrls = [
    'https://codeforces.com/problemset/problem/4/A',
    'https://codeforc.es/problemset/problem/1/A',
    'https://codeforces.ml/problemset/problem/1/A',
    'https://mirror.codeforces.com/contest/4/problem/A',
    'https://m1.codeforces.com/contest/4/problem/A',
    'https://m2.codeforces.com/contest/4/problem/A',
    'https://m3.codeforces.com/contest/4/problem/A',
    'https://atcoder.jp/contests/abc300/tasks/abc300_a',
    'https://www.luogu.com.cn/problem/P1001',
    'https://luogu.com.cn/problem/P1001',
    'https://www.luogu.com/problem/P1001',
    'https://luogu.com/problem/P1001',
    'http://poj.org/problem?id=1000',
    'https://poj.org/problem?id=1000',
    'http://acm.hdu.edu.cn/showproblem.php?pid=1000',
    'https://acm.hdu.edu.cn/showproblem.php?pid=1000',
    'https://zoj.pintia.cn/problem-sets/91827364500/exam/problems/type/7?problemSetProblemId=91827364501',
    'http://acm.zju.edu.cn/onlinejudge/showProblem.do?problemCode=1001',
    'https://acm.zju.edu.cn/onlinejudge/showProblem.do?problemCode=1001',
    'https://onlinejudge.org/external/1/100.pdf',
    'http://onlinejudge.org/external/1/100.pdf',
    'https://uva.onlinejudge.org/index.php?option=com_onlinejudge&page=show_problem&problem=36',
    'https://www.spoj.com/problems/TEST/',
    'https://spoj.com/problems/TEST/',
    'https://qoj.ac/problem/1000',
    'https://loj.ac/p/1',
    'https://uoj.ac/problem/1',
    'https://cses.fi/problemset/task/1068',
    'https://www.codechef.com/problems/FLOW001',
    'https://codechef.com/problems/FLOW001',
    'https://acm.timus.ru/problem.aspx?num=1000',
    'http://acm.timus.ru/problem.aspx?num=1000',
    'https://timus.online/problem.aspx?num=1000',
    'https://open.kattis.com/problems/hello',
    'https://onlinejudge.u-aizu.ac.jp/problems/ITP1_1_A',
    'https://judge.u-aizu.ac.jp/onlinejudge/description.jsp?id=0000',
    'http://judge.u-aizu.ac.jp/onlinejudge/description.jsp?id=0000',
    'https://dmoj.ca/problem/aplusb',
    'https://lightoj.com/problem/1001',
    'https://acm.ecnu.edu.cn/problem/1000',
    'http://bailian.openjudge.cn/practice/1000/',
    'https://bailian.openjudge.cn/practice/1000/',
    'http://poj.openjudge.cn/practice/1001/',
    'https://poj.openjudge.cn/practice/1001/',
    'https://darkbzoj.cc/problem/1000',
    'https://hydro.ac/d/bzoj/p/1000',
    'https://community.topcoder.com/stat?c=problem_statement&pm=12345',
    'https://archive.topcoder.com/stat?c=problem_statement&pm=12345',
    'https://www.51nod.com/Challenge/Problem.html#problemId=1000',
    'https://51nod.com/Challenge/Problem.html#problemId=1000',
    'https://www.hackerrank.com/challenges/solve-me-first/problem',
    'https://hackerrank.com/challenges/solve-me-first/problem',
    'https://www.eolymp.com/en/problems/1',
    'https://eolymp.com/en/problems/1',
    'https://basecamp.eolymp.com/problems/1',
    'https://judge.yosupo.jp/problem/aplusb',
  ];

  for (const url of sampleUrls) {
    const covered = matchLines.some((pattern) => matchesTampermonkeyPattern(url, pattern));
    assert.ok(covered, `URL ${url} is not covered by any @match rule`);
  }

  assert.equal(OJ_RULES.length, 26);
});
