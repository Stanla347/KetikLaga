#!/usr/bin/env python3
"""Ganti alamat situs di semua halaman, sitemap, dan robots.txt.
Contoh:  python3 alat/ganti_domain.py https://ketiklaga.my.id/
"""
import sys, pathlib, re
from urllib.parse import urlparse
akar = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
    sys.exit(__doc__)
baru = sys.argv[1].rstrip("/") + "/"
peta = (akar / "sitemap.xml").read_text(encoding="utf-8")
lama = re.search(r"<loc>(.*?)</loc>", peta).group(1)
lama_dasar, baru_dasar = urlparse(lama).path, urlparse(baru).path or "/"
for f in [*akar.rglob("*.html"), akar / "sitemap.xml", akar / "robots.txt"]:
    t = f.read_text(encoding="utf-8").replace(lama, baru).replace(f'<base href="{lama_dasar}">', f'<base href="{baru_dasar}">')
    f.write_text(t, encoding="utf-8")
print("Alamat diganti:", lama, "->", baru)
