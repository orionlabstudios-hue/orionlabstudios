# The four launch games (read by build_pages.py). Spell Shore: no longer a kids' game (King and Pep, 30 Nov 2026).
add_game('spellshore', 'Spell Shore',
         'Spell words to fish, build and defend your island. A word, vocabulary and brain-teaser island adventure for players 16 and up, by Orion Lab Studios.',
         'What Spell Shore saves on your phone, its ads and crash reports, the game stats you can turn on, safe mode, and your choices.')
# The old For parents address keeps working: a short page pointing to the new ones, not in the top line, not indexed.
SECTIONS['spellshore']['pages'].append(dict(
    key='parents', path='spellshore/parents/index.html', href='/spellshore/parents/', title='Spell Shore - This page has moved',
    desc='Spell Shore information now lives on its game page, FAQ and billing, and privacy policy.', label='',
    hidden=True, noindex=True))
add_game('chunkle', 'Chunkle',
         'Calm word puzzles: tap pieces with letters to build words. No timer, no rush. A word game for adults by Orion Lab Studios.',
         'What Chunkle keeps on your device, what Google receives for ads, crash reports and play data, Game Center, and your choices.')
add_game('dokuduel', 'Doku Duel',
         'Sudoku, head to head. One board, two players: take the last cell of a box to make it yours. No chat, no account.',
         'What Doku Duel keeps on your device, what our online server keeps and for how long, ads, crash reports and play statistics, and how to delete your record.')
add_game('swarmfrenzy', 'Swarm Frenzy',
         'A space shooter for phones: steer with one finger, grab the stars, pick upgrades and survive the swarm. By Orion Lab Studios.',
         'What Swarm Frenzy keeps on your device, the play data and crash reports it sends only if you agree, non-personalised ads, and your choices.')
