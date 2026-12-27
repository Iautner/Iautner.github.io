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


def check_series_clicks(page, origin, width):
    page.set_viewport_size({"width": width, "height": 844})
    nav = ".design-nav" if width > 800 else ".design-dock"
    for route, next_route in [("/", "/videos/"), ("/videos/", "/series/"), ("/series/", "/")]:
        page.goto(origin + route)
        # Use real pointer events. Keyboard activation bypasses stretched links.
        points = [[40, 400], [20, 100], [450, 550], [850, 350]] if width > 800 else [[4, 180]]
        assert page.evaluate("""points => points.every(([x,y]) => {
            const link = document.elementFromPoint(x,y)?.closest('.series-link')
            if (!link) return true
            const box = link.closest('.series-entry').getBoundingClientRect()
            return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
        })""", points), (width, route)
        page.mouse.click(3, 180)
        assert page.url == origin + route
        page.locator(f'{nav} a[href="{next_route}"]').click()
        page.wait_for_url(origin + next_route)

        page.goto(origin + route)
        # Record the actual external link without opening a third-party page.
        page.evaluate("""() => document.addEventListener('click', event => {
            const a = event.target.closest('a[target="_blank"]')
            if (a) {
                event.preventDefault()
                window.clicked = a.href
            }
        })""")
        secondary = ".episode-link" if route == "/series/" else ".player-title"
        links = page.locator(secondary)
        assert links.count() >= 2 if route == "/series/" else links.count() >= 1
        for link in links.all():
            page.evaluate("window.clicked = null")
            link.click()
            assert page.evaluate("window.clicked") == link.get_attribute("href")
        if route != "/series/":
            page.locator(".glass-play").first.click()
            page.wait_for_selector(".c-player iframe")
        for slug in ("ftb-evolution", "stoneblock-3"):
            page.goto(origin + route)
            path = f"/series/{slug}/"
            # Click the description, outside the title text.
            card = page.locator(f'.series-link[href="{path}"]')
            card.evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
            box = card.locator("p, .c-detail").bounding_box()
            page.mouse.click(box["x"] + 6, box["y"] + 6)
            page.wait_for_url(origin + path)


target, directory, axe = sys.argv[1:]
routes = ["/", "/privacy/", "/offline/", "/404.html"]
if target in ("beta", "production"):
    routes += ["/videos/", "/series/", "/links/", "/settings/", "/series/stoneblock-3/", "/series/ftb-evolution/"]
if target == "beta":
    routes += ["/preview/split/", "/preview/wide/"]

