"""Recorta las fuentes de Font Awesome Free 6.4.0 a los iconos que usa la web pública.
Uso: python scripts/build-icon-fonts.py CARPETA_FONTAWESOME   (necesita fonttools y brotli)
Los iconos que no estén aquí siguen saliendo de la fuente original gracias a unicode-range."""
import re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root, source = Path(__file__).resolve().parent.parent, Path(sys.argv[1])
css = (source / 'css/all.css').read_text()
codes = {name: int(code, 16) for names, code in re.findall(r'((?:\.fa-[a-z0-9-]+::?before,?\s*)+)\{\s*content: "\\([0-9a-f]+)";', css)
         for name in re.findall(r'\.fa-([a-z0-9-]+)::?before', names)}
files = [*root.glob('*.html'), *root.glob('js/*.js'), *root.glob('js/*.cjs'), *root.glob('api/*.js')]
# Del panel solo entran las listas de iconos que se pueden elegir para un lugar.
PICKERS = {'admin-places-organizer.js', 'admin-prepared-places.js'}
files = [f for f in files if f.name in PICKERS or not re.match(r'(admin|gestion|merchant)', f.name)]
used = {name for f in files for name in re.findall(r'\bfa-([a-z0-9-]+)', f.read_text())} & codes.keys()
faces = ['/* Generado por scripts/build-icon-fonts.py. Iconos: Font Awesome Free 6.4.0 (SIL OFL 1.1, assets/fonts/LICENSE-iconos.txt).',
         '   Recorte con los iconos que usa la web; cualquier otro lo aporta la fuente original. */']
out = root / 'assets/fonts'
out.mkdir(parents=True, exist_ok=True)
for file, family, weight, name in [('fa-solid-900', 'Font Awesome 6 Free', 900, 'solid'), ('fa-regular-400', 'Font Awesome 6 Free', 400, 'regular'), ('fa-brands-400', 'Font Awesome 6 Brands', 400, 'brands')]:
    font = TTFont(source / f'webfonts/{file}.ttf')
    points = sorted({codes[n] for n in used} & font.getBestCmap().keys())
    options = subset.Options()
    options.flavor, options.layout_features, options.name_IDs, options.hinting = 'woff2', [], [0, 13, 14], False
    tool = subset.Subsetter(options)
    tool.populate(unicodes=points)
    tool.subset(font)
    # El nombre original está reservado por la licencia: la versión recortada lleva otro.
    for i, text in ((1, f'VL Iconos {name}'), (2, 'Regular'), (4, f'VL Iconos {name}'), (6, f'VLIconos-{name}')):
        font['name'].setName(text, i, 3, 1, 0x409)
    font.flavor = 'woff2'
    font.save(out / f'iconos-{name}.woff2')
    ranges = ','.join(f'U+{p:x}' for p in points)
    faces.append(f'@font-face{{font-family:"{family}";font-style:normal;font-weight:{weight};font-display:block;src:url(/assets/fonts/iconos-{name}.woff2) format("woff2");unicode-range:{ranges}}}')
    print(name, len(points), (out / f'iconos-{name}.woff2').stat().st_size)
(root / 'css/icons.css').write_text('\n'.join(faces) + '\n')
(out / 'LICENSE-iconos.txt').write_text((source / 'LICENSE.txt').read_text())
