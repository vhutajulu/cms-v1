# Laporan pengujian akhir (Tahap 12)

Lingkup: 25 butir checklist Blueprint v1.2 Final. Diuji otomatis di browser sungguhan (Chromium) dengan GitHub disimulasikan (commit, tree, blob, ref, status Pages, penolakan non fast-forward). Situs publik diuji dari hasil commit simulasi.

| No | Butir | Hasil |
| --- | --- | --- |
| 1 | Dashboard dan situs publik terbuka | Lulus (juga lulus di GitHub Pages asli pada uji Tahap 10) |
| 2 | Block: tambah, ubah nama, hapus | Lulus |
| 3 | Posting hanya di Block induk | Lulus |
| 4 | Label terpisah per Block, terlepas saat label dihapus | Lulus |
| 5 | Pencarian dan filter hanya di Block aktif | Lulus |
| 6 | Judul membuka editor | Lulus |
| 7 | HTML View, Tampilan View, Markdown View sinkron | Lulus |
| 8 | Draf bertahan setelah refresh | Lulus |
| 9 | Ekspor dan impor draf tanpa token | Lulus |
| 10 | Draf tidak pernah ada di repository (file dan seluruh riwayat) | Lulus |
| 11 | Pengunjung hanya melihat posting terbit | Lulus |
| 12 | Lihat nonaktif untuk Draft, benar untuk posting terbit | Lulus |
| 13 | Hapus dan Tarik terbit: konfirmasi, satu commit, file terhapus | Lulus |
| 14 | URL unik, slug kembar diberi akhiran, URL tetap saat judul atau label berubah | Lulus |
| 15 | Ganti slug: halaman pengalihan dan satu commit | Lulus (diimplementasikan pada Tahap 12) |
| 16 | URL posting dibuka langsung | Lulus |
| 17 | Ganti isi tanpa reload, Back dan Forward | Lulus |
| 18 | Home dan Link 1 sampai 4 | Lulus |
| 19 | URL tidak ada menampilkan 404.html | Lulus (404.html ditambahkan pada Tahap 12) |
| 20 | Gambar: unggah, kompres, batas 2 MB, teks alternatif | Lulus |
| 21 | Terbitkan = satu commit, halaman daftar konten ikut | Lulus (juga lulus di GitHub asli pada Tahap 10 dan 11) |
| 22 | Bentrok dari perangkat lain terdeteksi, tidak menimpa diam-diam | Lulus (simulasi) |
| 23 | Token tidak ada di kode, JSON, ekspor, state, atau riwayat commit | Lulus |
| 24 | Skrip dan atribut event dibuang, CSP aktif | Lulus |
| 25 | Nyaman di HP dan komputer (tanpa scroll horizontal pada lebar 390 px) | Lulus untuk tata letak; belum diuji di perangkat fisik |

## Perbaikan yang ditemukan saat pengujian akhir
- Ganti slug dan halaman pengalihan belum ada; ditambahkan.
- 404.html belum ada; ditambahkan.
- "Muat ulang dari repository" membaca lewat Contents API, yang bisa tertinggal setelah commit. Diganti ke Git Data API. Posting lokal yang tidak ada di repository kini dijadikan Draft (tidak lagi dihapus), dan Block lokal tidak lagi hilang.

## Batas pengujian
- Bentrok (butir 22) dan status Pages baru diuji lewat simulasi, bukan GitHub asli.
- Tampilan di HP fisik dan browser selain Chromium belum diuji.
- Pengubah Markdown dan editor visual adalah kode sederhana bawaan (judul, tebal, miring, daftar, tautan, kode, gambar).
- GIF tidak didukung; PNG transparan menjadi latar putih.
- Draf dan gambar draf tersimpan per browser dan per alamat (port). Untuk pindah perangkat pakai Ekspor draf.
