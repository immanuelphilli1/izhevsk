"""Download Figma MCP assets referenced in a get_design_context code dump.

Usage: python3 -I scripts/figma-assets.py <code.jsx> <page-slug>
Saves assets to public/figma/<page-slug>/<varName>.<ext> and rewrites the
code file in place so it references the local /figma/... paths.
"""
import os, re, sys, urllib.request

code_path, slug = sys.argv[1], sys.argv[2]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out_dir = os.path.join(root, 'public', 'figma', slug)
os.makedirs(out_dir, exist_ok=True)

src = open(code_path).read()
m = re.search(r'const assetPathPrefix = "([^"]+)";', src)
prefix = m.group(1) if m else None
pat = re.compile(r'const (\w+) = (?:`\$\{assetPathPrefix\}/([^`]+)`|"(https://www\.figma\.com/api/mcp/asset/[^"]+)");')
ok = fail = 0
for var, rel, full in pat.findall(src):
    if var == 'assetPathPrefix': continue
    url = f'{prefix}/{rel}' if rel else full
    ext = os.path.splitext(url.split('?')[0])[1] or '.png'
    local = f'/figma/{slug}/{var}{ext}'
    dest = os.path.join(out_dir, var + ext)
    try:
        if not os.path.exists(dest) or os.path.getsize(dest) == 0:
            req = urllib.request.Request(url, headers={'User-Agent': 'figma-asset-fetch'})
            with urllib.request.urlopen(req, timeout=60) as r, open(dest, 'wb') as f:
                f.write(r.read())
        ok += 1
    except Exception as e:
        fail += 1
        print('FAIL', var, url, e)
        continue
    old = f'`${{assetPathPrefix}}/{rel}`' if rel else f'"{full}"'
    src = src.replace(f'const {var} = {old};', f'const {var} = "{local}";')
open(code_path, 'w').write(src)
print(f'{slug}: {ok} downloaded, {fail} failed -> {out_dir}')
