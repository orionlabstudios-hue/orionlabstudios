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
# Cloudflare Web Analytics (King, 9 Dec 2026): on every published page, exactly once, and nothing else from another site.
SNIP = ("<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' "
        "data-cf-beacon='{\"token\": \"a74d7876b1cb437182ae5181635e8c87\"}'></script><!-- End Cloudflare Web Analytics -->")
CSP = re.compile(r"^default-src 'self'; script-src 'self' https://static\.cloudflareinsights\.com( 'sha256-[A-Za-z0-9+/=]+')*; "
                 r"style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; "
                 r"connect-src 'self' https://cloudflareinsights\.com; object-src 'none'; base-uri 'self'; form-action 'self'$")
SKIP = {'googlec2ca80b9686debfd.html'}   # Google's site-verification file: must stay byte-exact, it is not a page
allp = []
for root, dirs, files in os.walk(site):
    dirs[:] = [d for d in dirs if d not in ('docs', '.git')]
    for f in files:
        if f.endswith('.html') and f not in SKIP:
            allp.append(os.path.join(root, f))
check(len(allp) >= 48, 'published pages found: %d' % len(allp))
ALL_GAMES = {'spellshore', 'chunkle', 'dokuduel', 'swarmfrenzy', 'cloudchase', 'shaftbound', 'redlanding'}
play_ok, play_bad = 0, []
for p in sorted(allp):
    rel = os.path.relpath(p, site).replace(os.sep, '/')
    s = open(p, encoding='utf-8').read()
    m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">', s)
    ext = sorted(set(re.findall(r'\bsrc=["\'](https?://[^"\']+)', s)) |
                 set(h for t, h in re.findall(r'<link\b([^>]*)href=["\'](https?://[^"\']+)', s) if not re.search(r'rel=["\']canonical', t)))
    check(s.count(SNIP) == 1 and s.count('cloudflareinsights') == 3 and s.index(SNIP) > s.rindex('</footer>' if '</footer>' in s else '<body'),
          rel + ': Cloudflare analytics snippet exactly once, with our token, at the end of the page')
    check(bool(m) and bool(CSP.match(m.group(1))), rel + ': security policy allows only this site plus the two Cloudflare analytics hosts')
    check(ext == ['https://static.cloudflareinsights.com/beacon.min.js'], rel + ': nothing else loaded from another site' + ('' if ext == ['https://static.cloudflareinsights.com/beacon.min.js'] else ' - ' + ', '.join(ext)))
    # Google Play links (none yet: every store button says "Coming soon"): each must carry our campaign tags.
    for h in re.findall(r'href="(https://play\.google\.com/[^"]+)"', s):
        k = re.search(r'[?&;]utm_source=website&(?:amp;)?utm_campaign=([a-z]+)(?:$|&)', h)
        g = rel.split('/')[0]
        if k and k.group(1) in ALL_GAMES and (g not in ALL_GAMES or k.group(1) == g):
            play_ok += 1
        else:
            play_bad.append(rel + ' ' + h)
# Navigation (King, 9 Dec 2026): Home and the four games on every page; the homepage opens each game.
FOUR = ['/spellshore/', '/chunkle/', '/dokuduel/', '/swarmfrenzy/']
MENU_HREFS = ['/'] + FOUR
for p in sorted(allp):
    rel = os.path.relpath(p, site).replace(os.sep, '/')
    s = open(p, encoding='utf-8').read()
    if 'class="bar" id="bar"' in s:
        tabs = re.search(r'<ul class="tabs">(.*?)</ul>', s)
        hs = re.findall(r'href="([^"]+)"', tabs.group(1)) if tabs else []
        check(all(h in hs for h in MENU_HREFS), rel + ': top tab bar has Home and the four games (%s)' % ' '.join(hs))
    else:
        bars = re.findall(r'<div class="gmbar[^"]*"><div class="wrap">\n<nav class="gm" aria-label="Games">(.*?)</nav>\n<details class="gm-m"><summary>Menu</summary><nav aria-label="Games">(.*?)</nav></details>', s)
        ok = len(bars) == 1 and bars[0][0] == bars[0][1] and re.findall(r'href="([^"]+)"', bars[0][0]) == MENU_HREFS
        check(ok, rel + ': games menu once at the top (Home + the four games, and the same list behind the phone Menu button)')
        if ok and rel.split('/')[0] in [g.strip('/') for g in FOUR]:
            g = '/' + rel.split('/')[0] + '/'
            cur = re.findall(r'<a href="([^"]+)" aria-current="(?:page|true)"', bars[0][0])
            check(cur == [g], rel + ': the menu marks this game (%s)' % cur)
home = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
for g, name in zip(FOUR, ['Spell Shore', 'Chunkle', 'Doku Duel', 'Swarm Frenzy']):
    sec = home[home.index('<h2 class="name"><a href="%s">' % g) if ('<h2 class="name"><a href="%s">' % g) in home else 0:]
    sec = sec[:sec.index('</section>')] if '</section>' in sec else ''
    check(('<h2 class="name"><a href="%s">%s</a></h2>' % (g, name)) in sec, 'homepage ' + name + ': the name opens ' + g)
    check(('<a class="see" href="%s">See the game</a>' % g) in sec and sec.index('class="see"') > sec.index('<p class="sub">'), 'homepage ' + name + ': "See the game" under the tagline opens ' + g)
    check(re.search(r'<a class="devlink" href="%s"><canvas data-emblem="[a-z]+" role="img" aria-label="%s preview"></canvas></a>' % (re.escape(g), name), sec) is not None, 'homepage ' + name + ': the preview opens ' + g)
check(home.count('class="see"') == 4 and home.count('See the game') == 4, 'homepage: exactly four "See the game" buttons')
check('<footer class="close" id="contact">' in home, 'homepage: the footer is the #contact the old tab bar points to')
check(not play_bad,'Google Play links carry utm_source=website and their game as utm_campaign (%d found)' % play_ok + (' - ' + '; '.join(play_bad) if play_bad else ''))
print('RESULT %d/%d' % (checks - fails, checks))
