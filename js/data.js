(function () {
  var CATEGORIES = [
    { id: 'Backdrop', name: 'Backdrop', desc: 'Rangka backdrop lipat, kayu, dan layar acara' },
    { id: 'Banner', name: 'Banner', desc: 'Roll-up stand, X-banner, dan rangka standing' },
    { id: 'Frame', name: 'Frame', desc: 'Frame photobooth, signage holder, dan display' },
    { id: 'Panggung', name: 'Panggung', desc: 'Panggung modular portable & tangga akses' },
    { id: 'Lainnya', name: 'Lainnya', desc: 'Meja display, booth lipat UKM, dan dekorasi' }
  ];

  var LOCATIONS = [
    'ITS Sukolilo, Surabaya Timur',
    'Keputih, Surabaya Timur',
    'Mulyorejo, Surabaya Timur',
    'Gubeng, Surabaya Pusat',
    'Wonokromo, Surabaya Selatan',
    'Rungkut, Surabaya Timur'
  ];

  var DEMO_USERS = {
    seeker: {
      id: 'seeker-dinda',
      name: 'Dinda Maharani',
      email: 'dinda.hima@its.ac.id',
      role: 'seeker',
      org: 'HIMA Manajemen Bisnis ITS (Persona Seeker)',
      location: 'ITS Sukolilo, Surabaya Timur',
      contact: '0812-3456-7890 (Demo)'
    },
    owner: {
      id: 'owner-raka',
      name: 'Raka Pratama',
      email: 'raka.pratama@eventpartner.id',
      role: 'owner',
      org: 'EO Freelance Surabaya (Persona Owner)',
      location: 'Keputih, Surabaya Timur',
      contact: '0813-9876-5432 (Demo)'
    },
    admin: {
      id: 'admin-re',
      name: 'Tim Moderasi Re:Event',
      email: 'admin@reevent.id',
      role: 'admin',
      org: 'Pengelola Platform Re:Event',
      location: 'Surabaya',
      contact: 'admin@reevent.id'
    }
  };

  var INITIAL_RESOURCES = [
    {
      id: 'res-1',
      name: 'Backdrop Panggung Rangka Lipat 4×3 m',
      category: 'Backdrop',
      transactionType: 'sewa',
      price: 150000,
      condition: 'Baik',
      location: 'ITS Sukolilo, Surabaya Timur',
      dimensions: '4 × 3 m',
      unitsAvailable: 2,
      availabilityStatus: 'Tersedia',
      availableFrom: '2026-11-28',
      availableTo: '2027-06-30',
      ownerId: 'owner-raka',
      ownerName: 'Raka Pratama',
      ownerOrg: 'EO Freelance Surabaya',
      isPromoted: true,
      moderationStatus: 'approved',
      isDraft: false,
      description: 'Rangka backdrop aluminium sistem lipat (spider frame) dengan kain penutup netral. Cocok untuk seminar kampus, wisuda himpunan, dan acara komunitas. Sudah digunakan 2 kali dalam kegiatan kampus dan dirawat bersih.',
      usageHistory: 'Sudah dipakai 2× (Seminar Nasional & Talkshow Mahasiswa). Rangka kokoh dan tas penyimpanan lengkap.',
      rentalTerms: {
        duration: 'Harga berlaku per hari (24 jam). Sewa >2 hari dapat didiskusikan langsung dengan pemilik.',
        pickup: 'Ambil dan kembalikan di area Keputih / ITS Sukolilo sesuai jam yang disepakati di luar sistem.',
        damage: 'Penyewa bertanggung jawab menjaga kelengkapan rangka; kerusakan ringan/berat diselesaikan sesuai kesepakatan kedua pihak.'
      },
      images: ['img/backdrop-panggung.svg', 'img/booth-meja-display.svg'],
      reviews: [
        {
          id: 'rev-1',
          author: 'Maya Putri (Contoh Ulasan)',
          rating: 5,
          date: '2026-11-13',
          comment: 'Rangka mudah dipasang 2 orang dalam 15 menit, kondisi bersih sesuai foto.'
        }
      ]
    },
    {
      id: 'res-2',
      name: 'Banner Roll-Up Stand Aluminium — Set 2 Unit',
      category: 'Banner',
      transactionType: 'sewa',
      price: 35000,
      condition: 'Seperti Baru',
      location: 'Keputih, Surabaya Timur',
      dimensions: '80 × 200 cm (2 unit)',
      unitsAvailable: 3,
      availabilityStatus: 'Tersedia',
      availableFrom: '2026-11-28',
      availableTo: '2027-06-30',
      ownerId: 'owner-raka',
      ownerName: 'Raka Pratama',
      ownerOrg: 'EO Freelance Surabaya',
      isPromoted: false,
      moderationStatus: 'approved',
      isDraft: false,
      description: 'Set berisi 2 unit rangka roll-up banner aluminium ukuran standar 80×200 cm beserta tas kanvas hitam. Penyewa cukup mencetak lembar visual baru tanpa membeli rangka baru.',
      usageHistory: 'Baru dipakai 1× untuk acara orientasi mahasiswa. Mekanisme gulung masih lancar.',
      rentalTerms: {
        duration: 'Harga sewa per hari per set (2 unit).',
        pickup: 'COD di sekitar Bundaran ITS atau Jl. Arif Rahman Hakim Keputih.',
        damage: 'Harap menggulung banner secara perlahan agar per mekanik tidak patah.'
      },
      images: ['img/banner-rollup.jpg'],
      reviews: []
    },
    {
      id: 'res-3',
      name: 'Frame Photobooth Kayu Minimalis 2×2 m',
      category: 'Frame',
      transactionType: 'sewa',
      price: 80000,
      condition: 'Baik',
      location: 'Gubeng, Surabaya Pusat',
      dimensions: '2 × 2 m',
      unitsAvailable: 1,
      availabilityStatus: 'Terbatas',
      availableFrom: '2026-11-28',
      availableTo: '2027-05-31',
      ownerId: 'owner-raka',
      ownerName: 'Raka Pratama',
      ownerOrg: 'EO Freelance Surabaya',
      isPromoted: false,
      moderationStatus: 'approved',
      isDraft: false,
      description: 'Frame photobooth berbahan kayu pinus finishing natural, mudah dibongkar-pasang dengan sistem baut kupu-kupu. Cocok untuk area registrasi seminar, pameran karya, dan malam keakraban.',
      usageHistory: 'Sudah dipakai 3× oleh komunitas desain dan panitia jurusan.',
      rentalTerms: {
        duration: 'Minimum sewa 1 hari. Pemasangan memakan waktu sekitar 10 menit.',
        pickup: 'Disarankan membawa motor berbonceng atau mobil city car (panjang batang terurai 2 m).',
        damage: 'Tidak diperbolehkan memaku langsung pada kayu tanpa izin pemilik.'
      },
      images: ['img/frame-foto-kayu.svg'],
      reviews: []
    },
    {
      id: 'res-4',
      name: 'Panggung Modular Portable 3×2 m',
      category: 'Panggung',
      transactionType: 'sewa',
      price: 400000,
      condition: 'Baik',
      location: 'Rungkut, Surabaya Timur',
      dimensions: '3 × 2 m (tinggi 40 cm)',
      unitsAvailable: 1,
      availabilityStatus: 'Tersedia',
      availableFrom: '2026-11-28',
      availableTo: '2027-06-30',
      ownerId: 'owner-vendor-1',
      ownerName: 'Bima Santoso',
      ownerOrg: 'Karya Pentas Surabaya',
      isPromoted: true,
      moderationStatus: 'approved',
      isDraft: false,
      description: 'Set panggung modular 6 panel (masing-masing 1×1 m) lengkap dengan skirting hitam rapi dan 1 tangga akses. Cocok untuk akustik UKM, talkshow aula, dan pembukaan lomba.',
      usageHistory: 'Digunakan rutin 1–2× per bulan, dicek kekuatan kaki pengunci setiap selesai acara.',
      rentalTerms: {
        duration: 'Sewa per hari acara. Bongkar pasang H-1 sore diperbolehkan jika jadwal kosong.',
        pickup: 'Angkut mandiri memakai pikap dari gudang Rungkut atau koordinasi ongkos angkut di luar sistem.',
        damage: 'Kapasitas beban aman hingga 4–6 orang sekaligus.'
      },
      images: ['img/panggung-modular.svg'],
      reviews: [
        {
          id: 'rev-2',
          author: 'Panitia Festival Seni (Contoh Ulasan)',
          rating: 5,
          date: '2026-11-05',
          comment: 'Tangga dan skirting rapi, sangat membantu acara talkshow kami di aula kampus.'
        }
      ]
    },
    {
      id: 'res-5',
      name: 'Meja Display & Booth Lipat Expo UKM',
      category: 'Lainnya',
      transactionType: 'sewa',
      price: 95000,
      condition: 'Baik',
      location: 'ITS Sukolilo, Surabaya Timur',
      dimensions: '120 × 60 × 200 cm',
      unitsAvailable: 4,
      availabilityStatus: 'Tersedia',
      availableFrom: '2026-11-28',
      availableTo: '2027-06-30',
      ownerId: 'owner-hima-1',
      ownerName: 'HIMA Manajemen Bisnis',
      ownerOrg: 'Organisasi Mahasiswa ITS',
      isPromoted: false,
      moderationStatus: 'approved',
      isDraft: false,
      description: 'Booth lipat portable (event desk + rangka header) bekas dipakai bazar dan UKM Expo. Header atas polos sehingga panitia baru dapat menempelkan stiker/banner acara masing-masing.',
      usageHistory: 'Dipakai 2× saat bazar kewirausahaan dan expo mahasiswa baru.',
      rentalTerms: {
        duration: 'Harga per unit per hari. Tersedia 4 unit untuk kebutuhan bazar.',
        pickup: 'Ambil di sekretariat HIMA area Kampus ITS Sukolilo.',
        damage: 'Wajib membersihkan sisa selotip/lem saat pengembalian.'
      },
      images: ['img/booth-meja-display.svg'],
      reviews: []
    },
    {
      id: 'res-6',
      name: 'Signage Holder Akrilik A3 & Tripod Stand — Set 4 Unit',
      category: 'Frame',
      transactionType: 'sewa',
      price: 45000,
      condition: 'Seperti Baru',
      location: 'Mulyorejo, Surabaya Timur',
      dimensions: 'A3 Standing + 2 Table Stand A4',
      unitsAvailable: 2,
      availabilityStatus: 'Tersedia',
      availableFrom: '2026-11-28',
      availableTo: '2027-06-30',
      ownerId: 'owner-ukm-1',
      ownerName: 'UKM Kewirausahaan',
      ownerOrg: 'Komunitas Kampus Surabaya',
      isPromoted: false,
      moderationStatus: 'approved',
      isDraft: false,
      description: 'Paket petunjuk arah & papan informasi acara terdiri dari 2 standing signage A3 dan 2 holder meja A4 berbahan akrilik bening. Praktis untuk mengarahkan peserta seminar atau ruang registrasi.',
      usageHistory: 'Dipakai 1× saat seminar nasional, tidak ada retak pada akrilik.',
      rentalTerms: {
        duration: 'Harga untuk 1 paket berisi 4 unit per hari.',
        pickup: 'Pengambilan di area Mulyorejo / Kampus C.',
        damage: 'Akrilik dikemas dengan bubble wrap saat pengambilan dan pengembalian.'
      },
      images: ['img/signage-akrilik.svg'],
      reviews: []
    },
    {
      id: 'res-7',
      name: 'Rangka X-Banner & Y-Banner Bekas Pakai — Paket 5 Unit',
      category: 'Banner',
      transactionType: 'jual',
      price: 125000,
      condition: 'Layak Pakai',
      location: 'Wonokromo, Surabaya Selatan',
      dimensions: '60 × 160 cm (5 unit)',
      unitsAvailable: 1,
      availabilityStatus: 'Tersedia',
      availableFrom: '2026-11-28',
      availableTo: '2027-06-30',
      ownerId: 'owner-panitia-1',
      ownerName: 'Panitia Semnas 2026',
      ownerOrg: 'Kepanitiaan Mahasiswa',
      isPromoted: false,
      moderationStatus: 'approved',
      isDraft: false,
      description: 'Dijual borongan 5 unit rangka X-Banner & Y-Banner pasca-seminar yang sudah selesai. Cocok dimiliki permanen oleh himpunan atau UKM yang rutin mengadakan acara agar tidak perlu beli baru.',
      usageHistory: 'Dipakai 1× acara satu hari. Semua kaki penyangga lengkap, 1 sarung tas sedikit pudar.',
      rentalTerms: {
        duration: 'Transaksi jual beli putus (menjadi hak milik pembeli).',
        pickup: 'Ambil langsung di area Wonokromo atau titik temu tengah Surabaya.',
        damage: 'Pembeli dapat mengecek seluruh rangka saat serah terima langsung.'
      },
      images: ['img/banner-rollup.jpg'],
      reviews: []
    },
    {
      id: 'res-8',
      name: 'Rangka Backdrop Kayu Portable 3×2 m',
      category: 'Backdrop',
      transactionType: 'jual',
      price: 275000,
      condition: 'Baik',
      location: 'Keputih, Surabaya Timur',
      dimensions: '3 × 2 m',
      unitsAvailable: 1,
      availabilityStatus: 'Tersedia',
      availableFrom: '2026-11-28',
      availableTo: '2027-06-30',
      ownerId: 'owner-hima-1',
      ownerName: 'HIMA Manajemen Bisnis',
      ownerOrg: 'Organisasi Mahasiswa ITS',
      isPromoted: false,
      moderationStatus: 'approved',
      isDraft: false,
      description: 'Dijual rangka backdrop kayu bongkar pasang bekas acara pameran himpunan karena gudang sekretariat penuh. Masih sangat kokoh dan tinggal pasang kain flexi atau dekorasi baru.',
      usageHistory: 'Sudah dipakai 2× di dalam ruangan (indoor).',
      rentalTerms: {
        duration: 'Transaksi jual beli putus.',
        pickup: 'Diambil di sekretariat area Keputih, Surabaya Timur.',
        damage: 'Kondisi diperiksa bersama saat serah terima.'
      },
      images: ['img/backdrop-panggung.svg'],
      reviews: []
    },
    {
      id: 'res-9',
      name: 'Set Dekorasi Standing Floral Frame 2×1,5 m',
      category: 'Lainnya',
      transactionType: 'sewa',
      price: 110000,
      condition: 'Baik',
      location: 'Mulyorejo, Surabaya Timur',
      dimensions: '2 × 1,5 m',
      unitsAvailable: 1,
      availabilityStatus: 'Tersedia',
      availableFrom: '2026-12-01',
      availableTo: '2027-06-30',
      ownerId: 'owner-raka',
      ownerName: 'Raka Pratama',
      ownerOrg: 'EO Freelance Surabaya',
      isPromoted: false,
      moderationStatus: 'pending',
      isDraft: false,
      description: 'Listing contoh menunggu moderasi Admin: standing frame besi putih untuk dekorasi panggung atau welcome gate acara kampus.',
      usageHistory: 'Sudah dipakai 2× indoor.',
      rentalTerms: {
        duration: 'Harga sewa per hari.',
        pickup: 'Ambil di Mulyorejo.',
        damage: 'Harap kembalikan lengkap dengan baut kaki.'
      },
      images: ['img/frame-foto-kayu.svg'],
      reviews: []
    }
  ];

  var INITIAL_BOOKINGS = [
    {
      id: 'bk-1',
      resourceId: 'res-1',
      resourceName: 'Backdrop Panggung Rangka Lipat 4×3 m',
      transactionType: 'sewa',
      ownerId: 'owner-raka',
      ownerName: 'Raka Pratama',
      seekerId: 'seeker-dinda',
      seekerName: 'Dinda Maharani',
      seekerOrg: 'HIMA Manajemen Bisnis ITS',
      eventName: 'Seminar Nasional HIMA',
      startDate: '2026-12-12',
      endDate: '2026-12-14',
      days: 3,
      unitPrice: 150000,
      estimatedTotal: 450000,
      notes: 'Rencana pengambilan H-1 sore di area Keputih.',
      status: 'Menunggu Konfirmasi',
      createdAt: '2026-11-26',
      reviewed: false
    },
    {
      id: 'bk-2',
      resourceId: 'res-3',
      resourceName: 'Frame Photobooth Kayu Minimalis 2×2 m',
      transactionType: 'sewa',
      ownerId: 'owner-raka',
      ownerName: 'Raka Pratama',
      seekerId: 'seeker-sinta',
      seekerName: 'Sinta Wulandari',
      seekerOrg: 'Panitia Pameran Karya',
      eventName: 'Pameran Karya Desain',
      startDate: '2026-12-18',
      endDate: '2026-12-19',
      days: 2,
      unitPrice: 80000,
      estimatedTotal: 160000,
      notes: 'Dipakai indoor ruang pameran.',
      status: 'Dikonfirmasi',
      createdAt: '2026-11-24',
      reviewed: false
    },
    {
      id: 'bk-3',
      resourceId: 'res-2',
      resourceName: 'Banner Roll-Up Stand Aluminium — Set 2 Unit',
      transactionType: 'sewa',
      ownerId: 'owner-raka',
      ownerName: 'Raka Pratama',
      seekerId: 'seeker-bagas',
      seekerName: 'Bagas Nugroho',
      seekerOrg: 'UKM Expo',
      eventName: 'Talkshow UKM Expo',
      startDate: '2026-12-20',
      endDate: '2026-12-21',
      days: 2,
      unitPrice: 35000,
      estimatedTotal: 70000,
      notes: 'Cetak banner kami siapkan terpisah.',
      status: 'Dikonfirmasi',
      createdAt: '2026-11-25',
      reviewed: false
    },
    {
      id: 'bk-4',
      resourceId: 'res-1',
      resourceName: 'Backdrop Panggung Rangka Lipat 4×3 m',
      transactionType: 'sewa',
      ownerId: 'owner-raka',
      ownerName: 'Raka Pratama',
      seekerId: 'seeker-dinda',
      seekerName: 'Dinda Maharani',
      seekerOrg: 'HIMA Manajemen Bisnis ITS',
      eventName: 'Dies Natalis Himpunan (Selesai)',
      startDate: '2026-11-10',
      endDate: '2026-11-12',
      days: 3,
      unitPrice: 150000,
      estimatedTotal: 450000,
      notes: 'Sudah dikembalikan lengkap.',
      status: 'Selesai',
      createdAt: '2026-11-01',
      reviewed: true
    }
  ];

  var INITIAL_REPORTS = [
    {
      id: 'rep-1',
      resourceId: 'res-7',
      resourceName: 'Rangka X-Banner & Y-Banner Bekas Pakai — Paket 5 Unit',
      reporterName: 'Pengunjung Demo',
      reason: 'Perlu kejelasan spesifikasi',
      detail: 'Mohon pemilik menambahkan info apakah semua tas X-Banner masih memiliki resleting yang berfungsi.',
      status: 'Terbuka',
      createdAt: '2026-11-27'
    }
  ];

  var FLOW_DATA = {
    seeker: {
      title: 'User Flow: Resource Seeker (Panitia / Pencari Material)',
      subtitle: 'Alur dari membuka Homepage hingga memantau status pengajuan booking secara transparan.',
      steps: [
        {
          stepNumber: '1',
          title: 'Buka Homepage RE:EVENT',
          shortDesc: 'Pahami fungsi platform & mulai cari.',
          detailDesc: 'Pengguna baru langsung melihat headline, kolom pencarian cepat, kategori populer (Banner, Backdrop, Frame, Panggung), serta material yang siap digunakan kembali di Surabaya.',
          uxPrinciple: 'Make Discovery Easy (Bab 3.2.4)',
          ioSummary: 'Input: Kata kunci / klik kategori · Output: Masuk ke katalog terfilter',
          actionLabel: 'Buka Homepage',
          actionRoute: 'home'
        },
        {
          stepNumber: '2',
          title: 'Cari Material di Explore',
          shortDesc: 'Ketik kebutuhan atau pilih kategori.',
          detailDesc: 'Pencarian cepat membantu panitia acara menggantikan kebiasaan bertanya manual di banyak grup chat. Sistem mencatat waktu mulai pencarian untuk evaluasi UX.',
          uxPrinciple: 'Efficient Search (Bab 3.2.5)',
          ioSummary: 'Input: Kata kunci pencarian · Output: Daftar listing relevan',
          actionLabel: 'Buka Explore Resources',
          actionRoute: 'explore'
        },
        {
          stepNumber: '3',
          title: 'Filter Hasil Pencarian',
          shortDesc: 'Saring kategori, lokasi, tanggal, harga, kondisi.',
          detailDesc: 'Filter menyaring tipe transaksi (Sewa/Jual), lokasi Surabaya, tanggal kebutuhan (otomatis mendeteksi bentrok jadwal), rentang harga sesuai anggaran panitia, dan kondisi barang.',
          uxPrinciple: 'Less Searching, Better Matching (Bab 3.2.4)',
          ioSummary: 'Input: Parameter filter · Output: Daftar kandidat paling sesuai',
          actionLabel: 'Coba Filter di Explore',
          actionRoute: 'explore'
        },
        {
          stepNumber: '4',
          title: 'Bandingkan Material',
          shortDesc: 'Pilih hingga 3 resource untuk dibandingkan.',
          detailDesc: 'Seeker dapat mencentang tombol Bandingkan pada kartu material untuk melihat perbandingan harga, ukuran, kondisi, dan lokasi Surabaya secara berdampingan.',
          uxPrinciple: 'Information Prioritization (Bab 3.2.5)',
          ioSummary: 'Input: 2–3 pilihan resource · Output: Tabel perbandingan spesifikasi',
          actionLabel: 'Pilih & Bandingkan',
          actionRoute: 'explore'
        },
        {
          stepNumber: '5',
          title: 'Baca Detail & Ketentuan',
          shortDesc: 'Cek foto, jadwal terisi, & aturan sewa.',
          detailDesc: 'Halaman Detail menampilkan riwayat penggunaan barang, jadwal yang sudah dikonfirmasi, ketentuan pengambilan/kerusakan, serta rincian estimasi biaya sebelum komitmen.',
          uxPrinciple: 'Clarity Before Commitment (Bab 3.2.4)',
          ioSummary: 'Input: Klik resource · Output: Transparansi biaya & ketentuan',
          actionLabel: 'Lihat Contoh Detail',
          actionRoute: 'detail:res-1'
        },
        {
          stepNumber: '6',
          title: 'Ajukan Booking & Cek Jadwal',
          shortDesc: 'Pilih tanggal sewa; sistem cek bentrok otomatis.',
          detailDesc: 'Sistem memvalidasi tanggal agar tidak tumpang tindih dengan booking berstatus Dikonfirmasi, lalu menghitung estimasi total biaya secara transparan.',
          uxPrinciple: 'Transparent Booking (Bab 3.2.5)',
          ioSummary: 'Input: Tanggal, nama acara, catatan · Output: Validasi jadwal',
          actionLabel: 'Coba Form Booking',
          actionRoute: 'detail:res-1'
        },
        {
          stepNumber: '7',
          title: 'Decision: Sudah Login?',
          isDecision: true,
          shortDesc: 'Jika belum login, diarahkan login lalu kembali otomatis.',
          detailDesc: 'Untuk menjaga kejelasan identitas pengaju booking, tamu diminta login/daftar terlebih dahulu. Isian tanggal dan acara tetap tersimpan (preserved draft) agar pengguna tidak mengulang.',
          uxPrinciple: 'Frictionless Auth Gate (User Flow Bab 3.2.3)',
          ioSummary: 'Cabang: Belum Login → Modal Login → Kembali ke Detail dengan draft',
          actionLabel: 'Uji Login Demo Seeker',
          actionRole: 'seeker',
          actionRoute: 'detail:res-1'
        },
        {
          stepNumber: '8',
          title: 'Pantau Status di Dashboard',
          shortDesc: 'Menunggu Konfirmasi → Dikonfirmasi → Selesai.',
          detailDesc: 'Setelah dikirim, Seeker memantau progres pada 4 tahap visual di Dashboard. Pengambilan dan pembayaran disepakati langsung dengan pemilik di luar sistem pada tahap MVP.',
          uxPrinciple: 'One Platform, Organized Activities (Bab 3.2.4)',
          ioSummary: 'Output: Booking tersimpan & terpantau real-time',
          actionLabel: 'Buka Dashboard Seeker',
          actionRole: 'seeker',
          actionRoute: 'dashboard'
        }
      ]
    },
    owner: {
      title: 'User Flow: Resource Owner (Pemilik Material Acara)',
      subtitle: 'Alur pemilik dari mendaftarkan barang menganggur hingga menyelesaikan transaksi sewa/jual.',
      steps: [
        {
          stepNumber: '1',
          title: 'Login sebagai Owner',
          shortDesc: 'Masuk sebagai organisasi, panitia, atau EO.',
          detailDesc: 'Pemilik login menggunakan akun organisasi mahasiswa, panitia acara sebelumnya, atau vendor lokal Surabaya untuk mengelola aset yang menganggur.',
          uxPrinciple: 'Role Based Management (Bab 3.2.5)',
          ioSummary: 'Input: Akun peran Owner · Output: Akses fitur listing & booking',
          actionLabel: 'Masuk sebagai Owner',
          actionRole: 'owner',
          actionRoute: 'dashboard'
        },
        {
          stepNumber: '2',
          title: 'Buka Form List Your Resource',
          shortDesc: 'Akses mudah dari Navbar, Hero, atau Dashboard.',
          detailDesc: 'Tombol ajakan pendaftaran material ditempatkan jelas agar pemilik barang bekas acara langsung memahami cara menawarkan asetnya.',
          uxPrinciple: 'Make Discovery Easy (Bab 3.2.4)',
          ioSummary: 'Output: Form berurutan + Live Preview Card',
          actionLabel: 'Buka List Your Resource',
          actionRole: 'owner',
          actionRoute: 'list-resource'
        },
        {
          stepNumber: '3',
          title: 'Isi Form & Lihat Live Preview',
          shortDesc: 'Nama, foto, kondisi, harga, lokasi, ketentuan.',
          detailDesc: 'Pemilik mengisi form bertahap (Informasi Material, Foto, Harga & Lokasi Surabaya, Opsi Sorotan Simulasi) sambil melihat pratinjau kartu persis seperti yang dilihat Seeker.',
          uxPrinciple: 'Turn Unused Materials into Value (Bab 3.2.4)',
          ioSummary: 'Input: Data material & foto · Output: Pratinjau listing real-time',
          actionLabel: 'Coba Isi Form',
          actionRole: 'owner',
          actionRoute: 'list-resource'
        },
        {
          stepNumber: '4',
          title: 'Publikasikan atau Simpan Draft',
          shortDesc: 'Simpan sementara atau kirim ke katalog/moderasi.',
          detailDesc: 'Pemilik dapat menyimpan sebagai Draft lebih dulu atau mempublikasikan langsung. Opsi kirim ke antrean moderasi Admin juga tersedia untuk simulasi tata kelola.',
          uxPrinciple: 'Iterative Control (Bab 3.2.4)',
          ioSummary: 'Output: Status Draft / Pending / Aktif di My Listings',
          actionLabel: 'Lihat My Listings',
          actionRole: 'owner',
          actionRoute: 'dashboard'
        },
        {
          stepNumber: '5',
          title: 'Listing Tampil & Kelola di My Listings',
          shortDesc: 'Edit info, aktif/nonaktif, atau uji Boost.',
          detailDesc: 'Owner dapat memperbarui harga, status ketersediaan, atau mencoba simulasi opsi promosi listing berbayar (komponen strategi pendapatan tambahan).',
          uxPrinciple: 'One Platform, Organized Activities (Bab 3.2.4)',
          ioSummary: 'Output: Katalog terkelola terpusat',
          actionLabel: 'Kelola My Listings',
          actionRole: 'owner',
          actionRoute: 'dashboard'
        },
        {
          stepNumber: '6',
          title: 'Cek Booking Masuk',
          shortDesc: 'Lihat tanggal sewa, nama acara, dan catatan.',
          detailDesc: 'Setiap pengajuan dari Seeker masuk ke tabel Booking Management milik Owner berstatus Menunggu Konfirmasi.',
          uxPrinciple: 'Information Prioritization (Bab 3.2.5)',
          ioSummary: 'Input: Notifikasi booking masuk · Output: Antrean keputusan Owner',
          actionLabel: 'Lihat Booking Masuk',
          actionRole: 'owner',
          actionRoute: 'dashboard'
        },
        {
          stepNumber: '7',
          title: 'Decision: Terima atau Tolak?',
          isDecision: true,
          shortDesc: 'Terima → Dikonfirmasi | Tolak → Booking Ditolak.',
          detailDesc: 'Jika Owner menerima, jadwal otomatis terkunci agar tidak bentrok dengan penyewa lain. Jika menolak, status menjadi Booking Ditolak dan Seeker dapat mencari alternatif.',
          uxPrinciple: 'Conflict Prevention (Bab 3.4.1)',
          ioSummary: 'Cabang: Terima (kunci jadwal) / Tolak (bebaskan tanggal)',
          actionLabel: 'Uji Terima/Tolak Booking',
          actionRole: 'owner',
          actionRoute: 'dashboard'
        },
        {
          stepNumber: '8',
          title: 'Serah Terima & Tandai Selesai',
          shortDesc: 'Barang kembali → status Selesai & tercatat riwayat.',
          detailDesc: 'Pengambilan, pembayaran, dan pengembalian dilakukan sesuai kesepakatan kedua pihak di luar sistem (batasan MVP). Setelah barang kembali, Owner klik Tandai Selesai.',
          uxPrinciple: 'Honest MVP Scope (Bab 3.4.2)',
          ioSummary: 'Output: Tercatat di Booking History & KPI Success Rate',
          actionLabel: 'Buka Dashboard Owner',
          actionRole: 'owner',
          actionRoute: 'dashboard'
        }
      ]
    },
    admin: {
      title: 'Alur Kerja: Admin Moderasi & Evaluasi Kinerja MVP',
      subtitle: 'Menjaga kelayakan barang (bukan barang habis pakai), menangani laporan, dan memantau metrik evaluasi Bab 3.4.3.',
      steps: [
        {
          stepNumber: '1',
          title: 'Moderasi Listing Masuk',
          shortDesc: 'Pastikan barang layak pakai & bukan habis pakai.',
          detailDesc: 'Admin meninjau listing yang berstatus Menunggu Moderasi untuk memastikan hanya perlengkapan acara reusable yang tampil di katalog publik.',
          uxPrinciple: 'Quality Gatekeeping (Bab 3.1.1)',
          ioSummary: 'Input: Antrean listing · Output: Disetujui / Ditolak',
          actionLabel: 'Buka Antrean Moderasi',
          actionRole: 'admin',
          actionRoute: 'dashboard'
        },
        {
          stepNumber: '2',
          title: 'Tangani Laporan Pengguna',
          shortDesc: 'Tindak lanjuti laporan ketidaksesuaian info.',
          detailDesc: 'Jika Seeker melaporkan foto atau deskripsi tidak akurat, laporan masuk ke dashboard Admin untuk diverifikasi dan diselesaikan.',
          uxPrinciple: 'Trust & Accountability (Bab 3.4.1)',
          ioSummary: 'Input: Tiket laporan · Output: Status Ditindaklanjuti / Selesai',
          actionLabel: 'Lihat Laporan Masuk',
          actionRole: 'admin',
          actionRoute: 'dashboard'
        },
        {
          stepNumber: '3',
          title: 'Pantau Evaluasi Kinerja MVP',
          shortDesc: 'Total listing, success rate (%), waktu pencarian.',
          detailDesc: 'Menghitung KPI Bab 3.4.3 secara langsung dari data prototipe: jumlah listing aktif, total booking, persentase booking Selesai, dan rata-rata waktu pencarian.',
          uxPrinciple: 'Data-Driven Iteration (Bab 3.4.3)',
          ioSummary: 'Output: Metrik evaluasi untuk dasar iterasi pilot launch',
          actionLabel: 'Lihat Metrik Evaluasi',
          actionRole: 'admin',
          actionRoute: 'dashboard'
        }
      ]
    }
  };

  var BUSINESS_MODEL_DATA = {
    baseline: {
      initialCost: 5000000,
      monthlyOpex: 1000000,
      avgTransaction: 150000,
      feePercent: 10,
      bepTransactions: 67
    },
    revenueStreams: [
      {
        id: 'stream-fee',
        tag: 'Stream 1 · Tahap Pasca-Validasi',
        title: 'Biaya Layanan Ringan & Bertingkat (3%–5%)',
        whoPays: 'Vendor/EO atau dibagi ringan dengan Seeker (untuk transaksi terverifikasi)',
        whyBetter: 'Fee tunggal 10% di laporan awal terlalu rentan membuat pengguna pindah transaksi ke WhatsApp (bypass). Menurunkan fee ke kisaran 3%–5% atau nominal kecil hanya setelah nilai tambah sistem terbukti (booking terproteksi jadwal & reputasi) lebih realistis.',
        status: 'Simulasi di kalkulator; belum ditagih otomatis di MVP.'
      },
      {
        id: 'stream-boost',
        tag: 'Stream 2 · Monetisasi Dini Tanpa Bebani Panitia',
        title: 'Promosi Listing / Featured Slot Musim Event',
        whoPays: 'Vendor rental & EO pemilik banyak stok (opsional)',
        whyBetter: 'Listing dasar untuk himpunan/UKM tetap GRATIS agar suplai barang cepat terkumpul. Vendor komersial atau EO yang ingin barangnya tampil di sorotan teratas saat puncak acara kampus dapat membeli slot promosi mingguan (misal Rp20.000/slot).',
        status: 'Sudah disimulasikan pada form List Your Resource & kartu berlabel Sorotan.'
      },
      {
        id: 'stream-sub',
        tag: 'Stream 3 · Tahap Lanjutan (Vendor Pro)',
        title: 'Paket Langganan Vendor Pro (Opsional)',
        whoPays: 'Vendor perlengkapan & EO lokal dengan >5 aset',
        whyBetter: 'Memberi pendapatan berulang (recurring) yang lebih stabil dibanding hanya menunggu komisi per transaksi. Fitur mencakup manajemen multi-aset, kalender stok otomatis, dan bebas biaya promosi berkala (misal Rp60.000/bulan).',
        status: 'Roadmap pasca pilot launch Surabaya.'
      },
      {
        id: 'stream-partner',
        tag: 'Stream 4 · Ekosistem Lokal Surabaya',
        title: 'Kemitraan Referral Cetak Banner & Jasa Angkut',
        whoPays: 'Mitra percetakan lokal & jasa angkut Surabaya (fee referral)',
        whyBetter: 'Ketika panitia menyewa rangka banner/backdrop bekas, mereka hampir selalu tetap perlu mencetak kain visual baru atau menyewa pikap untuk panggung. Re:Event dapat menyalurkan referral tanpa membebani harga sewa rangka.',
        status: 'Tahap kemitraan lokal Surabaya.'
      }
    ],
    risks: [
      {
        title: 'Risiko Bypass Transaksi (Deal di Luar Platform)',
        detail: 'Karena pembayaran MVP masih di luar sistem, pengguna bisa bertransaksi ulang langsung lewat WhatsApp. Mitigasi: tidak menggantungkan 100% pendapatan pada komisi transaksi, melainkan lewat paket sorotan vendor, langganan alat kelola stok, dan referral ekosistem.'
      },
      {
        title: 'Risiko Suplai Awal Terbatas (Cold Start)',
        detail: 'Jika pemilik barang langsung dikenai biaya di awal, mereka enggan mengunggah barang. Mitigasi: listing dasar 100% gratis untuk organisasi mahasiswa, UKM, dan panitia kampus.'
      },
      {
        title: 'Asumsi Angka Perlu Validasi Pilot Launch',
        detail: 'Seluruh angka harga slot boost, biaya layanan, dan konversi di simulator ini adalah asumsi perancangan yang harus diuji melalui survei kesediaan membayar (willingness to pay) pada pilot launch di Surabaya.'
      }
    ],
    roadmap: [
      {
        year: '2026',
        phase: 'Initial Design & Prototipe MVP',
        items: [
          'Penyusunan arsitektur sistem, user flow, dan mockup UI/UX',
          'Prototipe web interaktif untuk menguji alur Seeker, Owner, Admin',
          'Penyempurnaan strategi monetisasi agar tidak bertumpu pada satu fee tipis'
        ]
      },
      {
        year: '2027',
        phase: 'MVP Development & Testing',
        items: [
          'Jan–Apr: Validasi kebutuhan panitia kampus & desain lanjutan',
          'Mei–Agu: Pengembangan fitur inti (registrasi, listing, filter, booking)',
          'Sep–Okt: Pengujian fungsional & usability testing bersama calon pengguna'
        ]
      },
      {
        year: '2028',
        phase: 'Improvement & Pilot Launch Surabaya',
        items: [
          'Jan–Mar: Perbaikan navigasi dan kejelasan alur berdasarkan hasil uji',
          'Apr–Jun: Pilot launch terbatas di lingkungan kampus Surabaya',
          'Evaluasi unit economics riil sebelum integrasi pembayaran atau ekspansi kota sekitar'
        ]
      }
    ]
  };

  window.REEVENT_DATA = {
    CATEGORIES: CATEGORIES,
    LOCATIONS: LOCATIONS,
    DEMO_USERS: DEMO_USERS,
    INITIAL_RESOURCES: INITIAL_RESOURCES,
    INITIAL_BOOKINGS: INITIAL_BOOKINGS,
    INITIAL_REPORTS: INITIAL_REPORTS,
    FLOW_DATA: FLOW_DATA,
    BUSINESS_MODEL_DATA: BUSINESS_MODEL_DATA
  };
})();
