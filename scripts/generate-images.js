// 苏味 · AI 菜品图批量生成（OpenAI 兼容图像接口）
// 适用于 OpenAI gpt-image-1 / 通义万相 / 智谱 CogView / SiliconFlow 等兼容 /images/generations 的服务。
//
// 用法：
//   1) 设置环境变量（PowerShell 示例）：
//        $env:IMAGE_API_KEY = "你的密钥"
//        $env:IMAGE_MODEL   = "gpt-image-1"        # 默认
//        $env:IMAGE_API_BASE= "https://api.openai.com/v1"  # 默认，可换成兼容端点
//   2) node scripts/generate-images.js
//
// 产物：assets/img/<菜品id>.png（已存在的自动跳过，可断点续传）
// 完成后运行 node scripts/assign-images.js 映射到前端。
const fs = require('fs');
const path = require('path');

global.window = {};
['seed', 'huaiyang', 'jinling', 'suxi', 'xuhai', 'xiaochi'].forEach((f) => {
  const p = path.join(__dirname, '..', 'js', 'data', f + '.js');
  new Function('window', fs.readFileSync(p, 'utf8'))(global.window);
});
const dishes = global.window.DISH_DATA || [];

const KEY = process.env.IMAGE_API_KEY;
const BASE = process.env.IMAGE_API_BASE || 'https://api.openai.com/v1';
const MODEL = process.env.IMAGE_MODEL || 'gpt-image-1';
const OUT = path.join(__dirname, '..', 'assets', 'img');

if (!KEY) {
  console.log('请先设置环境变量 IMAGE_API_KEY（可选 IMAGE_MODEL / IMAGE_API_BASE）。');
  console.log('PowerShell 示例：$env:IMAGE_API_KEY="sk-xxx"; $env:IMAGE_MODEL="gpt-image-1"');
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });

function promptFor(d) {
  return '一道' + d.name + '（' + d.region + d.technique + '），' + (d.desc || '') +
    '。高清美食摄影，自然光，浅色木质餐桌背景，主体突出、居中构图，色彩温暖有食欲，无水印、无文字。';
}

async function gen(d) {
  const file = path.join(OUT, d.id + '.png');
  if (fs.existsSync(file)) return 'skip';
  const body = { model: MODEL, prompt: promptFor(d) };
  if (process.env.IMAGE_SIZE) body.size = process.env.IMAGE_SIZE;
  const res = await fetch(BASE + '/images/generations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(res.status + ' ' + (await res.text()).slice(0, 200));
  const data = await res.json();
  const item = data.data && data.data[0];
  let buf;
  if (item.b64_json) buf = Buffer.from(item.b64_json, 'base64');
  else if (item.url) { const r = await fetch(item.url); buf = Buffer.from(await r.arrayBuffer()); }
  else throw new Error('未知返回格式: ' + JSON.stringify(data).slice(0, 200));
  fs.writeFileSync(file, buf);
  return 'ok';
}

(async () => {
  let ok = 0, skip = 0, fail = 0;
  const CONC = Number(process.env.IMAGE_CONC || '1');
  const DELAY = Number(process.env.IMAGE_DELAY_MS || '5000');
  const queue = dishes.slice();

  async function runOne(d) {
    for (let attempt = 0; attempt < 6; attempt++) {
      try {
        const r = await gen(d);
        if (r === 'ok') { ok++; console.log('[' + (ok + skip) + '/' + dishes.length + '] ' + d.name); }
        else skip++;
        return;
      } catch (e) {
        const isRate = /429|1302|rate|速率|限流/.test(String(e.message));
        if (isRate && attempt < 5) {
          const wait = (attempt + 1) * 8000;
          console.log('限流，等待 ' + (wait / 1000) + 's 后重试「' + d.name + '」');
          await new Promise((r) => setTimeout(r, wait));
        } else {
          fail++;
          console.error('失败 ' + d.name + ': ' + e.message);
          return;
        }
      }
    }
  }

  const workers = Array.from({ length: CONC }, async () => {
    while (queue.length) {
      const d = queue.shift();
      await runOne(d);
      await new Promise((r) => setTimeout(r, DELAY));
    }
  });
  await Promise.all(workers);
  console.log('\n完成：生成 ' + ok + ' 张，跳过 ' + skip + ' 张，失败 ' + fail + ' 张。');
  console.log('图片已保存到 assets/img/，运行 node scripts/assign-images.js 即可映射到前端。');
})();
