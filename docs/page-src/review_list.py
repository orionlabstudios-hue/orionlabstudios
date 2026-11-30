# List every passage marked for a later lawyer review (<div class="rv">) in the built pages, as Markdown.
#   python -I review_list.py <site folder> > list.md
import os, re, sys, html
site = sys.argv[1]
ORDER = ['spellshore', 'chunkle', 'dokuduel', 'swarmfrenzy', 'refunds']
def pages():
    for top in ORDER:
        base = os.path.join(site, top)
        for root, _, files in sorted(os.walk(base)):
            for f in files:
                if f == 'index.html':
                    p = os.path.join(root, f)
                    yield '/' + os.path.relpath(root, site).replace(os.sep, '/').strip('.') + '/', p
def text(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()
total = 0
out = []
for url, p in pages():
    s = open(p, encoding='utf-8').read()
    main = s[s.find('<main'):s.find('</main>')]
    # walk the markers in order, tracking the nearest heading before each
    items = []
    for m in re.finditer(r'<div class="rv">', main):
        start = m.end()
        depth, i = 1, start
        while depth:
            o = main.find('<div', i); c = main.find('</div>', i)
            if o != -1 and o < c: depth += 1; i = o + 4
            else: depth -= 1; i = c + 6
        body = main[start:i - 6]
        before = main[:m.start()]
        hs = re.findall(r'<h[12][^>]*>(.*?)</h[12]>', before, flags=re.S)
        head = text(hs[-1]) if hs else '(top)'
        inner_h = re.findall(r'<h2[^>]*>(.*?)</h2>', body, flags=re.S)
        t = text(body)
        items.append((head, [text(h) for h in inner_h], t))
    if items:
        out.append('### `%s` (%d)' % (url, len(items)))
        for n, (head, inner, t) in enumerate(items, 1):
            where = head + ((' > ' + ', '.join(inner)) if inner else '')
            out.append('%d. **%s**: "%s%s"' % (n, where, t[:170], '...' if len(t) > 170 else ''))
        out.append('')
        total += len(items)
print('%d marked passages on %d pages.\n' % (total, sum(1 for l in out if l.startswith('### '))))
print('\n'.join(out))
