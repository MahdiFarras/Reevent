# Guidebook Presentasi, Penggunaan & Pertahanan Teknis Website **Re:Event**

**Tagline:** *"Give Event Materials a Second Life"*  
**Mata Kuliah:** DB234301 — Sistem Informasi Bisnis (A) · Departemen Manajemen Bisnis, ITS Surabaya  
**Dosen Pengampu:** Gita Widi Bhawika, S.ST., M.MT.  
**Kelompok:** Group 8 SIB (A) — Putu Bagus Baskara Pratama Krisnamurti (`5031251092`), Christabela Lintang Suroso (`5031251102`), Naomi Khansa Athifah (`5031251138`)  
**Repository GitHub:** https://github.com/MahdiFarras/Reevent  

---

## 1. Ringkasan Eksekutif (Kalimat Pembuka Siap Ucap ke Dosen)

> **Kalimat pembuka:**  
> *"Bu/Pak, sesuai ruang lingkup Bab 1.3 dan metode Iterative Prototyping pada Bab 3.3, website **Re:Event** kami bangun sebagai prototipe **Minimum Viable Product (MVP)** untuk mempertemukan pemilik perlengkapan acara yang masih layak pakai—khususnya banner, backdrop, frame, panggung, dan booth di Surabaya—dengan panitia kampus yang membutuhkannya. Website ini berjalan ringan dengan arsitektur web modular (**HTML5, CSS3, Vanilla JS**), melayani 3 peran (**Resource Seeker, Resource Owner, dan Admin**), serta sudah dilengkapi **Peta Alur UI/UX Interaktif** dan **Simulator Model Keuntungan Multi-Stream** agar strategi monetisasinya tidak hanya bertumpu pada satu komisi transaksi tipis. Seluruh data di prototipe ini bersifat ilustratif untuk pengujian awal sebelum pilot launch terbatas di Surabaya."*

---

## 2. Step-by-Step Pembuatan Website Re:Event (6 Tahap)

Jika dosen bertanya **"Bagaimana proses kalian menerjemahkan laporan dan PPT menjadi website ini?"**, jelaskan 6 tahap berikut:

### Tahap 1 — Pemetaan Fitur Proposal & PPT ke 3 Peran + 5 Halaman Utama
- **3 Peran Pengguna (Bab 3.1.1 & Bab 3.4.1):**
  1. **Resource Seeker** (*Persona: Dinda Maharani, Ketua Divisi Acara HIMA*): mencari & menyaring material, membandingkan hingga 3 barang, membaca detail & ketentuan, mengecek bentrok jadwal, mengajukan booking, memantau status 4 tahap di Dashboard, dan memberi ulasan setelah selesai.
  2. **Resource Owner** (*Persona: Raka Pratama, EO Freelance*): membuat listing lewat form *List Your Resource* dengan *Live Preview*, mengelola *My Listings* (edit, aktif/nonaktif, simulasi boost, hapus), serta memproses booking masuk (`Terima` → `Dikonfirmasi`, `Tolak` → `Booking Ditolak`, dan `Tandai Selesai` → `Selesai`).
  3. **Admin Platform**: memoderasi listing baru (memastikan barang layak pakai dan bukan barang habis pakai), menindaklanjuti laporan pengguna, dan memantau metrik **Evaluasi Kinerja MVP (Bab 3.4.3)**.
