# 苏味 · 江苏本土点菜菜谱

一款主打**江苏本土菜品**的移动端点菜 + 菜谱工具。核心以**烹饪技法**做分类导航，跳出传统外卖平台「竖版商品列表」范式，走「创意交互 + 精致内容 + 本土质感」路线；既可用于顾客点菜浏览，也可用于后厨 / 家庭备菜参考。

- 移动端 H5（浏览器 / 微信内直接打开，无需安装）
- 可选桌面端 exe（Electron 打包，功能与移动端完全同步，移动端不依赖它）

---

## 一、立即运行

### 方式 1：直接打开（最简单）
用浏览器打开项目根目录的 `index.html` 即可。手机可把整个项目传到手机后用浏览器打开，或通过局域网访问。

### 方式 2：本地静态服务（推荐，体验最佳）
在项目根目录运行任意静态服务器，例如：

```bash
# 用 Node 自带的简易服务器
node -e "require('http').createServer((q,s)=>{const fs=require('fs'),p=require('path');let f=q.url==='/'?'/index.html':q.url;f=p.join(process.cwd(),f);fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end('404');return;}const ext=p.extname(f);const t={'.html':'text/html','.js':'text/javascript','.css':'text/css'}[ext]||'text/plain';s.writeHead(200,{'Content-Type':t+';charset=utf-8'});s.end(d);});}).listen(8080,()=>console.log('http://localhost:8080'));"
```

然后用手机和电脑连同一 Wi-Fi，访问 `http://电脑IP:8080`。

### 方式 3：桌面端 exe
```bash
npm install          # 安装 electron 与 electron-builder
npm start            # 以桌面窗口运行
npm run dist         # 打包 Windows 安装包 + 便携版，产物在 dist/ 目录
```

### 方式 4：装成 App（PWA，可添加到主屏幕 / 离线）
本项目已内置 PWA 支持（`manifest.webmanifest` + `sw.js` + 图标）。部署到 **HTTPS** 地址后，在手机浏览器打开：
- **安卓 / Chrome**：菜单 →「添加到主屏幕」
- **iOS / Safari**：分享 →「添加到主屏幕」

即可像原生 App 一样全屏启动、桌面有图标，核心页面支持离线打开。
> Service Worker 需 HTTPS 或 localhost 环境；`file://` 直接打开时不启用离线缓存，其余功能不受影响。

### 方式 5：部署到公网（远端访问）
纯静态文件，丢到任何静态托管即可，手机 / 别人通过网址访问：

| 方式 | 说明 | 成本 |
|------|------|------|
| **Vercel / Netlify** | 拖拽目录或连 Git 一键部署，自动 HTTPS（PWA 可用），已附 `vercel.json` / `netlify.toml` | 免费额度 |
| **GitHub Pages / Gitee Pages** | 推到仓库开 Pages | 免费 |
| **腾讯云 COS / 阿里云 OSS + CDN** | 国内访问快，正式商用 / 小程序建议（需实名与备案域名） | 按量计费 |
| **自建服务器（nginx）** | `node scripts/serve.js` 或 nginx 指向本目录 | 服务器费用 |

本地先体验：`node scripts/serve.js`，手机连同一 Wi-Fi 访问 `http://<电脑IP>:8080`。

**其它 App 形态（按性价比）**：
1. **PWA**（已内置）——零成本，安卓 / iOS 都能「添加到主屏幕」当 App 用。
2. **微信小程序**——把本 H5 作为小程序 `web-view` 内嵌（需备案域名），或用 uni-app 套壳。
3. **Android APK**——用 Capacitor / uni-app 把这套 H5 打成原生 APK。
4. **桌面 exe**——`npm run dist`（已配好）。

---

## 二、目录结构

```
D:\new project
├── index.html             # 应用外壳（单页，多视图）
├── manifest.webmanifest   # PWA 清单（可安装到主屏幕）
├── sw.js                  # Service Worker（离线缓存）
├── main.js                # Electron 桌面端入口
├── package.json           # 桌面端打包配置
├── vercel.json            # Vercel 部署配置
├── netlify.toml           # Netlify 部署配置
├── css/
│   └── style.css          # 全部样式与动效
├── assets/
│   ├── icons/             # App 图标（icon-64/180/192/512）
│   └── img/               # 菜品实拍图（AI 生成后放这里）
├── js/
│   ├── app.js             # 应用逻辑（转盘/磁贴/叠卡/详情/清单/搜索/收藏）
│   └── data/
│       ├── seed.js        # 30 道签名菜（手写完整做法）
│       ├── huaiyang.js    # 淮扬菜（扬州/淮安/镇江/泰州）
│       ├── jinling.js     # 金陵菜（南京）
│       ├── suxi.js        # 苏锡菜（苏州/无锡/常州）
│       ├── xuhai.js       # 徐海菜（徐州/连云港/盐城/宿迁）
│       ├── xiaochi.js     # 各地家常小吃
│       └── images.js      # 菜品图映射（自动生成）
└── scripts/
    ├── validate.js        # 数据校验（node scripts/validate.js）
    ├── serve.js           # 静态服务器（node scripts/serve.js）
    ├── make-icons.py      # 图标生成
    ├── generate-images.js # AI 批量生成菜品图
    └── assign-images.js   # 图片 → 菜品映射
```

