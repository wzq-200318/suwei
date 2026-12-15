// 苏味 · 菜品数据校验脚本
// 用法：node scripts/validate.js
// 检查各数据文件语法、菜品总数、必填字段、技法/流派合法性、id 唯一性。
const fs = require('fs');
const path = require('path');

const TECHNIQUES = ['炒菜', '煲汤', '炖菜', '炸物', '烤制', '煮制', '蒸制', '烩菜', '焖菜', '溜菜', '凉拌', '卤糟'];
const SCHOOLS = ['淮扬菜', '金陵菜', '苏锡菜', '徐海菜', '家常小吃'];

global.window = {};
const files = ['seed', 'huaiyang', 'jinling', 'suxi', 'xuhai', 'xiaochi'];
let loadErrors = 0;

for (const f of files) {
  const p = path.join(__dirname, '..', 'js', 'data', f + '.js');
  if (!fs.existsSync(p)) {
    console.log('[缺失] ' + f + '.js 文件不存在');
    loadErrors++;
    continue;
  }
  const code = fs.readFileSync(p, 'utf8');
  try {
    new Function('window', code)(global.window);
    console.log('[OK]   ' + f + '.js 加载成功');
  } catch (e) {
    console.log('[错误] ' + f + '.js 语法错误: ' + e.message);
    loadErrors++;
  }
}

const dishes = global.window.DISH_DATA || [];
console.log('\n总菜品数：' + dishes.length);

let errors = 0;
const ids = new Set();
const byT = {};
const byS = {};
const byR = {};

dishes.forEach((d, i) => {
  if (!d || typeof d !== 'object') { errors++; console.log('#非法对象 ' + i); return; }
  if (!d.id) { errors++; console.log('#缺 id: ' + i); }
  else if (ids.has(d.id)) { errors++; console.log('#重复 id: ' + d.id); }
  else ids.add(d.id);
  if (!d.name) { errors++; console.log('#缺 name: ' + (d.id || i)); }
  if (!d.school || SCHOOLS.indexOf(d.school) === -1) { errors++; console.log('#非法 school: ' + (d.name || d.id) + ' -> ' + d.school); }
  if (!d.region) { errors++; console.log('#缺 region: ' + (d.name || d.id)); }
  if (!d.technique || TECHNIQUES.indexOf(d.technique) === -1) { errors++; console.log('#非法 technique: ' + (d.name || d.id) + ' -> ' + d.technique); }
  if (!Array.isArray(d.taste) || d.taste.length === 0) { errors++; console.log('#缺 taste: ' + (d.name || d.id)); }
  if (!d.portion) { errors++; console.log('#缺 portion: ' + (d.name || d.id)); }
  if (typeof d.time !== 'number') { errors++; console.log('#缺 time: ' + (d.name || d.id)); }
  if (!d.difficulty) { errors++; console.log('#缺 difficulty: ' + (d.name || d.id)); }
  if (!d.desc) { errors++; console.log('#缺 desc: ' + (d.name || d.id)); }
  if (!Array.isArray(d.keywords) || d.keywords.length === 0) { errors++; console.log('#缺 keywords: ' + (d.name || d.id)); }
  if (!Array.isArray(d.ingredients) || d.ingredients.length === 0) { errors++; console.log('#缺 ingredients: ' + (d.name || d.id)); }
  else d.ingredients.forEach(g => { if (!g.name || !g.amount || !g.role) { errors++; console.log('#食材字段不全: ' + (d.name || d.id)); } });
  if (!Array.isArray(d.steps) || d.steps.length === 0) { errors++; console.log('#缺 steps: ' + (d.name || d.id)); }

  byT[d.technique] = (byT[d.technique] || 0) + 1;
  byS[d.school] = (byS[d.school] || 0) + 1;
  byR[d.region] = (byR[d.region] || 0) + 1;
});

console.log('\n—— 按烹饪技法分布 ——');
Object.entries(byT).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log('  ' + k + ': ' + v));
console.log('—— 按流派分布 ——');
Object.entries(byS).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log('  ' + k + ': ' + v));
console.log('—— 按地域分布 ——');
Object.entries(byR).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log('  ' + k + ': ' + v));

console.log('\n========== 校验结果 ==========');
console.log('数据文件加载错误: ' + loadErrors);
console.log('数据内容错误: ' + errors);
console.log(errors === 0 && loadErrors === 0 ? '✅ 全部通过' : '❌ 存在错误，请修复');
