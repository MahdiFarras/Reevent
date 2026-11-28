(function () {
  var S = window.ReEventStore;
  var esc = S.escapeHtml;

  function categoryIconSvg(categoryId) {
    var icons = {
      Backdrop: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M9 16v4M15 16v4"/></svg>',
      Banner: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="3" width="10" height="15" rx="1"/><path d="M5 21h14M12 18v3"/></svg>',
      Frame: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8"/></svg>',
      Panggung: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 14h18v5H3z"/><path d="M6 14V7h12v7"/></svg>',
      Lainnya: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h16l-1 10H5L4 9z"/><path d="M8 9V5h8v4"/></svg>'
    };
    return icons[categoryId] || icons.Lainnya;
  }

  function statusPillClass(status) {
    if (status === 'Tersedia' || status === 'Dikonfirmasi' || status === 'Selesai' || status === 'approved' || status === 'Selesai Ditinjau') return 'pill-green';
    if (status === 'Terbatas' || status === 'Menunggu Konfirmasi' || status === 'pending' || status === 'Terbuka') return 'pill-warn';
    if (status === 'Booking Ditolak' || status === 'Ditolak' || status === 'Dibatalkan' || status === 'rejected') return 'pill-danger';
    return 'pill-neutral';
  }

  function renderImgWithFallback(src, alt, category) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.classList.remove(\'hidden\');" />' +
      '<div class="thumb-fallback hidden">' + categoryIconSvg(category) + '<span>' + esc(category) + '</span></div>';
  }

  function renderResourceCard(item, options) {
    var opts = options || {};
    var state = S.getState();
    var isFav = state.favorites.indexOf(item.id) !== -1;
    var isCompared = state.compareIds.indexOf(item.id) !== -1;
    var txLabel = item.transactionType === 'jual' ? 'Jual Putus' : 'Sewa';
    var priceSuffix = item.transactionType === 'jual' ? '' : '<small>/hari</small>';

    return '' +
      '<article class="resource-card">' +
        '<div class="resource-thumb">' +
          renderImgWithFallback(item.images[0], item.name, item.category) +
          '<div class="thumb-badges-top">' +
            '<div class="thumb-badges-left">' +
              '<span class="pill ' + statusPillClass(item.availabilityStatus) + '">' + esc(item.availabilityStatus) + '</span>' +
              '<span class="pill ' + (item.transactionType === 'jual' ? 'pill-info' : 'pill-dark') + '">' + txLabel + '</span>' +
              (item.isPromoted ? '<span class="pill pill-sage">Sorotan (Simulasi)</span>' : '') +
            '</div>' +
            '<button type="button" class="fav-btn ' + (isFav ? 'active' : '') + '" data-action="toggle-fav" data-id="' + esc(item.id) + '" aria-label="Simpan Favorit" title="Simpan ke Favorit">' +
              (isFav ? '♥' : '♡') +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="resource-body">' +
          '<div class="resource-meta-top">' +
            '<span>' + esc(item.category) + '</span>' +
            '<span>Kondisi: ' + esc(item.condition) + '</span>' +
          '</div>' +
          '<h3 class="resource-title">' + esc(item.name) + '</h3>' +
          '<div class="resource-specs-mini">' +
            '<span>📍 ' + esc(item.location) + '</span>' +
            '<span>📐 ' + esc(item.dimensions) + '</span>' +
          '</div>' +
          '<div class="resource-footer">' +
            '<div class="resource-price">' + S.formatRupiah(item.price) + priceSuffix + '</div>' +
            '<div class="resource-actions-row">' +
              (!opts.hideCompare ? '<button type="button" class="compare-toggle ' + (isCompared ? 'active' : '') + '" data-action="toggle-compare" data-id="' + esc(item.id) + '">' + (isCompared ? '✓ Bandingkan' : '+ Bandingkan') + '</button>' : '') +
              '<button type="button" class="btn btn-primary btn-sm" data-action="open-detail" data-id="' + esc(item.id) + '">Detail</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function renderHome() {
    var data = window.REEVENT_DATA;
    var state = S.getState();
    var approved = state.resources.filter(function (r) {
      return r.moderationStatus === 'approved' && !r.isDraft && r.availabilityStatus !== 'Nonaktif';
    });
    var recommended = approved.slice().sort(function (a, b) {
      return (b.isPromoted ? 1 : 0) - (a.isPromoted ? 1 : 0);
    }).slice(0, 6);

    var heroSamples = approved.slice(0, 2);
    var flowRole = state.ui.homeFlowRole === 'owner' ? 'owner' : 'seeker';
    var flowObj = data.FLOW_DATA[flowRole];

    return '' +
      '<section class="hero">' +
        '<div class="container">' +
          '<div class="hero-grid">' +
            '<div>' +
              '<div class="hero-badge">Give Event Materials a Second Life · Surabaya</div>' +
              '<h1>Sewa &amp; Jual Material Acara, Bikin Event <span class="hero-highlight">Makin Praktis!</span></h1>' +
              '<p class="hero-sub">Habis acara daripada backdrop, banner, frame, dan booth cuma numpuk di sekre, yuk putar lagi bareng panitia &amp; komunitas acara se-Surabaya!</p>' +
              '<form class="hero-search" data-form="hero-search">' +
                '<input type="text" name="q" placeholder="Mau cari backdrop, roll-up banner, frame, atau booth..." value="' + esc(state.filters.q) + '" />' +
                '<select name="category" aria-label="Pilih kategori">' +
                  '<option value="">Semua Kategori</option>' +
                  data.CATEGORIES.map(function (c) {
                    return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
                  }).join('') +
                '</select>' +
                '<button type="submit" class="btn btn-primary">Cari Yuk</button>' +
              '</form>' +
              '<div class="hero-tags">' +
                '<span>Sering dicari:</span>' +
                '<button type="button" class="tag-chip" data-action="quick-search" data-q="Backdrop">Backdrop 4×3</button>' +
                '<button type="button" class="tag-chip" data-action="quick-search" data-q="Roll-Up">Roll-Up Banner</button>' +
                '<button type="button" class="tag-chip" data-action="quick-search" data-q="Photobooth">Frame Photobooth</button>' +
                '<button type="button" class="tag-chip" data-action="quick-search" data-q="Booth">Booth UKM</button>' +
              '</div>' +
            '</div>' +

            '<div class="hero-collage">' +
              heroSamples.map(function (item, idx) {
                return '' +
                  '<button type="button" class="hero-mini-card ' + (idx === 1 ? 'offset' : '') + '" data-action="open-detail" data-id="' + esc(item.id) + '">' +
                    '<div class="hero-mini-img">' + renderImgWithFallback(item.images[0], item.name, item.category) + '</div>' +
                    '<div class="hero-mini-body">' +
                      '<span class="pill ' + statusPillClass(item.availabilityStatus) + '">' + esc(item.availabilityStatus) + '</span>' +
                      '<h3>' + esc(item.name) + '</h3>' +
                      '<div class="hero-mini-price">' + S.formatRupiah(item.price) + (item.transactionType === 'sewa' ? '/hari' : ' (Jual)') + '</div>' +
                      '<div class="hero-mini-loc">📍 ' + esc(item.location) + '</div>' +
                    '</div>' +
                  '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="quickstart-grid">' +
            '<div class="quickstart-card">' +
              '<div>' +
                '<span class="pill pill-sage" style="margin-bottom:6px;">Untuk Panitia / Seeker</span>' +
                '<h3>Lagi cari perlengkapan buat acara kampus?</h3>' +
                '<p>Tinggal filter lokasi Surabaya, cek jadwal bebas bentrok, bandingin harga, lalu ajukan booking.</p>' +
              '</div>' +
              '<button type="button" class="btn btn-primary" data-action="nav" data-route="explore">Cari Material →</button>' +
            '</div>' +
            '<div class="quickstart-card alt">' +
              '<div>' +
                '<span class="pill pill-warn" style="margin-bottom:6px;">Untuk Pemilik / Owner</span>' +
                '<h3>Punya barang acara nganggur habis event?</h3>' +
                '<p>Upload foto, pasang harga sewa/jual sendiri, dan pantau permintaan masuk di satu dashboard.</p>' +
              '</div>' +
              '<button type="button" class="btn btn-sage" data-action="nav" data-route="list-resource">+ Pasang Listing</button>' +
            '</div>' +
          '</div>' +

          '<div class="value-strip">' +
            '<div class="value-step-card">' +
              '<span class="step-num-circle">1</span>' +
              '<div><h4>Cari &amp; Bandingkan</h4><p>Filter kategori, area Surabaya, tanggal acara, kondisi, dan anggaran tanpa bingung tanya banyak grup chat.</p></div>' +
            '</div>' +
            '<div class="value-step-card">' +
              '<span class="step-num-circle">2</span>' +
              '<div><h4>Cek Detail &amp; Aturan Jelas</h4><p>Riwayat pakai, jadwal terbooking, estimasi biaya, dan syarat ambil tampil transparan sebelum booking.</p></div>' +
            '</div>' +
            '<div class="value-step-card">' +
              '<span class="step-num-circle">3</span>' +
              '<div><h4>Ajukan &amp; Koordinasi</h4><p>Owner konfirmasi lewat Dashboard; serah terima &amp; pembayaran disepakati langsung (tahap MVP).</p></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head">' +
            '<div><h2>Kategori Populer</h2><p>Fokus pada perlengkapan acara yang dapat digunakan kembali (bukan barang habis pakai).</p></div>' +
            '<button type="button" class="btn btn-outline btn-sm" data-action="nav" data-route="explore">Lihat Semua Katalog →</button>' +
          '</div>' +
          '<div class="category-grid">' +
            data.CATEGORIES.map(function (c) {
              var count = approved.filter(function (r) { return r.category === c.id; }).length;
              return '' +
                '<button type="button" class="category-card" data-action="filter-category" data-category="' + esc(c.id) + '">' +
                  '<div class="category-icon">' + categoryIconSvg(c.id) + '</div>' +
                  '<strong>' + esc(c.name) + '</strong>' +
                  '<span>' + count + ' listing contoh</span>' +
                '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section section-soft">' +
        '<div class="container">' +
          '<div class="section-head">' +
            '<div><h2>Recommended Resources (Data Contoh MVP)</h2><p>Listing ilustratif area Surabaya untuk menguji pencarian, perbandingan, dan pengajuan booking.</p></div>' +
            '<button type="button" class="btn btn-outline btn-sm" data-action="nav" data-route="explore">Explore &amp; Filter →</button>' +
          '</div>' +
          '<div class="resource-grid">' +
            recommended.map(function (item) { return renderResourceCard(item); }).join('') +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head">' +
            '<div><h2>Alur Penggunaan Platform (UI/UX Flow)</h2><p>Ditampilkan jelas agar penyewa dan pemilik langsung memahami langkah penggunaan dari awal hingga selesai.</p></div>' +
            '<button type="button" class="btn btn-primary btn-sm" data-action="nav" data-route="business" data-section="flow">Buka Alur Interaktif &amp; Model Bisnis →</button>' +
          '</div>' +
          '<div class="flow-board">' +
            '<div class="flow-role-tabs">' +
              '<button type="button" class="flow-role-tab ' + (flowRole === 'seeker' ? 'active' : '') + '" data-action="set-home-flow" data-role="seeker">Alur Resource Seeker (Penyewa)</button>' +
              '<button type="button" class="flow-role-tab ' + (flowRole === 'owner' ? 'active' : '') + '" data-action="set-home-flow" data-role="owner">Alur Resource Owner (Pemilik)</button>' +
            '</div>' +
            '<div class="flow-steps-grid">' +
              flowObj.steps.slice(0, 4).map(function (st) {
                return '' +
                  '<div class="flow-node">' +
                    '<div class="flow-node-top"><span class="flow-step-badge">' + esc(st.stepNumber) + '</span><span class="pill pill-sage">Tahap Awal</span></div>' +
                    '<h4>' + esc(st.title) + '</h4>' +
                    '<p>' + esc(st.shortDesc) + '</p>' +
                  '</div>';
              }).join('') +
            '</div>' +
            '<div class="flow-steps-grid">' +
              flowObj.steps.slice(4, 8).map(function (st) {
                return '' +
                  '<div class="flow-node ' + (st.isDecision ? 'decision' : '') + '">' +
                    '<div class="flow-node-top"><span class="flow-step-badge">' + esc(st.stepNumber) + '</span><span class="pill ' + (st.isDecision ? 'pill-warn' : 'pill-green') + '">' + (st.isDecision ? 'Titik Keputusan' : 'Tahap Lanjut') + '</span></div>' +
                    '<h4>' + esc(st.title) + '</h4>' +
                    '<p>' + esc(st.shortDesc) + '</p>' +
                  '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="section" style="padding-top: 8px;">' +
        '<div class="container">' +
          '<div class="owner-cta-banner">' +
            '<div>' +
              '<h2>Punya material acara yang menganggur setelah event?</h2>' +
              '<p>Daftarkan backdrop, roll-up banner, frame photobooth, atau booth milik himpunan dan organisasi Anda. Listing dasar gratis agar perlengkapan lebih cepat termanfaatkan kembali.</p>' +
            '</div>' +
            '<button type="button" class="btn btn-sage btn-lg" data-action="nav" data-route="list-resource">+ List Your Resource</button>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  function renderExplore() {
    S.markSearchStart();
    var data = window.REEVENT_DATA;
    var state = S.getState();
    var f = state.filters;
    var results = S.getFilteredResources();

    var activeChips = [];
    if (f.q) activeChips.push({ key: 'q', label: 'Kata kunci: ' + f.q });
    if (f.transactionType !== 'all') activeChips.push({ key: 'transactionType', label: 'Tipe: ' + (f.transactionType === 'sewa' ? 'Sewa' : 'Jual') });
    if (f.location !== 'all') activeChips.push({ key: 'location', label: 'Lokasi: ' + f.location });
    if (f.categories.length) activeChips.push({ key: 'categories', label: 'Kategori: ' + f.categories.join(', ') });
    if (f.conditions.length) activeChips.push({ key: 'conditions', label: 'Kondisi: ' + f.conditions.join(', ') });
    if (f.dateStart && f.dateEnd) activeChips.push({ key: 'dates', label: 'Jadwal bebas: ' + f.dateStart + ' s.d. ' + f.dateEnd });
    if (f.priceMin || f.priceMax) activeChips.push({ key: 'price', label: 'Harga: ' + (f.priceMin || '0') + ' - ' + (f.priceMax || '∞') });

    var compareFloating = state.compareIds.length > 0 ? (
      '<div class="compare-floating-bar">' +
        '<span>' + state.compareIds.length + '/3 material dipilih untuk dibandingkan</span>' +
        '<button type="button" class="btn btn-sage btn-sm" data-action="open-compare-modal">Bandingkan Sekarang</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" style="color:#fff;" data-action="clear-compare">Reset</button>' +
      '</div>'
    ) : '';

    return '' +
      '<div class="explore-header">' +
        '<div class="container">' +
          '<h1>Find What Your Event Needs</h1>' +
          '<p>Saring perlengkapan acara yang masih layak pakai berdasarkan kategori, lokasi Surabaya, tanggal, dan anggaran.</p>' +
          '<div class="explore-search-bar">' +
            '<input type="text" id="explore-search-input" class="explore-search-input" placeholder="Cari nama barang, ukuran, atau organisasi pemilik..." value="' + esc(f.q) + '" />' +
            '<div class="tx-pills" role="group" aria-label="Tipe Transaksi">' +
              '<button type="button" class="tx-pill-btn ' + (f.transactionType === 'all' ? 'active' : '') + '" data-action="set-tx-filter" data-tx="all">Semua</button>' +
              '<button type="button" class="tx-pill-btn ' + (f.transactionType === 'sewa' ? 'active' : '') + '" data-action="set-tx-filter" data-tx="sewa">Sewa</button>' +
              '<button type="button" class="tx-pill-btn ' + (f.transactionType === 'jual' ? 'active' : '') + '" data-action="set-tx-filter" data-tx="jual">Jual</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<div class="explore-layout">' +
          '<aside class="filter-panel">' +
            '<div class="filter-panel-head">' +
              '<h3>Filter Material</h3>' +
              '<button type="button" class="link-btn" style="font-size:0.8rem;" data-action="reset-filters">Reset Filter</button>' +
            '</div>' +

            '<div class="filter-group">' +
              '<span class="filter-group-title">Kategori</span>' +
              '<div class="check-list">' +
                data.CATEGORIES.map(function (c) {
                  var checked = f.categories.indexOf(c.id) !== -1 ? 'checked' : '';
                  return '<label class="check-item"><input type="checkbox" data-filter="category" value="' + esc(c.id) + '" ' + checked + ' /> ' + esc(c.name) + '</label>';
                }).join('') +
              '</div>' +
            '</div>' +

            '<div class="filter-group">' +
              '<label for="filter-location">Lokasi Surabaya</label>' +
              '<select id="filter-location" class="form-control" data-filter="location">' +
                '<option value="all">Semua Area Surabaya</option>' +
                data.LOCATIONS.map(function (loc) {
                  return '<option value="' + esc(loc) + '" ' + (f.location === loc ? 'selected' : '') + '>' + esc(loc) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +

            '<div class="filter-group">' +
              '<span class="filter-group-title">Cek Jadwal Bebas Bentrok</span>' +
              '<div class="input-row-2">' +
                '<input type="date" class="form-control" data-filter="dateStart" value="' + esc(f.dateStart) + '" aria-label="Tanggal Mulai" />' +
                '<input type="date" class="form-control" data-filter="dateEnd" value="' + esc(f.dateEnd) + '" aria-label="Tanggal Selesai" />' +
              '</div>' +
            '</div>' +

            '<div class="filter-group">' +
              '<span class="filter-group-title">Rentang Harga (Rp)</span>' +
              '<div class="input-row-2">' +
                '<input type="number" class="form-control" placeholder="Min" data-filter="priceMin" value="' + esc(f.priceMin) + '" />' +
                '<input type="number" class="form-control" placeholder="Maks" data-filter="priceMax" value="' + esc(f.priceMax) + '" />' +
              '</div>' +
            '</div>' +

            '<div class="filter-group">' +
              '<span class="filter-group-title">Kondisi Barang</span>' +
              '<div class="check-list">' +
                ['Seperti Baru', 'Baik', 'Layak Pakai'].map(function (cond) {
                  var checked = f.conditions.indexOf(cond) !== -1 ? 'checked' : '';
                  return '<label class="check-item"><input type="checkbox" data-filter="condition" value="' + esc(cond) + '" ' + checked + ' /> ' + esc(cond) + '</label>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</aside>' +

          '<div>' +
            '<div class="explore-toolbar">' +
              '<div><strong>' + results.length + ' material ditemukan</strong> <span style="color:var(--text-muted);font-size:0.86rem;">(data contoh Surabaya)</span></div>' +
              '<div style="display:flex;align-items:center;gap:8px;">' +
                '<label for="filter-sort" style="font-size:0.84rem;font-weight:700;color:var(--text-muted);">Urutkan:</label>' +
                '<select id="filter-sort" class="form-control" style="width:auto;" data-filter="sort">' +
                  '<option value="relevant" ' + (f.sort === 'relevant' ? 'selected' : '') + '>Paling Relevan</option>' +
                  '<option value="price_asc" ' + (f.sort === 'price_asc' ? 'selected' : '') + '>Harga Terendah</option>' +
                  '<option value="price_desc" ' + (f.sort === 'price_desc' ? 'selected' : '') + '>Harga Tertinggi</option>' +
                  '<option value="newest" ' + (f.sort === 'newest' ? 'selected' : '') + '>Terbaru</option>' +
                '</select>' +
              '</div>' +
            '</div>' +

            (activeChips.length ? (
              '<div class="active-chips">' +
                activeChips.map(function (ch) {
                  return '<span class="filter-chip">' + esc(ch.label) + ' <button type="button" data-action="remove-chip" data-key="' + esc(ch.key) + '">×</button></span>';
                }).join('') +
              '</div>'
            ) : '') +

            (results.length ? (
              '<div class="resource-grid">' +
                results.map(function (item) { return renderResourceCard(item); }).join('') +
              '</div>'
            ) : (
              '<div class="detail-card" style="text-align:center;padding:42px 24px;">' +
                '<h3 style="margin:0 0 8px;color:var(--green-dark);">Belum ada material yang cocok dengan filter ini</h3>' +
                '<p style="color:var(--text-muted);margin:0 0 18px;">Coba longgarkan rentang harga, ubah tanggal, atau tampilkan semua kategori.</p>' +
                '<button type="button" class="btn btn-primary" data-action="reset-filters">Tampilkan Semua Material</button>' +
              '</div>'
            )) +
          '</div>' +
        '</div>' +
      '</div>' +
      compareFloating;
  }

  function renderDetail(resourceId, activeImageIdx) {
    S.recordSearchComplete();
    var item = S.getResourceById(resourceId);
    if (!item) {
      return '' +
        '<div class="container section">' +
          '<div class="detail-card"><h2>Material tidak ditemukan</h2><button type="button" class="btn btn-primary" data-action="nav" data-route="explore">Kembali ke Explore</button></div>' +
        '</div>';
    }

    var state = S.getState();
    var confirmedBookings = S.getConfirmedBookingsForResource(item.id);
    var draft = (state.pendingBookingDraft && state.pendingBookingDraft.resourceId === item.id) ? state.pendingBookingDraft : null;
    var startVal = draft ? draft.startDate : (state.filters.dateStart || '2026-12-22');
    var endVal = draft ? draft.endDate : (state.filters.dateEnd || '2026-12-23');
    if (endVal < startVal) endVal = startVal;
    var eventVal = draft ? draft.eventName : '';
    var notesVal = draft ? draft.notes : '';

    var days = item.transactionType === 'sewa' ? S.calcDays(startVal, endVal) : 1;
    var baseTotal = item.transactionType === 'sewa' ? item.price * days : item.price;
    var simServiceFee = Math.max(5000, Math.round(baseTotal * 0.05));
    var conflict = item.transactionType === 'sewa' ? S.checkDateConflict(item.id, startVal, endVal) : null;
    var imgIdx = Number(activeImageIdx) || 0;
    if (!item.images[imgIdx]) imgIdx = 0;

    return '' +
      '<div class="container">' +
        '<div class="detail-layout">' +
          '<div>' +
            '<div class="breadcrumb">' +
              '<button type="button" class="link-btn" data-action="nav" data-route="explore">Explore</button> <span>/</span>' +
              '<span>' + esc(item.category) + '</span> <span>/</span>' +
              '<strong>' + esc(item.name) + '</strong>' +
            '</div>' +

            '<div class="gallery-main" id="detail-gallery-main">' +
              renderImgWithFallback(item.images[imgIdx], item.name, item.category) +
            '</div>' +

            (item.images.length > 1 ? (
              '<div class="gallery-thumbs">' +
                item.images.map(function (imgSrc, i) {
                  return '<button type="button" class="gallery-thumb-btn ' + (i === imgIdx ? 'active' : '') + '" data-action="switch-gallery" data-id="' + esc(item.id) + '" data-idx="' + i + '">' +
                    renderImgWithFallback(imgSrc, item.name, item.category) +
                  '</button>';
                }).join('') +
              '</div>'
            ) : '') +

            '<div class="detail-card">' +
              '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
                '<span class="pill pill-sage">' + esc(item.category) + '</span>' +
                '<span class="pill ' + statusPillClass(item.availabilityStatus) + '">' + esc(item.availabilityStatus) + '</span>' +
                '<span class="pill ' + (item.transactionType === 'jual' ? 'pill-info' : 'pill-dark') + '">' + (item.transactionType === 'jual' ? 'Dijual Putus' : 'Disewakan') + '</span>' +
                (item.isPromoted ? '<span class="pill pill-sage">Sorotan (Simulasi)</span>' : '') +
              '</div>' +
              '<h1 style="margin:0 0 10px;font-size:1.65rem;color:var(--green-dark);">' + esc(item.name) + '</h1>' +
              '<p style="margin:0 0 10px;color:var(--text);">' + esc(item.description) + '</p>' +
              '<p style="margin:0;font-size:0.88rem;color:var(--text-muted);"><strong>Riwayat Pemakaian:</strong> ' + esc(item.usageHistory) + '</p>' +

              '<div class="detail-specs-grid">' +
                '<div class="spec-box"><small>Kondisi</small><strong>' + esc(item.condition) + '</strong></div>' +
                '<div class="spec-box"><small>Lokasi</small><strong>' + esc(item.location) + '</strong></div>' +
                '<div class="spec-box"><small>Ukuran</small><strong>' + esc(item.dimensions) + '</strong></div>' +
                '<div class="spec-box"><small>Unit Tersedia</small><strong>' + esc(item.unitsAvailable) + ' unit</strong></div>' +
              '</div>' +
            '</div>' +

            '<div class="detail-card">' +
              '<h3 style="margin:0 0 8px;color:var(--green-dark);">Ketentuan ' + (item.transactionType === 'jual' ? 'Pembelian' : 'Sewa') + ' (Clarity Before Commitment)</h3>' +
              '<ul class="terms-list">' +
                '<li><strong>Durasi &amp; Ketentuan:</strong> ' + esc(item.rentalTerms.duration) + '</li>' +
                '<li><strong>Pengambilan &amp; Pengembalian:</strong> ' + esc(item.rentalTerms.pickup) + '</li>' +
                '<li><strong>Tanggung Jawab Kerusakan:</strong> ' + esc(item.rentalTerms.damage) + '</li>' +
              '</ul>' +

              '<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);">' +
                '<strong style="font-size:0.86rem;color:var(--green-dark);">Jadwal Sudah Dikonfirmasi (Hindari Bentrok):</strong>' +
                '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">' +
                  (confirmedBookings.length ? confirmedBookings.map(function (b) {
                    return '<span class="pill pill-warn">' + esc(b.startDate) + ' s.d. ' + esc(b.endDate) + ' (' + esc(b.eventName) + ')</span>';
                  }).join('') : '<span class="pill pill-green">Belum ada jadwal terkunci</span>') +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="detail-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;">' +
                '<h3 style="margin:0;color:var(--green-dark);">Ulasan Pengguna (' + item.reviews.length + ')</h3>' +
                '<button type="button" class="link-btn" style="font-size:0.84rem;" data-action="open-report-modal" data-id="' + esc(item.id) + '">⚑ Laporkan Listing</button>' +
              '</div>' +
              (item.reviews.length ? item.reviews.map(function (rev) {
                return '<div style="padding:12px 0;border-top:1px solid var(--bg-soft);">' +
                  '<div style="display:flex;justify-content:space-between;font-size:0.84rem;"><strong>' + esc(rev.author) + '</strong><span>' + '★'.repeat(rev.rating) + ' · ' + esc(rev.date) + '</span></div>' +
                  '<p style="margin:4px 0 0;font-size:0.88rem;color:var(--text-muted);">' + esc(rev.comment) + '</p>' +
                '</div>';
              }).join('') : '<p style="margin:0;font-size:0.88rem;color:var(--text-muted);">Belum ada ulasan untuk material ini. Ulasan dapat ditambahkan setelah transaksi berstatus Selesai.</p>') +
            '</div>' +
          '</div>' +

          '<aside>' +
            '<div class="booking-panel">' +
              '<div class="booking-price-head">' +
                '<div><strong>' + S.formatRupiah(item.price) + '</strong> <span style="color:var(--text-muted);font-size:0.86rem;">' + (item.transactionType === 'sewa' ? '/ hari' : '(jual putus)') + '</span></div>' +
                '<span class="pill ' + statusPillClass(item.availabilityStatus) + '">' + esc(item.availabilityStatus) + '</span>' +
              '</div>' +

              '<form data-form="booking" data-resource-id="' + esc(item.id) + '">' +
                (item.transactionType === 'sewa' ? (
                  '<div class="input-row-2" style="margin-bottom:12px;">' +
                    '<div class="form-field" style="margin:0;"><label for="bk-start">Tanggal Mulai</label><input id="bk-start" name="startDate" type="date" class="form-control" value="' + esc(startVal) + '" required /></div>' +
                    '<div class="form-field" style="margin:0;"><label for="bk-end">Tanggal Selesai</label><input id="bk-end" name="endDate" type="date" class="form-control" value="' + esc(endVal) + '" required /></div>' +
                  '</div>'
                ) : (
                  '<div class="form-field"><label for="bk-start">Rencana Tanggal Pengambilan</label><input id="bk-start" name="startDate" type="date" class="form-control" value="' + esc(startVal) + '" required /></div>'
                )) +

                '<div id="bk-conflict-box">' +
                  (conflict ? '<div class="conflict-alert">Bentrok jadwal dengan booking terkonfirmasi (' + esc(conflict.startDate) + ' s.d. ' + esc(conflict.endDate) + '). Silakan pilih tanggal lain.</div>' : '') +
                '</div>' +

                '<div class="form-field">' +
                  '<label for="bk-event">Nama Acara / Kepanitiaan</label>' +
                  '<input id="bk-event" name="eventName" type="text" class="form-control" placeholder="Contoh: Seminar Nasional HIMA" value="' + esc(eventVal) + '" required />' +
                '</div>' +

                '<div class="form-field">' +
                  '<label for="bk-notes">Catatan untuk Pemilik</label>' +
                  '<textarea id="bk-notes" name="notes" class="form-control" placeholder="Contoh: Rencana ambil H-1 sore, perlu info ukuran bagasi...">' + esc(notesVal) + '</textarea>' +
                '</div>' +

                '<div class="cost-breakdown" id="bk-cost-breakdown">' +
                  '<div class="cost-row"><span>' + (item.transactionType === 'sewa' ? S.formatRupiah(item.price) + ' × ' + days + ' hari' : 'Harga Beli') + '</span><strong>' + S.formatRupiah(baseTotal) + '</strong></div>' +
                  '<div class="cost-row"><span>Simulasi biaya layanan (5%, tahap lanjutan)</span><span>' + S.formatRupiah(simServiceFee) + ' (belum ditagih di MVP)</span></div>' +
                  '<div class="cost-row total"><span>Total Estimasi ke Pemilik (MVP)</span><span>' + S.formatRupiah(baseTotal) + '</span></div>' +
                '</div>' +

                '<button type="submit" class="btn btn-primary btn-lg btn-block" ' + (conflict ? 'disabled' : '') + '>Ajukan Booking</button>' +
              '</form>' +

              '<div class="mvp-notice">' +
                '<strong>Batasan Tahap MVP:</strong> Pengajuan ini mengirim permintaan ke Dashboard Pemilik (status <em>Menunggu Konfirmasi</em>). Pembayaran otomatis &amp; pengiriman belum tersedia; kesepakatan dilakukan langsung setelah dikonfirmasi.' +
              '</div>' +

              '<div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
                '<div>' +
                  '<strong style="display:block;font-size:0.92rem;">' + esc(item.ownerName) + '</strong>' +
                  '<small style="color:var(--text-muted);">' + esc(item.ownerOrg) + '</small>' +
                '</div>' +
                '<button type="button" class="btn btn-outline btn-sm" data-action="open-contact-owner" data-id="' + esc(item.id) + '">Info Koordinasi</button>' +
              '</div>' +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</div>';
  }

  window.ReEventUI = {
    categoryIconSvg: categoryIconSvg,
    statusPillClass: statusPillClass,
    renderImgWithFallback: renderImgWithFallback,
    renderResourceCard: renderResourceCard
  };

  window.ReEventViewsPublic = {
    renderHome: renderHome,
    renderExplore: renderExplore,
    renderDetail: renderDetail
  };
})();
