# Write the /policies/ hub's list: every game's privacy, terms, data deletion and support page.
import sys, re
site = sys.argv[1]
GAMES = [('spellshore', 'Spell Shore'), ('chunkle', 'Chunkle'), ('dokuduel', 'Doku Duel'), ('swarmfrenzy', 'Swarm Frenzy'),
         ('cloudchase', 'Cloud Chase'), ('shaftbound', 'Shaft Bound'), ('redlanding', 'Red Landing')]
def block(hid, title, rows):
    lis = '\n'.join('      <li><a href="%s">%s <span>%s</span></a></li>' % r for r in rows)
    return '    <h2 id="%s">%s</h2>\n    <ul>\n%s\n    </ul>\n' % (hid, title, lis)
main = ('<main class="pol">\n  <div class="wrap">\n    <a class="back" href="/">Orion Lab Studios</a>\n'
        '    <h1>Privacy and terms</h1>\n'
        '    <p class="intro">The website and each game have their own privacy policy and terms of use. '
        'Every one of them is here, with each game\'s data deletion and support page.</p>\n\n')
main += block('privacy', 'Privacy', [('/privacy/', 'This website', 'Privacy notice')] +
              [('/%s/privacy/' % s, n, 'Privacy policy') for s, n in GAMES]) + '\n'
main += block('terms', 'Terms', [('/terms/', 'This website', 'Terms of use')] +
              [('/%s/terms/' % s, n, 'Terms of use') for s, n in GAMES] +
              [('/legal/', 'Orion Lab Studios', 'Legal notice')]) + '\n'
main += block('delete-data', 'Delete your data', [('/%s/delete-data/' % s, n, 'Delete data') for s, n in GAMES]) + '\n'
main += block('support', 'Support', [('/%s/support/' % s, n, 'Support') for s, n in GAMES])
main += '  </div>\n</main>'
p = site + '/policies/index.html'
s = open(p, encoding='utf-8').read()
s2, n = re.subn(r'<main class="pol">.*?</main>', lambda m: main, s, flags=re.S)
assert n == 1
s2 = s2.replace('content="Every privacy policy and terms of use from Orion Lab Studios, in one list."',
                'content="Every privacy policy, terms of use, data deletion and support page from Orion Lab Studios, in one list."')
open(p, 'w', encoding='utf-8', newline='\n').write(s2)
print('policies: %d links' % main.count('<li>'))
