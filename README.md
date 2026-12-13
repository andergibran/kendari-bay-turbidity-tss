# Atlas Kendari

**Analisis spasial dan temporal kekeruhan perairan di muara sungai Teluk Kendari menggunakan NDTI pada citra Sentinel-2 tahun 2019–2026**

Dashboard menampilkan perbandingan musim, perubahan kekeruhan di 12 kandidat muara, citra RGB dan NDTI, serta evaluasi klasifikasi Random Forest. Peta memakai data historis. Kekeruhan relatif merupakan indikator optik dan tidak mengukur laju sedimentasi atau konsentrasi TSS dalam mg/L.

**Tim** · Ander Gibran Siregar · Fairuz Nailal Rajwa Putri Amran · Wa Rahmiyanti

## Mulai di sini

- **Presentasi langsung** — unduh dan buka [Atlas-Kendari.html](Atlas-Kendari.html) di browser.
- **Jalankan melalui Streamlit** — gunakan Python 3.12 dan jalankan dari direktori utama.
- **Publikasi** — baca [panduan GitHub dan Streamlit Community Cloud](docs/DEPLOY.md).

```bash
python -m pip install -r requirements.txt
python -m streamlit run streamlit_app.py
```

Streamlit memuat HTML interaktif melalui st.iframe. Perhitungan dan pelatihan model dilakukan terpisah. Aplikasi menggunakan data yang sudah disiapkan sehingga tidak meminta akses Google Drive.

## Struktur

| Lokasi | Fungsi |
|---|---|
| [01_Sumber](01_Sumber/) | Dua ZIP masukan asli, termasuk berkas prapengolahan tambahan |
| [Notebook V4](Kendari_V4_EDA_RGB.ipynb) | RGB, EDA, NDTI, zona muara, korelasi, klasifikasi dan evaluasi regresi pendukung tanpa peta TSS |
| [web](web/) | Sumber HTML, CSS dan JavaScript dashboard |
| [scripts/build_dashboard.py](scripts/build_dashboard.py) | Menghitung statistik dan membangun data peta, situs statis dan HTML mandiri |
| [scripts/check.py](scripts/check.py) | Memeriksa integritas arsip, isi raster dan ringkasan area |
| [streamlit_app.py](streamlit_app.py) | Titik masuk aplikasi dan unduhan cadangan offline |

## Reproduksi analisis

Gunakan lingkungan Python 3.12 terpisah untuk analisis. Biarkan kedua ZIP dalam 01_Sumber. Buka notebook di JupyterLab dari direktori utama, mulai kernel baru dan jalankan semua sel berurutan. Notebook berpindah ke folder sementara untuk menyimpan hasil. Di Colab, nonaktifkan BACA_DRIVE lalu pilih kedua ZIP saat diminta.

```bash
python -m pip install -r requirements-analysis.txt
python -m jupyter lab
```

Untuk membuat ulang dashboard dari arsip sumber, jalankan perintah berikut di terminal dari direktori utama.

```bash
python scripts/build_dashboard.py
python scripts/check.py
```

Build menulis ulang Atlas-Kendari.html dan membuat dist/ secara lokal. Angka model, keterangan metode dan nilai ambang di web/app.js mengikuti hasil eksperimen V4 yang disimpan. Jika data atau model berubah, jalankan ulang notebook, perbarui angka tersebut dan periksa ambang di skrip build. Build tidak melatih ulang model.

## Cara membaca hasil

- NDTI = (B4 − B3) / (B4 + B3). Area pembanding terdiri dari 105.491 piksel air bersama di 16 komposit. P90 ≥ −0,0331 dan P95 ≥ 0,0019 adalah ambang relatif proyek.
- Pada radius 300 m, rerata proporsi area tinggi P90 di gabungan zona muara mencapai 10,53% pada musim hujan dan 26,60% pada kemarau. Kemarau lebih tinggi dalam 7 dari 8 tahun. Hasil ini belum membuktikan penyebab perubahan.
- Klasifikasi Random Forest memakai B2, B8 dan B11. Evaluasi 5-fold dikelompokkan berdasarkan tahun. Balanced accuracy gabungan 85,71% mengukur kesesuaian dengan label P90. Presisi kelas tinggi 48,20%. Validasi lapangan belum dilakukan.
- Data hujan Oktober–Desember 2026 kosong pada arsip sehingga kemarau 2026 tidak diikutsertakan dalam korelasi yang membutuhkan data lengkap.

## Sumber

[Copernicus Sentinel-2 melalui Google Earth Engine](https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S2_SR_HARMONIZED) · [CHIRPS](https://developers.google.com/earth-engine/datasets/catalog/UCSB-CHG_CHIRPS_DAILY) · Jaringan sungai dan kandidat muara © [kontributor OpenStreetMap, ODbL](https://www.openstreetmap.org/copyright) · Data pembanding TSS dari [Restele dkk. (2022)](https://doi.org/10.46984/sebatik.v26i2.2015).

Tahun dasar masker dan populasi awal ambang persentil belum terkonfirmasi. Periksa izin distribusi setiap sumber dan data identitas anggota sebelum menjadikan repo publik.
