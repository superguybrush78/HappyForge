#!/usr/bin/env python3
"""Compile HappyForge en un fichier HTML autonome portable (compatible file://)."""

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

html = (ROOT / "index.html").read_text(encoding="utf-8")

# Inline CSS
css_content = (ROOT / "css" / "style.css").read_text(encoding="utf-8")
html = html.replace(
    '<link rel="stylesheet" href="css/style.css">',
    f"<style>\n{css_content}\n</style>",
)

# Inline JS files in order
for js_name in [
    "js/data-banks.js",
    "js/parser-engine.js",
    "js/pdf-importer.js",
    "js/doc-epub-importer.js",
    "js/wiki-importer.js",
    "js/forge-matrices.js",
    "js/procedural-forge.js",
    "js/app-ui.js",
]:
    js_content = (ROOT / js_name).read_text(encoding="utf-8")
    # Protect any closing script tags inside JS strings
    safe_js = js_content.replace("</script>", "<\\/script>")
    tag = f'<script src="{js_name}"></script>'
    assert tag in html, f"Tag introuvable : {tag}"
    html = html.replace(tag, f"<script>\n/* === {js_name} === */\n{safe_js}\n</script>")

out_path = DIST / "happyforge_standalone.html"
out_path.write_text(html, encoding="utf-8")
print(f"OK -> {out_path} ({out_path.stat().st_size / 1024:.1f} Ko)")
