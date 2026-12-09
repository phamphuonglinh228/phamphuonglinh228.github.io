/**
 * Phạm Thị Phương Linh — Personal Portfolio Interactive Script
 * Handles:
 * 1. Mobile navigation drawer toggle & outside/link click closing
 * 2. Active navigation highlighting on scroll
 * 3. Project category filtering (All, E-commerce & Web, BA & PM, Marketing & Branding, Data & Tech)
 * 4. Trang chi tiết riêng cho từng dự án (#du-an-1 … #du-an-8)
 * 5. Download CV guide modal
 */

document.addEventListener('DOMContentLoaded', () => {
  // -------------------------------------------------------------------------
  // 1. MOBILE MENU NAVIGATION
  // -------------------------------------------------------------------------
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-sub-link, .mobile-nav-cta a');

  function closeMobileMenu() {
    if (!mobileToggle || !mobileDrawer) return;
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileDrawer.setAttribute('hidden', '');
  }

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!isExpanded));
      if (isExpanded) {
        mobileDrawer.setAttribute('hidden', '');
      } else {
        mobileDrawer.removeAttribute('hidden');
      }
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  // -------------------------------------------------------------------------
  // 2. ACTIVE SECTION SPY IN DESKTOP NAVIGATION
  // -------------------------------------------------------------------------
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const sections = Array.from(navLinks)
    .map((link) => {
      const targetId = link.getAttribute('href');
      return targetId ? document.querySelector(targetId) : null;
    })
    .filter(Boolean);

  function updateActiveNav() {
    const scrollPos = window.scrollY + 140;
    let currentId = '';
    if (document.body.classList.contains('is-project-page')) { currentId = '#projects-overview'; }
    else

    sections.forEach((section) => {
      if (section.offsetTop <= scrollPos) {
        currentId = `#${section.id}`;
      }
    });

    navLinks.forEach((link) => {
      if (link.getAttribute('href') === currentId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  // -------------------------------------------------------------------------
  // 3. PROJECT OVERVIEW CATEGORY FILTERING
  // -------------------------------------------------------------------------
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedFilter = btn.getAttribute('data-filter') || 'all';

      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        if (selectedFilter === 'all' || categories.includes(selectedFilter)) {
          card.classList.remove('is-hidden');
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });

  // Hàng thẻ dự án (Tổng quan) chạy ngang
  const ovTrack = document.getElementById('projects-grid');
  const ovPrev = document.getElementById('projects-prev');
  const ovNext = document.getElementById('projects-next');
  function slideOverview(dir) {
    if (!ovTrack) return;
    const card = ovTrack.querySelector('.project-card');
    const step = (card ? card.getBoundingClientRect().width : 320) + 24;
    ovTrack.scrollBy({ left: dir * step, behavior: 'smooth' });
  }
  if (ovPrev) ovPrev.addEventListener('click', () => slideOverview(-1));
  if (ovNext) ovNext.addEventListener('click', () => slideOverview(1));

  // -------------------------------------------------------------------------
  // 4. TRANG CHI TIẾT DỰ ÁN — bấm "Xem chi tiết" mở trang riêng (#du-an-N)
  // -------------------------------------------------------------------------
  const projectPages = document.querySelectorAll('.project-page');
  const mainBlocks = document.querySelectorAll('main > section:not(.project-page), main > .ticker');

  function route() {
    const m = location.hash.match(/^#du-an-(\d+)$/);
    const page = m ? document.getElementById('page-project-' + m[1]) : null;
    projectPages.forEach((pg) => { pg.hidden = pg !== page; });
    mainBlocks.forEach((el) => { el.hidden = !!page; });
    document.body.classList.toggle('is-project-page', !!page);
    if (page) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (location.hash.length > 1) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
    }
    updateActiveNav();
  }

  window.addEventListener('hashchange', route);
  route();

  // Bấm vào cả thẻ dự án cũng mở trang chi tiết
  projectCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const n = (card.getAttribute('data-project-id') || '').replace('project-', '');
      if (n) location.hash = '#du-an-' + n;
    });
  });

  // -------------------------------------------------------------------------
  // 5. DOWNLOAD CV MODAL
  // -------------------------------------------------------------------------
  const cvModal = document.getElementById('cv-modal');
  const cvTriggers = document.querySelectorAll('[data-cv-trigger]');
  const closeCvBtn = document.getElementById('close-cv-modal');

  // Bấm "Tải CV" -> tải thẳng file PDF về máy, không hiện hộp thoại
  const CV_FILE = 'assets/CV-Pham-Thi-Phuong-Linh.pdf';
  function openCvModal(e) {
    if (e && e.preventDefault) e.preventDefault();
    closeMobileMenu();
    const a = document.createElement('a');
    a.href = CV_FILE;
    a.download = 'CV-Pham-Thi-Phuong-Linh.pdf';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function closeCvModal() {
    if (!cvModal) return;
    cvModal.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  cvTriggers.forEach((trigger) => {
    trigger.addEventListener('click', openCvModal);
  });

  if (closeCvBtn) {
    closeCvBtn.addEventListener('click', closeCvModal);
  }

  if (cvModal) {
    cvModal.addEventListener('click', (e) => {
      if (e.target === cvModal) closeCvModal();
    });
  }

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCvModal();
      closeMobileMenu();
    }
  });

  // -------------------------------------------------------------------------
  // 6. TOAST HELPER & CLIPBOARD COPY
  // -------------------------------------------------------------------------
  const toastBanner = document.getElementById('toast-banner');
  let toastTimeout;

  function showToast(message) {
    if (!toastBanner) return;
    toastBanner.textContent = message;
    toastBanner.removeAttribute('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastBanner.setAttribute('hidden', '');
    }, 3200);
  }

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-copy-target');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;

      const textToCopy = targetEl.textContent.trim();
      const tempInput = document.createElement('textarea');
      tempInput.value = textToCopy;
      tempInput.style.position = 'fixed';
      tempInput.style.opacity = '0';
      document.body.appendChild(tempInput);
      tempInput.select();

      try {
        document.execCommand('copy');
        showToast('Đã sao chép vào bộ nhớ tạm.');
      } catch (err) {
        showToast('Không thể sao chép tự động, vui lòng bôi đen để sao chép.');
      } finally {
        document.body.removeChild(tempInput);
      }
    });
  });

  // -------------------------------------------------------------------------
  // ẢNH DỰ ÁN & CHỨNG CHỈ
  //  - Ảnh nằm trong assets/projects/du-an-N-K.jpg hoặc assets/certificates/chung-chi-K.jpg tự hiện ra.
  //  - Mở trang với đuôi ?edit (vd: index.html?edit) để bật "Chế độ thêm ảnh":
  //    chọn ảnh -> lưu trong trình duyệt của bạn (IndexedDB) -> bấm "Tải về" để lấy file đã đặt tên đúng,
  //    chép vào thư mục assets là ảnh hiện cho mọi người.
  // -------------------------------------------------------------------------
  // Chế độ thêm ảnh: TỰ ĐỘNG BẬT khi bạn mở file trực tiếp trên máy (file://, localhost, mạng LAN).
  // Khi đã đưa lên web công khai thì mặc định TẮT (người xem không thấy ô trống) — muốn bật lại: thêm ?edit vào địa chỉ.
  // Tắt: ?edit=off hoặc nút "Tắt chế độ thêm ảnh".
  const isLocalHost = location.protocol === 'file:' ||
    /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
  let editMode = isLocalHost;
  try {
    const qs = new URLSearchParams(location.search);
    if (qs.has('edit')) {
      if (qs.get('edit') === 'off') localStorage.setItem('pf-edit', 'off'); else localStorage.setItem('pf-edit', '1');
    }
    const stored = localStorage.getItem('pf-edit');
    if (stored === '1') editMode = true;
    else if (stored === 'off') editMode = false;
  } catch (err) {
    const q = location.search;
    if (/(^|[?&])edit=off(&|$)/.test(q)) editMode = false;
    else if (/(^|[?&])edit(=|&|$)/.test(q)) editMode = true;
  }
  const editLink = document.getElementById('edit-link');
  // Nút "✎ Thêm ảnh" ở chân trang chỉ hiện khi bạn mở trên máy mình; trên web công khai thì ẩn để người xem không thấy
  if (editLink && (editMode || !isLocalHost)) { editLink.hidden = true; editLink.style.display = 'none'; }
  if (editMode) {
    document.body.classList.add('edit-mode');
    const bar = document.createElement('div');
    bar.className = 'edit-bar';
    bar.innerHTML = '<b>✎ Chế độ thêm ảnh đang BẬT</b><span>Bấm vào ô <b>+</b> để chọn ảnh (hoặc kéo thả ảnh vào). Ảnh được lưu trong trình duyệt này nên F5 vẫn còn. Muốn ảnh hiện cho mọi người: bấm <u>⬇ Xuất tất cả ảnh (.zip)</u>, giải nén vào thư mục dự án rồi up lên GitHub.</span>';
    const barBtns = document.createElement('div');
    barBtns.className = 'edit-bar-btns';
    const off = document.createElement('button');
    off.type = 'button'; off.className = 'edit-off'; off.textContent = 'Tắt chế độ thêm ảnh';
    off.addEventListener('click', () => {
      try { localStorage.setItem('pf-edit', 'off'); } catch (e) {}
      location.href = location.pathname + '?edit=off' + location.hash;
    });
    const hide = document.createElement('button');
    hide.type = 'button'; hide.className = 'edit-off edit-hide'; hide.textContent = 'Ẩn thanh này';
    hide.addEventListener('click', () => bar.remove());
    const exp = document.createElement('button');
    exp.type = 'button'; exp.className = 'edit-off edit-export'; exp.textContent = '⬇ Xuất tất cả ảnh (.zip)';
    exp.addEventListener('click', () => exportAllImages());
    barBtns.append(exp, hide, off);
    bar.appendChild(barBtns);
    document.body.appendChild(bar);
  }

  // Kho lưu ảnh trong trình duyệt (IndexedDB). Nếu trình duyệt chặn thì tạm giữ trong bộ nhớ để ảnh vẫn hiện trong phiên làm việc.
  const memStore = {};
  const idb = (function () {
    let dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error('no idb'));
        const req = indexedDB.open('portfolio-images', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('imgs');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        req.onblocked = () => reject(new Error('blocked'));
      });
      return dbp;
    }
    function run(mode, fn) {
      return open().then((db) => new Promise((resolve, reject) => {
        const tx = db.transaction('imgs', mode);
        const r = fn(tx.objectStore('imgs'));
        tx.oncomplete = () => resolve(r && r.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }));
    }
    return {
      get: (k) => run('readonly', (st) => st.get(k)).then((v) => v || memStore[k] || null).catch(() => memStore[k] || null),
      put: (k, v) => { memStore[k] = v; return run('readwrite', (st) => st.put(v, k)).then(() => true).catch(() => false); },
      del: (k) => { delete memStore[k]; return run('readwrite', (st) => st.delete(k)).catch(() => null); }
    };
  })();

  function extOf(blob) {
    const t = (blob && blob.type) || '';
    if (t.includes('png')) return 'png';
    if (t.includes('webp')) return 'webp';
    return 'jpg';
  }

  // ---- Xuất toàn bộ ảnh đã thêm thành 1 file .zip đúng cấu trúc assets/... (không cần thư viện ngoài) ----
  const crcTable = (function () {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  async function makeZip(files) {
    const enc = new TextEncoder();
    const d = new Date();
    const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const parts = [], central = [];
    let offset = 0;
    for (const f of files) {
      const data = new Uint8Array(await f.blob.arrayBuffer());
      const name = enc.encode(f.name);
      const crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
      ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    }
    const cdSize = central.reduce((n, p) => n + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
  }
  async function exportAllImages() {
    const files = [], seen = {};
    for (const s of document.querySelectorAll('.image-drop-slot[data-key]')) {
      const k = s.getAttribute('data-key'), base = s.getAttribute('data-src');
      if (!base || seen[k]) continue; seen[k] = 1;
      const blob = await idb.get(k);
      if (blob) files.push({ name: base + '.' + extOf(blob), blob });
    }
    if (!files.length) { showToast('Chưa có ảnh nào được thêm trên trình duyệt này.'); return; }
    const zip = await makeZip(files);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(zip); a.download = 'anh-portfolio.zip';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    showToast('Đã xuất ' + files.length + ' ảnh. Giải nén vào thư mục dự án (gộp với thư mục assets) rồi up lên GitHub.');
  }

  document.querySelectorAll('.image-drop-slot[data-key]').forEach((slot) => {
    const key = slot.getAttribute('data-key');
    const srcBase = slot.getAttribute('data-src');
    const input = slot.querySelector('input[type="file"]');
    const placeholder = slot.querySelector('.slot-ph');
    let objectUrl = null;

    function revoke() { if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; } }

    function clearFilled() {
      slot.classList.remove('filled', 'is-local');
      slot.querySelectorAll('img, .slot-tools').forEach((n) => n.remove());
      if (placeholder) placeholder.hidden = false;
      revoke();
    }

    // Hiện ảnh trong ô. local = true: ảnh vừa chọn trên máy (có nút Tải về / Xóa)
    function fill(url, blob, local) {
      slot.querySelectorAll('img, .slot-tools').forEach((n) => n.remove());
      const img = document.createElement('img');
      img.src = url;
      img.alt = key.replace(/-/g, ' ');
      img.draggable = false;
      slot.appendChild(img);
      if (placeholder) placeholder.hidden = true;
      slot.classList.add('filled');
      slot.classList.toggle('is-local', !!local);
      if (editMode) {
        const tools = document.createElement('span');
        tools.className = 'slot-tools';
        if (local && blob) {
          const dl = document.createElement('button');
          dl.type = 'button'; dl.textContent = '⬇ Tải về';
          dl.title = 'Tải file đã đặt tên đúng (' + key + '.' + extOf(blob) + ')';
          dl.addEventListener('click', (e) => {
            e.preventDefault(); e.stopPropagation();
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = key + '.' + extOf(blob);
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
            showToast('Đã tải ' + key + '.' + extOf(blob) + ' — chép vào thư mục ' + srcBase.replace(/\/[^/]+$/, '') + '/');
          });
          tools.appendChild(dl);
        }
        const rep = document.createElement('button');
        rep.type = 'button'; rep.textContent = '↻ Đổi ảnh';
        rep.addEventListener('click', (e) => {
          e.preventDefault(); e.stopPropagation();
          if (input) input.click();
        });
        tools.appendChild(rep);
        if (local) {
          const rm = document.createElement('button');
          rm.type = 'button'; rm.textContent = '✕ Xóa';
          rm.addEventListener('click', (e) => {
            e.preventDefault(); e.stopPropagation();
            idb.del(key);
            clearFilled();
            loadFromAssets(); // nếu trong thư mục assets có sẵn ảnh thì hiện lại ảnh đó
          });
          tools.appendChild(rm);
        }
        slot.appendChild(tools);
      }
    }

    function useBlob(blob) {
      if (!blob || !blob.type || blob.type.indexOf('image/') !== 0) {
        showToast('Vui lòng chọn file ảnh (jpg, png, webp).');
        return;
      }
      revoke();
      objectUrl = URL.createObjectURL(blob);
      fill(objectUrl, blob, true);
      idb.put(key, blob).then((ok) => {
        showToast(ok ? 'Đã thêm ảnh. Ảnh được nhớ trong trình duyệt này.' : 'Đã hiện ảnh nhưng trình duyệt không cho lưu lại — hãy bấm "⬇ Tải về" và chép vào thư mục assets.');
      });
    }

    // Ảnh có sẵn trong thư mục assets (jpg / jpeg / png / webp)
    function loadFromAssets() {
      const exts = ['jpg', 'jpeg', 'png', 'webp'];
      (function tryNext(i) {
        if (i >= exts.length) return;
        const url = srcBase + '.' + exts[i];
        const probe = new Image();
        probe.onload = () => { if (!slot.classList.contains('is-local')) fill(url, null, false); };
        probe.onerror = () => tryNext(i + 1);
        probe.src = url;
      })(0);
    }

    // Thứ tự ưu tiên: (chế độ thêm ảnh) ảnh bạn vừa chọn trên máy -> ảnh có sẵn trong assets
    if (editMode) {
      idb.get(key).then((blob) => {
        if (blob) { objectUrl = URL.createObjectURL(blob); fill(objectUrl, blob, true); }
        else loadFromAssets();
      });
    } else {
      loadFromAssets();
    }

    // Bấm vào ô: mở hộp chọn ảnh (label tự mở input). Ngoài chế độ thêm ảnh thì không làm gì.
    slot.addEventListener('click', (e) => { if (!editMode) e.preventDefault(); });
    if (input) input.addEventListener('change', () => { useBlob(input.files[0]); input.value = ''; });
    slot.addEventListener('dragover', (e) => { if (!editMode) return; e.preventDefault(); slot.classList.add('is-dragover'); });
    slot.addEventListener('dragleave', () => slot.classList.remove('is-dragover'));
    slot.addEventListener('drop', (e) => {
      e.preventDefault(); slot.classList.remove('is-dragover');
      if (editMode && e.dataTransfer && e.dataTransfer.files[0]) useBlob(e.dataTransfer.files[0]);
    });
  });

});

