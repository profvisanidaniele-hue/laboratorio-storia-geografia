"""Verify the publication contract without external dependencies."""
import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]


def catalog():
    source = (ROOT / "catalogo.js").read_text()
    prefix = "globalThis.LAB_CATALOG = "
    if not source.startswith(prefix) or not source.strip().endswith(";"):
        raise ValueError("Formato del catalogo non riconosciuto")
    return json.loads(source.strip()[len(prefix):-1])


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.values = []
        self.ids = []

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        if "id" in attributes:
            self.ids.append(attributes["id"])
        for name in ("href", "src"):
            if attributes.get(name):
                self.values.append(attributes[name])
        if tag == "meta" and attributes.get("http-equiv", "").lower() == "refresh":
            self.values.append(attributes["content"].split("url=", 1)[1])


class CatalogChecks(unittest.TestCase):
    def test_activity_metadata_and_files(self):
        entries = catalog()
        self.assertIsInstance(entries, list)
        self.assertTrue(entries, "Il catalogo è vuoto")
        covers = json.loads((ROOT / "assets/copertine.js").read_text().partition(" = ")[2].strip()[:-1])
        files = set()
        for item in entries:
            with self.subTest(file=item.get("file")):
                self.assertRegex(item["file"], r"^[a-z0-9][a-z0-9-]*\.html$")
                self.assertNotIn(item["file"], {"index.html", "gestione.html", "offline.html", "spagna.html"})
                self.assertNotIn(item["file"], files)
                files.add(item["file"])
                self.assertTrue((ROOT / item["file"]).is_file())
                self.assertIn(item["classLevel"], ("1", "2", "3"))
                self.assertIn(item["subject"], ("storia", "geografia"))
                self.assertIn(item["cover"], covers)
                self.assertIs(type(item["hidden"]), bool)
                self.assertIs(type(item["offline"]), bool)
                for key, limit in (("title", 160), ("description", 500), ("tag", 60)):
                    self.assertIsInstance(item[key], str)
                    self.assertTrue(item[key].strip())
                    self.assertLessEqual(len(item[key]), limit)
                if item["offline"] and not item["hidden"]:
                    self.assertLess((ROOT / item["file"]).stat().st_size, 1024 * 1024)

    def test_local_references(self):
        for page in ROOT.glob("*.html"):
            with self.subTest(page=page.name):
                refs = References()
                source = page.read_text()
                refs.feed(source)
                refs.values += re.findall(r'"href":\s*"(\./[^"]+)"', source)
                self.assertEqual(len(refs.ids), len(set(refs.ids)), "ID HTML duplicati")
                for reference in refs.values:
                    url = urlsplit(reference)
                    if url.scheme or url.netloc:
                        continue
                    if not url.path:
                        if url.fragment:
                            self.assertIn(url.fragment, refs.ids, reference)
                        continue
                    target = (page.parent / unquote(url.path)).resolve()
                    self.assertTrue(target.is_relative_to(ROOT) and target.is_file(), reference)

    def test_pwa_file_references(self):
        manifest = json.loads((ROOT / "manifest.webmanifest").read_text())
        self.assertEqual(manifest["scope"], "./")
        self.assertEqual(manifest["start_url"], "./")
        icons = {icon["sizes"] for icon in manifest["icons"]}
        self.assertEqual(icons, {"192x192", "512x512"})
        worker = (ROOT / "sw.js").read_text()
        list_source = worker.split("const coreAssets = [", 1)[1].split("];", 1)[0]
        core = re.findall(r"'([^']+)'", list_source)
        for path in [*core, *(icon["src"] for icon in manifest["icons"])]:
            self.assertTrue((ROOT / path).is_file(), path)
        self.assertNotIn("gestione.html", core)
        self.assertFalse(any(path.endswith((".docx", ".pdf")) for path in core))

    def test_teacher_attachment_removed(self):
        path = ROOT / "risorgimento.html"
        source = path.read_text()
        self.assertNotIn("Moti_1820_1830_Soluzioni_docente.docx", source)
        self.assertNotIn("teacherfiles", source)
        self.assertNotIn("Area docente", source)
        self.assertLess(path.stat().st_size, 64 * 1024)


if __name__ == "__main__":
    unittest.main()