- **5 Halaman Utama Mockup (Bab 3.2.4) + 1 Halaman Transparansi Bisnis:**
  1. `Beranda (Homepage)` — Pencarian cepat, 2 kartu *Quick-Start* (Seeker vs Owner), Kategori Populer, Material Siap Pakai Surabaya, dan ajakan *List Your Resource*.
  2. `Explore Resources` — Pencarian live, toggle `Semua / Sewa / Jual`, filter kategori, area Surabaya, tanggal bebas bentrok, rentang harga, kondisi, pengurutan, dan fitur **Bandingkan (hingga 3 material)**.
  3. `Resource Detail & Booking` — Galeri foto, riwayat pakai jujur, jadwal terkonfirmasi, ketentuan sewa, validasi bentrok tanggal otomatis, estimasi biaya, *Auth Gate* Langkah 7, dan tombol lapor listing.
  4. `Pasang Listing (List Your Resource)` — Form berurutan, unggah foto lokal (`FileReader`) / foto preset, opsi simulasi sorotan, dan **Live Preview Card** real-time.
  5. `Dashboard` — Menyesuaikan peran aktif (*Seeker*, *Owner*, *Admin*) dengan *stepper* status visual.
  6. `Tentang (Alur & Model Bisnis)` — Peta Alur UI/UX Interaktif berukuran besar (klik langkah → langsung coba layarnya), 4 strategi pendapatan *Multi-Stream*, Simulator Unit Economics & BEP, Batasan MVP, dan Roadmap 2026–2028.

### Tahap 2 — Penyelarasan Identitas Visual, Logo & Tipografi Ramah
- **Logo Resmi (`img/logo-reevent.png`):** Latar hitam dihilangkan menjadi PNG transparan dan di-crop rapi, lalu ditonjolkan di bar atas (`64px` desktop) dengan bingkai pill putih, border hijau tua, dan bayangan hijau limau.
- **Palet Warna Diselaraskan dengan Logo:** Forest Green (`#1B4332`), Leaf Green (`#4D8B46`), Lime Sprout (`#95C95A` / `#A9D96C`), Pastel Lime (`#E4F2CF`), dan Warm Tent Cream (`#FAF7EC`).
- **Tipografi Non-Formal / Ramah Mahasiswa:** Menggunakan **Fredoka** (bulat, ramah, ekspresif untuk judul/tombol/harga) dan **Nunito** (empuk dan mudah dibaca untuk isi), menggantikan gaya korporat kaku.

### Tahap 3 — Pemetaan Arsitektur 4 Komponen Proposal (Bab 3.1) ke Kode
| Komponen di Laporan (Bab 3.1) | Peran di Sistem | File Implementasi (`re-event/`) |
| :--- | :--- | :--- |
| **User Layer** | Antarmuka responsif desktop & mobile untuk Tamu, Seeker, Owner, dan Admin. | `index.html`, `css/style.css`, `js/views-public.js`, `js/views-dashboard.js`, `js/views-business.js` |
| **Application Layer** | Routing hash, filter & pencarian, cek bentrok jadwal, *Auth Gate* (simpan draft tanggal), CRUD listing/booking, modal perbandingan, dan simulator BEP. | `js/store.js`, `js/app.js` |
| **Data Layer** | Data contoh area Surabaya (8 listing aktif + 1 antrean moderasi), persona laporan, booking, ulasan, dan penyimpanan lokal persisten. | `js/data.js`, `localStorage` (`reevent_mvp_v1`) |
| **Administration** | Moderasi kelayakan listing (menyetujui/menolak), penanganan laporan pengguna, dan penghitungan KPI Bab 3.4.3. | `js/views-dashboard.js` (Mode Admin), `js/store.js` |

> **Keunggulan Teknis MVP:** Semua script dimuat berurutan tanpa ES module (`import/export`), sehingga website dapat dibuka langsung lewat `index.html` (`file://`) maupun di-host gratis di GitHub Pages tanpa server backend dulu.

### Tahap 4 — Revisi Strategi Keuntungan (Menjawab Margin Tipis Digital)
Pada laporan awal (Bab 4.3), pendapatan hanya bertumpu pada **1 sumber**: *transaction fee* 10% × rata-rata sewa Rp150.000 = Rp15.000/transaksi (BEP 67 transaksi/bulan; skenario 20 dan 50 transaksi masih rugi).  
Di halaman **Tentang → Model Keuntungan & BEP**, kami merevisi strategi menjadi **4 Stream Pendapatan Realistis**:
1. **Biaya Layanan Ringan (3%–5%, pasca-validasi):** Lebih rendah dari 10% agar tidak mendorong pengguna pindah transaksi ke WhatsApp (*bypass*).
2. **Promosi Listing / Featured Slot (Rp20.000/slot):** Opsional khusus vendor/EO komersial saat musim acara kampus. Listing dasar untuk himpunan/UKM tetap **gratis** agar suplai cepat tumbuh.
3. **Langganan Vendor Pro (Rp60.000/bulan, tahap lanjutan):** Pendapatan berulang untuk vendor/EO multi-aset (manajemen jadwal & badge mitra).
4. **Kemitraan Referral Lokal Surabaya (Rp15.000/referral):** Kerja sama dengan percetakan kain banner/backdrop (untuk rangka bekas pakai) dan jasa angkut pikap lokal tanpa membangun armada sendiri.