---

## 三、功能清单

| 模块 | 说明 |
|------|------|
| **转盘式导航** | 首页中心圆形转盘，12 个扇区对应烹饪技法，可拖动旋转，选中后进入分类页 |
| **错落磁贴浏览** | 分类页菜品以不规则尺寸磁贴排布，模拟线下「菜单墙」，点击放大进详情 |
| **叠卡滑动** | 首页人气推荐叠卡，左滑收藏、右滑加入点菜清单 |
| **翻菜谱详情** | 成品图下滑渐进展示食材清单，做法步骤横向翻页如实体菜谱 |
| **点菜清单** | 支持勾选加入、增减份量、自动统计、二次确认一键清空（本地持久化） |
| **全局搜索** | 支持菜名 / 俗称 / 食材 / 地域关键词 |
| **收藏** | 心形收藏，独立收藏夹页（本地持久化） |
| **随机选菜** | 首页与分类页「帮我挑一道」，解决选择困难 |
| **二级筛选** | 口味 / 地域 / 食材 / 烹饪时长四类标签，不抢占一级导航权重 |
| **时长筛选** | 10 分钟快手 / 20 分钟家常 / 30 分钟慢炖 / 30 分钟以上 |

### 12 个烹饪技法（一级导航）
炒菜 · 煲汤 · 炖菜 · 炸物 · 烤制 · 煮制 · 蒸制 · 烩菜 · 焖菜 · 溜菜 · 凉拌 · 卤糟

---

## 四、菜品数据

- **总量**：约 150 道经典热门江苏菜品（家常可做为主，做法通俗、不折腾）。
- **地域严格限定江苏**，覆盖苏菜四大流派 + 各地市井小吃：
  - 淮扬菜（扬淮：扬州、淮安、镇江、泰州）
  - 金陵菜（南京）
  - 苏锡菜（苏州、无锡、常州）
  - 徐海菜（徐州、连云港、盐城、宿迁）
  - 家常小吃（江苏各地）
- 每道菜包含：标准菜名、俗称、所属地域/流派、口味标签、参考份量、制作时长、难度、简介、主辅料清单（含家用参考用量）、分步做法步骤。

### 菜品字段示例
```json
{
  "id": "huaiyang-dazhugansi",
  "name": "大煮干丝",
  "alias": "煮干丝",
  "school": "淮扬菜",
  "region": "扬州",
  "technique": "煮制",
  "taste": ["咸鲜", "清淡"],
  "portion": "3人份",
  "time": 30,
  "difficulty": "简单",
  "desc": "豆腐干切细丝用高汤煨煮，清爽鲜美。",
  "keywords": ["豆腐", "干丝", "虾仁", "火腿"],
  "ingredients": [
    {"name": "白豆腐干", "amount": "4块", "role": "主料"},
    {"name": "虾仁", "amount": "50克", "role": "辅料"},
    {"name": "高汤", "amount": "500毫升", "role": "辅料"}
  ],
  "steps": ["……", "……"]
}
```

---

## 五、视觉与交互说明

- **配色**：暖米色 `#f6f0e6` / 浅木色基底，低饱和暖橙 `#c8703f` + 苔绿 `#6d7f52` 点缀，深灰文字，长时间浏览舒适。
- **卡片**：大圆角 + 轻微投影，菜品图区占比 ≥ 70%，弱化边框。
- **动效**：所有页面切换、按钮点击均有柔和过渡；核心操作区集中在中下部，贴合单手操作。
- **性能**：长列表使用 `content-visibility` 懒渲染；图片区为轻量渐变 + 食材图标占位，首屏快、低配机流畅。

> 关于成品图：默认用**按技法配色的暖色渐变 + 食材图标**占位（离线可用、首屏快）。接入真实图有两种方式——① 给菜品加 `"img":"图片URL"` 字段（前端已支持懒加载 + 占位回退）；② 用下方「AI 菜品图」脚本批量生成。

---

## 六、AI 菜品图（可选）

已内置批量生成脚本（OpenAI 兼容图像接口，可用 gpt-image-1 / 通义万相 / 智谱 CogView / SiliconFlow 等）：

```bash
# PowerShell 设置密钥与模型
$env:IMAGE_API_KEY="你的密钥"
$env:IMAGE_MODEL="gpt-image-1"

node scripts/generate-images.js   # 批量生成 150 张到 assets/img/
node scripts/assign-images.js     # 自动按菜品 id 映射到前端
```

也可手动把图放到 `assets/img/`（命名 `<菜品id>.png/jpg/webp`），再 `node scripts/assign-images.js`。

---

## 七、技术适配

- 移动端优先，适配 360px–430px 竖屏；兼容安卓 / iOS 自带浏览器与微信内置浏览器。
- 无构建、无依赖（纯 HTML/CSS/JS），`file://` 直接打开也能运行。
- 微信小程序适配：可将本 H5 作为**小程序 web-view** 内嵌（域名需备案 / 配置业务域名），或在「微信内浏览器」直接打开 H5 链接，即可使用全部功能，无需下载。

---

## 八、数据校验

```bash
node scripts/validate.js
```

输出总菜品数、按技法/流派/地域分布，以及缺失字段、非法枚举、重复 id 等错误清单。

---

*苏味 · 只做江苏本土，不堆大而全。*
