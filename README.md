# All to VJudge

一个用于从各类 Online Judge（OJ）题目页一键跳转到 [VJudge](https://vjudge.net/) 对应题目的 Tampermonkey / Violentmonkey 用户脚本。

## 功能特性

- **覆盖 26 个主流 OJ 平台**：支持 Codeforces（含 Gym / acm.sgu.ru / 常见镜像站）、AtCoder、洛谷、POJ、HDU、ZOJ、UVA、SPOJ、QOJ、LibreOJ、UniversalOJ、CSES、CodeChef、Timus (Ural)、Kattis、Aizu (AOJ)、DMOJ、LightOJ、EOJ、OpenJudge（百练 / POJ）、DarkBZOJ / Hydro BZOJ、TopCoder、51Nod、HackerRank、EOlymp、Yosupo (Library Checker)。
- **洛谷 RMJ 智能直连**：自动识别洛谷上的 `P/B` 题库及 RMJ 题目（`CF` 含 Gym 区分、`AT_`、`UVA`、`SP` 需读取页面 SPOJ 原题链接），自动跳过 `U`/`T` 等私有题。
- **Shadow DOM 悬浮胶囊按钮**：样式完全隔离、自动适配明暗主题，不污染原网页布局。
- **便捷交互**：
  - 点击主按钮跳转 VJudge 对应题目；
  - 点击右侧复制图标一键复制 VJudge 题号（如 `CodeForces-1900A`）；
  - 支持鼠标拖拽调整悬浮按钮位置，位置自动持久化保存并随窗口缩放自动限制在视口内；
  - 支持快捷键 `Alt + V` 快速跳转（输入框聚焦时自动忽略）。
- **SPA 与动态 DOM 适配**：监听 `pushState` / `replaceState` / `popstate` / `hashchange`，并对需要 DOM 辅助解析的站点（如 UVA、LightOJ、ZOJ-PTA、洛谷 SP）提供轻量级防抖 `MutationObserver`。
- **油猴菜单配置**：
  - 切换 VJudge 镜像站（`vjudge.net` ↔ `vjudge.net.cn`）
  - 切换打开方式（新标签页 / 当前页）
  - 一键跳转当前识别的题目
  - 重置悬浮按钮位置

## 安装方法

1. 在浏览器中安装用户脚本管理器（推荐 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)）。
2. 打开本仓库中的 [`all-to-vjudge.user.js`](./all-to-vjudge.user.js)，将脚本内容导入或新建安装到 Tampermonkey 中并保存启用。
3. 访问任意受支持的 OJ 题目页，页面右下角即会出现 `VJ` 悬浮胶囊按钮。

## 支持的 OJ 平台一览

| 平台 | 示例题目 URL | 映射 VJudge 题号 |
| :--- | :--- | :--- |
| **Codeforces** | `https://codeforces.com/problemset/problem/1900/A` | `CodeForces-1900A` |
| **Codeforces Gym / SGU** | `https://codeforces.com/gym/102951/problem/A`<br>`https://codeforces.com/problemsets/acmsguru/problem/99999/101` | `Gym-102951A`<br>`SGU-101` |
| **AtCoder** | `https://atcoder.jp/contests/abc300/tasks/abc300_a` | `AtCoder-abc300_a` |
| **洛谷 (Luogu)** | `https://www.luogu.com.cn/problem/P1001`<br>`https://www.luogu.com.cn/problem/CF1900A`<br>`https://www.luogu.com.cn/problem/AT_abc300_a` | `Luogu-P1001`<br>`CodeForces-1900A`<br>`AtCoder-abc300_a` |
| **POJ** | `http://poj.org/problem?id=1000` | `POJ-1000` |
| **HDU** | `http://acm.hdu.edu.cn/showproblem.php?pid=1001` | `HDU-1001` |
| **ZOJ** | `http://acm.zju.edu.cn/onlinejudge/showProblem.do?problemCode=1001`<br>`https://zoj.pintia.cn/problem-sets/.../exam/problems/...` | `ZOJ-1001` |
| **UVA** | `https://onlinejudge.org/index.php?option=com_onlinejudge&page=show_problem&problem=36` | `UVA-100` |
| **SPOJ** | `https://www.spoj.com/problems/TEST/` | `SPOJ-TEST` |
| **QOJ** | `https://qoj.ac/problem/1234` | `QOJ-1234` |
| **LibreOJ (LOJ)** | `https://loj.ac/p/100` | `LibreOJ-100` |
| **UniversalOJ (UOJ)** | `https://uoj.ac/problem/1` | `UniversalOJ-1` |
| **CSES** | `https://cses.fi/problemset/task/1068` | `CSES-1068` |
| **CodeChef** | `https://www.codechef.com/problems/FLOW001` | `CodeChef-FLOW001` |
| **Timus (Ural)** | `https://acm.timus.ru/problem.aspx?num=1000` | `Ural-1000` |
| **Kattis** | `https://open.kattis.com/problems/hello` | `Kattis-hello` |
| **Aizu (AOJ)** | `https://onlinejudge.u-aizu.ac.jp/problems/ITP1_1_A` | `Aizu-ITP1_1_A` |
| **DMOJ** | `https://dmoj.ca/problem/aplusb` | `DMOJ-aplusb` |
| **LightOJ** | `https://lightoj.com/problem/1001` | `LightOJ-1001` |
| **EOJ** | `https://acm.ecnu.edu.cn/problem/1000` | `EOJ-1000` |
| **OpenJudge** | `http://bailian.openjudge.cn/practice/1000/`<br>`https://poj.openjudge.cn/practice/1001/` | `OpenJ_Bailian-1000`<br>`OpenJ_POJ-1001` |
| **HYSBZ / DarkBZOJ** | `https://darkbzoj.cc/problem/1000`<br>`https://hydro.ac/d/bzoj/p/1001` | `HYSBZ-1000`<br>`HYSBZ-1001` |
| **TopCoder** | `https://community.topcoder.com/stat?c=problem_statement&pm=12345` | `TopCoder-12345` |
| **51Nod** | `https://www.51nod.com/Challenge/Problem.html#problemId=1000` | `51Nod-1000` |
| **HackerRank** | `https://www.hackerrank.com/challenges/solve-me-first/problem` | `HackerRank-solve-me-first` |
| **EOlymp** | `https://www.eolymp.com/en/problems/1` | `EOlymp-1` |
| **Yosupo (Library Checker)** | `https://judge.yosupo.jp/problem/aplusb` | `Yosupo-aplusb` |

## 使用与快捷键

- **点击悬浮按钮**：打开对应 VJudge 题目页面。
- **点击复制图标**：复制完整 VJudge 题号（例如 `CodeForces-1900A`）。
- **快捷键 `Alt + V`**：在题目页直接触发跳转。
- **油猴扩展菜单**：点击浏览器工具栏的 Tampermonkey 图标即可切换 `vjudge.net` / `vjudge.net.cn` 镜像站、打开方式或重置按钮位置。

## 本地测试

需要 Node.js（推荐 v18+，自带 `node:test`）：

```bash
npm test
```
