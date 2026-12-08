"""Browser checks: python tests/ui_smoke.py (Playwright + Chromium required)."""
import os
import threading
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
IMAGE = ROOT / "data/test/plastic/plastic131.jpg"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


class UISmoke(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=ROOT))
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_BIN", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
        )
        cls.base = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        self.context = self.browser.new_context(viewport={"width": 1440, "height": 1000})
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))

    def tearDown(self):
        self.context.close()
        self.assertEqual(self.errors, [])

    def test_examples_cover_all_classes_and_produce_two_real_model_outputs(self):
        self.page.goto(self.base)
        examples = self.page.locator("#samples button")
        expect(examples).to_have_count(6)
        self.assertEqual(len(set(examples.evaluate_all("items => items.map(e => e.dataset.p.split('/')[0])"))), 6)
        self.page.get_by_role("button", name="Beispielbild Plastik").click()
        expect(self.page.locator("#result .answer-card")).to_be_visible(timeout=25000)
        outputs = self.page.locator("#result .models table").first.locator("td:last-child").all_text_contents()
        self.assertEqual(len(outputs), 2)
        for value in outputs:
            self.assertRegex(value, r"^\d+ %$")
        self.page.get_by_text("Alle Klassenwerte").click()
        expect(self.page.locator("#result .probs tr")).to_have_count(7)

    def test_upload_reports_decode_failure_and_recovers(self):
        self.page.goto(self.base)
        upload = self.page.locator("#file")
        upload.set_input_files({"name": "kaputt.png", "mimeType": "image/png", "buffer": b"invalid"})
        expect(self.page.locator("#status")).to_contain_text("nicht geöffnet")
        upload.set_input_files(IMAGE)
        expect(self.page.locator("#result .answer-card")).to_be_visible(timeout=25000)
        expect(self.page.locator("#stage canvas")).to_be_visible()
        expect(self.page.locator("#status")).not_to_contain_text("nicht geöffnet")

    def test_quiz_answers_updates_score_and_advances_to_different_image(self):
        self.page.goto(self.base + "/#quiz")
        photo = self.page.locator("#qimg img")
        self.page.wait_for_function("document.querySelector('#qimg img').naturalWidth > 0")
        first = photo.get_attribute("src")
        self.page.locator("#binpick button").first.click()
        expect(self.page.locator("#score")).to_contain_text("von 1 richtig")
        expect(self.page.locator("#binpick .right")).to_have_count(1)
        expect(self.page.locator("#feedback .ai")).to_contain_text("Modell A:", timeout=25000)
        self.page.get_by_role("button", name="Nächstes Teil").click()
        expect(self.page.locator("#quiz-round")).to_contain_text("02")
        self.assertNotEqual(first, photo.get_attribute("src"))

    def test_guide_shortcut_targets_the_matching_bin_on_mobile(self):
        self.page.set_viewport_size({"width": 320, "height": 720})
        self.page.goto(self.base)
        self.page.locator("#binrow").get_by_role("link", name="Papiertonne", exact=False).click()
        expect(self.page).to_have_url(self.base + "/#guide/blau")
        target = self.page.get_by_role("heading", name="Papiertonne", exact=True)
        expect(target).to_be_focused()
        expect(self.page.locator(".bottombar [aria-current=page]")).to_have_text("Tonnen")
        for route in ["scan", "quiz", "guide", "info"]:
            self.page.locator(f".bottombar [data-tab={route}]").click()
            expect(self.page.locator(f"#{route}")).to_be_visible()
            self.assertTrue(self.page.evaluate("document.documentElement.scrollWidth <= innerWidth"), route)

    def test_camera_track_ends_after_navigation(self):
        self.page.goto(self.base)
        self.page.get_by_role("button", name="Kamera öffnen").click()
        expect(self.page.get_by_role("button", name="Foto aufnehmen")).to_be_enabled(timeout=10000)
        self.page.evaluate("window.testTrack = document.querySelector('#stage video').srcObject.getVideoTracks()[0]")
        self.page.locator(".tabs [data-tab=quiz]").click()
        self.page.wait_for_function("window.testTrack.readyState === 'ended'")
        self.page.locator(".tabs [data-tab=scan]").click()
        expect(self.page.get_by_role("button", name="Kamera öffnen")).to_be_visible()
        expect(self.page.locator("#stage .ph")).to_be_visible()

    def test_unavailable_models_leave_an_actionable_message(self):
        self.page.route("**/models/**", lambda route: route.abort())
        self.page.goto(self.base)
        self.page.locator("#file").set_input_files(IMAGE)
        expect(self.page.locator("#result")).to_contain_text("Seite neu laden", timeout=10000)
        expect(self.page.locator("#stage .busy")).to_be_hidden()

    def test_lab_pages_share_the_navigation_and_handle_missing_training_data(self):
        self.page.set_viewport_size({"width": 390, "height": 800})
        self.page.goto(self.base + "/evaluate.html")
        expect(self.page.get_by_role("heading", level=1)).to_contain_text("Modellvergleich")
        self.page.get_by_role("link", name="Training A").click()
        expect(self.page.get_by_role("heading", level=1)).to_contain_text("Modell A")
        self.page.get_by_role("button", name="Training starten").click()
        expect(self.page.locator("#log")).to_contain_text("Trainingsdaten fehlen")
        expect(self.page.get_by_role("button", name="Training starten")).to_be_enabled()
        self.assertTrue(self.page.evaluate("document.documentElement.scrollWidth <= innerWidth"))

    def test_evaluation_shows_results_from_a_real_photo_and_discloses_missing_set(self):
        # A one-photo subset runs the real inference path without a full benchmark.
        self.page.route("**/data/test/index.json", lambda route: route.fulfill(json=["plastic/plastic131.jpg"]))
        self.page.goto(self.base + "/evaluate.html")
        self.page.get_by_role("button", name="Auswertung starten").click()
        expect(self.page.locator("#st")).to_contain_text("Auswertung fertig", timeout=25000)
        expect(self.page.locator("#st")).to_contain_text("Nicht vorhanden: Testsatz 2")
        outcomes = self.page.locator(".res tr.sum").first.locator("td:not(:first-child)").all_text_contents()
        self.assertEqual(len(outcomes), 3)
        for value in outcomes:
            self.assertRegex(value, r"^(0|100),0 %$")


if __name__ == "__main__":
    unittest.main(verbosity=2)
