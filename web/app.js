const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],paths={
grid:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",map:"M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17M15 5v17",pin:"M12 22Q4 14 4 10a8 8 0 1 1 16 0Q20 14 12 22M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",model:"M4 20V9m6 11V4m6 16v-7m5 7H2",info:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5",down:"M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5",year:"M3 5h18v16H3zM7 3v5m10-5v5M3 11h18",sun:"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",rain:"M6 15a5 5 0 0 1 0-10A6 6 0 0 1 17 7a4 4 0 1 1 1 8M9 14l-2 5m7-5-3 8m7-5-1 3",wave:"M2 6q3-3 10 0t10 0M2 12q3-3 10 0t10 0M2 18q3-3 10 0t10 0",area:"M4 8V4h4m8 0h4v4m0 8v4h-4M4 16v4h4M8 8h8v8H8z",pie:"M10 3a9 9 0 1 0 11 11H10z M14 2v8h8q-1-7-8-8",focus:"M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6",play:"M6 3l14 9-14 9z",pause:"M8 4v16m8-16v16",bulb:"M8 17C8 14 5 14 5 9a7 7 0 1 1 14 0c0 5-3 5-3 8z M9 21h6"}
function ico(k){return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const tabs=['Ringkasan','Peta','Muara','Model','Metode'],pages=tabs.map(t=>t.toLowerCase()),years=Array.from({length:8},(_,i)=>2019+i),ids=data.names.map((_,i)=>i),periods=data.bay.map((_,i)=>i),seasons=['Hujan','Kemarau'],colors=['#2781cf','#ed8b28'],palette=['#204fae','#129bcd','#2fc5ba','#96da88','#fee25d','#ff922e','#ed4929','#a91036']
let year=2026,season=1,radius=300,k=1,site=11,page,idx,layer=0,zoom=1,dx=0,dy=0,show=true,split=50,timer,observer,token=0,metric='area',chartObserver
const fmt=(a,n=2)=>a==null?'–':a.toLocaleString('id-ID',{minimumFractionDigits:n,maximumFractionDigits:n}),pct=a=>100*a[k]/a[3],id=i=>'MK_'+String(i+1).padStart(2,'0'),name=i=>[4,6,11].includes(i)?data.names[i]:'Muara '+String(i+1).padStart(2,'0'),mean=a=>a.reduce((s,x)=>s+x,0)/a.length,th=()=>k==1?'P90':'P95',rank=()=>ids.slice().sort((a,b)=>pct(data[radius][b][idx])-pct(data[radius][a][idx]))
$('nav').innerHTML=tabs.map((t,i)=>'<a href="#'+pages[i]+'">'+ico(['grid','map','pin','model','info'][i])+t+'</a>').join('')
$('#export').innerHTML=ico('down')+'Unduh data'
function select(label,arr,val,fn){return '<select aria-label="'+label+'" onchange="'+fn+'">'+arr.map(([v,t])=>'<option value="'+v+'" '+(v==val?'selected':'')+'>'+t+'</option>').join('')+'</select>'}
function buttons(arr,val,fn){return '<div class="segments">'+arr.map((v,i)=>'<button aria-pressed="'+(i==val)+'" class="'+(i==val?'selected ':'')+(arr==seasons?i?'sun':'rain':'')+'" onclick="'+fn.replace('@',i)+'">'+(arr==seasons?ico(i?'sun':'rain'):'')+v+'</button>').join('')+'</div>'}
const radii=()=>select('Radius muara',[100,300,500].map(r=>[r,r+' m']),radius,'radius=+this.value;render()'),threshold=()=>select('Ambang',[[1,'P90'],[2,'P95']],k,'k=+this.value;render()')
function resetZoom(){zoom=1;dx=dy=0}
function openSite(i){site=i;stop();if(page==2){render();window.scrollTo(0,0)}else navigate('muara')}
function change(y,s){stop();if(year!=y&&layer===3)layer=0;year=y;season=s;render()}
function stop(){clearInterval(timer);timer=null}
function spark(values,color,i){
 let min=Math.min(...values),max=Math.max(...values),p=values.map((a,j)=>[j*14+2,36-30*(a-min)/(max-min||1)])
 return '<svg class="spark" viewBox="0 0 105 44" aria-hidden="true"><defs><linearGradient id="g'+i+'" x2="0%" y2="100%"><stop stop-color="'+color+'" stop-opacity=".23"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs><polygon points="2,44 '+p.join(' ')+' 100,44" fill="url(#g'+i+')"/><polyline points="'+p.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2.4" stroke-linejoin="round"/><circle cx="'+p[year-2019][0]+'" cy="'+p[year-2019][1]+'" r="3.4" fill="'+color+'"/></svg>'
}
function cards(a,b){
 let list=[['Rerata NDTI','wave','#058c8b','#ddf6f3',v=>v[0],3,'','Indeks relatif'],['Luas area keruh','area','#dd7116','#fff0dc',v=>v[k]/100,2,'ha','Ambang '+th()],['Proporsi area keruh','pie','#337bd1','#e6f0fc',pct,2,'%','Dari area valid'],[page==2?'Median NDTI':'Keruh di zona muara','pin','#8561ca','#efeafe',page==2?v=>v[4]:pct,page==2?3:2,page==2?'':'%',page==2?id(site):'Radius '+radius+' m']]
 return '<div class="grid cards">'+list.map(([label,icon,col,bg,fn,dec,unit,hint],i)=>{
 let rows=i===3?b:a
 return '<article class="card metric" title="Grafik '+seasons[season].toLowerCase()+' 2019–2026"><label><span class="badge" style="--fg:'+col+';--bg:'+bg+'">'+ico(icon)+'</span>'+label+'</label><strong>'+fmt(fn(rows[idx]),dec)+' <span>'+unit+'</span></strong><small>'+hint+'</small>'+spark(rows.slice(8*season,8*season+8).map(fn),col,i)+'</article>'}).join('')+'</div>'
}
function ranking(){return '<aside class="card rank"><div class="between"><h2>Peringkat muara</h2>'+radii()+'</div><p>Proporsi area dengan NDTI ≥ '+th()+'</p><div class="ranklist">'+rank().slice(0,5).map(i=>{
 let v=pct(data[radius][i][idx]);return '<button class="rankrow" onclick="openSite('+i+')"><span class="num">'+id(i).slice(-2)+'</span><span class="grow"><span class="between">'+name(i)+'<b>'+fmt(v,1)+'%</b></span><span class="track"><i style="width:'+v+'%"></i></span></span></button>'}).join('')+'</div><a class="link" href="#muara" onclick="site='+rank()[0]+'">Lihat semua 12 muara</a></aside>'}
function mapHTML(){
 let freq=layer===3
 return '<section class="card mapcard"><div class="between"><h2>'+(freq?'Frekuensi 2019–2026':page===1?'Teluk Kendari':'Peta kekeruhan')+'</h2>'+buttons(['NDTI','RGB','Bandingkan','Frekuensi'],layer,'stop();layer=@;render()')+'</div><div class="map '+(page===1?'large':'')+'"><canvas aria-label="Peta Teluk Kendari, pilih titik muara"></canvas><div class="north">U</div><div class="zoom"><button aria-label="Perbesar" onclick="magnify(1.4)">+</button><button aria-label="Perkecil" onclick="magnify(1/1.4)">−</button><button aria-label="Atur ulang" onclick="resetZoom();paint()">'+ico('focus')+'</button></div><div class="scale"></div><button class="layers" onclick="show=!show;paint()"></button><div class="pixel" hidden></div></div><div class="legend">'+(layer==1?'<b>RGB</b> Warna alami · B4, B3, B2':(freq?'<b>'+th()+' · 2019–2026</b> 0 tahun':'<b>NDTI</b> ≤ −0,30')+'<i style="background:linear-gradient(90deg,'+palette.join(',')+')"></i>'+(freq?'8 tahun':'≥ 0,05'))+'<span class="last">Sentinel-2 · Grid 10 m</span></div>'+(layer==2?'<div class="range">RGB<input aria-label="Pembatas RGB dan NDTI" type="range" value="'+split+'" oninput="split=+this.value;paint()">NDTI</div>':'')+(page===1&&!freq?'<div class="timeline"><button onclick="play()">'+ico(timer?'pause':'play')+(timer?'Jeda':'Putar')+'</button>'+years.map(y=>'<button class="'+(y==year?'selected':'')+'" onclick="change('+y+',season)">'+y+'</button>').join('')+'</div>':'')+'</section>'
}
function play(){if(timer)stop();else timer=setInterval(()=>{year=year==2026?2019:year+1;render()},2000);render()}
const imgCache={}
function image(url){return imgCache[url]??=new Promise((res,rej)=>{let i=new Image;i.onload=()=>res(i);i.onerror=rej;i.src=url})}
let paint=()=>{},magnify=()=>{}
async function drawMap(t){
 const area=$('.map'),canvas=$('canvas'),tip=$('.pixel'),ctx=canvas.getContext('2d'),freq=layer==3
 const base=document.createElement('canvas');base.width=637;base.height=289
 const bc=base.getContext('2d',{willReadFrequently:true})
 const result=await Promise.all(['r'+(freq?season*8+6:idx)+'.webp',...(freq?years.map((y,i)=>'i'+(i+8*season)+'.png'):['i'+idx+'.png'])].map(image))
 if(token!==t)return
 const rgb=result.shift(),count=new Uint8Array(637*289)
 let raw
 for(let im of result){bc.drawImage(im,0,0);raw=bc.getImageData(0,0,637,289).data;if(freq)for(let j=0;j<count.length;j++)count[j]+=raw[j*4+2]>=(k==1?127:255)}
 bc.clearRect(0,0,637,289);bc.drawImage(rgb,0,0)
 let out=bc.getImageData(0,0,637,289),u=out.data
 const val=j=>((raw[j*4]*256+raw[j*4+1])-32000)/30000,colors=palette.map(s=>s.slice(1).match(/../g).map(h=>parseInt(h,16)))
 for(let j=0;j<count.length;j++){
 let v=val(j),p=j*4;if(!u[p+3])continue
 if(v< -1){let light=.28*u[p]+.56*u[p+1]+.16*u[p+2];for(let l=0;l<3;l++)u[p+l]=light*.62+u[p+l]*.27+[54,60,58][l];continue}
 let a=Math.min(6.999,Math.max(0,freq?count[j]*7/8:(v+.30)*20)),b=Math.floor(a)
 for(let l=0;l<3;l++)u[p+l]=colors[b][l]+(colors[b+1][l]-colors[b][l])*(a-b)
 }
 bc.putImageData(out,0,0)
 let W,H,s,x,y
 function point(e){let r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 paint=()=>{
 W=area.clientWidth;H=area.clientHeight
 if(!W||!H)return
 const dpr=Math.min(devicePixelRatio,2)
 canvas.width=W*dpr;canvas.height=H*dpr;ctx.scale(dpr,dpr)
 s=Math.min(W/637,H/289)*zoom
 const clamp=(a,n)=>Math.sign(a)*Math.min(Math.abs(a),Math.max(0,n))
 dx=clamp(dx,(637*s-W)/2);dy=clamp(dy,(289*s-H)/2);x=(W-637*s)/2+dx;y=(H-289*s)/2+dy
 ctx.fillStyle='#e2ebec';ctx.fillRect(0,0,W,H)
 ctx.imageSmoothingEnabled=zoom<3
 ctx.drawImage(layer==1?rgb:base,x,y,637*s,289*s)
 if(layer==2){ctx.save();ctx.beginPath();ctx.rect(0,0,W*split/100,H);ctx.clip();ctx.drawImage(rgb,x,y,637*s,289*s);ctx.restore();ctx.fillStyle='white';ctx.fillRect(W*split/100-1,0,3,H)}
 $$('.pin').forEach(el=>el.remove());tip.hidden=true
 $('.layers').classList.toggle('active',show);$('.layers').innerHTML=ico('pin')+(show?'Sembunyikan':'Tampilkan')+' titik'
 let sc=$('.scale'),len=zoom>=3?20:100;sc.style.width=len*s+'px';sc.innerText=len==20?'200 m':'1 km'
 if(show)data.pts.forEach(([a,b],i)=>{
 let px=x+s*a,py=y+s*b;if(px<0||px>W||py<0||py>H)return
 let el=document.createElement('button');el.className='pin';el.textContent=id(i).slice(-2)
 el.title=name(i)+(freq?'':' · '+fmt(pct(data[radius][i][idx]),1)+'% area tinggi');el.setAttribute('aria-label',el.title)
 el.style.left=Math.max(12,Math.min(W-12,px))+'px';el.style.top=(py+(i===4?-4:i===9?5:0))+'px';el.onclick=()=>openSite(i);area.append(el)
 })
 }
 magnify=(f,a=W/2,b=H/2)=>{const old=zoom;zoom=Math.max(1,Math.min(8,zoom*f));dx=(dx+W/2-a)*zoom/old+a-W/2;dy=(dy+H/2-b)*zoom/old+b-H/2;paint()}
 let drag
 canvas.onpointerdown=e=>{drag=point(e);canvas.setPointerCapture(e.pointerId)}
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 canvas.onpointermove=e=>{let [a,b]=point(e);if(drag){dx+=a-drag[0];dy+=b-drag[1];drag=[a,b];paint()}
 let xx=Math.floor((a-x)/s),yy=Math.floor((b-y)/s),j=yy*637+xx
 tip.hidden=xx<0||xx>=637||yy<0||yy>=289||val(j)<-1
 tip.textContent=freq?count[j]+' dari 8 tahun':'NDTI  '+fmt(val(j),4)}
 canvas.onpointerleave=()=>tip.hidden=true
 canvas.onclick=e=>canvas.onpointermove(e)
 canvas.ondblclick=e=>magnify(1.5,...point(e))
 observer=new ResizeObserver(paint);observer.observe(area);paint()
}
function trends(rows){
 let values=rows.map((v,i)=>metric=='rain'?data.rain[i]:metric=='index'?v[0]:pct(v)),unit=metric=='rain'?' mm':metric=='index'?'':'%',n=metric=='index'?3:1
 let desc=metric=='rain'?'Curah hujan kumulatif di wilayah studi':metric=='index'?'Rerata NDTI':'Persentase area dengan NDTI ≥ '+th()
 let title=metric=='rain'?'Curah hujan musiman':page==2?'Tren di '+name(site):'Tren kekeruhan'
 let valid=values.filter(x=>x!=null),higher=years.filter((y,i)=>values[i+8]!=null&&values[i+8]>values[i]).length
 let peak=values.indexOf(Math.max(...valid))
 return '<div class="grid"><section class="card"><div class="between"><h2>'+title+'</h2>'+select('Indikator tren',[['area','Area tinggi (%)'],['index','Rerata NDTI'],['rain','Curah hujan']],metric,'metric=this.value;render()')+'</div><p>'+desc+'</p><div class="chart"></div><div class="between"><div class="key">'+seasons.map((s,i)=>'<span><i class="dot" style="background:'+colors[i]+'"></i>'+s+'</span>').join('')+'</div><small>Pilih titik untuk melihat nilainya</small></div></section><aside class="card insight"><h2>'+ico('bulb')+' &nbsp;Temuan musiman</h2><strong>'+(metric=='rain'?fmt(values[peak],1)+' mm':higher+' dari 8 tahun')+'</strong><p>'+(metric=='rain'?'Total hujan musiman tertinggi tercatat pada '+seasons[peak>>3].toLowerCase()+' '+years[peak%8]+'. Data kemarau 2026 belum lengkap dan dikeluarkan dari grafik.':(metric=='index'?'Rerata NDTI':'Proporsi area keruh')+' lebih besar saat kemarau '+(page==2?'di '+name(site)+' dalam radius '+radius+' m':'di seluruh teluk')+'. Nilai tertinggi mencapai '+fmt(values[peak],n)+unit+' pada musim '+seasons[peak>>3].toLowerCase()+' '+years[peak%8]+'.')+'</p><a href="#metode">Cara membaca data</a></aside></div>'
}
function graph(rows){
 let el=$('.chart'),vals=rows.map((v,i)=>metric=='rain'?data.rain[i]:metric=='index'?v[0]:pct(v)),unit=metric=='rain'?' mm':metric=='index'?'':'%',n=metric=='index'?3:1
 function draw(){
 const w=el.clientWidth,h=230,base=194,left=50,right=w-22,valid=vals.filter(x=>x!=null)
 let mn=Math.min(0,...valid),mx=Math.max(0,...valid),step=metric=='index'?.01:metric=='rain'?100:1
 mn=Math.floor(mn/(4*step))*4*step;mx=Math.ceil(mx/(4*step))*4*step;if(mx==mn)mx++
 const X=i=>left+(right-left)*i/7,Y=v=>base-170*(v-mn)/(mx-mn)
 let svg='<svg viewBox="0 0 '+w+' '+h+'" font-size="12" fill="#51687a">'
 for(let j=0;j<5;j++){let v=mn+(mx-mn)*j/4,y=Y(v);svg+='<path d="M'+left+' '+y+'H'+right+'" stroke="#dee7ec" stroke-dasharray="4 4"/><text x="'+(left-8)+'" y="'+(y+4)+'" text-anchor="end">'+fmt(v,metric=='index'?2:0)+'</text>'}
 years.forEach((y,i)=>svg+='<text x="'+X(i)+'" y="218" text-anchor="middle">'+(w<395?'’'+String(y).slice(2):y)+'</text>')
 for(let j=0;j<2;j++){
 let points=vals.slice(j*8,j*8+8).map((v,i)=>v==null?'':X(i)+','+Y(v)).join(' ')
 svg+='<polyline points="'+points+'" stroke="'+colors[j]+'" fill="none" stroke-width="2.8" stroke-linejoin="round"/>'
 }
 vals.forEach((v,i)=>{if(v==null)return
 let label=seasons[i>>3]+' '+years[i%8]+' · '+fmt(v,n)+unit
 svg+='<circle tabindex="0" role="button" aria-label="'+label+'" cx="'+X(i%8)+'" cy="'+Y(v)+'" r="'+(idx==i?7:5)+'" fill="'+colors[i>>3]+'" stroke="white" stroke-width="2" style="cursor:pointer" data-label="'+label+'"><title>'+label+'</title></circle>'})
 el.innerHTML=svg+'</svg>'
 el.querySelectorAll('circle').forEach(c=>{c.onclick=c.onfocus=()=>notify(c.dataset.label);c.onkeydown=e=>{if(e.key=='Enter')c.click()}})
 }
 chartObserver=new ResizeObserver(draw);chartObserver.observe(el);draw()
}
function muara(){
 let v=data[radius][site][idx]
 return '<section class="card mt"><div class="between"><h2>'+name(site)+' · '+id(site)+'</h2><div class="tools">'+select('Lokasi muara',ids.map(i=>[i,id(i)+' · '+name(i)]),site,'openSite(+this.value)')+radii()+'</div></div><p>'+data.ll[site].map((x,i)=>fmt(Math.abs(x),5)+(i?'° BT':'° LS')).join(' · ')+' · '+fmt(v[3],0)+' piksel air valid dalam radius '+radius+' m. Posisi kandidat belum diverifikasi di lapangan.</p></section><div class="mt">'+cards(data[radius][site],data[radius][site])+'</div>'+trends(data[radius][site])+'<section class="card"><h2>Perbandingan 12 kandidat muara</h2><p>'+seasons[season]+' '+year+' · Radius '+radius+' m · Pilih nama untuk melihat tren lokasi.</p><div class="scroll"><table><thead><tr><th>Kandidat muara</th><th>Air valid (ha)</th><th>Rerata NDTI</th><th>Area tinggi (ha)</th><th>Proporsi '+th()+'</th></tr></thead><tbody>'+rank().map(i=>{let a=data[radius][i][idx];return '<tr class="'+(i===site?'active':'')+'"><td><button onclick="openSite('+i+')">'+id(i)+' · '+name(i)+'</button></td><td>'+fmt(a[3]/100)+'</td><td>'+fmt(a[0],4)+'</td><td>'+fmt(a[k]/100)+'</td><td>'+fmt(pct(a))+'%</td></tr>'}).join('')+'</tbody></table></div></section>'
}
function model(){
 return '<div class="grid cards">'+[['Akurasi gabungan','89,25%'],['Balanced accuracy','85,71%'],['Presisi kelas tinggi','48,20%'],['Recall kelas tinggi','81,28%']].map(v=>'<div class="card metric"><label>'+v[0]+'</label><strong>'+v[1]+'</strong></div>').join('')+'</div><div class="grid duo"><section class="card"><h2>Matriks klasifikasi</h2><p>Baris menunjukkan acuan NDTI. Kolom menunjukkan prediksi model.</p><div class="scroll"><table class="matrix"><tr><th>Acuan / Prediksi</th><th>Di bawah P90</th><th>Tinggi</th></tr><tr><th>Di bawah P90</th><td class="yes">25.926</td><td class="no">2.832</td></tr><tr><th>Tinggi</th><td class="no">607</td><td class="yes">2.635</td></tr></table></div></section><section class="card"><h2>Kontribusi fitur</h2><p>Rata-rata penurunan balanced accuracy saat fitur diacak, dalam poin persentase.</p>'+[['B8 · Inframerah dekat',37.89],['B2 · Biru',8.52],['B11 · Inframerah gelombang pendek',6.00]].map(([n,v])=>'<div class="mt"><div class="between"><b>'+n+'</b>'+fmt(v)+'</div><div class="track"><i style="width:'+v*2.5+'%"></i></div></div>').join('')+'</section></div><div class="grid"><div class="card"><h2>Validasi silang berdasarkan tahun</h2><div class="scroll"><table><tr><th>Fold</th><th>Tahun uji</th><th>Piksel</th><th>Akurasi</th><th>Balanced accuracy</th></tr>'+folds.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table></div><p>Setiap tahun hanya masuk satu fold uji. Lokasi yang sama dapat muncul di tahun berbeda.</p></div><div class="card insight"><h2>Interpretasi</h2><p>Model menemukan 2.635 dari 3.242 piksel tinggi. Dari semua prediksi tinggi, hanya 48,20% cocok dengan acuan P90.</p><p>Selalu memilih kelas mayoritas menghasilkan akurasi 89,87%, tetapi melewatkan seluruh piksel tinggi. Evaluasi ini mengukur kesesuaian dengan label indeks, tanpa validasi lapangan.</p></div></div>'
}
const folds=[[1,'2021, 2026',8000,'86,56%','87,59%'],[2,'2020, 2025',8000,'87,60%','83,06%'],[3,'2019, 2024',8000,'89,74%','85,25%'],[4,'2023',4000,'92,13%','90,70%'],[5,'2022',4000,'94,10%','82,14%']]
function methods(){
return `<div class="grid"><div class="stack prose"><section class="card"><h2>Wilayah dan citra pengamatan</h2><p>Penelitian ini membandingkan kekeruhan relatif di perairan Teluk Kendari, Sulawesi Tenggara, selama 2019–2026. Setiap tahun memiliki dua komposit musiman <a href="https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S2_SR_HARMONIZED">Sentinel-2</a>. Satu komposit dapat mencakup beberapa tanggal perekaman. Panel RGB memadukan band merah, hijau, dan biru dengan pengaturan warna yang sama.</p><p>Analisis memakai 105.491 piksel air yang valid di seluruh 16 periode pada grid 10 m, seluas 10,5491 km². Area di luar cakupan statistik mempertahankan latar RGB. Angka pada grafik berasal dari nilai asli. Pembacaan piksel di peta dibulatkan untuk tampilan.</p></section>
<section class="card"><h2>Cara membaca kekeruhan</h2><p><b>NDTI = (B4 − B3) / (B4 + B3)</b></p><p>Nilai indeks yang lebih tinggi menunjukkan kekeruhan relatif lebih tinggi. Pada peta, biru menunjukkan indeks rendah dan merah menunjukkan indeks tinggi. Skala warna dibatasi pada −0,30 hingga 0,05 untuk memperlihatkan variasi. Nilai di luar rentang tetap masuk perhitungan.</p><p>Ambang dari tabel proyek adalah P90 (≥ −0,0331) dan P95 (≥ 0,0019). Keduanya dipakai tetap untuk setiap tahun. Populasi pembentuk ambang awal belum terkonfirmasi. Proporsi area keruh dihitung dengan membagi jumlah piksel yang mencapai ambang dengan jumlah piksel air valid. Frekuensi menunjukkan berapa tahun dari delapan tahun yang mencapai ambang dalam musim yang dipilih. Latar RGB frekuensi menggunakan komposit 2025 pada musim yang sama.</p></section>
<section class="card"><h2>Zona muara dan curah hujan</h2><p>Dua belas titik kandidat berasal dari jaringan sungai © <a href="https://www.openstreetmap.org/copyright">kontributor OpenStreetMap</a>. Radius utama 300 m dapat dibandingkan dengan 100 dan 500 m. Setiap zona hanya menghitung air yang tersedia dalam cakupan citra. Gabungan zona menghitung piksel yang bertumpang tindih sekali saja. Posisi kandidat memerlukan pemeriksaan lapangan.</p><p>Curah hujan <a href="https://developers.google.com/earth-engine/datasets/catalog/UCSB-CHG_CHIRPS_DAILY">CHIRPS</a> dijumlahkan untuk Maret–Juli dan Agustus–November mengikuti tabel proyek. Kesesuaian tanggal dengan komposit belum dapat dipastikan. Oktober–Desember 2026 kosong sehingga total kemarau 2026 tidak ditampilkan.</p></section>
<section class="card"><h2>Eksperimen Random Forest</h2><p>Model menggunakan B2, B8, dan B11 untuk mengenali label P90 pada 2.000 piksel acak per komposit. Lima kelompok uji dipisah berdasarkan tahun. B3 dan B4 dikeluarkan karena membentuk indeks acuan. Peta dan statistik utama selalu dihitung dari NDTI langsung.</p></section></div>
<aside class="stack" style="align-content:start"><div class="card insight"><h2>Batas interpretasi</h2><p>NDTI menjadi petunjuk optik keberadaan material tersuspensi. Indeks ini tidak mengukur TSS dalam mg/L, laju pengendapan, atau volume sedimentasi.</p><p>Perbedaan musim belum membuktikan pengaruh hujan, pasang surut, atau pengerukan.</p></div><div class="card"><h2>Tim penelitian</h2><p>Ander Gibran Siregar</p><p>Fairuz Nailal Rajwa Putri Amran</p><p>Wa Rahmiyanti</p></div></aside></div>`
}
function render(){
 token++;observer?.disconnect();chartObserver?.disconnect();idx=year-2019+8*season
 page=Math.max(0,pages.indexOf(activePage))
 $$('nav a').forEach((a,i)=>a.classList.toggle('on',i==page))
 let freq=page==1&&layer==3
 $('#intro').innerHTML='<div class="head"><div><h1>'+['Kekeruhan Teluk Kendari','Peta interaktif','Analisis muara','Evaluasi Random Forest','Metode dan sumber data'][page]+'</h1><p>'+['Sulawesi Tenggara · 12 kandidat muara · 2019–2026','Pilih titik muara atau sentuh area air untuk membaca piksel.','Bandingkan kekeruhan di sekitar 12 kandidat muara.','32.000 sampel piksel · 5-Fold GroupKFold · Label acuan NDTI P90','Analisis spasial dan temporal kekeruhan relatif · 2019–2026'][page]+'</p></div>'+(page<3?'<div class="tools">'+(freq?'<b>2019–2026</b>':'<div class="picker">'+ico('year')+select('Tahun',years.map(y=>[y,y]),year,'change(+this.value,season)')+'</div>')+buttons(seasons,season,'change(year,@)')+(page!=1||freq?threshold():'')+'</div>':'')+'</div>'
 $('#view').innerHTML=page===0?cards(data.bay,data[radius][12])+'<div class="grid">'+mapHTML()+ranking()+'</div>'+trends(data.bay):page===1?mapHTML()+'<div class="card mt"><h2>'+(freq?'Frekuensi kekeruhan tinggi · '+th():'Panduan peta')+'</h2><p>'+(freq?'Warna memperlihatkan jumlah tahun ketika piksel mencapai ambang '+th()+' pada musim '+seasons[season].toLowerCase()+'. Latar RGB tahun 2025.':'Gunakan + dan − untuk memperbesar atau memperkecil. Geser peta saat diperbesar. Mode Bandingkan menampilkan RGB di kiri dan NDTI di kanan. Tombol Putar menampilkan satu musim dari tahun ke tahun.')+'</p></div>':page===2?muara():page===3?model():methods()
 if(page<=1)drawMap(token).catch(()=>notify('Peta gagal dimuat. Muat ulang halaman.'))
 if(page===0||page===2)graph(page===0?data.bay:data[radius][site])
}
let timeout
function notify(s){$('#toast').textContent=s;$('#toast').style.display='block';clearTimeout(timeout);timeout=setTimeout(()=>$('#toast').style.display='none',3000)}
function csv(type){
 let rows=[['Tahun','Musim','Zona','Radius_m','NDTI_rerata','NDTI_median','Air_valid_ha','P90_ha','P90_persen','P95_ha','P95_persen']]
 function add(a,n,r){a.forEach(([avg,p,q,m,med],i)=>rows.push([years[i%8],seasons[i>>3],n,r,avg,med,m/100,p/100,+(100*p/m).toFixed(5),q/100,+(100*q/m).toFixed(5)]))}
 if(type===0)add(data.bay,'Teluk','')
 if(type===1)for(let r of [100,300,500])data[r].forEach((a,i)=>add(a,i===12?'Gabungan':id(i)+' '+name(i),r))
 if(type===2)rows=[['Tahun','Musim','Hujan_mm','Status'],...periods.map(i=>[years[i%8],seasons[i>>3],data.rain[i],data.rain[i]==null?'Tidak lengkap':'Lengkap'])]
 if(type===3)rows=[['Fold','Tahun uji','Piksel','Akurasi','Balanced accuracy'],...folds]
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(x=>typeof x=='number'?String(x).replace('.',','):x).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8;'})),a=document.createElement('a')
 a.href=url;a.download='Kendari_'+['Teluk','Muara','Hujan','Model'][type]+'_2019-2026.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
$('#downloads').innerHTML=['Statistik seluruh teluk','12 muara dan gabungan · semua radius','Curah hujan musiman','Evaluasi lima fold'].map((n,i)=>'<button onclick="csv('+i+')">'+ico('down')+n+'</button>').join('')
$('#export').onclick=()=>$('dialog').showModal();$('#close').onclick=()=>$('dialog').close()
let activePage='ringkasan'
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(a){e.preventDefault();navigate(a.getAttribute('href').slice(1))}
})
function navigate(target){activePage=target;stop();resetZoom();metric='area';render();scrollTo(0,0)}
render()
