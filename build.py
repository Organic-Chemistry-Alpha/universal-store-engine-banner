#!/usr/bin/env python3
"""Build a self-contained offline editor and the small WordPress installer using Python 3."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256

root = Path(__file__).resolve().parent
slug = 'universal-store-engine-banner'
assets = ['motifs.js', 'engine.js', 'studio.js', 'front.js', 'studio.css']
def read(name):
    return (root/name).read_text(encoding="utf-8")

template = read('studio.html')
offline = template.replace('<link rel="stylesheet" href="studio.css">','<style>'+read('studio.css')+'</style>')
for name in ['motifs.js','engine.js','studio.js']:
    offline = offline.replace('<script src="'+name+'"></script>', '<script>'+read(name)+'</script>')
offline_path = root/'OCA-Banner-Studio.html'
offline_path.write_bytes(offline.encode('utf-8'))

for file in assets:
    template = template.replace('="'+file+'"','="assets/'+file+'"')
package = root/(slug+'.zip')
with ZipFile(package, 'w') as archive:
    for name in ['LICENSE',slug+'.php','studio.html',*assets]:
        relative = 'assets/'+name if name in assets else name
        data = template if name=='studio.html' else read(name)
        entry = ZipInfo(slug+'/'+relative, date_time=(2026,12,17,0,0,0))
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, data.encode('utf-8'), compress_type=ZIP_DEFLATED, compresslevel=9)
for file in [package,offline_path]:
    print(sha256(file.read_bytes()).hexdigest()+'  '+file.name)
