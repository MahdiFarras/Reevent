-- =====================================================================
-- RE:EVENT — Skema Database PostgreSQL untuk Supabase (Tahap MVP)
-- Project: https://xymuwspymjmwcuuxtikm.supabase.co
-- Cara pakai:
--   1. Buka Supabase Dashboard -> SQL Editor -> New Query
--   2. Copy-paste seluruh isi file ini, lalu klik "Run"
-- =====================================================================

-- 1. Tabel Resources (Katalog Material Acara Reusable)
CREATE TABLE IF NOT EXISTS public.resources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  transaction_type TEXT NOT NULL DEFAULT 'sewa',
  price INTEGER NOT NULL DEFAULT 0,
  condition TEXT NOT NULL DEFAULT 'Baik',
  location TEXT NOT NULL,
  dimensions TEXT DEFAULT 'Standar',
  units_available INTEGER DEFAULT 1,
  availability_status TEXT DEFAULT 'Tersedia',
  available_from TEXT,
  available_to TEXT,
  owner_id TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  owner_org TEXT DEFAULT '',
  is_promoted BOOLEAN DEFAULT FALSE,
  moderation_status TEXT DEFAULT 'approved',
  is_draft BOOLEAN DEFAULT FALSE,
  description TEXT DEFAULT '',
  usage_history TEXT DEFAULT '',
  rental_terms JSONB DEFAULT '{}'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Bookings (Pengajuan & Manajemen Transaksi Sewa/Jual)
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  resource_id TEXT NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  resource_name TEXT NOT NULL,
  transaction_type TEXT DEFAULT 'sewa',
  owner_id TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  seeker_id TEXT NOT NULL,
  seeker_name TEXT NOT NULL,
  seeker_org TEXT DEFAULT '',
  event_name TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  days INTEGER DEFAULT 1,
  unit_price INTEGER DEFAULT 0,
  estimated_total INTEGER DEFAULT 0,
  notes TEXT DEFAULT '',
  status TEXT DEFAULT 'Menunggu Konfirmasi',
  reviewed BOOLEAN DEFAULT FALSE,
  created_at TEXT DEFAULT TO_CHAR(NOW(), 'YYYY-MM-DD')
);

-- 3. Tabel Reviews (Ulasan Pengguna Setelah Transaksi Selesai)
CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  resource_id TEXT NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  date TEXT DEFAULT TO_CHAR(NOW(), 'YYYY-MM-DD'),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabel Reports (Laporan Pengguna untuk Moderasi Admin)
CREATE TABLE IF NOT EXISTS public.reports (
  id TEXT PRIMARY KEY,
  resource_id TEXT,
  resource_name TEXT NOT NULL,
  reporter_name TEXT NOT NULL,
  reason TEXT NOT NULL,
  detail TEXT NOT NULL,
  status TEXT DEFAULT 'Terbuka',
  created_at TEXT DEFAULT TO_CHAR(NOW(), 'YYYY-MM-DD')
);

-- =====================================================================
-- Row Level Security (RLS) & Table Privileges untuk role anon/authenticated
-- Catatan: Saat produksi penuh, perketat policy berdasarkan auth.uid().
-- =====================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.resources TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.bookings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.reviews TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.reports TO anon, authenticated;

ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "mvp_all_resources" ON public.resources;
CREATE POLICY "mvp_all_resources" ON public.resources FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "mvp_all_bookings" ON public.bookings;
CREATE POLICY "mvp_all_bookings" ON public.bookings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "mvp_all_reviews" ON public.reviews;
CREATE POLICY "mvp_all_reviews" ON public.reviews FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "mvp_all_reports" ON public.reports;
CREATE POLICY "mvp_all_reports" ON public.reports FOR ALL USING (true) WITH CHECK (true);

