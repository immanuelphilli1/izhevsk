"""Build theme-able mask icons in public/icons/ from downloaded Figma SVGs.

Figma exports bake colours (e.g. #151515 at 0.36 opacity) into each SVG.
The app renders icons as CSS masks tinted by `currentColor`, so this script
normalises every painted fill/stroke to opaque black and, when the glyph is
nested inside an inset frame in Figma, re-places it in its full icon box.

Usage: python3 -I scripts/make-icons.py name=src[@x,y,w,h[,frame]] ...
  src   path under public/figma/ without .svg
  box   where the glyph sits inside a square frame (default frame 16)
"""
import os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, 'public', 'icons')
os.makedirs(out, exist_ok=True)

def normalise(svg):
    # Keep mask/clip definitions untouched (they use white/black on purpose).
    def paint(m):
        attr, val = m.group(1), m.group(2)
        if val.lower() in ('none', 'white', '#fff', '#ffffff'):
            return m.group(0)
        return f'{attr}="#000"'
    head, sep, rest = svg.partition('<defs>')
    head = re.sub(r'\b(fill|stroke)="([^"]+)"', paint, head)
    head = re.sub(r'\s(fill|stroke)-opacity="[^"]*"', '', head)
    return head + sep + rest

for arg in sys.argv[1:]:
    name, spec = arg.split('=', 1)
    src, _, box = spec.partition('@')
    svg = open(os.path.join(root, 'public', 'figma', src + '.svg')).read()
    svg = normalise(svg)
    svg = re.sub(r'\s(preserveAspectRatio|overflow|style)="[^"]*"', '', svg, count=3)
    if box:
        parts = [float(v) for v in box.split(',')]
        x, y, w, h = parts[:4]
        frame = parts[4] if len(parts) > 4 else 16
        vb = re.search(r'viewBox="([^"]+)"', svg).group(1)
        inner = re.sub(r'<svg[^>]*>', '', svg, count=1).rsplit('</svg>', 1)[0]
        svg = (f'<svg width="{frame:g}" height="{frame:g}" viewBox="0 0 {frame:g} {frame:g}" fill="none" '
               f'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">'
               f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="{vb}" preserveAspectRatio="none" overflow="visible">'
               f'{inner}</svg></svg>')
    open(os.path.join(out, name + '.svg'), 'w').write(svg)
    print('icon', name)
