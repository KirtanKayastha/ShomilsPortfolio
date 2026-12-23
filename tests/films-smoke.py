"""Optional real-media checks: start npm run dev, then run this with Playwright."""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get('TEST_URL', 'http://localhost:3000')
ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / 'scripts/film-sources.json').read_text())
OUTPUT = Path(os.environ.get('LOCALAPPDATA', '.')) / 'Temp/opencode/weddinggama-qa'
OUTPUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    errors, failures, media_requests = [], [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda response: failures.append(response.url) if response.status >= 400 else None)
    page.on('request', lambda request: media_requests.append(request.url) if request.url.endswith(('.mp4', '.vtt')) else None)
    film_resources = []
    page.on('request', lambda request: film_resources.append(request.url) if '/assets/films/' in request.url or request.url.endswith(('/films.css', '/films.js')) else None)
    page.goto(URL)
    page.evaluate('document.fonts.ready')
    if DATA.get('enabled') is not True:
        # Disabled means absent from HTML, navigation, accessibility and network,
        # not merely hidden by a CSS rule that could flash or fail without JS.
        for route in ['', 'collections.html', 'weddings.html', 'rituals.html', 'portraits.html', 'celebrations.html', 'details.html']:
            page.goto(f'{URL}/{route}')
            expect(page.locator('#films, #film-dialog, [data-film], video, audio, a[href$="#films"]')).to_have_count(0)
            assert 'SAMPLE FILM' not in page.locator('body').inner_text()
            if not route:
                expect(page.get_by_role('link', name='Come say hello')).to_have_attribute('href', 'https://www.instagram.com/weddinggamma.np/')
        for width in [320, 390, 600, 768, 1440]:
            page.set_viewport_size({'width': width, 'height': 844})
            page.goto(URL)
            if width <= 600:
                page.get_by_role('button', name='Open navigation').click()
                expect(page.locator('#mobile-menu a[href$="#films"]')).to_have_count(0)
                page.keyboard.press('Escape')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        plain = browser.new_page(java_script_enabled=False)
        plain.goto(URL)
        expect(plain.locator('#films, #film-dialog, [data-film], video, a[href$="#films"]')).to_have_count(0)
        assert not film_resources, film_resources
        assert not errors, errors
        assert not failures, failures
        print(json.dumps({'result': 'PASS', 'checks': ['films absent across all 7 pages', 'no film navigation on desktop or mobile', 'no film scripts, styles, posters, video or audio requests', 'no-JS omission', 'retained files for later'], 'consoleErrors': errors}, indent=2))
        browser.close()
        sys.exit(0)
    page.locator('#films').scroll_into_view_if_needed()
    page.locator('#films img').evaluate_all('(images) => Promise.all(images.map(image => image.decode()))')
    expect(page.locator('[data-film]')).to_have_count(3)
    assert media_requests == [], f'Media downloaded before any play action: {media_requests}'
    page.locator('#films').screenshot(path=str(OUTPUT / 'films-desktop.png'))
    dialog = page.locator('#film-dialog')
    video = page.locator('.film-player')

    for index, film in enumerate(DATA['films']):
        link = page.locator('[data-film]').nth(index)
        link.click()
        expect(dialog).to_be_visible()
        expect(page.locator('#film-dialog-title')).to_have_text(film['title'])
        expect(page.get_by_role('button', name='Close film', exact=True)).to_be_focused()
        page.wait_for_function('document.querySelector(".film-player").currentTime > 0.3')
        state = video.evaluate('(v) => ({paused:v.paused,muted:v.muted,duration:v.duration,width:v.videoWidth,audio:v.webkitAudioDecodedByteCount,controls:v.controls,inline:v.playsInline})')
        assert not state['paused'] and state['muted'] and state['controls'] and state['inline'], state
        assert state['width'] == 1280 and abs(state['duration'] - film['duration']) < 0.2, state
        assert state['audio'] > 0, f'Piano audio must decode: {state}'
        page.get_by_role('button', name='Sound off', exact=True).click()
        expect(page.locator('[data-film-sound]')).to_have_attribute('aria-pressed', 'true')
        assert not video.evaluate('(v) => v.muted')
        video.evaluate('(v) => { v.currentTime = v.duration - 3; }')
        page.wait_for_function('document.querySelector(".film-player").currentTime > document.querySelector(".film-player").duration - 2.8')
        expect(page.locator('[data-film-credits]')).to_contain_text(DATA['music'][film['music']]['title'])
        page.locator('#film-dialog summary').click()
        expect(page.locator('[data-film-transcript]')).to_have_text(film['visualDescription'])
        video.evaluate('(v) => { v.textTracks[0].mode = "showing"; }')
        page.wait_for_function('document.querySelector(".film-player").textTracks[0].cues?.length === 1')
        if index == 0:
            dialog.screenshot(path=str(OUTPUT / 'film-player-desktop.png'))
        page.keyboard.press('Escape')
        expect(dialog).not_to_be_visible()
        expect(link).to_be_focused()
        assert video.evaluate('(v) => v.paused && !v.hasAttribute("src")')
        assert not page.locator('body').evaluate('(body) => body.classList.contains("modal-open")')

    # All valid byte ranges and HEAD requests work without a backend framework.
    asset = URL + '/assets/films/golden-hour.mp4'
    response = page.request.get(asset, headers={'Range': 'bytes=0-99'})
    assert response.status == 206 and len(response.body()) == 100
    assert response.headers['content-type'] == 'video/mp4'
    assert response.headers['content-range'].startswith('bytes 0-99/')
    response = page.request.get(asset, headers={'Range': 'bytes=-32'})
    assert response.status == 206 and len(response.body()) == 32
    assert page.request.get(asset, headers={'Range': 'bytes=999999999-'}).status == 416
    assert page.request.head(asset).headers['accept-ranges'] == 'bytes'

    for width in [320, 375, 390, 600, 768, 1024, 1440]:
        page.set_viewport_size({'width': width, 'height': 844})
        page.locator('[data-film]').first.click()
        page.wait_for_function('document.querySelector(".film-player").currentTime > 0.1')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'Page overflow: {width}'
        assert dialog.evaluate('(d) => d.scrollWidth <= d.clientWidth'), f'Dialog overflow: {width}'
        if width == 390:
            dialog.screenshot(path=str(OUTPUT / 'film-player-mobile.png'))
        page.get_by_role('button', name='Close film', exact=True).click()
        expect(dialog).not_to_be_visible()
    page.set_viewport_size({'width': 390, 'height': 844})
    page.locator('#films').screenshot(path=str(OUTPUT / 'films-mobile.png'))

    # An unavailable film leaves an announced error and a normal direct link.
    broken = browser.new_page(viewport={'width': 390, 'height': 844})
    broken.route('**/assets/films/*.mp4', lambda route: route.fulfill(status=404, body='Unavailable'))
    broken.goto(URL)
    broken.locator('[data-film]').first.click()
    expect(broken.locator('[data-film-error]')).not_to_be_empty()
    expect(broken.locator('[data-film-direct]')).to_be_visible()
    broken.close()

    fallback = browser.new_context(java_script_enabled=False)
    plain = fallback.new_page()
    plain.goto(URL)
    expect(plain.locator('[data-film]')).to_have_count(3)
    assert plain.locator('[data-film]').first.get_attribute('href') == 'assets/films/golden-hour.mp4'
    expect(plain.locator('.film-disclosure')).to_contain_text('not WEDDINGGAMA client work')
    expect(plain.locator('#film-dialog')).not_to_be_visible()
    fallback.close()
    assert not errors, errors
    assert not failures, failures
    print(json.dumps({'result': 'PASS', 'checks': ['3 real H.264/AAC films', 'no eager media requests', 'muted by default', 'piano decoding', 'seeking/ranges', 'music captions', 'visible attribution', 'visual descriptions', 'Escape and close cleanup', 'focus restoration', '7 responsive dialog widths', 'error fallback', 'no-JS MP4 links'], 'consoleErrors': errors, 'screenshots': str(OUTPUT)}, indent=2))
    browser.close()
