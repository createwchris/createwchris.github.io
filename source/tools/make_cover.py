#!/usr/bin/env python3
"""Make a post cover image: logo + "create w/chris" wordmark + a small label on the dark green brand background.
Usage: python3 source/tools/make_cover.py <slug> "<LABEL>"      e.g.  make_cover.py my-post "Commentary"
Writes site/images/posts/<slug>.webp (1600x900). Needs Playwright (Chromium) and Pillow."""
import sys, pathlib, tempfile, shutil
from playwright.sync_api import sync_playwright
from PIL import Image
root = pathlib.Path(__file__).resolve().parents[2]
slug, label = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "Commentary")
tmp = pathlib.Path(tempfile.mkdtemp())
shutil.copy(root/"source/assets/logo.png", tmp/"logo.png")
for f in ("dm-sans-latin-600-normal.woff2",): shutil.copy(root/"site/fonts"/f, tmp/f)
html = """<!doctype html><meta charset=utf-8><style>
@font-face{font-family:DM;font-weight:600;src:url(dm-sans-latin-600-normal.woff2)}
*{margin:0;box-sizing:border-box}
body{width:1600px;height:900px;background:#0C1E10;font-family:DM,sans-serif;position:relative;overflow:hidden;color:#E8EDE9}
.glow{position:absolute;inset:0;background:radial-gradient(900px 600px at 30% 50%,rgba(212,88,12,.20),transparent 70%),radial-gradient(700px 500px at 85% 20%,rgba(30,62,36,.7),transparent 70%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(#1E3E24 1px,transparent 1px),linear-gradient(90deg,#1E3E24 1px,transparent 1px);background-size:80px 80px;opacity:.28;-webkit-mask-image:radial-gradient(ellipse at 50% 50%,#000 30%,transparent 80%)}
.row{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:70px}
.row img{width:380px;height:380px;filter:drop-shadow(0 20px 50px rgba(0,0,0,.5))}
.t{display:flex;flex-direction:column;gap:10px}
.name{font-size:104px;font-weight:600;letter-spacing:-.025em;line-height:1}.name em{font-style:normal;color:#D4580C}
.lab{font-size:40px;letter-spacing:.42em;color:#D4580C;font-weight:600;text-transform:uppercase;padding-left:6px;margin-top:6px}
.rule{width:120px;height:3px;background:#D4580C;margin:14px 0 4px 6px}
</style><div class=glow></div><div class=grid></div>
<div class=row><img src=logo.png><div class=t><div class=name>create <em>w/</em>chris</div><div class=rule></div><div class=lab>__LABEL__</div></div></div>""".replace("__LABEL__", label)
(tmp/"c.html").write_text(html, encoding="utf8")
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1600, "height": 900})
    pg.goto((tmp/"c.html").as_uri()); pg.wait_for_timeout(600); pg.screenshot(path=str(tmp/"c.png")); b.close()
out = root/"site/images/posts"/f"{slug}.webp"; out.parent.mkdir(parents=True, exist_ok=True)
Image.open(tmp/"c.png").convert("RGB").save(out, "WEBP", quality=86); print("wrote", out)
