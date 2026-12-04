#!/usr/bin/env python3
"""Vendor the original demo's public front-end assets into this repository.

The supplied index.html is the source of truth for markup, styling and behaviour.
This script downloads every referenced front-end asset and recursively vendors
CSS url()/@import dependencies, then rewrites references to local project paths.
"""
from __future__ import annotations

import hashlib
import json
import mimetypes
import re
import sys
import time
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urljoin, urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
HTML_FILE = ROOT / "index.html"
SOURCE_BASE = "https://mohammedaliweb.com/demo/doctor/"
SOURCE_HOST = urlparse(SOURCE_BASE).netloc
SOURCE_PREFIX = urlparse(SOURCE_BASE).path
USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
TIMEOUT = 45
MAX_BYTES = 80 * 1024 * 1024
CSS_URL_RE = re.compile(
    r"""url\(\s*(?:"([^"]+)"|'([^']+)'|([^)\s]+))\s*\)""",
    re.IGNORECASE,
)
CSS_IMPORT_RE = re.compile(
    r"""@import\s+(?:"([^"]+)"|'([^']+)')""",
    re.IGNORECASE,
)


class AssetParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=False)
        self.refs: list[tuple[str, str]] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        values = dict(attrs)
        if tag in {"img", "script", "source", "video", "audio"}:
            for attr in ("src", "poster"):
                if values.get(attr):
                    self.refs.append((attr, values[attr]))
        elif tag == "link":
            rel = {x.lower() for x in (values.get("rel") or "").split()}
            if rel.intersection({"stylesheet", "preload", "icon", "apple-touch-icon"}):
                if values.get("href"):
                    self.refs.append(("href", values["href"]))


def safe_relative_path(value: str) -> Path:
    value = unquote(value).replace("\\", "/").lstrip("/")
    pure = PurePosixPath(value)
    if not value or any(part in {"", ".", ".."} for part in pure.parts):
        raise RuntimeError(f"Unsafe asset path: {value!r}")
    return ROOT.joinpath(*pure.parts)


def local_path_for(url: str) -> Path:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"}:
        raise RuntimeError(f"Unsupported asset URL: {url}")
    if parsed.netloc == SOURCE_HOST and parsed.path.startswith(SOURCE_PREFIX):
        relative = parsed.path[len(SOURCE_PREFIX):]
    else:
        relative = f"assets/vendor/{parsed.netloc}/{parsed.path.lstrip('/')}"
    return safe_relative_path(relative)


def fetch(url: str, target: Path) -> tuple[int, str, str]:
    target.parent.mkdir(parents=True, exist_ok=True)
    req = Request(url, headers={"User-Agent": USER_AGENT, "Accept": "*/*"})
    last_error = None
    for attempt in range(3):
        try:
            with urlopen(req, timeout=TIMEOUT) as response:
                data = response.read(MAX_BYTES + 1)
                content_type = response.headers.get("Content-Type", "unknown")
                final_url = response.geturl()
            if len(data) > MAX_BYTES:
                raise RuntimeError(f"Asset exceeds {MAX_BYTES} bytes: {url}")
            suffix = target.suffix.lower()
            if suffix not in {".html", ".htm"} and "text/html" in content_type.lower():
                raise RuntimeError(
                    f"Server returned an HTML page instead of {suffix or 'an asset'}: "
                    f"{url} ({content_type})"
                )
            if not data:
                raise RuntimeError(f"Empty asset response: {url}")
            target.write_bytes(data)
            return len(data), hashlib.sha256(data).hexdigest(), content_type
        except (HTTPError, URLError, TimeoutError, RuntimeError) as exc:
            last_error = exc
            if attempt < 2:
                time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"Could not download {url}: {last_error}")


def css_references(css: str) -> list[str]:
    refs: list[str] = []
    for match in CSS_URL_RE.finditer(css):
        refs.append(next(group for group in match.groups() if group is not None))
    for match in CSS_IMPORT_RE.finditer(css):
        refs.append(next(group for group in match.groups() if group is not None))
    return refs


def rewrite_css(css: str, css_url: str, css_file: Path) -> tuple[str, list[str]]:
    downloaded: list[str] = []

    def resolve(raw: str) -> str:
        raw = raw.strip()
        if not raw or raw.startswith(("data:", "#", "blob:")):
            return raw
        absolute = urljoin(css_url, raw)
        parsed = urlparse(absolute)
        if parsed.scheme not in {"http", "https"}:
            return raw
        target = local_path_for(absolute)
        if not target.exists():
            size, digest, content_type = fetch(absolute, target)
            downloaded.append(absolute)
            MANIFEST[str(target.relative_to(ROOT))] = {
                "source": absolute,
                "bytes": size,
                "sha256": digest,
                "content_type": content_type,
            }
        rel = Path(
            __import__("posixpath").relpath(
                target.relative_to(ROOT).as_posix(),
                css_file.parent.relative_to(ROOT).as_posix(),
            )
        ).as_posix()
        return rel

    def url_repl(match: re.Match) -> str:
        raw = next(group for group in match.groups() if group is not None)
        local = resolve(raw)
        return f'url("{local}")'

    def import_repl(match: re.Match) -> str:
        raw = next(group for group in match.groups() if group is not None)
        local = resolve(raw)
        return f'@import "{local}"'

    css = CSS_URL_RE.sub(url_repl, css)
    css = CSS_IMPORT_RE.sub(import_repl, css)
    return css, downloaded


