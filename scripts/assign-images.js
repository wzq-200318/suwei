// 苏味 · 把 assets/img/ 里的图片按 <id> 自动映射到菜品
// 用法：node scripts/assign-images.js
// 约定：图片命名为 <菜品id>.png|jpg|jpeg|webp，放入 assets/img/ 即可。
const fs = require('fs');
const path = require('path');

const IMG = path.join(__dirname, '..', 'assets', 'img');
const OUT = path.join(__dirname, '..', 'js', 'data', 'images.js');

const map = {};
if (fs.existsSync(IMG)) {
  for (const f of fs.readdirSync(IMG)) {
    if (/\.(png|jpe?g|webp)$/i.test(f)) {
      map[path.parse(f).name] = 'assets/img/' + f;
    }
  }
}

const lines = ['// 菜品实拍图映射（由 scripts/assign-images.js 自动生成）', 'window.DISH_IMAGES = window.DISH_IMAGES || {};'];
for (const [id, url] of Object.entries(map)) {
  lines.push('window.DISH_IMAGES[' + JSON.stringify(id) + '] = ' + JSON.stringify(url) + ';');
}
fs.writeFileSync(OUT, lines.join('\n') + '\n');
console.log('已映射 ' + Object.keys(map).length + ' 张图 -> js/data/images.js');
