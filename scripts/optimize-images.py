# -*- coding: utf-8 -*-
# 优化 AI 生成的菜品图：转 JPG + 等比缩到最长边 768，大幅减小体积（适合移动端加载）
import glob, os
from PIL import Image

SRC = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img')
files = glob.glob(os.path.join(SRC, '*.png'))
MAX = 768
Q = 84

in_bytes = sum(os.path.getsize(f) for f in files)
out_bytes = 0
for f in files:
    im = Image.open(f).convert('RGB')
    w, h = im.size
    scale = min(1.0, MAX / max(w, h))
    if scale < 1:
        im = im.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
    jpg = os.path.splitext(f)[0] + '.jpg'
    im.save(jpg, 'JPEG', quality=Q, optimize=True)
    os.remove(f)
    out_bytes += os.path.getsize(jpg)

print('输入 %d 张 PNG，%.1f MB' % (len(files), in_bytes / 1048576))
print('输出 %d 张 JPG，%.1f MB' % (len(files), out_bytes / 1048576))
