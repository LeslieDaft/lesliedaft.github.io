from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urldefrag, urljoin, urlsplit
from xml.sax.saxutils import escape

BASE = "https://lesliedaft.github.io/"
urls = {}


class Catalog(HTMLParser):
    def __init__(self, base):
        super().__init__()
        self.base = base

    def handle_starttag(self, tag, attrs):
        href = dict(attrs).get("href")
        if tag != "a" or not href:
            return
        url = urldefrag(urljoin(self.base, href)).url
        if url.startswith(BASE) and urlsplit(url).path.endswith(("/", ".html")):
            urls[url] = None


for catalog in ("index.html", "tools/index.html"):
    Catalog(urljoin(BASE, catalog)).feed(Path(catalog).read_text(encoding="utf-8"))

lines = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
lines.extend(f"  <url><loc>{escape(url)}</loc></url>" for url in urls)
Path("sitemap.xml").write_text("\n".join([*lines, "</urlset>", ""]), encoding="utf-8")
