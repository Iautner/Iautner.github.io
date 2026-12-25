"""Audit the Cloudflare build on a loopback origin, without external services."""
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


target, directory, axe = sys.argv[1:]
routes = ["/", "/privacy/", "/offline/", "/404.html"]
if target == "links":
    routes.append("/embed/")
if target == "beta":
    routes += ["/videos/", "/series/", "/links/", "/settings/"]

failed = False
with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=directory)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    origin = f"http://127.0.0.1:{server.server_port}"
    for engine in (pw.webkit, pw.chromium):
        browser = engine.launch(executable_path=os.getenv(engine.name.upper() + "_PATH"))
        page = browser.new_page(service_workers="block", viewport={"width": 320, "height": 844})
        page.set_default_timeout(6000)
        for route in routes:
            response = page.goto(origin + route)
            assert response.ok, route
            if route == "/embed/":
                assert not page.locator("header, footer, script[src$='site.js']").count()
                assert page.locator(".links-directory a").count() == 11
                assert not page.locator('a[href^="https://"]:not([target="_blank"][rel~="noopener"])').count()
            page.add_script_tag(path=axe)
            for theme in ("light", "dark"):
                page.emulate_media(color_scheme=theme)
                page.wait_for_function("mode => document.documentElement.dataset.theme === mode", arg=theme)
                violations = page.evaluate("""async () => (await axe.run()).violations.map(rule =>
                    [rule.id, rule.nodes.map(node => node.target)])""")
                if violations:
                    print(engine.name, route, theme, violations, flush=True)
                    failed = True
            if target == "links" and route == "/":
                icon = page.locator(".destinations svg").first
                original_width = icon.bounding_box()["width"]
            page.add_style_tag(content="html:root { font-size: 200% !important }")
            if target == "links" and route == "/":
                assert icon.bounding_box()["width"] > original_width
                assert page.locator("footer span[aria-hidden]").is_hidden()
                assert page.locator("footer a").is_visible()
            if page.evaluate("document.documentElement.scrollWidth > innerWidth + 1"):
                print(engine.name, route, "overflows at 200%", flush=True)
                failed = True
        page.goto(origin + "/")
        page.locator(".skip-link").focus()
        page.keyboard.press("Enter")
        page.wait_for_function("document.activeElement.id === 'main-content'")
        page.context.set_offline(True)
        assert not page.locator("#connection").count()
        page.wait_for_function("document.querySelector('#network-status').textContent.includes('offline')")
        page.context.set_offline(False)
        page.wait_for_function("!document.querySelector('#network-status').textContent")
        assert not page.locator('svg:not([aria-hidden="true"][focusable="false"])').count()
        if target == "links":
            external = page.locator('a[href^="https://"]')
            assert external.count() >= 11
            assert not page.locator('a[href^="https://"]:not([target="_blank"][rel~="noopener"])').count()
            assert not page.locator('a[href^="/"][target], a[href^="mailto:"][target], #app-update').count()
        if target == "beta":
            page.locator("#menu summary").click()
            page.get_by_role("radio", name="Light").check()
            assert page.get_by_role("radio", name="Light").is_checked()
            page.keyboard.press("Escape")
            page.route("https://www.youtube-nocookie.com/**", lambda route: route.fulfill(
                content_type="text/html", body="<title>Player fixture</title>"))
            button = page.locator("[data-player]").first
            title = button.get_attribute("data-title")
            assert title and title in button.get_attribute("aria-label")
            button.focus()
            page.keyboard.press("Enter")
            page.wait_for_function("document.activeElement.tagName === 'IFRAME'")
            assert page.locator("iframe").first.get_attribute("title") == title
        dark = browser.new_page(java_script_enabled=False, color_scheme="dark")
        dark.goto(origin + "/")
        assert dark.evaluate("getComputedStyle(document.documentElement).backgroundColor") == "rgb(0, 0, 0)"
        print(target, engine.name, "checked", len(routes), "pages", flush=True)
        browser.close()
    server.shutdown()
sys.exit(int(failed))
