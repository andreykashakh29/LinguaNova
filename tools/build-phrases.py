# Скачивает пары предложений английский-русский (Tatoeba, через manythings.org, CC-BY) → data/phrases.tsv.gz
import urllib.request, zipfile, io, gzip, re, sys
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) LinguaNova-build'}
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=180).read()
pairs = []
try:
    z = zipfile.ZipFile(io.BytesIO(get('https://www.manythings.org/anki/rus-eng.zip')))
    for line in z.read('rus.txt').decode('utf8').splitlines():
        p = line.split('\t')
        if len(p) >= 2: pairs.append((p[0].strip(), p[1].strip()))
except Exception as e:
    print('manythings failed:', e)
if not pairs:
    sys.exit('no phrases')
seen, out = set(), []
for en, ru in pairs:
    k = en.lower()
    if k in seen or len(en) > 160: continue
    seen.add(k); out.append(en.replace('\t', ' ') + '\t' + ru.replace('\t', ' '))
with gzip.open('data/phrases.tsv.gz', 'wt', encoding='utf8', compresslevel=9) as f:
    f.write('\n'.join(out))
print('phrases', len(out))
