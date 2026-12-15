"""Снимки экрана LinguaNova (веб-сборка из mobile/www) для проверки дизайна."""
import sys, os, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright

root, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
srv = socketserver.TCPServer(('127.0.0.1', 0), H)
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{port}/index.html'

def go(p, vid):
    p.evaluate("id => document.querySelector(`.nav-item[data-id='${id}']`)?.click()", vid)
    p.wait_for_timeout(1200)

def theme(p, t):
    p.evaluate("t => { const s = document.querySelector('.nav-item[data-id=settings]'); s && s.click(); setTimeout(() => document.querySelector(`[data-theme-pick='${t}']`)?.click(), 300); }", t)
    p.wait_for_timeout(1400)

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    # ПК
    c = b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
    p = c.new_page()
    errs = []
    p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(URL); p.wait_for_timeout(3500)
    for t in ['neon', 'light', 'cosmos']:
        theme(p, t)
        for v in ['home', 'lessons', 'words', 'games', 'settings']:
            go(p, v); p.screenshot(path=f'{out}/pc-{t}-{v}.png')
    # кадры анимации перехода
    theme(p, 'neon'); go(p, 'home')
    p.evaluate("() => document.querySelector('.nav-item[data-id=games]').click()")
    for i, ms in enumerate([60, 140, 260, 420]):
        p.wait_for_timeout(ms - ([0, 60, 140, 260][i]))
        p.screenshot(path=f'{out}/anim-{i}.png')
    # телефон
    m = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    q = m.new_page()
    q.on('pageerror', lambda e: errs.append('mobile: ' + str(e)))
    q.goto(URL); q.wait_for_timeout(3500)
    for t in ['neon', 'light']:
        theme(q, t)
        for v in ['home', 'lessons', 'games']:
            go(q, v); q.screenshot(path=f'{out}/phone-{t}-{v}.png')
    q.evaluate("() => document.body.classList.add('nav-open')"); q.wait_for_timeout(600)
    q.screenshot(path=f'{out}/phone-menu.png')
    with open(f'{out}/errors.txt', 'w') as f:
        f.write('\n'.join(errs) or 'нет ошибок')
    b.close()
srv.shutdown()
