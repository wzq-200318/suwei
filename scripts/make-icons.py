# -*- coding: utf-8 -*-
# 生成苏味 App 图标（PWA manifest / apple-touch-icon / favicon）
# 依赖：Pillow（已随运行时提供）
import os
from PIL import Image, ImageDraw


def lerp(c1, c2, t):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def gradient(w, h, top, bottom):
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    for y in range(h):
        d.line([(0, y), (w, y)], fill=lerp(top, bottom, y / max(1, h - 1)))
    return img


def make(size, path):
    top = (206, 116, 72)      # 暖橙
    bottom = (160, 86, 48)    # 深暖橙
    img = gradient(size, size, top, bottom)
    d = ImageDraw.Draw(img)
    s = size
    cx = s / 2

    # 碗体（白色下半圆）
    bowl_w = s * 0.70
    bowl_top = s * 0.46
    bowl_h = s * 0.33
    x0 = cx - bowl_w / 2
    x1 = cx + bowl_w / 2
    d.pieslice([x0, bowl_top, x1, bowl_top + bowl_h * 2], 0, 180, fill=(255, 253, 247))

    # 碗沿
    rim_h = s * 0.05
    d.ellipse([x0, bowl_top - rim_h / 2, x1, bowl_top + rim_h / 2],
              fill=(255, 253, 247), outline=(226, 216, 198), width=max(1, int(s * 0.006)))

    # 食物（暖米色凸起）
    food_w = s * 0.46
    fx0 = cx - food_w / 2
    fx1 = cx + food_w / 2
    d.pieslice([fx0, bowl_top - s * 0.10, fx1, bowl_top + s * 0.16], 180, 360, fill=(238, 199, 143))

    # 苔绿叶片点缀
    leaf = s * 0.10
    ly = bowl_top - s * 0.17
    d.ellipse([cx - leaf * 0.45, ly - leaf * 0.45, cx + leaf * 0.45, ly + leaf * 0.45],
              fill=(122, 145, 92))

    # 两缕蒸汽
    sw = max(2, int(s * 0.024))
    d.arc([cx - s * 0.17, s * 0.10, cx - s * 0.03, s * 0.30], 90, 270, fill=(255, 255, 255), width=sw)
    d.arc([cx + s * 0.03, s * 0.06, cx + s * 0.17, s * 0.26], 90, 270, fill=(255, 255, 255), width=sw)

    img.save(path, "PNG")


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(__file__), "..", "assets", "icons")
    os.makedirs(out, exist_ok=True)
    for sz in (512, 192, 180, 64):
        make(sz, os.path.join(out, "icon-%d.png" % sz))
    print("图标已生成到 assets/icons/：icon-512/192/180/64.png")
