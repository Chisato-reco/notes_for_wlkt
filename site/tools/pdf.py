from pathlib import Path
from html import unescape
import json
from playwright.sync_api import sync_playwright
import re

root = Path(__file__).resolve().parents[1] / "public"
css = Path(__file__).with_name("pdf.css").read_text("utf8")
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome" if Path("C:/Program Files/Google/Chrome/Application/chrome.exe").exists() else None)
    page = browser.new_page()
    page.emulate_media(media="print")
    for source in (root / "notes").rglob("index.html"):
        html = source.read_text("utf8")
        if 'download="' not in html or 'note.pdf"' not in html:
            continue
        title = re.search(r'<h1 class="article-title">(.*?)</h1>', html)[1]
        course = re.search(r'<span class="badge-course">(.*?)</span>',html)[1]
        style = css.replace('TITLE', json.dumps(unescape(title),ensure_ascii=False)).replace('COURSE',json.dumps(unescape(course),ensure_ascii=False))
        body = html.split('<div class="markdown-body">', 1)[1].split('<nav class="pager-nav">')[0].split('</article>')[0].rsplit('</div>',1)[0]
        prefix = re.search(r'href="([^"]*)files/katex/katex.min.css"', html)[1]
        body = body.replace('src="'+prefix, 'src="'+root.as_uri()+'/').replace('loading="lazy"', 'loading="eager"')
        temp = source.with_name("print.html")
        temp.write_text(f"""<!doctype html><meta charset="utf-8"><title>{title}</title>
          <link rel="stylesheet" href="{root.as_uri()}/files/katex/katex.min.css">
          <style>{style}</style><main>{body}</main>""", "utf8")
        try:
            page.goto(temp.as_uri())
            page.evaluate("document.fonts.ready")
            page.evaluate("""() => {
              for (const eq of document.querySelectorAll('.katex-display,eq')) {
                const width = eq.closest('li, p, section, div')?.clientWidth || 310;
                if (eq.scrollWidth > width) eq.style.zoom = (width-3)/eq.scrollWidth;
              }
            }""")
            page.pdf(path=source.with_name("note.pdf"), prefer_css_page_size=True, print_background=True)
            print(source, page.locator(".note-images").count())
        finally:
            temp.unlink()
    browser.close()
