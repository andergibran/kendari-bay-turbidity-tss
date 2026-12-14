"""Periksa kesesuaian peta dan angka yang tampil di dashboard."""
from pathlib import Path
import io,base64,json,zipfile,hashlib
from PIL import Image
import numpy as np
root=Path(__file__).resolve().parents[1]
for line in (root/'docs/SHA256SUMS').read_text().splitlines():
    sha,p=line.split('  ',1)
    assert hashlib.sha256((root/p).read_bytes()).hexdigest()==sha
    with zipfile.ZipFile(root/p) as z:
        assert z.testzip() is None
s=(root/'Atlas-Kendari.html').read_text(encoding='utf-8')
a=json.loads(s.split('const assets=')[1].split(';const data=')[0])
d=json.loads(s.split('const data=')[1].split(';const $')[0])
assert len(d['names'])==12 and len(d['bay'])==16
for i in range(16):
    p=np.asarray(Image.open(io.BytesIO(base64.b64decode(a['i%d.png'%i].split(',')[1]))))
    b=p[:,:,2][(p[:,:,0]>0)|(p[:,:,1]>0)]
    assert len(b)==105491 and (b>=127).sum()==d['bay'][i][1]
    assert (b==255).sum()==d['bay'][i][2]
    for r in ['100','300','500']:
        assert len(d[r])==13
        for series in d[r]:
            avg,h90,h95,size,med=series[i]
            assert 0<=h95<=h90<=size and size>0
assert d['rain'][-1] is None
print('Dua ZIP valid. Seluruh 16 peta dan 96 kombinasi ambang, radius, serta periode sesuai.')
