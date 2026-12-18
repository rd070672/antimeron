"""Publish static redirects after verifying both replacement sites."""
from pathlib import Path
import html, json, re, shutil, urllib.request
from urllib.parse import urlsplit
out=Path('.vitepress/dist')
for name in ('notes','tools'):
    domain=f'https://{name}.bussei.jp'
    with urllib.request.urlopen(domain+'/sitemap.xml',timeout=25) as res:
        urls=re.findall(r'<loc>([^<]+)</loc>',res.read().decode())
    paths={urlsplit(u).path for u in urls if u.startswith(domain+'/')}
    if len(paths)<(391 if name=='notes' else 22):
        raise ValueError(f'Incomplete sitemap for {domain}')
    if name=='notes':
        for file in Path('src/public').rglob('*.html'):
            paths.add('/'+file.relative_to('src/public').with_suffix('').as_posix())
    for path in paths:
        if (path.startswith('/tools/')) != (name=='tools'):continue
        if not re.fullmatch(r'/[A-Za-z0-9_./-]*',path) or '..' in path:raise ValueError(path)
        page=out/(path[1:]+('index.html' if path.endswith('/') else '.html'))
        page.parent.mkdir(exist_ok=True,parents=True)
        url=domain+path
        page.write_text(f'''<!doctype html><html lang="ja"><head><meta charset="utf-8">
<title>Bussei | {name.title()}</title><link rel="canonical" href="{url}">
<script>location.replace("{url}"+location.search+location.hash)</script>
<meta http-equiv="refresh" content="0; url={url}"></head>
<body><a href="{url}">移転先のページへ</a></body></html>''',encoding='utf8')
    print(domain,len(paths))
    if name=='notes':
        with urllib.request.urlopen(domain+'/ranking.json',timeout=20) as res:
            data=json.load(res)
            assert data['updatedAt']
            (out/'ranking.json').write_text(json.dumps(data),encoding='utf8')
for name in ['images','tools']:
    shutil.copytree(Path('src/public')/name,out/name,dirs_exist_ok=True)
shutil.copyfile('src/public/ads.txt',out/'ads.txt')
(out/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: https://notes.bussei.jp/sitemap.xml\nSitemap: https://tools.bussei.jp/sitemap.xml\n')
(out/'404.html').write_text('''<!doctype html><html lang="ja"><meta charset="utf-8"><title>Bussei</title><a href="https://notes.bussei.jp/">Notes</a> ・ <a href="https://tools.bussei.jp/">Tools</a></html>''',encoding='utf8')