### Tahap 5 — Prinsip Anti-Overclaim & Batasan MVP
- Tidak ada klaim angka traksi fiktif (*"1.000+ acara terbantu"* atau *"hemat 70% pasti"*).
- Pembayaran otomatis, pengiriman terintegrasi, dan penyelesaian sengketa formal dinyatakan jelas **belum tersedia di tahap MVP** (kesepakatan dilakukan langsung antar pemilik & penyewa setelah jadwal dikonfirmasi).
- Data RKPD Kota Surabaya 2025 (521 festival seni & budaya, 2023) dan UKM Expo ITS 2024 (41 stan UKM, ~5.500 mahasiswa baru) dikutip murni sebagai konteks kebutuhan wilayah, bukan jumlah pengguna Re:Event.

### Tahap 6 — Verifikasi & Publikasi di GitHub
- Verifikasi otomatis memastikan seluruh path gambar valid, 0 sintaks ES module, keseimbangan sintaks JS di seluruh file, dan seluruh batasan MVP tertulis konsisten.
- Seluruh kode tersimpan di GitHub (`https://github.com/MahdiFarras/Reevent`) dan siap diaktifkan lewat **GitHub Pages** (`Settings → Pages → Branch: main / root`).

---

## 3. Panduan Skenario Demo Live Saat Presentasi (3–5 Menit)

Gunakan urutan klik berikut agar presentasi mengalir mulus di depan dosen:

1. **Beranda (30 detik):**
   - Tunjukkan **Logo Re:Event** yang menonjol di bar atas, tampilan ramah, kolom pencarian instan, dan 2 kartu *Quick-Start* (*Panitia/Seeker* vs *Pemilik/Owner*).
2. **Explore & Bandingkan (45 detik):**
   - Klik **Explore** → coba filter kategori `Backdrop` atau lokasi `ITS Sukolilo, Surabaya Timur`.
   - Klik **+ Bandingkan** pada 2–3 kartu → klik **Bandingkan Sekarang** di bar bawah untuk menunjukkan tabel perbandingan spesifikasi & harga.
3. **Detail, Cek Bentrok & Auth Gate (45 detik):**
   - Buka detail **Backdrop Panggung Rangka Lipat 4×3 m**.
   - Tunjukkan jadwal terkonfirmasi, riwayat pemakaian jujur, dan ketentuan sewa.
   - Saat masih di **Mode Tamu**, isi tanggal lalu klik **Ajukan Booking** → sistem otomatis meminta login (Langkah 7 User Flow) sambil menyimpan tanggal. Klik **Dinda Maharani (Seeker)** → kirim booking → masuk ke Dashboard Seeker dengan status **Menunggu Konfirmasi**.
4. **Dashboard Owner & Pasang Listing (45 detik):**
   - Klik tombol **Mode Demo** di kanan atas → pilih **Owner (Raka)**.
   - Di **Booking Management**, klik **Terima** (status menjadi `Dikonfirmasi`) lalu coba **Tandai Selesai**.
   - Buka menu **Pasang Listing** → ketik nama barang baru → tunjukkan **Live Preview Card** di sebelah kanan yang langsung berubah real-time.
5. **Admin Moderasi & KPI Evaluasi (30 detik):**
   - Klik **Mode Demo** → pilih **Admin**.
   - Setujui 1 listing di antrean moderasi, lalu buka tab **Evaluasi Kinerja MVP (Bab 3.4.3)** untuk menunjukkan kalkulasi live *Booking Success Rate (%)* dan *Rata-rata Waktu Pencarian (detik)*.
