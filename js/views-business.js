(function () {
  var S = window.ReEventStore;
  var esc = S.escapeHtml;

  function computeSimulation(sim) {
    var base = window.REEVENT_DATA.BUSINESS_MODEL_DATA.baseline;
    var trx = Number(sim.transactions);
    var avgVal = Number(sim.avgValue);
    var feePct = Number(sim.feePct) / 100;
    var boostSlots = Number(sim.boostSlots);
    var vendorPro = Number(sim.vendorPro);
    var referrals = Number(sim.partnerReferrals);
    var opex = Number(sim.opex);

    // Baseline model from Report Bab 4.3 (1 stream: 10% fee only)
    var baselineMonthlyRev = trx * avgVal * (base.feePercent / 100);
    var baselineMonthlyNet = baselineMonthlyRev - base.monthlyOpex;

    // Multi-stream revised model (simulation assumptions)
    var feeRev = trx * avgVal * feePct;
    var boostRev = boostSlots * 20000;
    var subRev = vendorPro * 60000;
    var refRev = referrals * 15000;

    var totalMonthlyRev = feeRev + boostRev + subRev + refRev;
    var monthlyNet = totalMonthlyRev - opex;
    var yearlyNet = monthlyNet * 12;

    var revPerTrxFee = avgVal * feePct;
    var nonTrxRev = boostRev + subRev + refRev;
    var remainingOpex = Math.max(0, opex - nonTrxRev);
    var bepTrx = revPerTrxFee > 0 ? Math.ceil(remainingOpex / revPerTrxFee) : 0;

    var paybackMonths = monthlyNet > 0 ? (base.initialCost / monthlyNet).toFixed(1) : null;

    return {
      baselineMonthlyRev: baselineMonthlyRev,
      baselineMonthlyNet: baselineMonthlyNet,
      feeRev: feeRev,
      boostRev: boostRev,
      subRev: subRev,
      refRev: refRev,
      totalMonthlyRev: totalMonthlyRev,
      monthlyNet: monthlyNet,
      yearlyNet: yearlyNet,
      bepTrx: bepTrx,
      paybackMonths: paybackMonths,
      opex: opex
    };
  }

  function renderBusinessPage(activeSection) {
    var data = window.REEVENT_DATA;
    var state = S.getState();
    var flowRole = state.ui.businessFlowRole || 'seeker';
    var flowObj = data.FLOW_DATA[flowRole] || data.FLOW_DATA.seeker;
    var stepIdx = Math.min(state.ui.businessFlowStep || 0, flowObj.steps.length - 1);
    var activeStep = flowObj.steps[stepIdx];
    var sim = state.ui.sim;
    var calc = computeSimulation(sim);
    var totalRev = Math.max(1, calc.totalMonthlyRev);

    var w1 = Math.round((calc.feeRev / totalRev) * 100);
    var w2 = Math.round((calc.boostRev / totalRev) * 100);
    var w3 = Math.round((calc.subRev / totalRev) * 100);
    var w4 = Math.max(0, 100 - w1 - w2 - w3);

    return '' +
      '<div class="explore-header">' +
        '<div class="container">' +
          '<span class="pill pill-sage" style="margin-bottom:10px;">Transparansi Desain &amp; Kelayakan Bisnis</span>' +
          '<h1>Alur UI/UX Interaktif &amp; Strategi Keuntungan RE:EVENT</h1>' +
          '<p>Menjawab 3 masukan utama: kejelasan alur UI/UX di layar, revisi sumber keuntungan agar tidak bertumpu pada margin tipis, dan transparansi batasan MVP tanpa overclaim.</p>' +
          '<div class="page-subnav">' +
            '<a href="#sec-flow" class="btn ' + (activeSection === 'flow' || !activeSection ? 'btn-primary' : 'btn-outline') + ' btn-sm">1. Alur UI/UX Interaktif</a>' +
            '<a href="#sec-revenue" class="btn ' + (activeSection === 'revenue' ? 'btn-primary' : 'btn-outline') + ' btn-sm">2. Strategi Keuntungan &amp; Simulasi BEP</a>' +
            '<a href="#sec-roadmap" class="btn ' + (activeSection === 'roadmap' ? 'btn-primary' : 'btn-outline') + ' btn-sm">3. Batasan MVP &amp; Roadmap 2026–2028</a>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<!-- SECTION 1: INTERACTIVE UX FLOW -->' +
      '<section class="section" id="sec-flow">' +
        '<div class="container">' +
          '<div class="section-head">' +
            '<div>' +
              '<h2>1. Peta Alur UI/UX Interaktif (Mudah Dibaca &amp; Diuji)</h2>' +
              '<p>Klik peran dan klik tiap langkah di bawah ini untuk melihat prinsip UX, input-output sistem, dan langsung melompat ke layar terkait.</p>' +
            '</div>' +
          '</div>' +

          '<div class="flow-board">' +
            '<div class="flow-role-tabs">' +
              '<button type="button" class="flow-role-tab ' + (flowRole === 'seeker' ? 'active' : '') + '" data-action="set-biz-flow-role" data-role="seeker">Resource Seeker (8 Langkah)</button>' +
              '<button type="button" class="flow-role-tab ' + (flowRole === 'owner' ? 'active' : '') + '" data-action="set-biz-flow-role" data-role="owner">Resource Owner (8 Langkah)</button>' +
              '<button type="button" class="flow-role-tab ' + (flowRole === 'admin' ? 'active' : '') + '" data-action="set-biz-flow-role" data-role="admin">Admin Moderasi (3 Langkah)</button>' +
            '</div>' +

            '<div style="margin-bottom:14px;">' +
              '<strong style="font-size:1.05rem;color:var(--green-dark);">' + esc(flowObj.title) + '</strong>' +
              '<div style="font-size:0.88rem;color:var(--text-muted);">' + esc(flowObj.subtitle) + '</div>' +
            '</div>' +

            '<div class="flow-steps-grid">' +
              flowObj.steps.map(function (st, idx) {
                return '' +
                  '<button type="button" class="flow-node ' + (idx === stepIdx ? 'active' : '') + ' ' + (st.isDecision ? 'decision' : '') + '" data-action="select-flow-step" data-idx="' + idx + '">' +
                    '<div class="flow-node-top">' +
                      '<span class="flow-step-badge">' + esc(st.stepNumber) + '</span>' +
                      (st.isDecision ? '<span class="pill pill-warn">Decision</span>' : '<span class="pill pill-sage">Langkah</span>') +
                    '</div>' +
                    '<h4>' + esc(st.title) + '</h4>' +
                    '<p>' + esc(st.shortDesc) + '</p>' +
                  '</button>';
              }).join('') +
            '</div>' +

            '<div class="flow-inspector">' +
              '<div class="flow-inspector-body">' +
                '<span class="flow-principle-tag">Prinsip UX: ' + esc(activeStep.uxPrinciple) + '</span>' +
                '<h3>Langkah ' + esc(activeStep.stepNumber) + ': ' + esc(activeStep.title) + '</h3>' +
                '<p>' + esc(activeStep.detailDesc) + '</p>' +
                '<div style="font-size:0.83rem;font-weight:700;color:var(--green-dark);">' + esc(activeStep.ioSummary) + '</div>' +
              '</div>' +
              '<div>' +
                '<button type="button" class="btn btn-primary btn-lg" data-action="try-flow-step" data-route="' + esc(activeStep.actionRoute) + '" data-role="' + esc(activeStep.actionRole || '') + '">' + esc(activeStep.actionLabel) + ' →</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<!-- SECTION 2: REVENUE STRATEGY & SIMULATOR -->' +
      '<section class="section section-soft" id="sec-revenue">' +
        '<div class="container">' +
          '<div class="section-head">' +
            '<div>' +
              '<h2>2. Evaluasi Model Keuntungan: Mengatasi Margin Tipis Marketplace Digital</h2>' +
              '<p>Pada laporan awal (Bab 4.3), platform hanya mengandalkan transaction fee 10% (Rp15.000/trx) sehingga butuh 67 transaksi/bulan untuk BEP dan rentan terhadap deal langsung di WhatsApp.</p>' +
            '</div>' +
          '</div>' +

          '<div class="revenue-grid">' +
            data.BUSINESS_MODEL_DATA.revenueStreams.map(function (rs) {
              return '' +
                '<div class="revenue-card">' +
                  '<span class="pill pill-sage">' + esc(rs.tag) + '</span>' +
                  '<h3>' + esc(rs.title) + '</h3>' +
                  '<p><strong>Siapa yang membayar:</strong> ' + esc(rs.whoPays) + '</p>' +
                  '<p>' + esc(rs.whyBetter) + '</p>' +
                  '<div style="font-size:0.8rem;font-weight:700;color:var(--green-dark);">Status: ' + esc(rs.status) + '</div>' +
                '</div>';
            }).join('') +
          '</div>' +

          '<div class="sim-layout">' +
            '<div class="sim-controls">' +
              '<h3 style="margin:0 0 6px;color:var(--green-dark);">Simulator Unit Economics &amp; BEP (Asumsi)</h3>' +
              '<p style="margin:0 0 18px;font-size:0.86rem;color:var(--text-muted);">Geser parameter untuk membandingkan model awal laporan vs kombinasi multi-stream.</p>' +

              '<div class="slider-field">' +
                '<div class="slider-label-row"><span>Transaksi sewa/jual per bulan</span><span id="sim-val-trx">' + sim.transactions + ' trx/bln</span></div>' +
                '<input type="range" min="10" max="120" step="5" value="' + sim.transactions + '" data-sim="transactions" />' +
              '</div>' +

              '<div class="slider-field">' +
                '<div class="slider-label-row"><span>Rata-rata nilai transaksi</span><span id="sim-val-avg">' + S.formatRupiah(sim.avgValue) + '</span></div>' +
                '<input type="range" min="50000" max="300000" step="10000" value="' + sim.avgValue + '" data-sim="avgValue" />' +
              '</div>' +

              '<div class="slider-field">' +
                '<div class="slider-label-row"><span>Biaya layanan transaksi (revisi ringan)</span><span id="sim-val-fee">' + sim.feePct + '%</span></div>' +
                '<input type="range" min="0" max="10" step="1" value="' + sim.feePct + '" data-sim="feePct" />' +
              '</div>' +

              '<div class="slider-field">' +
                '<div class="slider-label-row"><span>Slot Promosi / Sorotan Vendor (@ Rp20.000)</span><span id="sim-val-boost">' + sim.boostSlots + ' slot/bln</span></div>' +
                '<input type="range" min="0" max="40" step="1" value="' + sim.boostSlots + '" data-sim="boostSlots" />' +
              '</div>' +

              '<div class="slider-field">' +
                '<div class="slider-label-row"><span>Langganan Vendor Pro (@ Rp60.000/bln)</span><span id="sim-val-pro">' + sim.vendorPro + ' vendor</span></div>' +
                '<input type="range" min="0" max="25" step="1" value="' + sim.vendorPro + '" data-sim="vendorPro" />' +
              '</div>' +

              '<div class="slider-field">' +
                '<div class="slider-label-row"><span>Referral Cetak &amp; Angkut Lokal (@ Rp15.000)</span><span id="sim-val-ref">' + sim.partnerReferrals + ' referral/bln</span></div>' +
                '<input type="range" min="0" max="30" step="1" value="' + sim.partnerReferrals + '" data-sim="partnerReferrals" />' +
              '</div>' +

              '<div class="slider-field" style="margin-bottom:0;">' +
                '<div class="slider-label-row"><span>Biaya Operasional Bulanan (Hosting, Promo, Admin)</span><span id="sim-val-opex">' + S.formatRupiah(sim.opex) + '</span></div>' +
                '<input type="range" min="500000" max="2000000" step="100000" value="' + sim.opex + '" data-sim="opex" />' +
              '</div>' +
            '</div>' +

            '<div class="sim-results" id="sim-results-panel">' +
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
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="detail-card" style="margin-top:22px;">' +
            '<h3 style="margin:0 0 12px;color:var(--green-dark);">Risiko Bisnis &amp; Strategi Mitigasi Realistis</h3>' +
            '<div class="roadmap-grid">' +
              data.BUSINESS_MODEL_DATA.risks.map(function (rk) {
                return '<div style="background:var(--bg-soft);padding:14px;border-radius:12px;">' +
                  '<strong style="display:block;font-size:0.9rem;color:var(--green-dark);margin-bottom:6px;">' + esc(rk.title) + '</strong>' +
                  '<p style="margin:0;font-size:0.83rem;color:var(--text-muted);">' + esc(rk.detail) + '</p>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<!-- SECTION 3: MVP SCOPE & ROADMAP -->' +
      '<section class="section" id="sec-roadmap">' +
        '<div class="container">' +
          '<div class="section-head">' +
            '<div>' +
              '<h2>3. Konteks Masalah Surabaya, Batasan MVP, &amp; Roadmap (2026–2028)</h2>' +
              '<p>Merujuk langsung pada data latar belakang laporan (bukan klaim jumlah pengguna aktif Re:Event).</p>' +
            '</div>' +
          '</div>' +

          '<div class="compare-models-grid" style="margin-bottom:20px;">' +
            '<div class="detail-card" style="margin:0;">' +
              '<h3 style="margin:0 0 10px;color:var(--green-dark);">Tersedia di Prototipe MVP Ini</h3>' +
              '<ul class="terms-list" style="margin:0;">' +
                '<li>Pencarian dan filter kategori, lokasi Surabaya, tanggal, harga, &amp; kondisi</li>' +
                '<li>Perbandingan spesifikasi hingga 3 material secara berdampingan</li>' +
                '<li>Detail material lengkap dengan jadwal terkonfirmasi &amp; cek bentrok tanggal</li>' +
                '<li>Form List Your Resource dengan pratinjau langsung (Live Preview)</li>' +
                '<li>Dashboard 3 peran (Seeker, Owner, Admin Moderasi &amp; Evaluasi Kinerja)</li>' +
              '</ul>' +
            '</div>' +
            '<div class="detail-card" style="margin:0;background:var(--bg-soft);">' +
              '<h3 style="margin:0 0 10px;color:var(--green-dark);">Belum Tersedia di MVP (Tahap Lanjutan)</h3>' +
              '<ul class="terms-list" style="margin:0;">' +
                '<li>Integrasi payment gateway otomatis (pembayaran masih disepakati di luar sistem)</li>' +
                '<li>Integrasi jasa pengiriman / logistik otomatis</li>' +
                '<li>Sistem penyelesaian sengketa formal otomatis</li>' +
                '<li>Ekspansi wilayah ke luar Surabaya (Sidoarjo &amp; Malang menunggu evaluasi pilot)</li>' +
                '<li>Barang habis pakai (kertas, konsumsi, dll.) di luar cakupan platform</li>' +
              '</ul>' +
            '</div>' +
          '</div>' +

          '<div class="detail-card" style="margin-bottom:20px;background:#F7FAF7;">' +
            '<strong>Konteks Kebutuhan Wilayah Surabaya (Sumber Laporan Bab 1.1):</strong> ' +
            '<span style="color:var(--text-muted);font-size:0.9rem;">Dokumen RKPD Kota Surabaya Tahun 2025 mencatat 521 penyelenggaraan festival seni dan budaya pada 2023, serta UKM Expo ITS 2024 melibatkan 41 stan UKM untuk sekitar 5.500 mahasiswa baru. Data ini menggambarkan tingginya aktivitas acara sebagai konteks peluang, bukan jumlah pengguna yang sudah memakai Re:Event.</span>' +
          '</div>' +

          '<div class="roadmap-grid">' +
            data.BUSINESS_MODEL_DATA.roadmap.map(function (rm) {
              return '' +
                '<div class="roadmap-card">' +
                  '<span class="pill pill-dark">' + esc(rm.year) + '</span>' +
                  '<h3 style="margin:10px 0 8px;color:var(--green-dark);">' + esc(rm.phase) + '</h3>' +
                  '<ul class="terms-list" style="margin:0;">' +
                    rm.items.map(function (it) { return '<li>' + esc(it) + '</li>'; }).join('') +
                  '</ul>' +
                '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>';
  }

  window.ReEventViewsBusiness = {
    renderBusinessPage: renderBusinessPage,
    computeSimulation: computeSimulation
  };
})();