/* ==========================================================================
   SCROLL-LINKED REVEAL — nội dung mờ dần hiện ra theo tốc độ cuộn trang
   (opacity + dịch chuyển nhẹ, nội suy mượt; tắt khi người dùng chọn giảm chuyển động)
   ========================================================================== */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SELECTORS = [
    '.section-header-split', '.section-header-centered', '.about-narrative-card', '.about-quote',
    '.about-focus-panel', '.focus-card', '.expertise-item', '.edu-approach-box', '.edu-card',
    '.disclaimer-box', '.filter-bar', '.cert-strip', '.project-card',
    '.skills-4-grid > *', '.contact-layout > *', '.thank-you-banner'
  ].join(',');

  var items = [];
  document.querySelectorAll(SELECTORS).forEach(function (el) {
    if (el.closest('.modal-overlay, #cv-modal, .project-page')) return;
    el.classList.add('reveal');
    items.push({ el: el, p: null });
  });
  if (!items.length) return;
  document.documentElement.classList.add('js-reveal');

  var ticking = false;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function frame() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var start = vh * 1.0, end = vh * 0.92, moving = false;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var top = it.el.getBoundingClientRect().top;
      var t = clamp((start - top) / (start - end));
      if (it.p === null) it.p = t > 0.999 || top < 0 ? 1 : t;   // phần đã ở trong khung nhìn khi tải trang: hiện ngay
      var d = t - it.p;
      if (Math.abs(d) > 0.002) { it.p += d * 0.16; moving = true; } else { it.p = t; }
      it.el.style.opacity = it.p.toFixed(3);
      it.el.style.translate = '0 ' + ((1 - it.p) * 28).toFixed(1) + 'px';
    }
    ticking = moving;
    if (moving) requestAnimationFrame(frame);
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  window.addEventListener('load', request);
  document.addEventListener('click', function (e) { if (e.target.closest('.filter-btn')) setTimeout(request, 30); });
  request();
})();

/* ==========================================================================
   PROJECTS DROPDOWN — hỗ trợ bàn phím & đóng bằng Escape
   ========================================================================== */
(function () {
  var dd = document.querySelector('.nav-dropdown');
  if (!dd) return;
  dd.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { dd.classList.add('is-closed'); document.activeElement && document.activeElement.blur(); }
  });
  dd.addEventListener('mouseenter', function () { dd.classList.remove('is-closed'); });
  dd.addEventListener('click', function (e) {
    if (e.target.closest('.dropdown-item')) { dd.classList.add('is-closed'); }
  });
})();
