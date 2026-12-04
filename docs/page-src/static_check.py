# Browser-free checks of the built launch pages: words, prices, mail links, internal links, refunds unlinked.
import os, re, sys
site = sys.argv[1]
GAMES = {'spellshore': ['5.99', '39.99', '89.99'], 'chunkle': ['4.99', '34.99', '79.99'],
         'dokuduel': ['2.99', '19.99', '39.99'], 'swarmfrenzy': ['5.99']}
checks = fails = 0
def check(ok, what):
    global checks, fails
    checks += 1
    if not ok: fails += 1
    print(('PASS ' if ok else 'FAIL ') + what)
pages = []
for g in list(GAMES) + ['refunds', 'policies', 'privacy']:
    for root, _, files in os.walk(os.path.join(site, g)):
        if 'index.html' in files:
            pages.append((g, os.path.join(root, 'index.html')))
pages.append(('home', os.path.join(site, 'index.html')))
def exists(href):
    p = href.split('#')[0].split('?')[0]
    if not p.startswith('/'): return True
    f = os.path.join(site, p.lstrip('/').replace('/', os.sep))
    return os.path.isfile(os.path.join(f, 'index.html')) or os.path.isfile(f)
for g, p in pages:
    rel = '/' + os.path.relpath(os.path.dirname(p), site).replace(os.sep, '/').strip('.') + '/'
    rel = rel.replace('//', '/')
    s = open(p, encoding='utf-8').read()
    t = re.sub(r'<[^>]+>', ' ', s)
    check(not re.search(r'5830|Casper|WY 82609|admin@|307 296|\+1 307|orionlabstudios\.com|Nova Swarm|LAWYER', s, re.I), rel + ': no address, phone, admin@, "s" domain, old name or LAWYER label')
    mails = re.findall(r'mailto:([^"]+)', s)
    check(mails and all(m == 'support@orionlabstudio.com' for m in mails), rel + ': mail links only support@ (%d)' % len(mails))
    if g in GAMES:
        pr = set(re.findall(r'\b\d+\.\d\d\b', t))
        check(pr <= set(GAMES[g]), rel + ': prices %s' % sorted(pr))
    bad = [h for h in re.findall(r'href="([^"]+)"', s) if h.startswith('/') and not exists(h)]
    check(not bad, rel + ': every internal link exists' + (' - missing ' + ', '.join(bad) if bad else ''))
    check(s.count('<div') == s.count('</div>'), rel + ': div tags balanced (%d)' % s.count('<div'))
link = []
for root, dirs, files in os.walk(site):
    dirs[:] = [d for d in dirs if d not in ('docs', '.git')]
    for f in files:
        if f.endswith(('.html', '.js', '.txt')):
            q = os.path.join(root, f)
            if os.path.relpath(q, site) != os.path.join('refunds', 'index.html') and re.search(r'href=["\'][^"\']*/refunds', open(q, encoding='utf-8', errors='ignore').read()):
                link.append(os.path.relpath(q, site))
check(not link, '/refunds/ linked from no page' + (' - ' + ', '.join(link) if link else ''))
check(not os.path.exists(os.path.join(site, "refunds")), "/refunds/ not published (draft kept on task/refunds-draft)")
print('RESULT %d/%d' % (checks - fails, checks))
