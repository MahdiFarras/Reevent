(function () {
  var S = window.ReEventStore;
  var VP = window.ReEventViewsPublic;
  var VB = window.ReEventViewsBusiness;
  var VD = window.ReEventViewsDashboard;
  var esc = S.escapeHtml;

  var route = {
    name: 'home',
    param: null,
    section: null,
    galleryIdx: 0
  };

  var mainEl = document.getElementById('app-main');
  var desktopNavEl = document.getElementById('desktop-nav');
  var mobileNavEl = document.getElementById('mobile-nav');
  var authAreaEl = document.getElementById('header-auth-area');
  var modalRootEl = document.getElementById('modal-root');
  var toastRootEl = document.getElementById('toast-root');

  function showToast(message, isError) {
    var el = document.createElement('div');
    el.className = 'toast-item' + (isError ? ' error' : '');
    el.textContent = message;
    toastRootEl.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function closeModal() {
    modalRootEl.classList.add('hidden');
    modalRootEl.innerHTML = '';
  }

  function openModal(html, isLarge) {
    modalRootEl.innerHTML = '<div class="modal-card' + (isLarge ? ' modal-lg' : '') + '">' + html + '</div>';
    modalRootEl.classList.remove('hidden');
  }

  function navigate(name, param, section) {
    route.name = name || 'home';
    route.param = param || null;
    route.section = section || null;
    route.galleryIdx = 0;

    var hash = '#' + route.name + (route.param ? '/' + encodeURIComponent(route.param) : '');
    if (window.location.hash !== hash) {
      try { window.history.replaceState(null, '', hash); } catch (e) {}
    }

    render();
    if (route.section) {
      setTimeout(function () {
        var target = document.getElementById('sec-' + route.section);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function parseInitialHash() {
    var raw = (window.location.hash || '').replace(/^#/, '');
    if (!raw) return;
    if (raw.indexOf('sec-') === 0) {
      route.name = 'business';
      route.section = raw.replace('sec-', '');
      return;
    }
    var parts = raw.split('/');
    var valid = ['home', 'explore', 'detail', 'business', 'list-resource', 'dashboard'];
    if (valid.indexOf(parts[0]) !== -1) {
      route.name = parts[0];
      route.param = parts[1] ? decodeURIComponent(parts[1]) : null;
    }
  }

  function renderNavAndHeader() {
    var state = S.getState();
    var user = state.currentUser;
    var activeRole = user ? user.role : 'guest';

    var navItems = [
      { id: 'home', label: 'Beranda' },
      { id: 'explore', label: 'Explore' },
      { id: 'list-resource', label: 'Pasang Listing' },
      { id: 'dashboard', label: 'Dashboard' },
      { id: 'business', label: 'Tentang' }
    ];

    desktopNavEl.innerHTML = navItems.map(function (it) {
      var active = route.name === it.id || (route.name === 'detail' && it.id === 'explore');
      return '<button type="button" class="nav-link ' + (active ? 'active' : '') + '" data-action="nav" data-route="' + it.id + '">' + it.label + '</button>';
    }).join('');

    var mobileItems = [
      { id: 'home', label: 'Beranda', icon: '⌂' },
      { id: 'explore', label: 'Explore', icon: '⌕' },
      { id: 'list-resource', label: 'Listing', icon: '+' },
      { id: 'dashboard', label: 'Dashboard', icon: '☰' },
      { id: 'business', label: 'Tentang', icon: 'ⓘ' }
    ];

    mobileNavEl.innerHTML = mobileItems.map(function (it) {
      var active = route.name === it.id || (route.name === 'detail' && it.id === 'explore');
      return '<button type="button" class="mobile-nav-btn ' + (active ? 'active' : '') + '" data-action="nav" data-route="' + it.id + '"><span style="font-size:1rem;">' + it.icon + '</span><span>' + it.label + '</span></button>';
    }).join('');

    var demoBadge = document.getElementById('header-demo-badge');
    if (demoBadge) {
      var roleLabels = { guest: 'Mode: Tamu', seeker: 'Mode: Seeker', owner: 'Mode: Owner', admin: 'Mode: Admin' };
      demoBadge.textContent = roleLabels[activeRole] || 'Mode Demo';
    }

    if (user) {
      var initials = user.name.split(' ').slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
      authAreaEl.innerHTML = '<button type="button" class="user-chip" data-action="nav" data-route="dashboard">' +
        '<span class="user-avatar">' + esc(initials) + '</span>' +
        '<span>' + esc(user.name.split(' ')[0]) + '</span>' +
      '</button>';
    } else {
      authAreaEl.innerHTML = '' +
        '<button type="button" class="btn btn-outline btn-sm" data-action="open-auth-modal" data-mode="login">Login</button>' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="open-auth-modal" data-mode="register">Daftar</button>';
    }
  }

  function render() {
    renderNavAndHeader();
    if (route.name === 'home') {
      mainEl.innerHTML = VP.renderHome();
    } else if (route.name === 'explore') {
      mainEl.innerHTML = VP.renderExplore();
    } else if (route.name === 'detail') {
      mainEl.innerHTML = VP.renderDetail(route.param, route.galleryIdx);
    } else if (route.name === 'business') {
      mainEl.innerHTML = VB.renderBusinessPage(route.section);
    } else if (route.name === 'list-resource') {
      mainEl.innerHTML = VD.renderListResource(route.param);
    } else if (route.name === 'dashboard') {
      mainEl.innerHTML = VD.renderDashboard();
    } else {
      mainEl.innerHTML = VP.renderHome();
    }
  }

  /* Modals */
  function openAuthModal(mode, fromBookingDraft) {
    var isReg = mode === 'register';
    openModal(
      '<div class="modal-head">' +
        '<h3>' + (isReg ? 'Daftar Akun RE:EVENT' : 'Masuk ke RE:EVENT') + '</h3>' +
        '<button type="button" class="modal-close" data-action="close-modal">×</button>' +
      '</div>' +
      (fromBookingDraft ? '<div class="mvp-notice" style="margin:0 0 14px;"><strong>Langkah 7 User Flow:</strong> Masuk atau daftar dulu agar pengajuan booking Anda dapat dipantau di Dashboard. Tanggal dan detail acara Anda sudah disimpan otomatis.</div>' : '') +
      '<div style="background:var(--bg-soft);padding:12px;border-radius:12px;margin-bottom:16px;">' +
        '<small style="display:block;font-weight:700;color:var(--green-dark);margin-bottom:8px;">Uji Cepat 1-Klik dengan Persona Laporan:</small>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="quick-auth-role" data-role="seeker">Dinda Maharani (Seeker)</button>' +
          '<button type="button" class="btn btn-sage btn-sm" data-action="quick-auth-role" data-role="owner">Raka Pratama (Owner)</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-action="quick-auth-role" data-role="admin">Admin Moderasi</button>' +
        '</div>' +
      '</div>' +
      '<form data-form="auth">' +
        '<div class="form-field"><label>Nama Lengkap *</label><input name="name" type="text" class="form-control" placeholder="Contoh: Dinda Maharani" required /></div>' +
        '<div class="form-field"><label>Email Kampus / Organisasi *</label><input name="email" type="email" class="form-control" placeholder="nama@organisasi.ac.id" required /></div>' +
        '<div class="form-field"><label>Kata Sandi (Demo) *</label><input name="password" type="password" class="form-control" placeholder="Minimal 6 karakter" required /></div>' +
        '<div class="input-row-2">' +
          '<div class="form-field"><label>Peran</label><select name="role" class="form-control"><option value="seeker">Resource Seeker (Penyewa)</option><option value="owner">Resource Owner (Pemilik)</option></select></div>' +
          '<div class="form-field"><label>Organisasi / Panitia</label><input name="org" type="text" class="form-control" placeholder="Contoh: HIMA / UKM ITS" /></div>' +
        '</div>' +
        '<button type="submit" class="btn btn-primary btn-block">' + (isReg ? 'Daftar &amp; Lanjutkan' : 'Masuk &amp; Lanjutkan') + '</button>' +
      '</form>'
    );
  }

  function openDemoGuideModal() {
    var activeRole = S.getState().currentUser ? S.getState().currentUser.role : 'guest';
    var db = S.getDbStatus();
    openModal(
      '<div class="modal-head">' +
        '<h3>Mode Demo &amp; Panduan Cepat</h3>' +
        '<button type="button" class="modal-close" data-action="close-modal">×</button>' +
      '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;">' +
        '<span class="pill ' + (db.mode === 'supabase' ? 'pill-green' : 'pill-warn') + '">DB: ' + esc(db.message) + '</span>' +
      '</div>' +
      '<div style="background:var(--bg-soft);border:1.5px solid var(--border);border-radius:16px;padding:12px 14px;margin-bottom:14px;">' +
        '<small style="display:block;font-weight:800;color:var(--green-dark);margin-bottom:8px;">Ganti Peran 1-Klik:</small>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-sm ' + (activeRole === 'guest' ? 'btn-primary' : 'btn-outline') + '" data-action="switch-role" data-role="guest">Tamu</button>' +
          '<button type="button" class="btn btn-sm ' + (activeRole === 'seeker' ? 'btn-primary' : 'btn-outline') + '" data-action="switch-role" data-role="seeker">Seeker (Dinda)</button>' +
          '<button type="button" class="btn btn-sm ' + (activeRole === 'owner' ? 'btn-primary' : 'btn-outline') + '" data-action="switch-role" data-role="owner">Owner (Raka)</button>' +
          '<button type="button" class="btn btn-sm ' + (activeRole === 'admin' ? 'btn-primary' : 'btn-outline') + '" data-action="switch-role" data-role="admin">Admin</button>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:18px;">' +
        '<div style="border:1.5px solid var(--border);border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<div><strong style="color:var(--green-dark);">1. Cari &amp; Booking Material</strong><div style="font-size:0.82rem;color:var(--text-muted);">Filter lokasi, bandingkan, lalu ajukan booking.</div></div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="run-scenario" data-scenario="seeker">Coba →</button>' +
        '</div>' +
        '<div style="border:1.5px solid var(--border);border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<div><strong style="color:var(--green-dark);">2. Kelola Listing &amp; Booking</strong><div style="font-size:0.82rem;color:var(--text-muted);">Terima/tolak sewa atau pasang barang baru.</div></div>' +
          '<button type="button" class="btn btn-sage btn-sm" data-action="run-scenario" data-scenario="owner">Coba →</button>' +
        '</div>' +
        '<div style="border:1.5px solid var(--border);border-radius:14px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<div><strong style="color:var(--green-dark);">3. Moderasi &amp; KPI Admin</strong><div style="font-size:0.82rem;color:var(--text-muted);">Setujui listing, cek laporan &amp; metrik MVP.</div></div>' +
          '<button type="button" class="btn btn-outline btn-sm" data-action="run-scenario" data-scenario="admin">Coba →</button>' +
        '</div>' +
        '<div style="border:1.5px solid var(--border);border-radius:14px;padding:12px 14px;background:var(--bg-soft);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<div><strong style="color:var(--green-dark);">4. Alur UX &amp; Simulator Bisnis</strong><div style="font-size:0.82rem;color:var(--text-muted);">Peta alur interaktif &amp; kalkulator BEP.</div></div>' +
          '<button type="button" class="btn btn-outline btn-sm" data-action="run-scenario" data-scenario="business">Buka →</button>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-top:2px dashed var(--border);padding-top:12px;">' +
        '<small style="color:var(--text-muted);">Data demo tersimpan lokal di browser.</small>' +
        '<button type="button" class="btn btn-danger-outline btn-sm" data-action="reset-demo-data">Reset Demo</button>' +
      '</div>'
    );
  }

  function openCompareModal() {
    var state = S.getState();
    var items = state.compareIds.map(function (id) { return S.getResourceById(id); }).filter(Boolean);
    if (!items.length) {
      showToast('Pilih minimal 1 material untuk dibandingkan.', true);
      return;
    }

    openModal(
      '<div class="modal-head">' +
        '<h3>Perbandingan Material (' + items.length + '/3)</h3>' +
        '<button type="button" class="modal-close" data-action="close-modal">×</button>' +
      '</div>' +
      '<div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>Aspek</th>' + items.map(function (i) { return '<th>' + esc(i.name) + '</th>'; }).join('') + '</tr></thead>' +
        '<tbody>' +
          '<tr><td><strong>Foto</strong></td>' + items.map(function (i) { return '<td><img src="' + esc(i.images[0]) + '" alt="' + esc(i.name) + '" style="width:140px;height:88px;object-fit:cover;border-radius:8px;" /></td>'; }).join('') + '</tr>' +
          '<tr><td><strong>Tipe &amp; Harga</strong></td>' + items.map(function (i) { return '<td><strong>' + S.formatRupiah(i.price) + '</strong> ' + (i.transactionType === 'sewa' ? '/hari' : '(Jual)') + '</td>'; }).join('') + '</tr>' +
          '<tr><td><strong>Kategori</strong></td>' + items.map(function (i) { return '<td>' + esc(i.category) + '</td>'; }).join('') + '</tr>' +
          '<tr><td><strong>Kondisi</strong></td>' + items.map(function (i) { return '<td>' + esc(i.condition) + '</td>'; }).join('') + '</tr>' +
          '<tr><td><strong>Ukuran</strong></td>' + items.map(function (i) { return '<td>' + esc(i.dimensions) + '</td>'; }).join('') + '</tr>' +
          '<tr><td><strong>Lokasi Surabaya</strong></td>' + items.map(function (i) { return '<td>' + esc(i.location) + '</td>'; }).join('') + '</tr>' +
          '<tr><td><strong>Pengambilan</strong></td>' + items.map(function (i) { return '<td><small>' + esc(i.rentalTerms.pickup) + '</small></td>'; }).join('') + '</tr>' +
          '<tr><td><strong>Aksi</strong></td>' + items.map(function (i) { return '<td><button type="button" class="btn btn-primary btn-sm" data-action="open-detail" data-id="' + esc(i.id) + '">Pilih &amp; Detail</button></td>'; }).join('') + '</tr>' +
        '</tbody>' +
      '</table></div>',
      true
    );
  }

  function openContactOwnerModal(resourceId) {
    var item = S.getResourceById(resourceId);
    if (!item) return;
    openModal(
      '<div class="modal-head">' +
        '<h3>Info Koordinasi Pemilik</h3>' +
        '<button type="button" class="modal-close" data-action="close-modal">×</button>' +
      '</div>' +
      '<div style="background:var(--bg-soft);border-radius:12px;padding:14px;margin-bottom:14px;">' +
        '<strong>' + esc(item.ownerName) + '</strong><br>' +
        '<span style="font-size:0.86rem;color:var(--text-muted);">' + esc(item.ownerOrg) + ' · ' + esc(item.location) + '</span>' +
      '</div>' +
      '<p style="font-size:0.88rem;color:var(--text-muted);margin:0 0 10px;">Pada tahap MVP, pengajuan jadwal dicatat terlebih dahulu di Re:Event, lalu pengambilan barang dan pembayaran disepakati langsung antar pihak.</p>' +
      '<div class="form-field">' +
        '<label>Contoh Pesan Koordinasi (Siap Salin)</label>' +
        '<textarea class="form-control" readonly>Halo ' + esc(item.ownerName) + ', saya melihat ' + esc(item.name) + ' di Re:Event. Apakah tersedia untuk acara kami di Surabaya? Saya ingin mengonfirmasi jadwal pengambilan.</textarea>' +
      '</div>' +
      '<button type="button" class="btn btn-primary btn-block" data-action="close-modal">Mengerti</button>'
    );
  }

  function openReportModal(resourceId) {
    var item = S.getResourceById(resourceId);
    if (!item) return;
    openModal(
      '<div class="modal-head">' +
        '<h3>Laporkan Listing ke Admin</h3>' +
        '<button type="button" class="modal-close" data-action="close-modal">×</button>' +
      '</div>' +
      '<p style="margin:0 0 12px;font-size:0.86rem;color:var(--text-muted);">Listing: <strong>' + esc(item.name) + '</strong></p>' +
      '<form data-form="report" data-resource-id="' + esc(item.id) + '">' +
        '<div class="form-field">' +
          '<label>Alasan Laporan *</label>' +
          '<select name="reason" class="form-control">' +
            '<option value="Barang habis pakai / tidak layak pakai">Barang habis pakai / tidak layak pakai</option>' +
            '<option value="Foto atau kondisi tidak sesuai">Foto atau kondisi tidak sesuai</option>' +
            '<option value="Perlu kejelasan spesifikasi">Perlu kejelasan spesifikasi</option>' +
            '<option value="Harga atau lokasi meragukan">Harga atau lokasi meragukan</option>' +
          '</select>' +
        '</div>' +
        '<div class="form-field"><label>Detail Tambahan *</label><textarea name="detail" class="form-control" placeholder="Jelaskan temuan Anda untuk ditinjau Admin..." required></textarea></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Kirim Laporan ke Admin</button>' +
      '</form>'
    );
  }

  function openReviewModal(bookingId, resourceId) {
    openModal(
      '<div class="modal-head">' +
        '<h3>Beri Ulasan Transaksi Selesai</h3>' +
        '<button type="button" class="modal-close" data-action="close-modal">×</button>' +
      '</div>' +
      '<form data-form="review" data-booking-id="' + esc(bookingId) + '" data-resource-id="' + esc(resourceId) + '">' +
        '<div class="form-field">' +
          '<label>Penilaian Kondisi &amp; Koordinasi</label>' +
          '<select name="rating" class="form-control">' +
            '<option value="5">★★★★★ (5 — Sangat sesuai &amp; mudah dikoordinasikan)</option>' +
            '<option value="4">★★★★☆ (4 — Baik)</option>' +
            '<option value="3">★★★☆☆ (3 — Cukup)</option>' +
            '<option value="2">★★☆☆☆ (2 — Kurang sesuai)</option>' +
          '</select>' +
        '</div>' +
        '<div class="form-field"><label>Ulasan Singkat *</label><textarea name="comment" class="form-control" placeholder="Ceritakan kondisi material dan kemudahan pemasangan untuk panitia lain..." required></textarea></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Kirim Ulasan</button>' +
      '</form>'
    );
  }

  /* Dynamic In-Place Updaters */
  function updateBookingLiveEstimator(form) {
    var resId = form.getAttribute('data-resource-id');
    var item = S.getResourceById(resId);
    if (!item || item.transactionType !== 'sewa') return;

    var startInput = form.querySelector('[name="startDate"]');
    var endInput = form.querySelector('[name="endDate"]');
    if (!startInput || !endInput) return;

    var sVal = startInput.value;
    var eVal = endInput.value;
    var conflictBox = document.getElementById('bk-conflict-box');
    var costBox = document.getElementById('bk-cost-breakdown');
    var submitBtn = form.querySelector('button[type="submit"]');

    if (eVal && sVal && eVal < sVal) {
      conflictBox.innerHTML = '<div class="conflict-alert">Tanggal selesai tidak boleh lebih awal dari tanggal mulai.</div>';
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    var conflict = S.checkDateConflict(item.id, sVal, eVal);
    if (conflict) {
      conflictBox.innerHTML = '<div class="conflict-alert">Bentrok jadwal dengan booking terkonfirmasi (' + esc(conflict.startDate) + ' s.d. ' + esc(conflict.endDate) + '). Silakan pilih tanggal lain.</div>';
      if (submitBtn) submitBtn.disabled = true;
    } else {
      conflictBox.innerHTML = '';
      if (submitBtn) submitBtn.disabled = false;
    }

    var days = Math.max(1, S.calcDays(sVal, eVal));
    var baseTotal = item.price * days;
    costBox.innerHTML = '' +
      '<div class="cost-row"><span>' + S.formatRupiah(item.price) + ' × ' + days + ' hari</span><strong>' + S.formatRupiah(baseTotal) + '</strong></div>' +
      '<div class="cost-row total"><span>Estimasi Total</span><span>' + S.formatRupiah(baseTotal) + '</span></div>';
  }

  function updateListingLivePreview() {
    var form = document.getElementById('listing-form');
    var box = document.getElementById('listing-live-preview');
    if (!form || !box) return;
    var fd = new FormData(form);
    var previewData = {
      name: fd.get('name'),
      category: fd.get('category'),
      condition: fd.get('condition'),
      transactionType: fd.get('transactionType'),
      dimensions: fd.get('dimensions'),
      price: Number(fd.get('price')) || 0,
      location: fd.get('location'),
      image: fd.get('imageData') || 'img/backdrop-panggung.svg',
      isPromoted: fd.get('promoOption') === 'boost'
    };
    box.innerHTML = VD.renderPreviewCardHtml(previewData);
  }

  function updateSimulatorInPlace() {
    var sim = S.getState().ui.sim;
    var calc = VB.computeSimulation(sim);
    var totalRev = Math.max(1, calc.totalMonthlyRev);
    var w1 = Math.round((calc.feeRev / totalRev) * 100);
    var w2 = Math.round((calc.boostRev / totalRev) * 100);
    var w3 = Math.round((calc.subRev / totalRev) * 100);
    var w4 = Math.max(0, 100 - w1 - w2 - w3);

    var labels = {
      'sim-val-trx': sim.transactions + ' trx/bln',
      'sim-val-avg': S.formatRupiah(sim.avgValue),
      'sim-val-fee': sim.feePct + '%',
      'sim-val-boost': sim.boostSlots + ' slot/bln',
      'sim-val-pro': sim.vendorPro + ' vendor',
      'sim-val-ref': sim.partnerReferrals + ' referral/bln',
      'sim-val-opex': S.formatRupiah(sim.opex)
    };
    Object.keys(labels).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = labels[id];
    });

    var panel = document.getElementById('sim-results-panel');
    if (!panel) return;
    panel.innerHTML = '' +
      '<div class="compare-models-grid">' +
        '<div class="model-box">' +
          '<h4>Baseline Laporan (1 Stream: 10% Fee)</h4>' +
          '<div class="metric-line"><span>Pendapatan/bln</span><strong>' + S.formatRupiah(calc.baselineMonthlyRev) + '</strong></div>' +
          '<div class="metric-line"><span>Laba/Rugi Ops/bln</span><strong style="color:' + (calc.baselineMonthlyNet >= 0 ? 'var(--status-ok-text)' : 'var(--status-danger-text)') + ';">' + S.formatRupiah(calc.baselineMonthlyNet) + '</strong></div>' +
          '<div class="metric-line"><span>BEP Laporan (Opex 1 jt)</span><strong>67 trx/bln</strong></div>' +
        '</div>' +
        '<div class="model-box highlight">' +
          '<h4>Model Revisi Multi-Stream (Simulasi)</h4>' +
          '<div class="metric-line"><span>Pendapatan/bln</span><strong>' + S.formatRupiah(calc.totalMonthlyRev) + '</strong></div>' +
          '<div class="metric-line"><span>Laba/Rugi Ops/bln</span><strong style="color:' + (calc.monthlyNet >= 0 ? 'var(--status-ok-text)' : 'var(--status-danger-text)') + ';">' + S.formatRupiah(calc.monthlyNet) + '</strong></div>' +
          '<div class="metric-line"><span>Sisa BEP Transaksi</span><strong>' + calc.bepTrx + ' trx/bln</strong></div>' +
        '</div>' +
      '</div>' +
      '<div style="margin-bottom:14px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;font-weight:700;">' +
          '<span>Komposisi Pendapatan Simulasi: ' + S.formatRupiah(calc.totalMonthlyRev) + '/bln</span>' +
          '<span class="pill ' + (calc.monthlyNet >= 0 ? 'pill-green' : 'pill-warn') + '">' + (calc.monthlyNet >= 0 ? 'BEP Operasional Tercapai' : 'Belum Mencapai BEP') + '</span>' +
        '</div>' +
        '<div class="mix-bar">' +
          '<div class="mix-seg-1" style="width:' + w1 + '%" title="Biaya Layanan"></div>' +
          '<div class="mix-seg-2" style="width:' + w2 + '%" title="Boost Slot"></div>' +
          '<div class="mix-seg-3" style="width:' + w3 + '%" title="Vendor Pro"></div>' +
          '<div class="mix-seg-4" style="width:' + w4 + '%" title="Referral Lokal"></div>' +
        '</div>' +
        '<div class="mix-legend">' +
          '<span><i class="legend-dot mix-seg-1"></i>Layanan (' + S.formatRupiah(calc.feeRev) + ')</span>' +
          '<span><i class="legend-dot mix-seg-2"></i>Boost (' + S.formatRupiah(calc.boostRev) + ')</span>' +
          '<span><i class="legend-dot mix-seg-3"></i>Vendor Pro (' + S.formatRupiah(calc.subRev) + ')</span>' +
          '<span><i class="legend-dot mix-seg-4"></i>Referral (' + S.formatRupiah(calc.refRev) + ')</span>' +
        '</div>' +
      '</div>' +
      '<div class="metric-line" style="padding:10px 12px;background:var(--bg-soft);border-radius:10px;">' +
        '<span>Estimasi Pengembalian Biaya Awal MVP (Rp5.000.000)</span>' +
        '<strong>' + (calc.paybackMonths ? ('± ' + calc.paybackMonths + ' bulan (pada asumsi aktif)') : 'Belum balik modal (rugi operasional)') + '</strong>' +
      '</div>' +
      '<div class="mvp-notice" style="margin-top:14px;">' +
        '<strong>Catatan Anti-Overclaim:</strong> Angka di simulator ini adalah <em>asumsi perancangan</em> untuk menguji logika keberlanjutan bisnis, bukan klaim keuntungan pasti. Kesediaan vendor membayar slot sorotan dan paket langganan wajib diuji terlebih dahulu pada pilot launch di Surabaya.' +
      '</div>';
  }

  /* Event Delegation */
  document.addEventListener('click', function (e) {
    if (e.target === modalRootEl) {
      closeModal();
      return;
    }

    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');
    var state = S.getState();

    if (action === 'close-modal') {
      closeModal();
    } else if (action === 'nav') {
      closeModal();
      navigate(el.getAttribute('data-route'), null, el.getAttribute('data-section'));
    } else if (action === 'switch-role') {
      var role = el.getAttribute('data-role');
      S.loginAsRole(role);
      closeModal();
      showToast(role === 'guest' ? 'Beralih ke Mode Tamu.' : 'Masuk sebagai Demo ' + role.toUpperCase() + '.');
      render();
    } else if (action === 'logout') {
      S.loginAsRole('guest');
      showToast('Anda keluar ke Mode Tamu.');
      navigate('home');
    } else if (action === 'open-auth-modal') {
      openAuthModal(el.getAttribute('data-mode'), false);
    } else if (action === 'quick-auth-role') {
      var r = el.getAttribute('data-role');
      S.loginAsRole(r);
      closeModal();
      showToast('Berhasil masuk sebagai ' + S.getState().currentUser.name + '.');
      if (state.pendingBookingDraft && route.name === 'detail') {
        showToast('Draft tanggal booking Anda masih tersimpan — silakan klik Ajukan Booking.');
      }
      render();
    } else if (action === 'open-demo-guide') {
      openDemoGuideModal();
    } else if (action === 'run-scenario') {
      var sc = el.getAttribute('data-scenario');
      closeModal();
      if (sc === 'seeker') {
        S.loginAsRole('seeker');
        S.resetFilters();
        navigate('explore');
        showToast('Skenario Seeker aktif: coba filter, bandingkan, lalu ajukan booking.');
      } else if (sc === 'owner') {
        S.loginAsRole('owner');
        navigate('dashboard');
        showToast('Skenario Owner aktif: kelola booking masuk atau tambah listing baru.');
      } else if (sc === 'admin') {
        S.loginAsRole('admin');
        navigate('dashboard');
        showToast('Skenario Admin aktif: tinjau moderasi listing dan metrik evaluasi MVP.');
      } else if (sc === 'business') {
        navigate('business', null, 'flow');
      }
    } else if (action === 'reset-demo-data') {
      S.resetDemoData();
      closeModal();
      showToast('Data demo berhasil direset ke kondisi awal.');
      navigate('home');
    } else if (action === 'quick-search') {
      S.resetFilters();
      S.getState().filters.q = el.getAttribute('data-q') || '';
      S.markSearchStart();
      S.save();
      navigate('explore');
    } else if (action === 'filter-category') {
      S.resetFilters();
      S.getState().filters.categories = [el.getAttribute('data-category')];
      S.markSearchStart();
      S.save();
      navigate('explore');
    } else if (action === 'set-home-flow') {
      state.ui.homeFlowRole = el.getAttribute('data-role');
      S.save();
      render();
    } else if (action === 'set-biz-flow-role') {
      state.ui.businessFlowRole = el.getAttribute('data-role');
      state.ui.businessFlowStep = 0;
      S.save();
      render();
    } else if (action === 'select-flow-step') {
      state.ui.businessFlowStep = Number(el.getAttribute('data-idx')) || 0;
      S.save();
      render();
    } else if (action === 'try-flow-step') {
      var targetRole = el.getAttribute('data-role');
      var targetRoute = el.getAttribute('data-route') || 'home';
      if (targetRole) S.loginAsRole(targetRole);
      if (targetRoute.indexOf('detail:') === 0) {
        navigate('detail', targetRoute.split(':')[1]);
      } else {
        navigate(targetRoute);
      }
    } else if (action === 'open-detail') {
      closeModal();
      navigate('detail', el.getAttribute('data-id'));
    } else if (action === 'switch-gallery') {
      route.galleryIdx = Number(el.getAttribute('data-idx')) || 0;
      render();
    } else if (action === 'toggle-fav') {
      var added = S.toggleFavorite(el.getAttribute('data-id'));
      showToast(added ? 'Disimpan ke Favorit.' : 'Dihapus dari Favorit.');
      render();
    } else if (action === 'toggle-compare') {
      var res = S.toggleCompare(el.getAttribute('data-id'));
      if (!res.ok) showToast(res.reason, true);
      else showToast(res.count + '/3 material di daftar perbandingan.');
      render();
    } else if (action === 'clear-compare') {
      S.clearCompare();
      render();
    } else if (action === 'open-compare-modal') {
      openCompareModal();
    } else if (action === 'set-tx-filter') {
      state.filters.transactionType = el.getAttribute('data-tx');
      S.save();
      render();
    } else if (action === 'reset-filters') {
      S.resetFilters();
      render();
    } else if (action === 'remove-chip') {
      var key = el.getAttribute('data-key');
      if (key === 'q') state.filters.q = '';
      if (key === 'transactionType') state.filters.transactionType = 'all';
      if (key === 'location') state.filters.location = 'all';
      if (key === 'categories') state.filters.categories = [];
      if (key === 'conditions') state.filters.conditions = [];
      if (key === 'dates') { state.filters.dateStart = ''; state.filters.dateEnd = ''; }
      if (key === 'price') { state.filters.priceMin = ''; state.filters.priceMax = ''; }
      S.save();
      render();
    } else if (action === 'open-contact-owner') {
      openContactOwnerModal(el.getAttribute('data-id'));
    } else if (action === 'open-report-modal') {
      openReportModal(el.getAttribute('data-id'));
    } else if (action === 'open-review-modal') {
      openReviewModal(el.getAttribute('data-booking-id'), el.getAttribute('data-resource-id'));
    } else if (action === 'pick-preset-photo') {
      var imgInput = document.getElementById('lf-image-data');
      if (imgInput) imgInput.value = el.getAttribute('data-src');
      var presetBtns = document.querySelectorAll('.preset-photo-btn');
      for (var p = 0; p < presetBtns.length; p++) presetBtns[p].classList.remove('active');
      el.classList.add('active');
      updateListingLivePreview();
    } else if (action === 'set-dash-tab') {
      state.ui.dashTab = el.getAttribute('data-tab');
      S.save();
      render();
    } else if (action === 'bk-status') {
      var bkId = el.getAttribute('data-id');
      var newSt = el.getAttribute('data-status');
      S.updateBookingStatus(bkId, newSt);
      showToast('Status booking diperbarui menjadi: ' + newSt + '.');
      render();
    } else if (action === 'edit-listing') {
      navigate('list-resource', el.getAttribute('data-id'));
    } else if (action === 'toggle-promote') {
      var updated = S.togglePromoteSimulation(el.getAttribute('data-id'));
      showToast(updated && updated.isPromoted ? 'Simulasi Sorotan diaktifkan untuk listing ini.' : 'Simulasi Sorotan dinonaktifkan.');
      render();
    } else if (action === 'toggle-listing-active') {
      var toggled = S.toggleListingStatus(el.getAttribute('data-id'));
      showToast('Status listing diubah menjadi: ' + toggled.availabilityStatus + '.');
      render();
    } else if (action === 'delete-listing') {
      S.deleteListing(el.getAttribute('data-id'));
      showToast('Listing dihapus dari daftar.');
      render();
    } else if (action === 'moderate-listing') {
      var dec = el.getAttribute('data-decision');
      S.moderateListing(el.getAttribute('data-id'), dec);
      showToast(dec === 'approved' ? 'Listing disetujui dan tampil di katalog publik.' : 'Listing ditolak dari katalog.');
      render();
    } else if (action === 'resolve-report') {
      S.resolveReport(el.getAttribute('data-id'));
      showToast('Laporan ditandai selesai ditinjau.');
      render();
    }
  });

  /* Input / Change Delegation */
  document.addEventListener('input', function (e) {
    var t = e.target;
    var state = S.getState();

    if (t.id === 'explore-search-input') {
      state.filters.q = t.value;
      S.markSearchStart();
      S.save();
      render();
      var restored = document.getElementById('explore-search-input');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(restored.value.length, restored.value.length);
      }
      return;
    }

    if (t.hasAttribute('data-sim')) {
      var key = t.getAttribute('data-sim');
      state.ui.sim[key] = Number(t.value);
      S.save();
      updateSimulatorInPlace();
      return;
    }

    if (t.closest('#listing-form')) {
      updateListingLivePreview();
      return;
    }

    var bkForm = t.closest('form[data-form="booking"]');
    if (bkForm && (t.name === 'startDate' || t.name === 'endDate')) {
      updateBookingLiveEstimator(bkForm);
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    var state = S.getState();

    if (t.id === 'lf-file-input' && t.files && t.files[0]) {
      var reader = new FileReader();
      reader.onload = function (ev) {
        var imgInput = document.getElementById('lf-image-data');
        if (imgInput) imgInput.value = ev.target.result;
        updateListingLivePreview();
        showToast('Foto lokal berhasil dimuat ke pratinjau.');
      };
      reader.readAsDataURL(t.files[0]);
      return;
    }

    if (t.hasAttribute('data-filter')) {
      var fk = t.getAttribute('data-filter');
      S.markSearchStart();
      if (fk === 'category') {
        var idx = state.filters.categories.indexOf(t.value);
        if (t.checked && idx === -1) state.filters.categories.push(t.value);
        if (!t.checked && idx !== -1) state.filters.categories.splice(idx, 1);
      } else if (fk === 'condition') {
        var cidx = state.filters.conditions.indexOf(t.value);
        if (t.checked && cidx === -1) state.filters.conditions.push(t.value);
        if (!t.checked && cidx !== -1) state.filters.conditions.splice(cidx, 1);
      } else {
        state.filters[fk] = t.value;
      }
      S.save();
      render();
      return;
    }

    if (t.closest('#listing-form')) {
      updateListingLivePreview();
    }
  });

  /* Form Submissions */
  document.addEventListener('submit', function (e) {
    var form = e.target;
    var type = form.getAttribute('data-form');
    if (!type) return;
    e.preventDefault();
    var fd = new FormData(form);
    var state = S.getState();

    if (type === 'hero-search') {
      S.resetFilters();
      state.filters.q = (fd.get('q') || '').trim();
      var cat = fd.get('category');
      if (cat) state.filters.categories = [cat];
      S.markSearchStart();
      S.save();
      navigate('explore');
    } else if (type === 'auth') {
      S.loginCustom({
        name: fd.get('name'),
        email: fd.get('email'),
        role: fd.get('role'),
        org: fd.get('org')
      });
      closeModal();
      showToast('Selamat datang, ' + S.getState().currentUser.name + '!');
      render();
    } else if (type === 'booking') {
      var resId = form.getAttribute('data-resource-id');
      var payload = {
        resourceId: resId,
        startDate: fd.get('startDate'),
        endDate: fd.get('endDate') || fd.get('startDate'),
        eventName: fd.get('eventName'),
        notes: fd.get('notes')
      };

      if (!state.currentUser) {
        state.pendingBookingDraft = payload;
        S.save();
        openAuthModal('login', true);
        return;
      }

      var result = S.createBooking(payload);
      if (!result.ok) {
        showToast(result.reason, true);
        return;
      }
      showToast('Booking terkirim dengan status Menunggu Konfirmasi!');
      navigate('dashboard');
    } else if (type === 'listing') {
      var submitter = e.submitter;
      var asDraft = submitter && submitter.value === 'draft';
      var requireMod = fd.get('sendToModeration') === 'on';

      if (!state.currentUser || state.currentUser.role !== 'owner') {
        S.loginAsRole('owner');
      }

      S.saveListing({
        id: fd.get('id') || '',
        name: fd.get('name').trim(),
        category: fd.get('category'),
        condition: fd.get('condition'),
        transactionType: fd.get('transactionType'),
        dimensions: fd.get('dimensions') || 'Standar',
        price: Number(fd.get('price')) || 0,
        location: fd.get('location'),
        availableFrom: fd.get('availableFrom'),
        availableTo: fd.get('availableTo'),
        description: fd.get('description').trim(),
        usageHistory: fd.get('usageHistory').trim(),
        rentalTerms: {
          duration: fd.get('durationTerm'),
          pickup: fd.get('pickupTerm'),
          damage: fd.get('damageTerm')
        },
        images: [fd.get('imageData') || 'img/backdrop-panggung.svg'],
        isPromoted: fd.get('promoOption') === 'boost'
      }, { asDraft: asDraft, requireModeration: requireMod });

      if (asDraft) showToast('Listing disimpan sebagai Draft.');
      else if (requireMod) showToast('Listing dikirim ke antrean Moderasi Admin.');
      else showToast('Listing berhasil dipublikasikan ke katalog Explore!');

      S.getState().ui.dashTab = 'listings';
      S.save();
      navigate('dashboard');
    } else if (type === 'report') {
      S.submitReport(form.getAttribute('data-resource-id'), fd.get('reason'), fd.get('detail'));
      closeModal();
      showToast('Laporan terkirim dan masuk ke Dashboard Admin.');
    } else if (type === 'review') {
      S.addReview(
        form.getAttribute('data-resource-id'),
        form.getAttribute('data-booking-id'),
        fd.get('rating'),
        fd.get('comment')
      );
      closeModal();
      showToast('Terima kasih! Ulasan Anda telah ditambahkan.');
      render();
    } else if (type === 'profile') {
      S.updateProfile({
        name: fd.get('name'),
        org: fd.get('org'),
        location: fd.get('location'),
        contact: fd.get('contact')
      });
      showToast('Profil berhasil diperbarui.');
      render();
    }
  });

  window.addEventListener('hashchange', function () {
    parseInitialHash();
    render();
  });

  parseInitialHash();
  render();
  S.syncFromSupabase(function (connected) {
    if (connected) render();
  });
})();
