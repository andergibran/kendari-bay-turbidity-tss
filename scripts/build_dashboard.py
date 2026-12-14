"""Bangun ulang aset peta dan HTML mandiri berdasarkan data penelitian tetap."""
import os, base64, shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
outdir=ROOT / "dist"
outdir.mkdir(exist_ok=True)
for fn in ("index.html","style.css","app.js"):
    shutil.copyfile(ROOT/"web"/fn, outdir/fn)
import rasterio as rio,zipfile,glob,numpy as np,pandas as pd,json
from rasterio.warp import transform
from PIL import Image,ImageFilter
z=zipfile.ZipFile(glob.glob('01_Sumber/citra*zip')[0])
def data(k):return z.open(next(i for i in z.namelist() if i.endswith(k)))
def get(k):
 with rio.MemoryFile(data(k).read()) as mem,mem.open() as f:return f.read(masked=True).astype(float).filled(np.nan),f.transform,f.crs
w,tr,crs=get('Masker_Air_Final.tif')
mask=w[0]==1
M=pd.read_csv(data('Kandidat_Muara_Teluk_Kendari_v1.csv'))
H=pd.read_csv(data('CurahHujan_CHIRPS_2019_2026.csv'))
x,y=transform(4326,crs,M.longitude,M.latitude)
pts=[(~tr)*(a,b) for a,b in zip(x,y)]
Y,X=np.indices(mask.shape)+.5
D=np.array([np.hypot(X-a,Y-b)*10 for a,b in pts])
names=M.nama.tolist()
print(names,pts)
rain=[];N=[]
for j,m in enumerate(['hujan','kemarau']):
 for y in range(2019,2027):
  a,t,c=get(f'_{y}_{m}.tif')
  assert tr==t and c==crs
  mask &= np.isfinite(a[2])&(a[2]>0)&(abs(a[5])<=1)
  v=H[(H.tahun==y)&(H.bln.between(8,11) if j else H.bln.between(3,7))].hujan_mm
  rain.append(None if v.isna().any() else round(v.sum(),1))
  rgb=np.nan_to_num(a[[2,1,0]].transpose(1,2,0))
  im=Image.fromarray((np.clip(rgb/.25,0,1)**.625*255).astype('uint8'))
  im.putalpha(Image.fromarray((np.isfinite(a[0])*255).astype('uint8')));im.save('dist/r%d.webp'%len(N),quality=95)
  N.append(a[5])
N=np.array(N);print(mask.sum())
assert mask.sum()==105491
for k,v in enumerate(N):
 u=np.where(mask, np.clip(np.round(v*30000)+32000,1,65535),0).astype('uint16')
 a=np.stack([u>>8,u&255,255*((v>=-.0331).astype(int))//2+128*(v>=.0019)],-1)
 Image.fromarray(a.astype('uint8')).save(f'dist/i{k}.png')
def stats(ok):
 a=N[:,ok]
 return [[round(float(v.mean()),6),int((v>=-.0331).sum()),int((v>=.0019).sum()),int(len(v)),round(float(np.median(v)),6)] for v in a]
d=dict(names=names,pts=np.round(pts,2).tolist(),ll=M[['latitude','longitude']].values.round(6).tolist(),bay=stats(mask),rain=rain)
for r in (100,300,500):
 ok=(D<=r)&mask
 d[r]=[stats(v) for v in ok]+[stats(ok.any(0))]
 print(r,np.sum(ok,axis=(1,2)),np.mean([v[1]/v[3]*100 for v in d[r][-1][8:]]))
print(d['bay'],rain)
open('dist/data.js','w').write('const data='+json.dumps(d)+';')

html=(outdir/'index.html').read_text(encoding='utf-8').replace('<link rel="stylesheet" href="style.css">','<style>'+(outdir/'style.css').read_text(encoding='utf-8')+'</style>')
assets={f.name:'data:image/'+f.suffix[1:]+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in outdir.iterdir() if f.suffix in ['.png','.webp']}
assert len(assets)==32
js='const assets='+json.dumps(assets)+';'+(outdir/'data.js').read_text(encoding='utf-8')+(outdir/'app.js').read_text(encoding='utf-8').replace('i.src=url','i.src=assets[url]')
html=html.replace('<script src="data.js"></script><script src="app.js"></script>','<script>'+js+'</script>')
(ROOT/'Atlas-Kendari.html').write_text(html,encoding="utf-8")