-- =====================================================================
-- Seed Data Awal (Surabaya — Data Contoh MVP)
-- =====================================================================
INSERT INTO public.resources (
  id, name, category, transaction_type, price, condition, location, dimensions,
  units_available, availability_status, available_from, available_to,
  owner_id, owner_name, owner_org, is_promoted, moderation_status, is_draft,
  description, usage_history, rental_terms, images
) VALUES
(
  'res-1', 'Backdrop Panggung Rangka Lipat 4×3 m', 'Backdrop', 'sewa', 150000, 'Baik',
  'ITS Sukolilo, Surabaya Timur', '4 × 3 m', 2, 'Tersedia', '2026-11-28', '2027-06-30',
  'owner-raka', 'Raka Pratama', 'EO Freelance Surabaya', true, 'approved', false,
  'Rangka backdrop aluminium sistem lipat (spider frame) dengan kain penutup netral. Cocok untuk seminar kampus, wisuda himpunan, dan acara komunitas.',
  'Sudah dipakai 2× (Seminar Nasional & Talkshow Mahasiswa). Rangka kokoh dan tas penyimpanan lengkap.',
  '{"duration":"Harga berlaku per hari (24 jam).","pickup":"Ambil dan kembalikan di area Keputih / ITS Sukolilo.","damage":"Penyewa bertanggung jawab menjaga kelengkapan rangka."}'::jsonb,
  '["img/backdrop-panggung.svg","img/booth-meja-display.svg"]'::jsonb
),
(
  'res-2', 'Banner Roll-Up Stand Aluminium — Set 2 Unit', 'Banner', 'sewa', 35000, 'Seperti Baru',
  'Keputih, Surabaya Timur', '80 × 200 cm (2 unit)', 3, 'Tersedia', '2026-11-28', '2027-06-30',
  'owner-raka', 'Raka Pratama', 'EO Freelance Surabaya', false, 'approved', false,
  'Set berisi 2 unit rangka roll-up banner aluminium ukuran standar 80×200 cm beserta tas kanvas hitam.',
  'Baru dipakai 1× untuk acara orientasi mahasiswa. Mekanisme gulung masih lancar.',
  '{"duration":"Harga sewa per hari per set (2 unit).","pickup":"COD di sekitar Bundaran ITS atau Keputih.","damage":"Harap menggulung banner secara perlahan agar per mekanik tidak patah."}'::jsonb,
  '["img/banner-rollup.jpg"]'::jsonb
),
(
  'res-3', 'Frame Photobooth Kayu Minimalis 2×2 m', 'Frame', 'sewa', 80000, 'Baik',
  'Gubeng, Surabaya Pusat', '2 × 2 m', 1, 'Terbatas', '2026-11-28', '2027-05-31',
  'owner-raka', 'Raka Pratama', 'EO Freelance Surabaya', false, 'approved', false,
  'Frame photobooth berbahan kayu pinus finishing natural, mudah dibongkar-pasang dengan sistem baut kupu-kupu.',
  'Sudah dipakai 3× oleh komunitas desain dan panitia jurusan.',
  '{"duration":"Minimum sewa 1 hari.","pickup":"Disarankan membawa motor berbonceng atau mobil city car.","damage":"Tidak diperbolehkan memaku langsung pada kayu tanpa izin pemilik."}'::jsonb,
  '["img/frame-foto-kayu.svg"]'::jsonb
),
(
  'res-4', 'Panggung Modular Portable 3×2 m', 'Panggung', 'sewa', 400000, 'Baik',
  'Rungkut, Surabaya Timur', '3 × 2 m (tinggi 40 cm)', 1, 'Tersedia', '2026-11-28', '2027-06-30',
  'owner-vendor-1', 'Bima Santoso', 'Karya Pentas Surabaya', true, 'approved', false,
  'Set panggung modular 6 panel (1×1 m) lengkap dengan skirting hitam rapi dan 1 tangga akses.',
  'Digunakan rutin 1–2× per bulan, dicek kekuatan kaki pengunci setiap selesai acara.',
  '{"duration":"Sewa per hari acara.","pickup":"Angkut mandiri memakai pikap dari gudang Rungkut.","damage":"Kapasitas beban aman hingga 4–6 orang sekaligus."}'::jsonb,
  '["img/panggung-modular.svg"]'::jsonb
),
(
  'res-5', 'Meja Display & Booth Lipat Expo UKM', 'Lainnya', 'sewa', 95000, 'Baik',
  'ITS Sukolilo, Surabaya Timur', '120 × 60 × 200 cm', 4, 'Tersedia', '2026-11-28', '2027-06-30',
  'owner-hima-1', 'HIMA Manajemen Bisnis', 'Organisasi Mahasiswa ITS', false, 'approved', false,
  'Booth lipat portable (event desk + rangka header) bekas dipakai bazar dan UKM Expo.',
  'Dipakai 2× saat bazar kewirausahaan dan expo mahasiswa baru.',
  '{"duration":"Harga per unit per hari.","pickup":"Ambil di sekretariat HIMA area Kampus ITS Sukolilo.","damage":"Wajib membersihkan sisa selotip/lem saat pengembalian."}'::jsonb,
  '["img/booth-meja-display.svg"]'::jsonb
),
(
  'res-6', 'Signage Holder Akrilik A3 & Tripod Stand — Set 4 Unit', 'Frame', 'sewa', 45000, 'Seperti Baru',
  'Mulyorejo, Surabaya Timur', 'A3 Standing + 2 Table Stand A4', 2, 'Tersedia', '2026-11-28', '2027-06-30',
  'owner-ukm-1', 'UKM Kewirausahaan', 'Komunitas Kampus Surabaya', false, 'approved', false,
  'Paket petunjuk arah & papan informasi acara terdiri dari 2 standing signage A3 dan 2 holder meja A4 berbahan akrilik bening.',
  'Dipakai 1× saat seminar nasional, tidak ada retak pada akrilik.',
  '{"duration":"Harga untuk 1 paket berisi 4 unit per hari.","pickup":"Pengambilan di area Mulyorejo / Kampus C.","damage":"Akrilik dikemas dengan bubble wrap saat pengembalian."}'::jsonb,
  '["img/signage-akrilik.svg"]'::jsonb
),
(
  'res-7', 'Rangka X-Banner & Y-Banner Bekas Pakai — Paket 5 Unit', 'Banner', 'jual', 125000, 'Layak Pakai',
  'Wonokromo, Surabaya Selatan', '60 × 160 cm (5 unit)', 1, 'Tersedia', '2026-11-28', '2027-06-30',
  'owner-panitia-1', 'Panitia Semnas 2026', 'Kepanitiaan Mahasiswa', false, 'approved', false,
  'Dijual borongan 5 unit rangka X-Banner & Y-Banner pasca-seminar yang sudah selesai.',
  'Dipakai 1× acara satu hari. Semua kaki penyangga lengkap.',
  '{"duration":"Transaksi jual beli putus.","pickup":"Ambil langsung di area Wonokromo.","damage":"Pembeli dapat mengecek seluruh rangka saat serah terima langsung."}'::jsonb,
  '["img/banner-rollup.jpg"]'::jsonb
),
(
  'res-8', 'Rangka Backdrop Kayu Portable 3×2 m', 'Backdrop', 'jual', 275000, 'Baik',
  'Keputih, Surabaya Timur', '3 × 2 m', 1, 'Tersedia', '2026-11-28', '2027-06-30',
  'owner-hima-1', 'HIMA Manajemen Bisnis', 'Organisasi Mahasiswa ITS', false, 'approved', false,
  'Dijual rangka backdrop kayu bongkar pasang bekas acara pameran himpunan.',
  'Sudah dipakai 2× di dalam ruangan (indoor).',
  '{"duration":"Transaksi jual beli putus.","pickup":"Diambil di sekretariat area Keputih, Surabaya Timur.","damage":"Kondisi diperiksa bersama saat serah terima."}'::jsonb,
  '["img/backdrop-panggung.svg"]'::jsonb
),
(
  'res-9', 'Set Dekorasi Standing Floral Frame 2×1,5 m', 'Lainnya', 'sewa', 110000, 'Baik',
  'Mulyorejo, Surabaya Timur', '2 × 1,5 m', 1, 'Tersedia', '2026-12-01', '2027-06-30',
  'owner-raka', 'Raka Pratama', 'EO Freelance Surabaya', false, 'pending', false,
  'Listing contoh menunggu moderasi Admin: standing frame besi putih untuk dekorasi panggung atau welcome gate.',
  'Sudah dipakai 2× indoor.',
  '{"duration":"Harga sewa per hari.","pickup":"Ambil di Mulyorejo.","damage":"Harap kembalikan lengkap dengan baut kaki."}'::jsonb,
  '["img/frame-foto-kayu.svg"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.bookings (
  id, resource_id, resource_name, transaction_type, owner_id, owner_name,
  seeker_id, seeker_name, seeker_org, event_name, start_date, end_date,
  days, unit_price, estimated_total, notes, status, reviewed, created_at
) VALUES
('bk-1','res-1','Backdrop Panggung Rangka Lipat 4×3 m','sewa','owner-raka','Raka Pratama','seeker-dinda','Dinda Maharani','HIMA Manajemen Bisnis ITS','Seminar Nasional HIMA','2026-12-12','2026-12-14',3,150000,450000,'Rencana pengambilan H-1 sore di area Keputih.','Menunggu Konfirmasi',false,'2026-11-26'),
('bk-2','res-3','Frame Photobooth Kayu Minimalis 2×2 m','sewa','owner-raka','Raka Pratama','seeker-sinta','Sinta Wulandari','Panitia Pameran Karya','Pameran Karya Desain','2026-12-18','2026-12-19',2,80000,160000,'Dipakai indoor ruang pameran.','Dikonfirmasi',false,'2026-11-24'),
('bk-3','res-2','Banner Roll-Up Stand Aluminium — Set 2 Unit','sewa','owner-raka','Raka Pratama','seeker-bagas','Bagas Nugroho','UKM Expo','Talkshow UKM Expo','2026-12-20','2026-12-21',2,35000,70000,'Cetak banner kami siapkan terpisah.','Dikonfirmasi',false,'2026-11-25'),
('bk-4','res-1','Backdrop Panggung Rangka Lipat 4×3 m','sewa','owner-raka','Raka Pratama','seeker-dinda','Dinda Maharani','HIMA Manajemen Bisnis ITS','Dies Natalis Himpunan (Selesai)','2026-11-10','2026-11-12',3,150000,450000,'Sudah dikembalikan lengkap.','Selesai',true,'2026-11-01')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.reviews (id, resource_id, author, rating, date, comment) VALUES
('rev-1', 'res-1', 'Maya Putri (Contoh Ulasan)', 5, '2026-11-13', 'Rangka mudah dipasang 2 orang dalam 15 menit, kondisi bersih sesuai foto.'),
('rev-2', 'res-4', 'Panitia Festival Seni (Contoh Ulasan)', 5, '2026-11-05', 'Tangga dan skirting rapi, sangat membantu acara talkshow kami di aula kampus.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.reports (id, resource_id, resource_name, reporter_name, reason, detail, status, created_at) VALUES
('rep-1', 'res-7', 'Rangka X-Banner & Y-Banner Bekas Pakai — Paket 5 Unit', 'Pengunjung Demo', 'Perlu kejelasan spesifikasi', 'Mohon pemilik menambahkan info apakah semua tas X-Banner masih memiliki resleting yang berfungsi.', 'Terbuka', '2026-11-27')
ON CONFLICT (id) DO NOTHING;
