"""Render authored SVG assets with Chromium; requires Playwright and Pillow."""
import argparse
import asyncio
from pathlib import Path
import xml.etree.ElementTree as ET
from playwright.async_api import async_playwright
from PIL import Image

async def main():
    p = argparse.ArgumentParser()
    p.add_argument('--browser', required=True)
    p.add_argument('--out', default='assets/brand')
    a = p.parse_args()
    out = Path(a.out).resolve()
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=a.browser, args=['--no-sandbox'])
        page = await browser.new_page()
        async def render(name, width, filename):
            src = out / (name + '.svg')
            root = ET.parse(src).getroot()
            _, _, vw, vh = map(float, root.attrib['viewBox'].split())
            height = round(width * vh / vw)
            await page.set_viewport_size({'width': width, 'height': height})
            await page.set_content('<style>html,body{margin:0;background:transparent}svg{display:block;width:100%;height:100%}</style>' + src.read_text())
            await page.screenshot(path=str(out / filename), omit_background=True)
        for variant in ('light', 'dark', 'black', 'white'):
            name = 'maillido-logo-' + variant
            width = int(ET.parse(out / (name + '.svg')).getroot().attrib['width'])
            await render(name, width, name + '.png')
            await render(name, width * 2, name + '@2x.png')
        for variant in ('emerald', 'white', 'black'):
            await render('maillido-mark-' + variant, 512, 'maillido-mark-' + variant + '-512.png')
        for size in (180, 192, 512):
            await render('maillido-app-icon', size, 'maillido-app-icon-' + str(size) + '.png')
        await render('maillido-maskable', 512, 'maillido-maskable-512.png')
        for size in (16, 32, 48):
            await render('favicon', size, 'favicon-' + str(size) + '.png')
        await page.set_viewport_size({'width': 1200, 'height': 720})
        light = (out / 'maillido-logo-light.svg').read_text()
        dark = (out / 'maillido-logo-dark.svg').read_text()
        icon = (out / 'maillido-app-icon.svg').read_text()
        await page.set_content('''<style>body{margin:0;font:18px Arial;color:#172822;background:#F7F9F8}.head{padding:32px 48px}.grid{display:grid;grid-template-columns:1fr 1fr}.tile{height:240px;padding:24px 48px;display:flex;align-items:center;justify-content:center}.tile svg{width:440px;height:auto}.dark{background:#121A21}.icon svg{width:160px}.small{display:flex;align-items:center;gap:32px}.small img{image-rendering:auto}.caption{font-size:14px;color:#51645C}h1{font-size:24px;margin:0 0 8px}</style><div class="head"><h1>MailLido — production identity</h1><div class="caption">Outlined SVG masters · light / dark · app icon · actual-size favicon</div></div><div class="grid"><div class="tile">''' + light + '</div><div class="tile dark">' + dark + '</div><div class="tile icon">' + icon + '</div><div class="tile"><div><div class="small">' + ''.join('<img src="' + (out / ('favicon-' + str(s) + '.png')).as_uri() + '" width="' + str(s) + '">' for s in (16,32,48)) + '</div><p class="caption">16 / 32 / 48 px · do not stretch</p><p>#159978 &nbsp; #172822 &nbsp; #FFFFFF</p></div></div></div>')
        # Local image references are replaced with inline data URLs for portable export.
        import base64
        for size in (16,32,48):
            await page.locator('img').nth((16,32,48).index(size)).evaluate('(el, src) => el.src = src', 'data:image/png;base64,' + base64.b64encode((out / f'favicon-{size}.png').read_bytes()).decode())
        await page.locator('img').evaluate_all('(imgs) => Promise.all(imgs.map(i => i.decode()))')
        await page.screenshot(path=str(out / 'brand-preview.png'))
        await browser.close()
    Image.open(out / 'favicon-48.png').save(out / 'favicon.ico', sizes=[(16,16),(32,32),(48,48)])
    print('Exported PNG, ICO and preview assets')

asyncio.run(main())
