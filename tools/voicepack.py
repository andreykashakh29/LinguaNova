#!/usr/bin/env python3
"""Заранее озвученные слова и фразы (Kokoro-82M, Apache-2.0) -> файлы для приложения.
  gen  --voice af_heart --shard 0 --of 10 --texts texts.json --out dir   (озвучка своей доли)
  pack --texts texts.json --clips dir --out voice                        (склейка в 64 осколка на голос)
Формат: voice/<голос>/s<N>.json {текст:[смещение,длина]} + s<N>.bin (ogg/opus подряд); N = djb2(текст) % 64."""
import argparse, json, os, subprocess, sys, glob
NS = 64
def h(s):
    b = s.encode('utf-16-le'); x = 5381
    for i in range(0, len(b), 2):
        x = ((x * 33) ^ int.from_bytes(b[i:i+2], 'little')) & 0xFFFFFFFF
    return x
def gen(a):
    from kokoro_onnx import Kokoro
    k = Kokoro(a.model, a.voices); texts = json.load(open(a.texts)); os.makedirs(a.out, exist_ok=True)
    mine = [(i, t) for i, t in enumerate(texts) if i % a.of == a.shard]; n = 0
    for i, t in mine:
        f = os.path.join(a.out, f'{i}.ogg')
        if os.path.exists(f): continue
        try:
            audio, sr = k.create(t, voice=a.voice, speed=1.0, lang='en-gb' if a.voice[0] == 'b' else 'en-us')
        except Exception as e:
            print('ошибка', i, t[:40], e, file=sys.stderr); continue
        p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', '-c:a', 'libopus', '-b:a', '22k', '-application', 'voip', '-f', 'ogg', f], input=audio.astype('float32').tobytes(), check=True)
        n += 1
        if n % 100 == 0: print(a.voice, a.shard, n, '/', len(mine), flush=True)
def pack(a):
    texts = json.load(open(a.texts))
    for vd in sorted(glob.glob(os.path.join(a.clips, '*'))):
        v = os.path.basename(vd); od = os.path.join(a.out, v); os.makedirs(od, exist_ok=True)
        idx = [dict() for _ in range(NS)]; bins = [bytearray() for _ in range(NS)]; miss = 0
        for i, t in enumerate(texts):
            f = os.path.join(vd, f'{i}.ogg')
            if not os.path.exists(f): miss += 1; continue
            d = open(f, 'rb').read(); n = h(t) % NS
            idx[n][t] = [len(bins[n]), len(d)]; bins[n] += d
        for n in range(NS):
            json.dump(idx[n], open(os.path.join(od, f's{n}.json'), 'w'), ensure_ascii=False, separators=(',', ':')); open(os.path.join(od, f's{n}.bin'), 'wb').write(bins[n])
        print(v, 'готово', len(texts) - miss, 'из', len(texts), 'МБ', round(sum(len(b) for b in bins) / 1e6, 1))
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('cmd'); p.add_argument('--voice', default='af_heart'); p.add_argument('--shard', type=int, default=0); p.add_argument('--of', type=int, default=1)
    p.add_argument('--texts', default='texts.json'); p.add_argument('--out', default='out'); p.add_argument('--clips', default='clips'); p.add_argument('--model', default='kokoro-v1.0.onnx'); p.add_argument('--voices', default='voices-v1.0.bin')
    a = p.parse_args(); gen(a) if a.cmd == 'gen' else pack(a)