MANIFEST: dict[str, dict[str, object]] = {}


def main() -> int:
    if not HTML_FILE.exists():
        raise RuntimeError("index.html is missing")
    html = HTML_FILE.read_text(encoding="utf-8")
    parser = AssetParser()
    parser.feed(html)

    pending_css: list[tuple[str, Path]] = []
    replacements: dict[str, str] = {}
    initial_urls: list[str] = []

    for _attr, raw in parser.refs:
        if raw.startswith(("data:", "#", "mailto:", "tel:", "javascript:")):
            continue
        absolute = urljoin(SOURCE_BASE, raw)
        parsed = urlparse(absolute)
        if parsed.scheme not in {"http", "https"}:
            continue
        target = local_path_for(absolute)
        local = target.relative_to(ROOT).as_posix()
        replacements[raw] = local
        initial_urls.append(absolute)

    # Download HTML-linked assets first, including the original images,
    # fonts stylesheet, and animation libraries.
    for absolute in dict.fromkeys(initial_urls):
        target = local_path_for(absolute)
        if not target.exists():
            size, digest, content_type = fetch(absolute, target)
        else:
            data = target.read_bytes()
            size, digest = len(data), hashlib.sha256(data).hexdigest()
            content_type = mimetypes.guess_type(target.name)[0] or "unknown"
        MANIFEST[target.relative_to(ROOT).as_posix()] = {
            "source": absolute,
            "bytes": size,
            "sha256": digest,
            "content_type": content_type,
        }
        if target.suffix.lower() == ".css":
            pending_css.append((absolute, target))

    for raw, local in replacements.items():
        html = html.replace(raw, local)

    # Walk CSS imports and font/image URLs recursively until no new CSS remains.
    seen_css: set[str] = set()
    while pending_css:
        css_url, css_file = pending_css.pop(0)
        if css_url in seen_css:
            continue
        seen_css.add(css_url)
        css = css_file.read_text(encoding="utf-8")
        rewritten, newly_downloaded = rewrite_css(css, css_url, css_file)
        css_file.write_text(rewritten, encoding="utf-8")
        for absolute in newly_downloaded:
            target = local_path_for(absolute)
            if target.suffix.lower() == ".css":
                pending_css.append((absolute, target))

    HTML_FILE.write_text(html, encoding="utf-8")

    # Validate every local resource reference in the final HTML.
    check = AssetParser()
    check.feed(html)
    missing: list[str] = []
    remote: list[str] = []
    for _attr, raw in check.refs:
        if raw.startswith(("data:", "#")):
            continue
        parsed = urlparse(raw)
        if parsed.scheme in {"http", "https"}:
            remote.append(raw)
            continue
        target = safe_relative_path(raw)
        if not target.is_file():
            missing.append(raw)

    # Validate all local CSS url()/@import dependencies.
    for css_file in ROOT.rglob("*.css"):
        css = css_file.read_text(encoding="utf-8")
        for raw in css_references(css):
            raw = raw.strip()
            if not raw or raw.startswith(("data:", "#", "blob:")):
                continue
            parsed = urlparse(raw)
            if parsed.scheme in {"http", "https"}:
                remote.append(f"{css_file.relative_to(ROOT)} -> {raw}")
                continue
            target = (css_file.parent / unquote(raw)).resolve()
            if not target.is_file() or ROOT not in target.parents:
                missing.append(f"{css_file.relative_to(ROOT)} -> {raw}")

    if remote:
        raise RuntimeError("Remote asset references remain:\n  " + "\n  ".join(remote))
    if missing:
        raise RuntimeError("Missing local assets:\n  " + "\n  ".join(missing))

    manifest_path = ROOT / "assets" / "manifest.json"
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(
        json.dumps(
            {
                "source_page": SOURCE_BASE,
                "generated_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "assets": MANIFEST,
            },
            ensure_ascii=False,
            indent=2,
        ) + "\n",
        encoding="utf-8",
    )

    print(f"Vendored {len(MANIFEST)} assets; all local references validated.")
    for path, info in sorted(MANIFEST.items()):
        print(f"  {path} ({info['bytes']} bytes)")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(f"ASSET SYNC FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