6. **Halaman Tentang — Alur UI/UX & Simulator Keuntungan (45 detik):**
   - Klik menu **Tentang** → tunjukkan **Peta Alur UI/UX Interaktif** (besar, jelas, bisa diklik untuk langsung melompat ke layar terkait).
   - Gulir ke **Simulator Unit Economics & BEP** → geser slider slot promosi / Vendor Pro / referral untuk menunjukkan secara visual bagaimana model *Multi-Stream* menurunkan ketergantungan pada fee transaksi tunggal.

> **Tips sebelum presentasi:** Klik tombol **Mode Demo** di kanan atas → **Reset Demo** agar seluruh data kembali bersih ke kondisi awal.

---

## 4. Kamus Singkat Istilah Teknis

| Istilah | Penjelasan Sederhana |
| :--- | :--- |
| **MVP (Minimum Viable Product)** | Versi awal produk yang fokus pada fitur inti agar bisa segera diuji ke calon pengguna sebelum membangun fitur mahal seperti payment gateway. |
| **Iterative Prototyping** | Metode pengembangan bertahap (rancang → buat prototipe → uji → perbaiki) sesuai Bab 3.3 laporan. |
| **Auth Gate** | Pintu masuk login yang baru muncul saat pengguna benar-benar ingin mengajukan booking, bukan memblokir pengguna saat baru melihat katalog. |
| **`localStorage`** | Penyimpanan lokal di browser agar data listing, booking, dan moderasi tetap tersimpan saat halaman di-refresh tanpa memerlukan biaya server dulu. |
| **Bypass / Disintermediation** | Risiko pengguna hanya mencari kontak di platform lalu bertransaksi langsung lewat WhatsApp agar tidak membayar komisi. |
| **Multi-Stream Revenue** | Strategi menggabungkan beberapa sumber pendapatan (fee ringan, sorotan vendor, langganan, referral) agar bisnis tidak rapuh oleh margin tipis satu sumber saja. |

---

## 5. Bank 10 Pertanyaan Kritis Dosen & Skrip Jawaban Siap Ucap

### Q1. "Marketplace digital biasanya untungnya tipis, Re:Event ambil untung dari mana?"
> **Jawaban:** *"Betul Bu/Pak. Di analisis awal kami sebelumnya memang hanya mengandalkan transaction fee 10% sehingga butuh 67 transaksi/bulan untuk BEP. Setelah kami evaluasi dan kami tampilkan di simulator halaman Tentang, kami menerapkan strategi **Multi-Stream**: listing dasar untuk himpunan/UKM tetap gratis agar suplai barang cepat tumbuh, sementara pendapatan diambil dari kombinasi **slot sorotan/promosi vendor musiman**, **langganan Vendor Pro** untuk EO/vendor multi-aset, **biaya layanan ringan (3%–5%)** pasca-validasi, dan **referral kemitraan percetakan/jasa angkut lokal Surabaya**. Seluruh angkanya kami perlakukan sebagai asumsi yang wajib diuji saat pilot launch."*

### Q2. "Kalau pembayaran masih di luar sistem, gimana kalau user nanti transaksi ulang langsung via WhatsApp?"
> **Jawaban:** *"Justru karena risiko bypass itu tinggi di segmen kampus, kami tidak menggantungkan 100% pendapatan pada komisi per transaksi. Pendapatan dari slot sorotan vendor, langganan manajemen jadwal stok, dan referral percetakan tetap berjalan meskipun kesepakatan akhir dilakukan langsung. Selain itu, manfaat kalender anti-bentrok dan riwayat ulasan organisasi memberi alasan bagi panitia untuk tetap mencatat booking di Re:Event."*

