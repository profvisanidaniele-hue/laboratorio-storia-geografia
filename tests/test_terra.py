"""Browser acceptance checks for the teacher-led Earth lab."""
from pathlib import Path
import os
import shutil
import unittest
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from scripts.serve import PREFIX, make_server

AXE = os.getenv('LAB_AXE_SCRIPT')
EVIDENCE = os.getenv('LAB_TERRA_EVIDENCE')
PHASES = (8, 6, 8)
SHEETS = ((0, 3, 5, 'sfere'), (0, 6, 5, 'strati'), (1, 4, 6, 'wegener'), (2, 6, 5, 'placche'))


class EarthLabChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server = make_server(port=0)
        server.RequestHandlerClass.log_message = lambda *args: None
        Thread(target=server.serve_forever, daemon=True).start()
        cls.base = f'http://127.0.0.1:{server.server_port}{PREFIX}'
        cls.addClassCleanup(server.server_close)
        cls.addClassCleanup(server.shutdown)
        playwright = sync_playwright().start()
        cls.addClassCleanup(playwright.stop)
        cls.browser = playwright.chromium.launch(executable_path=os.getenv('LAB_CHROMIUM') or shutil.which('chromium'))
        cls.addClassCleanup(cls.browser.close)
        cls.evidence = Path(EVIDENCE) if EVIDENCE else None
        if cls.evidence:
            cls.evidence.mkdir(exist_ok=True, parents=True)

    def setUp(self):
        self.context = self.browser.new_context(
            viewport={'width': 1366, 'height': 768}, has_touch=True,
            permissions=['clipboard-read', 'clipboard-write'],
        )
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.page.set_default_timeout(4500)
        self.errors = []
        self.requests = set()
        self.page.on('pageerror', lambda error: self.errors.append(str(error)))
        self.page.on('console', lambda message: self.errors.append(message.text) if message.type == 'error' else None)
        self.page.on('response', lambda response: self.errors.append(f'{response.status} {response.url}') if response.status >= 400 else None)
        self.page.on('request', lambda request: self.requests.add(request.url))

    def tearDown(self):
        self.assertEqual(self.errors, [])
        self.assertTrue(all(url.startswith(self.base) for url in self.requests), self.requests)

    def control(self, id):
        return self.page.locator('#' + id)

    def click(self, id):
        self.control(id).click()

    def go(self, module=None, phase=0):
        self.page.goto(self.base + 'laboratorio-terra.html')
        if module is not None:
            self.click(f'module-{module}')
            self.click(f'fase-{phase}')

    def phase(self, phase):
        self.click(f'fase-{phase}')

    def slider(self, value, name='progress'):
        self.control(name).fill(str(value))

    def capture(self, name):
        if self.evidence:
            self.page.evaluate('window.scrollTo(0,0)')
            self.page.screenshot(path=self.evidence / (name + '.png'), full_page=True)

    def test_T01_T05_catalog_navigation_controls_and_isolated_reset(self):
        page = self.page
        page.goto(self.base + 'index.html?classe=1&materia=geografia#catalogo')
        cards = page.locator('article.activity')
        self.assertEqual(cards.count(), 2)
        card = cards.filter(has_text='Laboratorio della Terra')
        expect(card.locator('.illustration svg')).to_be_visible()
        card.get_by_role('button', name='Condividi link').click()
        self.assertEqual(page.evaluate('navigator.clipboard.readText()'), self.base + 'laboratorio-terra.html')
        page.evaluate("""() => {
          navigator.clipboard.writeText = () => Promise.reject(new Error('Permesso simulato'));
          window.prompt = (_, url) => { window.manualShare = url; return null; };
        }""")
        card.get_by_role('button', name='Condividi link').click()
        expect(page.locator('#catalog-feedback')).to_contain_text('copia manuale')
        self.assertEqual(page.evaluate('window.manualShare'), self.base + 'laboratorio-terra.html')
        card.get_by_role('link', name='Apri Laboratorio della Terra').click()
        expect(page).to_have_url(self.base + 'laboratorio-terra.html')
        expect(page.locator('.module-card')).to_have_count(3)
        for module, count in enumerate(PHASES):
            self.click(f'module-{module}')
            for phase in reversed(range(count)):
                self.phase(phase)
                expect(self.control(f'fase-{phase}')).to_have_attribute('aria-current', 'step')
            self.click('next')
            self.click('previous')
            self.click('menu')
        self.click('module-0')
        self.phase(4)
        self.slider(85, 'longitude')
        self.click('open-globe')
        self.click('layer-1')
        self.click('domande')
        expect(self.control('phase-title')).to_have_text('Domande guida')
        expect(page.locator('.answer')).to_have_count(0)
        self.click('quaderno')
        self.click('add-note')
        self.click('manuale')
        expect(page.locator('.notebook')).to_contain_text('56–59')
        self.click('esperimento')
        expect(self.control('layer-1')).to_have_attribute('aria-pressed', 'true')
        self.click('schermo')
        expect(self.control('schermo')).to_have_attribute('aria-pressed', 'true')
        self.click('schermo')
        expect(self.control('schermo')).to_have_attribute('aria-pressed', 'false')
        self.click('reset')
        expect(self.control('longitude')).to_have_value('30')
        self.click('quaderno')
        expect(page.locator('.note-sheet li')).to_have_count(1)
        self.assertEqual(page.evaluate('Object.keys(localStorage)'), [])
        page.get_by_role('link', name='Torna al laboratorio').click()
        expect(page).to_have_url(self.base + 'index.html#catalogo')

    def test_M101_M106_spheres_relations_globe_and_review(self):
        self.go(0)
        page = self.page
        expect(page.locator('img.photo')).to_be_visible()
        expect(page.locator('.answer')).to_have_count(0)
        self.phase(1)
        for i, term in enumerate(('rocciosa rigida', 'acque terrestri', 'involucro di gas', 'esseri viventi')):
            self.control(f'sphere-{i}').tap()
            expect(page.locator('.answer')).to_contain_text(term)
            expect(page.locator('svg.scene path')).to_have_count(1)
            self.capture(f'm1-maschera-{i}')
        self.phase(2)
        for i, term in enumerate(('Idrosfera e litosfera', 'Biosfera', 'Atmosfera e idrosfera')):
            self.click(f'question-{i}')
            expect(page.locator('.answer')).to_have_count(0)
            self.click('explain')
            expect(page.locator('.answer')).to_contain_text(term)
            self.click('explain')
            expect(page.locator('.answer')).to_have_count(0)
        self.phase(4)
        canvas = self.control('globo')
        page.wait_for_function("document.querySelector('#globo').getContext('2d').getImageData(170,170,1,1).data[3] === 255")
        before = canvas.evaluate('canvas => canvas.toDataURL()')
        self.slider(-100, 'longitude')
        self.assertNotEqual(before, canvas.evaluate('canvas => canvas.toDataURL()'))
        self.click('open-globe')
        for index, term in enumerate(('roccioso', 'rocce solide', 'liquido', 'solido')):
            self.click(f'layer-{index}')
            expect(page.locator('.answer')).to_contain_text(term)
            self.capture(f'm1-strato-{index}')
        self.click('scale')
        self.click('layer-0')
        r = page.locator('.globe-view circle')
        self.assertLess(float(r.nth(0).get_attribute('r')) - float(r.nth(1).get_attribute('r')), 1)
        self.click('open-globe')
        expect(self.control('longitude')).to_have_value('-100')
        self.phase(5)
        expect(page.locator('.answer')).to_have_count(0)
        self.click('explain')
        expect(page.locator('.answer')).to_contain_text('parte superiore rigida del mantello')
        self.capture('m1-litosfera')
        self.phase(7)
        for i, correct in enumerate((1, 0, 2, 0)):
            self.click(f'question-{i}')
            self.click(f'choose-{(correct + 1) % 3}')
            expect(page.get_by_text('Discutiamo e proviamo ancora.')).to_be_visible()
            expect(page.locator('.answer')).to_have_count(0)
            self.click(f'choose-{correct}')
            expect(page.locator('.answer')).to_be_visible()
        self.click('reset')
        expect(page.locator('.answer')).to_have_count(0)

    def piece_position(self, n):
        return self.page.locator(f'[data-piece="{n}"]').get_attribute('transform')

    def drag_piece(self, n, *, touch=False, cancelled=False, blur=False):
        page = self.page
        board = page.locator('.puzzle')
        self.control(f'piece-{n}').scroll_into_view_if_needed()
        board.evaluate("element => element.scrollIntoView({block:'center'})")
        point = board.evaluate("""(board,n) => {
          const g = board.querySelector('[data-piece="' + n + '"]');
          const path=g.querySelector('path');
          const r=g.getBoundingClientRect();
          for (let y=r.top+4;y<r.bottom-4;y+=4)
            for(let x=r.left+4;x<r.right-4;x+=4) {
              const point=new DOMPoint(x,y).matrixTransform(path.getScreenCTM().inverse());
              if(path.isPointInFill(point) && document.elementFromPoint(x,y)?.closest('[data-piece]') === g)
                return {x,y};
            }
          return null;
        }""", n)
        self.assertIsNotNone(point, f'No visible hit area for {n}')
        x,y = point['x'], point['y']
        before = self.piece_position(n)
        if touch:
            session = self.context.new_cdp_session(page)
            session.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
            session.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':[{'x':x+26,'y':y+16}]})
            session.send('Input.dispatchTouchEvent', {'type':'touchCancel' if cancelled else 'touchEnd','touchPoints':[]})
            session.detach()
        else:
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x+26, y+16, steps=3)
            if blur:
                page.evaluate("window.dispatchEvent(new Event('blur'))")
            page.mouse.up()
        if cancelled or blur:
            self.assertEqual(before, self.piece_position(n))
        else:
            self.assertNotEqual(before, self.piece_position(n))

    def test_M201_M205_atlantic_clues_and_puzzle(self):
        self.go(1)
        page = self.page
        self.click('shelf')
        expect(self.control('south-america').locator('path')).to_have_count(2)
        self.slider(48, 'atlantic-shift')
        self.assertAlmostEqual(float(self.control('south-america').get_attribute('transform').split('(')[1].split()[0]), 55.68)
        self.capture('m2-atlantico')
        self.click('explain')
        expect(page.locator('.answer')).to_contain_text('1912')
        self.phase(1)
        for i in range(4):
            self.click(f'clue-{i}')
            expect(page.locator('.answer')).to_have_count(0)
            if i in (1, 2):
                self.click('distribution')
                expect(page.locator('#evidence-world')).to_have_count(1)
                self.capture(f'm2-fossile-{i}')
            self.click('explain')
            expect(page.locator('.answer')).to_be_visible()
        self.phase(2)
        self.click('check')
        expect(page.get_by_role('status').filter(has_text='lontane')).to_be_visible()
        self.click('clues')
        self.click('names')
        self.capture('m2-puzzle-iniziale')
        for i in range(5):
            self.click(f'piece-{i}')
            before = self.piece_position(i)
            self.click('rotate-right')
            self.assertNotEqual(before, self.piece_position(i))
            self.click('undo')
            self.assertEqual(before, self.piece_position(i))
            for touch in (False, True):
                self.drag_piece(i, touch=touch)
                self.click('undo')
                self.assertEqual(before, self.piece_position(i))
        self.click('piece-0')
        self.drag_piece(0, touch=True, cancelled=True)
        self.drag_piece(0, blur=True)
        before = self.piece_position(0)
        self.control('piece-0').press('ArrowRight')
        self.assertNotEqual(before, self.piece_position(0))
        self.slider(1.5, 'zoom-map')
        self.click('pan-left')
        self.page.set_viewport_size({'width': 768, 'height': 1024})
        self.drag_piece(0, touch=True)
        self.click('center')
        for count in range(1, 5):
            self.click('hint')
            expect(page.locator('.answer')).to_have_count(1)
            expected = 5 if count == 4 else 0
            self.assertEqual(page.locator('.puzzle > path').count(), expected)
        self.click('solve')
        expect(page.get_by_role('status').filter(has_text='vicina')).to_be_visible()
        assembled = [self.piece_position(i) for i in range(5)]
        self.phase(3)
        self.phase(2)
        self.assertEqual(assembled, [self.piece_position(i) for i in range(5)])
        page.set_viewport_size({'width': 1366, 'height': 768})
        self.capture('m2-puzzle-soluzione')
        self.click('move-right')
        self.click('rotate-right')
        self.click('check')
        expect(page.get_by_role('status').filter(has_text='vicina')).to_be_visible()
        self.click('move-right')
        self.click('check')
        expect(page.get_by_role('status').filter(has_text='lontane')).to_be_visible()
        self.click('global')
        expect(page.get_by_text('Pangea, 250 milioni di anni fa.', exact=False)).to_be_visible()
        self.click('didascalie')
        expect(self.control('solve')).to_have_count(0)
        expect(self.control('hint')).to_have_count(0)
        self.click('didascalie')
        self.click('global')
        self.click('reset')
        expect(self.control('names')).to_have_attribute('aria-pressed','false')
        expect(self.control('clues')).to_have_attribute('aria-pressed','false')

    def test_M206_time_machine_ages_and_controls(self):
        self.go(1,3)
        for index, age in enumerate((250,200,150,65,0)):
            self.slider(index)
            expect(self.control('timeline-picture').locator('image')).to_have_attribute('href', f'./assets/terra/media/paleo-{age}.webp')
        for index, age in reversed(list(enumerate((250,200,150,65)))):
            self.click('step-back')
            expect(self.control('age-title')).to_have_text(f'{age} milioni di anni fa')
        self.click('track-india')
        self.click('explain')
        self.capture('m2-pangea')
        self.page.clock.install()
        self.click('play')
        self.page.clock.run_for(3100)
        expect(self.control('progress')).to_have_value('1')
        self.click('play')
        self.page.clock.run_for(3500)
        expect(self.control('progress')).to_have_value('1')
        self.click('step')
        expect(self.control('progress')).to_have_value('2')
        self.click('reset')
        expect(self.control('progress')).to_have_value('0')

    def test_M301_M308_plate_map_simulations_cases_and_review(self):
        self.go(2)
        page = self.page
        self.click('borders')
        self.click('plate-names')
        expect(page.get_by_text('Nazca', exact=True)).to_be_visible()
        self.capture('m3-planisfero')
        self.phase(1)
        for _ in range(3):
            self.click('statement')
        expect(page.locator('.answer')).to_contain_text('prevalentemente solide')
        expect(page.locator('.answer')).to_contain_text('gravità')
        for i, name in enumerate(('Himalaya', 'Ande', 'Islanda', 'San Andreas')):
            self.phase(2+i)
            expect(page.locator('.answer')).to_have_count(0)
            snapshots = []
            for value in (0,25,50,75,100,75,50,25,0):
                self.slider(value)
                expect(self.control('modello')).to_have_attribute('data-progress', str(value))
                snapshots.append(self.control('modello').inner_html())
            self.assertEqual(len(set(snapshots[:5])),5)
            self.assertEqual(snapshots[:4],list(reversed(snapshots[5:])))
            self.slider(100)
            self.click('explain')
            expect(page.locator('.answer')).to_be_visible()
            self.capture(f'm3-esperimento-{i}')
            self.click('didascalie')
            expect(page.locator('.answer')).to_have_count(0)
            expect(self.control('explain')).to_have_count(0)
            self.click('didascalie')
            expect(self.control('progress')).to_have_value('100')
            self.click('case')
            expect(page.get_by_role('img', name=name, exact=True)).to_be_visible()
            expect(page.locator('.answer')).to_be_visible()
            self.click('borders')
            self.click('plate-names')
            self.capture(f'm3-caso-{i}')
            self.click('case')
            self.click('reset')
            self.click('step')
            expect(self.control('progress')).to_have_value('10')
            self.click('play')
            page.wait_for_function("Number(document.querySelector('#progress').value) > 10")
            self.click('play')
            self.click('play')
            self.click('previous')
            self.phase(2+i)
            expect(self.control('play')).to_have_text('Play')
        self.phase(7)
        for i in range(5):
            self.click(f'question-{i}')
            expect(page.locator('.answer')).to_have_count(0)
            self.click('explain')
            expect(page.locator('.answer').first).to_be_visible()

    def test_U05_U06_notebook_reveal_and_print(self):
        page = self.page
        for module, phase, count, filename in SHEETS:
            with self.subTest(sheet=filename):
                self.go(module, phase)
                self.assertEqual(page.locator('.note-sheet .blank').count(),0)
                for _ in range(count):
                    self.control('add-note').press('Enter')
                expect(self.control('add-note')).to_be_disabled()
                self.click('remove-note')
                expect(self.control('add-note')).to_be_enabled()
                self.click('all-notes')
                self.click('variant')
                self.assertGreater(page.locator('.blank, .word-bank').count(), 0)
                self.click('note-key')
                expect(page.locator('.word-bank')).to_have_count(0)
                self.click('reset-notes')
                expect(self.control('remove-note')).to_be_disabled()
                page.evaluate('window.print = () => { window.printCount = (window.printCount || 0) + 1; }')
                for variant in ('print','print-fill'):
                    before = page.evaluate('window.printCount || 0')
                    self.click(variant)
                    self.assertEqual(page.evaluate('window.printCount'), before + 1)
                    expect(self.control('print-title')).to_be_attached()
                    self.assertEqual(page.locator('#scheda-stampa .word-bank').count(), int(variant == 'print-fill'))
                    if self.evidence:
                        page.pdf(path=self.evidence / f'a4-{filename}-{variant}.pdf', prefer_css_page_size=True)

    def test_U01_U02_U03_U04_U07_layout_keyboard_motion_and_captions(self):
        page = self.page
        for w,h in ((1920,1080),(1366,768),(768,1024),(390,844),(320,640)):
            page.set_viewport_size({'width':w,'height':h})
            self.go()
            self.capture(f'{w}-menu')
            for module,count in enumerate(PHASES):
                self.control(f'module-{module}').tap()
                for phase in range(count):
                    self.control(f'fase-{phase}').tap()
                    self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'),w)
                    self.assertEqual(page.evaluate("""() => [...document.querySelectorAll('button')]
                      .filter(b=>b.getClientRects().length && (b.offsetHeight<44 || b.offsetWidth<44)).map(b=>b.id)"""),[])
                    if w in (1920,1366):
                        self.capture(f'{w}-m{module+1}-fase{phase+1}')
                self.click('menu')
        for scale in (1.25,1.5,2):
            viewport = {'width': round(1366 / scale), 'height': round(768 / scale)}
            page.set_viewport_size(viewport)
            self.go(2,2)
            self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'), viewport['width'])
            self.capture(f'zoom-layout-{round(scale*100)}')
        self.go(2,2)
        page.emulate_media(reduced_motion='reduce')
        expect(self.control('play')).to_have_count(0)
        self.control('progress').press('ArrowRight')
        self.assertEqual(self.control('progress').evaluate('el => getComputedStyle(el).outlineStyle'), 'solid')
        expect(self.control('progress')).to_have_value('1')
        self.click('step')
        expect(self.control('progress')).to_have_value('11')
        self.control('explain').press('Enter')
        expect(page.locator('.answer')).to_be_visible()
        self.click('didascalie')
        expect(page.locator('.answer')).to_have_count(0)
        expect(page.get_by_text('Collisione continentale',exact=True)).to_have_count(0)
        self.click('didascalie')
        expect(page.locator('.answer')).to_be_visible()

    @unittest.skipUnless(AXE, 'Imposta LAB_AXE_SCRIPT per eseguire axe-core.')
    def test_U03_axe_each_phase_and_notebook(self):
        self.go()
        self.page.add_script_tag(path=AXE)
        for module, count in enumerate(PHASES):
            self.click(f'module-{module}')
            for phase in range(count):
                self.phase(phase)
                violations = self.page.evaluate("""async () => {
                  const {violations} = await axe.run({runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
                  return violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
                }""")
                self.assertEqual(violations, [], f'M{module+1}, fase {phase+1}')
            self.click('menu')

    def test_U08_installed_pwa_loads_full_lab_without_network(self):
        page = self.page
        page.goto(self.base + 'index.html')
        page.wait_for_function('!!navigator.serviceWorker.controller')
        self.context.set_offline(True)
        self.go(0, 4)
        page.wait_for_function("document.querySelector('#globo').getContext('2d').getImageData(170,170,1,1).data[3] === 255")
        self.click('menu')
        self.click('module-1')
        self.phase(3)
        self.slider(4)
        expect(self.control('age-title')).to_have_text('Oggi')
        self.click('menu')
        self.click('module-2')
        self.phase(5)
        self.click('case')
        page.wait_for_function("document.querySelector('img.photo').naturalWidth > 0")
