#!/usr/bin/env python3
"""Maintain static project link previews and check them without executing JavaScript."""
import argparse
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import struct
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = "https://enormousbrain.com"
PAGES = json.loads((ROOT / "config/social-previews.json").read_text())
MARKER = "ENORMOUS BRAIN SOCIAL PREVIEW"


def expected(page):
    image = ORIGIN + page["image"]
    return {
        "description": page["description"],
        "og:type": "website",
        "og:site_name": "Enormous Brain",
        "og:title": page["title"],
        "og:description": page["description"],
        "og:url": page["url"],
        "og:image": image,
        "og:image:secure_url": image,
        "og:image:type": "image/png" if image.endswith(".png") else "image/jpeg",
        "og:image:width": str(page["width"]),
        "og:image:height": str(page["height"]),
        "og:image:alt": page["alt"],
        "twitter:card": "summary_large_image",
        "twitter:title": page["title"],
        "twitter:description": page["description"],
        "twitter:image": image,
        "twitter:image:alt": page["alt"],
    }


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta":
            key = attrs.get("property", attrs.get("name"))
            if key:
                self.tags.setdefault(key, []).append(attrs.get("content"))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.tags.setdefault("canonical", []).append(attrs.get("href"))


def update(source, page):
    head, end, body = source.partition("</head>")
    assert end, "Missing </head>"
    head = re.sub(r"\n?<!-- BEGIN " + MARKER + r" -->.*?<!-- END " + MARKER + r" -->\n?", "", head, flags=re.S)
    head = re.sub(r"<title\b[^>]*>.*?</title>", "", head, flags=re.S | re.I)

    def keep_tag(match):
        tag = match.group()
        parsed = Head()
        parsed.feed(tag)
        keys = parsed.tags.keys()
        return "" if any(k in ("description", "canonical") or k.startswith(("og:", "twitter:")) for k in keys) else tag

    head = re.sub(r"<(?:meta|link)\b[^>]*>", keep_tag, head, flags=re.I)
    head = re.sub(r"[ \t]+(?=\n)", "", head)
    block = [f"<!-- BEGIN {MARKER} -->", f"<title>{html.escape(page['title'])}</title>",
             f'<link rel="canonical" href="{html.escape(page["url"], quote=True)}">']
    for key, value in expected(page).items():
        attr = "property" if key.startswith("og:") else "name"
        block.append(f'<meta {attr}="{key}" content="{html.escape(value, quote=True)}">')
    block.append(f"<!-- END {MARKER} -->")
    charset = re.search(r"<meta\b[^>]*charset[^>]*>", head, flags=re.I)
    assert charset, "Missing charset"
    pos = charset.end()
    return head[:pos] + "\n" + "\n".join(block) + "\n" + head[pos:] + end + body


def dimensions(data):
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return struct.unpack(">II", data[16:24])
    assert data.startswith(b"\xff\xd8"), "Expected a PNG or JPEG image"
    pos = 2
    while pos < len(data):
        assert data[pos] == 255, "Invalid JPEG marker"
        while data[pos] == 255:
            pos += 1
        marker = data[pos]
        pos += 1
        if marker in (0xD8, 0xD9, 0x01) or 0xD0 <= marker <= 0xD7:
            continue
        length = int.from_bytes(data[pos:pos + 2], "big")
        if marker in (0xC0, 0xC1, 0xC2):
            height, width = struct.unpack(">HH", data[pos + 3:pos + 7])
            return width, height
        pos += length
    raise AssertionError("Image dimensions not found")


def fetch(url):
    request = Request(url, headers={"User-Agent": "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)"})
    with urlopen(request, timeout=30) as response:
        assert response.status == 200, (url, response.status)
        return response.read(), response.headers.get_content_type()


def check(source, page):
    head, end, _ = source.partition("</head>")
    assert end, "Missing static HTML head"
    parsed = Head()
    parsed.feed(head)
    for key, value in {**expected(page), "canonical": page["url"]}.items():
        assert parsed.tags.get(key) == [value], f"Missing, duplicated, or incorrect {key}"
    titles = re.findall(r"<title\b[^>]*>(.*?)</title>", head, flags=re.S | re.I)
    assert [html.unescape(t) for t in titles] == [page["title"]], "Incorrect title"
    assert head.index("twitter:image:alt") < 8192, "Preview tags must appear early for crawlers"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["write", "check"])
    parser.add_argument("--workspace", type=Path, default=ROOT.parent, help="Parent of the four repository checkouts")
    parser.add_argument("--live", action="store_true", help="Check production HTML and images as a link-preview crawler")
    args = parser.parse_args()
    if args.live and args.action != "check":
        parser.error("--live is only for check")
    for page in PAGES:
        if args.live:
            data, content_type = fetch(page["url"])
            assert content_type == "text/html", f"Wrong content type for {page['url']}"
            check(data.decode("utf-8"), page)
            data, content_type = fetch(ORIGIN + page["image"])
            assert content_type == expected(page)["og:image:type"], "Wrong image MIME type"
        else:
            for name in page["files"]:
                path = args.workspace / page["repo"] / name
                source = path.read_text()
                if args.action == "write":
                    revised = update(source, page)
                    assert revised.partition("</head>")[2] == source.partition("</head>")[2], "Body must remain unchanged"
                    if revised != source:
                        path.write_text(revised)
                check(path.read_text(), page)
            data = (ROOT / page["image"].lstrip("/")).read_bytes()
        assert len(data) < 5_000_000, "Share images must stay below 5 MB"
        assert dimensions(data) == (page["width"], page["height"]), "Incorrect image dimensions"
        print(f"OK {page['url']}")


if __name__ == "__main__":
    main()
