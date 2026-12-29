from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8787/refrigerator-cost.html'
    page.goto(url)
    for width in [320,390,1280]:
        page.set_viewport_size(dict(width=width,height=800))
        page.click('#example', timeout=4000)
        assert page.locator('output').all_text_contents()==['$1,065.00','$1,030.00','Quote B saves $35.00']
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        page.locator('input').nth(10).fill('35')
        assert 'same' in page.locator('output').last.inner_text()
        page.locator('input').nth(10).fill('2000')
        assert page.locator('#copy').is_disabled()
    page.goto(url+'#quotes=950,1030,80,,,,35,,,,,')
    page.reload()
    assert '35.00' in page.locator('output').last.inner_text()
    print('Passed',url)
