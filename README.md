# CMS GitHub Pages (Blueprint v1.2 Final)

## Status pekerjaan
Selesai: Tahap 1 sampai 12 (versi final 1.0).
- Tahap 6: ekspor dan impor draf. Yang diekspor adalah posting Draft dan posting Terbit yang punya perubahan belum diterbitkan, lengkap dengan isinya. Saat impor, posting dengan id yang sama diganti hanya jika versi di file lebih baru (`updatedAt`).
- Tahap 7: generator halaman terbit, penyaring HTML, dan indeks pencarian, lewat tombol "Bangun paket".
- Tahap 8: navigasi tanpa reload (`app.js`: fetch, pushState, popstate) dan pencarian serta filter label di bilah kiri halaman publik, memakai `data/search-index.json`. Tanpa JavaScript, halaman tetap bisa dibuka biasa.
- Tahap 9: gambar. Tombol "Gambar" di Tampilan View (posting HTML) dan "Sisipkan gambar" di Markdown View. Gambar JPG, PNG, atau WebP dikecilkan di browser (lebar maksimal 1600 px) dan diubah menjadi JPEG. Target sekitar 500 KB, batas keras 2 MB (di atas itu ditolak). Teks alternatif wajib; bangun paket ditolak jika ada gambar tanpa teks alternatif. Gambar draf disimpan di IndexedDB browser, ikut ekspor dan impor draf, dan dihapus bersama posting. Paket hanya memuat gambar yang dipakai posting terpilih, di `images/<id-posting>/`.
Tidak ada tahap tersisa. Laporan pengujian akhir ada di `LAPORAN-UJI.md`.

## Cara mencoba
Jalankan `python -m http.server 8001` di folder ini, lalu buka `/admin/`. Header harus menampilkan "Tahap 12".

## Bangun paket (Tahap 7)
Tombol "Bangun paket" membuat `paket-terbit.zip` berisi: `published/<slug>.html`, `content/<id>.html` (dan `.md` untuk posting Markdown), `index.html`, `data/posts.json`, `data/blocks.json`, `data/search-index.json`, `data/site.json`, `style.css`, dan `app.js`. Draft yang dicentang dianggap terbit hanya di paket itu. Paket sekarang lengkap: ikut membawa `style.css` dan `app.js`, jadi boleh diekstrak ke folder kosong maupun di atas folder `cms`. Isi zip tidak punya folder pembungkus; di Windows, pilih tujuan folder yang kamu mau, bukan folder baru bernama paket-terbit. Pengiriman ke GitHub baru ada di Tahap 10.

## Terbitkan ke GitHub (Tahap 10)
Siapkan satu repository publik dengan GitHub Pages aktif (Settings, Pages, branch yang dipilih, folder root), dan unggah isi folder ini ke sana.
Buat token: GitHub, Settings, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token. Pilih "Only select repositories" dan hanya repository ini, masa berlaku pendek, izin Contents: Read and write (opsional Pages: Read agar status Pages terbaca).
Di dashboard klik "GitHub", isi pemilik, repository, branch, dan token, lalu Simpan. Token hanya disimpan selama tab terbuka (tahan refresh, hilang saat tab ditutup). Opsi "Ingat token di perangkat ini" menyimpannya di browser sampai kamu klik Keluar; pakai hanya di perangkat pribadi. Catatan: setiap alamat dan port (misalnya localhost:8001 dan localhost:8002) punya penyimpanan sendiri, jadi ganti port berarti token dan draf juga terpisah.
Klik "Terbitkan" (atau "Terbitkan" di editor), centang draft yang mau diterbitkan, klik "Periksa" untuk melihat daftar perubahan dan file yang akan dihapus, lalu "Terbitkan sekarang". Semua dikirim sebagai satu commit tanpa force.
- Perubahan pada posting yang sudah terbit selalu ikut dikirim. Draft yang tidak dicentang tidak pernah dikirim.
- File di `published/`, `content/`, dan `images/` yang tidak dipakai lagi (posting dihapus atau ditarik terbit, gambar tak terpakai) ikut dihapus. Periksa daftar "Dihapus" sebelum menekan Terbitkan sekarang, terutama pada percobaan pertama.
- Jika repository berubah dari perangkat lain, muncul tombol "Muat ulang dari repository" dan tidak ada yang ditimpa diam-diam.
- Tarik terbit: tombol di editor posting terbit. Setelah itu buka Terbitkan dari bilah atas dan jangan centang draf yang ditarik; dialog menyebut "Akan ditarik dari situs", dan Periksa menampilkan file yang dihapus. Isi lama tetap ada di riwayat commit.
- Uji awal sebaiknya di repository percobaan.

## Link navigasi atas (Tahap 11)
Tombol "Link situs" mengatur empat link di samping Home (nama dan alamat https://, atau # jika kosong). Perubahan tersimpan di perangkat dan dikirim ke `data/site.json` serta ke semua halaman terbit pada Terbitkan berikutnya.

## Alamat halaman (slug) dan pengalihan (Tahap 12)
Di editor ada kolom "Alamat halaman". Kosongkan untuk draf agar dibuat otomatis saat terbit. Mengganti alamat posting terbit membuat halaman pengalihan di alamat lama, dan semuanya terbit dalam satu commit. Judul dan label yang berubah tidak mengubah alamat.

## Halaman 404
`404.html` ikut dikirim saat Terbitkan. GitHub Pages memakainya untuk alamat yang tidak ada.

## Muat ulang dari repository
Dipakai saat repository berubah dari perangkat lain. Data dibaca lewat Git Data API (konsisten dengan commit terakhir). Posting lokal yang ternyata tidak ada di repository tidak dihapus, tetapi dijadikan Draft.

## Catatan
- Draf tersimpan di penyimpanan browser dan tidak dikirim ke GitHub.
- Pengubah Markdown dan editor visual adalah kode sederhana bawaan, belum pustaka di `vendor/`.
- Tidak ada token di kode.
- Tautan dan gambar di dalam isi posting sebaiknya memakai alamat absolut atau dari akar situs, karena isi disisipkan ke halaman yang kedalaman foldernya bisa berbeda.
