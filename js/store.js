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
    return { ok: true, booking: booking };
  }

  function updateBookingStatus(bookingId, newStatus) {
    var bk = state.bookings.find(function (b) { return b.id === bookingId; });
    if (!bk) return false;
    bk.status = newStatus;
    save();
    return true;
  }

  function addReview(resourceId, bookingId, rating, comment) {
    var item = getResourceById(resourceId);
    var bk = state.bookings.find(function (b) { return b.id === bookingId; });
    if (!item || !bk) return false;
    item.reviews.unshift({
      id: 'rev-' + Date.now(),
      author: state.currentUser ? state.currentUser.name : bk.seekerName,
      rating: Number(rating) || 5,
      date: new Date().toISOString().slice(0, 10),
      comment: comment.trim()
    });
    bk.reviewed = true;
    save();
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
    return item;
  }

  function togglePromoteSimulation(resourceId) {
    var item = getResourceById(resourceId);
    if (!item) return null;
    item.isPromoted = !item.isPromoted;
    save();
    return item;
  }

  function deleteListing(resourceId) {
    state.resources = state.resources.filter(function (r) { return r.id !== resourceId; });
    save();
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
    return true;
  }

  function submitReport(resourceId, reason, detail) {
    var item = getResourceById(resourceId);
    state.reports.unshift({
      id: 'rep-' + Date.now(),
      resourceId: resourceId,
      resourceName: item ? item.name : 'Listing',
      reporterName: state.currentUser ? state.currentUser.name : 'Pengunjung Tamu',
      reason: reason,
      detail: detail.trim(),
      status: 'Terbuka',
      createdAt: new Date().toISOString().slice(0, 10)
    });
    save();
  }

  function resolveReport(reportId) {
    var rep = state.reports.find(function (r) { return r.id === reportId; });
    if (!rep) return false;
    rep.status = 'Selesai Ditinjau';
    save();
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
    getKpis: getKpis
  };
})();
