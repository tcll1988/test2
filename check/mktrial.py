# Builds the trial page (sound of each lesson packed in one file) from the sample and the dorama site next to it.
import re, os, json, base64, shutil, sys
site = sys.argv[1] + '/'
R, S, T = site + 'dorama/', site + 'test2/dorama-3motions/', site + 'trial/'
shutil.copytree(S, T)
shutil.copy('check/trial-sound.js', T)
s = open(T + 'index.html', encoding='utf-8').read()
s = re.sub(r'\?v=\d+"', '"', s)
s = s.replace("<script>window.DORAMA_SAMPLE = { media: '../../dorama/' };</script>", '<script src="trial-sound.js"></script>')
assert 'trial-sound' in s
open(T + 'index.html', 'w', encoding='utf-8').write(s)
used = set()
for f in ('voice-data.js', 'tap-data.js', 'lesson-video-data.js'):
    used |= set(re.findall(r'audio/[^"\'?]+?\.mp3', open(R + f, encoding='utf-8').read()))
packs = {}
for u in sorted(used):
    packs.setdefault('tap' if '/tap/' in u else re.search(r'lesson(\d\d)/', u)[1], []).append(u)
os.makedirs(T + 'sound')
for k, v in packs.items():
    json.dump([[u, base64.b64encode(open(R + u, 'rb').read()).decode()] for u in v], open(T + f'sound/{k}.json', 'w'))
shutil.copytree(R + 'media/lesson', T + 'media/lesson')
