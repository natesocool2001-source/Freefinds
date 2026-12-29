from playwright.sync_api import sync_playwright, expect
from urllib.parse import urlsplit, parse_qs

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(permissions=['clipboard-read','clipboard-write'])
    page.set_default_timeout(3500)
    page.goto('http://localhost:8787/?utm_source=example#offers')
    button = page.locator('#copyResults')
    page.locator('[data-cat="Rewards"]').click()
    page.fill('#search', 'Fetch')
    page.select_option('#sortOffers', 'az')
    page.click('#copyResults')
    expect(page.locator('#copyMessage')).to_contain_text('copied')
    url = page.evaluate('navigator.clipboard.readText()')
    assert parse_qs(urlsplit(url).query) == dict(category=['Rewards'], q=['Fetch'], sort=['az'])
    page.goto(url)
    expect(page.locator('#search')).to_have_value('Fetch')
    expect(page.locator('#sortOffers')).to_have_value('az')
    expect(page.locator('#cards h3')).to_have_text(['Fetch Play', 'Fetch Rewards'])
    for width in [320,390,768,1280]:
        page.set_viewport_size(dict(width=width,height=800))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    page.locator('[data-cat="Saved"]').click()
    expect(button).to_be_hidden()
    page.click('#resetFilters')
    expect(button).to_be_visible()
    assert not urlsplit(page.url).query
    page.fill('#search','nonexistent987654')
    expect(button).to_be_hidden()
    print('Results tests passed')
