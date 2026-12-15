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
    # видео с настоящими движениями мыши: переходы, свет под курсором, смена темы кругом
    v = b.new_context(viewport={'width': 1280, 'height': 800}, record_video_dir=f'{out}/vid', record_video_size={'width': 1280, 'height': 800})
    r = v.new_page()
    r.on('pageerror', lambda e: errs.append('video: ' + str(e)))
    r.goto(URL); r.wait_for_timeout(3000)
    def click(sel, wait=900):
        el = r.locator(sel).first
        el.scroll_into_view_if_needed(); bb = el.bounding_box()
        r.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2, steps=14)
        r.mouse.down(); r.wait_for_timeout(60); r.mouse.up()
        r.wait_for_timeout(wait)
    for x, y in [(500, 300), (900, 260), (1100, 520), (700, 600)]:
        r.mouse.move(x, y, steps=18); r.wait_for_timeout(150)
    click('.nav-item[data-id=lessons]'); click('.nav-item[data-id=games]')
    for x, y in [(400, 180), (700, 180), (980, 360)]:
        r.mouse.move(x, y, steps=16); r.wait_for_timeout(120)
    click('.nav-item[data-id=settings]', 1200)
    click('[data-theme-pick=cosmos]', 1400); click('[data-theme-pick=light]', 1400); click('[data-theme-pick=neon]', 1400)
    click('.nav-item[data-id=home]', 1500)
    v.close()
    import glob, subprocess
    webm = glob.glob(f'{out}/vid/*.webm')
    if webm:
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', '2.6', '-i', webm[0], '-vf',
                        'fps=14,scale=760:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=sierra2_4a',
                        f'{out}/demo.gif'], check=False)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', '2.6', '-i', webm[0], '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', f'{out}/demo.mp4'], check=False)
    subprocess.run(['rm', '-rf', f'{out}/vid'])
    with open(f'{out}/errors.txt', 'w') as f:
        f.write('\n'.join(errs) or 'нет ошибок')
    b.close()
srv.shutdown()
