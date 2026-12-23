"""Optional visual/interaction checks. Requires Python Playwright + Chromium.

Start `npm run dev`, then run `python tests/browser-smoke.py`.
Screenshots are written to the approved OpenCode temporary directory.
"""

import json
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get('TEST_URL', 'http://localhost:3000')
OUTPUT = Path(os.environ.get('LOCALAPPDATA', '.')) / 'Temp' / 'opencode' / 'weddinggama-qa'
OUTPUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 1000})
    page = context.new_page()
    errors = []
    failed_requests = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda response: failed_requests.append(response.url) if response.status >= 400 else None)
    page.goto(URL)
    page.evaluate('document.fonts.ready')
    expect(page.locator('.hero-copy')).to_have_css('opacity', '1')
    expect(page.locator('.filters')).to_be_visible()
    page.screenshot(path=str(OUTPUT / 'desktop.png'))
    intro_dimensions = page.locator('.intro-photo img').evaluate_all('(images) => images.map(image => ({width:image.clientWidth,height:image.clientHeight}))')
    assert all(1.2 < image['height'] / image['width'] < 1.6 for image in intro_dimensions), f'Intro image proportions: {intro_dimensions}'
    assert page.locator('#introduction').bounding_box()['height'] < 1000, 'Introductory composition must not inherit full-size image heights'

    # Highlights are manually paced, wrap both ways, and expose only the active
    # photograph to assistive technology. Keyboard focus stays on the controls.
    expect(page.locator('[data-hero-count]')).to_have_text('01 / 03')
    page.get_by_role('button', name='Next highlight', exact=True).click()
    expect(page.locator('[data-hero-count]')).to_have_text('02 / 03')
    expect(page.locator('[data-hero-slide][aria-hidden="false"]')).to_have_count(1)
    expect(page.locator('[data-hero-slide]').nth(1)).not_to_have_attribute('inert', '')
    page.keyboard.press('End')
    expect(page.locator('[data-hero-count]')).to_have_text('03 / 03')
    page.keyboard.press('ArrowRight')
    expect(page.locator('[data-hero-count]')).to_have_text('01 / 03')
    page.get_by_role('button', name='Previous highlight', exact=True).click()
    expect(page.locator('[data-hero-count]')).to_have_text('03 / 03')
    page.keyboard.press('Home')
    expect(page.locator('[data-hero-count]')).to_have_text('01 / 03')
    expect(page.get_by_role('button', name='Previous highlight', exact=True)).to_be_focused()

    # Each filter updates visibility and pressed state; the modal navigates only
    # the filtered photographs and returns focus to its originating card.
    page.get_by_role('button', name='Portraits', exact=True).click()
    expect(page.locator('.story-card:visible')).to_have_count(1)
    page.locator('.story-card:visible').click()
    expect(page.locator('.pswp')).to_be_visible()
    page.wait_for_function('window.pswp?.opener?.isOpen')
    expect(page.locator('.pswp__counter')).to_have_text('1 / 1')
    expect(page.get_by_role('button', name='Next photograph')).not_to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('.pswp')).not_to_be_visible()
    expect(page.locator('.story-card:visible')).to_be_focused()

    page.get_by_role('button', name='Weddings', exact=True).click()
    expect(page.locator('.story-card:visible')).to_have_count(3)
    page.locator('.story-card:visible').first.click()
    page.wait_for_function('window.pswp?.opener?.isOpen')
    page.keyboard.press('ArrowLeft')
    expect(page.locator('.pswp__counter')).to_have_text('3 / 3')
    page.wait_for_function('window.pswp && !window.pswp.mainScroll.isShifted()')
    page.keyboard.press('ArrowRight')
    expect(page.locator('.pswp__counter')).to_have_text('1 / 3')
    page.wait_for_function('window.pswp && !window.pswp.mainScroll.isShifted()')
    page.get_by_role('button', name='Next photograph').click()
    expect(page.locator('.pswp__counter')).to_have_text('2 / 3')
    page.screenshot(path=str(OUTPUT / 'lightbox.png'))
    page.get_by_role('button', name='Close photograph').click()
    page.get_by_role('button', name='All moments').click()
    expect(page.locator('.story-card:visible')).to_have_count(9)
    for category, count, description in [('Heritage', 2, 'Tradition'), ('Quiet moments', 2, 'embraces'), ('Celebrations', 1, 'laughter')]:
        page.get_by_role('button', name=category, exact=True).click()
        expect(page.locator('.story-card:visible')).to_have_count(count)
        expect(page.locator('[data-filter-description]')).to_contain_text(description)
        expect(page.locator('[data-filter-link]')).to_contain_text(category)
    page.get_by_role('button', name='All moments').click()

    # Native validation must prevent an empty form from even opening a draft.
    assert not page.locator('.inquiry-form').evaluate('(form) => form.checkValidity()')
    page.locator('#names').fill('QA Couple')
    page.locator('#email').fill('couple@example.com')
    assert page.locator('.inquiry-form').evaluate('(form) => form.checkValidity()')
    assert page.locator('#date').get_attribute('min')
    page.locator('#email').fill('not-an-email')
    assert not page.locator('.inquiry-form').evaluate('(form) => form.checkValidity()')
    page.locator('#email').fill('couple@example.com')

    # FAQ keeps semantic native disclosure controls.
    page.locator('.faq summary').first.click()
    expect(page.locator('.faq details').first).to_have_attribute('open', '')
    page.locator('.faq summary').first.click()

    # Reveal all sections naturally before taking a desktop full-page capture.
    for section in page.locator('main > section').all():
        section.scroll_into_view_if_needed()
    page.evaluate("document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible'))")
    page.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(img => { img.loading = 'eager'; }); document.activeElement.blur()")
    page.wait_for_function("[...document.images].every(img => !img.getAttribute('src') || (img.complete && img.naturalWidth > 0))")
    page.evaluate("Promise.all([...document.images].filter(img => img.getAttribute('src')).map(img => img.decode()))")
    page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
    page.screenshot(path=str(OUTPUT / 'desktop-full.png'), full_page=True)

    layouts = []
    for width in [320, 375, 390, 600, 768, 900, 1024, 1440, 1920]:
        page.set_viewport_size({"width": width, "height": 900})
        page.evaluate('window.scrollTo({top: 0, behavior: "instant"})')
        metrics = page.evaluate('({width: innerWidth, documentWidth: document.documentElement.scrollWidth})')
        assert metrics['documentWidth'] <= width, f'Horizontal overflow: {metrics}'
        layouts.append(metrics)
        if width == 390:
            page.screenshot(path=str(OUTPUT / 'mobile.png'))
            page.locator('.hero-slide.is-active img').evaluate('(image) => image.decode()')
            assert page.locator('.hero-slide.is-active img').evaluate('(image) => image.currentSrc.endsWith("/portfolio/stone-stairway.webp")'), 'Use the requested portrait-oriented mobile photograph'
            for number, photo, alt in [(2, 'joy-in-color', 'flower petals'), (3, 'red-veil', 'red veil')]:
                page.get_by_role('button', name='Next highlight', exact=True).click()
                expect(page.locator('[data-hero-count]')).to_have_text(f'0{number} / 03')
                image = page.locator('.hero-slide.is-active img')
                assert image.evaluate('(image) => image.currentSrc').endswith(f'/portfolio/{photo}.webp')
                expect(image).to_have_attribute('alt', re.compile(alt))
                expect(page.locator('.hero-slide.is-active')).to_have_css('opacity', '1')
                page.screenshot(path=str(OUTPUT / f'mobile-highlight-{number}.png'))
            page.keyboard.press('Home')
            expect(page.locator('[data-hero-count]')).to_have_text('01 / 03')
            page.get_by_role('button', name='Open navigation').click()
            expect(page.locator('#mobile-menu')).to_be_visible()
            expect(page.locator('.menu-toggle')).to_have_attribute('aria-expanded', 'true')
            page.screenshot(path=str(OUTPUT / 'mobile-menu.png'))
            page.locator('#mobile-menu a[href="#contact"]').click()
            expect(page.locator('#mobile-menu')).not_to_be_visible()
            expect(page.locator('.menu-toggle')).to_have_attribute('aria-expanded', 'false')
            assert not page.locator('body').evaluate('(body) => body.classList.contains("modal-open")')
            page.get_by_role('button', name='Open navigation').click()
            page.keyboard.press('Escape')
            expect(page.locator('#mobile-menu')).not_to_be_visible()

    # On motion-sensitive devices content stays visible and animation is off.
    page.emulate_media(reduced_motion='reduce')
    page.reload()
    expect(page.locator('html')).not_to_have_class('motion-ready')
    expect(page.locator('#stories h2')).to_have_css('opacity', '1')
    page.get_by_role('button', name='Next highlight', exact=True).click()
    expect(page.locator('[data-hero-count]')).to_have_text('02 / 03')
    expect(page.locator('.hero-slide.is-active')).to_have_css('transition-duration', '1e-05s')

    # JavaScript is enhancement; gallery links and content still work without it.
    no_js = browser.new_context(java_script_enabled=False, viewport={"width": 390, "height": 844})
    plain = no_js.new_page()
    plain.goto(URL)
    expect(plain.locator('#stories h2')).to_have_css('opacity', '1')
    expect(plain.locator('.story-card')).to_have_count(9)
    expect(plain.locator('.filters')).not_to_be_visible()
    expect(plain.locator('.hero-controls')).not_to_be_visible()
    expect(plain.locator('.hero-slide.is-active img')).to_be_visible()
    assert plain.locator('.story-card').first.get_attribute('href') == 'assets/portfolio/courtyard-walk.webp'
    no_js.close()

    assert not errors, f'JavaScript errors: {errors}'
    assert not failed_requests, f'Failed HTTP responses: {failed_requests}'
    print(json.dumps({"result": "PASS", "checks": ["manual hero highlights", "hero keyboard and wraparound", "filters", "lightbox", "keyboard", "focus restoration", "mobile menu", "form validation", "FAQ", "reduced motion", "no-JS content", "no horizontal overflow"], "layouts": layouts, "consoleErrors": errors, "screenshots": str(OUTPUT)}, indent=2))
    browser.close()
