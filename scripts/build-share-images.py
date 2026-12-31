"""Imágenes para compartir (WhatsApp, Facebook): apaisadas 1,91:1, JPG y livianas.
Uso: python3 scripts/build-share-images.py   (necesita Pillow)"""
import glob, json, os
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(os.path.join(root, 'assets/photos'))
os.makedirs('compartir', exist_ok=True)
RATIO = 1200 / 630
# Qué parte se conserva al recortar (0 = arriba, 1 = abajo); lo demás, al centro.
FOCUS = {'centro-loja-torre-reloj': .22, 'lugar-podocarpus': .3, 'lugar-catedral-fachada': .3,
         'lugar-catedral-torre': .1, 'santo-domingo-torres': .15, 'saraguro-sendero-roca': .5}
LOGOS = {'qt6cyZR'}
SKIP = {'chabaquito-320', 'luna-eolicas', 'sol-eolicas', 'hecho-en-loja-talento', 'panoramica-loja-blanco-negro'}
files = [f for f in glob.glob('*.webp') if f[:-5] not in SKIP] + glob.glob('cantones/*-720.webp') + ['negocios/%s.webp' % n for n in ('hY6PInw', 'yerXQfl', 'xm4pFZp', '2SwWqsw', 'qt6cyZR')]
done = {}
for file in sorted(files):
    name = os.path.basename(file)[:-5]
    photo = Image.open(file).convert('RGBA')
    flat = Image.new('RGBA', photo.size, 'white'); flat.alpha_composite(photo); photo = flat.convert('RGB')
    w, h = photo.size
    if name in LOGOS:
        card = Image.new('RGB', (1200, 630), photo.getpixel((2, 2)))
        photo.thumbnail((1080, 610), Image.LANCZOS)
        card.paste(photo, ((1200 - photo.width) // 2, (630 - photo.height) // 2))
    else:
        cw, ch = (w, round(w / RATIO)) if w / h < RATIO else (round(h * RATIO), h)
        x, y = (w - cw) // 2, round((h - ch) * FOCUS.get(name, .5))
        card = photo.crop((x, y, x + cw, y + ch))
        width = min(1200, cw)
        card = card.resize((width, round(width / RATIO)), Image.LANCZOS)
    out = 'compartir/%s.jpg' % name
    for quality in (84, 78, 72, 66, 60, 54):
        card.save(out, quality=quality, optimize=True, progressive=True)
        if os.path.getsize(out) <= 200_000: break
    done['/assets/photos/' + file] = ['/assets/photos/' + out, card.width, card.height]
json.dump(done, open('compartir/manifest.json', 'w'), indent=1)
print(len(done), 'imágenes,', max(os.path.getsize(v[0].replace('/assets/photos/', '')) for v in done.values()) // 1024, 'KB la mayor')
