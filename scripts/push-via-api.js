// 苏味 · 通过 GitHub Contents API 部署（绕过 git-over-HTTPS 被重置的问题）
// 用法：$env:GITHUB_TOKEN="ghp_xxx"; node scripts/push-via-api.js
// 会把项目内所有文件上传到 wzq-200318/suwei 仓库（自动跳过 .git/node_modules/zip）。
const fs = require('fs');
const path = require('path');

const TOKEN = process.env.GITHUB_TOKEN;
const OWNER = 'wzq-200318';
const REPO = 'suwei';
const ROOT = path.join(__dirname, '..');
const H = { 'Authorization': 'Bearer ' + TOKEN, 'User-Agent': 'suwei', 'Accept': 'application/vnd.github+json' };

const EXCLUDE = [/^\.git($|\/)/, /node_modules/, /^dist($|\/)/, /^release($|\/)/, /\.zip$/, /^assets[\\/]img($|\/)/, /^\.github($|\/)/];

function walk(dir) {
  let out = [];
  for (const name of fs.readdirSync(dir)) {
    if (name === '.git') continue;
    const full = path.join(dir, name);
    const rel = path.relative(ROOT, full).replace(/\\/g, '/');
    if (EXCLUDE.some((re) => re.test(rel))) continue;
    const st = fs.statSync(full);
    if (st.isDirectory()) out = out.concat(walk(full));
    else out.push(rel);
  }
  return out;
}

async function upload(rel) {
  const url = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${rel}`;
  const content = fs.readFileSync(path.join(ROOT, rel));
  const body = { message: 'deploy ' + rel, content: content.toString('base64') };
  const existing = await fetch(url, { headers: H });
  if (existing.status === 200) {
    body.sha = (await existing.json()).sha;
  }
  const res = await fetch(url, { method: 'PUT', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (res.status === 200 || res.status === 201) return 'OK';
  return 'FAIL ' + res.status + ' ' + (await res.text()).slice(0, 140);
}

(async () => {
  if (!TOKEN) { console.log('请先设置 GITHUB_TOKEN'); process.exit(1); }
  const files = walk(ROOT).sort();
  console.log('待上传 ' + files.length + ' 个文件');
  let ok = 0, fail = 0;
  for (const rel of files) {
    const r = await upload(rel);
    if (r === 'OK') { ok++; console.log('OK   ' + rel); }
    else { fail++; console.log('FAIL ' + rel + ' -> ' + r); }
    await new Promise((rr) => setTimeout(rr, 200));
  }
  console.log('\n完成：成功 ' + ok + '，失败 ' + fail);
})();
