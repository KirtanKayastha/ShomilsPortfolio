"""Optional regression tests for the 3D room, real pages, layouts and zoom.
Run with the dev server up: python tests/collections-smoke.py
"""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get('TEST_URL', 'http://localhost:3000')
OUTPUT = Path(os.environ.get('LOCALAPPDATA', '.')) / 'Temp' / 'opencode' / 'weddinggama-qa'
OUTPUT.mkdir(parents=True, exist_ok=True)
SLUGS = ['weddings', 'rituals', 'portraits', 'celebrations', 'details']
COUNTS = [8, 5, 5, 3, 5]

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width":1440,"height":1000})
    errors, responses = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda response: responses.append(f'{response.status}: {response.url}') if response.status >= 400 else None)
    page.goto(URL)
    page.evaluate('document.fonts.ready')
    expect(page.locator('.room-ready')).to_be_visible()
    expect(page.locator('[data-room-count]')).to_have_text('03 / 05')
    expect(page.locator('.room-stage')).to_have_class(__import__('re').compile('swiper-coverflow'))
    page.locator('#viewing-room').scroll_into_view_if_needed()
    page.locator('#viewing-room').screenshot(path=str(OUTPUT/'viewing-room-desktop.png'))

    page.get_by_role('button', name='Next collection', exact=True).click()
    expect(page.locator('[data-room-count]')).to_have_text('04 / 05')
    expect(page.locator('[data-room-enter]')).to_have_attribute('href', __import__('re').compile('portraits.html$'))
    page.locator('.room-stage').focus()
    page.keyboard.press('Home')
    expect(page.locator('[data-room-count]')).to_have_text('01 / 05')
    page.keyboard.press('ArrowLeft')
    expect(page.locator('[data-room-count]')).to_have_text('05 / 05')
    page.keyboard.press('End')
    expect(page.locator('[data-room-count]')).to_have_text('05 / 05')

    # Index mode must expose every actual link to keyboard and touch users.
    page.get_by_role('button', name='Collection index', exact=True).click()
    expect(page.locator('.room-index')).to_be_visible()
    assert all(value == 'none' for value in page.locator('.room-stage .swiper-slide').evaluate_all('(slides)=>slides.map(el=>getComputedStyle(el).transform)'))
    assert all(value == '0' for value in page.locator('.room-cover').evaluate_all('(links)=>links.map(a=>a.getAttribute("tabindex"))'))
    expect(page.locator('[data-room-next]')).not_to_be_visible()
    page.locator('#viewing-room').screenshot(path=str(OUTPUT/'viewing-room-index.png'))
    page.get_by_role('button', name='3D gallery', exact=True).click()
    expect(page.locator('.room-index')).not_to_be_attached()
    page.locator('[data-room-slide="2"]').click()
    page.wait_for_function('!document.querySelector(".room-stage").swiper.animating')

    # A real pointer drag, not just a call to the Swiper API.
    # Chapter clicks may scroll their controls into view below the image. Bring
    # the actual drag surface back on screen before calculating pointer points.
    page.locator('.room-stage').scroll_into_view_if_needed()
    box = page.locator('.swiper-slide-active .room-cover').bounding_box()
    page.mouse.move(box['x'] + box['width']*.75, box['y'] + box['height']*.4)
    page.mouse.down()
    page.mouse.move(box['x'] - box['width']*.4, box['y'] + box['height']*.4, steps=20)
    page.mouse.up()
    expect(page.locator('[data-room-count]')).not_to_have_text('03 / 05')
    assert page.url.rstrip('/') == URL.rstrip('/'), 'Dragging must not open a collection link'

    # Each actual HTML page has both layouts and a full working image viewer.
    for index, slug in enumerate(SLUGS):
        page.goto(f'{URL}/{slug}.html')
        expect(page.locator('[data-photo]')).to_have_count(COUNTS[index])
        expect(page.locator('h1')).to_be_visible()
        page.locator('.collection-cover img').evaluate('(image) => image.decode()')
        assert page.locator('.collection-cover img').evaluate('(image) => image.naturalWidth > 0 && image.clientWidth > 0 && image.clientHeight > 0'), f'Visible collection cover: {slug}'
        page.get_by_role('button', name='Contact sheet', exact=True).click()
        expect(page.locator('.contact-sheet')).to_be_visible()
        expect(page.locator('[data-layout-status]')).to_contain_text('Contact sheet')
        page.get_by_role('button', name='Editorial', exact=True).click()
        expect(page.locator('.contact-sheet')).not_to_be_attached()
        page.locator('[data-open-gallery]').click()
        expect(page.locator('.pswp')).to_be_visible()
        page.wait_for_function('window.pswp?.opener?.isOpen')
        expect(page.locator('.pswp__counter')).to_have_text(f'1 / {COUNTS[index]}')
        expect(page.locator('.pswp__wg-caption > p')).not_to_be_empty()
        page.keyboard.press('ArrowRight')
        expect(page.locator('.pswp__counter')).to_have_text(f'2 / {COUNTS[index]}')
        page.wait_for_function('window.pswp && !window.pswp.mainScroll.isShifted()')
        page.keyboard.press('Escape')
        expect(page.locator('.pswp')).not_to_be_visible()
        if slug == 'weddings':
            page.locator('[data-open-gallery]').click()
            page.wait_for_function('window.pswp?.opener?.isOpen')
            page.wait_for_function('window.pswp?.currSlide?.isZoomable()')
            initial_zoom = page.evaluate('window.pswp.currSlide.currZoomLevel')
            page.get_by_role('button', name='Zoom photograph').click()
            page.wait_for_function('(initial)=>window.pswp.currSlide.currZoomLevel > initial', arg=initial_zoom)
            page.screenshot(path=str(OUTPUT/'zoom-viewer.png'))
            page.keyboard.press('Escape')
            expect(page.locator('.pswp')).not_to_be_visible()
            expect(page.locator('[data-open-gallery]')).to_be_focused()
            page.locator('[data-photo]').first.click()
            expect(page.locator('.pswp')).to_be_visible()
            page.wait_for_function('window.pswp?.opener?.isOpen')
            page.keyboard.press('Escape')
            expect(page.locator('.pswp')).not_to_be_visible()
            expect(page.locator('[data-photo]').first).to_be_focused()

    # All pages, including long headings, must fit 320px through desktop.
    layouts = []
    for route in ['', 'collections.html'] + [f'{slug}.html' for slug in SLUGS]:
        page.goto(f'{URL}/{route}')
        for width in [320,390,600,768,1024,1440,1920]:
            page.set_viewport_size({"width":width,"height":900})
            page.wait_for_function('(width)=>innerWidth===width', arg=width)
            metrics = page.evaluate('({width:innerWidth,doc:document.documentElement.scrollWidth})')
            assert metrics['doc'] <= width, f'Overflow on {route} at {width}: {metrics}'
        layouts.append(route or 'index.html')

    # Reduced motion removes 3D; toggling preference also rebuilds correctly.
    page.goto(URL)
    page.emulate_media(reduced_motion='reduce')
    expect(page.locator('.room-stage')).not_to_have_class(__import__('re').compile('swiper-coverflow'))
    page.get_by_role('button', name='Next collection', exact=True).click()
    expect(page.locator('[data-room-count]')).to_have_text('04 / 05')
    page.emulate_media(reduced_motion='no-preference')
    expect(page.locator('.room-stage')).to_have_class(__import__('re').compile('swiper-coverflow'))

    # Mobile scene, collection, and sheet captures.
    page.set_viewport_size({"width":390,"height":844})
    page.locator('#viewing-room').screenshot(path=str(OUTPUT/'viewing-room-mobile.png'))
    page.goto(f'{URL}/weddings.html')
    page.evaluate('document.fonts.ready')
    page.screenshot(path=str(OUTPUT/'collection-mobile.png'))
    page.get_by_role('button', name='Contact sheet', exact=True).click()
    page.locator('#photographs').screenshot(path=str(OUTPUT/'contact-sheet-mobile.png'))
    page.goto(f'{URL}/collections.html')
    page.get_by_role('button', name='Open navigation').click()
    expect(page.locator('#mobile-menu')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#mobile-menu')).not_to_be_visible()

    # Explicit touch events exercise Swiper's touch path and allow vertical scroll.
    mobile = browser.new_context(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
    touch = mobile.new_page()
    touch.goto(f'{URL}/#viewing-room')
    expect(touch.locator('.room-ready')).to_be_visible()
    touch.evaluate('document.fonts.ready')
    touch.locator('.room-stage').scroll_into_view_if_needed()
    session = mobile.new_cdp_session(touch)
    bounds = touch.locator('.swiper-slide-active .room-cover').bounding_box()
    x, y = bounds['x'] + bounds['width']*.8, bounds['y'] + bounds['height']*.4
    session.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for step in range(1,13):
        session.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':[{'x':x-step*18,'y':y}]})
    session.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
    expect(touch.locator('[data-room-count]')).not_to_have_text('03 / 05')
    mobile.close()

    # HTML without JS remains an accessible linked portfolio, not an empty app.
    fallback = browser.new_context(java_script_enabled=False)
    nojs = fallback.new_page()
    nojs.goto(URL)
    expect(nojs.locator('.room-cover')).to_have_count(5)
    expect(nojs.locator('[data-room-mode="carousel"]')).not_to_be_visible()
    nojs.goto(f'{URL}/weddings.html')
    expect(nojs.locator('[data-photo]')).to_have_count(8)
    expect(nojs.locator('[data-photo]').first).to_have_attribute('href','assets/portfolio/stone-stairway.webp')
    expect(nojs.locator('[data-layout-controls]')).not_to_be_visible()
    fallback.close()

    assert not errors, f'JavaScript errors: {errors}'
    assert not responses, f'HTTP errors: {responses}'
    print(json.dumps({'result':'PASS','pages':layouts,'checks':['3D coverflow','index mode','drag click suppression','touch swipe','keyboard','real collection pages','editorial/contact sheet','zoom','focus restoration','reduced motion','no-JS fallback','7 responsive widths per page'],'consoleErrors':errors,'screenshots':str(OUTPUT)},indent=2))
    browser.close()
