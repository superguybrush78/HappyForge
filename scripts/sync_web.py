#!/usr/bin/env python3
"""Synchronise la version Web (index.html, css/, js/) vers web/ pour Tauri Desktop
et recompile dist/happyforge_standalone.html."""

from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"

if WEB.exists():
    shutil.rmtree(WEB)
WEB.mkdir(parents=True, exist_ok=True)

shutil.copy2(ROOT / "index.html", WEB / "index.html")
shutil.copytree(ROOT / "css", WEB / "css")
shutil.copytree(ROOT / "js", WEB / "js")
print(f"OK -> Synchronisé vers {WEB}")

subprocess.run([sys.executable, str(ROOT / "scripts" / "build_singlefile.py")], check=True)
