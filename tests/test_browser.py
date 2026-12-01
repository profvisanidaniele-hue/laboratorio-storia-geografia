"""Browser checks for student flows, publishing and offline updates."""
import datetime
import json
import os
import shutil
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from scripts.serve import PREFIX, PublicFiles
from test_catalogo import catalog


class QuietPublicFiles(PublicFiles):
    def log_message(self, *_):
        pass

    def do_GET(self):
        override = getattr(self.server, "catalog_override", None)
        if override is not None and self.path.split("?", 1)[0] == PREFIX + "catalogo.js":
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(override)))
            self.end_headers()
            self.wfile.write(override)
            return
        super().do_GET()


class BrowserChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), QuietPublicFiles)
        Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.base = f"http://127.0.0.1:{cls.server.server_port}{PREFIX}"
        cls.playwright = sync_playwright().start()
        executable = os.getenv("LAB_CHROMIUM") or shutil.which("chromium")
        cls.browser = cls.playwright.chromium.launch(executable_path=executable)
        cls.addClassCleanup(cls.server.server_close)
        cls.addClassCleanup(cls.server.shutdown)
        cls.addClassCleanup(cls.playwright.stop)
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.context = self.browser.new_context(
            viewport={"width": 390, "height": 844},
            has_touch=True,
            reduced_motion="reduce",
            permissions=["clipboard-read", "clipboard-write"],
        )
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.page.set_default_timeout(5000)
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.addCleanup(lambda: setattr(self.server, "catalog_override", None))

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def go(self, path=""):
        self.page.goto(self.base + path, wait_until="load")

    def test_all_activities_load_and_fit(self):
        for width, height in ((320, 640), (768, 1024), (1366, 768), (1920, 1080)):
            self.page.set_viewport_size({"width": width, "height": height})
            for path in ["index.html", "gestione.html", *(row["file"] for row in catalog())]:
                with self.subTest(width=width, page=path):
                    response = self.page.goto(self.base + path, wait_until="load")
                    self.assertEqual(response.status, 200)
                    self.assertEqual(self.page.locator("h1").count(), 1)
                    self.assertLessEqual(self.page.evaluate("document.documentElement.scrollWidth"), width + 1)

    def test_catalog_search_share_and_redirects(self):
        self.go("index.html")
        page = self.page
        visible = [row for row in catalog() if not row["hidden"]]
        expect(page.locator("article.activity")).to_have_count(len(visible))
        page.get_by_role("button", name="Seconda", exact=True).click()
        page.get_by_role("button", name="Geografia", exact=True).click()
        page.locator("#search").fill("spagna")
        expect(page.locator("article.activity")).to_have_count(1)
        page.get_by_role("button", name="Condividi questo percorso").click()
        expect(page.locator("#catalog-feedback")).to_have_text("Link copiato.")
        url = page.evaluate("navigator.clipboard.readText()")
        self.assertIn("classe=2&materia=geografia&q=spagna", url)
        page.goto(url)
        expect(page.locator("article.activity")).to_have_count(1)
        page.locator("a.open").click()
        expect(page).to_have_url(self.base + "atlante-spagna.html")
        page.get_by_role("link", name="Torna al laboratorio").click()
        expect(page).to_have_url(self.base + "index.html#catalogo")
        self.go("index%20%281%29.html")
        expect(page).to_have_url(self.base + "index.html")
        self.go("spagna.html")
        expect(page).to_have_url(self.base + "atlante-spagna.html")

    def test_chronologies_with_keyboard_and_touch(self):
        page = self.page
        for path in ("storia-terra.html", "comparsa-uomo.html"):
            with self.subTest(page=path):
                self.go(path)
                slider = page.get_by_role("slider")
                slider.focus()
                for _ in range(5):
                    page.keyboard.press("ArrowRight")
                    page.keyboard.press("Tab")
                    page.keyboard.press("Enter")
                expect(page.locator("#reveal")).to_be_focused()
                page.keyboard.press("Enter")
                expect(page.locator("#result-title")).to_be_focused()
                page.locator("#back").press("Enter")
                expect(slider).to_be_focused()
                page.locator("#reset").click()
                expect(page.locator("#reveal")).to_be_disabled()
                page.locator("#timeline").tap()
                expect(page.locator("#counter")).to_contain_text("Mancano 4 ipotesi")

    def test_explorations_keyboard_prediction(self):
        self.go("atlante-esplorazioni.html")
        page = self.page
        page.locator("#t-colombo").click()
        page.locator("#overview").click()
        expect(page.locator("#svg")).to_have_attribute("viewBox", "0.0 0.0 1275.0 650.0")
        page.locator("#prediction summary").press("Enter")
        page.locator("#prediction-lon").fill("-68")
        page.locator("#prediction-lat").fill("18")
        page.locator("#prediction-form button").press("Enter")
        expect(page.locator("#prediction-status")).to_contain_text("Previsione segnata")
        page.locator("#next").click()
        expect(page.locator("#prediction-status")).to_contain_text("Distanza dalla previsione")
        page.locator("#wind").click()
        expect(page.locator("#wind")).to_have_attribute("aria-pressed", "true")

    def test_spain_quiz_and_projection(self):
        self.go("atlante-spagna.html")
        page = self.page
        page.locator(".place-btn").first.click()
        page.locator("[data-mode=riconosci]").click()
        page.locator("#choices .choice").first.press("Enter")
        expect(page.locator("#next")).to_be_visible()
        page.locator("[data-mode=trova]").click()
        page.locator("#hint").click()
        page.locator("#reveal").click()
        expect(page.locator("#next")).to_be_visible()
        page.locator("[data-mode=ragiona]").click()
        expect(page.locator("#choices .choice").first).to_be_visible()
        page.locator("[data-mode=sfida]").click()
        page.locator("#map-coordinate summary").press("Enter")
        page.locator("#map-x").fill("300")
        page.locator("#map-y").fill("200")
        page.locator("#map-coordinate-form button").press("Enter")
        expect(page.locator("#next")).to_be_focused()
        page.locator("#solutionToggle").click()
        expect(page.locator("#solutionToggle")).to_have_attribute("aria-pressed", "true")

    def test_earth_simulation_leap_year(self):
        self.page.clock.set_fixed_time(datetime.datetime(2028, 3, 1, 12, tzinfo=datetime.timezone.utc))
        self.go("rivoluzione-terrestre.html")
        page = self.page
        page.locator("#today").click()
        expect(page.locator("#date")).to_have_text("1 marzo")
        page.locator('[data-d="172"]').click()
        expect(page.locator("#sN")).to_have_text("Estate")
        expect(page.locator("#sS")).to_have_text("Inverno")
        page.locator("#axis").select_option("straight")
        expect(page.locator("#sN")).to_have_text("Nessuna")
        page.locator("#vSide").click()
        expect(page.locator("#view")).to_be_disabled()
        page.locator("#play").click()
        expect(page.locator("#play")).to_have_text("Pausa")
        page.locator("#play").click()

    def test_risorgimento_focus_handouts_and_print(self):
        self.go("risorgimento.html")
        page = self.page
        expect(page.locator("#nav button")).to_have_count(7)
        page.locator('[data-step="1"]').press("Enter")
        expect(page.locator('[data-step="1"]')).to_be_focused()
        page.locator('[data-tab="3"]').press("Enter")
        page.locator("[data-act=reveal]").press("Enter")
        expect(page.locator("[data-act=reveal]")).to_be_focused()
        expect(page.locator(".solution")).to_be_visible()
        expect(page.get_by_text("Area docente", exact=True)).to_have_count(0)
        page.locator("#mode").click()
        expect(page.locator("#mode")).to_have_attribute("aria-pressed", "true")
        page.locator("#mode").click()
        page.locator('[data-step="0"]').click()
        link = page.locator("a[download]").first
        resource = self.context.request.get(self.base + link.get_attribute("href").removeprefix("./"))
        self.assertEqual(resource.status, 200)
        self.assertTrue(resource.body().startswith(b"%PDF-"))
        page.evaluate("window.print=()=>window.printCalled=true")
        page.get_by_role("button", name="Stampa la tappa").click()
        self.assertTrue(page.evaluate("window.printCalled"))

    def test_curtis_keyboard_and_privacy(self):
        self.go("curtis.html")
        page = self.page
        storage = "storia-geografia:curtis:v4"
        expect(page.locator("#startNew")).to_be_focused()
        for _ in range(9):
            page.keyboard.press("Tab")
            self.assertTrue(page.evaluate("!!document.activeElement.closest('#ovStart')"))
        page.locator("#startNew").click()
        self.assertIsNone(page.evaluate("(key)=>localStorage.getItem(key)", storage))
        page.reload()
        page.locator("#keep-session").check()
        page.locator("#startNew").click()
        page.locator("#vMore").click()
        page.locator("#vKeyboard").click()
        expect(page.locator("#cv")).to_be_focused()
        page.keyboard.press("Shift+Enter")
        state = page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))", storage)
        self.assertEqual(len(state["bld"]), 1)
        page.locator("#vImm").click()
        expect(page.get_by_role("navigation", name="Laboratorio")).to_be_hidden()
        page.locator("#immExit").click()
        expect(page.get_by_role("navigation", name="Laboratorio")).to_be_visible()
        page.locator("#vMore").click()
        page.locator("#save").click()
        page.locator("#nomi").fill("CODICE-FITTIZIO")
        page.locator("#sClose").click()
        self.assertIsNone(page.evaluate("localStorage.getItem('curtis-v4-nomi')"))
        page.reload()
        page.locator("#startResume").click()
        page.locator("#vMore").click()
        page.locator("#save").click()
        expect(page.locator("#nomi")).to_have_value("")
        page.locator("#sClose").click()
        page.locator("#vMore").click()
        page.locator("#vFiles").click()
        with page.expect_download() as downloaded:
            page.locator("#vExport").click()
        data = json.loads(downloaded.value.path().read_text())
        self.assertEqual(len(data["bld"]), 1)
        self.assertNotIn("answers", data)
        page.once("dialog", lambda dialog: dialog.accept())
        page.locator("#vClear").click()
        self.assertIsNone(page.evaluate("(key)=>localStorage.getItem(key)", storage))
        page.reload()
        expect(page.locator("#startResume")).to_be_disabled()
        page.locator("#vImport").set_input_files({
            "name": "curtis.json",
            "mimeType": "application/json",
            "buffer": json.dumps(data).encode(),
        })
        expect(page.locator("#ovStart")).to_be_hidden()

    def test_editor_exports_a_single_catalog_and_detects_conflicts(self):
        page = self.page
        self.go("gestione.html")
        count = len(catalog())
        expect(page.locator("#list .activity")).to_have_count(count)
        page.get_by_role("button", name="Nascondi", exact=True).first.click()
        page.locator("#title").fill("Attività sintetica")
        page.locator("#description").fill("Una scheda di prova.")
        page.locator("#file").set_input_files({
            "name": "prova.html",
            "mimeType": "text/html",
            "buffer": b"<!doctype html><title>Prova</title>",
        })
        page.locator("#save").click()
        expect(page.locator("#list .activity")).to_have_count(count + 1)
        with page.expect_download() as downloaded:
            page.locator("#download").click()
        source = downloaded.value.path().read_text()
        payload = json.loads(source.removeprefix("globalThis.LAB_CATALOG = ").strip()[:-1])
        self.assertEqual(payload[-1]["file"], "attivita-sintetica.html")
        self.assertTrue(payload[0]["hidden"])
        self.server.catalog_override = self.catalog_bytes(payload)
        page.locator("#download").click()
        expect(page.locator("#publishStatus")).to_contain_text("Il catalogo online è cambiato.")

    @staticmethod
    def catalog_bytes(entries):
        return ("globalThis.LAB_CATALOG = " + json.dumps(entries) + ";").encode()

    def test_pwa_offline_activation_and_cache_removal(self):
        self.go()
        page = self.page
        page.wait_for_function("!!navigator.serviceWorker.controller")
        page.locator("#offline-info").click()
        expect(page.locator("#catalog-feedback")).to_contain_text("Disponibili offline")
        manifest = self.context.request.get(self.base + "manifest.webmanifest")
        self.assertIn("application/manifest+json", manifest.headers["content-type"])
        self.context.set_offline(True)
        self.go("storia-terra.html")
        expect(page.locator("#position")).to_be_visible()
        self.go("risorgimento.html")
        expect(page.locator("h1")).to_have_text("Questa pagina richiede una connessione")
        self.context.set_offline(False)
        self.go()
        entries = catalog()
        removed = next(entry for entry in entries if entry["file"] == "storia-terra.html")
        removed["hidden"] = True
        self.server.catalog_override = self.catalog_bytes(entries)
        page.evaluate("async () => { const registration=await navigator.serviceWorker.ready; await registration.update(); }")
        expect(page.locator("#update-app")).to_be_visible(timeout=12000)
        page.locator("#update-app").click()
        page.wait_for_function("!!navigator.serviceWorker.controller")
        page.wait_for_function("""async () => {
          const keys=await caches.keys();
          return keys.length===1 && !(await caches.match(new URL('storia-terra.html',location.href)));
        }""")
        self.context.set_offline(True)
        self.go("storia-terra.html")
        expect(page.locator("h1")).to_have_text("Questa pagina richiede una connessione")

    def test_accessibility_baseline(self):
        script = os.getenv("LAB_AXE_SCRIPT")
        if not script:
            self.skipTest("Imposta LAB_AXE_SCRIPT per eseguire axe-core.")
        for path in ["index.html", "gestione.html", *(row["file"] for row in catalog())]:
            with self.subTest(page=path):
                self.go(path)
                self.page.add_script_tag(path=str(Path(script)))
                violations = self.page.evaluate("""async () => {
                  const results = await axe.run({runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
                  return results.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
                }""")
                self.assertEqual(violations, [])


if __name__ == "__main__":
    unittest.main()
