import json
import os
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import expect, sync_playwright

base_url = os.getenv('AMAJATON_URL', 'http://127.0.0.1:3000').rstrip('/')
chromium_path = os.getenv('CHROMIUM_PATH', '/usr/bin/chromium')
output = os.getenv('AMAJATON_CAPTURES')
root = Path(__file__).resolve().parents[1]
axe_path = root / 'node_modules/axe-core/axe.min.js'
recipient = '/5581994877197'


def verify_a11y(page, label):
    page.add_script_tag(path=str(axe_path))
    violations = page.evaluate("""async () => (await axe.run({
        runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']
    })).violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(node => node.target) }))""")
    assert not violations, f'{label}: {json.dumps(violations, ensure_ascii=False)}'


def verify_fit(page, width):
    assert page.evaluate('document.documentElement.scrollWidth') == width
    assert page.evaluate('document.querySelector("main").getBoundingClientRect().width') == width


def capture(page, name, *, full_page=True):
    if not output:
        return
    path = Path(output)
    path.mkdir(parents=True, exist_ok=True)
    page.evaluate("""async () => {
        await document.fonts.ready;
        const visibleImages = [...document.images].filter(img => img.getClientRects().length);
        await Promise.all(visibleImages.map(img => { img.loading = 'eager'; return img.decode(); }));
    }""")
    page.screenshot(path=path / f'{name}.png', full_page=full_page, animations='disabled')


def verify_order(page, bag):
    link = bag.get_by_role('link', name='Enviar seleção pelo WhatsApp')
    address = urlparse(link.get_attribute('href'))
    assert address.netloc == 'wa.me' and address.path == recipient
    assert link.get_attribute('target') == '_blank'
    message = parse_qs(address.query)['text'][0]
    assert 'Short Cerejas (Bordado, Azul claro)' in message
    assert 'Short Constelação (Bordado, Grafite)' in message
    assert 'grade, a disponibilidade e as condições de atacado' in message
    # Resolve a navegação externa em uma página de teste, sem alcançar a conta da fábrica.
    page.context.route('https://wa.me/**', lambda route: route.fulfill(status=200, body='WhatsApp de teste'))
    with page.expect_popup() as popup:
        link.click()
    popup.value.wait_for_url('https://wa.me/**', wait_until='load')
    assert urlparse(popup.value.url).path == recipient
    popup.value.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=chromium_path, args=['--no-sandbox'])
    for width, height in [(320, 780), (390, 844), (768, 1024), (1440, 1000)]:
        page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce', has_touch=width <= 540)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('response', lambda response: errors.append(f'{response.status} {response.url}') if response.status >= 400 else None)
        assert page.goto(base_url + '/').ok
        expect(page.get_by_role('heading', level=1)).to_have_text('Jeans com atitude.')
        expect(page.locator('.hero-picture img')).to_be_visible()
        assert page.locator('.hero-picture img').evaluate('img => img.complete && img.naturalWidth > 0')
        suffix = {390: 'celular', 1440: 'desktop'}.get(width)
        verify_fit(page, width)
        if suffix:
            capture(page, f'home-{suffix}')
            verify_a11y(page, f'home {width}px')
        if width <= 540:
            page.get_by_role('button', name='Abrir menu').click()
            expect(page.get_by_role('link', name='Catálogo', exact=True).first).to_be_visible()
            page.keyboard.press('Escape')
            expect(page.get_by_role('button', name='Abrir menu')).to_be_focused()
        page.get_by_role('button', name='Minha seleção 0 modelos').click()
        bag = page.get_by_role('dialog', name='Minha seleção')
        expect(bag.get_by_text('0 modelos selecionados')).to_be_visible()
        assert bag.evaluate("node => getComputedStyle(node).transitionDuration") == '0s'
        page.keyboard.press('Escape')
        expect(bag).not_to_be_visible()
        expect(page.get_by_role('button', name='Minha seleção 0 modelos')).to_be_focused()
        page.locator('.hero-actions').get_by_role('link', name='Explorar coleção').click()
        expect(page.get_by_role('heading', level=1)).to_have_text('Catálogo de peças')
        verify_fit(page, width)
        if suffix == 'desktop':
            capture(page, f'catalogo-{suffix}')
        page.get_by_role('link', name='Lisos', exact=True).click()
        expect(page).to_have_url(base_url + '/catalogo?estilo=lisos')
        expect(page.get_by_role('list', name='Modelos da coleção').locator('li')).to_have_count(5)
        page.get_by_role('link', name='Bordados', exact=True).click()
        expect(page).to_have_url(base_url + '/catalogo?estilo=bordados')
        expect(page.get_by_role('list', name='Modelos da coleção').locator('li')).to_have_count(5)
        if suffix:
            verify_a11y(page, f'catálogo {width}px')
        first_details = page.get_by_role('link', name='Ver detalhes de Short Cerejas')
        first_details.click()
        expect(page).to_have_url(base_url + '/catalogo?modelo=cerejas&estilo=bordados')
        details = page.get_by_role('dialog', name='Short Cerejas')
        expect(details).to_be_visible()
        if suffix:
            verify_a11y(page, f'detalhe {width}px')
        details.get_by_role('button', name='Selecionar Short Cerejas').click()
        page.keyboard.press('Escape')
        expect(details).not_to_be_visible()
        expect(first_details).to_be_focused()
        page.get_by_role('button', name='Selecionar Short Constelação').click()
        page.reload(wait_until='networkidle')
        expect(page.get_by_role('button', name='Minha seleção 2 modelos')).to_be_visible()
        if suffix == 'desktop':
            page.get_by_role('link', name='Todos os modelos', exact=True).click()
        page.get_by_role('button', name='Minha seleção 2 modelos').click()
        expect(bag.get_by_role('heading', name='Short Cerejas')).to_be_visible()
        if suffix:
            verify_a11y(page, f'seleção {width}px')
            capture(page, f'selecao-{suffix}', full_page=False)
        verify_order(page, bag)
        bag.get_by_role('button', name='Remover Short Cerejas da seleção').click()
        expect(bag.get_by_role('button', name='Remover Short Constelação da seleção')).to_be_focused()
        bag.get_by_role('button', name='Remover Short Constelação da seleção').click()
        expect(bag.get_by_text('0 modelos selecionados')).to_be_visible()
        expect(bag.get_by_role('button', name='Fechar seleção')).to_be_focused()
        bag.get_by_role('button', name='Fechar seleção').click()
        assert page.goto(base_url + '/sobre').ok
        expect(page.get_by_role('heading', level=1)).to_contain_text('Jeans feminino,')
        verify_fit(page, width)
        if suffix:
            verify_a11y(page, f'sobre {width}px')
        assert page.goto(base_url + '/contato').ok
        expect(page.get_by_role('heading', level=1)).to_have_text('Fale com a Amajaton')
        contact = page.locator('main').get_by_role('link', name='WhatsApp')
        assert urlparse(contact.get_attribute('href')).path == recipient
        verify_fit(page, width)
        if suffix:
            verify_a11y(page, f'contato {width}px')
        assert not errors, errors
        print(f'{width}×{height}: navegação, responsividade, seleção, persistência e WhatsApp aprovados')
        page.close()
    browser.close()
print('Axe: 6 estados em desktop e celular, sem violações nas regras executadas.')