failed = False
with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=directory)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    origin = f"http://127.0.0.1:{server.server_port}"
    for engine in (pw.webkit, pw.chromium):
        browser = engine.launch(executable_path=os.getenv(engine.name.upper() + "_PATH"))
        page = browser.new_page(service_workers="block", viewport={"width": 320, "height": 844})
        page.set_default_timeout(6000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        # Exercise real embed markup without sending requests to YouTube in CI.
        page.route("https://links.lautner.co/**", lambda route: route.abort())
        page.route("https://i.ytimg.com/**", lambda route: route.abort())
        page.route("https://www.youtube.com/iframe_api", lambda route: route.fulfill(
            content_type="application/javascript", body="""
            window.YT = {
              PlayerState: {PLAYING: 1, PAUSED: 2, CUED: 5},
              Player: function (frame, {events}) {
                window.calls = []
                window.block = () => events.onAutoplayBlocked({target: this})
                this.getPlayerState = () => -1
                this.mute = () => calls.push("mute")
                this.playVideo = () => calls.push("play")
                events.onReady({target: this})
              }
            }
            onYouTubeIframeAPIReady()
            """))
        page.route("https://www.youtube-nocookie.com/**", lambda route: route.fulfill(
            content_type="text/html", body="<title>Player fixture</title>"))
        if target in ("beta", "production"):
            for width in (1440, 390):
                check_series_clicks(page, origin, width)
            page.set_viewport_size({"width": 320, "height": 844})
        for route in routes:
            response = page.goto(origin + route)
            assert response.ok, route
            if route == "/links/":
                assert page.locator('.design-dock a[aria-current="page"]').inner_text().strip() == "Links"
                assert not page.locator('a[href="https://links.lautner.co/"]').count()
                page.wait_for_selector("#links-fallback", state="visible")
                assert page.locator("#links-fallback a").count() == 11
            for link in page.locator(".episode-link, .player-title").all():
                assert link.get_attribute("href").startswith("https://www.youtube.com/")
                assert link.get_attribute("target") == "_blank"
            assert page.evaluate("!window.YT")
            page.add_script_tag(path=axe)
            for theme in ("light", "dark"):
                page.emulate_media(color_scheme=theme)
                page.wait_for_function("mode => document.documentElement.dataset.theme === mode", arg=theme)
                violations = page.evaluate("""async () => (await axe.run()).violations.map(rule =>
                    [rule.id, rule.nodes.map(node => node.target)])""")
                if violations:
                    print(engine.name, route, theme, violations, flush=True)
                    failed = True
            page.add_style_tag(content="html:root { font-size: 200% !important }")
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
        if target in ("beta", "production"):
            assert not page.locator("#share-links, #app-update, iframe, .design-brand small").count()
            assert not page.locator('a[href^="https://"]:not([target="_blank"][rel~="noopener"])').count()
            title = page.locator(".player-title").first
            preview = page.locator(".video-preview").first
            assert title.get_attribute("href") == preview.locator(".glass-watch").get_attribute("href")
            video_id = preview.locator(".glass-play").get_attribute("data-embed")
            assert video_id in title.get_attribute("href")
            page.wait_for_function("""() => {
                const image = document.querySelector('.video-preview img')
                return image && image.complete && image.naturalWidth > 0
            }""")
            preview.locator(".glass-play").focus()
            page.keyboard.press("Enter")
            page.wait_for_function("document.activeElement.tagName === 'IFRAME'")
            player = page.locator("iframe").first
            assert player.get_attribute("title") == title.text_content().strip()
            src = player.get_attribute("src")
            assert src.startswith(f"https://www.youtube-nocookie.com/embed/{video_id}?") and "autoplay=1" in src
            assert "enablejsapi=1" in src and "playsinline=1" in src
            page.wait_for_function("window.calls?.length === 1")
            assert page.evaluate("() => {block(); block(); block(); return calls}") == ["play", "mute", "play"]
            assert page.locator(".playback-status").inner_text()
            assert not page.locator(".video-preview").count()
            page.set_viewport_size({"width": 360, "height": 800})
            assert page.locator(".c-actions a span").evaluate_all("""labels => labels.length === 2 &&
                labels.every(el => el.offsetHeight < parseFloat(getComputedStyle(el).lineHeight) * 1.5)""")
            page.set_viewport_size({"width": 320, "height": 844})
            page.locator(".design-dock").get_by_role("link", name="Settings").click()
            page.get_by_role("radio", name="Light").check()
            page.locator("#navigation-style").select_option("bottom")
            page.reload()
            assert page.get_by_role("radio", name="Light").is_checked()
            assert page.locator("#navigation-style").input_value() == "bottom"
            dock = page.get_by_role("navigation", name="App navigation")
            assert dock.is_visible() and dock.get_by_role("link").count() == 5
            assert dock.locator('[aria-current="page"]').inner_text().strip() == "Settings"
            assert not page.locator(".design-nav").is_visible()
            assert not page.locator(".settings-link").is_visible()
            assert dock.evaluate("el => getComputedStyle(el).position") == "fixed"
            page.wait_for_function("""() => {
                const pill = document.querySelector('.tab-active-pill').getBoundingClientRect()
                const tab = document.querySelector('.design-dock a[aria-current]').getBoundingClientRect()
                return Math.abs(pill.left - tab.left) < 1 && Math.abs(pill.width - tab.width) < 1
            }""")
            top = dock.bounding_box()["y"]
            page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
            assert dock.bounding_box()["y"] == top
            navigation = page.locator("#navigation-style")
            navigation.select_option("auto")
            assert dock.is_visible()
            page.set_viewport_size({"width": 820, "height": 1024})
            for width in (1440, 820, 700):
                page.set_viewport_size({"width": width, "height": 900})
                page.wait_for_selector(".design-nav")
                assert page.locator("#sidebar-toggle").is_hidden()
                assert page.locator(".design-header a").evaluate_all("""links => {
                    const boxes = links.map(link => link.getBoundingClientRect())
                    return Math.max(...boxes.map(b => b.top)) < Math.min(...boxes.map(b => b.bottom))
                }""")
            navigation.select_option("sidebar")
            sidebar = page.locator("#site-sidebar")
            assert navigation.input_value() == "sidebar" and sidebar.is_visible()
            assert sidebar.locator("[aria-current]").inner_text() == "Settings"
            page.reload()
            assert sidebar.is_visible() and not page.locator(".design-nav").is_visible()
            page.set_viewport_size({"width": 390, "height": 844})
            menu = page.get_by_role("button", name="Open menu")
            menu.click()
            assert page.get_by_role("dialog").is_visible() and sidebar.is_visible()
            page.keyboard.press("Escape")
            assert menu.evaluate("el => document.activeElement === el")
            navigation.select_option("top")
            assert page.locator(".design-nav").is_hidden() and not dock.is_visible()
            menu.click()
            assert page.get_by_role("dialog").is_visible()
            page.set_viewport_size({"width": 844, "height": 390})
            page.wait_for_selector(".design-nav")
            page.get_by_role("dialog").wait_for(state="hidden")
            assert page.locator("#sidebar-toggle").is_hidden()
            for link in page.locator(".design-nav a").all():
                assert link.bounding_box()["height"] >= 44
            navigation.select_option("auto")
            page.add_init_script("Object.defineProperty(navigator, 'standalone', {value: true})")
            page.reload()
            assert dock.is_visible()
            for width, height in ((844, 390), (390, 844), (320, 844)):
                page.set_viewport_size({"width": width, "height": height})
                page.wait_for_function("""() => {
                    const bar = document.querySelector('.design-dock').getBoundingClientRect()
                    const pill = document.querySelector('.tab-active-pill').getBoundingClientRect()
                    const tab = document.querySelector('.design-dock a[aria-current]').getBoundingClientRect()
                    return Math.abs(bar.width - Math.min(innerWidth - 24, innerWidth > innerHeight ? 540 : 480)) < 1 &&
                        Math.abs(bar.bottom - innerHeight + 12) < 1 &&
                        Math.abs(pill.left - tab.left) < 1 && Math.abs(pill.width - tab.width) < 1
                }""")
            page.set_viewport_size({"width": 390, "height": 844})
            page.wait_for_selector(".design-dock:not(.compact)")
            for tab in dock.get_by_role("link").all():
                icon = tab.locator(".icon").bounding_box()
                label = tab.locator("span").bounding_box()
                assert icon and label and icon["y"] + icon["height"] <= label["y"]
            page.route("https://links.lautner.co/embed/**", lambda route: route.fulfill(
                content_type="text/html", body="""<script>
                parent.postMessage({type:'lautner-links-height', height:640}, '*')
                </script>"""))
            page.locator("#navigation-style").select_option("bottom")
            dock.get_by_role("link", name="Links").click()
            page.wait_for_selector(".links-frame.ready")
            assert dock.locator('[aria-current="page"]').inner_text().strip() == "Links"
            assert page.locator(".links-frame").bounding_box()["height"] == 640
            assert not page.locator("#links-fallback").is_visible()
            assert page.locator("main h1").bounding_box()["width"] <= 1
            page.set_viewport_size({"width": 162, "height": 205})
            page.wait_for_selector('html[data-layout="watch"]')
            assert dock.is_visible() and not menu.is_visible()
            assert dock.get_by_role("link").count() == 5
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            for tab in dock.get_by_role("link").all():
                bounds = tab.bounding_box()
                assert bounds["height"] >= 44 and bounds["width"] >= 24
                assert bounds["x"] >= 0 and bounds["x"] + bounds["width"] <= 162
            dock.get_by_role("link", name="Settings").click()
            page.wait_for_url(origin + "/settings/")
            assert dock.locator('[aria-current="page"]').inner_text().strip() == "Settings"
            assert not navigation.is_visible()
            page.set_viewport_size({"width": 844, "height": 390})
            page.wait_for_selector(".design-dock:not(.compact)")
            assert dock.bounding_box()["height"] == 52
            start = dock.get_by_role("link", name="Settings").bounding_box()
            end = dock.get_by_role("link", name="Series").bounding_box()
            y = start["y"] + start["height"] / 2
            page.mouse.move(start["x"] + start["width"] / 2, y)
            page.mouse.down()
            page.mouse.move(end["x"] + end["width"] / 2, y - 36, steps=8)
            page.mouse.up()
            page.wait_for_url(origin + "/series/")
            assert dock.locator('[aria-current="page"]').inner_text().strip() == "Series"
            assert not errors, errors
        dark = browser.new_page(java_script_enabled=False, color_scheme="dark")
        dark.route("https://i.ytimg.com/**", lambda route: route.abort())
        dark.route("https://www.youtube-nocookie.com/**", lambda route: route.abort())
        dark.goto(origin + "/")
        assert dark.evaluate("getComputedStyle(document.documentElement).backgroundColor") == "rgb(0, 0, 0)"
        if target in ("beta", "production"):
            dark.set_viewport_size({"width": 184, "height": 224})
            assert dark.locator(".design-dock").is_visible()
            assert dark.get_by_role("navigation", name="App navigation").get_by_role("link").count() == 5
        print(target, engine.name, "checked", len(routes), "pages", flush=True)
        browser.close()
    server.shutdown()
sys.exit(int(failed))
