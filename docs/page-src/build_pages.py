# Build the game and studio content pages of orionlabstudio.com from their content fragments,
# in the new homepage's look (/home/home.css + /home/pages.css, self-hosted fonts, no scripts).
#   python -I build_pages.py <site folder> [section ...]
# Each section's fragments live in frag/<section>/<key>.html. A fragment that starts with @@HERO@@ is a game
# page: the part before @@DOC@@ is the hero, the rest the text. Text inside <div class="rv"> is legal text on
# the list for a later lawyer review; the marker is invisible on the page.
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FRAG = os.path.join(HERE, 'frag')

def game(slug, name, desc, pages):
    """pages: (key, title suffix, description, nav label); key 'index' is the game page."""
    out = []
    for key, suffix, d, lab in pages:
        path = slug + '/index.html' if key == 'index' else slug + '/' + key + '/index.html'
        href = '/' + slug + '/' if key == 'index' else '/' + slug + '/' + key + '/'
        title = name if key == 'index' else name + ' - ' + suffix
        out.append(dict(key=key, path=path, href=href, title=title, desc=d if key != 'index' else desc, label=lab))
    return dict(nav=name + ' pages', pages=out)

SECTIONS = {
    'spellshore': game('spellshore', 'Spell Shore',
        'Spell. Fish. Build. Defend. A cozy island adventure where kids learn spelling while they play. No chat, no accounts, and no tracking by us.', [
        ('index', '', '', 'Spell Shore'),
        ('parents', 'For parents', 'What your child will find in Spell Shore, and what stays private.', 'For parents'),
        ('support', 'Support', 'Help, questions and contact for Spell Shore.', 'Support'),
        ('privacy', 'Privacy policy', 'Spell Shore collects nothing and sends nothing: no ads, no crash reports, no analytics. What it stores on the device, Spell Shore Plus, and how to erase it.', 'Privacy'),
        ('terms', 'Terms of use', 'The terms for playing Spell Shore.', 'Terms'),
        ('delete-data', 'Delete data', 'How to erase Spell Shore data.', 'Delete data'),
    ]),
}

def add_game(slug, name, desc, privacy_desc):
    SECTIONS[slug] = game(slug, name, desc, [
        ('index', '', '', name),
        ('support', 'Support', 'Help, questions and contact for ' + name + '.', 'Support'),
        ('faq', 'FAQ and billing', name + ': questions about the game, purchases, subscriptions, cancelling and refunds.', 'FAQ & billing'),
        ('privacy', 'Privacy policy', privacy_desc, 'Privacy'),
        ('terms', 'Terms of use', 'The terms for playing ' + name + '.', 'Terms'),
        ('delete-data', 'Delete data', 'How to delete ' + name + ' data, on the device and with us.', 'Delete data'),
    ])

GAMES_FILE = os.path.join(HERE, 'games.py')
if os.path.exists(GAMES_FILE):
    exec(open(GAMES_FILE, encoding='utf-8').read())

SECTIONS['studio'] = dict(nav='Studio pages', pages=[
    dict(key='refunds', path='refunds/index.html', href='/refunds/', title='Refund policy (draft) - Orion Lab Studios',
         desc='Draft refund policy for Orion Lab Studios games. Not yet in effect.', label='Refund policy', noindex=True, nonav=True),
])

ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2305060A'/%3E"
        "%3Cg fill='%23FFF6E0'%3E%3Ccircle cx='20' cy='16' r='3.4'/%3E%3Ccircle cx='45' cy='19' r='2.6'/%3E%3Ccircle cx='27' cy='33' r='2'/%3E"
        "%3Ccircle cx='32' cy='32' r='2'/%3E%3Ccircle cx='37' cy='31' r='2'/%3E%3Ccircle cx='23' cy='50' r='2.4'/%3E%3Ccircle cx='46' cy='48' r='3.2'/%3E%3C/g%3E%3C/svg%3E")

def esc(s):
    return s.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')

def build(site, name, sec):
    fragdir = os.path.join(FRAG, name)
    for pg in sec['pages']:
        body = open(os.path.join(fragdir, pg['key'] + '.html'), encoding='utf-8').read()
        if pg.get('nonav'):
            navhtml = ''
        else:
            nav = ''.join('<a href="%s"%s>%s</a>' % (q['href'], ' aria-current="page"' if q is pg else '', q['label']) for q in sec['pages'])
            navhtml = '\n<nav aria-label="%s">%s</nav>' % (sec['nav'], nav)
        if '@@HERO@@' in body:
            hero, doc = body.split('@@DOC@@')
            hero = hero.replace('@@HERO@@', '').strip()
            main = '<main id="main">\n' + hero + '\n<div class="doc gamedoc"><div class="wrap">\n' + doc.strip() + '\n</div></div>\n</main>'
        else:
            main = '<main id="main" class="doc"><div class="wrap">\n' + body.strip() + '\n</div></main>'
        robots = '\n<meta name="robots" content="noindex">' if pg.get('noindex') else ''
        page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(pg['title'])}</title>
<meta name="description" content="{esc(pg['desc'])}">{robots}
<meta name="theme-color" content="#07080d">
<meta name="color-scheme" content="dark">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:title" content="{esc(pg['title'])}">
<meta property="og:description" content="{esc(pg['desc'])}">
<meta property="og:type" content="website">
<link rel="canonical" href="https://orionlabstudio.com{pg['href']}">
<link rel="icon" href="{ICON}">
<link rel="preload" href="/fonts/jost-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/cormorant-garamond-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/home/home.css">
<link rel="stylesheet" href="/home/pages.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
<a class="home" href="/">Orion Lab Studios</a>{navhtml}
</div></header>
{main}
<footer class="close small">
  <div class="wrap">
    <div class="mail"><a href="mailto:support@orionlabstudio.com">support@orionlabstudio.com</a></div>
    <div class="fine"><a href="/">Home</a><a href="/policies/#privacy">Privacy</a><a href="/policies/#terms">Terms</a><span>© 2026 Orion Lab Studios LLC</span></div>
  </div>
</footer>
</body>
</html>
'''
        out = os.path.join(site, pg['path'].replace('/', os.sep))
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'w', encoding='utf-8', newline='\n').write(page)
        print('wrote', pg['path'], len(page.encode('utf-8')), 'bytes')

if __name__ == '__main__':
    site = sys.argv[1]
    names = sys.argv[2:] or list(SECTIONS)
    for n in names:
        build(site, n, SECTIONS[n])