### Q3. "Flow UI/UX-nya kemarin di layar kurang kelihatan, sekarang bagaimana?"
> **Jawaban:** *"Kami sudah membuatkan **Peta Alur UI/UX Interaktif** berukuran besar di halaman **Tentang** untuk ketiga peran (Seeker 8 langkah, Owner 8 langkah, Admin 3 langkah). Setiap langkah memiliki kontras tinggi, penanda titik keputusan, dan tombol aksi yang langsung melompat ke halaman fungsionalnya."*

### Q4. "Apa bedanya Re:Event dengan Perkap.com, Laksana Event Rental, dan Haiko Event?"
> **Jawaban:** *"Ketiga kompetitor tersebut adalah penyedia rental/produksi komersial dengan inventaris milik sendiri (audio/lighting, furniture korporat, atau produksi penuh). Re:Event memposisikan diri sebagai **marketplace pemanfaatan kembali (reuse)** perlengkapan seperti backdrop, banner, frame, dan booth antar organisasi mahasiswa/panitia kampus di Surabaya, sehingga barang pasca-acara yang biasanya menganggur di sekretariat bisa dimanfaatkan kembali."*

### Q5. "Kenapa pembayaran otomatis dan kurir belum dibuat di website ini?"
> **Jawaban:** *"Sesuai batasan ruang lingkup MVP pada Bab 1.3, fokus tahap awal adalah memvalidasi apakah panitia dan pemilik barang benar-benar membutuhkan pencarian terpusat dan manajemen jadwal. Integrasi payment gateway dan logistik membutuhkan biaya integrasi serta legalitas mitra yang baru layak dilakukan setelah hasil pilot launch di Surabaya positif."*

### Q6. "Kenapa tidak semua barang acara (misalnya konsumsi atau barang sekali pakai) dimasukkan?"
> **Jawaban:** *"Karena nilai inti Re:Event adalah ekonomi sirkular—memperpanjang masa pakai perlengkapan acara yang masih layak pakai. Barang habis pakai tidak bisa digunakan kembali, sehingga kami beri moderasi Admin untuk menjaga agar katalog tetap fokus pada material reusable."*

### Q7. "Bagaimana kalian tahu website ini mudah digunakan oleh pengguna baru?"
> **Jawaban:** *"Pertama, dari desain alur: pengguna bisa langsung mencari dan membandingkan material tanpa dipaksa login di awal, serta ada 2 kartu Quick-Start jelas di Beranda. Kedua, secara terukur sesuai Bab 3.4.3, sistem sudah mencatat **waktu pencarian** dari mulai mencari hingga membuka detail barang serta **Booking Success Rate**, yang dapat dipakai saat usability testing ke panitia kampus."*

### Q8. "Apakah data katalog dan angka BEP di website ini sudah data riil?"
> **Jawaban:** *"Belum, Bu/Pak. Sesuai prinsip transparansi dan anti-overclaim, seluruh 8 listing Surabaya, persona Dinda & Raka, ulasan contoh, serta angka simulator keuangan adalah **data ilustrasi dan asumsi perancangan MVP**. Validasi harga pasar riil dan kesediaan membayar (willingness to pay) direncanakan pada tahap pengujian dan pilot launch terbatas di Surabaya."*

### Q9. "Kenapa website ini tidak pakai backend/database server dulu?"
> **Jawaban:** *"Pada tahap perancangan awal (Iterative Prototyping), kami menggunakan arsitektur modular dengan penyimpanan lokal `localStorage` agar seluruh alur bisnis lintas 3 peran bisa langsung diuji coba tanpa biaya server. Karena logika data sudah dipisahkan khusus di file `js/store.js`, saat naik ke tahap produksi nanti tim cukup mengganti lapisan `store.js` ke REST API / database server tanpa merombak ulang tampilannya."*

### Q10. "Bagaimana cara membuka atau membagikan website ini ke penguji lain?"
> **Jawaban:** *"Bisa dengan dua cara: langsung buka file `index.html` di laptop mana pun tanpa instalasi, atau diaktifkan secara gratis lewat **GitHub Pages** dari repository `github.com/MahdiFarras/Reevent` agar bisa diakses langsung lewat HP atau browser penguji."*
