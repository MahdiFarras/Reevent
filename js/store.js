(function () {
  var STORAGE_KEY = 'reevent_mvp_v1';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(amount) {
    var num = Number(amount) || 0;
    return 'Rp' + num.toLocaleString('id-ID');
  }

  function calcDays(startStr, endStr) {
    if (!startStr || !endStr) return 1;
    var s = new Date(startStr + 'T00:00:00');
    var e = new Date(endStr + 'T00:00:00');
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return 1;
    var diff = Math.round((e - s) / 86400000) + 1;
    return diff > 0 ? diff : 0;
  }

  function datesOverlap(aStart, aEnd, bStart, bEnd) {
    if (!aStart || !aEnd || !bStart || !bEnd) return false;
    return aStart <= bEnd && bStart <= aEnd;
  }

  function defaultFilters() {
    return {
      q: '',
      categories: [],
      transactionType: 'all',
      location: 'all',
      conditions: [],
      dateStart: '',
      dateEnd: '',
      priceMin: '',
      priceMax: '',
      sort: 'relevant'
    };
  }

  function createInitialState() {
    var data = window.REEVENT_DATA;
    return {
      currentUser: null, // null = Tamu (Guest)
      resources: deepClone(data.INITIAL_RESOURCES),
      bookings: deepClone(data.INITIAL_BOOKINGS),
      reports: deepClone(data.INITIAL_REPORTS),
      favorites: ['res-1', 'res-5'],
      compareIds: [],
      filters: defaultFilters(),
      searchStartTs: null,
      metrics: {
        searchDurations: [18, 24, 15] // detik ilustratif awal uji coba
      },
      pendingBookingDraft: null,
      ui: {
        homeFlowRole: 'seeker',
        businessFlowRole: 'seeker',
        businessFlowStep: 0,
        dashTab: 'overview',
        sim: {
          transactions: 50,
          avgValue: 150000,
          feePct: 5,
          boostSlots: 15,
          vendorPro: 8,
          partnerReferrals: 10,
          opex: 1000000
        }
      }
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.resources)) return createInitialState();
      return parsed;
    } catch (e) {
      return createInitialState();
    }
  }

  var state = loadState();
  var dbStatus = {
    mode: 'local', // 'supabase' | 'local'
    message: 'Lokal Browser (isi anonKey Supabase untuk sinkronisasi cloud)'
  };

  function getSbConfig() {
    var cfg = window.REEVENT_SUPABASE || {};
    return {
      url: (cfg.url || '').replace(/\/+$/, ''),
      anonKey: (cfg.anonKey || '').trim()
    };
  }

  function sbEnabled() {
    var cfg = getSbConfig();
    return Boolean(cfg.url && cfg.anonKey);
  }

  function sbFetch(path, options) {
    var cfg = getSbConfig();
    if (!cfg.url || !cfg.anonKey) return Promise.resolve(null);
    var opts = options || {};
    var baseHeaders = {
      'apikey': cfg.anonKey,
      'Content-Type': 'application/json'
    };
    if (cfg.anonKey.indexOf('eyJ') === 0) {
      baseHeaders['Authorization'] = 'Bearer ' + cfg.anonKey;
    }
    var headers = Object.assign(baseHeaders, opts.headers || {});
    return fetch(cfg.url + '/rest/v1/' + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      if (res.status === 204) return null;
      return res.json();
    });
  }

  function resourceToRow(r) {
    return {
      id: r.id,
      name: r.name,
      category: r.category,
      transaction_type: r.transactionType,
      price: Number(r.price) || 0,
      condition: r.condition,
      location: r.location,
      dimensions: r.dimensions || 'Standar',
      units_available: Number(r.unitsAvailable) || 1,
      availability_status: r.availabilityStatus || 'Tersedia',
      available_from: r.availableFrom || null,
      available_to: r.availableTo || null,
      owner_id: r.ownerId,
      owner_name: r.ownerName,
      owner_org: r.ownerOrg || '',
      is_promoted: Boolean(r.isPromoted),
      moderation_status: r.moderationStatus || 'approved',
      is_draft: Boolean(r.isDraft),
      description: r.description || '',
      usage_history: r.usageHistory || '',
      rental_terms: r.rentalTerms || {},
      images: r.images || []
    };
  }

  function rowToResource(row, reviewsList) {
    var terms = row.rental_terms || {};
    var imgs = Array.isArray(row.images) && row.images.length ? row.images : ['img/backdrop-panggung.svg'];
    return {
      id: row.id,
      name: row.name,
      category: row.category,
      transactionType: row.transaction_type || 'sewa',
      price: Number(row.price) || 0,
      condition: row.condition || 'Baik',
      location: row.location || 'Surabaya',
      dimensions: row.dimensions || 'Standar',
      unitsAvailable: Number(row.units_available) || 1,
      availabilityStatus: row.availability_status || 'Tersedia',
      availableFrom: row.available_from || '2026-11-28',
      availableTo: row.available_to || '2027-06-30',
      ownerId: row.owner_id,
      ownerName: row.owner_name,
      ownerOrg: row.owner_org || '',
      isPromoted: Boolean(row.is_promoted),
      moderationStatus: row.moderation_status || 'approved',
      isDraft: Boolean(row.is_draft),
      description: row.description || '',
      usageHistory: row.usage_history || '',
      rentalTerms: {
        duration: terms.duration || 'Sesuai kesepakatan.',
        pickup: terms.pickup || 'Pengambilan di Surabaya.',
        damage: terms.damage || 'Tanggung jawab penyewa.'
      },
      images: imgs,
      reviews: reviewsList || [],
      createdAt: (row.created_at || '').slice(0, 10)
    };
  }

  function bookingToRow(b) {
    return {
      id: b.id,
      resource_id: b.resourceId,
      resource_name: b.resourceName,
      transaction_type: b.transactionType || 'sewa',
      owner_id: b.ownerId,
      owner_name: b.ownerName,
      seeker_id: b.seekerId,
      seeker_name: b.seekerName,
      seeker_org: b.seekerOrg || '',
      event_name: b.eventName,
      start_date: b.startDate,
      end_date: b.endDate,
      days: Number(b.days) || 1,
      unit_price: Number(b.unitPrice) || 0,
      estimated_total: Number(b.estimatedTotal) || 0,
      notes: b.notes || '',
      status: b.status || 'Menunggu Konfirmasi',
      reviewed: Boolean(b.reviewed),
      created_at: b.createdAt || new Date().toISOString().slice(0, 10)
    };
  }

  function rowToBooking(row) {
    return {
      id: row.id,
      resourceId: row.resource_id,
      resourceName: row.resource_name,
      transactionType: row.transaction_type || 'sewa',
      ownerId: row.owner_id,
      ownerName: row.owner_name,
      seekerId: row.seeker_id,
      seekerName: row.seeker_name,
      seekerOrg: row.seeker_org || '',
      eventName: row.event_name,
      startDate: row.start_date,
      endDate: row.end_date,
      days: Number(row.days) || 1,
      unitPrice: Number(row.unit_price) || 0,
      estimatedTotal: Number(row.estimated_total) || 0,
      notes: row.notes || '',
      status: row.status || 'Menunggu Konfirmasi',
      reviewed: Boolean(row.reviewed),
      createdAt: row.created_at || ''
    };
  }

  function reportToRow(rep) {
    return {
      id: rep.id,
      resource_id: rep.resourceId,
      resource_name: rep.resourceName,
      reporter_name: rep.reporterName,
      reason: rep.reason,
      detail: rep.detail,
      status: rep.status || 'Terbuka',
      created_at: rep.createdAt || new Date().toISOString().slice(0, 10)
    };
  }

  function rowToReport(row) {
    return {
      id: row.id,
      resourceId: row.resource_id,
      resourceName: row.resource_name,
      reporterName: row.reporter_name,
      reason: row.reason,
      detail: row.detail,
      status: row.status || 'Terbuka',
      createdAt: row.created_at || ''
    };
  }

  function syncFromSupabase(onDone) {
    if (!sbEnabled()) {
      dbStatus = { mode: 'local', message: 'Lokal Browser (belum isi anonKey Supabase)' };
      if (typeof onDone === 'function') onDone(false);
      return Promise.resolve(false);
    }

    return Promise.all([
      sbFetch('resources?select=*&order=created_at.desc'),
      sbFetch('bookings?select=*&order=created_at.desc'),
      sbFetch('reviews?select=*&order=created_at.desc'),
      sbFetch('reports?select=*&order=created_at.desc')
    ]).then(function (results) {
      var resRows = results[0] || [];
      var bkRows = results[1] || [];
      var revRows = results[2] || [];
      var repRows = results[3] || [];

      var revMap = {};
      revRows.forEach(function (rv) {
        if (!revMap[rv.resource_id]) revMap[rv.resource_id] = [];
        revMap[rv.resource_id].push({
          id: rv.id,
          author: rv.author,
          rating: Number(rv.rating) || 5,
          date: rv.date || '',
          comment: rv.comment
        });
      });

      if (resRows.length > 0) {
        state.resources = resRows.map(function (row) { return rowToResource(row, revMap[row.id] || []); });
      }
      state.bookings = bkRows.map(rowToBooking);
      state.reports = repRows.map(rowToReport);
      dbStatus = { mode: 'supabase', message: 'Supabase Cloud Terhubung (' + resRows.length + ' listing, ' + bkRows.length + ' booking)' };
      save();
      if (typeof onDone === 'function') onDone(true);
      return true;
    }).catch(function (err) {
      dbStatus = { mode: 'local', message: 'Fallback Lokal (gagal akses Supabase: ' + err.message + ')' };
      if (typeof onDone === 'function') onDone(false);
      return false;
    });
  }

  function getDbStatus() {
    return dbStatus;
  }

  function sbWriteSilent(path, options) {
    if (!sbEnabled()) return;
    sbFetch(path, options).catch(function () {
      // Keep optimistic local state if offline
    });
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors in restricted browsers
    }
  }

  function resetDemoData() {
    state = createInitialState();
    save();
    return state;
  }

  function getState() {
    return state;
  }

  function loginAsRole(role) {
    if (!role || role === 'guest') {
      state.currentUser = null;
      save();
      return null;
    }
    var preset = window.REEVENT_DATA.DEMO_USERS[role];
    if (preset) {
      state.currentUser = deepClone(preset);
      state.ui.dashTab = 'overview';
      save();
    }
    return state.currentUser;
  }

  function loginCustom(payload) {
    var role = payload.role === 'owner' ? 'owner' : 'seeker';
    state.currentUser = {
      id: (role === 'owner' ? 'owner-' : 'seeker-') + Date.now(),
      name: payload.name.trim(),
      email: payload.email.trim(),
      role: role,
      org: (payload.org || (role === 'owner' ? 'Pemilik Material Acara' : 'Panitia Acara Kampus')).trim(),
      location: payload.location || 'ITS Sukolilo, Surabaya Timur',
      contact: payload.contact || 'Kontak sesuai kesepakatan akun'
    };
    state.ui.dashTab = 'overview';
    save();
    return state.currentUser;
  }

  function updateProfile(payload) {
    if (!state.currentUser) return null;
    state.currentUser.name = payload.name.trim() || state.currentUser.name;
    state.currentUser.org = payload.org.trim() || state.currentUser.org;
    state.currentUser.location = payload.location || state.currentUser.location;
    state.currentUser.contact = payload.contact.trim() || state.currentUser.contact;
    save();
    return state.currentUser;
  }

  function getResourceById(id) {
    return state.resources.find(function (r) { return r.id === id; }) || null;
  }

  function getConfirmedBookingsForResource(resourceId) {
    return state.bookings.filter(function (b) {
      return b.resourceId === resourceId && b.status === 'Dikonfirmasi';
    });
  }

  function checkDateConflict(resourceId, startDate, endDate) {
    if (!startDate || !endDate) return null;
    var confirmed = getConfirmedBookingsForResource(resourceId);
    for (var i = 0; i < confirmed.length; i++) {
      if (datesOverlap(startDate, endDate, confirmed[i].startDate, confirmed[i].endDate)) {
        return confirmed[i];
      }
    }
    return null;
  }

  function getFilteredResources() {
    var f = state.filters;
    var q = (f.q || '').trim().toLowerCase();

    var list = state.resources.filter(function (item) {
      if (item.moderationStatus !== 'approved' || item.isDraft) return false;
      if (item.availabilityStatus === 'Nonaktif') return false;

      if (q) {
        var hay = (item.name + ' ' + item.category + ' ' + item.location + ' ' + item.description + ' ' + item.ownerOrg).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }

      if (f.categories && f.categories.length > 0 && f.categories.indexOf(item.category) === -1) {
        return false;
      }

      if (f.transactionType && f.transactionType !== 'all' && item.transactionType !== f.transactionType) {
        return false;
      }

      if (f.location && f.location !== 'all' && item.location !== f.location) {
        return false;
      }

      if (f.conditions && f.conditions.length > 0 && f.conditions.indexOf(item.condition) === -1) {
        return false;
      }

      if (f.priceMin !== '' && Number(item.price) < Number(f.priceMin)) return false;
      if (f.priceMax !== '' && Number(item.price) > Number(f.priceMax)) return false;

      if (f.dateStart && f.dateEnd && item.transactionType === 'sewa') {
        if (item.availableFrom && f.dateStart < item.availableFrom) return false;
        if (item.availableTo && f.dateEnd > item.availableTo) return false;
        if (checkDateConflict(item.id, f.dateStart, f.dateEnd)) return false;
      }

      return true;
    });

    list.sort(function (a, b) {
      if (f.sort === 'price_asc') return a.price - b.price;
      if (f.sort === 'price_desc') return b.price - a.price;
      if (f.sort === 'newest') return (b.createdAt || '').localeCompare(a.createdAt || '');
      // relevant: promoted first, then Tersedia
      if (a.isPromoted !== b.isPromoted) return a.isPromoted ? -1 : 1;
      return 0;
    });

    return list;
  }

  function resetFilters() {
    state.filters = defaultFilters();
    save();
  }

  function markSearchStart() {
    if (!state.searchStartTs) {
      state.searchStartTs = Date.now();
      save();
    }
  }

  function recordSearchComplete() {
    if (state.searchStartTs) {
      var elapsedSec = Math.max(2, Math.min(180, Math.round((Date.now() - state.searchStartTs) / 1000)));
      state.metrics.searchDurations.push(elapsedSec);
      if (state.metrics.searchDurations.length > 30) {
        state.metrics.searchDurations.shift();
      }
      state.searchStartTs = null;
      save();
    }
  }

  function createBooking(payload) {
    if (!state.currentUser) {
      return { ok: false, reason: 'auth_required' };
    }
    var item = getResourceById(payload.resourceId);
    if (!item) return { ok: false, reason: 'Resource tidak ditemukan.' };

    var isRental = item.transactionType === 'sewa';
    var startDate = isRental ? payload.startDate : (payload.startDate || '2026-12-10');
    var endDate = isRental ? payload.endDate : startDate;

    if (isRental) {
      if (!startDate || !endDate) {
        return { ok: false, reason: 'Pilih tanggal mulai dan tanggal selesai sewa.' };
      }
      if (endDate < startDate) {
        return { ok: false, reason: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.' };
      }
      var conflict = checkDateConflict(item.id, startDate, endDate);
      if (conflict) {
        return {
          ok: false,
          reason: 'Jadwal bentrok dengan booking yang sudah dikonfirmasi (' + conflict.startDate + ' s.d. ' + conflict.endDate + ').'
        };
      }
    }

    var days = isRental ? calcDays(startDate, endDate) : 1;
    var baseTotal = isRental ? item.price * days : item.price;

    var booking = {
      id: 'bk-' + Date.now(),
      resourceId: item.id,
      resourceName: item.name,
      transactionType: item.transactionType,
      ownerId: item.ownerId,
      ownerName: item.ownerName,
      seekerId: state.currentUser.id,
      seekerName: state.currentUser.name,
      seekerOrg: state.currentUser.org,
      eventName: (payload.eventName || 'Kegiatan Acara').trim(),
      startDate: startDate,
      endDate: endDate,
      days: days,
      unitPrice: item.price,
      estimatedTotal: baseTotal,
      notes: (payload.notes || '').trim(),
      status: 'Menunggu Konfirmasi',
      createdAt: new Date().toISOString().slice(0, 10),
      reviewed: false
    };

    state.bookings.unshift(booking);
    state.pendingBookingDraft = null;
    save();
    sbWriteSilent('bookings', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: bookingToRow(booking) });
    return { ok: true, booking: booking };
  }

  function updateBookingStatus(bookingId, newStatus) {
    var bk = state.bookings.find(function (b) { return b.id === bookingId; });
    if (!bk) return false;
    bk.status = newStatus;
    save();
    sbWriteSilent('bookings?id=eq.' + encodeURIComponent(bookingId), { method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: { status: newStatus } });
    return true;
  }

  function addReview(resourceId, bookingId, rating, comment) {
    var item = getResourceById(resourceId);
    var bk = state.bookings.find(function (b) { return b.id === bookingId; });
    if (!item || !bk) return false;
    var rev = {
      id: 'rev-' + Date.now(),
      author: state.currentUser ? state.currentUser.name : bk.seekerName,
      rating: Number(rating) || 5,
      date: new Date().toISOString().slice(0, 10),
      comment: comment.trim()
    };
    item.reviews.unshift(rev);
    bk.reviewed = true;
    save();
    sbWriteSilent('reviews', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: { id: rev.id, resource_id: resourceId, author: rev.author, rating: rev.rating, date: rev.date, comment: rev.comment }
    });
    sbWriteSilent('bookings?id=eq.' + encodeURIComponent(bookingId), { method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: { reviewed: true } });
    return true;
  }

  function saveListing(data, options) {
    var opts = options || {};
    var user = state.currentUser || window.REEVENT_DATA.DEMO_USERS.owner;
    var isEdit = Boolean(data.id);
    var modStatus = opts.asDraft ? 'approved' : (opts.requireModeration ? 'pending' : 'approved');

    if (isEdit) {
      var existing = getResourceById(data.id);
      if (!existing) return null;
      existing.name = data.name;
      existing.category = data.category;
      existing.transactionType = data.transactionType;
      existing.price = Number(data.price) || 0;
      existing.condition = data.condition;
      existing.location = data.location;
      existing.dimensions = data.dimensions;
      existing.unitsAvailable = Number(data.unitsAvailable) || 1;
      existing.availableFrom = data.availableFrom;
      existing.availableTo = data.availableTo;
      existing.description = data.description;
      existing.usageHistory = data.usageHistory;
      existing.rentalTerms = data.rentalTerms;
      existing.images = data.images && data.images.length ? data.images : existing.images;
      existing.isPromoted = Boolean(data.isPromoted);
      existing.isDraft = Boolean(opts.asDraft);
      existing.moderationStatus = modStatus;
      existing.availabilityStatus = opts.asDraft ? 'Draft' : 'Tersedia';
      save();
      sbWriteSilent('resources?id=eq.' + encodeURIComponent(existing.id), { method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: resourceToRow(existing) });
      return existing;
    }

    var created = {
      id: 'res-' + Date.now(),
      name: data.name,
      category: data.category,
      transactionType: data.transactionType,
      price: Number(data.price) || 0,
      condition: data.condition,
      location: data.location,
      dimensions: data.dimensions || 'Standar',
      unitsAvailable: Number(data.unitsAvailable) || 1,
      availabilityStatus: opts.asDraft ? 'Draft' : 'Tersedia',
      availableFrom: data.availableFrom || '2026-11-28',
      availableTo: data.availableTo || '2027-06-30',
      ownerId: user.id,
      ownerName: user.name,
      ownerOrg: user.org,
      isPromoted: Boolean(data.isPromoted),
      moderationStatus: modStatus,
      isDraft: Boolean(opts.asDraft),
      description: data.description,
      usageHistory: data.usageHistory || 'Masih layak pakai untuk acara berikutnya.',
      rentalTerms: data.rentalTerms,
      images: data.images && data.images.length ? data.images : ['img/backdrop-panggung.svg'],
      reviews: [],
      createdAt: new Date().toISOString().slice(0, 10)
    };

    state.resources.unshift(created);
    save();
    sbWriteSilent('resources', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: resourceToRow(created) });
    return created;
  }

  function toggleListingStatus(resourceId) {
    var item = getResourceById(resourceId);
    if (!item) return null;
    if (item.isDraft || item.availabilityStatus === 'Draft' || item.availabilityStatus === 'Nonaktif') {
      item.isDraft = false;
      item.availabilityStatus = 'Tersedia';
    } else {
      item.availabilityStatus = 'Nonaktif';
    }
    save();
    sbWriteSilent('resources?id=eq.' + encodeURIComponent(resourceId), { method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: { is_draft: item.isDraft, availability_status: item.availabilityStatus } });
    return item;
  }

  function togglePromoteSimulation(resourceId) {
    var item = getResourceById(resourceId);
    if (!item) return null;
    item.isPromoted = !item.isPromoted;
    save();
    sbWriteSilent('resources?id=eq.' + encodeURIComponent(resourceId), { method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: { is_promoted: item.isPromoted } });
    return item;
  }

  function deleteListing(resourceId) {
    state.resources = state.resources.filter(function (r) { return r.id !== resourceId; });
    save();
    sbWriteSilent('resources?id=eq.' + encodeURIComponent(resourceId), { method: 'DELETE', headers: { 'Prefer': 'return=minimal' } });
  }

  function moderateListing(resourceId, decision) {
    var item = getResourceById(resourceId);
    if (!item) return false;
    item.moderationStatus = decision; // 'approved' | 'rejected'
    if (decision === 'approved') {
      item.isDraft = false;
      item.availabilityStatus = 'Tersedia';
    }
    save();
    sbWriteSilent('resources?id=eq.' + encodeURIComponent(resourceId), { method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: { moderation_status: item.moderationStatus, is_draft: item.isDraft, availability_status: item.availabilityStatus } });
    return true;
  }

  function submitReport(resourceId, reason, detail) {
    var item = getResourceById(resourceId);
    var rep = {
      id: 'rep-' + Date.now(),
      resourceId: resourceId,
      resourceName: item ? item.name : 'Listing',
      reporterName: state.currentUser ? state.currentUser.name : 'Pengunjung Tamu',
      reason: reason,
      detail: detail.trim(),
      status: 'Terbuka',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    state.reports.unshift(rep);
    save();
    sbWriteSilent('reports', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: reportToRow(rep) });
  }

  function resolveReport(reportId) {
    var rep = state.reports.find(function (r) { return r.id === reportId; });
    if (!rep) return false;
    rep.status = 'Selesai Ditinjau';
    save();
    sbWriteSilent('reports?id=eq.' + encodeURIComponent(reportId), { method: 'PATCH', headers: { 'Prefer': 'return=minimal' }, body: { status: 'Selesai Ditinjau' } });
    return true;
  }

  function toggleFavorite(resourceId) {
    var idx = state.favorites.indexOf(resourceId);
    if (idx === -1) state.favorites.push(resourceId);
    else state.favorites.splice(idx, 1);
    save();
    return idx === -1;
  }

  function toggleCompare(resourceId) {
    var idx = state.compareIds.indexOf(resourceId);
    if (idx === -1) {
      if (state.compareIds.length >= 3) {
        return { ok: false, reason: 'Maksimal 3 material dapat dibandingkan sekaligus.' };
      }
      state.compareIds.push(resourceId);
    } else {
      state.compareIds.splice(idx, 1);
    }
    save();
    return { ok: true, count: state.compareIds.length };
  }

  function clearCompare() {
    state.compareIds = [];
    save();
  }

  function getKpis() {
    var activeListings = state.resources.filter(function (r) {
      return r.moderationStatus === 'approved' && !r.isDraft && r.availabilityStatus !== 'Nonaktif';
    }).length;
    var totalBookings = state.bookings.length;
    var completedBookings = state.bookings.filter(function (b) { return b.status === 'Selesai'; }).length;
    var successRate = totalBookings > 0 ? Math.round((completedBookings / totalBookings) * 100) : 0;
    var durations = state.metrics.searchDurations || [18];
    var avgSearch = Math.round(durations.reduce(function (a, b) { return a + b; }, 0) / durations.length);
    return {
      activeListings: activeListings,
      totalBookings: totalBookings,
      completedBookings: completedBookings,
      successRate: successRate,
      avgSearchSeconds: avgSearch,
      pendingModeration: state.resources.filter(function (r) { return r.moderationStatus === 'pending'; }).length,
      openReports: state.reports.filter(function (r) { return r.status === 'Terbuka'; }).length
    };
  }

  window.ReEventStore = {
    escapeHtml: escapeHtml,
    formatRupiah: formatRupiah,
    calcDays: calcDays,
    datesOverlap: datesOverlap,
    getState: getState,
    save: save,
    resetDemoData: resetDemoData,
    loginAsRole: loginAsRole,
    loginCustom: loginCustom,
    updateProfile: updateProfile,
    getResourceById: getResourceById,
    getConfirmedBookingsForResource: getConfirmedBookingsForResource,
    checkDateConflict: checkDateConflict,
    getFilteredResources: getFilteredResources,
    resetFilters: resetFilters,
    markSearchStart: markSearchStart,
    recordSearchComplete: recordSearchComplete,
    createBooking: createBooking,
    updateBookingStatus: updateBookingStatus,
    addReview: addReview,
    saveListing: saveListing,
    toggleListingStatus: toggleListingStatus,
    togglePromoteSimulation: togglePromoteSimulation,
    deleteListing: deleteListing,
    moderateListing: moderateListing,
    submitReport: submitReport,
    resolveReport: resolveReport,
    toggleFavorite: toggleFavorite,
    toggleCompare: toggleCompare,
    clearCompare: clearCompare,
    getKpis: getKpis,
    syncFromSupabase: syncFromSupabase,
    getDbStatus: getDbStatus
  };
})();
