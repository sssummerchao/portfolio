"""Extract editable content and source spans from the checked-in Webflow pages."""

import json
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "src/content/case-studies"
SLUGS = (
    "bone-hunters", "community-threads", "lavender-haze", "spatial",
    "levelten-energy", "sentimental-cloud", "noya",
)
VOID = {"br", "img", "source", "hr", "input", "wbr"}


class Node:
    def __init__(self, tag, attrs, start, open_end):
        self.tag = tag
        self.attrs = dict(attrs)
        self.start = start
        self.open_end = open_end
        self.close_start = open_end
        self.end = open_end
        self.children = []

    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, Node):
                yield from child.walk()

    def has_class(self, name):
        return name in self.attrs.get("class", "").split()

    def with_class(self, name):
        return [node for node in self.walk() if node.has_class(name)]

    def text(self):
        if self.tag == "br":
            return "\n"
        return "".join(child if isinstance(child, str) else child.text() for child in self.children)


class Snapshot(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source
        self.lines = [0]
        self.utf16 = [0]
        for index, char in enumerate(source):
            self.utf16.append(self.utf16[-1] + (2 if ord(char) > 0xFFFF else 1))
            if char == "\n":
                self.lines.append(index + 1)
        self.stack = [Node("root", (), 0, 0)]
        self.feed(source)

    def source_offset(self):
        line, column = self.getpos()
        return self.lines[line - 1] + column

    def handle_starttag(self, tag, attrs):
        start = self.source_offset()
        node = Node(tag, attrs, start, start + len(self.get_starttag_text()))
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    handle_startendtag = handle_starttag

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            node = self.stack[index]
            if node.tag == tag:
                node.close_start = self.source_offset()
                node.end = self.source.index(">", node.close_start) + 1
                del self.stack[index:]
                return

    def handle_data(self, text):
        self.stack[-1].children.append(text)

    def span(self, node):
        assert node.end > node.start, (node.tag, node.start)
        return [self.utf16[x] for x in (node.start, node.open_end, node.close_start, node.end)]


def extract(slug):
    source = (CONTENT / f"{slug}.html").read_text()
    snapshot = Snapshot(source)
    root = snapshot.stack[0]
    intro, *sections, footer = [node for node in root.children if isinstance(node, Node)]
    assert intro.has_class("project-section") and footer.has_class("footer")
    assert all(node.tag == "section" for node in sections)
    media = {}

    def image(node):
        path = node.attrs["src"]
        assert path.startswith(f"/images/case-studies/{slug}/"), path
        assert (ROOT / "public" / path.lstrip("/")).is_file(), path
        alt = node.attrs.get("alt", "")
        media.setdefault(path, alt)
        return {"image": path, "span": snapshot.span(node), "alt": alt}

    title = intro.with_class("project-title")[0]
    duration = intro.with_class("titles")[0]
    overview = intro.with_class("overview-paragraph")[0]
    cover = image(next(node for node in intro.walk() if node.tag == "img"))
    details = [
        {"label": node.with_class("titles")[0].text().strip(), "body": node.with_class("text-in-card")[0].text().strip()}
        for node in intro.with_class("top-col")
    ]
    project = {
        "slug": slug, "title": title.text().strip(), "duration": duration.text().strip(),
        "overview": overview.text().strip(), "cover": cover["image"], "details": details,
        "sections": [], "media": media, "sourceHash": sha256(source.encode()).hexdigest(),
        "intro": {
            "span": snapshot.span(intro), "title": snapshot.span(title), "duration": snapshot.span(duration),
            "overview": snapshot.span(overview), "cover": cover,
            "details": snapshot.span(intro.with_class("_3-cols")[0]),
        },
        "footer": snapshot.span(footer),
    }

    for index, section in enumerate(sections, 1):
        section_id = f"{slug}-section-{index}"
        entry = {"id": section_id, "span": snapshot.span(section), "fields": {}, "items": []}
        excluded = set()
        for field, class_name in (("label", "titles"), ("heading", "project-heading"), ("body", "project-page-paragraph")):
            matches = section.with_class(class_name)
            if matches:
                node = matches[0]
                entry["fields"][field] = {"value": node.text().strip(), "span": snapshot.span(node)}
                excluded.add(node)

        for node in section.walk():
            if node in excluded:
                continue
            item = None
            if node.has_class("w-layout-grid"):
                images = [child for child in node.walk() if child.tag == "img"]
                assert images and all(child in node.children for child in images), (slug, "nested gallery")
                item = {"kind": "gallery", "span": snapshot.span(node), "gallery": [image(child) for child in images]}
                excluded.update(images)
            elif node.tag in ("p", "h1", "h2", "h3"):
                item = {"kind": "text", "span": snapshot.span(node), "text": node.text().strip()}
            elif node.tag == "img":
                item = {"kind": "image", **image(node)}
            elif node.tag == "iframe":
                source_url = urlparse(node.attrs["src"])
                assert source_url.hostname == "www.youtube.com" and source_url.path.startswith("/embed/")
                video_id = source_url.path.removeprefix("/embed/")
                assert len(video_id) == 11
                item = {"kind": "youtube", "span": snapshot.span(node), "videoId": video_id}
            elif node.tag in ("a", "video"):
                raise ValueError(f"{slug}: unsupported content element {node.tag}")

            if item:
                item["id"] = f"{section_id}-item-{len(entry['items']) + 1}"
                entry["items"].append(item)

        project["sections"].append(entry)

    mapped_images = 1 + sum(
        len(item["gallery"]) if item["kind"] == "gallery" else int(item["kind"] == "image")
        for section in project["sections"] for item in section["items"]
    )
    assert mapped_images == sum(node.tag == "img" for node in root.walk()) - 1, slug
    return project


if __name__ == "__main__":
    projects = {slug: extract(slug) for slug in SLUGS}
    output = CONTENT / "editorial-studies.json"
    output.write_text(json.dumps(projects, ensure_ascii=False, indent=2) + "\n")
