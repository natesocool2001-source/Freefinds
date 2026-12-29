"""Run with python tests/shoe_sharing.py after installing Playwright and Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright


def check_market(page, url, currency):
    page.goto(url)
    first = page.locator("#compare-shoes input").first
    result = page.locator("#compare-shoes output")
    status = page.locator("#share-status")
    sample = first.input_value()
    first.fill("123.45")
    page.click("#share-comparison")
    link = page.evaluate("window.shared")
    assert link.endswith(url.split("/")[-1] + "#compare-shoes=123.45,50.00,50.00,20.00")
    page.click("#share-guide")
    assert page.evaluate("window.shared").endswith("#compare-shoes")

    page.goto("about:blank")
    page.goto(url + "#" + link.split("#")[1])
    expect(first).to_have_value("123.45")
    expect(result).to_contain_text(currency)
    expect(result).to_contain_text("$9.69")
    page.evaluate("location.hash = 'compare-shoes=10,10,50,25'")
    expect(result).to_contain_text("Same total")
    page.go_back()
    expect(first).to_have_value("123.45")
    expect(result).to_contain_text("$9.69")
    page.evaluate("location.hash = 'compare-shoes=1,2,101,4'")
    expect(status).to_contain_text("Invalid")
    expect(first).to_have_value(sample)
    page.evaluate("location.hash = 'compare-shoes'")
    expect(status).to_be_empty()
    first.fill("99")
    page.click("#compare-shoes [type=reset]")
    expect(first).to_have_value(sample)
    page.evaluate("Object.defineProperty(navigator,'share',{value:undefined})")
    page.evaluate("Object.defineProperty(navigator,'clipboard',{value:undefined})")
    page.click("#share-comparison")
    expect(status).to_contain_text("#compare-shoes=")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"))
        for market, currency in [("us", "USD"), ("canada", "CAD")]:
            page = browser.new_page(viewport={"width": 375, "height": 810}, service_workers="block")
            page.route("https://**/*", lambda route: route.abort())
            page.add_init_script("navigator.share = async data => window.shared = data.url")
            base = f"http://127.0.0.1:{server.server_port}"
            check_market(page, f"{base}/shoe-deals-{market}.html", currency)
            page.close()
            print(currency, "passed")
        browser.close()
        server.shutdown()
