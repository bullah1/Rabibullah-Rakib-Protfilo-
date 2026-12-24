#!/usr/bin/env python3
"""SEO audit for the Rabibullah Rakib portfolio website.

Usage:
    python3 tools/seo_audit.py [path/to/index.html]

Checks title, meta description, headings, image alt text,
internal anchors, and external links. No dependencies.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path


def audit(path: Path) -> int:
    html = path.read_text(encoding="utf-8")
    problems: list[str] = []

    title = re.search(r"<title>(.*?)</title>", html, re.S)
    print(f"Title: {title.group(1).strip() if title else 'MISSING'}")
    if not title or not (20 <= len(title.group(1)) <= 70):
        problems.append("Title should be 20-70 characters.")

    desc = re.search(r'name="description" content="([^"]+)"', html)
    print(f"Meta description: {len(desc.group(1)) if desc else 0} characters")
    if not desc or not (70 <= len(desc.group(1)) <= 170):
        problems.append("Meta description should be 70-170 characters.")

    for tag in ("h1", "h2", "h3"):
        print(f"{tag.upper()} headings: {len(re.findall(rf'<{tag}[ >]', html))}")
    if len(re.findall(r"<h1[ >]", html)) != 1:
        problems.append("Page should have exactly one H1.")

    images = re.findall(r"<img\b[^>]*>", html)
    missing_alt = [i for i in images if 'alt="' not in i or 'alt=""' in i]
    print(f"Images: {len(images)} (missing alt: {len(missing_alt)})")
    if missing_alt:
        problems.append(f"{len(missing_alt)} image(s) missing alt text.")

    ids = set(re.findall(r'id="([^"]+)"', html))
    anchors = set(re.findall(r'href="#([^"]+)"', html))
    broken = sorted(a for a in anchors if a not in ids)
    print(f"Internal anchors: {len(anchors)} (broken: {broken or 'none'})")
    if broken:
        problems.append(f"Broken anchors: {', '.join(broken)}")

    external = sorted(set(re.findall(r'href="(https?://[^"]+)"', html)))
    print(f"External links: {len(external)}")
    for link in external:
        print(f"  - {link}")

    print()
    if problems:
        print("Problems found:")
        for problem in problems:
            print(f"  ✗ {problem}")
        return 1
    print("✓ SEO audit passed — no problems found.")
    return 0


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent.parent / "index.html"
    raise SystemExit(audit(target))
