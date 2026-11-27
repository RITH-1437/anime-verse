"""Sanity checks for the hub. Run: python tools/check_hub.py  (exit code 1 on any problem)

* every site in js/sites.js has a unique id and a cover at assets/covers/<id>.webp
* live sites have a url, and appear in the <noscript> fallback of index.html and in the README table
* every local href/src in index.html and css/hub.css points at a file that exists
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def sites():
    src = (ROOT / "js" / "sites.js").read_text(encoding="utf-8")
    src = re.sub(r"/\*.*?\*/", "", src, flags=re.S)  # drop comments (incl. the commented example)
    out = []
    for block in re.findall(r"\{(.*?)\n\s*\},?", src, flags=re.S):
        field = lambda k: (re.search(rf'\b{k}\s*:\s*"([^"]*)"', block) or [None, None])[1]
        if field("id"):
            out.append({k: field(k) for k in ("id", "title", "url", "status", "repo")})
    return out


def local_refs(path):
    text = path.read_text(encoding="utf-8")
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    refs = re.findall(r'(?:href|src)\s*=\s*"([^"]+)"', text) + re.findall(r"url\(\s*['\"]?([^'\")]+)", text)
    for ref in refs:
        if re.match(r"^(?:[a-z]+:|//|#|data:)", ref, flags=re.I) or "${" in ref:
            continue
        ref = ref.split("#")[0].split("?")[0]
        if ref:
            yield ref, (path.parent / ref)


def main():
    problems, ok = [], 0
    index = (ROOT / "index.html").read_text(encoding="utf-8")
    noscript = "".join(re.findall(r"<noscript>(.*?)</noscript>", index, flags=re.S))
    readme = (ROOT / "README.md").read_text(encoding="utf-8")

    found = sites()
    if not found:
        problems.append("js/sites.js: no sites found")
    ids = [s["id"] for s in found]
    for dup in {i for i in ids if ids.count(i) > 1}:
        problems.append(f"js/sites.js: duplicate id {dup!r}")
    for s in found:
        cover = ROOT / "assets" / "covers" / f"{s['id']}.webp"
        if cover.is_file():
            ok += 1
        else:
            problems.append(f"{s['id']}: missing cover {cover.relative_to(ROOT).as_posix()}")
        if s["status"] == "live":
            if not s["url"]:
                problems.append(f"{s['id']}: live but has no url")
                continue
            for name, text in (("index.html <noscript>", noscript), ("README.md", readme)):
                if s["url"] not in text:
                    problems.append(f"{s['id']}: {s['url']} not listed in {name}")

    for page in (ROOT / "index.html", ROOT / "css" / "hub.css"):
        for ref, target in local_refs(page):
            if target.resolve().is_dir():
                target = target / "index.html"
            if target.exists():
                ok += 1
            else:
                problems.append(f"{page.relative_to(ROOT).as_posix()}: broken local link {ref!r}")

    print(f"{len(found)} sites, {ok} checks passed, {len(problems)} problem(s)")
    for p in problems:
        print("  - " + p)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
