# Publikasi dashboard

## GitHub

Jika sudah ada repositori daring, gunakan repositori tersebut. Jika memulai dengan paket ZIP, ekstrak dahulu. Folder utama berisi streamlit_app.py. Gunakan GitHub Desktop atau Git dan GitHub CLI agar arsip citra berukuran sekitar 60 MiB dapat ikut dikirim. Jangan mengunggah ZIP proyek sebagai satu file ke repositori.

Pada Windows dengan Git dan GitHub CLI terpasang, buka PowerShell di folder proyek, lalu jalankan perintah berikut. Lakukan login lewat browser yang dibuka GitHub CLI. Jika Git belum memiliki identitas, gunakan nama dan email akun GitHub sendiri untuk konfigurasi commit.

```powershell
gh auth login
gh auth setup-git
git init -b main
git add .
git commit -m "Atlas Kendari 2019-2026"
gh repo create atlas-kendari --private --source=. --remote=origin --push
```

Untuk paket Git bundle, jalankan `git clone Atlas-Kendari.bundle atlas-kendari` lalu masuk ke folder tersebut. Lewati langkah init, add dan commit. Hapus referensi lokal ke bundle dengan `git remote remove origin` sebelum memakai perintah gh repo create di atas.

## Streamlit Community Cloud

1. Masuk ke [Streamlit Community Cloud](https://share.streamlit.io/) dengan akun GitHub yang memiliki akses repo.
2. Pilih **Create app** dan pilih sumber GitHub. Beri akses ke repo privat jika diminta.
3. Gunakan repo atlas-kendari, branch main dan file streamlit_app.py. Gunakan Python 3.12 di Advanced settings dan tentukan subdomain yang tersedia.
4. Klik **Deploy** lalu periksa setelan berbagi aplikasi. Untuk akses dosen tanpa login, izinkan akses publik pada aplikasi jika tersedia. Periksa lewat jendela privat. Jangan membuka akses repo berisi NIM dan dataset hanya untuk berbagi tampilan.
5. Uji filter 2026, kemarau, P90 dan 300 m. Luas pada teluk harus 177,95 ha dan proporsi di gabungan zona muara 34,97%. Salin URL yang benar-benar diterbitkan.

Jika dashboard diperbarui, pastikan HTML hasil build terbaru ikut dalam commit. Code hosting di GitHub dan layanan aplikasi Streamlit merupakan dua hal berbeda. Workflow pengujian hanya memeriksa proyek.

## Cadangan

Klik dua kali Atlas-Kendari.html untuk membuka versi offline. Tidak perlu menjalankan server Python untuk mode ini.
