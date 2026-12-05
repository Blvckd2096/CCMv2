// app.js — App Quản lý cưới, vòng 59: khung 4 tab + nhập JSON + trình tạo link
// + khóa Cài đặt. Màn Khách chỉ đọc; Mời/Tiền làm ở vòng 61/62; đồng bộ Sheet
// làm ở vòng 63. Tiền chỉ ở trên máy, không lên Sheet. Mã khóa không bao giờ
// có mặt trong file sao lưu hay xuất text.
(function () {
  'use strict';
  const DB = window.QLCDB;
  const APP_VERSION = 'v8';
  const BACKUP_VERSION = 2;

  // --- Khóa LocalStorage (tiền tố qlc_) ---
  const LS = {
    chiThu: 'qlc_chi_thu',
    mungLai: 'qlc_mung_lai',
    phongBi: 'qlc_phong_bi_ngoai',
    customStatuses: 'qlc_custom_statuses',
    undo: 'qlc_undo_snapshot',
    key: 'qlc_manager_key',
    lastSide: 'qlc_last_side',
    undoDelete: 'qlc_undo_delete',
  };

  // --- Link mời: địa chỉ DT-v2 CỨNG, không có ô nhập nào trong giao diện ---
  const DT2_BASE = 'https://blvckd2096.github.io/DT-v2/';
  // --- Đồng bộ Sheet (vòng 63): MỘT hằng duy nhất, không ô nhập sửa ---
  const SHEET_API_URL = 'https://script.google.com/macros/s/AKfycbxGkVC-pnendP4VVX-q6tGdiqhG1HqLvpXZWuMOvdmOPOY68ssIzxvGwYrYHY4zQxe8_A/exec';
  const HONORIFICS = ['Anh', 'Chị', 'Anh chị', 'Ông', 'Bà', 'Bác', 'Cô', 'Chú', 'Thầy', 'Bạn', 'Em', 'Gia đình anh chị', 'Gia đình', 'Quý khách'];

  const DEFAULT_STATUSES = [
    { id: 'cho', label: 'Mình chưa mừng gì' },
    { id: 'da', label: 'Mình đã mừng cưới' },
    { id: 'thang', label: 'Chơi đầy tháng' },
    { id: 'hieu', label: 'Đám hiếu' },
    { id: 'om', label: 'Thăm ốm' },
  ];

  // --- Trạng thái ---
  let groups = [];
  let guests = [];
  let customStatuses = [];
  let mungLaiItems = [];
  let chiThuItems = [];
  let outsideEnvelopes = [];
  let keySession = '';
  let pendingImport = null;
  let pendingImportValidated = null;
  let replaceReady = false;
  let replaceDownloadName = '';
  let replaceDownloadFailed = false;
  let lastSnapshotError = '';
  let confirmCallback = null;
  // Màn Khách (vòng 60).
  let currentSide = 'trai';
  let searchQuery = '';
  let groupFilter = '';
  let editingGuestId = null;
  let openGuestName = '';
  let openGuestPronoun = 'bạn';
  let openGuestInvited = false;
  let openGuestDisplay = '';
  let pendingGroupAction = null;
  // Màn Tiền (vòng 71).
  let tienFilter = 'all'; // all | no (chưa ghi) | yes (đã ghi)
  let chiThuKind = 'chi';
  let chiThuEditingId = null;
  let mlEditingId = null;
  let pbEditingId = null;

  // --- Tiện ích ---
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.from(document.querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function toast(msg, sticky) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    if (!sticky) t._timer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function openOverlay(id) { $(id).classList.add('open'); }
  function closeOverlay(id) { $(id).classList.remove('open'); }
  function closeAll() { $$('.overlay').forEach((o) => o.classList.remove('open')); }
  function setLSOrThrow(key, value) { localStorage.setItem(key, value); }
  function fmtTimeVN(iso) {
    try { const d = new Date(iso); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); } catch (e) { return iso || ''; }
  }
  function sideName(s) { return s === 'trai' ? 'Nhà trai' : 'Nhà gái'; }
  function getAllStatuses() { return DEFAULT_STATUSES.concat(customStatuses); }
  function groupName(id) {
    const g = groups.find((x) => x.id === id);
    return g ? g.name : 'Khác';
  }

  // Hộp xác nhận trong trang (không dùng confirm()/alert() của trình duyệt).
  function askConfirm(title, body, okLabel, cancelLabel, onOk) {
    $('#confirmTitle').textContent = title;
    $('#confirmBody').textContent = body;
    $('#btnConfirmOk').textContent = okLabel || 'Đồng ý';
    $('#btnConfirmCancel').textContent = cancelLabel || 'Hủy';
    confirmCallback = onOk;
    openOverlay('#confirmModal');
  }

  // ---------- Trình tạo link (chép đúng logic đã kiểm chứng ở thiệp tay) ----------
  function capFirst(s) {
    const t = String(s || '');
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  }
  // Tên hiển thị từ tên trần + xưng hô: thêm tiền tố nếu tên chưa có.
  function displayNameFor(name, pronoun) {
    const raw = String(name || '').trim().replace(/\s+/g, ' ');
    const p = (pronoun || 'bạn').trim().toLowerCase();
    if (!p) return raw;
    // Tên đã bắt đầu bằng một xưng hô thì giữ nguyên.
    const sorted = HONORIFICS.slice().sort((a, b) => b.length - a.length);
    for (const h of sorted) {
      if (raw.toLowerCase().startsWith(h.toLowerCase() + ' ')) return raw;
    }
    // Cặp vợ chồng "Anh X - Chị Y" giữ nguyên tên.
    if (/^(Anh|Chị)\s+.+\s+-\s+(Anh|Chị)\s+.+$/i.test(raw)) return raw;
    return capFirst(p) + ' ' + raw;
  }
  function linkDisplayName(g) { return displayNameFor(g.name, g.pronoun); }
  // Tên trên thiệp: tên riêng cho thiệp/link, mặc định = tên khách đã lưu.
  // Tên gợi nhớ (vd 'lái xe' trong 'A Long lái xe') chỉ để nhận diện khách
  // trong app, không lên thiệp — sửa tên trên thiệp không đổi tên khách.
  function cardBaseName(g) {
    const t = String((g && g.cardName) || '').trim();
    return t || String((g && g.name) || '');
  }
  // Tên trên thiệp: nếu đã đặt tên riêng thì dùng NGUYÊN VĂN (không thêm
  // xưng hô) — tên trên thiệp là tên hiển thị đúng như anh đã gõ ('C Huyền'
  // thì thiệp ghi 'C Huyền', không thành 'Bạn C Huyền'). Chưa đặt thì dùng
  // tên khách đã lưu + xưng hô như trước.
  function cardDisplayName(g) {
    const t = String((g && g.cardName) || '').trim();
    if (t) return t;
    return displayNameFor(cardBaseName(g), g.pronoun);
  }
  // Cặp vợ chồng "Anh X - Chị Y" / "Chị X - Anh Y" thuộc nhóm "Gia đình"
  // thì tên khách đầy đủ là "Gia đình anh X chị Y" (xưng hô viết thường,
  // bỏ dấu gạch nối). Không phải cặp Anh/Chị khác nhau thì trả về ''.
  function familyNameFromCouple(name) {
    const m = String(name || '').match(/^(Anh|Chị)\s+(.+?)\s+-\s+(Anh|Chị)\s+(.+)$/);
    if (!m || m[1] === m[3]) return '';
    return 'Gia đình ' + m[1].toLowerCase() + ' ' + m[2].trim() + ' ' + m[3].toLowerCase() + ' ' + m[4].trim();
  }
  function isFamilyGroup(g) { return /^(gia đình|gai đình)$/i.test(String(g || '').trim()); }
  function linkGuestName(g, groupName) {
    // Tên trong link/thiệp dùng TÊN TRÊN THIỆP (cardName nếu có), không dùng
    // tên khách đã lưu — tên gợi nhớ chỉ để nhận diện trong app.
    const full = cardDisplayName(g);
    if (isFamilyGroup(groupName)) {
      const fam = familyNameFromCouple(full);
      if (fam) return fam;
    }
    return full;
  }
  // &goi= viết hoa chữ đầu CHỈ ở bước dựng link, mô hình vẫn lưu viết
  // thường ('thầy', 'anh', 'bác'). Đã kiểm chứng mã nguồn DT-v2
  // (index.html): selfPronoun() viết thường trước khi xét nên tự xưng
  // không đổi, NHƯNG applyPronoun() thay giá trị goi NGUYÊN VĂN vào câu
  // chữ thiệp (replace 'bạn'/'Bạn' bằng p = goi gốc), nên &goi=Thầy và
  // &goi=thầy HIỆN KHÁC NHAU trên thiệp — lệch thật, phải viết hoa ở đây.
  function buildInviteLink(g, groupName) {
    const guestName = linkGuestName(g, groupName);
    let url = DT2_BASE + '?guest=' + encodeURIComponent(guestName);
    if (g.pronoun && g.pronoun !== 'bạn') url += '&goi=' + encodeURIComponent(capFirst(g.pronoun));
    return url;
  }

  // ---------- Kiểm tra bản mới (mẫu CCM) ----------
  function checkAppUpdate() {
    if (!('fetch' in window)) return;
    fetch('version.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.version === 'string' && d.version !== APP_VERSION) {
          const b = document.getElementById('updateBanner');
          if (b) b.hidden = false;
        }
      })
      .catch(() => {});
  }
  function requestSWUpdate() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.getRegistration().then((reg) => { if (reg) reg.update().catch(() => {}); }).catch(() => {});
  }

  // ---------- Trạng thái html2canvas ----------
  function updateHtml2canvasStatus() {
    const el = $('#html2canvasStatus');
    if (!el) return;
    el.textContent = (typeof window.html2canvas === 'function')
      ? 'Công cụ xuất ảnh: sẵn sàng'
      : 'Không tải được công cụ xuất ảnh. Kiểm tra mạng rồi thử lại.';
  }

  // ---------- Sao lưu JSON ----------
  function buildBackupData() {
    // Chỉ 6 mục dữ liệu, KHÔNG BAO GIỜ chứa mã khóa.
    return { app: 'quan-ly-cuoi', version: BACKUP_VERSION, exportedAt: new Date().toISOString(), groups, guests, customStatuses, mungLai: mungLaiItems, chiThu: chiThuItems, phongBiNgoai: outsideEnvelopes };
  }
  function downloadBackupFile(data, prefix) {
    const now = new Date();
    const stamp = now.toISOString().slice(0, 10) + '-' + String(now.getHours()).padStart(2, '0') + String(now.getMinutes()).padStart(2, '0');
    const name = (prefix || 'quan-ly-cuoi-sao-luu') + '-' + stamp + '.json';
    // Chỉ biết là đã bấm tải, KHÔNG biết trình duyệt đã lưu xong chưa:
    // Safari iPhone có thể chặn hoặc lưu vào Tệp mà người dùng không để ý.
    // Vì vậy hàm trả về started chứ không khẳng định đã tải xong.
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return { name, started: true };
    } catch (e) {
      return { name, started: false };
    }
  }
  // Bản chụp trong máy ngay trước khi nhập: Safari iPhone có thể chặn
  // hoặc lưu file tải về vào Tệp mà người dùng không để ý, nên bản chụp này
  // mới là đường cứu chắc chắn. Lưu đủ 6 mục, có thời gian để Hoàn tác.
  // LƯU Ý VỊ TRÍ LƯU: bản chụp qlc_undo_snapshot lưu ở LocalStorage
  // (thiết kế vòng 59), KHÔNG phải IndexedDB — nhận xét vòng 59 gọi là
  // 'trong IndexedDB' nhưng code đang dùng LocalStorage; giữ nguyên vị
  // trí lưu, chỉ siết chặt kiểm chứng: ghi xong phải ĐỌC LẠI được thì mới
  // tính là chụp xong, ghi hỏng (vd Safari chặn LocalStorage ở chế độ
  // riêng tư) thì CHẶN nhập và báo lỗi rõ.
  function snapshotCurrentData() {
    try {
      const snap = buildBackupData();
      snap.savedAt = new Date().toISOString();
      snap.reason = 'truoc-nhap';
      setLSOrThrow(LS.undo, JSON.stringify(snap));
      // Đọc lại kiểm chứng: ghi xong mà đọc không được (ghi bị nuốt im
      // lặng, hoặc bộ nhớ đầy giữa chừng) thì coi như chụp hỏng.
      const back = readUndoSnapshot();
      if (!back || !Array.isArray(back.guests) || !Array.isArray(back.groups)) {
        try { localStorage.removeItem(LS.undo); } catch (e) {}
        lastSnapshotError = 'Không đọc lại được bản chụp vừa ghi.';
        return null;
      }
      return snap;
    } catch (e) {
      lastSnapshotError = (e && e.message) || 'Bộ nhớ trình duyệt đầy.';
      return null;
    }
  }
  function readUndoSnapshot() {
    try {
      const snap = JSON.parse(localStorage.getItem(LS.undo) || 'null');
      if (!snap || !Array.isArray(snap.guests) || !Array.isArray(snap.groups)) return null;
      return snap;
    } catch (e) { return null; }
  }
  function clearUndoSnapshot() { try { localStorage.removeItem(LS.undo); } catch (e) {} }
  function updateUndoUI() {
    const btn = $('#btnUndoReplace');
    const clearBtn = $('#btnClearUndo');
    const info = $('#undoInfo');
    if (!btn || !info) return;
    const snap = readUndoSnapshot();
    if (!snap) { btn.hidden = true; if (clearBtn) clearBtn.hidden = true; info.textContent = 'Chưa có bản chụp nào trước lần nhập.'; return; }
    btn.hidden = false;
    if (clearBtn) clearBtn.hidden = false;
    info.textContent = 'Bản chụp trước lần nhập gần nhất: ' + fmtTimeVN(snap.savedAt) + ' • ' + (snap.groups || []).length + ' nhóm • ' + (snap.guests || []).length + ' khách • ' + (Array.isArray(snap.chiThu) ? snap.chiThu.length : 0) + ' dòng Thu chi • ' + (Array.isArray(snap.mungLai) ? snap.mungLai.length : 0) + ' lượt đi mừng.';
  }

  // Tự sao lưu trước khi nhập (Gộp lẫn Thay thế). ẢNH CHỤP TRONG MÁY
  // (qlc_undo_snapshot, LocalStorage — xem ghi chú ở snapshotCurrentData)
  // là LỚP BẢO VỆ CHÍNH: ghi xong đọc lại kiểm chứng, ghi hỏng thì CHẶN
  // nhập và báo lỗi rõ. Tải file chỉ là LỚP PHỤ: tải lỗi thì ghi chú vào
  // báo cáo nhập và vẫn cho nhập tiếp khi ảnh chụp đã có. Chưa kiểm chứng
  // trên iPhone (Safari có thể chặn tải file hoặc lưu vào Tệp mà người
  // dùng không để ý). Trả về object thay vì chỉ tên file (vòng 59 trả
  // chuỗi) để bên gọi phân biệt 'không cần tải' với 'tải hỏng'.
  function autoBackupBeforeImport(prefix) {
    const empty = guests.length === 0 && groups.length === 0 && mungLaiItems.length === 0 && chiThuItems.length === 0 && outsideEnvelopes.length === 0 && customStatuses.length === 0;
    if (empty) return { snapshotOk: true, snapshotError: '', downloadName: '', downloadStarted: false, downloadAttempted: false };
    const snap = snapshotCurrentData();
    if (!snap) return { snapshotOk: false, snapshotError: lastSnapshotError, downloadName: '', downloadStarted: false, downloadAttempted: false };
    const dl = downloadBackupFile(buildBackupData(), prefix || 'quan-ly-cuoi-sao-luu-truoc-nhap');
    return { snapshotOk: true, snapshotError: '', downloadName: dl.name, downloadStarted: dl.started, downloadAttempted: true };
  }

  // ---------- Chuẩn hóa khi nhập ----------
  function sanitizeCustomStatusesList(list) {
    if (!Array.isArray(list)) return null;
    const out = [];
    list.forEach((s) => {
      if (s && typeof s.id === 'string' && typeof s.label === 'string' && s.label.trim() && !DEFAULT_STATUSES.some((d) => d.id === s.id) && !out.some((x) => x.id === s.id || x.label.toLowerCase() === s.label.toLowerCase())) out.push({ id: s.id, label: s.label.trim() });
    });
    return out;
  }
  function sanitizeChiThuList(list) {
    if (!Array.isArray(list)) return null;
    return list.filter((x) => x && typeof x.name === 'string' && x.name.trim() && Number.isInteger(x.amount) && x.amount >= 0 && (x.kind === 'chi' || x.kind === 'thu' || x.kind === 'du-kien'))
      .map((x) => ({ id: typeof x.id === 'string' && x.id ? x.id : DB.uid(), kind: x.kind, name: String(x.name).trim(), amount: x.amount, note: typeof x.note === 'string' ? x.note : '', createdAt: x.createdAt || DB.nowISO() }));
  }
  function sanitizePhongBiList(list) {
    if (!Array.isArray(list)) return null;
    return list.filter((x) => x && typeof x.name === 'string' && x.name.trim() && Number.isInteger(x.amount) && x.amount > 0 && typeof x.id === 'string')
      .map((x) => ({ id: x.id, name: String(x.name).trim(), amount: x.amount }));
  }
  function sanitizeMungLaiList(list) {
    if (!Array.isArray(list)) return [];
    return list.filter((x) => x && typeof x.name === 'string' && x.name.trim() && Number.isInteger(x.amount) && x.amount > 0 && typeof x.occasion === 'string' && x.occasion)
      .map((x) => ({ id: x.id || DB.uid(), guestId: typeof x.guestId === 'string' ? x.guestId : null, name: String(x.name).trim(), occasion: x.occasion, amount: x.amount, date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || '') ? x.date : new Date().toISOString().slice(0, 10), note: x.note || '', createdAt: x.createdAt || DB.nowISO() }));
  }
  // Đoán xưng hô từ tên khách CCM (file sao lưu CCM không có pronoun).
  // Tên 'Gia đình anh X chị Y' cũng là cặp vợ chồng → 'anh chị' (khớp
  // cách thiệp tay gán xưng hô cho khách gia đình).
  function detectPronoun(name) {
    const raw = String(name || '').trim().replace(/\s+/g, ' ');
    if (/^(Anh|Chị)\s+.+\s+-\s+(Anh|Chị)\s+.+$/i.test(raw)) return 'anh chị';
    if (/^Gia đình (anh|chị) .+ (anh|chị) .+$/i.test(raw)) return 'anh chị';
    // Tên mang sẵn tiền tố 'Gia đình ' (chỉ 1 người): bỏ tiền tố rồi đoán
    // theo xưng hô còn lại ('Gia đình anh X' → 'anh'). Khớp cách công cụ
    // cũ gán xưng hô khi dán text (nó tách 'Gia đình ' thành tên nhóm).
    // Chỉ dùng để ĐOÁN xưng hô — tên gốc vẫn giữ nguyên khi lưu/link.
    const probe = raw.replace(/^(gia đình|gai đình)\s+/i, '');
    const sorted = HONORIFICS.slice().sort((a, b) => b.length - a.length);
    for (const h of sorted) {
      if (probe.toLowerCase().startsWith(h.toLowerCase() + ' ')) return h.toLowerCase();
    }
    return 'bạn';
  }
  function sanitizeImportedGuest(g, allowedReturned) {
    const okReturned = allowedReturned
      ? allowedReturned.has(g.returned)
      : getAllStatuses().some((s) => s.id === g.returned);
    const pronoun = (typeof g.pronoun === 'string' && g.pronoun.trim()) ? g.pronoun.trim().toLowerCase() : detectPronoun(g.name);
    return {
      id: g.id || DB.uid(), side: g.side, name: String(g.name).trim().slice(0, 100),
      pronoun, orig: (typeof g.orig === 'string' ? g.orig : '').slice(0, 100),
      cardName: (typeof g.cardName === 'string' ? g.cardName.trim().slice(0, 100) : ''),
      groupId: g.groupId || '', invited: !!g.invited,
      amount: (g.amount === null || g.amount === undefined) ? null : g.amount,
      returned: okReturned ? g.returned : 'cho',
      peopleCount: (Number.isInteger(g.peopleCount) && g.peopleCount >= 1 && g.peopleCount <= 99) ? g.peopleCount : null, note: g.note || '',
      createdAt: g.createdAt || DB.nowISO(), updatedAt: DB.nowISO(),
    };
  }
  function sanitizeImportedGroup(gr, allGroups) {
    if (!gr.parentId || gr.parentId === gr.id) return null;
    const par = allGroups.find((x) => x.id === gr.parentId);
    if (!par || par.side !== gr.side || par.parentId) return null;
    return gr.parentId;
  }
  // Chuẩn hóa danh sách nhóm trong file nhập: trim tên; tên chứa ' > ' thì
  // đổi TẤT CẢ ' > ' thành ' - ' (vì ' > ' là dấu phân cách đường dẫn nhóm
  // khi ghi lên Sheet); trùng tên sau khi đổi (cùng bên, không phân biệt
  // hoa thường) thì nhóm sau đổi thành 'Tên (2)', '(3)'... Báo cáo ghi
  // lại mọi lần đổi tên. parentId chỉ giữ nếu trỏ tới 1 nhóm khác trong
  // file nhập.
  // existingNames: tập tên (bên + tên chuẩn hóa) đã có trên máy — chỉ dùng
  // khi Gộp; khi Thay thế thì để trống vì máy sẽ bị xóa hết.
  function sanitizeImportedGroupsList(list, allGroupsForParent, existingNames, report) {
    const used = new Set(existingNames || []);
    const out = [];
    (list || []).filter((gr) => gr && gr.id && gr.name).forEach((gr) => {
      const clean = Object.assign({}, gr);
      clean.name = String(gr.name).trim();
      if (clean.name.indexOf(' > ') !== -1) {
        const oldName = clean.name;
        clean.name = clean.name.split(' > ').join(' - ');
        if (report) report.groupsRenamed.push({ from: oldName, to: clean.name });
      }
      const key = clean.side + '\u0000' + clean.name.toLowerCase();
      if (used.has(key)) {
        let n = 2;
        let cand = clean.name + ' (' + n + ')';
        while (used.has(clean.side + '\u0000' + cand.toLowerCase())) { n++; cand = clean.name + ' (' + n + ')'; }
        if (report) report.groupsNumbered.push({ from: clean.name, to: cand });
        clean.name = cand;
      }
      used.add(clean.side + '\u0000' + clean.name.toLowerCase());
      clean.parentId = sanitizeImportedGroup(gr, allGroupsForParent);
      if (!clean.parentId) delete clean.parentId;
      out.push(clean);
    });
    return out;
  }

  // Kiểm tra TOÀN BỘ file trước khi xóa/ghi gì. Trả về lỗi thì dừng, không
  // đổi một byte dữ liệu nào. File rỗng khách + nhóm thì từ chối để tránh
  // xóa sạch do nhầm file. Chấp nhận file sao lưu của CCM cũ
  // ('cuoi-chung-minh') hoặc của app mới ('quan-ly-cuoi').
  function validateBackupFile(data) {
    const errors = [];
    const warnings = [];
    if (!data || typeof data !== 'object') return { ok: false, errors: ['File không đúng định dạng sao lưu.'] };
    if (data.app && data.app !== 'cuoi-chung-minh' && data.app !== 'quan-ly-cuoi') errors.push('File không phải sao lưu của Cưới chúng mình hay Quản lý cưới.');
    if (data.version !== undefined && data.version !== 1 && data.version !== 2) errors.push('Phiên bản file sao lưu không hỗ trợ (chỉ đọc version 1 và 2).');
    if (!Array.isArray(data.groups) || !Array.isArray(data.guests)) errors.push('File không đúng định dạng sao lưu.');
    if (errors.length) return { ok: false, errors };
    if (data.groups.length === 0 && data.guests.length === 0) errors.push('File không có khách và nhóm nào, không thay thế để tránh xóa sạch dữ liệu.');
    const seenGuest = new Set();
    data.guests.forEach((g) => {
      if (!g || !g.name || !String(g.name).trim() || (g.side !== 'trai' && g.side !== 'gai') || (g.amount !== null && g.amount !== undefined && (!Number.isInteger(g.amount) || g.amount < 0))) errors.push('File có khách mời không hợp lệ (thiếu tên, sai bên hoặc sai tiền).');
      else if (g.id) { if (seenGuest.has(g.id)) errors.push('File có khách trùng id.'); else seenGuest.add(g.id); }
    });
    const seenGroup = new Set();
    data.groups.forEach((gr) => {
      if (!gr || !gr.id || !gr.name || !String(gr.name).trim() || (gr.side !== 'trai' && gr.side !== 'gai')) errors.push('File có nhóm không hợp lệ (thiếu tên hoặc sai bên).');
      else if (seenGroup.has(gr.id)) errors.push('File có nhóm trùng id.'); else seenGroup.add(gr.id);
    });
    if (Array.isArray(data.chiThu)) {
      const badCT = data.chiThu.find((x) => !x || typeof x.name !== 'string' || !x.name.trim() || !Number.isInteger(x.amount) || x.amount < 0 || (x.kind !== 'chi' && x.kind !== 'thu' && x.kind !== 'du-kien'));
      if (badCT) errors.push('File có dòng Thu chi không hợp lệ.');
    }
    if (Array.isArray(data.phongBiNgoai)) {
      const badPB = data.phongBiNgoai.find((x) => !x || typeof x.name !== 'string' || !x.name.trim() || !Number.isInteger(x.amount) || x.amount <= 0);
      if (badPB) errors.push('File có phong bì ngoài danh sách không hợp lệ.');
    }
    if (Array.isArray(data.mungLai)) {
      const badML = data.mungLai.find((x) => !x || typeof x.name !== 'string' || !x.name.trim() || !Number.isInteger(x.amount) || x.amount <= 0 || typeof x.occasion !== 'string' || !x.occasion);
      if (badML) errors.push('File có dòng đi mừng không hợp lệ.');
    }
    const hasChiThu = Array.isArray(data.chiThu);
    const hasPhongBi = Array.isArray(data.phongBiNgoai);
    const hasMungLai = Array.isArray(data.mungLai);
    const hasCustom = Array.isArray(data.customStatuses);
    if (!hasChiThu) warnings.push('File này không chứa Thu chi, giữ nguyên Thu chi trên máy.');
    if (!hasPhongBi) warnings.push('File này không chứa Phong bì ngoài danh sách, giữ nguyên trên máy.');
    if (!hasMungLai) warnings.push('File này không chứa Sổ mình đi mừng, giữ nguyên trên máy.');
    return { ok: errors.length === 0, errors, warnings, hasChiThu, hasPhongBi, hasMungLai, hasCustom,
      counts: { groups: data.groups.length, guests: data.guests.length, chiThu: hasChiThu ? data.chiThu.length : null, mungLai: hasMungLai ? data.mungLai.length : null, phongBi: hasPhongBi ? data.phongBiNgoai.length : null } };
  }

  // ---------- Nhập JSON ----------
  function newReport(mode) {
    return { mode, groupsAdded: 0, guestsAdded: 0, groupsSkipped: 0, guestsSkipped: 0,
      groupsRenamed: [], groupsNumbered: [], orphansMoved: 0, keptSections: [],
      customAdded: 0, customRemoved: 0, mungLaiAdded: 0, chiThuAdded: 0, phongBiAdded: 0,
      autoBackupName: '', autoBackupFailed: false, warnings: [] };
  }
  // Khách mồ côi nhóm (groupId không có trong danh sách nhóm cuối) → đưa về
  // nhóm 'Khác' cùng bên (tạo nếu chưa có). Trả về số khách đã chuyển.
  function fixOrphans(cleanGroups, cleanGuests, report) {
    const ids = new Set(cleanGroups.map((g) => g.id));
    let moved = 0;
    cleanGuests.forEach((g) => {
      if (g.groupId && !ids.has(g.groupId)) {
        let other = cleanGroups.find((x) => x.side === g.side && x.name.toLowerCase() === 'khác');
        if (!other) {
          other = { id: DB.uid(), side: g.side, name: 'Khác', order: 999, createdAt: DB.nowISO() };
          cleanGroups.push(other);
          ids.add(other.id);
        }
        g.groupId = other.id;
        moved++;
      }
    });
    if (report) report.orphansMoved = moved;
    return moved;
  }
  function saveLocalLists() {
    try { localStorage.setItem(LS.customStatuses, JSON.stringify(customStatuses)); } catch (e) {}
    try { localStorage.setItem(LS.mungLai, JSON.stringify(mungLaiItems)); } catch (e) {}
    try { localStorage.setItem(LS.chiThu, JSON.stringify(chiThuItems)); } catch (e) {}
    try { localStorage.setItem(LS.phongBi, JSON.stringify(outsideEnvelopes)); } catch (e) {}
  }
  function loadLocalLists() {
    try { const v = JSON.parse(localStorage.getItem(LS.customStatuses) || '[]'); if (Array.isArray(v)) customStatuses = v; } catch (e) {}
    try { const v = JSON.parse(localStorage.getItem(LS.mungLai) || '[]'); if (Array.isArray(v)) mungLaiItems = v; } catch (e) {}
    try { const v = JSON.parse(localStorage.getItem(LS.chiThu) || '[]'); if (Array.isArray(v)) chiThuItems = v; } catch (e) {}
    try { const v = JSON.parse(localStorage.getItem(LS.phongBi) || '[]'); if (Array.isArray(v)) outsideEnvelopes = v; } catch (e) {}
  }
  function renderImportSummary(v) {
    const el = $('#importSummary');
    if (!el || !v) return;
    const cell = (fileCount, currentCount, label) => {
      if (fileCount === null || fileCount === undefined) return '<div><span>' + esc(label) + '</span><b>Hiện có ' + currentCount + ' • File không có mục này, giữ nguyên</b></div>';
      return '<div><span>' + esc(label) + '</span><b>Hiện có ' + currentCount + ' • Trong file ' + fileCount + '</b></div>';
    };
    el.innerHTML =
      '<div class="combined" style="margin-top:8px;text-align:left">' +
      cell(v.counts.groups, groups.length, 'Nhóm') +
      cell(v.counts.guests, guests.length, 'Khách') +
      cell(v.counts.chiThu, chiThuItems.length, 'Dòng Thu chi') +
      cell(v.counts.mungLai, mungLaiItems.length, 'Lượt Tiền mình đi mừng') +
      cell(v.counts.phongBi, outsideEnvelopes.length, 'Phong bì ngoài danh sách') +
      '</div>' +
      (v.warnings.length ? '<p class="muted small" style="margin:8px 0 0">' + v.warnings.map(esc).join('<br>') + '</p>' : '') +
      '<p class="muted small" style="margin:8px 0 0">Gộp: thêm mục mới, mục trùng id thì bỏ qua. Thay thế: chụp trong máy và tải sao lưu trước, rồi mới xóa và ghi trong một giao dịch.</p>';
  }
  function renderImportReport(r) {
    const el = $('#importReportModal');
    if (!el || !r) return;
    const lines = [];
    lines.push('Đã nhập xong (' + (r.mode === 'merge' ? 'Gộp' : 'Thay thế') + '): ' + r.groupsAdded + ' nhóm mới, ' + r.guestsAdded + ' khách mới.');
    if (r.groupsSkipped || r.guestsSkipped) lines.push('Bỏ qua trùng id: ' + r.groupsSkipped + ' nhóm, ' + r.guestsSkipped + ' khách.');
    r.groupsRenamed.forEach((x) => lines.push('Đổi tên nhóm do chứa \u2019 > \u2019: \u2018' + x.from + '\u2019 → \u2018' + x.to + '\u2019.'));
    r.groupsNumbered.forEach((x) => lines.push('Trùng tên nhóm, đánh số: \u2018' + x.from + '\u2019 → \u2018' + x.to + '\u2019.'));
    if (r.orphansMoved) lines.push('Khách mồ côi nhóm: ' + r.orphansMoved + ' khách đã đưa về nhóm \u2018Khác\u2019.');
    if (r.customAdded) lines.push('Trạng thái tự thêm: thêm ' + r.customAdded + ' mục.');
    if (r.customRemoved) lines.push('Trạng thái tự thêm: bỏ ' + r.customRemoved + ' mục (không có trong file).');
    if (r.mungLaiAdded) lines.push('Sổ mình đi mừng: thêm ' + r.mungLaiAdded + ' lượt.');
    if (r.chiThuAdded) lines.push('Thu chi: thêm ' + r.chiThuAdded + ' dòng.');
    if (r.phongBiAdded) lines.push('Phong bì ngoài danh sách: thêm ' + r.phongBiAdded + ' mục.');
    if (r.keptSections.length) lines.push('Giữ nguyên trên máy do file thiếu: ' + r.keptSections.join(', ') + '.');
    if (r.autoBackupName) lines.push('Đã bấm tải file sao lưu trước khi nhập: ' + r.autoBackupName + ' (chưa xác nhận trình duyệt đã lưu xong).');
    if (r.autoBackupFailed) lines.push('Không tải được file sao lưu tự động, nhưng ảnh chụp trong máy đã lưu — vẫn nhập được.');
    if (r.warnings.length) lines.push(r.warnings.join(' '));
    el.innerHTML = lines.map((l) => '<p>' + esc(l) + '</p>').join('');
    el.hidden = false;
    const closeBtn = $('#btnImportReportClose');
    if (closeBtn) closeBtn.hidden = false;
  }

  function applyMerge(data, v) {
    const report = newReport('merge');
    report.warnings = v.warnings.slice();
    // Ảnh chụp trước khi nhập là lớp bảo vệ chính: chụp hỏng thì CHẶN
    // nhập (trả về promise reject để bên gọi báo lỗi, dữ liệu không đổi).
    // Tải file chỉ là lớp phụ: tải hỏng thì ghi chú vào báo cáo, vẫn nhập.
    const ab = autoBackupBeforeImport('quan-ly-cuoi-sao-luu-truoc-nhap');
    if (!ab.snapshotOk) {
      const err = new Error('Không lưu được bản chụp trong máy (' + ab.snapshotError + '). Chưa nhập gì cả — hãy bấm Xuất sao lưu trong Cài đặt để cất file ra ngoài rồi thử lại.');
      err.snapshotFailed = true;
      return Promise.reject(err);
    }
    report.autoBackupName = ab.downloadName;
    report.autoBackupFailed = ab.downloadAttempted && !ab.downloadStarted;
    const existingGroupNames = groups.map((g) => g.side + '\u0000' + g.name.toLowerCase());
    const cleanGroups = sanitizeImportedGroupsList(data.groups, data.groups, existingGroupNames, report);
    const existingGroupIds = new Set(groups.map((g) => g.id));
    const groupsToAdd = [];
    cleanGroups.forEach((g) => {
      if (existingGroupIds.has(g.id)) { report.groupsSkipped++; return; }
      groupsToAdd.push(g);
    });
    const newCustom = sanitizeCustomStatusesList(data.customStatuses);
    if (newCustom !== null) {
      newCustom.forEach((s) => {
        if (!getAllStatuses().some((x) => x.id === s.id || x.label.toLowerCase() === s.label.toLowerCase())) { customStatuses.push(s); report.customAdded++; }
      });
    } else report.keptSections.push('Trạng thái tự thêm');
    const allowedReturned = new Set(getAllStatuses().map((s) => s.id));
    const cleanGuests = data.guests.map((g) => sanitizeImportedGuest(g, allowedReturned));
    const existingGuestIds = new Set(guests.map((g) => g.id));
    const guestsToAdd = [];
    cleanGuests.forEach((g) => {
      if (existingGuestIds.has(g.id)) { report.guestsSkipped++; return; }
      guestsToAdd.push(g);
    });
    // Khách mồ côi nhóm (kể cả khách trong file trỏ tới nhóm không có trong
    // file lẫn trên máy) → về 'Khác'. Nhóm 'Khác' tạo thêm cũng được tính.
    const allGroupsForFix = groups.concat(groupsToAdd);
    const beforeKhac = allGroupsForFix.length;
    fixOrphans(allGroupsForFix, guestsToAdd, report);
    const khacCreated = allGroupsForFix.slice(beforeKhac);
    if (Array.isArray(data.mungLai)) {
      const ids = new Set(mungLaiItems.map((x) => x.id));
      sanitizeMungLaiList(data.mungLai).forEach((x) => { if (!ids.has(x.id)) { mungLaiItems.push(x); ids.add(x.id); report.mungLaiAdded++; } });
    } else report.keptSections.push('Sổ mình đi mừng');
    if (Array.isArray(data.chiThu)) {
      const clean = sanitizeChiThuList(data.chiThu);
      const ids = new Set(chiThuItems.map((x) => x.id));
      clean.forEach((x) => { if (!ids.has(x.id)) { chiThuItems.push(x); ids.add(x.id); report.chiThuAdded++; } });
    } else report.keptSections.push('Thu chi');
    if (Array.isArray(data.phongBiNgoai)) {
      const clean = sanitizePhongBiList(data.phongBiNgoai);
      const ids = new Set(outsideEnvelopes.map((x) => x.id));
      clean.forEach((x) => { if (!ids.has(x.id)) { outsideEnvelopes.push(x); ids.add(x.id); report.phongBiAdded++; } });
    } else report.keptSections.push('Phong bì ngoài danh sách');
    const ops = [];
    groupsToAdd.concat(khacCreated).forEach((g) => ops.push(DB.saveGroup(g)));
    guestsToAdd.forEach((g) => ops.push(DB.saveGuest(g)));
    report.groupsAdded = groupsToAdd.length + khacCreated.length;
    report.guestsAdded = guestsToAdd.length;
    return Promise.all(ops).then(() => {
      saveLocalLists();
      return load();
    }).then(() => report);
  }

  async function applyReplace(data, v) {
    const report = newReport('replace');
    report.warnings = v.warnings.slice();
    report.autoBackupName = replaceDownloadName || '';
    report.autoBackupFailed = !!replaceDownloadFailed;
    const newCustom = sanitizeCustomStatusesList(data.customStatuses);
    const allowedReturned = new Set(DEFAULT_STATUSES.concat(customStatuses, newCustom || []).map((s) => s.id));
    const cleanGroups = sanitizeImportedGroupsList(data.groups, data.groups, [], report);
    const cleanGuests = data.guests.map((g) => sanitizeImportedGuest(g, allowedReturned));
    fixOrphans(cleanGroups, cleanGuests, report);
    const newMungLai = Array.isArray(data.mungLai) ? sanitizeMungLaiList(data.mungLai) : null;
    const newChiThu = sanitizeChiThuList(data.chiThu);
    const newPhongBi = sanitizePhongBiList(data.phongBiNgoai);
    if (newCustom === null) report.keptSections.push('Trạng thái tự thêm');
    if (newMungLai === null) report.keptSections.push('Sổ mình đi mừng');
    if (newChiThu === null) report.keptSections.push('Thu chi');
    if (newPhongBi === null) report.keptSections.push('Phong bì ngoài danh sách');
    if (newCustom !== null) {
      report.customAdded = newCustom.filter((s) => !customStatuses.some((x) => x.id === s.id)).length;
      report.customRemoved = customStatuses.filter((s) => !newCustom.some((x) => x.id === s.id)).length;
    }
    report.groupsAdded = cleanGroups.length;
    report.guestsAdded = cleanGuests.length;
    const oldGroups = groups.slice();
    const oldGuests = guests.slice();
    const oldCustom = customStatuses.slice();
    const oldMungLai = mungLaiItems.slice();
    const oldChiThu = chiThuItems.slice();
    const oldPhongBi = outsideEnvelopes.slice();
    try {
      await DB.replaceAll(cleanGroups, cleanGuests);
      try {
        if (newCustom !== null) setLSOrThrow(LS.customStatuses, JSON.stringify(newCustom));
        if (newMungLai !== null) setLSOrThrow(LS.mungLai, JSON.stringify(newMungLai));
        if (newChiThu !== null) setLSOrThrow(LS.chiThu, JSON.stringify(newChiThu));
        if (newPhongBi !== null) setLSOrThrow(LS.phongBi, JSON.stringify(newPhongBi));
      } catch (writeErr) {
        // Ghi LocalStorage lỗi sau khi IndexedDB đã ghi xong: khôi phục
        // IndexedDB từ bản cũ. Nếu khôi phục này cũng lỗi thì dữ liệu có
        // thể đang dở dang — báo rõ, KHÔNG xóa bản chụp để còn Hoàn tác.
        try {
          await DB.replaceAll(oldGroups, oldGuests);
          groups = oldGroups; guests = oldGuests;
          customStatuses = oldCustom; mungLaiItems = oldMungLai; chiThuItems = oldChiThu; outsideEnvelopes = oldPhongBi;
          setLSOrThrow(LS.customStatuses, JSON.stringify(oldCustom));
          setLSOrThrow(LS.mungLai, JSON.stringify(oldMungLai));
          setLSOrThrow(LS.chiThu, JSON.stringify(oldChiThu));
          setLSOrThrow(LS.phongBi, JSON.stringify(oldPhongBi));
        } catch (restoreErr) {
          const e2 = new Error('Khôi phục sau lỗi cũng chưa xong.');
          e2.restoreFailed = true;
          throw e2;
        }
        throw writeErr;
      }
      groups = cleanGroups; guests = cleanGuests;
      if (newCustom !== null) customStatuses = newCustom;
      if (newMungLai !== null) mungLaiItems = newMungLai;
      if (newChiThu !== null) chiThuItems = newChiThu;
      if (newPhongBi !== null) outsideEnvelopes = newPhongBi;
      await load();
      return report;
    } catch (err) {
      err._report = report;
      throw err;
    }
  }

  // ---------- Khóa Cài đặt ----------
  function storedKey() {
    try { return (localStorage.getItem(LS.key) || '').trim(); } catch (e) { return ''; }
  }
  function isUnlocked() { return !!keySession; }
  function updateSettingsGate() {
    const gate = $('#keyGate');
    const content = $('#settingsContent');
    if (!gate || !content) return;
    if (isUnlocked()) { gate.hidden = true; content.hidden = false; }
    else { gate.hidden = false; content.hidden = true; }
  }
  function enterKey(key, remember) {
    if (!key || key.length < 12) { toast('Mã phải dài tối thiểu 12 ký tự.'); return false; }
    keySession = key;
    if (remember) { try { localStorage.setItem(LS.key, key); } catch (e) {} }
    updateSettingsGate();
    updateUndoUI();
    return true;
  }
  function forgetKey() {
    try { localStorage.removeItem(LS.key); } catch (e) {}
    keySession = '';
    const inp = $('#keyInput');
    if (inp) inp.value = '';
    const rem = $('#keyRemember');
    if (rem) rem.checked = false;
    updateSettingsGate();
    toast('Đã quên mã trên máy này.');
  }

  // ---------- Đồng bộ Sheet (vòng 63, TÙY CHỌN) ----------
  // App vẫn đủ dùng khi không có Sheet: màn này chỉ đọc/so sánh rồi ghi
  // từng dòng có duyệt, KHÔNG ghi hàng loạt, KHÔNG tự động. Tiền mừng
  // KHÔNG xuất hiện ở màn này và KHÔNG gửi lên Sheet.
  // Mọi action đọc/ghi danh sách đều cần mã (hàm needKey phía server —
  // sai mã trả {ok:false, error:'key'}; thử sai 10 lần trong 15 phút
  // thì trả {ok:false, error:'locked'} — vòng 73, mã đúng vẫn qua và
  // đặt lại bộ đếm). Mã lỗi là 'key'/'locked'; needKey chỉ là
  // tên hàm kiểm tra trong Code.gs, không phải mã lỗi. Mã lấy từ phiên
  // (keySession) hoặc mã đã lưu (qlc_manager_key), KHÔNG nhúng trong code.
  let syncSheetRows = null; // bản Sheet vừa đọc (để duyệt/so sánh lại)
  let syncBusy = false;

  function sheetKey() { return keySession || storedKey(); }
  function syncMsg() { return 'Mã khóa không đúng hoặc chưa nhập — nhập mã ở mục "Mã khóa quản lý" bên dưới rồi thử lại.'; }
  // POST tới /exec thật: fetch text/plain (không preflight) theo mẫu
  // thiệp tay. Thử lại 1 lần sau 900ms CHỈ khi fetch lỗi (mất mạng);
  // sai mã thì KHÔNG tự thử lại. Lỗi JSON nào cũng trả về ngay, không
  // tự gửi lại — kể cả 'locked' (máy chủ tạm khóa sau 10 lần sai mã
  // trong 15 phút, vòng 73). Trả về JSON đã parse, hoặc
  // {ok:false, error:'network'} khi cả 2 lần đều không gọi được.
  // Hết giờ mỗi lần thử: 30 giây (Apps Script lúc khởi động lạnh có thể
  // mất vài giây). Hết giờ thì hủy fetch, thử lại 1 lần rồi trả 'network'
  // — POST không bao giờ treo mãi: mọi nhánh sau await (thành công, lỗi
  // server, lỗi mạng, hết giờ) đều thay toast dính bằng toast thường và
  // trả lại syncBusy. Mỗi lần thử dùng AbortController riêng (không dùng
  // chung signal, vì signal đã abort thì lần thử lại sẽ hủy ngay).
  async function sheetPost(action, body) {
    const payload = Object.assign({ action: action }, body || {});
    payload.key = (body && body.key) || sheetKey();
    const opts = { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) };
    for (let attempt = 0; attempt < 2; attempt++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 30000);
      try {
        const r = await fetch(SHEET_API_URL, Object.assign({}, opts, { signal: ctrl.signal }));
        const data = await r.json();
        if (data && data.error === 'key') {
          // Sai mã: xóa mã ĐÃ LƯU trên máy. keySession giữ nguyên để
          // người dùng còn ở trong Cài đặt và nhập lại mã.
          // 'locked' KHÔNG xóa mã đã lưu (vòng 73): mã đúng vẫn qua
          // được sau khi hết khóa, xóa mã lúc này là xóa oan.
          try { localStorage.removeItem(LS.key); } catch (e) {}
        }
        return data;
      } catch (e) {
        if (attempt === 0) await new Promise((res) => setTimeout(res, 900));
      } finally {
        clearTimeout(timer);
      }
    }
    return { ok: false, error: 'network' };
  }
  function setSyncStatus(text, showRetry) {
    const el = $('#syncStatus');
    if (el) { el.hidden = !text; el.textContent = text || ''; }
    const row = $('#syncRetryRow');
    if (row) row.hidden = !showRetry;
  }
  function syncErrorText(data) {
    if (!data) return 'Không có mạng hoặc máy chủ không trả lời — thử lại.';
    if (data.error === 'key') return syncMsg();
    if (data.error === 'network') return 'Không có mạng hoặc máy chủ không trả lời — thử lại.';
    if (data.error === 'changed') return 'Sheet vừa đổi — xem lại giá trị mới rồi duyệt lại.';
    if (data.error === 'not found') return 'Không tìm thấy khách này trên Sheet nữa.';
    if (data.error === 'invalid') return 'Dữ liệu gửi lên không hợp lệ — chưa ghi gì.';
    if (data.error === 'backup failed') return 'Sao lưu trên Sheet hỏng nên chưa ghi gì — thử lại sau.';
    if (data.error === 'busy') return 'Máy chủ đang bận — bấm Thử lại.';
    if (data.error === 'locked') return 'Máy chủ đang tạm khóa vì thử sai mã nhiều lần — đợi 15 phút rồi bấm Thử lại.';
    if (data.error) return 'Đồng bộ chưa xong: ' + data.error;
    return 'Đồng bộ chưa xong — thử lại.';
  }
  // Tên nhóm để so sánh/hiển thị ở màn đồng bộ: nhóm không có trên máy
  // (groupId trống hoặc đã xóa) thì là 'Nhóm không rõ' (khác hàm
  // groupName() dùng ở màn khác, trả 'Khác').
  function syncGroupName(g) {
    if (!g || !g.groupId) return 'Nhóm không rõ';
    const gr = groups.find((x) => x.id === g.groupId);
    return gr ? gr.name : 'Nhóm không rõ';
  }
  function sheetGroupName(row) {
    const n = String((row && row.group) || '').trim();
    return n || 'Nhóm không rõ';
  }
  function pronounEq(a, b) {
    return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  }
  // So sánh 5 trường tên/xưng hô/bên/nhóm/Đã mời. Xưng hô so KHÔNG phân
  // biệt hoa/thường (khách cũ trên Sheet có 'Anh', máy có 'anh' thì KHÔNG
  // báo đã đổi). Trả về danh sách tên trường lệch (rỗng = khớp).
  function syncDiffFields(local, sheet) {
    const diffs = [];
    if (String(local.name || '') !== String(sheet.name || '')) diffs.push('name');
    if (!pronounEq(local.pronoun, sheet.pronoun)) diffs.push('pronoun');
    if (String(local.side || '') !== String(sheet.side || '')) diffs.push('side');
    if (syncGroupName(local) !== sheetGroupName(sheet)) diffs.push('group');
    if (!!local.invited !== !!sheet.invited) diffs.push('invited');
    return diffs;
  }
  function localToSheetRow(g) {
    return { id: g.id, name: g.name, pronoun: (g.pronoun || '').trim().toLowerCase(), side: g.side, group: syncGroupName(g), invited: !!g.invited, orig: g.orig || '' };
  }
  // expected GỮ NGUYÊN hoa/thường của Sheet (KHÔNG ép thường): server so
  // expected KHỚP CHÍNH XÁC, nên Sheet có 'Anh' mà gửi 'anh' thì sẽ bị
  // trả 'changed' oan. Chỉ mô hình khách TRÊN MÁY mới lưu viết thường
  // (sanitizeImportedGuest / saveGuestForm / localToSheetRow). So sánh
  // DIFF vẫn không phân biệt hoa/thường với xưng hô (pronounEq).
  function sheetRowExpected(row) {
    return { name: row.name || '', pronoun: row.pronoun || '', side: row.side || '', group: row.group || '', invited: !!row.invited };
  }
  function compareSheetRows(sheetRows) {
    const byId = {};
    (sheetRows || []).forEach((r) => { if (r && r.id) byId[String(r.id)] = r; });
    const matched = [];
    const diff = [];
    let onlyLocal = [];
    const onlySheet = [];
    const seenSheet = {};
    guests.forEach((g) => {
      const s = byId[String(g.id)];
      if (!s) { onlyLocal.push(g); return; }
      seenSheet[String(g.id)] = true;
      const fields = syncDiffFields(g, s);
      if (!fields.length) matched.push(g);
      else diff.push({ local: g, sheet: s, fields });
    });
    (sheetRows || []).forEach((r) => {
      if (r && r.id && !seenSheet[String(r.id)]) onlySheet.push(r);
    });
    // Có thể trùng tên: chỉ gợi ý, không tự gộp — chuẩn hóa tên (bỏ
    // khoảng trắng thừa, không phân biệt hoa/thường, bỏ dấu).
    const maybe = [];
    onlyLocal.forEach((g) => {
      onlySheet.forEach((r) => {
        if (normSearch(g.name) && normSearch(g.name) === normSearch(r.name)) {
          maybe.push({ local: g, sheet: r });
        }
      });
    });
    // Mới nhất trước (vòng 109): khách vừa thêm (chưa lên Sheet) phải ở
    // đầu mục 'Chỉ có trên máy' và mục 'Khác nhau', không ở cuối danh sách.
    onlyLocal = sortGuestsNewest(onlyLocal);
    diff.sort((a, b) =>
      String(b.local.createdAt || '').localeCompare(String(a.local.createdAt || '')) ||
      String(a.local.name).localeCompare(String(b.local.name), 'vi'));
    return { matched, diff, onlyLocal, onlySheet, maybe };
  }
  function syncFieldLabel(f) {
    return { name: 'Tên', pronoun: 'Xưng hô', side: 'Bên', group: 'Nhóm', invited: 'Đã mời' }[f] || f;
  }
  // Bên hiển thị giá trị thật của Sheet: 'trai'/'gai' → 'Nhà trai'/'Nhà gái',
  // giá trị khác (dữ liệu cũ lạ) hiện nguyên văn để anh thấy trước khi ghi.
  function syncSideText(s) {
    if (s === 'trai') return 'Nhà trai';
    if (s === 'gai') return 'Nhà gái';
    return String(s == null ? '' : s) + ' (không phải trai/gái)';
  }
  function syncFieldText(local, sheet, f) {
    const show = (v) => (v === '' || v === null || v === undefined) ? '(trống)' : String(v);
    if (f === 'side') return 'Bên: máy “' + syncSideText(local.side) + '” / Sheet “' + syncSideText(sheet.side) + '”';
    if (f === 'group') return 'Nhóm: máy “' + show(syncGroupName(local)) + '” / Sheet “' + show(sheetGroupName(sheet)) + '”';
    if (f === 'invited') return 'Đã mời: máy “' + (local.invited ? 'Đã mời' : 'Chưa mời') + '” / Sheet “' + (sheet.invited ? 'Đã mời' : 'Chưa mời') + '”';
    if (f === 'pronoun') return 'Xưng hô: máy “' + show(local.pronoun) + '” / Sheet “' + show(sheet.pronoun) + '”';
    return 'Tên: máy “' + show(local.name) + '” / Sheet “' + show(sheet.name) + '”';
  }
  function renderSync() {
    const box = $('#syncResults');
    if (!box || !syncSheetRows) return;
    const c = compareSheetRows(syncSheetRows);
    box.hidden = false;
    $('#syncSummary').textContent = 'Khớp hoàn toàn: ' + c.matched.length + ' khách • Khác nhau: ' + c.diff.length + ' • Chỉ có trên máy: ' + c.onlyLocal.length + ' • Chỉ có trên Sheet: ' + c.onlySheet.length + ' • Có thể trùng: ' + c.maybe.length;
    const diffEl = $('#syncDiff');
    diffEl.innerHTML = c.diff.length ? '<h4>Khác nhau (' + c.diff.length + ')</h4>' + c.diff.map((d) => {
      const invitedOnly = d.fields.length === 1 && d.fields[0] === 'invited';
      return '<div class="sync-row" data-id="' + esc(d.local.id) + '">' +
        '<div class="sync-name">' + esc(linkDisplayName(d.local)) + '</div>' +
        '<div class="muted small">' + d.fields.map((f) => esc(syncFieldText(d.local, d.sheet, f))).join('<br>') + '</div>' +
        '<div class="moi-actions">' +
        '<button type="button" class="btn-secondary" data-sync-act="from-sheet" data-id="' + esc(d.local.id) + '">Lấy từ Sheet</button>' +
        '<button type="button" class="btn-primary" data-sync-act="to-sheet" data-id="' + esc(d.local.id) + '">Ghi lên Sheet</button>' +
        (d.fields.indexOf('invited') !== -1 ? '<button type="button" class="btn-secondary" data-sync-act="set-invited" data-id="' + esc(d.local.id) + '">Đổi Đã mời</button>' : '') +
        '</div>' + (invitedOnly ? '<div class="muted small">Chỉ khác Đã mời — có thể bấm “Đổi Đã mời” thay cho “Ghi lên Sheet”.</div>' : '') +
        '</div>';
    }).join('') : '';
    const onlyLocalEl = $('#syncOnlyLocal');
    onlyLocalEl.innerHTML = c.onlyLocal.length ? '<h4>Chỉ có trên máy (' + c.onlyLocal.length + ')</h4>' + c.onlyLocal.map((g) => {
      return '<div class="sync-row" data-id="' + esc(g.id) + '">' +
        '<div class="sync-name">' + esc(linkDisplayName(g)) + '</div>' +
        '<div class="muted small">' + esc(sideName(g.side)) + ' • ' + esc(syncGroupName(g)) + '</div>' +
        '<div class="moi-actions"><button type="button" class="btn-primary" data-sync-act="add-to-sheet" data-id="' + esc(g.id) + '">Thêm lên Sheet</button></div></div>';
    }).join('') : '';
    const onlySheetEl = $('#syncOnlySheet');
    onlySheetEl.innerHTML = c.onlySheet.length ? '<h4>Chỉ có trên Sheet (' + c.onlySheet.length + ')</h4>' + c.onlySheet.map((r) => {
      return '<div class="sync-row" data-id="' + esc(String(r.id)) + '">' +
        '<div class="sync-name">' + esc(String(r.name || '')) + '</div>' +
        '<div class="muted small">' + esc(sideName(r.side)) + ' • ' + esc(sheetGroupName(r)) + '</div>' +
        '<div class="moi-actions"><button type="button" class="btn-primary" data-sync-act="add-to-local" data-id="' + esc(String(r.id)) + '">Thêm vào máy</button></div></div>';
    }).join('') : '';
    const maybeEl = $('#syncMaybe');
    maybeEl.innerHTML = c.maybe.length ? '<h4>Có thể trùng tên (' + c.maybe.length + ') — chỉ gợi ý, không tự gộp</h4>' + c.maybe.map((p) => {
      return '<div class="sync-row"><div class="muted small">Trên máy: ' + esc(linkDisplayName(p.local)) + ' • Trên Sheet: ' + esc(String(p.sheet.name || '')) + ' — kiểm tra rồi xử lý từng dòng ở mục trên.</div></div>';
    }).join('') : '';
    box.querySelectorAll('button[data-sync-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.id;
        const act = b.dataset.syncAct;
        if (act === 'from-sheet') syncFromSheet(id);
        else if (act === 'to-sheet') syncToSheet(id);
        else if (act === 'set-invited') syncSetInvited(id);
        else if (act === 'add-to-sheet') syncAddToSheet(id);
        else if (act === 'add-to-local') syncAddToLocal(id);
      });
    });
  }
  // Đọc lại danh sách trên Sheet rồi mở màn So sánh.
  async function runSyncCompare() {
    if (syncBusy) return;
    syncBusy = true;
    setSyncStatus('Đang tải danh sách trên Sheet…', false);
    const data = await sheetPost('getGuestLinks', {});
    syncBusy = false;
    if (!data || data.ok !== true) {
      setSyncStatus(syncErrorText(data), true);
      return;
    }
    syncSheetRows = (data.links || data.guests || []).slice();
    setSyncStatus('', false);
    renderSync();
    renderAllKhach();
    toast('Đã tải xong danh sách trên Sheet.');
  }
  // Tìm (hoặc tạo) nhóm trên máy theo tên + bên; tên trống → groupId ''.
  async function syncFindOrCreateGroup(name, side) {
    const n = String(name || '').trim();
    if (!n) return '';
    const found = groups.find((g) => g.side === side && g.name.toLowerCase() === n.toLowerCase());
    if (found) return found.id;
    const g = await createGroup(side, n);
    return g.id;
  }
  // (a) Lấy từ Sheet: ghi giá trị Sheet vào máy (chỉ 5 trường so sánh;
  // orig giữ nguyên như khi sửa tên khách đã mời).
  async function syncFromSheet(id) {
    const row = (syncSheetRows || []).find((r) => String(r.id) === String(id));
    const g = guests.find((x) => String(x.id) === String(id));
    if (!row || !g) return;
    try {
      const groupId = await syncFindOrCreateGroup(row.group, row.side);
      const next = Object.assign({}, g, {
        name: String(row.name || '').trim(),
        pronoun: String(row.pronoun || '').trim().toLowerCase(),
        side: (row.side === 'gai' ? 'gai' : 'trai'),
        groupId, invited: !!row.invited, updatedAt: DB.nowISO(),
      });
      await DB.saveGuest(next);
      const i = guests.findIndex((x) => x.id === g.id);
      if (i >= 0) guests[i] = next;
      renderSync();
      renderAllKhach();
      toast('Đã lấy giá trị từ Sheet cho “' + next.name + '”.');
    } catch (e) { toast('Lấy từ Sheet chưa xong: ' + (e && e.message ? e.message : 'lỗi không rõ.')); }
  }
  // (a) Ghi lên Sheet: đọc lại getGuestLinks TRƯỚC khi gửi; lệch với giá
  // trị đã duyệt thì hiện giá trị mới để duyệt lại thay vì gửi.
  async function syncToSheet(id) {
    if (syncBusy) return;
    const g = guests.find((x) => String(x.id) === String(id));
    if (!g) return;
    const shown = (syncSheetRows || []).find((r) => String(r.id) === String(id));
    if (!shown) { toast('Không thấy khách này trên Sheet nữa — bấm “So sánh với Sheet” để tải lại.'); return; }
    const expected = sheetRowExpected(shown);
    syncBusy = true;
    setSyncStatus('Đang đọc lại Sheet để kiểm tra trước khi ghi…', false);
    const fresh = await sheetPost('getGuestLinks', {});
    if (!fresh || fresh.ok !== true) {
      syncBusy = false;
      setSyncStatus(syncErrorText(fresh), true);
      return;
    }
    syncSheetRows = (fresh.links || fresh.guests || []).slice();
    const cur = syncSheetRows.find((r) => String(r.id) === String(id));
    if (!cur) {
      syncBusy = false;
      renderSync();
      toast('Khách này không còn trên Sheet nữa — xem lại danh sách rồi duyệt lại.');
      return;
    }
    const curExp = sheetRowExpected(cur);
    const changed = ['name', 'pronoun', 'side', 'group', 'invited'].some((f) => {
      if (f === 'pronoun') return !pronounEq(curExp.pronoun, expected.pronoun);
      return String(curExp[f]) !== String(expected[f]) || (f === 'invited' && !!curExp.invited !== !!expected.invited);
    });
    if (changed) {
      syncBusy = false;
      renderSync();
      toast('Sheet vừa đổi — xem lại giá trị mới rồi duyệt lại.');
      return;
    }
    const row = localToSheetRow(g);
    // Đổi chữ trạng thái sang đúng giai đoạn ghi (trước đó đang hiện chữ
    // 'Đang đọc lại Sheet…' của giai đoạn kiểm tra) để nhìn thấy ngay là
    // app đang ghi, không còn chữ nhỏ mờ khó nhận biết.
    setSyncStatus('Đang ghi lên Sheet…', false);
    const data = await sheetPost('updateGuest', {
      id: g.id, name: row.name, pronoun: row.pronoun, side: row.side,
      group: row.group, orig: row.orig, expected: expected,
    });
    syncBusy = false;
    if (!data || data.ok !== true) {
      if (data && data.error === 'changed' && data.current) {
        const i = syncSheetRows.findIndex((r) => String(r.id) === String(id));
        if (i >= 0) syncSheetRows[i] = Object.assign({}, syncSheetRows[i], data.current);
        renderSync();
        toast('Sheet vừa đổi — xem lại giá trị mới rồi duyệt lại.');
        return;
      }
      setSyncStatus(syncErrorText(data), true);
      toast(syncErrorText(data));
      return;
    }
    const i = syncSheetRows.findIndex((r) => String(r.id) === String(id));
    // Server chỉ ghi tên/xưng hô/bên/nhóm/tên gốc, KHÔNG chạm Đã mời —
    // nên cache cũng chỉ cập nhật các cột đó (invited trên Sheet giữ
    // nguyên giá trị cũ, vẫn có thể lệch với máy).
    if (i >= 0) syncSheetRows[i] = Object.assign({}, syncSheetRows[i], { name: row.name, pronoun: row.pronoun, side: row.side, group: row.group, orig: row.orig });
    setSyncStatus('', false);
    renderSync();
    toast('Đã ghi lên Sheet cho “' + row.name + '”.');
  }
  // (e) Đổi Đã mời: chỉ đổi cột Đã mời trên Sheet theo giá trị trên máy.
  async function syncSetInvited(id) {
    if (syncBusy) return;
    const g = guests.find((x) => String(x.id) === String(id));
    if (!g) return;
    syncBusy = true;
    const data = await sheetPost('setInvited', { id: g.id, invited: !!g.invited });
    syncBusy = false;
    if (!data || data.ok !== true) {
      setSyncStatus(syncErrorText(data), true);
      toast(syncErrorText(data));
      return;
    }
    const i = (syncSheetRows || []).findIndex((r) => String(r.id) === String(id));
    if (i >= 0) syncSheetRows[i] = Object.assign({}, syncSheetRows[i], { invited: !!g.invited });
    renderSync();
    toast('Đã đổi Đã mời trên Sheet cho “' + g.name + '”.');
  }
  // (b) Thêm lên Sheet: addGuests (server bỏ qua id trùng).
  async function syncAddToSheet(id) {
    if (syncBusy) return;
    const g = guests.find((x) => String(x.id) === String(id));
    if (!g) return;
    const row = localToSheetRow(g);
    syncBusy = true;
    setSyncStatus('Đang thêm lên Sheet…', false);
    toast('Đang thêm lên Sheet…', true);
    const data = await sheetPost('addGuests', { guests: [row] });
    syncBusy = false;
    if (!data || data.ok !== true) {
      setSyncStatus(syncErrorText(data), true);
      toast(syncErrorText(data));
      return;
    }
    if (!syncSheetRows.some((r) => String(r.id) === String(id))) syncSheetRows.push(Object.assign({}, row));
    setSyncStatus('', false);
    renderSync();
    toast('Đã thêm lên Sheet: “' + row.name + '”.');
  }
  // (c) Thêm vào máy: tạo khách mới từ dòng Sheet (nhóm tìm hoặc tạo).
  async function syncAddToLocal(id) {
    const row = (syncSheetRows || []).find((r) => String(r.id) === String(id));
    if (!row) return;
    if (guests.some((x) => String(x.id) === String(id))) { renderSync(); return; }
    try {
      const side = row.side === 'gai' ? 'gai' : 'trai';
      const groupId = await syncFindOrCreateGroup(row.group, side);
      const now = DB.nowISO();
      const g = { id: String(row.id), side, name: String(row.name || '').trim(), pronoun: String(row.pronoun || '').trim().toLowerCase() || 'bạn', orig: String(row.orig || ''), cardName: '', groupId, invited: !!row.invited, amount: null, returned: 'cho', peopleCount: null, note: '', createdAt: now, updatedAt: now };
      await DB.saveGuest(g);
      guests.push(g);
      renderSync();
      renderAllKhach();
      toast('Đã thêm vào máy: “' + g.name + '”.');
    } catch (e) { toast('Thêm vào máy chưa xong: ' + (e && e.message ? e.message : 'lỗi không rõ.')); }
  }

  // ---------- Màn Khách (vòng 60) ----------
  // Chuẩn hóa để tìm kiếm: viết thường, bỏ dấu, 'đ' → 'd', gộp khoảng trắng.
  function normSearch(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }
  // Dòng mô tả dưới tiêu đề (vòng 67): số khách + số đã mời, cập nhật
  // theo dữ liệu thật (thay câu mục tiêu dự án cũ).
  function updateHeaderStats() {
    const el = $('#appSubtitle');
    if (!el) return;
    const invited = guests.filter((g) => g.invited).length;
    el.textContent = guests.length + ' khách • ' + invited + ' đã mời';
  }
  // Xếp khách mới nhất lên đầu (theo createdAt, tên làm mốc phụ khi cùng
  // thời điểm) — khách vừa thêm luôn hiện đầu danh sách để thấy ngay.
  function sortGuestsNewest(list) {
    return list.slice().sort((a, b) =>
      String(b.createdAt || '').localeCompare(String(a.createdAt || '')) ||
      String(a.name).localeCompare(String(b.name), 'vi'));
  }
  function renderGuestList() {
    const countEl = $('#guestCount');
    const listEl = $('#guestList');
    if (!countEl || !listEl) return;
    const sideGuests = guests.filter((g) => g.side === currentSide);
    const q = normSearch(searchQuery);
    const shown = sideGuests.filter((g) => {
      if (groupFilter && g.groupId !== groupFilter) return false;
      if (!q) return true;
      return normSearch(g.name).includes(q) || (g.orig && normSearch(g.orig).includes(q));
    });
    const shownSorted = sortGuestsNewest(shown);
    let countText = guests.length + ' khách • ' + groups.length + ' nhóm (' + sideName(currentSide) + ' ' + sideGuests.length + ')';
    if (q || groupFilter) countText += ' • Hiển thị ' + shownSorted.length + ' khách';
    countEl.textContent = countText;
    updateHeaderStats();
    if (!guests.length) {
      listEl.innerHTML = '<p class="muted">Chưa có khách nào. Nhập file sao lưu JSON ở Cài đặt để đưa dữ liệu cũ sang.</p>';
      return;
    }
    if (!shownSorted.length) {
      listEl.innerHTML = '<p class="muted">Không tìm thấy khách nào khớp.</p>';
      return;
    }
    // Thẻ gọn (vòng 67): chỉ tên, bên • nhóm, nhãn trạng thái bấm được
    // (pill, chạm đổi ngay) và nút ba chấm mở menu Sửa/Xóa. Số tiền (nếu
    // có) giữ lại nhỏ gọn sau tên — bước 2 checklist kiểm tra tiền trên
    // thẻ; ghi chú đã bỏ khỏi thẻ. Bấm vào thẻ (không phải nút) thì sang
    // tab Mời và chọn sẵn khách đó.
    listEl.innerHTML = shownSorted.map((g) => {
      const money = (g.amount !== null && g.amount !== undefined)
        ? ' <span class="guest-money">' + esc(DB.formatAmount(g.amount)) + 'đ</span>' : '';
      return '<div class="guest-card" data-id="' + esc(g.id) + '" role="button" tabindex="0">' +
        '<div class="guest-main"><div class="guest-name">' + esc(linkDisplayName(g)) + money + '</div>' +
        '<div class="muted small">' + esc(sideName(g.side)) + ' • ' + esc(groupName(g.groupId)) + (g.peopleCount ? ' • ' + g.peopleCount + ' người' : '') + '</div></div>' +
        '<div class="guest-actions">' +
        '<button type="button" class="invite-label' + (g.invited ? ' invited' : '') + '" data-act="toggle" data-id="' + esc(g.id) + '" aria-label="Đổi trạng thái mời">' + (g.invited ? 'Đã mời ✓' : 'Chưa mời') + '</button>' +
        '<button type="button" class="menu-btn" data-act="menu" data-id="' + esc(g.id) + '" aria-label="Mở menu khách" aria-haspopup="true">⋯</button>' +
        '<div class="guest-menu" data-menu="' + esc(g.id) + '" hidden>' +
        '<button type="button" data-act="edit" data-id="' + esc(g.id) + '">Sửa</button>' +
        '<button type="button" class="btn-danger" data-act="delete" data-id="' + esc(g.id) + '">Xóa</button>' +
        '</div></div></div>';
    }).join('');
    // innerHTML mới nên phải gắn lại sự kiện cho các nút trong thẻ.
    // Nút trạng thái/Sửa/Xóa/menu chỉ chạy việc của riêng nó
    // (stopPropagation) — KHÔNG kích hoạt chuyển sang tab Mời.
    listEl.querySelectorAll('.guest-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        goToMoiGuest(card.dataset.id);
      });
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) {
          e.preventDefault();
          goToMoiGuest(card.dataset.id);
        }
      });
    });
    listEl.querySelectorAll('button[data-act]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = b.dataset.id;
        if (b.dataset.act === 'toggle') toggleInvited(id);
        else if (b.dataset.act === 'menu') toggleGuestMenu(id);
        else if (b.dataset.act === 'edit') { closeGuestMenus(); openGuestForm(id); }
        else if (b.dataset.act === 'delete') { closeGuestMenus(); askDeleteGuest(id); }
      });
    });
  }
  function closeGuestMenus() {
    $$('.guest-menu').forEach((m) => { m.hidden = true; });
  }
  function toggleGuestMenu(id) {
    const menu = document.querySelector('.guest-menu[data-menu="' + id + '"]');
    if (!menu) return;
    const wasHidden = menu.hidden;
    closeGuestMenus();
    menu.hidden = !wasHidden;
  }
  function renderGroupFilter() {
    const sel = $('#groupFilter');
    if (!sel) return;
    const prev = sel.value;
    const sideGroups = groups.filter((g) => g.side === currentSide).slice().sort((a, b) => (a.order - b.order) || String(a.name).localeCompare(String(b.name), 'vi'));
    sel.innerHTML = '<option value="">Tất cả nhóm</option>' + sideGroups.map((g) => '<option value="' + esc(g.id) + '">' + esc(g.name) + '</option>').join('');
    sel.value = sideGroups.some((g) => g.id === prev) ? prev : '';
    groupFilter = sel.value;
  }
  function renderGroupList() {
    const el = $('#groupList');
    if (!el) return;
    const sideGroups = groups.filter((g) => g.side === currentSide).slice().sort((a, b) => (a.order - b.order) || String(a.name).localeCompare(String(b.name), 'vi'));
    if (!sideGroups.length) { el.innerHTML = '<p class="muted">Chưa có nhóm nào ở bên này.</p>'; return; }
    el.innerHTML = sideGroups.map((g) => {
      const n = guests.filter((x) => x.groupId === g.id).length;
      return '<div class="group-row"><span>' + esc(g.name) + ' <span class="muted">(' + n + ' khách)</span></span><span class="group-actions">' +
        '<button type="button" class="btn-secondary" data-grp-act="rename" data-id="' + esc(g.id) + '">Đổi tên</button>' +
        '<button type="button" class="btn-danger" data-grp-act="delete" data-id="' + esc(g.id) + '">Xóa</button></span></div>';
    }).join('');
    el.querySelectorAll('button[data-grp-act]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.grpAct === 'rename') openGroupForm('rename', b.dataset.id);
        else askDeleteGroup(b.dataset.id);
      });
    });
  }
  function renderAllKhach() {
    renderGroupFilter();
    renderGuestList();
    renderGroupList();
    updateDeleteUndoUI();
  }
  function setSide(side) {
    currentSide = side === 'gai' ? 'gai' : 'trai';
    try { localStorage.setItem(LS.lastSide, currentSide); } catch (e) {}
    document.body.dataset.side = currentSide;
    $$('.side-btn').forEach((b) => b.classList.toggle('active', b.dataset.side === currentSide));
    groupFilter = '';
    renderAllKhach();
  }
  // Kiểm tra tên nhóm: khác rỗng, không chứa ' > ' (dấu phân cách đường
  // dẫn nhóm khi ghi lên Sheet), không trùng tên cùng bên.
  function validateGroupName(side, name, excludeId) {
    const n = String(name || '').trim();
    if (!n) return 'Tên nhóm không được trống.';
    if (n.indexOf(' > ') !== -1) return "Tên nhóm không được chứa ' > '.";
    const dup = groups.find((g) => g.side === side && g.id !== excludeId && g.name.toLowerCase() === n.toLowerCase());
    if (dup) return 'Đã có nhóm “' + n + '” ở bên này.';
    return null;
  }
  function createGroup(side, name) {
    const err = validateGroupName(side, name, null);
    if (err) return Promise.reject(new Error(err));
    const order = groups.filter((g) => g.side === side).reduce((m, g) => Math.max(m, g.order || 0), 0) + 1;
    const g = { id: DB.uid(), side, name: String(name).trim(), order, createdAt: DB.nowISO() };
    return DB.saveGroup(g).then(() => { groups.push(g); return g; });
  }
  function renameGroup(id, newName) {
    const g = groups.find((x) => x.id === id);
    if (!g) return Promise.reject(new Error('Không tìm thấy nhóm.'));
    const err = validateGroupName(g.side, newName, id);
    if (err) return Promise.reject(new Error(err));
    g.name = String(newName).trim();
    return DB.saveGroup(g).then(() => g);
  }
  function askDeleteGroup(id) {
    const g = groups.find((x) => x.id === id);
    if (!g) return;
    const n = guests.filter((x) => x.groupId === id).length;
    if (n > 0) { toast('Nhóm còn ' + n + ' khách. Chuyển khách sang nhóm khác trước khi xóa.'); return; }
    askConfirm('Xóa nhóm “' + g.name + '”?', 'Nhóm trống nên xóa được. Nhóm đã xóa không khôi phục được.', 'Xóa nhóm', 'Hủy', () => {
      DB.deleteGroup(id).then(() => {
        groups = groups.filter((x) => x.id !== id);
        if (groupFilter === id) groupFilter = '';
        renderAllKhach();
        toast('Đã xóa nhóm “' + g.name + '”.');
      }).catch((e) => toast('Xóa nhóm chưa xong: ' + (e && e.message ? e.message : 'lỗi không rõ.')));
    });
  }
  function fillGroupSelect(side, selectedId) {
    const sel = $('#gfGroup');
    const sideGroups = groups.filter((g) => g.side === side).slice().sort((a, b) => (a.order - b.order) || String(a.name).localeCompare(String(b.name), 'vi'));
    sel.innerHTML = sideGroups.map((g) => '<option value="' + esc(g.id) + '">' + esc(g.name) + '</option>').join('') + '<option value="__new__">+ Nhóm mới...</option>';
    if (selectedId && sideGroups.some((g) => g.id === selectedId)) sel.value = selectedId;
    else if (sideGroups.length) sel.value = sideGroups[0].id;
    else sel.value = '__new__';
    toggleNewGroupInput();
  }
  function toggleNewGroupInput() {
    const sel = $('#gfGroup');
    const inp = $('#gfNewGroup');
    if (!sel || !inp) return;
    inp.hidden = sel.value !== '__new__';
    if (!inp.hidden) inp.focus();
  }
  function openGuestForm(id) {
    const g = id ? guests.find((x) => x.id === id) : null;
    editingGuestId = g ? g.id : null;
    openGuestName = g ? g.name : '';
    openGuestPronoun = g ? (g.pronoun || 'bạn') : 'bạn';
    openGuestInvited = g ? !!g.invited : false;
    openGuestDisplay = g ? linkDisplayName(g) : '';
    $('#guestFormTitle').textContent = g ? 'Sửa khách' : 'Thêm khách';
    $('#gfName').value = g ? g.name : '';
    const pr = $('#gfPronoun');
    pr.value = (g && g.pronoun === '') ? '' : (g ? (g.pronoun || 'bạn') : 'bạn');
    $('#gfSide').value = g ? g.side : currentSide;
    fillGroupSelect($('#gfSide').value, g ? g.groupId : null);
    $('#gfPeopleCount').value = (g && g.peopleCount) ? g.peopleCount : '';
    $('#gfNote').value = g ? (g.note || '') : '';
    // Tiền mừng (vòng 71): form khách giờ có trường tiền + Mình đi mừng.
    $('#gfAmount').value = (g && g.amount !== null && g.amount !== undefined) ? DB.formatAmount(g.amount) : '';
    const rt = $('#gfReturned');
    rt.innerHTML = getAllStatuses().map((s) => '<option value="' + esc(s.id) + '">' + esc(s.label) + '</option>').join('');
    rt.value = g ? (g.returned || 'cho') : 'cho';
    $('#gfInvited').checked = openGuestInvited;
    $('#gfError').textContent = '';
    updateInviteWarning();
    updateCardNameNote();
    openOverlay('#guestFormModal');
    $('#gfName').focus();
  }
  // Nhắc khi sửa tên khách có tên trên thiệp riêng: tên trên thiệp KHÔNG
  // đổi theo tên khách, chỉ đổi qua nút 'Sửa tên trên thiệp' ở màn Mời.
  function updateCardNameNote() {
    const n = $('#gfCardNameNote');
    if (!n) return;
    const g = editingGuestId ? guests.find((x) => x.id === editingGuestId) : null;
    if (!g || !(g.cardName || '').trim()) { n.hidden = true; return; }
    $('#gfCardNameValue').textContent = cardDisplayName(g);
    n.hidden = false;
  }
  // Cảnh báo khi sửa tên/xưng hô của khách đã mời: link cũ vẫn mở được
  // và vẫn hiện tên cũ; orig KHÔNG đổi khi lưu (giữ tên trong link đã gửi).
  function updateInviteWarning() {
    const w = $('#gfInviteWarning');
    if (!w) return;
    if (!editingGuestId || !openGuestInvited) { w.hidden = true; return; }
    const nameNow = ($('#gfName').value || '').trim();
    const pronNow = $('#gfPronoun').value || 'bạn';
    if (nameNow === openGuestName && pronNow === openGuestPronoun) { w.hidden = true; return; }
    const g = guests.find((x) => x.id === editingGuestId);
    const origText = (g && g.orig) ? g.orig : openGuestDisplay;
    $('#gfOrigName').textContent = origText;
    w.hidden = false;
  }
  async function saveGuestForm() {
    const errEl = $('#gfError');
    errEl.textContent = '';
    const name = ($('#gfName').value || '').trim();
    if (!name) { errEl.textContent = 'Tên khách mời là bắt buộc.'; return; }
    // Ép thường phòng thủ: option trong form đã là chữ thường, nhưng
    // dữ liệu cũ / đường khác có thể đưa 'Anh' — mô hình chỉ lưu thường.
    const pronoun = ($('#gfPronoun').value || '').trim().toLowerCase();
    const side = $('#gfSide').value;
    let groupId = $('#gfGroup').value;
    if (groupId === '__new__') {
      const newName = ($('#gfNewGroup').value || '').trim();
      try {
        const created = await createGroup(side, newName);
        groupId = created.id;
      } catch (e) { errEl.textContent = e.message; return; }
    }
    const pcRaw = ($('#gfPeopleCount').value || '').trim();
    let peopleCount = null;
    if (pcRaw) {
      const n = Number(pcRaw);
      if (!Number.isInteger(n) || n < 1 || n > 99) { errEl.textContent = 'Số người phải từ 1 đến 99.'; return; }
      peopleCount = n;
    }
    const note = ($('#gfNote').value || '').trim();
    // Tiền mừng (vòng 71): trống = chưa ghi (null); nhập sai thì báo lỗi.
    const amtRaw = ($('#gfAmount').value || '').trim();
    const amount = amtRaw ? DB.parseAmount(amtRaw) : null;
    if (amount !== null && Number.isNaN(amount)) { errEl.textContent = 'Số tiền mừng không hợp lệ (chỉ nhập số, 0 trở lên).'; return; }
    const returned = $('#gfReturned').value || 'cho';
    const invited = $('#gfInvited').checked;
    const now = DB.nowISO();
    let g;
    if (editingGuestId) {
      const old = guests.find((x) => x.id === editingGuestId);
      if (!old) { errEl.textContent = 'Không tìm thấy khách để sửa.'; return; }
      // orig KHÔNG đổi khi sửa tên (giữ tên trong link đã gửi).
      g = Object.assign({}, old, { name, pronoun, side, groupId, invited, amount, returned, peopleCount, note, updatedAt: now });
    } else {
      g = { id: DB.uid(), side, name, pronoun, orig: '', cardName: '', groupId, invited, amount, returned, peopleCount, note, createdAt: now, updatedAt: now };
    }
    const vErr = DB.validateGuest(g);
    if (vErr) { errEl.textContent = vErr; return; }
    try {
      await DB.saveGuest(g);
      if (editingGuestId) {
        const i = guests.findIndex((x) => x.id === g.id);
        if (i >= 0) guests[i] = g;
      } else guests.push(g);
      closeAll();
      if (!editingGuestId) {
        // Khách mới: bỏ lọc nhóm (kẻo khách mới bị lọc che), chuyển sang
        // đúng bên của khách, rồi cuộn lên đầu để thấy khách mới ngay.
        groupFilter = '';
        if (g.side !== currentSide) setSide(g.side);
      }
      renderAllKhach();
      renderTien();
      if (!editingGuestId) window.scrollTo(0, 0);
      toast(editingGuestId ? 'Đã lưu khách “' + name + '”.' : 'Đã thêm khách “' + name + '”.');
    } catch (e) { errEl.textContent = e.message; }
  }
  function toggleInvited(id) {
    const g = guests.find((x) => x.id === id);
    if (!g) return Promise.resolve(false);
    const next = Object.assign({}, g, { invited: !g.invited, updatedAt: DB.nowISO() });
    return DB.saveGuest(next).then(() => {
      const i = guests.findIndex((x) => x.id === id);
      if (i >= 0) guests[i] = next;
      renderGuestList();
      return true;
    }).catch((e) => { toast('Đổi trạng thái chưa xong: ' + (e && e.message ? e.message : 'lỗi không rõ.')); return false; });
  }
  // Xóa khách: chỉ giữ ĐÚNG 1 khách xóa gần nhất để hoàn tác (giới hạn
  // ghi rõ trong README). Khôi phục đúng id cũ.
  function readUndoDelete() {
    try { const v = JSON.parse(localStorage.getItem(LS.undoDelete) || 'null'); return (v && v.id && v.name) ? v : null; } catch (e) { return null; }
  }
  // Khung Hoàn tác (vòng 67): CHỈ hiện khi vừa xóa (kèm 'Đã xóa <tên>'),
  // tự ẩn sau 10 giây. Không còn nút Hoàn tác thường trực — hết 10 giây
  // thì không hoàn tác được nữa (bản hoàn tác vẫn giữ trong LocalStorage
  // tới lần xóa sau). Hàm này chỉ ẨN khung khi không còn gì để hoàn tác,
  // không bao giờ tự hiện khung.
  function updateDeleteUndoUI() {
    const bar = $('#deleteUndoBar');
    if (!bar) return;
    if (!readUndoDelete()) bar.hidden = true;
  }
  function askDeleteGuest(id) {
    const g = guests.find((x) => x.id === id);
    if (!g) return;
    // Khách có tiền mừng: nêu rõ số tiền sẽ mất cùng khách (vòng 72).
    const moneyNote = (g.amount !== null && g.amount !== undefined && g.amount > 0)
      ? ' Khách này đã ghi ' + moneyVN(g.amount) + ' tiền mừng. Xóa khách sẽ xóa cả tiền mừng đã ghi.'
      : '';
    askConfirm('Xóa khách “' + linkDisplayName(g) + '”?', 'Khách sẽ bị xóa khỏi danh sách trên máy này.' + moneyNote, 'Xóa', 'Hủy', () => {
      try { localStorage.setItem(LS.undoDelete, JSON.stringify(g)); } catch (e) {}
      DB.deleteGuest(id).then(() => {
        guests = guests.filter((x) => x.id !== id);
        renderAllKhach();
        renderTien();
        const bar = $('#deleteUndoBar');
        if (bar) {
          $('#deleteUndoText').textContent = 'Đã xóa “' + linkDisplayName(g) + '”.';
          bar.hidden = false;
          clearTimeout(bar._timer);
          bar._timer = setTimeout(() => { bar.hidden = true; }, 10000);
        }
      }).catch((e) => toast('Xóa khách chưa xong: ' + (e && e.message ? e.message : 'lỗi không rõ.')));
    });
  }
  function undoDelete() {
    const g = readUndoDelete();
    if (!g) { toast('Không có khách nào để hoàn tác.'); return; }
    DB.saveGuest(g).then(() => {
      try { localStorage.removeItem(LS.undoDelete); } catch (e) {}
      if (!guests.some((x) => x.id === g.id)) guests.push(g);
      renderAllKhach();
      renderTien();
      toast('Đã khôi phục khách “' + linkDisplayName(g) + '”.');
    }).catch((e) => toast('Hoàn tác chưa xong: ' + (e && e.message ? e.message : 'lỗi không rõ.')));
  }
  function openGroupForm(mode, id) {
    pendingGroupAction = { mode, id: id || null };
    const g = mode === 'rename' ? groups.find((x) => x.id === id) : null;
    $('#groupFormTitle').textContent = mode === 'rename' ? 'Đổi tên nhóm' : 'Thêm nhóm';
    $('#grName').value = g ? g.name : '';
    $('#grError').textContent = '';
    openOverlay('#groupFormModal');
    $('#grName').focus();
  }
  async function saveGroupForm() {
    const errEl = $('#grError');
    errEl.textContent = '';
    const name = ($('#grName').value || '').trim();
    try {
      if (pendingGroupAction.mode === 'rename') await renameGroup(pendingGroupAction.id, name);
      else await createGroup(currentSide, name);
      // Chỉ đóng hộp form nhóm, giữ hộp Quản lý nhóm đang mở để thấy
      // danh sách nhóm mới (vòng 67).
      closeOverlay('#groupFormModal');
      renderAllKhach();
      toast(pendingGroupAction.mode === 'rename' ? 'Đã đổi tên nhóm.' : 'Đã thêm nhóm “' + name + '”.');
    } catch (e) { errEl.textContent = e.message; }
  }

  // ---------- Màn Mời (vòng 61) ----------
  // Khung thiệp port từ thiệp tay (thiep-tay-sua-ten.html): #stage >
  // #capture > 2 mặt panel. Nội dung cặp đôi/ngày/giờ/địa điểm GIỮ
  // NGUYÊN như thiệp tay, chưa làm sửa được; chỉ tên khách là động.
  let moiFilter = 'todo';
  let selectedMoiId = null;
  let moiLastBlob = null;
  let moiLastUrl = '';
  // Chi tiết khách khi vào tab Mời từ tab Khách (vòng 67).
  let moiDetailMode = false;
  let editingCardGuestId = null;
  let khachReturnState = null; // {search, groupFilter, scrollY} trước khi sang Mời
  let lastQuickEditId = null; // khách đang sửa nhanh (để không ghi đè lúc gõ)
  // Sao chép link trên Safari iPhone: dùng nút bấm trực tiếp (cần thao
  // tác người dùng) → navigator.clipboard.writeText; lỗi/bị chặn thì dự
  // phòng bằng execCommand('copy') qua textarea tạm; vẫn lỗi thì hiện
  // link trong ô input để chạm giữ rồi chọn Sao chép.
  // Chưa kiểm chứng trên iPhone.
  async function copyTextWithFallback(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return { ok: true, method: 'clipboard' };
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (ok) return { ok: true, method: 'execCommand' };
    } catch (e) {}
    return { ok: false, method: 'none' };
  }
  function showCopyFallback(link) {
    const fb = $('#moiCopyFallback');
    const fbMsg = $('#moiCopyFallbackMsg');
    if (fb) { fb.value = link; fb.hidden = false; try { fb.focus(); fb.select(); } catch (e) {} }
    if (fbMsg) fbMsg.hidden = false;
    toast('Trình duyệt chặn sao chép tự động — chạm giữ vào link rồi chọn Sao chép.');
  }
  function renderMoi() {
    const todoEl = $('#moiCountTodo');
    const doneEl = $('#moiCountDone');
    const listEl = $('#moiList');
    if (!listEl) return;
    const todo = guests.filter((g) => !g.invited);
    const done = guests.filter((g) => g.invited);
    if (todoEl) todoEl.textContent = todo.length;
    if (doneEl) doneEl.textContent = done.length;
    $$('.moi-count').forEach((b) => b.classList.toggle('active', b.dataset.moi === moiFilter));
    if (!selectedMoiId || !guests.some((x) => x.id === selectedMoiId)) {
      const first = (moiFilter === 'done' ? done : todo)[0] || guests[0] || null;
      selectedMoiId = first ? first.id : null;
    }
    const shown = sortGuestsNewest(moiFilter === 'done' ? done : todo);
    if (!shown.length) {
      // 0 khách: luôn 'Chưa có khách nào.'; còn khách nhưng lọc hết thì giữ câu cũ
      // ('Tất cả khách đã được mời.' khi mọi khách đã mời là đúng, không đổi).
      const msg = guests.length === 0 ? 'Chưa có khách nào.'
        : (moiFilter === 'done' ? 'Chưa có khách nào đã mời.' : 'Tất cả khách đã được mời.');
      listEl.innerHTML = '<p class="muted">' + msg + '</p>';
    } else {
      listEl.innerHTML = shown.map((g) => {
        const link = buildInviteLink(g, groupName(g.groupId));
        const sentName = linkGuestName(g, groupName(g.groupId));
        // 'Tạo link mới' chỉ hiện khi đã có orig (đã gửi link) mà tên/xưng
        // hô hiện tại khác tên trong link đã gửi.
        const needsNew = !!(g.orig && g.orig !== sentName);
        return '<div class="moi-row' + (g.id === selectedMoiId ? ' selected' : '') + '" data-id="' + esc(g.id) + '">' +
          '<button type="button" class="moi-name" data-act="select" data-id="' + esc(g.id) + '">' + esc(linkDisplayName(g)) + '</button>' +
          '<div class="muted small">' + esc(sideName(g.side)) + ' • ' + esc(groupName(g.groupId)) + '</div>' +
          ((g.cardName || '').trim() ? '<div class="muted small">Tên trên thiệp: ' + esc(cardDisplayName(g)) + '</div>' : '') +
          '<div class="moi-link">' + esc(link) + '</div>' +
          '<div class="moi-actions">' +
          '<button type="button" class="btn-secondary" data-act="copy" data-id="' + esc(g.id) + '">Sao chép link</button>' +
          '<button type="button" class="btn-invite" data-act="toggle" data-id="' + esc(g.id) + '">' + (g.invited ? 'Đã mời ✓' : 'Đánh dấu đã mời') + '</button>' +
          '<button type="button" class="btn-secondary" data-act="preview" data-id="' + esc(g.id) + '">Xem trước thiệp</button>' +
          '<button type="button" class="btn-secondary" data-act="editcard" data-id="' + esc(g.id) + '">Sửa tên trên thiệp</button>' +
          (needsNew ? '<button type="button" class="btn-primary" data-act="newlink" data-id="' + esc(g.id) + '">Tạo link mới</button>' : '') +
          '</div></div>';
      }).join('');
      listEl.querySelectorAll('button[data-act]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.id;
          if (b.dataset.act === 'select') selectMoiGuest(id);
          else if (b.dataset.act === 'copy') copyInviteLink(id);
          else if (b.dataset.act === 'toggle') toggleInvited(id).then(() => renderMoi());
          else if (b.dataset.act === 'preview') openInvitePreview(id);
          else if (b.dataset.act === 'editcard') openCardNameEditor(id);
          else if (b.dataset.act === 'newlink') createNewLink(id);
        });
      });
    }
    refreshMoiPreview();
    renderMoiDetail();
  }
  function selectMoiGuest(id) {
    selectedMoiId = id;
    renderMoi();
    const stage = $('#moiStage');
    if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  // 'Xem trước thiệp' mở thiệp ONLINE (trang DT-v2) ở tab mới, không phải
  // khung xem trước thiệp tay trong app. Tên trong link lấy theo tên trên
  // thiệp (cardName) nếu có, không thì tên khách đã lưu (buildInviteLink).
  // Khung xem trước trong app vẫn xem được bằng cách bấm tên khách.
  // window.open gọi NGAY trong handler bấm (đồng bộ, không await hay
  // setTimeout ở giữa) để Safari trên iOS không chặn popup.
  // Khách chưa có tên thì không có link hợp lệ: báo rõ bằng toast, không mở tab.
  function openInvitePreview(id) {
    const g = guests.find((x) => x.id === id);
    if (!g) return;
    if (!String(cardBaseName(g) || '').trim()) {
      toast('Khách này chưa có tên nên không mở được thiệp.');
      return;
    }
    window.open(buildInviteLink(g, groupName(g.groupId)), '_blank');
  }
  // ---------- Từ Khách sang Mời (vòng 67) ----------
  // Bấm thẻ khách ở tab Khách → sang tab Mời, chọn sẵn đúng khách đó,
  // thấy ngay link + thiệp. Lưu lại bộ lọc và vị trí cuộn của tab Khách
  // để quay về đúng chỗ cũ.
  function goToMoiGuest(id) {
    const g = guests.find((x) => x.id === id);
    if (!g) return;
    khachReturnState = { search: searchQuery, groupFilter, scrollY: window.scrollY || 0 };
    selectedMoiId = id;
    moiFilter = g.invited ? 'done' : 'todo';
    moiDetailMode = true;
    lastQuickEditId = null;
    showTab('moi');
    renderMoiDetail();
    const detail = $('#moiDetail');
    if (detail) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function backToKhach() {
    moiDetailMode = false;
    showTab('khach');
    // Khôi phục vị trí cuộn đã lưu (bộ lọc vẫn giữ nguyên trong state).
    const y = khachReturnState ? khachReturnState.scrollY : 0;
    khachReturnState = null;
    requestAnimationFrame(() => window.scrollTo(0, y || 0));
  }
  // Danh sách đang hiển thị ở tab Mời (đúng bộ lọc Chưa/Đã mời, xếp mới
  // nhất lên đầu) — khách trước/sau đi theo thứ tự này.
  function moiShownList() {
    const list = guests.filter((g) => (moiFilter === 'done' ? g.invited : !g.invited));
    return sortGuestsNewest(list);
  }
  function moiStep(dir) {
    const list = moiShownList();
    const i = list.findIndex((g) => g.id === selectedMoiId);
    if (i < 0) return;
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    selectedMoiId = list[j].id;
    lastQuickEditId = null;
    renderMoi();
    const detail = $('#moiDetail');
    if (detail) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function renderMoiDetail() {
    const box = $('#moiDetail');
    if (!box) return;
    const g = (moiDetailMode && selectedMoiId) ? guests.find((x) => x.id === selectedMoiId) : null;
    if (!g) { box.hidden = true; lastQuickEditId = null; return; }
    box.hidden = false;
    const link = buildInviteLink(g, groupName(g.groupId));
    const sentName = linkGuestName(g, groupName(g.groupId));
    const needsNew = !!(g.orig && g.orig !== sentName);
    $('#moiDetailName').textContent = linkDisplayName(g);
    $('#moiDetailMeta').textContent = sideName(g.side) + ' • ' + groupName(g.groupId);
    $('#moiDetailLink').textContent = link;
    const toggleBtn = $('#btnMoiDetailToggle');
    toggleBtn.textContent = g.invited ? 'Đã mời ✓' : 'Đánh dấu đã mời';
    const newBtn = $('#btnMoiDetailNewLink');
    newBtn.hidden = !needsNew;
    const list = moiShownList();
    const i = list.findIndex((x) => x.id === g.id);
    $('#btnMoiPrev').disabled = i <= 0;
    $('#btnMoiNext').disabled = i < 0 || i >= list.length - 1;
    // Sửa nhanh chỉ hiện khi xưng hô đang là mặc định 'bạn' (thiếu thông
    // tin). Chỉ nạp giá trị vào ô khi đổi khách, để không ghi đè lúc gõ.
    const qe = $('#moiQuickEdit');
    const showQE = (g.pronoun || 'bạn') === 'bạn';
    qe.hidden = !showQE;
    if (showQE) {
      $('#mqNote').hidden = !g.invited;
      if (lastQuickEditId !== g.id) {
        $('#mqName').value = g.name;
        $('#mqPronoun').value = g.pronoun || 'bạn';
        $('#mqError').textContent = '';
        lastQuickEditId = g.id;
      }
    } else if (lastQuickEditId !== null) {
      lastQuickEditId = null;
    }
  }
  // Sửa nhanh tên + xưng hô ngay trong tab Mời. orig KHÔNG đổi khi sửa
  // tên (giữ tên trong link đã gửi — giống saveGuestForm).
  async function saveMoiQuickEdit() {
    const errEl = $('#mqError');
    errEl.textContent = '';
    const g = selectedMoiId ? guests.find((x) => x.id === selectedMoiId) : null;
    if (!g) return;
    const name = ($('#mqName').value || '').trim();
    if (!name) { errEl.textContent = 'Tên khách mời là bắt buộc.'; return; }
    const pronoun = ($('#mqPronoun').value || '').trim().toLowerCase();
    const next = Object.assign({}, g, { name, pronoun, updatedAt: DB.nowISO() });
    const vErr = DB.validateGuest(next);
    if (vErr) { errEl.textContent = vErr; return; }
    try {
      await DB.saveGuest(next);
      const i = guests.findIndex((x) => x.id === g.id);
      if (i >= 0) guests[i] = next;
      lastQuickEditId = null;
      renderMoi();
      renderGuestList();
      toast('Đã lưu khách “' + name + '”.');
    } catch (e) { errEl.textContent = e.message; }
  }
  // Tên khách trên thiệp: dùng linkGuestName (đã qua quy tắc gia đình)
  // để tên hiện đúng như tên trong link đã gửi.
  function refreshMoiPreview() {
    const el = $('#moiGuestDisplay');
    const nameEl = $('#moiSelectedName');
    if (!el) return;
    const g = selectedMoiId ? guests.find((x) => x.id === selectedMoiId) : null;
    const name = g ? linkGuestName(g, groupName(g.groupId)) : '';
    if (nameEl) nameEl.textContent = g ? 'Thiệp cho: ' + name : 'Chưa chọn khách nào — bấm vào tên khách ở trên để xem thiệp.';
    if (!name) {
      el.textContent = '…………………………';
      el.classList.add('empty');
      el.style.fontSize = '';
      fitMoiStage();
      return;
    }
    el.classList.remove('empty');
    el.textContent = name;
    // Auto-fit như thiệp tay: thu nhỏ theo độ dài, rồi đo thật để vừa
    // dòng kẻ chấm; quá dài thì xuống 2 dòng thay vì tràn.
    el.style.whiteSpace = '';
    el.style.maxWidth = '';
    el.style.textAlign = '';
    const len = name.length;
    let px = len <= 12 ? 31 : len <= 18 ? 28 : len <= 24 ? 25 : len <= 32 ? 22 : 19;
    el.style.fontSize = px + 'px';
    const lineW = el.parentElement ? el.parentElement.clientWidth : 0;
    let guard = 0;
    while (lineW > 0 && el.scrollWidth > lineW && px > 12 && guard++ < 20) {
      px -= 1;
      el.style.fontSize = px + 'px';
    }
    if (lineW > 0 && el.scrollWidth > lineW) {
      el.style.whiteSpace = 'normal';
      el.style.maxWidth = lineW + 'px';
      el.style.textAlign = 'center';
    }
    fitMoiStage();
  }
  // Xếp dọc 2 mặt khi màn hình hẹp để đọc được trên điện thoại (port
  // fitStage của thiệp tay); xuất PNG thì bỏ xếp dọc để ảnh ra khổ ngang.
  function fitMoiStage() {
    const stage = $('#moiStage');
    const capture = $('#moiCapture');
    if (!stage || !capture) return;
    const vertical = window.matchMedia('(max-width: 640px)').matches;
    capture.classList.toggle('vertical', vertical);
    const label = $('#moiPreviewLabel');
    if (label) label.textContent = vertical ? 'Xem trước thiệp — xếp dọc' : 'Xem trước thiệp — khổ ngang';
    const avail = stage.clientWidth;
    const cw = capture.offsetWidth;
    const ch = capture.offsetHeight;
    if (!avail || !cw || !ch) return;
    let s = avail / cw;
    if (s > 1) s = 1;
    capture.style.transform = 'scale(' + s + ')';
    stage.style.height = Math.ceil(ch * s) + 'px';
  }
  async function copyInviteLink(id) {
    const g = guests.find((x) => x.id === id);
    if (!g) return;
    const link = buildInviteLink(g, groupName(g.groupId));
    const res = await copyTextWithFallback(link);
    if (res.ok) {
      // Ghi orig = tên trong link vừa gửi (chỉ khi chưa có): lần sau sửa
      // tên thì nút 'Tạo link mới' mới hiện đúng.
      if (!g.orig) {
        const sent = linkGuestName(g, groupName(g.groupId));
        const next = Object.assign({}, g, { orig: sent, updatedAt: DB.nowISO() });
        try {
          await DB.saveGuest(next);
          const i = guests.findIndex((x) => x.id === id);
          if (i >= 0) guests[i] = next;
        } catch (e) {}
      }
      toast('Đã sao chép link cho “' + linkDisplayName(g) + '”.');
      renderMoi();
    } else {
      showCopyFallback(link);
    }
  }
  async function createNewLink(id) {
    const g = guests.find((x) => x.id === id);
    if (!g) return;
    const sentName = linkGuestName(g, groupName(g.groupId));
    if (!g.orig || g.orig === sentName) return;
    const next = Object.assign({}, g, { orig: sentName, updatedAt: DB.nowISO() });
    try {
      await DB.saveGuest(next);
      const i = guests.findIndex((x) => x.id === id);
      if (i >= 0) guests[i] = next;
    } catch (e) { toast('Tạo link mới chưa xong: ' + (e && e.message ? e.message : 'lỗi không rõ.')); return; }
    const link = buildInviteLink(next, groupName(next.groupId));
    const res = await copyTextWithFallback(link);
    renderMoi();
    if (res.ok) toast('Đã tạo link mới cho “' + linkDisplayName(next) + '”.');
    else showCopyFallback(link);
  }
  // ---------- Sửa tên trên thiệp (không đổi tên khách) ----------
  // Tên trên thiệp chỉ hiện trên thiệp/link, lưu trên máy, không lên Sheet.
  // Để trống (hoặc gõ lại đúng tên khách đã lưu) thì dùng tên khách.
  function openCardNameEditor(id) {
    const g = guests.find((x) => x.id === id);
    if (!g) return;
    editingCardGuestId = id;
    $('#cardNameGuest').textContent = 'Khách đã lưu: ' + linkDisplayName(g);
    $('#cardNameInput').value = cardBaseName(g);
    $('#cardNameError').textContent = '';
    openOverlay('#cardNameModal');
  }
  async function saveCardName() {
    const g = guests.find((x) => x.id === editingCardGuestId);
    if (!g) { closeAll(); return; }
    const v = String($('#cardNameInput').value || '').trim().replace(/\s+/g, ' ');
    // Tên trên thiệp bằng đúng tên đã lưu vẫn là tên riêng có ý nghĩa: nó
    // bỏ tiền tố xưng hô ('C Huyền' thì thiệp ghi 'C Huyền', không thành
    // 'Bạn C Huyền') — nên giữ lại, chỉ xóa khi để trống.
    const next = Object.assign({}, g, {
      cardName: v ? v.slice(0, 100) : '',
      updatedAt: DB.nowISO(),
    });
    try {
      await DB.saveGuest(next);
      const i = guests.findIndex((x) => x.id === g.id);
      if (i >= 0) guests[i] = next;
    } catch (e) { $('#cardNameError').textContent = 'Lưu chưa xong: ' + (e && e.message ? e.message : 'lỗi không rõ.'); return; }
    closeAll();
    renderMoi();
    toast(next.cardName ? 'Đã đặt tên trên thiệp cho “' + linkDisplayName(g) + '”.' : 'Đã bỏ tên riêng trên thiệp cho “' + linkDisplayName(g) + '”.');
  }
  function moiFileName(g) {
    const name = g ? linkGuestName(g, groupName(g.groupId)) : 'Khach-moi';
    const clean = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return 'Thiep-moi-' + (clean || 'Khach-moi') + '.png';
  }
  function moiShowSaved(blob, name) {
    if (moiLastUrl) { try { URL.revokeObjectURL(moiLastUrl); } catch (e) {} }
    moiLastBlob = blob;
    moiLastUrl = URL.createObjectURL(blob);
    const img = $('#moiSavedImg');
    const txt = $('#moiSavedText');
    if (img) img.src = moiLastUrl;
    if (txt) txt.innerHTML = 'Ảnh đã tạo xong' + (name ? ' cho <b>' + esc(name) + '</b>' : '') + '. Nếu máy không tự lưu, <b>nhấn giữ vào ảnh</b> bên dưới rồi chọn <b>“Lưu hình ảnh”</b> — hoặc bấm nút Chia sẻ để gửi thẳng qua Messenger / Zalo.';
    const box = $('#moiSavedBox');
    if (box) { box.hidden = false; box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  // Xuất PNG: port handler ở thiệp tay (chờ fonts, bỏ transform + xếp
  // dọc khi chụp rồi khôi phục, scale 2, nền #a9bf97).
  async function exportMoiPng() {
    const btn = $('#btnMoiPng');
    const btnTxt = $('#btnMoiPngTxt');
    const msg = $('#moiPngMsg');
    if (typeof window.html2canvas !== 'function') {
      toast('Chưa tải được thư viện tạo ảnh — kiểm tra mạng rồi thử lại.');
      if (msg) { msg.textContent = 'Chưa tải được thư viện tạo ảnh — kiểm tra mạng rồi bấm “Tải ảnh thiệp” lại nhé.'; msg.className = 'check-line err'; }
      return;
    }
    if (msg) { msg.textContent = ''; msg.className = 'check-line'; }
    if (btn) btn.disabled = true;
    if (btnTxt) btnTxt.textContent = 'Đang tạo ảnh…';
    const target = $('#moiCapture');
    const stage = $('#moiStage');
    const g = selectedMoiId ? guests.find((x) => x.id === selectedMoiId) : null;
    const displayName = g ? linkGuestName(g, groupName(g.groupId)) : '';
    try {
      const ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
      await ready;
      target.style.transform = 'none';
      target.style.position = 'static';
      target.classList.remove('vertical');
      stage.style.height = 'auto';
      stage.style.overflow = 'visible';
      const canvas = await window.html2canvas(target, { scale: 2, backgroundColor: '#a9bf97', logging: false, useCORS: true });
      target.style.position = '';
      stage.style.overflow = '';
      fitMoiStage();
      const blob = await new Promise((resolve) => {
        if (canvas.toBlob) canvas.toBlob((b) => resolve(b || null), 'image/png');
        else resolve(null);
      });
      if (blob) {
        moiShowSaved(blob, displayName);
        try {
          const a = document.createElement('a');
          a.download = moiFileName(g);
          a.href = moiLastUrl;
          document.body.appendChild(a); a.click(); a.remove();
        } catch (e) {}
        toast('Đã tạo ảnh thiệp ✓ Nhấn giữ vào ảnh để lưu nếu máy chưa tự tải.');
      } else {
        if (msg) { msg.textContent = 'Tạo ảnh chưa xong — thử lại nhé.'; msg.className = 'check-line err'; }
      }
    } catch (e) {
      target.style.position = '';
      stage.style.overflow = '';
      fitMoiStage();
      if (msg) { msg.textContent = 'Tạo ảnh chưa xong: ' + (e && e.message ? e.message : 'lỗi không rõ.') + ' — thử lại nhé.'; msg.className = 'check-line err'; }
    } finally {
      if (btn) btn.disabled = false;
      if (btnTxt) btnTxt.textContent = 'Tải ảnh thiệp (PNG)';
    }
  }
  function shareMoiPng() {
    if (!moiLastBlob) { toast('Bấm “Tải ảnh thiệp” trước để tạo ảnh nhé.'); return; }
    const g = selectedMoiId ? guests.find((x) => x.id === selectedMoiId) : null;
    let file = null;
    try { file = new File([moiLastBlob], moiFileName(g), { type: 'image/png' }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      navigator.share({ files: [file], title: 'Thiệp mời cưới Đăng & Tuyết' }).catch(() => {});
    } else if (navigator.share && moiLastUrl) {
      navigator.share({ title: 'Thiệp mời cưới Đăng & Tuyết', url: moiLastUrl }).catch(() => {
        toast('Máy này không chia sẻ trực tiếp được — nhấn giữ vào ảnh rồi chọn “Lưu hình ảnh”.');
      });
    } else {
      toast('Nhấn giữ vào ảnh rồi chọn “Lưu hình ảnh” để lưu về máy.');
    }
  }

  function load() {
    return Promise.all([DB.getAllGuests(), DB.getAllGroups()]).then(([gs, grs]) => {
      guests = gs || []; groups = grs || [];
      renderAllKhach();
    });
  }

  // ---------- Màn Tiền (vòng 71) ----------
  // Công thức chép đúng CCM (cuoi-chung-minh/app.js): envelopeTotals,
  // calcStats, calcEnvelopeSummary, màn Chi/Thu, calcMungLaiSummary.
  // Tiền CHỈ ở trên máy, không lên Sheet (payload đồng bộ chỉ có
  // id/tên/xưng hô/bên/nhóm/Đã mời/tên gốc — xem localToSheetRow).
  function moneyVN(n) { return DB.formatAmount(n) + ' VNĐ'; }
  function chiThuKindLabel(kind) { return kind === 'thu' ? 'Thu' : kind === 'du-kien' ? 'Dự kiến chi' : 'Chi'; }
  function returnedLabel(v) { const s = getAllStatuses().find((x) => x.id === v); return s ? s.label : DEFAULT_STATUSES[0].label; }
  // Dịp đi mừng = trạng thái trừ 'cho' (CCM mungLaiOccasions).
  function mungLaiOccasions() { return getAllStatuses().filter((s) => s.id !== 'cho'); }
  function occasionLabel(id) { const s = getAllStatuses().find((x) => x.id === id); return s ? s.label : 'Khác'; }
  function fmtDateVN(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : (iso || ''); }
  function todayLocalISO() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  // Gõ tiền: hiện lại có dấu phân cách nghìn khi đọc được số (mẫu CCM).
  function formatMoneyInput(el) {
    if (!el) return;
    const p = DB.parseAmount(el.value);
    if (p !== null && !Number.isNaN(p)) el.value = DB.formatAmount(p);
  }
  function calcTienSummary() {
    // Phong bì = khách có amount > 0 (CCM envelopeTotals; tiền 0đ nhập
    // tay KHÔNG tính là phong bì).
    const env = guests.filter((g) => g.amount !== null && g.amount !== undefined && g.amount > 0);
    const per = (list) => ({ count: list.length, total: list.reduce((s, g) => s + g.amount, 0) });
    const trai = per(env.filter((g) => g.side === 'trai'));
    const gai = per(env.filter((g) => g.side === 'gai'));
    const outside = { count: outsideEnvelopes.length, total: outsideEnvelopes.reduce((s, x) => s + x.amount, 0) };
    const all = { count: trai.count + gai.count + outside.count, total: trai.total + gai.total + outside.total };
    // Đã ghi / Chưa ghi (CCM calcStats: amount !== null là đã ghi, kể cả 0).
    const withMoney = guests.filter((g) => g.amount !== null && g.amount !== undefined).length;
    // Thu chi (CCM màn Chi/Thu).
    const thu = chiThuItems.filter((x) => x.kind === 'thu').reduce((s, x) => s + x.amount, 0);
    const chi = chiThuItems.filter((x) => x.kind === 'chi').reduce((s, x) => s + x.amount, 0);
    const duKien = chiThuItems.filter((x) => x.kind === 'du-kien').reduce((s, x) => s + x.amount, 0);
    // Sổ mình đi mừng (CCM calcMungLaiSummary) — RIÊNG, không trộn vào tiền nhận.
    const mlTotal = mungLaiItems.reduce((s, x) => s + x.amount, 0);
    return {
      trai, gai, outside, all, avg: all.count ? Math.round(all.total / all.count) : 0,
      withMoney, noMoney: guests.length - withMoney,
      thu, chi, duKien,
      // Còn lại chốt sổ (CCM calcEnvelopeSummary): tổng phong bì − chi − dự kiến.
      remain: all.total - chi - duKien,
      mlTotal, mlCount: mungLaiItems.length,
    };
  }
  function renderTien() {
    const s = calcTienSummary();
    const row = (label, value) => '<div><span>' + esc(label) + '</span><b>' + value + '</b></div>';
    const sumEl = $('#tienSummary');
    if (sumEl) {
      sumEl.innerHTML =
        row('Tổng tiền mừng đã nhận', moneyVN(s.all.total)) +
        row('Nhà trai', s.trai.count + ' phong bì • ' + moneyVN(s.trai.total)) +
        row('Nhà gái', s.gai.count + ' phong bì • ' + moneyVN(s.gai.total)) +
        row('Ngoài danh sách', s.outside.count + ' phong bì • ' + moneyVN(s.outside.total)) +
        row('Trung bình/phong bì', s.all.count ? moneyVN(s.avg) : '—') +
        row('Đã ghi tiền', s.withMoney + ' khách') +
        row('Chưa ghi tiền', s.noMoney + ' khách') +
        row('Tổng thu', moneyVN(s.thu)) +
        row('Tổng chi', moneyVN(s.chi)) +
        row('Dự kiến chi', moneyVN(s.duKien)) +
        '<div><span>Còn lại (chốt sổ)</span><b style="color:' + (s.remain < 0 ? 'var(--danger)' : 'var(--accent-ink)') + '">' + moneyVN(s.remain) + '</b></div>' +
        row('Sổ mình đi mừng (riêng)', s.mlCount + ' lượt • ' + moneyVN(s.mlTotal));
    }
    renderTienGuests();
    renderTienChiThu();
    renderTienMungLai();
    renderTienPhongBi();
  }
  function renderTienGuests() {
    const listEl = $('#tienGuestList');
    if (!listEl) return;
    const no = guests.filter((g) => g.amount === null || g.amount === undefined).length;
    $('#tienCountAll').textContent = guests.length;
    $('#tienCountNo').textContent = no;
    $('#tienCountYes').textContent = guests.length - no;
    $$('[data-tien-filter]').forEach((b) => b.classList.toggle('active', b.dataset.tienFilter === tienFilter));
    let list = guests.slice();
    if (tienFilter === 'no') list = list.filter((g) => g.amount === null || g.amount === undefined);
    if (tienFilter === 'yes') list = list.filter((g) => g.amount !== null && g.amount !== undefined);
    list = sortGuestsNewest(list);
    if (!guests.length) { listEl.innerHTML = '<p class="muted">Chưa có khách nào. Nhập file sao lưu JSON ở Cài đặt để đưa dữ liệu cũ sang.</p>'; return; }
    if (!list.length) { listEl.innerHTML = '<p class="muted">' + (tienFilter === 'no' ? 'Đã ghi đủ tiền cho tất cả khách.' : 'Chưa có khách nào đã ghi tiền.') + '</p>'; return; }
    listEl.innerHTML = list.map((g) => {
      const money = (g.amount === null || g.amount === undefined)
        ? '<span class="muted">Chưa ghi tiền</span>'
        : '<span class="guest-money">' + esc(DB.formatAmount(g.amount)) + 'đ</span>';
      return '<div class="guest-row" data-tien-guest="' + esc(g.id) + '" role="button" tabindex="0">' +
        '<div class="guest-main"><div class="guest-name">' + esc(linkDisplayName(g)) + '</div>' +
        '<div class="muted small">' + esc(sideName(g.side)) + ' • ' + esc(groupName(g.groupId)) + (g.peopleCount ? ' • ' + g.peopleCount + ' người' : '') + ' • ' + esc(returnedLabel(g.returned)) + '</div></div>' +
        '<div class="tien-row-amount">' + money + '</div></div>';
    }).join('');
  }
  function renderTienChiThu() {
    const s = calcTienSummary();
    const totEl = $('#tienChiThuTotals');
    if (totEl) {
      const row = (label, value) => '<div><span>' + esc(label) + '</span><b>' + value + '</b></div>';
      const total = s.thu - s.chi - s.duKien;
      totEl.innerHTML =
        row('Tổng thu', moneyVN(s.thu)) +
        row('Tổng chi', moneyVN(s.chi)) +
        row('Dự kiến chi', moneyVN(s.duKien)) +
        '<div><span>Tổng (Thu − Chi − Dự kiến chi)</span><b style="color:' + (total < 0 ? 'var(--danger)' : 'var(--accent-ink)') + '">' + moneyVN(total) + '</b></div>';
    }
    $$('#ctKindRow [data-ct-kind]').forEach((b) => b.classList.toggle('active', b.dataset.ctKind === chiThuKind));
    const listEl = $('#tienChiThuList');
    if (!listEl) return;
    if (!chiThuItems.length) { listEl.innerHTML = '<p class="muted">Chưa có dòng Thu chi nào.</p>'; return; }
    const sorted = chiThuItems.slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    listEl.innerHTML = sorted.map((x) => '<div class="guest-row"><div class="guest-main"><div class="guest-name">' + esc(x.name) + '</div>' +
      '<div class="muted small">' + esc(chiThuKindLabel(x.kind)) + (x.note ? ' • ' + esc(x.note) : '') + '</div></div>' +
      '<div class="tien-row-amount"><div class="' + (x.kind === 'thu' ? 'guest-money' : '') + '">' + (x.kind === 'thu' ? '+' : '−') + esc(DB.formatAmount(x.amount)) + 'đ</div>' +
      '<button type="button" class="text-btn" data-ct-edit="' + esc(x.id) + '">Sửa</button> <button type="button" class="text-btn danger" data-ct-del="' + esc(x.id) + '">Xóa</button></div></div>').join('');
  }
  function renderTienMungLai() {
    const s = calcTienSummary();
    const totEl = $('#tienMungLaiTotals');
    if (totEl) {
      const row = (label, value) => '<div><span>' + esc(label) + '</span><b>' + value + '</b></div>';
      totEl.innerHTML = row('Tổng tiền mình đi mừng', moneyVN(s.mlTotal)) + row('Số lượt', s.mlCount + ' lượt');
    }
    const sel = $('#mlOccasion');
    if (sel) {
      const prev = sel.value;
      sel.innerHTML = mungLaiOccasions().map((o) => '<option value="' + esc(o.id) + '">' + esc(o.label) + '</option>').join('');
      if (prev && mungLaiOccasions().some((o) => o.id === prev)) sel.value = prev;
    }
    const listEl = $('#tienMungLaiList');
    if (!listEl) return;
    if (!mungLaiItems.length) { listEl.innerHTML = '<p class="muted">Chưa có lượt đi mừng nào.</p>'; return; }
    const sorted = mungLaiItems.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    listEl.innerHTML = sorted.map((x) => '<div class="guest-row"><div class="guest-main"><div class="guest-name">' + esc(x.name) + '</div>' +
      '<div class="muted small">' + esc(occasionLabel(x.occasion)) + (x.date ? ' • ' + esc(fmtDateVN(x.date)) : '') + (x.note ? ' • ' + esc(x.note) : '') + '</div></div>' +
      '<div class="tien-row-amount"><div>' + esc(DB.formatAmount(x.amount)) + 'đ</div>' +
      '<button type="button" class="text-btn" data-ml-edit="' + esc(x.id) + '">Sửa</button> <button type="button" class="text-btn danger" data-ml-del="' + esc(x.id) + '">Xóa</button></div></div>').join('');
  }
  function renderTienPhongBi() {
    const listEl = $('#tienPhongBiList');
    if (!listEl) return;
    if (!outsideEnvelopes.length) { listEl.innerHTML = '<p class="muted">Chưa có phong bì ngoài danh sách nào.</p>'; return; }
    const sorted = outsideEnvelopes.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'vi', { sensitivity: 'base' }));
    listEl.innerHTML = sorted.map((x) => '<div class="guest-row"><div class="guest-main"><div class="guest-name">' + esc(x.name) + '</div>' +
      '<div class="muted small">Ngoài danh sách</div></div>' +
      '<div class="tien-row-amount"><div>' + esc(DB.formatAmount(x.amount)) + 'đ</div>' +
      '<button type="button" class="text-btn" data-pb-edit="' + esc(x.id) + '">Sửa</button> <button type="button" class="text-btn danger" data-pb-del="' + esc(x.id) + '">Xóa</button></div></div>').join('');
  }
  // --- Form Thu chi ---
  function resetChiThuForm() {
    chiThuEditingId = null;
    chiThuKind = 'chi';
    $('#ctName').value = ''; $('#ctAmount').value = ''; $('#ctNote').value = '';
    $('#ctError').textContent = '';
    $('#btnChiThuSubmit').textContent = '+ Thêm mục';
    $('#btnChiThuCancel').hidden = true;
    renderTienChiThu();
  }
  function startChiThuEdit(x) {
    chiThuEditingId = x.id;
    chiThuKind = x.kind;
    $('#ctName').value = x.name;
    $('#ctAmount').value = DB.formatAmount(x.amount);
    $('#ctNote').value = x.note || '';
    $('#ctError').textContent = '';
    $('#btnChiThuSubmit').textContent = 'Lưu thay đổi';
    $('#btnChiThuCancel').hidden = false;
    renderTienChiThu();
    $('#ctName').focus();
  }
  function submitChiThu() {
    const errEl = $('#ctError');
    errEl.textContent = '';
    const name = ($('#ctName').value || '').trim();
    if (!name) { errEl.textContent = 'Tên mục là bắt buộc.'; return; }
    const amount = DB.parseAmount($('#ctAmount').value);
    if (amount === null || Number.isNaN(amount)) { errEl.textContent = 'Số tiền không hợp lệ (chỉ nhập số, 0 trở lên).'; return; }
    const note = ($('#ctNote').value || '').trim();
    if (chiThuEditingId) {
      const x = chiThuItems.find((y) => y.id === chiThuEditingId);
      if (!x) { errEl.textContent = 'Không tìm thấy dòng để sửa.'; return; }
      Object.assign(x, { kind: chiThuKind, name, amount, note });
      chiThuEditingId = null;
    } else {
      chiThuItems.push({ id: DB.uid(), kind: chiThuKind, name, amount, note, createdAt: DB.nowISO() });
    }
    saveLocalLists();
    resetChiThuForm();
    renderTien();
    toast('Đã lưu dòng Thu chi.');
  }
  function askDeleteChiThu(id) {
    const x = chiThuItems.find((y) => y.id === id);
    if (!x) return;
    askConfirm('Xóa dòng Thu chi?', 'Xóa "' + x.name + '" (' + moneyVN(x.amount) + ')?', 'Xóa', 'Hủy', () => {
      chiThuItems = chiThuItems.filter((y) => y.id !== id);
      if (chiThuEditingId === id) chiThuEditingId = null;
      saveLocalLists();
      resetChiThuForm();
      renderTien();
      toast('Đã xóa dòng Thu chi.');
    });
  }
  // --- Form Sổ mình đi mừng ---
  function resetMungLaiForm() {
    mlEditingId = null;
    $('#mlName').value = ''; $('#mlAmount').value = ''; $('#mlNote').value = '';
    $('#mlDate').value = todayLocalISO();
    $('#mlError').textContent = '';
    $('#btnMungLaiSubmit').textContent = '+ Thêm vào sổ';
    $('#btnMungLaiCancel').hidden = true;
    renderTienMungLai();
  }
  function startMungLaiEdit(x) {
    mlEditingId = x.id;
    $('#mlName').value = x.name;
    $('#mlAmount').value = DB.formatAmount(x.amount);
    $('#mlOccasion').value = mungLaiOccasions().some((o) => o.id === x.occasion) ? x.occasion : 'da';
    $('#mlDate').value = x.date || todayLocalISO();
    $('#mlNote').value = x.note || '';
    $('#mlError').textContent = '';
    $('#btnMungLaiSubmit').textContent = 'Lưu thay đổi';
    $('#btnMungLaiCancel').hidden = false;
    renderTienMungLai();
    $('#mlName').focus();
  }
  function submitMungLai() {
    const errEl = $('#mlError');
    errEl.textContent = '';
    const name = ($('#mlName').value || '').trim();
    if (!name) { errEl.textContent = 'Tên người mình mừng là bắt buộc.'; return; }
    const amount = DB.parseAmount($('#mlAmount').value);
    if (amount === null || Number.isNaN(amount) || amount <= 0) { errEl.textContent = 'Số tiền không hợp lệ (chỉ nhập số lớn hơn 0).'; return; }
    const occasion = $('#mlOccasion').value || 'da';
    const date = /^\d{4}-\d{2}-\d{2}$/.test($('#mlDate').value || '') ? $('#mlDate').value : todayLocalISO();
    const note = ($('#mlNote').value || '').trim();
    if (mlEditingId) {
      const x = mungLaiItems.find((y) => y.id === mlEditingId);
      if (!x) { errEl.textContent = 'Không tìm thấy lượt để sửa.'; return; }
      Object.assign(x, { name, amount, occasion, date, note });
      mlEditingId = null;
    } else {
      mungLaiItems.push({ id: DB.uid(), guestId: null, name, occasion, amount, date, note, createdAt: DB.nowISO() });
    }
    saveLocalLists();
    resetMungLaiForm();
    renderTien();
    toast('Đã lưu lượt đi mừng.');
  }
  function askDeleteMungLai(id) {
    const x = mungLaiItems.find((y) => y.id === id);
    if (!x) return;
    askConfirm('Xóa lượt đi mừng?', 'Xóa "' + x.name + '" (' + moneyVN(x.amount) + ')?', 'Xóa', 'Hủy', () => {
      mungLaiItems = mungLaiItems.filter((y) => y.id !== id);
      if (mlEditingId === id) mlEditingId = null;
      saveLocalLists();
      resetMungLaiForm();
      renderTien();
      toast('Đã xóa lượt đi mừng.');
    });
  }
  // --- Form Phong bì ngoài danh sách ---
  function resetPhongBiForm() {
    pbEditingId = null;
    $('#pbName').value = ''; $('#pbAmount').value = '';
    $('#pbError').textContent = '';
    $('#btnPhongBiSubmit').textContent = '+ Thêm phong bì';
    $('#btnPhongBiCancel').hidden = true;
    renderTienPhongBi();
  }
  function startPhongBiEdit(x) {
    pbEditingId = x.id;
    $('#pbName').value = x.name;
    $('#pbAmount').value = DB.formatAmount(x.amount);
    $('#pbError').textContent = '';
    $('#btnPhongBiSubmit').textContent = 'Lưu thay đổi';
    $('#btnPhongBiCancel').hidden = false;
    renderTienPhongBi();
    $('#pbName').focus();
  }
  function submitPhongBi() {
    const errEl = $('#pbError');
    errEl.textContent = '';
    const name = ($('#pbName').value || '').trim();
    if (!name) { errEl.textContent = 'Tên là bắt buộc.'; return; }
    const amount = DB.parseAmount($('#pbAmount').value);
    if (amount === null || Number.isNaN(amount) || amount <= 0) { errEl.textContent = 'Số tiền không hợp lệ (chỉ nhập số lớn hơn 0).'; return; }
    if (pbEditingId) {
      const x = outsideEnvelopes.find((y) => y.id === pbEditingId);
      if (!x) { errEl.textContent = 'Không tìm thấy phong bì để sửa.'; return; }
      Object.assign(x, { name, amount });
      pbEditingId = null;
    } else {
      outsideEnvelopes.push({ id: DB.uid(), name, amount });
    }
    saveLocalLists();
    resetPhongBiForm();
    renderTien();
    toast('Đã lưu phong bì ngoài danh sách.');
  }
  function askDeletePhongBi(id) {
    const x = outsideEnvelopes.find((y) => y.id === id);
    if (!x) return;
    askConfirm('Xóa phong bì ngoài danh sách?', 'Xóa phong bì của "' + x.name + '" (' + moneyVN(x.amount) + ')?', 'Xóa', 'Hủy', () => {
      outsideEnvelopes = outsideEnvelopes.filter((y) => y.id !== id);
      if (pbEditingId === id) pbEditingId = null;
      saveLocalLists();
      resetPhongBiForm();
      renderTien();
      toast('Đã xóa phong bì ngoài danh sách.');
    });
  }

  // ---------- Tab ----------
  function showTab(name) {
    $$('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + name));
    if (name === 'caidat') { updateSettingsGate(); updateUndoUI(); }
    if (name === 'khach') renderAllKhach();
    if (name === 'moi') { renderMoi(); fitMoiStage(); }
    if (name === 'tien') renderTien();
  }

  // ---------- Khởi tạo ----------
  function init() {
    loadLocalLists();
    const saved = storedKey();
    if (saved) keySession = saved;
    updateHtml2canvasStatus();
    $$('.tab-btn').forEach((b) => b.addEventListener('click', () => {
      // Bấm thanh đáy vào tab Mời thì về danh sách thường (thoát chế độ
      // chi tiết khách); vào từ tab Khách (goToMoiGuest) thì giữ chi tiết.
      if (b.dataset.tab === 'moi') moiDetailMode = false;
      showTab(b.dataset.tab);
    }));
    // Bấm ra ngoài menu ba chấm thì đóng menu.
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.guest-menu') && !e.target.closest('[data-act="menu"]')) closeGuestMenus();
    });

    // Màn Khách (vòng 60): nhớ bên đã chọn, tìm kiếm, lọc nhóm.
    try { const s = localStorage.getItem(LS.lastSide); if (s === 'trai' || s === 'gai') currentSide = s; } catch (e) {}
    document.body.dataset.side = currentSide;
    $$('.side-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.side === currentSide);
      b.addEventListener('click', () => setSide(b.dataset.side));
    });
    $('#guestSearch').addEventListener('input', (e) => { searchQuery = e.target.value; renderGuestList(); });
    $('#groupFilter').addEventListener('change', (e) => { groupFilter = e.target.value; renderGuestList(); });
    $('#btnAddGuest').addEventListener('click', () => openGuestForm(null));
    $('#btnDeleteUndo').addEventListener('click', () => { const bar = $('#deleteUndoBar'); if (bar) bar.hidden = true; undoDelete(); });
    $('#btnGuestSave').addEventListener('click', saveGuestForm);
    $('#btnGuestCancel').addEventListener('click', closeAll);
    $('#gfSide').addEventListener('change', (e) => fillGroupSelect(e.target.value, null));
    $('#gfGroup').addEventListener('change', toggleNewGroupInput);
    $('#gfName').addEventListener('input', updateInviteWarning);
    $('#gfPronoun').addEventListener('change', updateInviteWarning);
    $('#btnAddGroup').addEventListener('click', () => openGroupForm('add'));
    // Quản lý nhóm (vòng 67): nút mở hộp quản lý nhóm, không để khối
    // Nhóm dưới danh sách nữa. Hộp này không cần mã khóa.
    $('#btnManageGroups').addEventListener('click', () => { renderGroupList(); openOverlay('#groupManageModal'); });
    $('#btnGroupManageClose').addEventListener('click', closeAll);
    $('#btnGroupSave').addEventListener('click', saveGroupForm);
    $('#btnGroupCancel').addEventListener('click', () => closeOverlay('#groupFormModal'));
    $('#btnCardNameSave').addEventListener('click', saveCardName);
    $('#btnCardNameCancel').addEventListener('click', () => closeOverlay('#cardNameModal'));

    // Màn Mời (vòng 61): lọc Chưa/Đã mời, xem trước thiệp, xuất PNG.
    // Đổi bộ lọc thì thoát chế độ chi tiết khách (vòng 67).
    $$('.moi-count').forEach((b) => b.addEventListener('click', () => { moiFilter = b.dataset.moi; moiDetailMode = false; renderMoi(); }));
    $('#btnMoiPng').addEventListener('click', exportMoiPng);
    $('#btnMoiShare').addEventListener('click', shareMoiPng);
    // Chi tiết khách khi vào từ tab Khách (vòng 67).
    const mqSel = $('#mqPronoun');
    if (mqSel) mqSel.innerHTML = $('#gfPronoun').innerHTML;
    $('#btnMoiBack').addEventListener('click', backToKhach);
    $('#btnMoiPrev').addEventListener('click', () => moiStep(-1));
    $('#btnMoiNext').addEventListener('click', () => moiStep(1));
    $('#btnMoiDetailCopy').addEventListener('click', () => { if (selectedMoiId) copyInviteLink(selectedMoiId); });
    $('#btnMoiDetailToggle').addEventListener('click', () => { if (selectedMoiId) toggleInvited(selectedMoiId).then(() => renderMoi()); });
    $('#btnMoiDetailNewLink').addEventListener('click', () => { if (selectedMoiId) createNewLink(selectedMoiId); });
    $('#btnMoiQuickSave').addEventListener('click', saveMoiQuickEdit);
    window.addEventListener('resize', fitMoiStage);
    window.addEventListener('orientationchange', () => setTimeout(fitMoiStage, 60));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { refreshMoiPreview(); fitMoiStage(); });

    // Màn Tiền (vòng 71): lọc tiền khách, CRUD Thu chi / đi mừng / phong bì.
    $$('[data-tien-filter]').forEach((b) => b.addEventListener('click', () => { tienFilter = b.dataset.tienFilter; renderTienGuests(); }));
    const tienList = $('#tienGuestList');
    if (tienList) {
      tienList.addEventListener('click', (e) => {
        const row = e.target.closest('[data-tien-guest]');
        if (row) openGuestForm(row.dataset.tienGuest);
      });
      tienList.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const row = e.target.closest('[data-tien-guest]');
        if (row) { e.preventDefault(); openGuestForm(row.dataset.tienGuest); }
      });
    }
    $$('#ctKindRow [data-ct-kind]').forEach((b) => b.addEventListener('click', () => { chiThuKind = b.dataset.ctKind; renderTienChiThu(); }));
    $('#btnChiThuSubmit').addEventListener('click', submitChiThu);
    $('#btnChiThuCancel').addEventListener('click', resetChiThuForm);
    const ctList = $('#tienChiThuList');
    if (ctList) ctList.addEventListener('click', (e) => {
      const ed = e.target.closest('[data-ct-edit]');
      const del = e.target.closest('[data-ct-del]');
      if (ed) { const x = chiThuItems.find((y) => y.id === ed.dataset.ctEdit); if (x) startChiThuEdit(x); }
      if (del) askDeleteChiThu(del.dataset.ctDel);
    });
    $('#btnMungLaiSubmit').addEventListener('click', submitMungLai);
    $('#btnMungLaiCancel').addEventListener('click', resetMungLaiForm);
    const mlList = $('#tienMungLaiList');
    if (mlList) mlList.addEventListener('click', (e) => {
      const ed = e.target.closest('[data-ml-edit]');
      const del = e.target.closest('[data-ml-del]');
      if (ed) { const x = mungLaiItems.find((y) => y.id === ed.dataset.mlEdit); if (x) startMungLaiEdit(x); }
      if (del) askDeleteMungLai(del.dataset.mlDel);
    });
    $('#btnPhongBiSubmit').addEventListener('click', submitPhongBi);
    $('#btnPhongBiCancel').addEventListener('click', resetPhongBiForm);
    const pbList = $('#tienPhongBiList');
    if (pbList) pbList.addEventListener('click', (e) => {
      const ed = e.target.closest('[data-pb-edit]');
      const del = e.target.closest('[data-pb-del]');
      if (ed) { const x = outsideEnvelopes.find((y) => y.id === ed.dataset.pbEdit); if (x) startPhongBiEdit(x); }
      if (del) askDeletePhongBi(del.dataset.pbDel);
    });
    // Gõ tiền: hiện lại có dấu phân cách nghìn khi đọc được số.
    ['#gfAmount', '#ctAmount', '#mlAmount', '#pbAmount'].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener('input', () => formatMoneyInput(el));
    });
    const mlDate = $('#mlDate');
    if (mlDate) mlDate.value = todayLocalISO();

    // Banner cập nhật
    const btnBanner = $('#btnUpdateBanner');
    if (btnBanner) btnBanner.addEventListener('click', () => { location.reload(); });
    const btnLater = $('#btnUpdateLater');
    if (btnLater) btnLater.addEventListener('click', () => { const b = $('#updateBanner'); if (b) b.hidden = true; });

    // Khóa Cài đặt
    $('#btnEnterKey').addEventListener('click', () => {
      const key = ($('#keyInput').value || '').trim();
      const rem = $('#keyRemember').checked;
      if (enterKey(key, rem)) toast('Đã mở Cài đặt.');
    });
    $('#btnForgetKey').addEventListener('click', () => {
      askConfirm('Quên mã trên máy này?', 'Chỉ xóa mã trên máy này. Mã đã lộ vẫn dùng được — muốn thu hồi thì xoay MANAGER_KEYS trong Script Properties.', 'Quên mã', 'Hủy', () => { forgetKey(); });
    });
    const btnForget2 = $('#btnForgetKey2');
    if (btnForget2) btnForget2.addEventListener('click', () => {
      askConfirm('Quên mã trên máy này?', 'Chỉ xóa mã trên máy này. Mã đã lộ vẫn dùng được — muốn thu hồi thì xoay MANAGER_KEYS trong Script Properties.', 'Quên mã', 'Hủy', () => { forgetKey(); });
    });

    // Đồng bộ Sheet (vòng 63): mở màn So sánh, Thử lại khi lỗi.
    const btnSync = $('#btnSyncCompare');
    if (btnSync) btnSync.addEventListener('click', runSyncCompare);
    const btnSyncRetry = $('#btnSyncRetry');
    if (btnSyncRetry) btnSyncRetry.addEventListener('click', runSyncCompare);

    // Xuất sao lưu
    $('#btnExport').addEventListener('click', () => {
      const dl = downloadBackupFile(buildBackupData(), 'quan-ly-cuoi-sao-luu');
      toast(dl.started ? 'Đã bấm tải file sao lưu: ' + dl.name : 'Không tải được file sao lưu.');
    });

    // Nhập sao lưu
    $('#btnImport').addEventListener('click', () => $('#importFile').click());
    $('#importFile').addEventListener('change', (e) => {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          const v = validateBackupFile(data);
          if (!v.ok) throw new Error(v.errors.join(' '));
          pendingImport = data;
          pendingImportValidated = v;
          replaceReady = false;
          replaceDownloadName = '';
          const confirmBtn = $('#btnImportReplaceConfirm');
          if (confirmBtn) confirmBtn.hidden = true;
          const note = $('#importReplaceNote');
          if (note) note.hidden = true;
          const rep = $('#importReportModal');
          if (rep) rep.hidden = true;
          const repClose = $('#btnImportReportClose');
          if (repClose) repClose.hidden = true;
          closeAll(); openOverlay('#importModal');
          renderImportSummary(v);
          if (v.warnings.length) toast(v.warnings[0]);
        } catch (err) { toast('Không nhập được file: ' + err.message); }
      };
      reader.onerror = () => toast('Không đọc được file đã chọn.');
      reader.readAsText(file);
    });
    $('#btnImportMerge').addEventListener('click', () => {
      if (!pendingImport || !pendingImportValidated || !pendingImportValidated.ok) return;
      applyMerge(pendingImport, pendingImportValidated).then((report) => {
        pendingImport = null; pendingImportValidated = null;
        renderImportReport(report);
        renderGuestList();
        renderTien();
        updateUndoUI();
        toast('Đã gộp dữ liệu từ file sao lưu.');
      }).catch((err) => {
        if (err && err.snapshotFailed) toast(err.message);
        else toast('Gộp chưa xong: ' + (err && err.message ? err.message : 'lỗi không rõ.') + ' Dữ liệu trên máy vẫn giữ nguyên phần chưa ghi.');
      });
    });
    $('#btnImportReplace').addEventListener('click', () => {
      if (!pendingImport || !pendingImportValidated || !pendingImportValidated.ok) return;
      // Ảnh chụp là lớp bảo vệ chính (ghi xong đọc lại kiểm chứng — xem
      // autoBackupBeforeImport); tải file chỉ là lớp phụ, tải hỏng vẫn cho
      // thay thế tiếp khi ảnh chụp đã có.
      const ab = autoBackupBeforeImport('quan-ly-cuoi-sao-luu-truoc-thay-the');
      if (!ab.snapshotOk) {
        replaceReady = false;
        const confirmBtn0 = $('#btnImportReplaceConfirm');
        if (confirmBtn0) confirmBtn0.hidden = true;
        toast('Không lưu được bản chụp trong máy (' + ab.snapshotError + '). Chưa thay thế gì cả. Hãy bấm Xuất sao lưu trong Cài đặt để cất file ra ngoài rồi thử lại.');
        return;
      }
      replaceDownloadName = ab.downloadName;
      replaceDownloadFailed = ab.downloadAttempted && !ab.downloadStarted;
      replaceReady = true;
      const snap = readUndoSnapshot();
      const note = $('#importReplaceNote');
      if (note) {
        note.hidden = false;
        const dlLine = ab.downloadStarted
          ? 'Đã bấm tải file sao lưu hiện có: <b>' + esc(ab.downloadName) + '</b> — chưa xác nhận trình duyệt đã lưu xong, file có thể nằm trong Tệp.'
          : 'Không bấm tải được file qua trình duyệt, nhưng bản chụp trong máy đã lưu xong nên vẫn thay thế được.';
        note.innerHTML = dlLine + '<br>Đã chụp trong máy lúc ' + esc(fmtTimeVN(snap ? snap.savedAt : '')) + ' (' + (snap && snap.groups ? snap.groups.length : 0) + ' nhóm • ' + (snap && snap.guests ? snap.guests.length : 0) + ' khách). Sau khi thay thế, vào Cài đặt để Hoàn tác nếu cần.' +
          '<br><b>Thay thế sẽ ghi đè bản hoàn tác trước đó — chỉ hoàn tác được lần nhập gần nhất.</b>';
      }
      const confirmBtn = $('#btnImportReplaceConfirm');
      if (confirmBtn) { confirmBtn.hidden = false; confirmBtn.disabled = false; confirmBtn.focus(); }
      toast('Đã chụp trong máy xong. Xem ghi chú ở trên rồi bấm Thay thế ngay.');
    });
    $('#btnImportReplaceConfirm').addEventListener('click', async () => {
      if (!pendingImport || !pendingImportValidated || !pendingImportValidated.ok || !replaceReady) return;
      const data = pendingImport;
      const btn = $('#btnImportReplaceConfirm');
      if (btn) btn.disabled = true;
      try {
        const report = await applyReplace(data, pendingImportValidated);
        pendingImport = null; pendingImportValidated = null; replaceReady = false;
        renderImportReport(report);
        renderTien();
        updateUndoUI();
        toast('Đã thay thế dữ liệu. Muốn quay lại thì vào Cài đặt bấm Hoàn tác lần nhập gần nhất.');
      } catch (err) {
        replaceReady = false;
        if (btn) btn.disabled = false;
        if (err && err.restoreFailed) {
          toast('Thay thế gặp lỗi và việc khôi phục cũng chưa xong. Dữ liệu có thể đang dở dang. Bản chụp trước lần nhập vẫn còn trong Cài đặt, hãy bấm Hoàn tác để khôi phục.');
        } else {
          toast('Thay thế chưa xong, dữ liệu cũ còn nguyên: ' + (err && err.message ? err.message : 'lỗi không rõ.'));
        }
      }
    });
    $('#btnImportCancel').addEventListener('click', () => { pendingImport = null; pendingImportValidated = null; replaceReady = false; closeAll(); });
    $('#btnImportReportClose').addEventListener('click', () => { closeAll(); });

    // Hoàn tác lần thay thế gần nhất
    $('#btnUndoReplace').addEventListener('click', () => {
      const snap = readUndoSnapshot();
      if (!snap) { toast('Không có bản chụp nào để hoàn tác.'); return; }
      askConfirm('Hoàn tác lần nhập gần nhất?', 'Khôi phục lại dữ liệu lúc ' + fmtTimeVN(snap.savedAt) + ' (' + (snap.groups || []).length + ' nhóm • ' + (snap.guests || []).length + ' khách • ' + (Array.isArray(snap.chiThu) ? snap.chiThu.length : 0) + ' dòng Thu chi • ' + (Array.isArray(snap.mungLai) ? snap.mungLai.length : 0) + ' lượt đi mừng). Dữ liệu hiện tại sau lần nhập sẽ bị thay bằng bản chụp này.', 'Hoàn tác', '', async () => {
        const cleanGroups = sanitizeImportedGroupsList(snap.groups, snap.groups, [], null);
        const cs = sanitizeCustomStatusesList(snap.customStatuses);
        const allowedReturned = new Set(DEFAULT_STATUSES.concat(customStatuses, cs || []).map((s) => s.id));
        const cleanGuests = (snap.guests || []).map((g) => sanitizeImportedGuest(g, allowedReturned));
        fixOrphans(cleanGroups, cleanGuests, null);
        const ct = sanitizeChiThuList(snap.chiThu);
        const pb = sanitizePhongBiList(snap.phongBiNgoai);
        const ml = sanitizeMungLaiList(snap.mungLai);
        try {
          await DB.replaceAll(cleanGroups, cleanGuests);
          if (ct !== null) setLSOrThrow(LS.chiThu, JSON.stringify(ct));
          if (pb !== null) setLSOrThrow(LS.phongBi, JSON.stringify(pb));
          setLSOrThrow(LS.mungLai, JSON.stringify(ml));
          if (cs !== null) setLSOrThrow(LS.customStatuses, JSON.stringify(cs));
          groups = cleanGroups; guests = cleanGuests;
          if (ct !== null) chiThuItems = ct;
          if (pb !== null) outsideEnvelopes = pb;
          mungLaiItems = ml;
          if (cs !== null) customStatuses = cs;
          await load();
          renderTien();
          clearUndoSnapshot(); updateUndoUI(); closeAll();
          toast('Đã hoàn tác về bản chụp trước lần nhập.');
        } catch (err) {
          toast('Hoàn tác chưa xong, bản chụp vẫn còn trong Cài đặt để thử lại: ' + (err && err.message ? err.message : 'lỗi không rõ.'));
        }
      });
    });
    $('#btnClearUndo').addEventListener('click', () => {
      askConfirm('Xóa bản chụp trong máy?', 'Xóa rồi thì không hoàn tác lần nhập gần nhất được nữa. Dữ liệu hiện tại không đổi — chỉ mất bản chụp dùng để hoàn tác.', 'Xóa bản chụp', '', () => {
        clearUndoSnapshot(); updateUndoUI(); toast('Đã xóa bản chụp trước lần nhập.');
      });
    });

    // Hộp xác nhận
    $('#btnConfirmOk').addEventListener('click', () => { closeAll(); if (confirmCallback) { const cb = confirmCallback; confirmCallback = null; cb(); } });
    $('#btnConfirmCancel').addEventListener('click', () => { confirmCallback = null; closeAll(); });

    // Hiển thị trạng thái
    $('#appVersion').textContent = 'Phiên bản ' + APP_VERSION;
    $('#appVersionFooter').textContent = 'Quản lý cưới • Phiên bản ' + APP_VERSION;
    load().then(() => {
      checkAppUpdate();
      requestSWUpdate();
      document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkAppUpdate(); requestSWUpdate(); } });
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js').catch(() => {});
      }
    });
  }

  // Cho test gọi trực tiếp trình tạo link.
  window.QLC = {
    APP_VERSION, DT2_BASE, HONORIFICS, SHEET_API_URL,
    linkDisplayName, familyNameFromCouple, isFamilyGroup, linkGuestName, buildInviteLink,
    validateBackupFile, detectPronoun, normSearch, snapshotCurrentData,
    sheetPost, calcTienSummary,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
