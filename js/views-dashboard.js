(function () {
  var S = window.ReEventStore;
  var UI = window.ReEventUI;
  var esc = S.escapeHtml;

  function renderListResource(editId) {
    var state = S.getState();
    var data = window.REEVENT_DATA;
    var user = state.currentUser;
    var existing = editId ? S.getResourceById(editId) : null;

    var formData = existing ? {
      id: existing.id,
      name: existing.name,
      category: existing.category,
      transactionType: existing.transactionType,
      price: existing.price,
      condition: existing.condition,
      location: existing.location,
      dimensions: existing.dimensions,
      unitsAvailable: existing.unitsAvailable,
      availableFrom: existing.availableFrom,
      availableTo: existing.availableTo,
      description: existing.description,
      usageHistory: existing.usageHistory,
      durationTerm: existing.rentalTerms.duration,
      pickupTerm: existing.rentalTerms.pickup,
      damageTerm: existing.rentalTerms.damage,
      image: existing.images[0] || 'img/backdrop-panggung.svg',
      isPromoted: existing.isPromoted
    } : {
      id: '',
      name: '',
      category: 'Backdrop',
      transactionType: 'sewa',
      price: 120000,
      condition: 'Baik',
      location: 'ITS Sukolilo, Surabaya Timur',
      dimensions: '3 × 2 m',
      unitsAvailable: 1,
      availableFrom: '2026-12-01',
      availableTo: '2027-06-30',
      description: '',
      usageHistory: '',
      durationTerm: 'Harga berlaku per hari acara (24 jam).',
      pickupTerm: 'Pengambilan & pengembalian di area Surabaya Timur sesuai kesepakatan.',
      damageTerm: 'Penyewa menjaga kelengkapan unit selama masa pemakaian.',
      image: 'img/backdrop-panggung.svg',
      isPromoted: false
    };

    var presetImages = [
      { src: 'img/backdrop-panggung.svg', label: 'Backdrop' },
      { src: 'img/banner-rollup.jpg', label: 'Banner' },
      { src: 'img/frame-foto-kayu.svg', label: 'Frame' },
      { src: 'img/panggung-modular.svg', label: 'Panggung' },
      { src: 'img/booth-meja-display.svg', label: 'Booth' },
      { src: 'img/signage-akrilik.svg', label: 'Signage' }
    ];

    var roleBanner = (!user || user.role !== 'owner') ? (
      '<div class="mvp-notice" style="margin:0 0 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">' +
        '<div><strong>Mode Demo:</strong> Anda saat ini masuk sebagai <em>' + (user ? esc(user.role) : 'Tamu') + '</em>. Anda dapat langsung mencoba form ini — untuk mengelola listing di Dashboard Owner, aktifkan mode Owner demo.</div>' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="switch-role" data-role="owner">Masuk sebagai Owner Demo (Raka)</button>' +
      '</div>'
    ) : '';

    return '' +
      '<div class="explore-header">' +
        '<div class="container">' +
          '<h1>Turn Unused Materials into Value</h1>' +
          '<p>' + (existing ? 'Perbarui informasi material Anda.' : 'Daftarkan perlengkapan acara yang masih layak pakai agar mudah ditemukan panitia di Surabaya.') + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<div class="list-layout">' +
          '<div>' +
            roleBanner +
            '<form id="listing-form" data-form="listing">' +
              '<input type="hidden" name="id" value="' + esc(formData.id) + '" />' +
              '<input type="hidden" name="imageData" id="lf-image-data" value="' + esc(formData.image) + '" />' +

              '<div class="form-section-card">' +
                '<h3>1. Informasi Material</h3>' +
                '<div class="form-field">' +
                  '<label for="lf-name">Nama Material *</label>' +
                  '<input id="lf-name" name="name" type="text" class="form-control" placeholder="Contoh: Backdrop Panggung 4×3 m Rangka Lipat" value="' + esc(formData.name) + '" required />' +
                '</div>' +
                '<div class="input-row-2">' +
                  '<div class="form-field">' +
                    '<label for="lf-cat">Kategori *</label>' +
                    '<select id="lf-cat" name="category" class="form-control">' +
                      data.CATEGORIES.map(function (c) {
                        return '<option value="' + esc(c.id) + '" ' + (formData.category === c.id ? 'selected' : '') + '>' + esc(c.name) + '</option>';
                      }).join('') +
                    '</select>' +
                  '</div>' +
                  '<div class="form-field">' +
                    '<label for="lf-cond">Kondisi Barang *</label>' +
                    '<select id="lf-cond" name="condition" class="form-control">' +
                      ['Seperti Baru', 'Baik', 'Layak Pakai'].map(function (cond) {
                        return '<option value="' + esc(cond) + '" ' + (formData.condition === cond ? 'selected' : '') + '>' + esc(cond) + '</option>';
                      }).join('') +
                    '</select>' +
                  '</div>' +
                '</div>' +
                '<div class="input-row-2">' +
                  '<div class="form-field">' +
                    '<label for="lf-tx">Mekanisme Penawaran *</label>' +
                    '<select id="lf-tx" name="transactionType" class="form-control">' +
                      '<option value="sewa" ' + (formData.transactionType === 'sewa' ? 'selected' : '') + '>Disewakan (per hari)</option>' +
                      '<option value="jual" ' + (formData.transactionType === 'jual' ? 'selected' : '') + '>Dijual Putus</option>' +
                    '</select>' +
                  '</div>' +
                  '<div class="form-field">' +
                    '<label for="lf-dim">Ukuran / Dimensi</label>' +
                    '<input id="lf-dim" name="dimensions" type="text" class="form-control" value="' + esc(formData.dimensions) + '" placeholder="Contoh: 4 × 3 m" />' +
                  '</div>' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="lf-desc">Deskripsi Material &amp; Kelengkapan *</label>' +
                  '<textarea id="lf-desc" name="description" class="form-control" placeholder="Jelaskan bahan, cara pasang, dan kelengkapan rangka..." required>' + esc(formData.description) + '</textarea>' +
                '</div>' +
                '<div class="form-field" style="margin-bottom:0;">' +
                  '<label for="lf-history">Riwayat Pemakaian Jujur</label>' +
                  '<input id="lf-history" name="usageHistory" type="text" class="form-control" value="' + esc(formData.usageHistory) + '" placeholder="Contoh: Sudah dipakai 2× seminar kampus, bersih" />' +
                '</div>' +
              '</div>' +

              '<div class="form-section-card">' +
                '<h3>2. Foto Barang</h3>' +
                '<div class="upload-zone">' +
                  '<p style="margin:0 0 10px;font-size:0.88rem;color:var(--text-muted);">Unggah foto asli dari perangkat Anda atau pilih foto contoh di bawah untuk demo cepat.</p>' +
                  '<input type="file" id="lf-file-input" accept="image/*" class="form-control" style="max-width:340px;margin:0 auto;" />' +
                  '<div class="preset-photo-row" style="justify-content:center;">' +
                    presetImages.map(function (p) {
                      return '<button type="button" class="preset-photo-btn ' + (formData.image === p.src ? 'active' : '') + '" data-action="pick-preset-photo" data-src="' + esc(p.src) + '" title="Pilih foto ' + esc(p.label) + '">' +
                        '<img src="' + esc(p.src) + '" alt="' + esc(p.label) + '" />' +
                      '</button>';
                    }).join('') +
                  '</div>' +
                '</div>' +
              '</div>' +

              '<div class="form-section-card">' +
                '<h3>3. Harga, Lokasi Surabaya, &amp; Ketentuan</h3>' +
                '<div class="input-row-2">' +
                  '<div class="form-field">' +
                    '<label for="lf-price">Harga (Rp) *</label>' +
                    '<input id="lf-price" name="price" type="number" min="5000" step="5000" class="form-control" value="' + esc(formData.price) + '" required />' +
                  '</div>' +
                  '<div class="form-field">' +
                    '<label for="lf-loc">Lokasi Surabaya *</label>' +
                    '<select id="lf-loc" name="location" class="form-control">' +
                      data.LOCATIONS.map(function (loc) {
                        return '<option value="' + esc(loc) + '" ' + (formData.location === loc ? 'selected' : '') + '>' + esc(loc) + '</option>';
                      }).join('') +
                    '</select>' +
                  '</div>' +
                '</div>' +
                '<div class="input-row-2">' +
                  '<div class="form-field">' +
                    '<label for="lf-from">Tersedia Mulai</label>' +
                    '<input id="lf-from" name="availableFrom" type="date" class="form-control" value="' + esc(formData.availableFrom) + '" />' +
                  '</div>' +
                  '<div class="form-field">' +
                    '<label for="lf-to">Tersedia Sampai</label>' +
                    '<input id="lf-to" name="availableTo" type="date" class="form-control" value="' + esc(formData.availableTo) + '" />' +
                  '</div>' +
                '</div>' +
                '<div class="form-field"><label for="lf-term-dur">Ketentuan Durasi</label><input id="lf-term-dur" name="durationTerm" type="text" class="form-control" value="' + esc(formData.durationTerm) + '" /></div>' +
                '<div class="form-field"><label for="lf-term-pick">Ketentuan Pengambilan</label><input id="lf-term-pick" name="pickupTerm" type="text" class="form-control" value="' + esc(formData.pickupTerm) + '" /></div>' +
                '<div class="form-field" style="margin-bottom:0;"><label for="lf-term-dmg">Tanggung Jawab Kerusakan</label><input id="lf-term-dmg" name="damageTerm" type="text" class="form-control" value="' + esc(formData.damageTerm) + '" /></div>' +
              '</div>' +

              '<div class="form-section-card">' +
                '<h3>4. Visibilitas Listing &amp; Simulasi Monetisasi</h3>' +
                '<label class="check-item" style="margin-bottom:8px;">' +
                  '<input type="radio" name="promoOption" value="free" ' + (!formData.isPromoted ? 'checked' : '') + ' /> ' +
                  '<span><strong>Listing Reguler — Gratis</strong> (Khusus panitia/organisasi/pemilik umum)</span>' +
                '</label>' +
                '<label class="check-item" style="margin-bottom:10px;">' +
                  '<input type="radio" name="promoOption" value="boost" ' + (formData.isPromoted ? 'checked' : '') + ' /> ' +
                  '<span><strong>Simulasi Sorotan / Boost (Rp20.000/slot — Demo Tanpa Tagihan)</strong> · Tampil prioritas di Explore</span>' +
                '</label>' +
                '<label class="check-item">' +
                  '<input type="checkbox" name="sendToModeration" /> ' +
                  '<span>Kirim lewat antrean Moderasi Admin terlebih dahulu (untuk menguji alur Admin)</span>' +
                '</label>' +
              '</div>' +

              '<div style="display:flex;gap:12px;flex-wrap:wrap;">' +
                '<button type="submit" name="submitMode" value="draft" class="btn btn-outline btn-lg">Simpan Draft</button>' +
                '<button type="submit" name="submitMode" value="publish" class="btn btn-primary btn-lg">' + (existing ? 'Simpan Perubahan' : 'Publikasikan Listing') + '</button>' +
              '</div>' +
            '</form>' +
          '</div>' +

          '<aside class="preview-sticky">' +
            '<div class="dash-card">' +
              '<h3 style="margin:0 0 10px;color:var(--green-dark);">Pratinjau Listing (Live Preview)</h3>' +
              '<p style="margin:0 0 14px;font-size:0.82rem;color:var(--text-muted);">Tampilan kartu seperti yang akan dilihat pencari material di halaman Explore.</p>' +
              '<div id="listing-live-preview">' +
                renderPreviewCardHtml(formData) +
              '</div>' +
              '<div class="mvp-notice" style="margin-top:14px;">' +
                '<strong>Tips Listing Jelas:</strong> Cantumkan foto nyata, ukuran pasti, serta lokasi kampus/kecamatan Surabaya agar panitia cepat menilai kecocokan.' +
              '</div>' +
            '</div>' +
          '</aside>' +
        '</div>' +
      '</div>';
  }

  function renderPreviewCardHtml(f) {
    var txLabel = f.transactionType === 'jual' ? 'Jual Putus' : 'Sewa';
    return '' +
      '<article class="resource-card">' +
        '<div class="resource-thumb">' +
          UI.renderImgWithFallback(f.image || 'img/backdrop-panggung.svg', f.name || 'Preview Material', f.category || 'Backdrop') +
          '<div class="thumb-badges-top">' +
            '<div class="thumb-badges-left">' +
              '<span class="pill pill-green">Tersedia</span>' +
              '<span class="pill ' + (f.transactionType === 'jual' ? 'pill-info' : 'pill-dark') + '">' + txLabel + '</span>' +
              (f.isPromoted ? '<span class="pill pill-sage">Sorotan (Simulasi)</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="resource-body">' +
          '<div class="resource-meta-top">' +
            '<span>' + esc(f.category || 'Backdrop') + '</span>' +
            '<span>Kondisi: ' + esc(f.condition || 'Baik') + '</span>' +
          '</div>' +
          '<h3 class="resource-title">' + esc(f.name || '[Nama material acara Anda]') + '</h3>' +
          '<div class="resource-specs-mini">' +
            '<span>📍 ' + esc(f.location || 'ITS Sukolilo, Surabaya Timur') + '</span>' +
            '<span>📐 ' + esc(f.dimensions || '3 × 2 m') + '</span>' +
          '</div>' +
          '<div class="resource-footer">' +
            '<div class="resource-price">' + S.formatRupiah(f.price || 0) + (f.transactionType === 'jual' ? '' : '<small>/hari</small>') + '</div>' +
            '<span class="btn btn-primary btn-sm" style="pointer-events:none;opacity:0.85;">Detail</span>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function renderBookingStepper(status) {
    var rejected = status === 'Booking Ditolak' || status === 'Dibatalkan';
    var s1 = 'done';
    var s2 = status === 'Menunggu Konfirmasi' ? 'current' : 'done';
    var s3 = rejected ? 'rejected' : (status === 'Dikonfirmasi' ? 'current' : (status === 'Selesai' ? 'done' : ''));
    var s4 = status === 'Selesai' ? 'current' : '';

    return '' +
      '<div class="booking-stepper">' +
        '<div class="bk-step ' + s1 + '">1. Diajukan</div>' +
        '<div class="bk-step ' + s2 + '">2. Menunggu</div>' +
        '<div class="bk-step ' + s3 + '">' + (rejected ? '3. ' + esc(status) : '3. Dikonfirmasi') + '</div>' +
        '<div class="bk-step ' + s4 + '">4. Selesai</div>' +
      '</div>';
  }

  function renderDashboard() {
    var state = S.getState();
    var user = state.currentUser;

    if (!user) {
      return '' +
        '<div class="container section">' +
          '<div class="detail-card" style="max-width:640px;margin:20px auto;text-align:center;padding:34px 26px;">' +
            '<span class="pill pill-sage" style="margin-bottom:10px;">One Platform, Organized Activities</span>' +
            '<h1 style="margin:0 0 10px;color:var(--green-dark);">Masuk ke Dashboard Sesuai Peran</h1>' +
            '<p style="color:var(--text-muted);margin:0 0 22px;">Pilih akun demo di bawah ini atau masuk menggunakan form login untuk mengelola listing, permintaan booking, atau moderasi platform.</p>' +
            '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-primary" data-action="switch-role" data-role="seeker">Demo Seeker (Dinda Maharani)</button>' +
              '<button type="button" class="btn btn-sage" data-action="switch-role" data-role="owner">Demo Owner (Raka Pratama)</button>' +
              '<button type="button" class="btn btn-outline" data-action="switch-role" data-role="admin">Demo Admin Moderasi</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    var role = user.role;
    var tab = state.ui.dashTab || 'overview';
    var initials = user.name.split(' ').slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();

    var menuItems = [];
    if (role === 'owner') {
      menuItems = [
        { id: 'overview', label: 'Booking Management' },
        { id: 'listings', label: 'My Listings' },
        { id: 'history', label: 'Booking History' },
        { id: 'profile', label: 'Profile Settings' }
      ];
    } else if (role === 'seeker') {
      menuItems = [
        { id: 'overview', label: 'Pengajuan & Status Booking' },
        { id: 'favorites', label: 'Favorit Saya' },
        { id: 'profile', label: 'Profile Settings' }
      ];
    } else {
      menuItems = [
        { id: 'overview', label: 'Antrean Moderasi & Laporan' },
        { id: 'metrics', label: 'Evaluasi Kinerja MVP (Bab 3.4.3)' },
        { id: 'profile', label: 'Profile Settings' }
      ];
    }

    var mainHtml = '';

    if (tab === 'profile') {
      mainHtml = renderProfileTab(user);
    } else if (role === 'owner') {
      mainHtml = renderOwnerDashboard(user, tab);
    } else if (role === 'seeker') {
      mainHtml = renderSeekerDashboard(user, tab);
    } else {
      mainHtml = renderAdminDashboard(tab);
    }

    return '' +
      '<div class="container">' +
        '<div class="dashboard-layout">' +
          '<aside class="dash-sidebar">' +
            '<div class="dash-profile">' +
              '<div class="dash-avatar-lg">' + esc(initials) + '</div>' +
              '<div>' +
                '<strong style="display:block;font-size:0.95rem;">' + esc(user.name) + '</strong>' +
                '<small style="color:var(--text-muted);display:block;">' + esc(user.org) + '</small>' +
                '<span class="pill pill-sage" style="margin-top:4px;">Peran: ' + esc(role.toUpperCase()) + '</span>' +
              '</div>' +
            '</div>' +

            '<div style="margin-bottom:14px;">' +
              '<small style="display:block;font-size:0.72rem;font-weight:700;color:var(--text-muted);margin-bottom:6px;">GANTI PERAN DEMO CEPAT:</small>' +
              '<div style="display:flex;gap:4px;">' +
                '<button type="button" class="btn btn-sm ' + (role === 'seeker' ? 'btn-primary' : 'btn-outline') + '" style="flex:1;padding:6px 4px;" data-action="switch-role" data-role="seeker">Seeker</button>' +
                '<button type="button" class="btn btn-sm ' + (role === 'owner' ? 'btn-primary' : 'btn-outline') + '" style="flex:1;padding:6px 4px;" data-action="switch-role" data-role="owner">Owner</button>' +
                '<button type="button" class="btn btn-sm ' + (role === 'admin' ? 'btn-primary' : 'btn-outline') + '" style="flex:1;padding:6px 4px;" data-action="switch-role" data-role="admin">Admin</button>' +
              '</div>' +
            '</div>' +

            '<nav class="dash-menu">' +
              menuItems.map(function (m) {
                return '<button type="button" class="dash-menu-btn ' + (tab === m.id ? 'active' : '') + '" data-action="set-dash-tab" data-tab="' + esc(m.id) + '">' + esc(m.label) + '</button>';
              }).join('') +
            '</nav>' +

            (role === 'owner' ? '<button type="button" class="btn btn-primary btn-block" style="margin-top:14px;" data-action="nav" data-route="list-resource">+ List Your Resource</button>' : '') +
            '<button type="button" class="btn btn-ghost btn-sm btn-block" style="margin-top:8px;" data-action="logout">Keluar (Mode Tamu)</button>' +
          '</aside>' +

          '<div>' + mainHtml + '</div>' +
        '</div>' +
      '</div>';
  }

  function renderOwnerDashboard(user, tab) {
    var state = S.getState();
    var myListings = state.resources.filter(function (r) { return r.ownerId === user.id; });
    var myBookings = state.bookings.filter(function (b) { return b.ownerId === user.id; });

    var activeCount = myListings.filter(function (r) { return !r.isDraft && r.availabilityStatus !== 'Nonaktif'; }).length;
    var pendingCount = myBookings.filter(function (b) { return b.status === 'Menunggu Konfirmasi'; }).length;
    var confirmedCount = myBookings.filter(function (b) { return b.status === 'Dikonfirmasi'; }).length;
    var doneCount = myBookings.filter(function (b) { return b.status === 'Selesai'; }).length;

    var kpis = '' +
      '<div style="margin-bottom:18px;">' +
        '<h1 style="margin:0 0 4px;color:var(--green-dark);font-size:1.65rem;">Halo, ' + esc(user.name) + '</h1>' +
        '<p style="margin:0;color:var(--text-muted);">Kelola listing material dan konfirmasi permintaan sewa/beli dari panitia acara di sini.</p>' +
      '</div>' +
      '<div class="kpi-grid">' +
        '<div class="kpi-card"><small>Listing Aktif</small><strong>' + activeCount + '</strong></div>' +
        '<div class="kpi-card"><small>Menunggu Konfirmasi</small><strong>' + pendingCount + '</strong></div>' +
        '<div class="kpi-card"><small>Dikonfirmasi</small><strong>' + confirmedCount + '</strong></div>' +
        '<div class="kpi-card"><small>Selesai</small><strong>' + doneCount + '</strong></div>' +
      '</div>';

    if (tab === 'listings') {
      return kpis + renderOwnerListingsCard(myListings);
    }
    if (tab === 'history') {
      return kpis + renderOwnerBookingsCard(myBookings.filter(function (b) { return b.status === 'Selesai' || b.status === 'Booking Ditolak'; }), 'Booking History');
    }
    return kpis +
      renderOwnerBookingsCard(myBookings.filter(function (b) { return b.status === 'Menunggu Konfirmasi' || b.status === 'Dikonfirmasi'; }), 'Booking Management (Permintaan Aktif)') +
      renderOwnerListingsCard(myListings);
  }

  function renderOwnerBookingsCard(bookings, title) {
    return '' +
      '<div class="dash-card">' +
        '<div class="dash-card-head"><h3>' + esc(title) + '</h3><span class="pill pill-sage">' + bookings.length + ' entri</span></div>' +
        (bookings.length ? (
          '<div class="table-wrap"><table class="data-table">' +
            '<thead><tr><th>Penyewa / Acara</th><th>Material</th><th>Tanggal</th><th>Estimasi</th><th>Status</th><th>Aksi</th></tr></thead>' +
            '<tbody>' +
              bookings.map(function (b) {
                return '<tr>' +
                  '<td><strong>' + esc(b.seekerName) + '</strong><br><small style="color:var(--text-muted);">' + esc(b.eventName) + '</small></td>' +
                  '<td>' + esc(b.resourceName) + '</td>' +
                  '<td>' + esc(b.startDate) + (b.endDate !== b.startDate ? ' s.d. ' + esc(b.endDate) : '') + '</td>' +
                  '<td><strong>' + S.formatRupiah(b.estimatedTotal) + '</strong></td>' +
                  '<td><span class="pill ' + UI.statusPillClass(b.status) + '">' + esc(b.status) + '</span></td>' +
                  '<td>' +
                    (b.status === 'Menunggu Konfirmasi' ? (
                      '<div style="display:flex;gap:6px;">' +
                        '<button type="button" class="btn btn-primary btn-sm" data-action="bk-status" data-id="' + esc(b.id) + '" data-status="Dikonfirmasi">Terima</button>' +
                        '<button type="button" class="btn btn-danger-outline btn-sm" data-action="bk-status" data-id="' + esc(b.id) + '" data-status="Booking Ditolak">Tolak</button>' +
                      '</div>'
                    ) : b.status === 'Dikonfirmasi' ? (
                      '<button type="button" class="btn btn-sage btn-sm" data-action="bk-status" data-id="' + esc(b.id) + '" data-status="Selesai">Tandai Selesai</button>'
                    ) : '<span style="color:var(--text-muted);font-size:0.8rem;">Tercatat di riwayat</span>') +
                  '</td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table></div>'
        ) : '<p style="margin:0;color:var(--text-muted);">Belum ada data booking pada kategori ini.</p>') +
      '</div>';
  }

  function renderOwnerListingsCard(listings) {
    return '' +
      '<div class="dash-card">' +
        '<div class="dash-card-head">' +
          '<h3>My Listings</h3>' +
          '<button type="button" class="btn btn-outline btn-sm" data-action="nav" data-route="list-resource">+ Tambah Listing</button>' +
        '</div>' +
        (listings.length ? (
          '<div class="table-wrap"><table class="data-table">' +
            '<thead><tr><th>Material</th><th>Harga</th><th>Status</th><th>Moderasi</th><th>Aksi</th></tr></thead>' +
            '<tbody>' +
              listings.map(function (r) {
                return '<tr>' +
                  '<td><strong>' + esc(r.name) + '</strong><br><small style="color:var(--text-muted);">' + esc(r.category) + ' · ' + esc(r.location) + (r.isPromoted ? ' · Sorotan (Simulasi)' : '') + '</small></td>' +
                  '<td>' + S.formatRupiah(r.price) + (r.transactionType === 'sewa' ? '/hari' : '') + '</td>' +
                  '<td><span class="pill ' + UI.statusPillClass(r.availabilityStatus) + '">' + esc(r.availabilityStatus) + '</span></td>' +
                  '<td><span class="pill ' + UI.statusPillClass(r.moderationStatus) + '">' + esc(r.moderationStatus) + '</span></td>' +
                  '<td>' +
                    '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                      '<button type="button" class="btn btn-outline btn-sm" data-action="edit-listing" data-id="' + esc(r.id) + '">Edit</button>' +
                      '<button type="button" class="btn btn-outline btn-sm" data-action="toggle-promote" data-id="' + esc(r.id) + '">' + (r.isPromoted ? 'Hapus Sorotan' : 'Simulasi Boost') + '</button>' +
                      '<button type="button" class="btn btn-outline btn-sm" data-action="toggle-listing-active" data-id="' + esc(r.id) + '">' + (r.availabilityStatus === 'Nonaktif' || r.isDraft ? 'Aktifkan' : 'Nonaktifkan') + '</button>' +
                      '<button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-listing" data-id="' + esc(r.id) + '">Hapus</button>' +
                    '</div>' +
                  '</td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table></div>'
        ) : '<p style="margin:0;color:var(--text-muted);">Anda belum memiliki listing. Klik "+ Tambah Listing" untuk memulai.</p>') +
      '</div>';
  }

  function renderSeekerDashboard(user, tab) {
    var state = S.getState();
    var myBookings = state.bookings.filter(function (b) { return b.seekerId === user.id; });
    var favItems = state.resources.filter(function (r) { return state.favorites.indexOf(r.id) !== -1; });

    var header = '' +
      '<div style="margin-bottom:18px;">' +
        '<h1 style="margin:0 0 4px;color:var(--green-dark);font-size:1.65rem;">Halo, ' + esc(user.name) + '</h1>' +
        '<p style="margin:0;color:var(--text-muted);">Pantau status pengajuan sewa/beli material untuk acara kepanitiaan Anda.</p>' +
      '</div>' +
      '<div class="kpi-grid">' +
        '<div class="kpi-card"><small>Total Pengajuan</small><strong>' + myBookings.length + '</strong></div>' +
        '<div class="kpi-card"><small>Menunggu Konfirmasi</small><strong>' + myBookings.filter(function (b) { return b.status === 'Menunggu Konfirmasi'; }).length + '</strong></div>' +
        '<div class="kpi-card"><small>Dikonfirmasi</small><strong>' + myBookings.filter(function (b) { return b.status === 'Dikonfirmasi'; }).length + '</strong></div>' +
        '<div class="kpi-card"><small>Material Favorit</small><strong>' + favItems.length + '</strong></div>' +
      '</div>';

    if (tab === 'favorites') {
      return header +
        '<div class="dash-card">' +
          '<div class="dash-card-head"><h3>Favorit Saya</h3><button type="button" class="btn btn-outline btn-sm" data-action="nav" data-route="explore">Cari Lagi</button></div>' +
          (favItems.length ? '<div class="resource-grid">' + favItems.map(function (i) { return UI.renderResourceCard(i, { hideCompare: true }); }).join('') + '</div>' : '<p style="color:var(--text-muted);">Belum ada material yang ditandai favorit.</p>') +
        '</div>';
    }

    return header +
      '<div class="dash-card">' +
        '<div class="dash-card-head"><h3>Status Pengajuan Booking</h3><button type="button" class="btn btn-primary btn-sm" data-action="nav" data-route="explore">+ Cari Material Acara</button></div>' +
        (myBookings.length ? myBookings.map(function (b) {
          return '' +
            '<div style="border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:14px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">' +
                '<div>' +
                  '<strong style="font-size:1rem;color:var(--green-dark);">' + esc(b.resourceName) + '</strong>' +
                  '<div style="font-size:0.85rem;color:var(--text-muted);">Acara: ' + esc(b.eventName) + ' · Pemilik: ' + esc(b.ownerName) + '</div>' +
                  '<div style="font-size:0.84rem;margin-top:4px;">Tanggal: <strong>' + esc(b.startDate) + (b.endDate !== b.startDate ? ' s.d. ' + esc(b.endDate) : '') + '</strong> · Estimasi: <strong>' + S.formatRupiah(b.estimatedTotal) + '</strong></div>' +
                '</div>' +
                '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
                  '<span class="pill ' + UI.statusPillClass(b.status) + '">' + esc(b.status) + '</span>' +
                  (b.status === 'Menunggu Konfirmasi' ? '<button type="button" class="btn btn-danger-outline btn-sm" data-action="bk-status" data-id="' + esc(b.id) + '" data-status="Dibatalkan">Batalkan</button>' : '') +
                  (b.status === 'Selesai' && !b.reviewed ? '<button type="button" class="btn btn-sage btn-sm" data-action="open-review-modal" data-booking-id="' + esc(b.id) + '" data-resource-id="' + esc(b.resourceId) + '">Beri Ulasan</button>' : '') +
                  '<button type="button" class="btn btn-outline btn-sm" data-action="open-detail" data-id="' + esc(b.resourceId) + '">Lihat Barang</button>' +
                '</div>' +
              '</div>' +
              renderBookingStepper(b.status) +
            '</div>';
        }).join('') : '<p style="color:var(--text-muted);">Anda belum mengajukan booking. Silakan jelajahi katalog di Explore Resources.</p>') +
      '</div>';
  }

  function renderAdminDashboard(tab) {
    var state = S.getState();
    var kpis = S.getKpis();
    var pendingListings = state.resources.filter(function (r) { return r.moderationStatus === 'pending'; });

    var header = '' +
      '<div style="margin-bottom:18px;">' +
        '<h1 style="margin:0 0 4px;color:var(--green-dark);font-size:1.65rem;">Dashboard Admin &amp; Evaluasi Kinerja</h1>' +
        '<p style="margin:0;color:var(--text-muted);">Moderasi kelayakan listing (bukan barang habis pakai), tangani laporan, dan pantau KPI evaluasi MVP Bab 3.4.3.</p>' +
      '</div>' +
      '<div class="kpi-grid">' +
        '<div class="kpi-card"><small>Listing Aktif</small><strong>' + kpis.activeListings + '</strong></div>' +
        '<div class="kpi-card"><small>Menunggu Moderasi</small><strong>' + kpis.pendingModeration + '</strong></div>' +
        '<div class="kpi-card"><small>Booking Success Rate</small><strong>' + kpis.successRate + '%</strong></div>' +
        '<div class="kpi-card"><small>Rata-rata Waktu Cari</small><strong>' + kpis.avgSearchSeconds + ' dtk</strong></div>' +
      '</div>';

    if (tab === 'metrics') {
      return header +
        '<div class="dash-card">' +
          '<div class="dash-card-head"><h3>Metrik Evaluasi Kinerja Sistem (Laporan Bab 3.4.3)</h3><span class="pill pill-sage">Dihitung dari data sesi lokal</span></div>' +
          '<div class="table-wrap"><table class="data-table">' +
            '<thead><tr><th>Indikator</th><th>Rumus / Sumber</th><th>Nilai Saat Ini</th></tr></thead>' +
            '<tbody>' +
              '<tr><td><strong>Jumlah Resource Terdaftar Aktif</strong></td><td>Total listing disetujui &amp; aktif di penyimpanan lokal</td><td><strong>' + kpis.activeListings + ' listing</strong></td></tr>' +
              '<tr><td><strong>Jumlah Booking Diajukan</strong></td><td>Total seluruh pengajuan booking tercatat</td><td><strong>' + kpis.totalBookings + ' booking</strong></td></tr>' +
              '<tr><td><strong>Transaksi Berhasil (Selesai)</strong></td><td>Booking berstatus Selesai</td><td><strong>' + kpis.completedBookings + ' selesai</strong></td></tr>' +
              '<tr><td><strong>Booking Success Rate (%)</strong></td><td>(Booking Selesai ÷ Total Booking) × 100%</td><td><strong>' + kpis.successRate + '%</strong></td></tr>' +
              '<tr><td><strong>Waktu Pencarian Resource</strong></td><td>Timestamp dari membuka Explore hingga membuka Detail Resource</td><td><strong>' + kpis.avgSearchSeconds + ' detik (rata-rata)</strong></td></tr>' +
            '</tbody>' +
          '</table></div>' +
          '<div class="mvp-notice"><strong>Catatan Jujur:</strong> Metrik ini mencakup data contoh awal prototipe + interaksi Anda di browser saat ini untuk memvalidasi mekanisme pengukuran saat uji coba pengguna.</div>' +
        '</div>';
    }

    return header +
      '<div class="dash-card">' +
        '<div class="dash-card-head"><h3>Antrean Moderasi Listing</h3><span class="pill pill-warn">' + pendingListings.length + ' menunggu tinjauan</span></div>' +
        (pendingListings.length ? (
          '<div class="table-wrap"><table class="data-table">' +
            '<thead><tr><th>Material</th><th>Pemilik</th><th>Kategori &amp; Harga</th><th>Aksi Moderasi</th></tr></thead>' +
            '<tbody>' +
              pendingListings.map(function (r) {
                return '<tr>' +
                  '<td><strong>' + esc(r.name) + '</strong><br><small style="color:var(--text-muted);">' + esc(r.description.slice(0, 90)) + '...</small></td>' +
                  '<td>' + esc(r.ownerName) + '<br><small style="color:var(--text-muted);">' + esc(r.location) + '</small></td>' +
                  '<td>' + esc(r.category) + ' · ' + S.formatRupiah(r.price) + '</td>' +
                  '<td><div style="display:flex;gap:6px;">' +
                    '<button type="button" class="btn btn-primary btn-sm" data-action="moderate-listing" data-id="' + esc(r.id) + '" data-decision="approved">Setujui</button>' +
                    '<button type="button" class="btn btn-danger-outline btn-sm" data-action="moderate-listing" data-id="' + esc(r.id) + '" data-decision="rejected">Tolak</button>' +
                  '</div></td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table></div>'
        ) : '<p style="margin:0;color:var(--text-muted);">Semua listing sudah ditinjau. Anda dapat menguji antrean moderasi dengan mencentang opsi moderasi saat membuat listing baru.</p>') +
      '</div>' +

      '<div class="dash-card">' +
        '<div class="dash-card-head"><h3>Laporan Pengguna</h3><span class="pill pill-sage">' + state.reports.length + ' laporan</span></div>' +
        (state.reports.length ? (
          '<div class="table-wrap"><table class="data-table">' +
            '<thead><tr><th>Listing</th><th>Alasan &amp; Detail</th><th>Status</th><th>Aksi</th></tr></thead>' +
            '<tbody>' +
              state.reports.map(function (rep) {
                return '<tr>' +
                  '<td><strong>' + esc(rep.resourceName) + '</strong><br><small style="color:var(--text-muted);">Pelapor: ' + esc(rep.reporterName) + '</small></td>' +
                  '<td><strong>' + esc(rep.reason) + '</strong><br><small style="color:var(--text-muted);">' + esc(rep.detail) + '</small></td>' +
                  '<td><span class="pill ' + UI.statusPillClass(rep.status) + '">' + esc(rep.status) + '</span></td>' +
                  '<td>' + (rep.status === 'Terbuka' ? '<button type="button" class="btn btn-sage btn-sm" data-action="resolve-report" data-id="' + esc(rep.id) + '">Tandai Selesai</button>' : '<span style="color:var(--text-muted);font-size:0.8rem;">Ditangani</span>') + '</td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table></div>'
        ) : '<p style="margin:0;color:var(--text-muted);">Belum ada laporan pengguna.</p>') +
      '</div>';
  }

  function renderProfileTab(user) {
    var locs = window.REEVENT_DATA.LOCATIONS;
    return '' +
      '<div class="dash-card">' +
        '<div class="dash-card-head"><h3>Profile Settings</h3></div>' +
        '<form data-form="profile">' +
          '<div class="input-row-2">' +
            '<div class="form-field"><label for="pf-name">Nama Lengkap</label><input id="pf-name" name="name" type="text" class="form-control" value="' + esc(user.name) + '" required /></div>' +
            '<div class="form-field"><label for="pf-org">Organisasi / Kepanitiaan / Usaha</label><input id="pf-org" name="org" type="text" class="form-control" value="' + esc(user.org) + '" required /></div>' +
          '</div>' +
          '<div class="input-row-2">' +
            '<div class="form-field"><label for="pf-loc">Area Surabaya</label><select id="pf-loc" name="location" class="form-control">' +
              locs.map(function (l) { return '<option value="' + esc(l) + '" ' + (user.location === l ? 'selected' : '') + '>' + esc(l) + '</option>'; }).join('') +
            '</select></div>' +
            '<div class="form-field"><label for="pf-contact">Kontak Koordinasi (Demo)</label><input id="pf-contact" name="contact" type="text" class="form-control" value="' + esc(user.contact || '') + '" /></div>' +
          '</div>' +
          '<button type="submit" class="btn btn-primary">Simpan Profil</button>' +
        '</form>' +
      '</div>';
  }

  window.ReEventViewsDashboard = {
    renderListResource: renderListResource,
    renderPreviewCardHtml: renderPreviewCardHtml,
    renderDashboard: renderDashboard
  };
})();
