# Quản lý cưới — app quản trị mới (gộp CCM + thiệp tay + tạo link)

Bản thử vòng 65 — vòng rà + chuẩn bị thử tay, không thêm tính năng
mới. Chưa đẩy live. Repo CCMv2 đã tạo 04/12
(<https://github.com/Blvckd2096/CCMv2>), chưa đẩy code, Pages chưa bật;
link live dự kiến <https://blvckd2096.github.io/CCMv2/> (CHƯA kiểm
chứng). Chỉ chạy bằng server cục bộ để test.

## Lỗi còn mở

- **Khách Nhà gái không hiện ở màn So sánh (anh báo 05/12 ~09:31, CHƯA tái hiện, KHÔNG chặn v8):** anh để khách test18hh ở Nhà gái → vào Cài đặt → 'So sánh với Sheet' → khách không hiện; chuyển khách về Nhà trai → so sánh → hiện bình thường. Đã rà code: compareSheetRows + renderSync + runSyncCompare không dùng currentSide ở đâu; test tái hiện test-dong-bo-nha-gai.py (10/10, vòng 112) chứng minh khách Nhà gái HIỆN ở mục 'Khác nhau' đúng như Nhà trai. Anh thử lại lúc 09:43 thì khách ĐÃ hiện ở Nhà gái — tạm bỏ qua. Nếu tái hiện: chụp màn So sánh lúc lỗi + cho biết lúc bấm 'So sánh với Sheet' có hiện toast 'Đã tải xong danh sách trên Sheet.' không (để phân biệt màn hình cũ/syncBusy kẹt với lỗi hiển thị thật).

## Phạm vi vòng 59

- Khung app 4 tab (Khách / Mời / Tiền / Cài đặt). Màn Khách chỉ đọc; Mời và
  Tiền ghi dòng chờ vòng 61/62.
- Nhập sao lưu JSON của CCM cũ (hoặc của app mới): Gộp (bỏ qua trùng id) và
  Thay thế (chụp trong máy + tải sao lưu trước, Hoàn tác được). Tự sao lưu
  trước khi nhập khi máy đã có dữ liệu.
- Trình tạo link mời trỏ về DT-v2 cũ (địa chỉ cứng `DT2_BASE`, không sửa
  được ở giao diện), chép đúng logic thiệp tay đã kiểm chứng.
- Khóa Cài đặt bằng mã (tối thiểu 12 ký tự): chế độ chỉ-máy không cần mã;
  chỉ vào Cài đặt và đồng bộ Sheet mới cần mã. Mã không bao giờ vào file
  sao lưu hay xuất text.
- html2canvas 1.4.1 đưa file vào `vendor/`, không dùng CDN.

## Phạm vi vòng 60 — màn Khách

- Một danh sách khách duy nhất: 2 tab Nhà trai/Nhà gái (nhớ bên đã chọn),
  tìm kiếm (không dấu, viết thường), lọc theo nhóm.
- Thêm/sửa/xóa khách; chạm 1 lần đổi Đã mời; xóa có xác nhận + hoàn tác
  (chỉ giữ khách xóa gần nhất). Sửa tên/xưng hô khách đã mời thì cảnh báo
  link cũ vẫn hiện tên cũ, orig không đổi.
- Quản lý nhóm: thêm/đổi tên/xóa (chỉ xóa nhóm trống); tên nhóm chứa
  ` > ` bị từ chối với câu `Tên nhóm không được chứa ' > '`.
- Tự sao lưu trước khi nhập (vòng 59) siết lại: ảnh chụp trong máy là lớp
  bảo vệ chính (ghi xong đọc lại kiểm chứng, ghi hỏng thì chặn nhập); tải
  file chỉ là lớp phụ (tải hỏng thì ghi chú vào báo cáo nhập, vẫn nhập
  tiếp khi ảnh chụp đã có).
- Bản chụp hoàn tác `qlc_undo_snapshot` lưu ở **LocalStorage** (thiết kế
  vòng 59), không phải IndexedDB — nhận xét vòng 59 gọi là 'trong
  IndexedDB' nhưng code đang dùng LocalStorage; giữ nguyên vị trí lưu, chỉ
  siết kiểm chứng + chặn nhập khi ghi hỏng. Chỉ giữ bản hoàn tác của lần
  nhập gần nhất (Gộp hoặc Thay thế đều ghi đè bản chụp).

## Phạm vi vòng 61 — màn Mời

- Danh sách 2 mục Chưa mời / Đã mời (kèm số lượng); bấm tên khách để xem
  thiệp; sao chép link từng khách (clipboard + dự phòng khi bị chặn);
  đánh dấu đã mời chạm 1 lần; nút 'Tạo link mới' chỉ hiện khi orig khác
  tên hiện tại (sửa tên sau khi gửi link) — bấm thì cập nhật orig, sao
  chép link mới.
- Xem trước thiệp port từ thiệp tay: 2 mặt (mời tiệc + lễ thành hôn),
  nội dung cặp đôi/ngày/giờ/địa điểm GIỮ NGUYÊN, chỉ tên khách là động;
  màn hình hẹp xếp dọc 2 mặt, xuất PNG bỏ xếp dọc ra khổ ngang.
- Xuất ảnh PNG bằng html2canvas trong repo (scale 2, nền #a9bf97): nút
  disabled + 'Đang tạo ảnh…' khi đang tạo, xong hiện ảnh + hướng dẫn
  nhấn giữ để lưu + nút Chia sẻ (navigator.share, không được thì báo
  nhấn giữ ảnh). html2canvas không tải được thì báo lỗi rõ, không crash.
- Sao chép link trên Safari iPhone: nút bấm trực tiếp → clipboard, lỗi
  thì execCommand dự phòng, vẫn lỗi thì hiện link trong ô input để chạm
  giữ rồi chọn Sao chép. Chưa kiểm chứng trên iPhone.
- `&goi=` viết hoa chữ đầu CHỈ ở bước dựng link (xem lệch 2 dưới đây).
- Ảnh chụp hoàn tác với 1000 khách dữ liệu giả: 276.470 byte ≈ 270 KB
  (theo byte UTF-8), ghi + đọc lại thành công — vừa hạn mức LocalStorage.
  Con số này là ƯỚC LƯỢNG trên dữ liệu giả GỌN (không ghi chú, không sổ
  Thu chi, không sổ mình đi mừng): dữ liệu thật sẽ lớn hơn. Quota vẫn
  chặn an toàn khi vượt: ghi ảnh chụp hỏng thì chặn nhập (đã làm ở vòng
  60), không ghi đè dữ liệu cũ bằng bản hỏng.
- Nơi sửa ngày/giờ/địa điểm trên thiệp xem trước: sửa TRỰC TIẾP trong
  `index.html`, 2 mặt `#moiPanelParty` (mời tiệc 28/11) và
  `#moiPanelCeremony` (lễ thành hôn 29/11) — hiện chưa có chỗ sửa trong
  giao diện. Đề xuất vòng sau: đưa ngày/giờ/địa điểm vào mục Cài đặt để
  anh/các em sửa được không cần sửa code.

## Danh sách lệch đã biết

Lệch so với công cụ cũ, đã kiểm chứng bằng test đối chiếu nguyên văn code
cũ (`test-link-moi.py`, `test-detect-pronoun.py`). Ghi ở đây để không ai
'tiện tay sửa' mà không biết lý do.

1. `detectPronoun` với tên `'Gia đình anh X chị Y'` trả `'anh chị'` (khớp
   cách thiệp tay gán xưng hô cho khách gia đình). Lệch khỏi chữ brief vòng
   59 (theo đúng chữ thì tên này sẽ ra `'gia đình'`, làm link `&goi=` sai).
   Có test riêng `test-detect-pronoun.py` (trường hợp chính khớp từng ký
   tự, kể cả `&goi=Anh%20chị`).
2. `&goi=` chữ hoa/thường — ĐÃ XỬ LÝ ở vòng 61: công cụ cũ lưu xưng hô
   viết hoa chữ đầu (`'Anh'`, `'Thầy'`, `'Bác'`, ...) theo đường thẻ thiệp,
   app mới lưu viết thường theo mô hình dữ liệu đã chốt vòng 56. Đã kiểm
   chứng mã nguồn DT-v2 (`index.html`): `selfPronoun()` viết thường trước
   khi xét nên tự xưng không đổi, NHƯNG `applyPronoun()` thay giá trị
   `goi` NGUYÊN VĂN vào câu chữ thiệp nên `&goi=Thầy` và `&goi=thầy`
   HIỆN KHÁC NHAU trên thiệp — lệch thật. Cách xử lý: `buildInviteLink`
   viết hoa chữ đầu CHỈ ở bước dựng link (`capFirst`), mô hình vẫn lưu
   viết thường. Các trường hợp xưng hô đơn giờ khớp từng ký tự
   (`test-link-moi.py`, `test-detect-pronoun.py`). Riêng `'anh chị'`:
   đường dán text cũ lưu viết thường, đường thẻ thiệp lưu viết hoa; app
   mới chọn viết hoa theo đường thẻ thiệp (hành vi mới có chủ ý).
3. Tên `'Gia đình anh X'` (chỉ 1 người): công cụ cũ khi **dán text** tách
   `'Gia đình '` thành tên nhóm, còn tên khách là `'Anh X'` (link
   `?guest=Anh X&goi=Anh`). App mới giữ nguyên tên như trong CCM (giữ dữ
   liệu cũ), chỉ đoán xưng hô `'anh'` để làm link (`?guest=Gia đình anh
   X&goi=Anh`). Link khác link của bản dán text, nhưng giống link của cùng
   bản ghi đã lưu trong công cụ cũ. Đã có test xác nhận ?guest= giải mã
   đúng `'Gia đình anh Văn Mẫu'` và tên trong xem trước thiệp không thiếu
   /không lặp chữ `'Gia đình'` (vòng 61).
4. Tên `'Quý khách Lan Mẫu'` — HÀNH VI MỚI CÓ CHỦ Ý, KHÔNG phải 'khớp':
   công cụ cũ khi **dán text** không nhận `'Quý khách'` làm xưng hô
   (không có trong `TITLE_MAP`) nên tự thêm `'Bạn '` + viết hoa `'Khách'`
   → `'Bạn Quý Khách Lan Mẫu'`, xưng `'bạn'`. App mới nhận `'Quý khách'`
   theo danh sách xưng hô của thẻ thiệp, khớp với khách đã lưu qua thẻ
   thiệp (`?guest=Quý khách Lan Mẫu&goi=Quý khách`). Công cụ cũ tự mâu
   thuẫn ở đây (đường dán text khác đường thẻ thiệp) nên không có chuẩn
   để khớp; app mới theo đường thẻ thiệp một cách có chủ ý.
5. Tên gõ thường (`'chị Thị Mẫu'`): công cụ cũ viết hoa khi dán text
   (`'Chị Thị Mẫu'`); app mới giữ nguyên tên như trong CCM (giữ dữ liệu
   cũ), chỉ khác chữ hoa/thường ở tên trong link (`?guest=`); `&goi=` đã
   khớp từ vòng 61 (`'Chị'`).

## KIỂM CHỨNG CỔNG KHÓA (mã lỗi 'key') TRƯỚC KHI DEPLOY v2

**Mã lỗi là `'key'`; `needKey` là tên hàm kiểm tra trong Code.gs, không phải mã lỗi.** Mọi client (thiệp tay, CCM v33, app mới) đều kiểm tra `error === 'key'`; server trả `{ok:false, error:'key'}` khi mã sai/thiếu.

**Làm trên laptop có mạng (Cốc Cốc/Chrome), không cần curl, không cần
mã thật.** Mở trang kỷ niệm live <https://blvckd2096.github.io/DT-v2/>
(trang này đã gọi POST tới /exec được nên Console ở đó gọi được), bấm
F12 → Console, dán từng lệnh dưới đây, đọc kết quả trả về. Lệnh dùng mã
sai giả `'khoa-sai-gia-12-ky-tu'`, KHÔNG dùng mã thật.

**KHÔNG dán mã thật vào các lệnh thử này** — lệnh mẫu dùng mã sai giả có
chủ ý. Nếu anh thử thêm với mã thật để đối chứng thì đóng tab ngay sau
khi xong (mã sẽ nằm trong lịch sử console). Xong 4 bước thì đóng tab.

**Chú ý cách thử — lỗi CORS không phải kết quả:** Apps Script /exec
thường chuyển hướng (302) rồi mới trả phản hồi. Nếu Console báo lỗi CORS,
lỗi mạng (`TypeError: Failed to fetch`), trả về HTML thay vì JSON, hoặc
`r.json()` báo lỗi thì đó là **LỖI CÁCH THỬ, không phải kết quả đạt hay
không đạt**. Cách phân biệt: chỉ khi Console hiện đúng đối tượng JSON
`{ok:false, error:'key'}` mới tính là ĐẠT. Nếu không đọc được phản hồi
thì bước đó là **CHƯA ĐẠT** — thử lại từ trang khác (ví dụ trang live của
app sau khi đẩy lên CCMv2), hoặc báo lại cho em; **KHÔNG được tính là
đạt**. Lệnh trong thủ tục này đã có header
`{'Content-Type':'text/plain;charset=utf-8'}` giống client thật — kiểm
tra lệnh dán vào có đủ header này, thiếu thì thêm vào rồi thử lại.

**Bước 1 — getGuestLinks không key.** Dán:

```js
fetch('https://script.google.com/macros/s/AKfycbxGkVC-pnendP4VVX-q6tGdiqhG1HqLvpXZWuMOvdmOPOY68ssIzxvGwYrYHY4zQxe8_A/exec', {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify({action:'getGuestLinks'})}).then(r=>r.json()).then(console.log)
```

Kỳ vọng: `{ok:false, error:'key'}`.

**Bước 2 — getGuestLinks key sai.** Dán:

```js
fetch('https://script.google.com/macros/s/AKfycbxGkVC-pnendP4VVX-q6tGdiqhG1HqLvpXZWuMOvdmOPOY68ssIzxvGwYrYHY4zQxe8_A/exec', {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify({action:'getGuestLinks', key:'khoa-sai-gia-12-ky-tu'})}).then(r=>r.json()).then(console.log)
```

Kỳ vọng: `{ok:false, error:'key'}`.

**Bước 3 — updateGuest không key.** Dán:

```js
fetch('https://script.google.com/macros/s/AKfycbxGkVC-pnendP4VVX-q6tGdiqhG1HqLvpXZWuMOvdmOPOY68ssIzxvGwYrYHY4zQxe8_A/exec', {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify({action:'updateGuest', id:'id-gia', name:'Ten Gia', pronoun:'anh', side:'trai', group:'Nhom Gia', orig:'Ten Gia', expected:{name:'Ten Gia', pronoun:'anh', side:'trai', group:'Nhom Gia', invited:false}})}).then(r=>r.json()).then(console.log)
```

Kỳ vọng: **trước khi deploy v2, bước này CHỈ để tham khảo, KHÔNG tính
là đạt** — updateGuest chưa có trên server nên bước này chỉ chứng minh
hành động chưa tồn tại, **KHÔNG chứng minh cổng khóa**. **Chỉ bước 1/2
mới chứng minh cổng khóa (mã lỗi 'key') của bản cũ (BAN-THAT đang chạy).** **Sau khi
deploy v2**, kỳ vọng đúng `{ok:false, error:'key'}`.

**Bước 4 — updateGuest key sai.** Như bước 3, thêm
`"key":"khoa-sai-gia-12-ky-tu"` vào body:

```js
fetch('https://script.google.com/macros/s/AKfycbxGkVC-pnendP4VVX-q6tGdiqhG1HqLvpXZWuMOvdmOPOY68ssIzxvGwYrYHY4zQxe8_A/exec', {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify({action:'updateGuest', key:'khoa-sai-gia-12-ky-tu', id:'id-gia', name:'Ten Gia', pronoun:'anh', side:'trai', group:'Nhom Gia', orig:'Ten Gia', expected:{name:'Ten Gia', pronoun:'anh', side:'trai', group:'Nhom Gia', invited:false}})}).then(r=>r.json()).then(console.log)
```

Kỳ vọng như bước 3 (trước khi deploy v2: chỉ để tham khảo, không tính là
đạt; sau khi deploy v2: đúng `{ok:false, error:'key'}`).

**ĐIỀU KIỆN DỪNG — bất kỳ bước nào trả về dữ liệu khách (mảng
`guests`/`links`, tên khách) hoặc `ok:true` thì DỪNG TOÀN BỘ đồng bộ,
KHÔNG deploy v2, báo lại cho em ngay.** Cả 4 bước phải xong TRƯỚC khi
thử đồng bộ trên iPhone. Thứ tự: duyệt file v2 → deploy → 4 bước này →
mới thử đồng bộ.

**Thử thật kịch bản khóa 10 lần (sau khi deploy v2):** (1) chạy xong 4 bước
needKey trên đây; (2) CHỈ SAU khi 4 bước qua mới thử khóa 10 lần, và CHỈ
trên bản deploy thử hoặc lúc anh sẵn sàng đợi 15 phút; (3) sau khi thử
xong, gõ đúng mã MỘT lần để đặt lại bộ đếm; (4) rồi mới đẩy v2.

*Chưa chạy được trên máy em: VM không ra mạng ngoài (trình duyệt
Playwright fetch cả google.com cũng lỗi); curl kẹt ở 302 → 405 nên
không đi qua được redirect POST của Apps Script. Đây là giới hạn của
VM, không phải bằng chứng endpoint hỏng hay cổng khóa hỏng.*

## Phạm vi vòng 63 — đồng bộ Sheet tùy chọn + điểm sửa vòng 62

- Điểm sửa vòng 62:
  - 'Tạo link mới' chỉ so TÊN (`orig` với tên hiện tại), không so `goi`:
    đã xác nhận lại logic + thêm test (`test-tao-link-moi-goi.py`).
  - Chuẩn hóa xưng hô về chữ thường khi nhập: `sanitizeImportedGuest`
    ép `pronoun` `.trim().toLowerCase()`; `saveGuestForm` cũng ép thường
    phòng thủ (option trong form vốn đã là chữ thường).
- Đồng bộ Sheet (mục 'Đồng bộ Sheet' trong Cài đặt, thay dòng placeholder):
  nút 'So sánh với Sheet' mở màn So sánh CHỈ ĐỌC. Mọi action đọc/ghi
  danh sách đều cần mã (hàm needKey phía server — sai mã trả
  `{ok:false, error:'key'}`); mã lấy từ phiên hoặc mã đã lưu
  (`qlc_manager_key`), không nhúng trong code. Một hằng duy nhất
  `SHEET_API_URL` (không ô nhập sửa trong giao diện).
- `sheetPost(action, body)`: fetch POST `text/plain` tới /exec, thử lại
  1 lần sau 900ms CHỈ khi fetch lỗi; sai mã → xóa mã đã lưu + hiện câu
  'Mã khóa không đúng hoặc chưa nhập — nhập mã ở mục "Mã khóa quản lý"
  bên dưới rồi thử lại.'; lỗi mạng → 'Không có mạng hoặc máy chủ không
  trả lời — thử lại.' + nút 'Thử lại'. Không tự thử lại khi sai mã.
- Màn So sánh so 5 trường tên/xưng hô/bên/nhóm/Đã mời; xưng hô so KHÔNG
  phân biệt hoa/thường ('Anh' trên Sheet với 'anh' trên máy thì KHÔNG báo
  đã đổi). 4 mục: Khác nhau / Chỉ có trên máy / Chỉ có trên Sheet / Có
  thể trùng tên (chuẩn hóa tên: bỏ khoảng trắng thừa, không phân biệt
  hoa/thường, bỏ dấu — chỉ gợi ý, không tự gộp). Nhóm không rõ →
  'Nhóm không rõ'. Tiền KHÔNG xuất hiện ở màn này, KHÔNG gửi lên Sheet.
- Ghi theo từng dòng, có duyệt, KHÔNG ghi hàng loạt, KHÔNG tự động:
  'Lấy từ Sheet' (ghi giá trị Sheet vào máy), 'Ghi lên Sheet'
  (updateGuest với expected = giá trị Sheet vừa đọc; trước khi gửi thì
  đọc lại getGuestLinks, lệch thì hiện giá trị mới để duyệt lại thay vì
  gửi), 'Thêm lên Sheet' (addGuests), 'Thêm vào máy', 'Đổi Đã mời'
  (setInvited). Server trả `{error:'changed', current:{...}}` → hiện giá
  trị mới, hỏi duyệt lại, KHÔNG ghi. `{'not found'/'invalid'/'backup
  failed'}` → báo rõ, không ghi.
- updateGuest phía server: FILE NHÁP MỚI
  `thiep-backend-apps-script-UPDATEGUEST-v1.gs` (sao chép nguyên văn
  BAN-THAT.gs rồi thêm action updateGuest + sửa backupLinksTab để dùng
  lại tab sao lưu cùng ngày, chép lại trạng thái mới nhất trước lần ghi
  thay vì tạo tab mới). **CHƯA DEPLOY** — user dán vào project Apps
  Script 'DnT-v2' và deploy giữ nguyên /exec cũ SAU KHI Claude duyệt;
  rollback = deploy lại bản BAN-THAT.gs cũ. File BAN-THAT.gs không sửa.
  (Vòng 64: file này được thay bằng bản v2 — xem mục vòng 64.)

## Phạm vi vòng 64 — sửa theo nhận xét vòng 63, không thêm tính năng

- **Kiểm chứng cổng khóa (mã lỗi 'key') trên /exec thật: CHƯA KIỂM CHỨNG được từ VM.**
  Thử bằng curl (3 lần: getGuestLinks không key, getGuestLinks key sai,
  updateGuest key sai) đều không tới được server: /exec trả 302 về
  `script.googleusercontent.com/macros/echo?...`, trang đó trả
  **HTTP 405 Method Not Allowed** + trang HTML "Page Not Found" (xem
  `ket-qua-v64.txt`). curl không đi qua được redirect POST của Apps
  Script; trình duyệt Playwright trên VM cũng không ra được mạng ngoài
  (fetch cả google.com cũng lỗi). Đây là giới hạn của VM, không phải bằng
  chứng endpoint hỏng hay cổng khóa hỏng. **Phải kiểm chứng lại sau khi
  deploy, theo thứ tự: duyệt file cuối → deploy → thử không key và key
  sai (kỳ vọng `{ok:false, error:'key'}`, không có dữ liệu) → mới thử
  đồng bộ trên iPhone.** File nháp updateGuest dùng ĐÚNG hàm needKey của
  BAN-THAT (không đổi cổng khóa), nên deploy file nháp không làm yếu cổng
  khóa hiện tại.
- **expected giữ nguyên hoa/thường của Sheet (điểm 4 vòng 63):** kiểm tra
  lại code vòng 63 — `sheetRowExpected` đã giữ nguyên giá trị Sheet vừa
  đọc (`pronoun: row.pronoun`, không ép thường); chỗ ép thường ở vòng 63
  chỉ là payload ghi lên (`localToSheetRow`) và khi chép giá trị Sheet về
  mô hình máy (`syncFromSheet`, `syncAddToLocal`), đều đúng. Không cần
  sửa code, chỉ thêm chú thích chống hồi quy ở `sheetRowExpected` + test
  mới `test-expected-giu-hoa-thuong.py` (Sheet 'Anh' + lệch tên thật →
  body POST có `expected.pronoun === 'Anh'` trong khi pronoun ghi lên là
  'anh'; mock server so khớp chính xác trả ok, không trả 'changed'; chỉ
  lệch hoa/thường xưng hô thì màn So sánh không báo khác, không có nút
  hành động).
- **LockService (điểm 5 vòng 63):** file server nháp v1 chưa có. Bản v2
  `thiep-backend-apps-script-UPDATEGUEST-v2.gs` = sao chép nguyên văn v1
  rồi thêm khóa vào updateGuest: `LockService.getScriptLock()`,
  `tryLock(10000)` — không lấy được khóa thì trả `{ok:false,
  error:'busy'}`; toàn bộ tìm dòng → so expected → sao lưu tab → ghi nằm
  TRONG khóa, khóa thả trong `finally` (kể cả khi trả 'not found' /
  'changed' / 'backup failed' giữa chừng). **Vòng 65 xác nhận thêm:
  `tryLock` false thì return 'busy' NGAY TRƯỚC khối `try/finally` nên
  `releaseLock()` chỉ chạy khi đã lấy được khóa — code đã đúng, chỉ thêm
  chú thích chống hồi quy trong file v2.** Client: `syncErrorText` thêm
  'busy' → 'Máy chủ đang bận — bấm Thử lại.' + nút Thử lại (không tự thử
  lại). **v2 thay thế v1, v1 bỏ.** Chỉ updateGuest có khóa; addGuests /
  setInvited không thêm (ngoài phạm vi). Kiểm tra cú pháp v2 bằng
  node --check OK. CHƯA DEPLOY.
- **Nơi lưu mã khóa + nút Quên mã (điểm 3 vòng 63):** nút 'Quên mã trên
  máy này' đã có từ vòng 59 (2 nút: màn nhập mã + trong Cài đặt), hàm
  `forgetKey()` xóa cả LocalStorage `qlc_manager_key` lẫn phiên
  `keySession` (đã kiểm tra bằng code + test). Vòng 64 thêm chữ giải thích
  ngay dưới ô mã khóa và trong thẻ Mã khóa ở Cài đặt (xem mục 'Nơi lưu mã
  khóa' dưới đây). Test mới `test-khoa-nho-quen.py`.
- Tài liệu mới (không thêm màn trong app): `HUONG-DAN.md` (hướng dẫn cho
  các em dùng: thêm khách → tạo link → đánh dấu đã mời → ghi tiền; quy
  tắc mã khóa; sao lưu; đồng bộ) và `CHUYEN-DOI.md` (kế hoạch chuyển từ
  trang cũ sang app mới — CHƯA LÀM, chỉ chuẩn bị; đoạn mã chuyển hướng mẫu
  đã điền link CCMv2 thật từ 04/12, link live chưa kiểm chứng; không áp
  dụng bây giờ).
- Test: **250/250 xanh** (221 cũ chạy lại + 29 mới vòng 64:
  expected-giữ-hoa-thường 12, đồng-bộ-busy 6, khóa-nhớ-quên 11 — xem
  `ket-qua-v64.txt`). `APP_VERSION` giữ `'v1'`.

## Phạm vi vòng 65 — rà + chuẩn bị thử tay, không thêm tính năng

- **Thủ tục kiểm chứng cổng khóa (mã lỗi 'key') (điểm 1 vòng 64):** mục mới 'KIỂM CHỨNG CỔNG KHÓA (mã lỗi 'key')
  TRƯỚC KHI DEPLOY v2' ở đầu phần đồng bộ Sheet — 4 bước chạy
  trên Console của trình duyệt laptop có mạng (getGuestLinks /
  updateGuest, không key và key sai giả), kèm kỳ vọng từng bước và điều
  kiện DỪNG (trả dữ liệu khách hoặc `ok:true` thì dừng toàn bộ đồng bộ,
  không deploy v2). HUONG-DAN.md trỏ tới mục này ('phần này anh làm,
  không phải việc của các em'). Thủ tục CHƯA chạy được trên máy em (VM
  không ra mạng ngoài, curl kẹt 302 → 405).
- **releaseLock (điểm 2 vòng 64):** ĐÃ XÁC NHẬN code v2 đúng — `tryLock`
  false thì `return {error:'busy'}` NGAY TRƯỚC khối `try/finally`, nên
  `releaseLock()` chỉ chạy khi đã lấy được khóa; các return trong try
  ('not found' / 'changed' / 'backup failed' / thành công) vẫn qua
  `finally` để thả khóa. Không sửa code, chỉ thêm chú thích chống hồi
  quy ngay trong file v2 (dòng `// releaseLock chỉ chạy khi tryLock đã
  thành công...`). File v2 sau vòng 65 là bản cuối để anh gửi lại cho em
  duyệt trước khi deploy.
- **Chống dò mã (điểm 3 vòng 64):** chốt HOÃN — làm ở vòng sau khi có
  link live (cần thử trên server thật: đếm lần sai, khóa tạm sau nhiều
  lần sai); không bỏ. Ghi vào mục 'Rủi ro còn lại'.
- **CHUYEN-DOI.md (điểm 4 vòng 64):** thêm điều kiện bắt buộc trước khi
  gắn chuyển hướng — đã thử tay trên iPhone: xuất PNG (chữ không lệch,
  font đúng), chia sẻ ảnh, và nhập được JSON sao lưu cũ của CCM từ máy
  thật. Thiếu bất kỳ mục nào thì CHƯA gắn chuyển hướng.
- **Gói kiểm tra tay iPhone (điểm 5 vòng 64):** file mới
  `KIEM-TRA-TAY-IPHONE.md` — checklist 12 bước chạy trên iPhone khi có
  link live (mở app, nhập JSON cũ, thêm/sửa khách, sao chép link, tạo
  link mới, xuất PNG, chia sẻ, đánh dấu đã mời, ghi tiền, đồng bộ Sheet,
  banner SW, thử cả Safari và biểu tượng màn hình chính). README mục
  'KIỂM TRA BẮT BUỘC' trỏ tới file này.
- **Rà lỗi:** đọc lại app.js + index.html, kiểm tra cú pháp (node
  --check), id dùng trong JS đều có trong HTML, không id trùng, không
  console.log/alert thừa, 16 hàm chính đều có định nghĩa, mọi data-act
  / data-sync-act đều có handler. Kết quả: 1 lỗi nhỏ đã sửa (xem dưới),
  0 lỗi chưa sửa. Test: **250/250 xanh** (xem `ket-qua-v65.txt`).
- **Lỗi nhỏ đã sửa khi rà:** tab Tiền còn dòng chữ cũ 'Sẽ làm ở vòng
  62.' (vòng 62 đã qua, màn Tiền chưa được làm vì các vòng sau đổi thứ
  tự sang đồng bộ Sheet) → sửa thành 'Chưa có — sẽ làm ở vòng sau.'
  (index.html, 1 dòng, không đổi hành vi). Màn Tiền vẫn là khoảng trống
  đã biết, cần chỉ đạo riêng của Claude mới làm (không làm trong vòng
  rà này).

## Phạm vi vòng 66 — đẩy app lên CCMv2 + sửa README theo nhận xét vòng 65

- **Sửa thủ tục kiểm chứng cổng khóa (điểm 1–3 vòng 65):** mục 'KIỂM CHỨNG CỔNG KHÓA (mã lỗi 'key')
  TRƯỚC KHI DEPLOY v2' bổ sung: (a) lỗi CORS/không đọc được phản hồi là
  LỖI CÁCH THỬ, không phải kết quả — chỉ khi Console hiện đúng JSON
  `{ok:false, error:'key'}` mới tính là ĐẠT, còn lại là CHƯA ĐẠT (thử lại
  từ trang khác hoặc báo lại); lệnh đã có header
  `Content-Type: text/plain;charset=utf-8` giống client thật. (b) Chỉ
  bước 1/2 mới chứng minh cổng khóa (mã lỗi 'key') của bản cũ (BAN-THAT đang chạy); bước
  3/4 TRƯỚC khi deploy v2 chỉ chứng minh updateGuest chưa tồn tại, KHÔNG
  chứng minh cổng khóa — chỉ để tham khảo, không tính là đạt; bước 3/4
  chỉ có giá trị đầy đủ SAU khi deploy v2. Cách ghi cũ 'trả lỗi khác
  nhưng không có dữ liệu thì vẫn đạt' đã bỏ (quá lỏng). (c) Cảnh báo:
  KHÔNG dán mã thật vào lệnh thử; nếu thử với mã thật thì đóng tab ngay
  sau khi xong; xong 4 bước thì đóng tab.
- **Phạm vi vòng 66:** CHỈ gồm: sửa README (trên đây) → đẩy code lên
  repo CCMv2 → bật GitHub Pages → anh thử tay iPhone theo
  KIEM-TRA-TAY-IPHONE.md bước 1–9 → sửa lỗi phát sinh. **CHƯA làm màn
  Tiền.** Song song, luồng riêng không chặn việc đẩy app: anh gửi file
  server v2 cho em duyệt bản cuối rồi mới deploy v2 (không deploy trước
  khi duyệt xong); deploy v2 + 4 bước kiểm chứng cổng khóa xong mới thử đồng bộ trên
  iPhone (bước 10 checklist).
- **Repo CCMv2:** đã tạo 04/12, link live dự kiến
  https://blvckd2096.github.io/CCMv2/ (kiểm chứng sau khi đẩy + bật Pages).
- **Đã đẩy + bật Pages (04/12 ~07:38–07:46):** app v1 đã đẩy lên CCMv2
  (commit `1ae3c820`, 12 file, anh đã bấm duyệt); anh bật Pages, link live
  đã mở được, em kiểm chứng byte-identical (index.html + version.json v1).
  Thử tay iPhone 04/12 ~08:06: anh báo 'test hết rồi. Ok nha.' — bước
  1–8, 11–12 đạt; bước 9 bỏ qua (màn Tiền chưa làm), bước 10 bỏ qua (chưa
  deploy v2). Cách mở đã thử (Safari hay cả biểu tượng màn hình chính)
  chưa xác nhận — đang hỏi anh.

## Phạm vi vòng 67 — giao diện + thống nhất tên mã lỗi, CHƯA ĐẨY

- **Tên mã lỗi đã chọn: `'key'`.** Kiểm tra bằng grep: cả 3 client
  (thiệp tay `isKeyError` kiểm tra `error === 'key'`, CCM v33
  `d.error === 'key'`, app mới `data.error === 'key'`) và server v2
  (hàm `needKey` trả `{ok:false, error:'key'}`) đều dùng `'key'` trên dây
  — đổi mã lỗi sẽ làm hỏng xử lý lỗi của 3 trang live nên GIỮ `'key'`,
  không đổi mã lỗi trên dây. Chỉ sửa tên gọi: README dùng `'key'` cho mã
  lỗi và 'cổng khóa' cho cơ chế kiểm tra; `needKey` chỉ còn là tên hàm
  kiểm tra trong Code.gs (ghi rõ 1 dòng ở đầu mục kiểm chứng cổng khóa).
  Client app mới (`app.js`) và chú thích file server v2 sửa theo cùng
  cách (không đổi logic).
- **Đồng bộ Sheet:** thêm 1 dòng tạm trong Cài đặt: 'Đồng bộ chưa dùng
  được trên bản live — chờ deploy server v2 và chạy xong 4 bước kiểm
  chứng cổng khóa (xem README).' (Gỡ sau khi deploy v2.) Không chặn hay
  vô hiệu hóa nút.
- **Thanh 4 mục chính:** làm lại thành thanh điều hướng cố định ở đáy màn
  hình (mỗi mục có biểu tượng SVG inline + nhãn chữ, mục đang chọn tô
  nổi bằng accent + chữ đậm, nút cao tối thiểu 44px); chừa safe-area dưới
  cùng của iPhone (`env(safe-area-inset-bottom)`); đệm cuối nội dung
  (chiều cao thanh + safe-area) để thanh không che nội dung; toast dời
  lên trên thanh.
- **Từ Khách sang Mời:** bấm thẻ khách ở tab Khách thì sang tab Mời, chọn
  sẵn đúng khách đó (link + thiệp tay hiện ngay). Tab Mời có nút quay lại
  danh sách, khách trước/sau (theo thứ tự danh sách đang lọc). Quay về
  Khách giữ bộ lọc (bên, tìm, lọc nhóm) và vị trí cuộn. Nút trạng thái,
  Sửa, Xóa chỉ chạy việc riêng (stopPropagation), không kích hoạt chuyển
  tab. Khách có xưng hô mặc định 'bạn' thì có sửa nhanh tên + xưng hô
  ngay trong tab Mời (orig không đổi khi sửa tên — giống form sửa khách).
- **Thẻ khách gọn:** chỉ tên, bên • nhóm, nhãn trạng thái mời (pill, bấm
  đổi trạng thái, trông rõ là bấm được). Sửa/Xóa vào menu ba chấm trên
  thẻ. Xóa vẫn xác nhận + Hoàn tác như cũ. Số tiền (nếu có) giữ lại nhỏ
  gọn sau tên — bước 2 checklist kiểm tra tiền trên thẻ; ghi chú đã bỏ
  khỏi thẻ.
- **Sửa nhỏ:** khung Hoàn tác chỉ hiện khi vừa xóa, kèm 'Đã xóa <tên>',
  tự ẩn sau 10 giây; bỏ nút Hoàn tác thường trực. Dòng mô tả dưới tiêu
  đề đổi thành số khách + số đã mời, cập nhật theo dữ liệu thật. Khối
  Nhóm dời khỏi dưới danh sách sang hộp 'Quản lý nhóm' (nút mở ở tab
  Khách, không cần mã khóa).
- **Phiên bản:** tăng cùng lúc version.json → `'v2'`, `APP_VERSION` →
  `'v2'`, cache service worker → `'quan-ly-cuoi-v2'`. Banner cập nhật
  kiểm chứng bằng mô phỏng (mở bản v1 rồi chuyển sang file v2, banner
  phải hiện). **KHÔNG ĐẨY lên CCMv2 trong vòng này** — chỉ chuẩn bị sẵn,
  chờ anh duyệt rồi mới đẩy (tăng version để banner chạy).
- **Lỗi thấy khi test vòng 67, đã sửa:** (a) banner cập nhật HIỆN CẢ KHI
  CHƯA CÓ BẢN MỚI — `.banner` đặt `display:flex` nên đè thuộc tính
  `hidden` (quy tắc mặc định của trình duyệt thua CSS của class); sửa
  bằng quy tắc chung `[hidden] { display: none !important; }` ở đầu
  style.css (bảo vệ luôn các phần tử `hidden` khác). Lỗi này CÓ trên bản
  v1 live (banner luôn hiện) — v2 sửa. (b) Hộp form nhóm / hộp xác nhận
  mở chồng lên hộp Quản lý nhóm thì bị hộp dưới che mất nút (cùng
  z-index 50, hộp mở sau nằm dưới do thứ tự DOM); sửa bằng
  `#groupFormModal { z-index: 60; }`, `#confirmModal { z-index: 70; }`.
- **KHÔNG làm màn Tiền, KHÔNG đổi cấu trúc dữ liệu.**

## Phạm vi vòng 68 — dọn file server v2 + sửa nhỏ, CHƯA ĐẨY

- **Dọn chú thích đầu file server v2** (file nháp
  `thiep-backend-apps-script-UPDATEGUEST-v2.gs`, CHƯA DEPLOY): viết lại
  ngắn, đúng một phiên bản — file là gì (sao chép BAN-THAT + thêm
  updateGuest + LockService), triển khai (dán vào project 'DnT-v2',
  deploy giữ nguyên /exec cũ, chỉ sau khi Claude duyệt), lùi lại
  (deploy lại BAN-THAT cũ), mã lỗi khóa là `'key'`, mã khóa đọc từ
  MANAGER_KEYS, rủi ro chưa chống dò mã. Bỏ hết số vòng gây nhầm
  ('vòng 63/64/67'), dòng 'bản 249 dòng đang chạy' (BAN-THAT thật có 371
  dòng), hướng dẫn tạo bản sao project để thử (đã lỗi thời — file này
  dán vào project thật). KHÔNG đổi logic (chỉ chú thích + backupLinksTab
  dưới đây); kiểm tra bằng node --check.
- **backupLinksTab mới — ghi vào tab tạm trước rồi mới thay:** sao chép
  toàn bộ tab 'Link mời' sang tab tạm 'Sao lưu tạm' (copyTo chép cả giá
  trị lẫn định dạng trong một thao tác), đọc lại tab tạm kiểm tra nhẹ đủ
  số dòng (chỉ là kiểm tra nhẹ — tab tạm là bản copyTo của chính tab gốc
  nên gần như luôn bằng nhau, KHÔNG chứng minh ghi thành công), rồi mới
  xóa mọi tab sao lưu cùng ngày và đổi tên tab tạm thành tên tab cùng
  ngày. Ghi tab tạm lỗi thì tab cũ còn nguyên, updateGuest hủy như cũ.
  Giới hạn còn lại xem mục 'Rủi ro còn lại' (mục 2).
- **Xác nhận 3 điểm needKey vòng 65 đã có trong README** (mục 'KIỂM
  CHỨNG CỔNG KHÓA' trên đây): (a) lỗi CORS/redirect hoặc không đọc được
  phản hồi = CHƯA đạt; (b) bước 3/4 chỉ có giá trị SAU khi deploy v2
  (trước deploy chỉ để tham khảo, không tính là đạt; chỉ bước 1/2 chứng
  minh cổng khóa bản cũ); (c) không dán mã thật vào lệnh thử, đóng tab
  sau khi xong. Không phải sửa gì thêm. Điểm 'updateGuest chưa kiểm
  xưng hô hợp lệ ở mức server' chỉ ghi nhận, không sửa (client đã kiểm).
- **Câu 0 khách trong tab Mời:** danh sách trống mà chưa có khách nào
  thì hiện 'Chưa có khách nào.' (trước đây hiện 'Tất cả khách đã được
  mời.' gây hiểu lầm). Còn khách nhưng lọc hết thì giữ câu cũ ('Tất cả
  khách đã được mời.' khi mọi khách đã mời là đúng). Số tiền trên thẻ
  khách GIỮ NGUYÊN (theo quyết định vòng 66/67).
- **KHÔNG ĐẨY v2 lên CCMv2 trong vòng này.** Live link đang chạy v1
  (Pages đã bật 04/12, kiểm chứng version.json live = v1) nên đẩy v2
  lên SẼ ảnh hưởng link live — Claude tưởng Pages chưa bật, thông tin
  này cần sửa (xem TÓM TẮT vòng 68).

## Phạm vi vòng 69 — bọc khóa cho replaceGuestLinks/clearGuestLinks + sửa lời lẽ, CHƯA ĐẨY

- **Bọc khóa cho `replaceGuestLinks` và `clearGuestLinks`** (file server
  nháp `thiep-backend-apps-script-UPDATEGUEST-v2.gs`, CHƯA DEPLOY): cả hai
  action giờ dùng LockService.getScriptLock() theo đúng mẫu updateGuest —
  needKey trước, kiểm tra đầu vào trước, tryLock(10000) không được thì
  trả {ok:false, error:'busy'}, toàn bộ phần việc (gồm gọi
  backupLinksTab) nằm TRONG khóa, releaseLock chỉ ở finally. Mọi đường
  gọi backupLinksTab (updateGuest, replaceGuestLinks, clearGuestLinks)
  giờ đều nằm trong khóa. updateGuest KHÔNG đổi. Kiểm tra bằng
  node --check.
- **Sửa lời lẽ về bước kiểm tra "đủ số dòng":** bước này chỉ là kiểm tra
  nhẹ (tab tạm là bản copyTo của chính tab gốc nên gần như luôn bằng
  nhau), KHÔNG chứng minh ghi thành công — đã sửa trong README (mục
  'Phạm vi vòng 68', mục 'Rủi ro còn lại' mục 2) và trong chú thích đầu
  file .gs (mục 1 phần 'KHÁC BIỆT' + chú thích trước hàm backupLinksTab
  + chú thích bước 2 trong hàm).
- **Thứ tự không đổi:** sửa README + bọc khóa → anh deploy v2 → chạy 4
  bước needKey trên laptop → mới thử đồng bộ trên iPhone. Đẩy v2 lên
  Pages chỉ sau khi server v2 đã qua 4 bước (Pages đã bật, đẩy sẽ ảnh
  hưởng link live).
- **KHÔNG ĐẨY v2 lên CCMv2 trong vòng này.** Live link đang chạy v1
  (kiểm chứng version.json live = v1).

## Phạm vi vòng 70 — lọc phần tử hợp lệ replaceGuestLinks + giả định project + xác nhận client 'busy', CHƯA ĐẨY

- **Lọc phần tử hợp lệ trong `replaceGuestLinks`** (file server nháp
  `thiep-backend-apps-script-UPDATEGUEST-v2.gs`, CHƯA DEPLOY): lọc
  body.guests TRƯỚC khi lấy khóa, chỉ giữ phần tử có id VÀ name (không
  rỗng sau khi trim, đúng điều kiện vòng lặp bỏ qua phần tử); mảng đã
  lọc rỗng thì trả {ok:false, error:'empty'}, KHÔNG lấy khóa, KHÔNG sao
  lưu, KHÔNG xóa gì. Vòng lặp trong khóa ghi mảng ĐÃ LỌC, giữ guard
  continue như cũ cho an toàn. updateGuest/clearGuestLinks KHÔNG đổi.
  Kiểm tra bằng node --check. Lệch nhỏ còn lại (điểm 1 vòng 69): lọc có
  trim nhưng khi ghi str() không trim — tên chỉ gồm khoảng trắng đã bị
  loại ở bước lọc, còn tên có khoảng trắng đầu/cuối vẫn được ghi nguyên văn.
- **"Chỉ project 'DnT-v2' ghi Sheet này" là GIẢ ĐỊNH chưa kiểm chứng**
  (mục 'Rủi ro còn lại' mục 2): em không xem được các project Apps
  Script khác của anh — anh xác nhận giúp có project nào khác ghi Sheet
  này không.
- **Client xử lý 'busy' đã đúng, không sửa code:** sheetPost chỉ thử
  lại 1 lần sau 900ms khi fetch LỖI (mất mạng), lỗi JSON (gồm 'busy')
  trả về ngay, không tự gửi lại ngầm; syncErrorText cho 'busy' là
  "Máy chủ đang bận — bấm Thử lại."; mọi chỗ ghi đồng bộ hiện câu đó +
  nút Thử lại (bấm mới chạy lại, không tự chạy). Test mới
  test-dong-bo-busy-2.py: setInvited và addGuests trả 'busy' → hiện
  đúng câu Thử lại, mỗi action chỉ gọi 1 lần.
- **Trang thiệp tay live (chỉ đọc, không sửa):** apiPost cũng chỉ thử
  lại 1 lần khi fetch lỗi, lỗi 'busy' trả về ngay không tự gửi lại;
  nhưng persistAll và khôi phục từ file chỉ hiện lỗi chung chung ("Chưa
  lưu online được — kiểm tra mạng rồi tải lại trang."), không phân biệt
  riêng 'busy'. Sửa trang live là việc riêng, không làm trong vòng này.
- **Thứ tự deploy không đổi:** dán file v2 vào project 'DnT-v2' +
  đặt MANAGER_KEYS + deploy "New version" giữ /exec cũ → 4 bước
  needKey trên laptop → kiểm tra link mời cũ + RSVP/lời chúc → đạt rồi
  mới đẩy CCMv2 v2 lên Pages + thử iPhone; bước 1 hoặc 2 lỗi thì deploy
  lại BAN-THAT.gs để lùi.
- **KHÔNG ĐẨY v2 lên CCMv2 trong vòng này.** Live link đang chạy v1
  (kiểm chứng version.json live = v1).

## Phạm vi vòng 71 — màn Tiền + đóng băng v2, CHƯA ĐẨY

- **Đóng băng v2 trước khi sửa:** copy toàn bộ `~/workspace/quan-ly-cuoi/`
  sang `~/workspace/quan-ly-cuoi-v2-frozen/` (13 file, version.json vẫn
  v2, md5 index.html + app.js khớp bản gốc, diff rỗng). Đây là nguồn đẩy
  v2 sau khi server v2 qua 4 bước needKey; bản làm việc sang v3 (màn Tiền).
- **Màn Tiền** (thay stub 'Chưa có — sẽ làm ở vòng sau.' ở tab Tiền),
  công thức chép đúng CCM (`cuoi-chung-minh/app.js`): Tóm tắt — Tổng tiền
  mừng đã nhận = tổng phong bì khách (amount > 0) + phong bì ngoài danh
  sách, chia Nhà trai/Nhà gái/ngoài danh sách + trung bình/phong bì; Đã
  ghi tiền = khách có amount !== null (kể cả 0đ), Chưa ghi = amount null;
  Xóa khách có amount = 0 (đã ghi 0đ) KHÔNG hiện cảnh báo tiền là CHỦ Ý
  — 0đ không mất số tiền nào, chỉ cảnh báo khi amount > 0 (vòng 72);
  Tổng thu/Tổng chi/Dự kiến chi theo kind chiThu; Còn lại chốt sổ = Tổng
  phong bì − Tổng chi − Dự kiến chi; Sổ mình đi mừng riêng (tổng + số
  lượt, KHÔNG trộn vào tiền nhận). Ghi tiền theo khách (bấm thẻ mở form
  sửa khách đã thêm trường Tiền mừng + Mình đi mừng; lọc Tất cả/Chưa
  ghi/Đã ghi). Thu chi đám cưới (CRUD, kind chi/thu/du-kien, Tổng =
  Thu − Chi − Dự kiến chi). Sổ mình đi mừng (CRUD, dịp = trạng thái trừ
  'cho', ngày mặc định hôm nay). Phong bì ngoài danh sách (CRUD). Tiền
  CHỈ ở trên máy (LocalStorage qlc_chi_thu/qlc_mung_lai/qlc_phong_bi_ngoai
  + amount trên khách), KHÔNG BAO GIỜ lên Sheet (payload đồng bộ chỉ có
  id/tên/xưng hô/bên/nhóm/Đã mời/tên gốc — test kiểm chứng). Nhập file
  sao lưu CCM v2 đưa đủ 3 mục tiền vào app (luồng nhập hiện có đã đủ,
  không sửa).
- **Tăng phiên bản lên v3 trong bản làm việc** (version.json {"version":
  "v3"}, APP_VERSION='v3', cache service worker 'quan-ly-cuoi-v3' — cả 3
  cùng lúc; footer "Phiên bản v3"). Bản đóng băng v2 giữ nguyên v2.
  Test version cập nhật theo (mô phỏng banner v2 → v3).
- **KHÔNG ĐẨY v2/v3 lên CCMv2 trong vòng này.** Live link đang chạy v1
  (kiểm chứng version.json live = v1). Bước 9 checklist thử tay (ghi
  tiền) làm được từ v3 — chờ đẩy v3 mới thử trên iPhone thật.

## Phạm vi vòng 73 — chống dò mã (brute-force), CHƯA ĐẨY

- **Server** (file server nháp `thiep-backend-apps-script-UPDATEGUEST-v2.gs`,
  CHƯA DEPLOY — file ĐỔI trong vòng này, deploy BẢN MỚI này sau khi Claude
  duyệt): giới hạn 10 lần thử sai mã trong 15 phút thì khóa tạm, trả mã
  lỗi mới 'locked'. Bộ đếm lưu ở CacheService (script cache), KHÔNG ở
  trình duyệt, KHÔNG ở Sheet: 2 giá trị, TTL 900 giây — số lần sai trong
  cửa sổ hiện tại + thời điểm lần sai đầu tiên. Quá 15 phút kể từ lần sai
  đầu thì cửa sổ tự hết, bộ đếm về 0. needKey kiểm tra mã TRƯỚC rồi mới
  đếm: mã ĐÚNG thì luôn cho qua và ĐẶT LẠI bộ đếm về 0 (dù đang trong thời
  gian khóa — anh gõ đúng mã không bao giờ bị khóa, kể cả khi kẻ khác vừa
  dò sai 10 lần); chỉ mã SAI mới tăng bộ đếm; lần sai thứ 10 trong cửa sổ
  trả {ok:false, error:'locked'}, các lần sai tiếp theo trong cửa sổ cũng
  trả 'locked'. Tăng bộ đếm nguyên tử bằng LockService (khóa ngắn, timeout
  3 giây): không lấy được khóa thì vẫn trả 'key' như cũ, KHÔNG chặn request
  (bộ đếm fail-open — không bao giờ chặn mã đúng vì lỗi khóa/bộ nhớ đệm).
  Mở khóa: đợi hết 15 phút, không có khóa vĩnh viễn; đổi MANAGER_KEYS
  không mở khóa ngay (bộ đếm theo cửa sổ thời gian), nhưng mã đúng sau khi
  đổi vẫn qua được vì mã đúng luôn được kiểm tra trước. Mọi action cần mã
  đều qua needKey nên đếm CHUNG cho mọi action. Mọi giá trị trả về khác
  giữ nguyên; logic updateGuest/sync không đổi.
- **Client mới** (app.js, bản làm việc v3): syncErrorText thêm nhánh
  error === 'locked' → "Máy chủ đang tạm khóa vì thử sai mã nhiều lần —
  đợi 15 phút rồi bấm Thử lại." Lỗi 'locked' là phản hồi JSON nên sheetPost
  KHÔNG tự gửi lại (chỉ thử lại 1 lần khi fetch lỗi, như cũ); mã khóa đã
  lưu trên máy KHÔNG bị xóa khi gặp 'locked' — chỉ xóa khi gặp 'key' (mã
  sai thật). Nút Thử lại vẫn bấm tay, không tự chạy.
- **Thiệp tay live + CCM cũ (chỉ đọc, không sửa):** gặp 'locked' đều hiện
  lỗi chung chung cho anh bấm lại, KHÔNG xóa mã đã lưu, KHÔNG tự gửi lại
  (thiệp tay: loadOnline/persistAll hiện câu chung chung; CCM: màn So sánh
  hiện "Sheet đang bận hoặc máy chủ lỗi. Bấm Thử lại sau ít phút."). Sửa
  trang live là việc riêng, không làm trong vòng này.
- **Test mới:** test-chong-do-ma.py (server, stub LockService/CacheService/
  PropertiesService, nạp needKey từ file .gs) + test-dong-bo-locked.py
  (client, mock /exec trả 'locked'). Chạy lại toàn bộ test tới khi xanh
  hết, log ket-qua-v73.txt (tự khớp nhờ runner chay-tat-ca.py đã sửa —
  không sửa tay dòng tổng).
- **Thứ tự deploy không đổi:** deploy bản server v2 MỚI này (đã thêm chống
  dò mã) → 4 bước needKey trên laptop → thử khóa 10 lần (chỉ sau khi 4
  bước qua; thử xong gõ đúng mã một lần để đặt lại bộ đếm — xem mục
  'Thử thật kịch bản khóa 10 lần' ở trên) → kiểm tra link mời cũ +
  RSVP/lời chúc → đạt rồi mới đẩy bản đóng băng v2 lên Pages + thử
  iPhone, ổn rồi đẩy v3 + bước 9. Chưa có xác nhận giả định project
  'DnT-v2' thì CHƯA deploy.
- **KHÔNG ĐẨY v2/v3 lên CCMv2 trong vòng này.** Live link đang chạy v1
  (kiểm chứng version.json live = v1). Chưa có xác nhận giả định project 'DnT-v2' thì CHƯA deploy server v2.

## Phạm vi vòng 74 — trả lời điểm 2 vòng 73 (cửa sổ TTL) + ghi rõ giới hạn, KHÔNG ĐẨY

- **Kết luận điểm 2 (không sửa logic đếm):** cửa sổ khóa tính theo GIÁ TRỊ first (thời điểm lần sai đầu), không theo TTL — put lại TTL 900 giây mỗi lần sai không kéo dài cửa sổ quá 15 phút kể từ lần sai đầu (test 11: 9 lần sai trải 14 phút, lần sai thứ 10 ở phút 16 trả 'key', đếm lại từ 1). Nếu một trong hai giá trị cache bị xóa sớm thì bộ đếm đặt lại sớm (fail-open): first mất mà count còn → cửa sổ mới (test 12); count mất mà first còn → đếm lại từ 1 trong cửa sổ cũ (test 13); giá trị hỏng (chuỗi không phải số) → trả 'key', không khóa nhầm (test 14). Lệch cache chỉ có thể đặt lại bộ đếm sớm (kẻ dò được thêm vài lần thử), không bao giờ khóa nhầm mã đúng vì mã đúng luôn được kiểm tra trước và luôn qua. Ghi chú thêm: keyFailReset không giữ khóa đếm nên mã đúng gõ đúng lúc một lần sai đang đếm có thể bị lần sai đó ghi đè bộ đếm cũ — chỉ ảnh hưởng người gõ sai mã (thấy 'locked' thay vì 'key' đến hết cửa sổ), mã đúng luôn qua và lần gõ đúng tiếp theo đặt lại bộ đếm; không sửa vì không khóa nhầm mã đúng.
- **README đã ghi rõ:** (a) khóa tạm không bảo vệ mã đúng, chỉ làm chậm dò mã; mã dài ngẫu nhiên mới là biện pháp chính (mục 'Rủi ro còn lại' mục 1); (b) kết luận cửa sổ TTL như trên (mục 'Rủi ro còn lại' mục 1); (c) thứ tự thử thật sau deploy (mục kiểm chứng needKey + thứ tự deploy ở mục 'Phạm vi vòng 73').
- **Câu sẽ thêm vào HUONG-DAN.md lúc đẩy v3** (mục 'Mã khóa quản lý', chưa sửa file HUONG-DAN.md trong vòng này): "Nếu máy báo \"Máy chủ đang tạm khóa vì thử sai mã nhiều lần — đợi 15 phút rồi bấm Thử lại\" thì chỉ cần đợi 15 phút rồi gõ lại mã đúng — mã đúng luôn mở được, không bị khóa. Nếu gõ nhầm mã trong lúc máy đang khóa thì sẽ thấy câu này thay vì câu mã sai; cứ đợi hết 15 phút rồi gõ lại mã đúng."
- **Test mới:** test-chong-do-ma.js thêm 14 check (11a–11d, 12a–12b, 13a–13b, 14a–14f) → 32/32. Chạy lại toàn bộ test bằng runner chay-tat-ca.py, log ket-qua-v74.txt (tự khớp, không sửa tay dòng tổng).
- **KHÔNG ĐẨY v2/v3 lên CCMv2 trong vòng này.** Live link đang chạy v1 (kiểm chứng version.json live = v1). Chưa có xác nhận giả định project 'DnT-v2' thì CHƯA deploy server v2.

## Phạm vi vòng 75 — ghi rủi ro còn lại theo nhận xét vòng 74 + tự chạy lại toàn bộ test, KHÔNG ĐẨY

- **Điểm 3 vòng 74:** `deleteGuest`, `addGuests`, `setInvited` KHÔNG nằm trong LockService — hành vi cũ của BAN-THAT.gs, không phải lỗi mới; ghi vào mục 'Rủi ro còn lại' (mục 4), chưa sửa vòng này.
- **Điểm 4 vòng 74:** `updateGuest` yêu cầu `side` là `trai` hoặc `gai` (chặt hơn các action cũ) — ghi vào mục 'Rủi ro còn lại' (mục 5): dữ liệu cũ trong Sheet CHƯA kiểm chứng được từ máy em (không có mã khóa, máy em không ra mạng ngoài, không có file sao lưu thật trên máy — chỉ có fixture mẫu 6 khách, toàn 'trai'/'gai'); màn So sánh hiện bên của từng dòng trên Sheet trước khi ghi nên giá trị khác sẽ thấy trước; nếu có dòng khác thì lần ghi updateGuest sẽ chuẩn hóa bên của dòng đó về 'trai'/'gai' theo khách trên máy (expected khớp giá trị gốc nên không bị 'changed'), không mất dữ liệu; chỉ khi bên trên máy khác 'trai'/'gai' (app không cho — nhập file kiểm tra bên, giao diện chỉ có 2 tab bên) thì server trả 'invalid' và không ghi gì.
- **Tự chạy lại toàn bộ test:** em tự chạy runner qlc-test/chay-tat-ca.py trong vòng này (không qua subagent), log ket-qua-v75.txt (tự khớp, không sửa tay dòng tổng).
- **KHÔNG ĐẨY v2/v3 lên CCMv2 trong vòng này.** Live link đang chạy v1 (kiểm chứng version.json live = v1). Chưa có xác nhận giả định project 'DnT-v2' thì CHƯA deploy server v2.

## Phạm vi vòng 76 — sửa tiêu đề log runner + hiện rõ lệch bên trên màn So sánh, KHÔNG ĐẨY

- **Điểm 1 vòng 75:** runner chay-tat-ca.py ghi cứng tiêu đề 'VONG 73' trong log — đã sửa: tiêu đề lấy số vòng từ tên file log (ket-qua-vNN.txt) và ngày chạy lấy theo ngày thật; log vòng này là ket-qua-v76.txt, tiêu đề 'VONG 76'.
- **Điểm 2 vòng 75:** màn So sánh đã hiện lệch bên (syncDiffFields có 'side'; syncFieldText hiện 'Bên: máy ... / Sheet ...' ngay trên nút 'Ghi lên Sheet'), NHƯNG sideName() gán mọi giá trị khác 'trai' thành 'Nhà gái' nên giá trị bên lạ (vd 'khac') bị hiện sai thành 'Nhà gái'. Đã sửa: app.js thêm syncSideText() — 'trai'/'gai' giữ nguyên 'Nhà trai'/'Nhà gái', giá trị khác hiện nguyên văn kèm '(không phải trai/gái)'; chỉ đổi dòng hiển thị ở màn So sánh, không đổi sideName() dùng ở chỗ khác, không đổi logic ghi.
- **Test mới:** test-dong-bo-ben-khac.py 13/13 — màn hiện rõ 2 dòng lệch bên (Sheet 'gai' và Sheet 'khac'), nút 'Ghi lên Sheet' ngay dưới dòng lệch; bấm ghi thì body updateGuest gửi side 'trai', expected giữ nguyên giá trị gốc ('gai'/'khac'), Sheet chuẩn hóa về 'trai' (chứng minh bằng mock, chưa thử thật).
- **Xác nhận trên máy thật:** KIEM-TRA-TAY-IPHONE.md bước 10 đã thêm dòng kiểm tra — khi so sánh trên iPhone thật, thấy rõ dòng lệch (vd dòng 'Bên: ...') rồi mới bấm 'Ghi lên Sheet'. Kiểm chứng thật chỉ có sau deploy v2.
- **Tự chạy lại toàn bộ test:** em tự chạy runner qlc-test/chay-tat-ca.py trong vòng này (không qua subagent), log ket-qua-v76.txt: TONG 557/557 PASS, 0 FAIL (27 file), tự cộng lại từ log, không sửa tay dòng tổng.
- **KHÔNG ĐẨY v2/v3 lên CCMv2 trong vòng này.** Live link đang chạy v1 (kiểm chứng version.json live = v1). Chưa có xác nhận giả định project 'DnT-v2' thì CHƯA deploy server v2.

## Phạm vi vòng 77 — thêm dòng thử bên lạ thật + nhắc sao lưu tab trước lần ghi đầu, KHÔNG ĐẨY

- **Điểm 1 vòng 76:** KIEM-TRA-TAY-IPHONE.md bước 10 đã có dòng kiểm tra lệch bên, nhưng chỉ thấy trường hợp lệch 'trai'↔'gai' nếu Sheet không có dòng bên lạ — nhánh 'khac' vẫn chỉ kiểm bằng mock. Đã thêm dòng thử bên lạ thật vào bước 10: trên Sheet, sửa ô Bên của 1 dòng (nên dùng khách giả) thành 'khac', So sánh lại trên iPhone — dòng đó phải hiện 'khac (không phải trai/gái)'; sau đó bấm 'Ghi lên Sheet' cho dòng đó để đưa bên về lại 'trai'/'gai' (hoặc sửa lại ô Bên trên Sheet bằng tay).
- **Điểm 2 vòng 76:** lần ghi chuẩn hóa bên sẽ sửa dữ liệu thật trên Sheet. Đã thêm vào bước 10 (dòng đầu) và mục 'Rủi ro còn lại' mục 5: TRƯỚC KHI bấm 'Ghi lên Sheet' lần đầu, sao lưu tab 'Link mời' bằng tay (nhân đôi tab trong Google Sheets). Server cũng tự sao lưu tab cùng ngày trước mỗi lần ghi, nhưng bản sao tay là để chắc chắn.
- **Tự chạy lại toàn bộ test:** em tự chạy runner qlc-test/chay-tat-ca.py trong vòng này (không qua subagent), log ket-qua-v77.txt: TONG 557/557 PASS, 0 FAIL (27 file), tự cộng lại từ log, không sửa tay dòng tổng.
- **KHÔNG ĐẨY v2/v3 lên CCMv2 trong vòng này.** Live link đang chạy v1 (kiểm chứng version.json live = v1). Chưa có xác nhận giả định project 'DnT-v2' thì CHƯA deploy server v2.

## Phạm vi vòng 78 — sửa lời lẽ sao lưu tự động + chỉ dùng khách giả khi thử bên lạ, KHÔNG ĐẨY

- **Điểm 1 vòng 77:** câu "server cũng tự sao lưu tab cùng ngày trước mỗi lần ghi" trong bước 10 checklist nói như hành vi đã có, nhưng đó là hành vi của server v2 CHƯA deploy nên CHƯA kiểm chứng được. Đã sửa câu đó (KIEM-TRA-TAY-IPHONE.md, bước 10): "Server v2 cũng được thiết kế để tự sao lưu tab cùng ngày trước mỗi lần ghi, nhưng CHƯA kiểm chứng được (server chưa deploy) — đừng dựa vào nó, cứ sao lưu tay." Đồng thời thêm chú thích tương tự vào README mục 'Rủi ro còn lại' mục 2 (cách ghi mới của file server v2 — CHƯA kiểm chứng trên server thật).
- **Điểm 2 vòng 77:** khi thử 'khac' CHỈ dùng khách giả, không dùng khách thật. Đã siết lời lẽ trong bước 10 checklist: từ "(nên dùng khách giả)" thành "(CHỈ dùng khách giả, không dùng khách thật)".
- **Tự chạy lại toàn bộ test:** em tự chạy runner qlc-test/chay-tat-ca.py trong vòng này (không qua subagent), log ket-qua-v78.txt: TONG 557/557 PASS, 0 FAIL (27 file), tự cộng lại từ log, không sửa tay dòng tổng.
- **KHÔNG ĐẨY v2/v3 lên CCMv2 trong vòng này.** Live link đang chạy v1 (kiểm chứng version.json live = v1). Chưa có xác nhận giả định project 'DnT-v2' thì CHƯA deploy server v2.

## Phạm vi vòng 79 — điểm dừng: không mở thêm vòng chỉnh chữ, chờ anh deploy, KHÔNG ĐẨY

- **2 điểm vòng 77 đã đóng ở vòng 78** (sao lưu tự động ghi rõ CHƯA kiểm chứng; thử 'khac' CHỈ dùng khách giả). Vòng 79 không sửa gì thêm.
- **Theo chỉ đạo của Claude (vòng 8):** hai vòng liền chỉ sửa chữ; phần còn lại không còn việc nào làm thêm được trên máy em — KHÔNG mở thêm vòng chỉ để chỉnh câu chữ. Bước tiếp theo là anh deploy và kiểm chứng thật.
- **Nếu sau deploy có lỗi:** anh gửi nguyên văn thông báo hoặc kết quả bước đang làm sang đây để chỉ đạo sửa.
- **Test:** không chạy lại trong vòng này (không đổi gì); tổng giữ nguyên 557/557 PASS, 0 FAIL (27 file) từ vòng 78 (đã tự chạy + tự cộng lại từ log).
- **KHÔNG ĐẨY v2/v3 lên CCMv2 trong vòng này.** Live link đang chạy v1 (kiểm chứng version.json live = v1). Chưa có xác nhận giả định project 'DnT-v2' thì CHƯA deploy server v2.

## Phạm vi vòng 80 — ghi chú theo nhận xét vòng 79 (đã đọc file server), KHÔNG ĐẨY

- **Claude đã đọc file server v2, không thấy lỗi chặn deploy, không cần mở vòng sửa code.** Ghi chú 3 điểm dưới đây vào README + checklist.
- **Điểm 1 vòng 79 — updateGuest chỉ nhận side 'trai'/'gai', dòng khách giả đang để 'khac':** đã kiểm tra code client — app KHÔNG BAO GIỜ gửi 'khac' lên server: 'Ghi lên Sheet' gửi bên của khách trên máy (luôn 'trai'/'gai'), còn 'Lấy từ Sheet' (syncFromSheet) và 'Thêm vào máy' (syncAddToLocal) đều ép bên về 'trai' khi khác 'gai' (side === 'gai' ? 'gai' : 'trai'). Nên bấm 'Ghi lên Sheet' cho dòng 'khac' sẽ được server nhận và chuẩn hóa bên về 'trai'/'gai' đúng ý checklist; 'invalid' chỉ xảy ra nếu gửi tay ngoài app. Ghi nhận ở đây, không sửa code.
- **Điểm 2 vòng 79 — khóa đếm dùng chung LockService với updateGuest:** đã ghi vào mục 'Rủi ro còn lại' mục 1 — bộ đếm keyFailCount dùng chung khóa script với updateGuest và các action khác, nhưng chỉ giữ tối đa 3 giây nên ảnh hưởng nhỏ; cache bị dọn sớm thì bộ đếm reset sớm (fail-open, đã ghi nhận).
- **Điểm 3 vòng 79 — addGuests/setInvited/deleteGuest ghi ngoài khóa:** hành vi cũ của BAN-THAT.gs, không phải lỗi mới. Đã ghi vào mục 'Rủi ro còn lại' mục 4 + bước 10 checklist: tránh dùng các action này (trang cũ, máy khác) đồng thời với lần ghi chuẩn hóa bên lần đầu sau deploy.
- **Giả định DnT-v2:** anh đã xác nhận ngày 04/12 ~15:11 là CHỈ project 'DnT-v2' ghi Sheet — bước 1 trong thứ tự deploy đã xong, không cần xác nhận lại.
- **Kết quả kiểm chứng thật 04/12 ~15:41:** anh đã deploy server v2 (New version, giữ /exec) và chạy 4 bước needKey trên laptop — cả 4 đều trả {ok:false, error:'key'} — cổng khóa ĐÃ KIỂM CHỨNG trên server thật. Bộ đếm sai đang ở 4 (mỗi bước needKey không mã/mã sai đều tính 1 lần — xem needKey trong file server), nên thử khóa chỉ cần gõ sai thêm 6 lần nữa là đủ 10.
- **KHÔNG ĐẨY v2/v3 lên CCMv2 trong vòng này.** Live link đang chạy v1 (kiểm chứng version.json live = v1). File server không đổi (vẫn bản vòng 74).

## Ghi chú 04/12 — thông báo "Đang ghi lên Sheet" rõ hơn + tên trên thiệp (theo yêu cầu của anh khi thử tay v2, CHƯA ĐẨY — vào bản v3)

- **Thông báo ghi rõ hơn:** trước đây khi bấm 'Ghi lên Sheet', dòng trạng thái `#syncStatus` chỉ là chữ nhỏ mờ (`muted small`) và trong lúc ghi thật vẫn hiện chữ 'Đang đọc lại Sheet…' của giai đoạn kiểm tra nên khó nhận biết. Nay: `#syncStatus` thành dải thông báo nổi bật (chữ đậm 15px, nền màu accent nhạt, viền) và `syncToSheet` đổi chữ sang 'Đang ghi lên Sheet…' đúng giai đoạn ghi thật (trước lệnh `updateGuest`). Đồng thời gỡ dòng ghi chú tạm 'Đồng bộ chưa dùng được trên bản live' (đã deploy v2 xong, dòng này ghi rõ là gỡ sau deploy v2). Test mới `test-dong-bo-trang-thai-ghi.py` 8/8 (mock `/exec` trả `updateGuest` chậm 1,5 giây để bắt được trạng thái giữa chừng). Test cũ `test-giao-dien-v67.py` mục (g) đổi lại theo: khẳng định dòng ghi chú tạm ĐÃ GỠ (không còn kiểm tra nó có mặt).
- **Tên trên thiệp (không đổi tên khách):** tên gợi nhớ (vd 'lái xe' trong 'A Long lái xe') chỉ để nhận diện khách trong app, không lên thiệp. Mỗi khách có thêm trường `cardName` (chỉ lưu trên máy, KHÔNG lên Sheet, giữ trong sao lưu JSON): mặc định rỗng = dùng tên khách đã lưu. `linkGuestName`/`buildInviteLink` dùng tên trên thiệp (qua `cardDisplayName`), nên link mời, thiệp xem trước và tên file PNG đều theo tên trên thiệp; thẻ khách trong app vẫn hiện tên đã lưu để nhận diện, kèm dòng 'Tên trên thiệp: …' khi có tên riêng. Màn Mời thêm 2 nút trên mỗi thẻ: 'Xem trước thiệp' (chọn khách + cuộn tới khung xem trước có sẵn) và 'Sửa tên trên thiệp' (hộp nhập tên, để trống thì dùng tên khách; lưu xong link + thiệp đổi theo, tên khách không đổi). `orig`/'Tạo link mới' chạy theo tên trên thiệp. Test mới `test-moi-ten-thiep.py` 26/26: mặc định dùng tên đầy đủ, xem trước, sửa qua hộp thoại, xóa tên riêng, sao lưu round-trip giữ `cardName`, sync `updateGuest` KHÔNG gửi `cardName` và tên gửi lên Sheet vẫn là tên khách đã lưu.
- **Tổng test sau 2 thay đổi này: 591/591, 0 FAIL (29 file, log `ket-qua-fix-ten-thiep.txt`, chạy xong 04/12 ~16:21).**

## Phạm vi vòng 82 — trả lời 3 điểm của Claude (nhận xét vòng 10), KHÔNG ĐẨY

- **Trả lời 2 câu hỏi vòng 81 của Claude:** (1) Không hỏi thêm khi sửa tên khách — tên trên thiệp giữ nguyên, chỉ đổi qua nút 'Sửa tên trên thiệp'; chỉ thêm dòng nhắc trong form sửa tên (xem dưới). (2) Giữ khung xem trước, chưa thêm cách mở thiệp thật trên DT-v2; không mở rộng phạm vi vòng này.
- **Điểm 1 — cardName và Sheet (đã kiểm chứng bằng cách đọc code, không đoán):** trường `cardName` KHÔNG BAO GIỜ lên Sheet — `localToSheetRow` (app.js) không có trường cardName (đã kiểm chứng bằng mock ở test (h): payload `updateGuest` không có 'cardName', tên gửi lên vẫn là tên khách đã lưu); `addGuests` gửi cùng dạng dòng. NHƯNG tên trên thiệp CÓ lên Sheet ở cột `orig` (Tên gốc, cột 8): `orig` = "tên trong link đã gửi" — `copyInviteLink` gán `orig = linkGuestName(...)` khi chưa có `orig`, `createNewLink` gán `orig = linkGuestName(...)`, mà `linkGuestName` từ vòng 81 dùng tên trên thiệp. Cột `Tên` (cột 2) luôn là tên khách đã lưu (kèm chữ gợi nhớ). **Không bị so lệch (`changed`) giả:** server `updateGuest` (file server v2 đã deploy) chỉ so 5 trường {name, pronoun, side, group, invited} — `curU` lấy từ `uv[1..5]`, phép so chỉ xét 5 trường đó; client `sheetRowExpected` cũng chỉ trả đúng 5 trường đó; `orig` chỉ được GHI (cột 8), không bao giờ được so. Đổi tên trên thiệp không đổi tên khách đã lưu nên màn So sánh không hiện dòng lệch cho khách đó; logic 'Tạo link mới' so `orig` với tên trên thiệp hiện tại nên vẫn đúng. **Hệ quả đã ghi rõ:** tên trên thiệp chỉ lưu trên máy — đổi máy/xóa dữ liệu trình duyệt là mất tên riêng (thiệp lại hiện tên khách đã lưu; cột `orig` trên Sheet vẫn giữ tên trên thiệp cũ cho tới khi tạo link mới). Đã ghi vào HUONG-DAN.md mục 'Tên trên thiệp' + mục này; checklist tay (KIEM-TRA-TAY-IPHONE.md bước 13) cũng nhắc.
- **Điểm 2 — xuất/nhập sao lưu giữ cardName (đã kiểm chứng):** hàm xuất `buildBackupData` trả nguyên mảng `guests` (không dựng lại theo danh sách trường) nên file xuất có `cardName`; `sanitizeImportedGuest` giữ `cardName` (trim, tối đa 100 ký tự); test (g) trong `test-moi-ten-thiep.py` đã chứng minh round-trip: file xuất có `cardName: 'A Long'`, nhập lại khôi phục đủ `cardName` + tên khách.
- **Điểm 3 — tổng test (tự cộng lại từ log, không lấy số máy in):** dòng tổng trong `ket-qua-fix-ten-thiep.txt`: `=== KET QUA TEST: TONG 591/591 PASS, 0 FAIL (29 file) ===`. Tự cộng 29 dòng theo file: (32+6+15+13+12)=78, (6+15+28+8+12)=69 → 147, (47+4+49+18+11)=129 → 276, (18+44+27+16+60)=165 → 441, (10+26+39+13+19)=107 → 548, (3+4+23+13)=43 → **591, 0 FAIL, 29 file** — khớp dòng tổng.
- **Dòng nhắc khi sửa tên (theo chỉ đạo vòng 10):** form sửa khách thêm `<p id="gfCardNameNote">` + hàm `updateCardNameNote()` (gọi trong `openGuestForm`): khách có `cardName` thì hiện "Tên trên thiệp đang là "…", không đổi theo." (dùng `cardDisplayName`); khách không có `cardName` hoặc thêm khách mới thì ẩn. Không có hộp hỏi thêm. Test mới mục (i) trong `test-moi-ten-thiep.py` (5 kiểm tra): dòng nhắc hiện đúng chữ, sửa tên xong tên đổi mà `cardName` vẫn giữ, khách không có `cardName` và thêm mới đều ẩn — `test-moi-ten-thiep.py` nay 31/31.
- **Lưu ý:** báo cáo vòng 80 anh chưa dán sang Claude (anh đi deploy luôn); Claude nhận xét vòng 10 duyệt phần việc vòng 81. Khách giả2 anh đã xóa (04/12 ~16:20) thay vì bấm 'Ghi lên Sheet' cho dòng 'khac' nên việc Claude dặn (bấm ghi cho khách giả2, kiểm tra D55 về 'trai') không làm được như cũ — hướng thay thế là tạo lại 1 khách giả rồi bấm ghi 1 lần để kiểm chứng `updateGuest` trên server thật; lệnh ghi này vẫn CHƯA được thử thật.
- **HUONG-DAN.md cập nhật cho v3 trong vòng này:** mục 'Tên trên thiệp' (cách dùng + cảnh báo mất tên riêng khi đổi máy/xóa dữ liệu), câu về khóa tạm 15 phút (theo ghi chú vòng 74), và mục 'Ghi tiền mừng' mô tả tab Tiền (đã làm xong ở v3, trước đó ghi 'sẽ làm ở vòng sau').

## Phạm vi vòng 83 — trả lời 2 điểm của Claude (nhận xét vòng 11), KHÔNG ĐỔI CODE

- **Điểm 1 — tổng test thật (không dùng số dự kiến):** dòng tổng trong `ket-qua-v82.txt`: `=== KET QUA TEST: TONG 596/596 PASS, 0 FAIL (29 file) ===`. Tự cộng lại: 591 (đã tự cộng từ log `ket-qua-fix-ten-thiep.txt` ở vòng 82) + 5 (mục (i) mới, `test-moi-ten-thiep` 26→31) = **596, 0 FAIL, 29 file** — khớp dòng tổng; log có 29 dòng file + 1 dòng probe (không đếm).
- **Điểm 2 — kiểm tra toàn bộ chỗ dùng cột `orig` (đọc code app + server + trang thiệp tay cũ): KHÔNG có chỗ nào dùng `orig` để nhận diện khách hay xác định 'đã mời'.** Nhận diện khách luôn bằng `id`: server `findLinkRow` tìm theo cột A (id); `setInvited`/`deleteGuest` theo id; màn So sánh khớp theo id; trạng thái 'đã mời' là boolean `invited` riêng, không suy ra từ `orig`. Màn 'Có thể trùng tên' so bằng `normSearch(g.name) === normSearch(r.name)` — tên khách đã chuẩn hóa, KHÔNG dùng `orig`.
- **3 chỗ duy nhất so sánh `orig`, đều là 'tên trong link đã gửi' so với 'tên sẽ gửi bây giờ' (không phải với tên khách đã lưu):** (a) `needsNew = g.orig && g.orig !== sentName` (2 chỗ: danh sách Mời + chi tiết Mời) — hiện nút 'Tạo link mới'; (b) `createNewLink` chặn khi `g.orig === sentName` (không đổi thì bỏ qua); (c) ô tìm kiếm khách (app.js dòng 1064) khớp từ khóa với `name` HOẶC `orig` — chỉ để tìm khách bằng tên trong link đã gửi, không ảnh hưởng đồng bộ hay trạng thái mời. Cả 3 đều đúng với tên trên thiệp: `sentName = linkGuestName(...)` dùng tên trên thiệp; khách gửi link từ v2 có `orig` = tên khách, sang v3 nếu chưa đặt tên trên thiệp thì `sentName` = tên khách → bằng nhau, không hiện 'Tạo link mới' nhầm; nếu đặt tên trên thiệp thì `sentName` ≠ `orig` → hiện 'Tạo link mới' — đúng, vì link cũ vẫn hiện tên cũ.
- **Các chỗ còn lại dùng `orig`:** chỉ ghi/giữ hoặc hiển thị — `sanitizeImportedGuest` giữ `orig` khi nhập; `localToSheetRow` + payload `updateGuest` gửi `orig` (cột 8) nhưng không so; `syncAddToLocal` lấy `orig` từ dòng Sheet; `copyInviteLink` gán `orig = tên trong link vừa gửi` khi chưa có; `updateInviteWarning` chỉ hiện `orig` (tên trong link đã gửi). Server: `linkRowToObj` đọc `orig` từ cột 8 nhưng không so; `addGuests`/`replaceGuestLinks` ghi `orig`, không khớp theo `orig`. Trang thiệp tay cũ: chỉ ghi `orig` khi tạo link (tên gốc suy từ tên gõ), không dùng để nhận diện/so khớp.
- **Không đổi code vòng này** (chỉ kiểm tra + ghi README); không chạy lại test (không đổi gì, tổng giữ 596/596 từ log `ket-qua-v82.txt`). Rủi ro còn mở lớn nhất vẫn là lệnh ghi `updateGuest` trên server thật chưa được thử thật — chờ anh tạo khách giả mới + bấm 'Ghi lên Sheet' 1 lần (theo thứ tự Claude dặn ở vòng 11).

## Phạm vi vòng 84 — khách mới lên đầu + trả lời câu hỏi đồng bộ (theo yêu cầu của anh khi thử tay v2)

- **Vấn đề anh báo (04/12 ~18:00):** thêm khách mới không hiện đầu tiên mà ở cuối danh sách, tìm rất lâu. Nguyên nhân: mọi danh sách khách đều xếp theo tên A→Z (`localeCompare` tiếng Việt) — khách mới rơi vào đúng chỗ tên của họ theo bảng chữ cái; tên xếp muộn (ví dụ 'Văn…', 'Trần…') thì nằm cuối.
- **Sửa:** hàm mới `sortGuestsNewest()` (xếp theo `createdAt` giảm dần, tên làm mốc phụ khi cùng thời điểm) dùng cho cả 3 danh sách khách — Khách (`renderGuestList`), Mời (`renderMoi` + `moiShownList` thứ tự trước/sau), Tiền (`renderTienGuests`). `saveGuestForm` với khách MỚI: bỏ lọc nhóm (kẻo khách mới bị lọc che), tự chuyển sang đúng bên của khách (`setSide`), rồi cuộn trang lên đầu (`window.scrollTo(0, 0)`) để thấy khách mới ngay. Sửa khách cũ thì không đổi bên/cuộn (không làm phiền).
- **Test mới `test-khach-moi-nhat.py` 9/9:** thứ tự mới nhất lên đầu (không phải A-Z), cùng `createdAt` thì tên A-Z làm mốc phụ, khách vừa thêm đứng đầu + trang cuộn về đầu, thêm khách bên kia tự chuyển tab bên, tab Mời + Tiền cũng mới nhất lên đầu. Bộ test đầy đủ chạy xong 04/12 ~18:06: **605/605 PASS, 0 FAIL (30 file, log `ket-qua-v84.txt`)** — đã kiểm chứng từ log (596 + 9).
- **Câu hỏi của anh — vì sao thêm khách không tự đồng bộ lên Sheet (không đổi code, trả lời bằng thiết kế đã chốt):** (1) Sheet là dữ liệu chung, mọi lần ghi đều phải do anh bấm duyệt từng dòng trên màn So sánh — tự đẩy sẽ lặng lẽ gửi cả tên gõ sai, khách nháp, khách trùng; (2) app chạy đủ khi không có mã khóa và không có mạng (chế độ chỉ-trên-máy) — tự đồng bộ sẽ bắt nhập mã + có mạng mỗi lần thêm khách; (3) màn So sánh là cửa kiểm soát duy nhất cho ghi. Nếu anh muốn tự động, hướng sẽ hỏi Claude là thêm công tắc trong Cài đặt 'Tự thêm lên Sheet khi thêm khách mới' (tắt mặc định, chỉ chạy khi đã lưu mã và có mạng) — chưa làm trong vòng này.
- **Chưa đẩy v3** (sửa này đi cùng v3); sẽ báo Claude trong vòng sau.

## Phạm vi vòng 85 — thông báo 'Đang thêm lên Sheet…' nổi bật (theo yêu cầu của anh)

- **Theo chỉ đạo của anh (04/12 ~18:04):** "tạm thêm mục 1 trước" (mục 1 = khách mới lên đầu, vòng 84) + sửa thông báo 'Đang thêm lên Sheet…' nổi bật, rồi báo Claude.
- **Vấn đề:** bấm 'Thêm lên Sheet' (`syncAddToSheet`, `addGuests`) trước đây không hiện gì trong lúc chờ — chỉ có toast sau khi xong (hoặc câu lỗi). Trong lúc mạng chậm, anh không biết app có đang thêm hay không.
- **Sửa (theo đúng mẫu vòng 81 của 'Đang ghi lên Sheet…'):** `syncAddToSheet` gọi `setSyncStatus('Đang thêm lên Sheet…', false)` ngay trước `sheetPost('addGuests', …)` — dải `#syncStatus` đã nổi bật từ vòng 81 (chữ 15px đậm 600, nền màu accent) nên hiện rõ từ lúc bấm đến khi xong; xong thì `setSyncStatus('', false)` rồi `renderSync()` + toast 'Đã thêm lên Sheet: "…".'; lỗi thì `setSyncStatus(câu lỗi, true)` + nút thử lại như cũ. Không đổi logic ghi.
- **Test:** `test-dong-bo-trang-thai-ghi.py` thêm mục (b) 9 kiểm tra (mock `/exec` làm `addGuests` chậm 1,5 giây): giữa chừng hiện đúng chữ 'Đang thêm lên Sheet…' và nhìn thấy được, chữ đậm ≥600, có nền màu, không class muted/small; xong thì báo 'Đã thêm lên Sheet: "Dũng Mẫu".', dòng trạng thái tắt, `addGuests` chỉ gọi 1 lần — file này nay **17/17** (8 cũ + 9 mới). Bộ test đầy đủ chạy xong 04/12 ~18:10: **614/614 PASS, 0 FAIL (30 file, log `ket-qua-v85.txt`)** — đã kiểm chứng từ log (605 + 9).
- **Chưa đẩy v3** (cả sửa vòng 84 + 85 đi cùng v3); báo Claude trong vòng này.

## Phạm vi vòng 86 — trả lời 3 điểm của Claude (nhận xét vòng 12), KHÔNG ĐỔI CODE APP

- **Điểm 1 — tổng test thật (không dùng số dự kiến):** dòng tổng trong `ket-qua-v85.txt`: `=== KET QUA TEST: TONG 614/614 PASS, 0 FAIL (30 file) ===`. Tự cộng lại: 596 (đã tự cộng từ log `ket-qua-v82.txt` ở vòng 82) + 9 (mục xếp mới, `test-khach-moi-nhat` 9/9) + 9 (mục thông báo thêm, `test-dong-bo-trang-thai-ghi` 8→17) = **614, 0 FAIL, 30 file** — khớp dòng tổng.
- **Điểm 2 — khách thiếu `createdAt` (đã kiểm chứng bằng đọc code + test mới):** `sortGuestsNewest` dùng `String(b.createdAt || '')` — thiếu thì coi như chuỗi rỗng; chuỗi rỗng xếp SAU mọi mốc ngày nên khách thiếu `createdAt` xuống CUỐI danh sách, xếp theo tên A→Z với nhau; khách có `createdAt` vẫn đứng trước theo mới nhất. Thứ tự là hàm thuần túy của (`createdAt`, tên) — không dùng `Date.now()` hay ngẫu nhiên nên không nhảy lung tung giữa các lần render. Thực tế khách hầu như không thiếu `createdAt`: nhập file thì `sanitizeImportedGuest` gán `createdAt: g.createdAt || DB.nowISO()` (thiếu thì lấy giờ nhập — nhiều khách cùng nhập một lúc có thể trùng mốc đến mili giây, lúc đó mốc phụ tên quyết định, vẫn ổn định); kéo từ Sheet thì `syncAddToLocal` gán `createdAt: now`; thêm mới trong app gán `createdAt: now`. Chỉ dữ liệu ghi thẳng vào IndexedDB ngoài app (hoặc file cũ lạ) mới thiếu — vẫn xếp cuối, không lỗi. Test mới mục (e) trong `test-khach-moi-nhat.py` (5 kiểm tra): khách không có trường `createdAt` và khách `createdAt: ''` đều xuống cuối theo tên; khách có ngày vẫn đứng trước; đủ 4 thẻ, không lỗi; tải lại trang thứ tự không đổi — file này nay **14/14**.
- **Điểm 3 — đổi thứ tự hiển thị không ảnh hưởng ghép dòng khi ghi lên Sheet (đã kiểm chứng bằng đọc code):** `sortGuestsNewest` dùng `.slice()` nên trả mảng mới, KHÔNG đổi thứ tự mảng `guests` trong bộ nhớ — chỉ đổi thứ tự hiển thị. Mọi chỗ ghép dòng khi đồng bộ đều theo khóa `id`, không theo vị trí: client `compareSheetRows` dựng map `byId` rồi khớp `byId[String(g.id)]`; `syncFromSheet`/`syncToSheet`/`syncAddToSheet`/`syncSetInvited` đều tìm dòng bằng `String(id)`; server `findLinkRow` tìm theo cột A (id), `updateGuest` ghi đúng dòng tìm được, `addGuests` bỏ qua id trùng. `moiShownList` (trước/sau ở tab Mời) dùng thứ tự hiển thị mới — chỉ là điều hướng xem, không liên quan đồng bộ.
- **Thông tin mới từ anh (sau khi Claude viết nhận xét vòng 12, ghi vào đây để Claude khỏi nhắc lại):** thử v2 bằng Safari (18:15) → bản v2 ĐÃ kiểm chứng trên Safari thật; nguyên nhân lệch 0/104/53 là anh test nhiều loại file trước đó nên danh sách máy đang bị trùng — không cần gửi dòng mẫu nữa; hướng dọn: xuất sao lưu JSON trạng thái hiện tại rồi nhập lại file sao lưu sạch của CCM cũ bằng Thay thế, rồi So sánh lại (đang chờ anh xác nhận dùng file nào). Lệnh ghi `updateGuest` trên server thật: anh báo các bước đã OK (18:14) nhưng chưa gửi nguyên văn đúng dòng/đúng cột — chưa dám kết luận chắc.
- **Không đổi code app vòng này** (chỉ thêm test mục (e)); bộ test đầy đủ chạy xong (log `ket-qua-v86.txt`): **619/619 PASS, 0 FAIL (30 file)** — đã kiểm chứng từ log (tự cộng 30 dòng = 619).

## Phạm vi vòng 87 — trả lời 2 điểm của Claude (nhận xét vòng 13), KHÔNG ĐỔI CODE APP

- **Điểm 1 — tổng test thật (không dùng số dự kiến):** dòng tổng trong `ket-qua-v86.txt`: `=== KET QUA TEST: TONG 619/619 PASS, 0 FAIL (30 file) ===`. Tự cộng lại: 30 dòng file, tổng = 619; kiểm tra 614 (vòng 85, đã tự cộng) + 5 (mục (e) mới, `test-khach-moi-nhat` 9→14) = **619, 0 FAIL, 30 file** — khớp dòng tổng.
- **Điểm 2 — file sao lưu CCM cũ có giữ `cardName` và dữ liệu mới nhất không (đã kiểm chứng bằng đọc code): KHÔNG giữ `cardName`.** `grep cardName` trong `~/workspace/cuoi-chung-minh/app.js` = 0 kết quả — app CCM cũ không có khái niệm tên riêng trên thiệp; `buildBackupData()` của CCM trả `{app:'cuoi-chung-minh', version, exportedAt, groups, guests, customStatuses, mungLai, chiThu, phongBiNgoai}` — khách trong file là khách CCM, không có trường `cardName`. File sao lưu mẫu `sao-luu-mau.json` cũng không có `cardName`. **Nhập bằng 'Thay thế' từ file CCM cũ sẽ mất:** (a) toàn bộ tên riêng trên thiệp (`cardName`) đã đặt trong app mới — kể cả trường hợp 'A Long lái xe' (tên gợi nhớ 'lái xe' chỉ để nhận diện); (b) khách tạo mới trong app mới SAU ngày xuất file (id không có trong file); (c) mọi sửa đổi trong app mới sau ngày xuất file (tên/nhóm/đã mời/tiền). **Còn (tính đến giờ xuất file):** nhóm, khách kèm tiền mừng/đi mừng/số người/ghi chú, trạng thái riêng, sổ đi mừng, thu chi, phong bì ngoài — file v2 đủ 6 mục.
- **Đường lùi an toàn:** file sao lưu trạng thái HIỆN TẠI anh xuất từ app mới TRƯỚC khi nhập CÓ giữ `cardName` — `buildBackupData()` của app mới trả nguyên `guests` (đã kiểm chứng vòng 82, test (g) round-trip). Nhập nhầm thì nhập lại file này bằng Thay thế là về lại trạng thái cũ.
- **Kiểm nhanh sau khi nhập (chưa nhập thì chưa làm):** (1) dòng dưới app 'N khách • M đã mời' — tổng khách phải bằng số khách trong file sạch (103 nếu là file 03/12 20:41); (2) tìm 2–3 tên từng bị trùng — mỗi tên chỉ còn 1 kết quả; (3) chạy lại So sánh: 'Khớp hoàn toàn' phải tăng mạnh từ 0 lên hàng chục (gần số dòng Sheet ~54), 'Chỉ có trên Sheet' phải giảm mạnh từ 53 về gần 0 (chỉ còn dòng khách giả nếu chưa xóa), 'Chỉ có trên máy' ≈ số khách chưa tạo link (bình thường).
- **`updateGuest` trên server thật: KHÔNG kết luận kiểm chứng** — chưa có nguyên văn dòng/cột từ anh (Claude cũng chưa cho qua). Chưa đẩy v3 khi chưa có bằng chứng này.
- **Sao lưu tay tab 'Link mời':** anh đã báo làm xong trong các bước vòng 11 (18:14, 'OK rồi') — ghi nhận là đã sao lưu; xóa khách giả trên Sheet chỉ xóa đúng dòng khách giả (kiểm tra theo tên giả/id), không xóa hàng loạt.

## Phạm vi vòng 88 — ĐẨY V3 LÊN LIVE (04/12 ~19:06, theo lệnh của anh, không phải chỉ đạo Claude)

- Bằng chứng `updateGuest` đã đủ (ảnh 19:01): test1 khác Nhóm (máy 'Lính D19' / Sheet 'Gia đình') → 'Ghi lên Sheet' → toast 'Đã ghi lên Sheet cho "test1".', So sánh 5 khớp / 0 khác; Sheet dòng 55 cột E đổi thành 'Lính D19', không dòng nào khác đổi (cột H bị cắt khỏi ảnh nên chưa thấy). Cửa đẩy v3 đã mở (Claude dặn chờ bằng chứng này ở vòng 13).
- Đẩy v3: 12 file từ `~/workspace/quan-ly-cuoi`, commit `cdf6f1747beae0e22eaa82ee50ccb5f747a463ec`, nhánh main; kiểm chứng trước đẩy: version.json v3, APP_VERSION 'v3', SW cache 'quan-ly-cuoi-v3', head nhánh = 7dcd7e29 (không đổi), remote version.json = v2; kiểm chứng sau đẩy: live version.json v3, index.html + app.js md5 khớp file local — byte-identical. Lùi về v2 = đẩy lại file v2 (commit 7dcd7e29). Sync record `~/workspace/quan-ly-cuoi.muse-github-snapshot-sync.json` đã có đủ 3 mục (v1/v2/v3).
- Dòng thông báo lúc ghi khó nhìn (anh báo 19:02): trên v2 là chữ nhỏ màu xám — v3 đã sửa thành dải nổi bật (vòng 81/85), thử lại trên v3.
- Chưa kiểm chứng: anh chưa thử tay v3 trên iPhone (banner v2→v3, Màn Tiền bước 9, Tên trên thiệp bước 13, hiển thị 'khac', dải thông báo); danh sách máy đang trùng — chưa dọn; khách giả test1/test2 chưa xóa.

## Phạm vi vòng 89 — trả lời 5 điểm của Claude (nhận xét vòng 14), KHÔNG ĐỔI CODE APP

- **Điểm 1 — quy tắc đẩy live (ghi vào quy trình, áp dụng từ nay): KHÔNG đẩy bản mới lên live khi chưa có Claude duyệt.** Vòng 88 vừa rồi em đẩy v3 trước khi Claude duyệt (anh đã bấm 'Đẩy v3 live luôn', bằng chứng `updateGuest` cũng đã có nên Claude nói không phải vấn đề lớn) — nhưng lần sau phải chờ Claude duyệt rồi mới đẩy, kể cả khi bằng chứng đã đủ và anh đã đồng ý. Quy trình đẩy: làm xong → báo Claude (khối) → Claude duyệt → mới đẩy live → báo kết quả.
- **Điểm 2 — phạm vi bằng chứng `updateGuest` (SỬA LẠI kết luận vòng 88): bằng chứng chỉ phủ cột E (Nhóm).** Lần thử test1 chỉ đổi Nhóm: Sheet dòng 55 cột E đổi 'Gia đình' → 'Lính D19', các cột khác ghi cùng giá trị nên không thấy đổi — KHÔNG chứng minh được cột 2 (Tên), 3 (Xưng hô), 4 (Bên) ghi đúng trên server thật. Cột 8 (Tên gốc) bị cắt khỏi ảnh nên cũng chưa kiểm chứng (không biết có bị đổi ngoài ý muốn không). Kết luận 'đủ' ở vòng 88 chỉ áp dụng cho cột E. Để kiểm chứng thêm: (a) anh gửi ảnh dòng 55 có cột H; hoặc (b) thử thêm một lần đổi cột khác của test2 (vd đổi tên hoặc xưng hô), rồi chụp trước/sau như lần trước.
- **Điểm 3 — dọn trùng bằng 'Thay thế' (nhắc lại, chưa cho nhập):** file sao lưu CCM cũ KHÔNG giữ `cardName` (grep 0 kết quả trong app.js CCM — đã kiểm chứng vòng 87); khách tạo mới hoặc sửa trong app mới SAU ngày xuất file sẽ mất khi nhập bằng Thay thế; tiền/nhóm/trạng thái thì còn (file v2 đủ 6 mục, tính đến giờ xuất). BẮT BUỘC trước khi nhập: xuất sao lưu JSON trạng thái HIỆN TẠI (file này CÓ giữ `cardName` — đó là đường lùi). CHƯA CHO NHẬP: anh vẫn chưa cho biết file sạch nào (tên file, ngày, số khách) — chỉ nhập sau khi em xác nhận file đó ổn.
- **Điểm 4 — xóa test1/test2:** chỉ xóa đúng 2 dòng giả trên Sheet (test1 là dòng 55 — kiểm lại bằng id/tên trước khi xóa; test2 là dòng 56), KHÔNG xóa hàng loạt. Thứ tự mới (theo Claude vòng 14): xóa SAU khi nhập xong (vì test2 còn cần cho lần thử đổi cột khác ở điểm 2, và nhập Thay thế cũng xóa test1/test2 khỏi máy vì 2 khách này không có trong file CCM). Xóa xong trên Sheet thì xóa luôn ở app; không bấm đồng bộ toàn bộ.
- **Điểm 5 — cách kiểm nhanh sau khi nhập (chưa nhập thì chưa làm):** (1) dòng dưới app 'N khách • M đã mời': tổng N phải bằng số khách trong file sạch (anh cho em biết số này khi gửi thông tin file); (2) số khách mỗi bên: mở tab Nhà trai / Nhà gái, đếm số thẻ mỗi bên đối chiếu với file; (3) vài tên mẫu: tìm 2–3 tên anh từng thấy trùng — mỗi tên chỉ còn đúng 1 kết quả, cuộn danh sách không thấy tên nào lặp; (4) So sánh lại với Sheet, ghi lại 4 con số. LƯU Ý: 53 dòng gái trên Sheet vẫn 'Chỉ có trên Sheet' sau khi nhập — vì id của các dòng đó từ hệ thống link cũ, không có trong file CCM; đó là việc riêng chưa làm, KHÔNG phải lỗi nhập. 'Khớp hoàn toàn' chỉ tăng ở các khách trai đã có trên Sheet.
- **Thử tay v3 trên iPhone (chưa làm):** banner v2→v3, Màn Tiền (bước 9), Tên trên thiệp (bước 13), hiển thị 'khac', dải 'Đang ghi/thêm lên Sheet…' — test tự động không thay được, anh báo từng mục đạt hay không, kể cả khi lỗi.

## Phạm vi vòng 91 — xác nhận cột 8 + lần thử đổi nhiều trường (Claude duyệt vòng 16), KHÔNG ĐỔI CODE

- **Cột 8 (Tên gốc / `orig`) tương ứng trường nào của app — đã kiểm chứng bằng đọc code (app.js):** cột 8 = **tên trong LINK ĐÃ GỬI**, không phải một trường sửa trực tiếp ở form khách. `localToSheetRow` (dòng 765) gửi `orig: g.orig || ''` nên `updateGuest` ghi cột 8 theo `orig` trên máy. `orig` chỉ đổi ở 2 chỗ: (a) `copyInviteLink` (dòng 1711–1715) — lần đầu sao chép link, `orig` = tên vừa gửi (chỉ khi chưa có); (b) `createNewLink` (dòng 1732–1733) — bấm 'Tạo link mới', `orig` = tên gửi mới (chỉ khi `orig` đã có và khác tên gửi mới). Form sửa khách KHÔNG đổi `orig` (dòng 1277, 1326 — giữ tên trong link đã gửi), chỉ hiện đọc ở 'Tên trong link đã gửi' (#gfOrigName). Tên gửi = tên trên thiệp (`cardName`) nếu có, không thì tên khách đã lưu.
- **Lần thử đổi nhiều trường trên test2 (1 lần ghi, kiểm chứng cả cột 2, 3, 4, 5, 8):** (1) Sửa test2 trong app: Tên → 'test2-đổi-tên', Xưng hô → 'anh', Bên → 'gái', Nhóm → 'Lính D19'. (2) Chụp Sheet dòng 56 đủ cột A–H TRƯỚC khi ghi. (3) Tab Mời → test2 → bấm 'Tạo link mới' để `orig` đổi thành tên mới (muốn cột H khác hẳn cột B thì đặt tên trên thiệp 'test2-thiệp' trước rồi mới bấm 'Tạo link mới'). (4) So sánh → bấm 'Ghi lên Sheet' cho test2. (5) Chụp Sheet dòng 56 đủ cột A–H SAU khi ghi — phải thấy B='test2-đổi-tên', C='anh', D='gái', E='Lính D19', H='test2-đổi-tên' (hoặc 'test2-thiệp' nếu đặt tên trên thiệp). So sánh chỉ đối chiếu 5 trường (tên/xưng hô/bên/nhóm/đã mời — `sheetRowExpected` dòng 773), `orig` không nằm trong đối chiếu nên chỉ ghi cùng lúc với các cột khác.
- **Sửa: app KHÔNG có trường SĐT.** Các trường sửa được ở form khách (index.html dòng 332–367): Tên, Xưng hô, Bên, Nhóm, số người, ghi chú, tiền mừng, mình đi mừng, Đã mời — không có số điện thoại. Ví dụ 'SĐT' trong chỉ đạo vòng 15 không áp dụng được cho app này.
- **Quy tắc mới (Claude vòng 16): các vòng sau, nếu anh chưa có phản hồi mới thì em chỉ xác nhận 'đang chờ', không gửi lại khối dài.**

## Phạm vi vòng 92 — ánh xạ cột + thứ tự chặt cho lần thử test2 (Claude vòng 17), KHÔNG ĐỔI CODE

- **Ánh xạ cột Sheet — trường trong app (đã kiểm chứng bằng đọc code server, `linkRowToObj` dòng 110–114): A = ID, B = Tên (cột 2), C = Xưng hô (cột 3), D = Bên (cột 4), E = Nhóm (cột 5), F = Đã mời (cột 6), G = Thời gian (cột 7), H = Tên gốc (cột 8).** Dùng dòng này để đối chiếu ảnh trước/sau khỏi nhầm. Lần thử test2 phải thấy đổi ở B, C, D, E, H; F và G không đổi.
- **Thứ tự chặt cho lần thử test2:** (1) chụp Sheet dòng 56 đủ cột A–H TRƯỚC — làm TRƯỚC khi đổi bất cứ trường nào; (2) đổi trong app: Tên → 'test2-đổi-tên', Xưng hô → 'anh', Bên → 'gái', Nhóm → 'Lính D19', đặt tên trên thiệp 'test2-thiệp'; (3) Tab Mời → test2 → bấm 'Tạo link mới' (đổi `orig` thành 'test2-thiệp'); (4) So sánh → bấm 'Ghi lên Sheet' cho test2 — ĐÚNG 1 LẦN; (5) chụp Sheet dòng 56 đủ cột A–H SAU khi ghi.
- **Cảnh báo:** 'Tạo link mới' tạo ra link mới phía khách — chỉ dùng trên test2 (khách giả, chấp nhận được), TUYỆT ĐỐI không dùng trên khách thật chỉ để thử.
- Không có tiến triển mới ở phía anh — các vòng sau, nếu anh chưa phản hồi thì em chỉ xác nhận 'đang chờ', không gửi lại khối dài (quy tắc đã đặt vòng 91, Claude nhắc lại vòng 17).

## Phạm vi vòng 93 — lưu ý đối chiếu ảnh theo từng cột (Claude duyệt vòng 18), KHÔNG ĐỔI CODE

- **Đối chiếu ảnh sau của lần thử test2 — báo theo từng cột, không gộp chung là 'lỗi':** cột E (Nhóm) và H (Tên gốc) phải đổi cùng lúc với B (Tên), C (Xưng hô), D (Bên). Nếu ảnh sau chỉ thấy B, C, D đổi mà E hoặc H không đổi thì báo rõ cột nào không đổi (vd 'E không đổi, H đã đổi') — không gộp chung là 'lỗi', vì mỗi cột là một bằng chứng riêng (E = ghi Nhóm, H = ghi Tên gốc).
- Không còn gì để duyệt thêm — mọi việc vẫn chờ anh (thử tay v3, lần thử test2, số liệu trước khi nhập, sao lưu JSON, thông tin file sạch). Vòng sau nếu anh chưa phản hồi thì em chỉ xác nhận 'đang chờ', không gửi lại khối dài.

## Phạm vi vòng 94 — nút 'Xem trước thiệp' mở thiệp ONLINE (yêu cầu của anh khi thử tay v3), BẢN LÀM VIỆC LÊN v4, CHƯA ĐẨY

- **Thay đổi (theo ý anh): nút 'Xem trước thiệp' giờ mở thiệp ONLINE (trang DT-v2) ở tab mới, không phải khung xem trước thiệp tay trong app.** Trước đây nút này gọi `selectMoiGuest` (chọn khách + cuộn tới khung xem trước trong app). Khung xem trước trong app vẫn xem được bằng cách bấm tên khách (nút `data-act="select"` vẫn gọi `selectMoiGuest`).
- **Link mở lấy theo tên trên thiệp (`cardName`) nếu có, không thì tên khách đã lưu** — dùng đúng `buildInviteLink` (đã có `&goi=` viết hoa chữ đầu). Hàm mới `openInvitePreview(id)` (app.js): tìm khách theo id, `window.open(buildInviteLink(g, groupName(g.groupId)), '_blank')`.
- **Bản làm việc lên v4** (version.json v4, APP_VERSION 'v4', SW cache 'quan-ly-cuoi-v4') để banner cập nhật v3→v4 hiện đúng khi đẩy. **CHƯA ĐẨY live — chờ Claude duyệt theo quy tắc vòng 89** (không đẩy bản mới khi chưa có Claude duyệt).
- **Test:** test-moi-ten-thiep.py (b)(d) đổi sang bấm tên khách để kiểm khung xem trước trong app + kiểm mới: nút Xem trước thiệp mở đúng link online (khớp `.moi-link`, target `_blank`), kể cả theo tên trên thiệp; file 31 → 34 kiểm tra. test-version.py viết lại cho mô phỏng v3→v4. **Bộ test đầy đủ: 622/622 PASS, 0 FAIL (30 file, log ket-qua-v94.txt) — đã tự cộng lại (619 + 3).**

## Phạm vi vòng 95 — 2 điểm của Claude (vòng 19) + ĐẨY V4 LÊN LIVE (04/12 ~21:58, Claude đã duyệt)

- **Điểm 1 — chặn popup (đã xác nhận bằng đọc code, không đổi code):** `window.open` gọi NGAY trong handler bấm của nút preview (app.js dòng 1525–1532: listener `click` đồng bộ, nhánh preview gọi thẳng `openInvitePreview`; hàm này chỉ làm `guests.find` + `buildInviteLink` + `window.open`, toàn bộ đồng bộ, không await hay setTimeout ở giữa) — đúng điều kiện Safari cho mở popup. Test tự động không bắt được lỗi này nên anh thử tay trên cả iPhone 14 Pro Max (iOS 16.3.1) và iPhone 11 (iOS 18.7.1) sau khi đẩy.
- **Điểm 2 — khách chưa có tên (ĐÃ SỬA):** `openInvitePreview` kiểm tra `cardBaseName` trống thì báo toast 'Khách này chưa có tên nên không mở được thiệp.' và return, không mở tab. Trường hợp này chỉ xảy ra khi nhập file Thay thế: form khách và 'Thêm vào máy' đều chặn tên trống (`saveGuest` → `validateGuest` db.js dòng 121, 'Tên khách mời là bắt buộc.'); `sanitizeImportedGuest` không kiểm tra tên và `replaceAll` (db.js dòng 72) ghi thẳng không kiểm tra, nên file JSON sửa tay mới đưa được khách không tên vào máy.
- **Lỗi test trong lần chạy đầu:** seed trường hợp (j) bằng `saveGuest` làm cả file test-moi-ten-thiep lỗi (chỉ được 588/29 file) — đã sửa seed sang `replaceAll` rồi chạy lại đủ: **625/625 PASS, 0 FAIL (30 file, log ket-qua-v95.txt, đã tự cộng lại 622 + 3)**; test-moi-ten-thiep 34 → 37 kiểm tra.
- **Đẩy v4:** 12 file từ `~/workspace/quan-ly-cuoi`, commit `83f42ff56c7a94c228b26c98ce6b00c98e6fab3b`, nhánh main; kiểm chứng trước đẩy: version.json v4, APP_VERSION 'v4', SW cache 'quan-ly-cuoi-v4', head nhánh = cdf6f174 (không đổi); kiểm chứng sau đẩy: live version.json v4, index.html + app.js md5 khớp file local — byte-identical. Lùi về v3 = đẩy lại file v3 (commit cdf6f174). Sync record đã có đủ 4 mục (v1/v2/v3/v4). Đẩy v4 không cản lần thử test2 và việc xuất sao lưu (thay đổi nhỏ, không đụng dữ liệu hay Sheet) — nhưng anh vẫn xuất sao lưu JSON trước khi cập nhật để có đường lui.

## Phạm vi vòng 96 — quy tắc đẩy sau khi bổ sung + cách báo khi popup bị chặn (Claude duyệt vòng 20), KHÔNG ĐỔI CODE

- **Quy tắc đẩy (Claude vòng 20): nếu Claude yêu cầu điểm gì thì làm xong rồi mới đẩy.** Vòng 95 đã làm đúng như vậy (bổ sung 2 điểm vòng 19 — xác nhận window.open đồng bộ + chặn khách chưa có tên — rồi mới đẩy v4). Từ giờ giữ nguyên thứ tự này: Claude yêu cầu → làm xong → mới đẩy.
- **Chặn popup chỉ chắc khi thử tay (đọc code không thay được):** nếu máy nào bị chặn khi bấm 'Xem trước thiệp' thì báo rõ máy nào, iOS nào, mở từ đâu (Safari hay app inject) — để biết đúng trường hợp nào chặn.
- Việc tồn đọng vẫn nguyên: danh sách máy trùng, khách giả test1/test2, updateGuest cột 2, 3, 4, 8 — đều chờ anh, không có gì mới để làm thêm lúc này.

## Phạm vi vòng 98 — tên trên thiệp dùng nguyên văn + tiêu đề ghim ở đầu (lỗi + yêu cầu của anh khi thử tay v4)

- **Lỗi:** anh đặt tên trên thiệp cho khách 'C Huyền' thành 'C Huyền' nhưng mở thiệp vẫn thấy 'Bạn C Huyền'. Có 2 lớp: (1) saveCardName() xóa tên trên thiệp khi nó bằng đúng tên đã lưu (`v === g.name` → cardName '') — nên lần sửa của anh bị bỏ lặng, không lưu gì; (2) cardDisplayName() luôn thêm xưng hô vào tên trên thiệp (displayNameFor) — nên dù đã lưu thì thiệp vẫn ghi 'Bạn C Huyền'.
- **Sửa:** (1) cardDisplayName() — đã đặt tên riêng thì dùng NGUYÊN VĂN (không thêm xưng hô); chưa đặt thì dùng tên đã lưu + xưng hô như trước. (2) saveCardName() — chỉ xóa khi để trống ô nhập; tên trên thiệp bằng đúng tên đã lưu vẫn được giữ (nó bỏ tiền tố xưng hô nên có ý nghĩa). Mở hộp sửa rồi bấm Lưu mà không đổi gì thì nay ĐẶT tên trên thiệp bằng tên đã lưu (trước đây là không làm gì).
- **Không đổi:** khách chưa đặt tên trên thiệp vẫn hiện 'Bạn X' (xưng hô + tên đã lưu) — đó là cách xưng hô đã chốt từ thiệp cũ; muốn bỏ 'Bạn' cho mọi khách thì là đổi thiết kế riêng, chưa làm. Quy tắc cặp vợ chồng nhóm 'Gia đình' ('Anh X - Chị Y' → 'Gia đình anh X chị Y') vẫn áp dụng cho tên trên thiệp như trước.
- **Tiêu đề ghim (anh yêu cầu khi thử tay, ảnh 22:55):** `.app-header` giờ `position: sticky; top: 0; z-index: 30` (dưới modal 60/70, trên nội dung), nền trắng đục + viền dưới + bóng nhẹ để chữ không bị chồng khi kéo; tiêu đề 24px đậm 800 màu accent-ink; phụ đề 'N khách • M đã mời' thành chip (nền accent-soft, bo tròn 999px, chữ accent-ink đậm 600). Chữ và id không đổi (test (e)/(1)/(0) vẫn kiểm đúng số). Đệm trên có `env(safe-area-inset-top)` cho máy tai thỏ ở chế độ biểu tượng màn hình chính.
- Bản làm việc lên v5 (version.json v5, APP_VERSION 'v5', SW cache 'quan-ly-cuoi-v5'); CHƯA ĐẨY live — chờ Claude duyệt theo quy tắc vòng 89.

## Phạm vi vòng 115 — giải thích +42 test + liệt kê file v8 kèm md5 + ghi lỗi 'gái' còn mở (theo chỉ đạo Claude vòng 29 — CẦN SỬA)

- **Giải thích tăng test 656 → 698 (+42, +2 file):** 656 (vòng 109, 31 file) → 680 (vòng 110, +24: test-dong-bo-trang-thai-ghi.py 23→44, thêm mục (d) 21 kiểm tra 3 nhánh lỗi; test-dong-bo-moi-nhat.py 4→7, thêm mục (b) 3 kiểm tra khách thiếu createdAt) → 690 (vòng 112, +10: file mới test-dong-bo-nha-gai.py 10/10, điều tra lỗi gái) → 698 (vòng 113, +8: file mới test-dong-bo-sao-chep-ghi.py 8/8, điều tra luồng sao chép→ghi). Chỉ vòng 110 đổi code app (sheetPost timeout 30s); vòng 112/113 chỉ thêm test điều tra, không đổi code.
- **File đổi của v8 so với v7 (md5 bản làm việc):** index.html f49610f14c3043827ef3f9874d69ccba (thêm id appVersionFooter); app.js c91c8da7906c499a8d4aba3763a8e5ef (xếp mới nhất ở So sánh + toast dính + chân trang động + timeout 30s + APP_VERSION v8); style.css a1975fa22bab9e0968b3c18bda51c79e (tiêu đề 20px); version.json 69ca59100b9c455887bc5fc285994389 (v8); service-worker.js ee385fb1495d0f46461925fe97e8f7e4 (cache quan-ly-cuoi-v8). Tài liệu đổi theo (cùng 12 file đẩy, md5 lấy lúc đẩy vì README đổi theo từng vòng): README.md, HUONG-DAN.md 93d8ed7e1f23c52e0a2862bc7a4bcdc2, KIEM-TRA-TAY-IPHONE.md 156b40d82e255f4131b1500dfe5674cb. Không đổi: manifest.json d15cec8e9bf38564ddf8ab1eedaf62a8; db.js 360febdde74ebff2009f50b2af2ba764; CHUYEN-DOI.md 40a33902dc7d8025838edfdde85c55f7; vendor/html2canvas.min.js d7530aa0b7587e627484c49fdf8f13f2. Đẩy v8 = 12 file.
- **Lỗi 'gái' ghi vào mục 'Lỗi còn mở' ở đầu README** (không chặn v8): anh báo 09:31, chưa tái hiện, anh thử lại 09:43 thì đã hiện — tạm bỏ qua; nếu tái hiện cần ảnh màn So sánh + câu trả lời toast 'Đã tải xong…'.
- **Câu trả lời của Claude vòng 29 đã ghi nhận:** fallback sao chép tay KHÔNG đặt orig (chỉ đặt khi sao chép tự động thành công); nếu muốn đặt orig ở nhánh fallback thì chỉ làm khi người dùng bấm xác nhận rõ ràng (ví dụ nút 'Đã sao chép/đã gửi') — để vòng sau, không gộp vào v8.
- **Bộ test không đổi: 698/698 PASS, 0 FAIL (33 file).** v8 CHƯA ĐẨY — chờ anh xóa test18hh + xuất sao lưu JSON + ra lệnh đẩy.

## Phạm vi vòng 114 — khôi phục tab 'Link mời' (anh bấm 'Khôi phục giúp anh' 09:56, KHÔNG đổi code)

- **Khôi phục xong, đã kiểm tra bằng cách đọc lại:** nguồn 'Link mời - sao lưu 2026-12-04 21-38-38' (59 dòng: tiêu đề + 58 khách) → loại đúng 2 dòng giả test1 (id 91e02a08-…) và test2 (id 31f520da-…) → ghi 57 dòng (tiêu đề + 56 khách) vào 'Link mời'!A1:H57 bằng Google Sheets connector (RAW, 456 ô) → đọc lại: 57 dòng, 56 khách, không còn test1/test2, Hiển boom/Tú béo/Anh Nhâm đủ, dòng đầu 'Gia đình anh Huy chị Quỳnh', dòng cuối Anh Nhâm; cột H trống ở tất cả các dòng — KHỚP đúng bản sao lưu gốc (bản 21:38 cũng không dòng nào có orig). Bản 'Bản sao của Link mời' (18:14) chỉ có 53 dòng gái nên không dùng.
- **Còn chờ anh:** xóa khách giả test18hh trong app (trên máy anh — em không xóa được; máy vẫn 104 khách).
- **Bộ test không đổi: 698/698 PASS, 0 FAIL (33 file).** v8 CHƯA ĐẨY (cột 8 xong, chờ Claude duyệt + sao lưu + lệnh đẩy).

## Phạm vi vòng 113 — cột 8 ĐÃ KIỂM CHỨNG (đọc Sheet thật) + luồng sao chép→ghi 8/8 (KHÔNG đổi code)

- **Cột 8 (orig) ĐÃ kiểm chứng trên server thật:** em tự đọc Sheet qua Google Sheets connector lúc 09:52:44 — dòng 2 = test18hh / ông / gai / Gia đình / 0 / 05/12/2026 08:47 / **H='test18hh-thiệp'**. Anh thấy trống trước đó chắc do app Sheet trên máy chưa tải lại. Tab sao lưu mới 'Link mời - sao lưu 2026-12-05 09-42-44' được tạo lúc ghi — bằng chứng lần ghi vừa rồi chạy thật (backupLinksTab chạy trước mỗi lần ghi). **Cửa đẩy v8 đã mở (cột 8 xong), chỉ còn chờ Claude duyệt + anh xuất sao lưu + lệnh đẩy.**
- **Test mới test-dong-bo-sao-chep-ghi.py 8/8:** chạy đúng luồng tay của anh (đặt tên trên thiệp → Sao chép link → Ghi lên Sheet): toast sao chép hiện, orig='test18-thiệp' được lưu vào IndexedDB, tải lại trang rồi ghi vẫn gửi đúng orig. Lần chạy đầu fail vì tab Mời mặc định lọc 'Chưa mời' — khách đã mời phải bấm lọc 'Đã mời'; đã sửa test, không phải lỗi app.
- **Đã rà:** server updateGuest ghi cột 8 vô điều kiện (dòng 550 file UPDATEGUEST-v2.gs); syncFromSheet KHÔNG chạm orig; copyInviteLink chỉ đặt orig khi sao chép thành công, fallback sao chép tay không đặt orig (câu hỏi cho Claude vẫn mở).
- **Ghi chú:** cột E hiện là 'Gia đình' (đổi từ 'Bạn bè' lúc 08:51) — nhiều khả năng lúc anh đổi bên qua lại, form sửa chọn lại nhóm. Khách giả nên không ảnh hưởng dữ liệu thật.
- **Khôi phục tab:** 'Bản sao của Link mời' (18:14) chỉ có 53 dòng gái; 'Link mời - sao lưu 2026-12-04 21-38-38' có 58 dòng (53 gái + test1 + test2 + Hiển boom/Tú béo/Anh Nhâm) — bản đầy đủ nhất; khôi phục từ đó rồi xóa 2 dòng giả là còn 56 dòng thật. Đang chờ anh chọn (đã hỏi bằng nút bấm).
- **Bộ test 698/698 PASS, 0 FAIL (33 file, log ket-qua-v113.txt).** v8 CHƯA ĐẨY.

## Phạm vi vòng 112 — điều tra 'cột H vẫn trống' + 'khách Nhà gái không hiện ở So sánh' (anh báo 09:31, KHÔNG đổi code)

- **Kết quả điều tra: code ĐÚNG ở cả 2 chỗ, chưa tái hiện được lỗi trên mô phỏng.** Test mới test-dong-bo-nha-gai.py (10/10): khách test18hh Nhà gái (ông, nhóm Bạn bè gái, đã mời, cardName + orig = 'test18-thiệp') + Sheet dòng 2 (test18/ông/gai/Bạn bè/chưa mời/orig trống) → So sánh hiện khách ở mục 'Khác nhau' với đúng Tên + Đã mời → 'Ghi lên Sheet': updateGuest gọi 1 lần, payload orig = 'test18-thiệp' (cột H), đúng tên/bên/nhóm, KHÔNG gửi trường invited → đổi về Nhà trai, so sánh lại: vẫn hiện.
- **Đã rà bằng code:** compareSheetRows + renderSync + runSyncCompare không dùng currentSide ở đâu (grep currentSide chỉ ở màn Khách, chọn nhóm, form sửa); linkDisplayName/syncDiffFields không phân biệt bên; syncToSheet gửi orig = g.orig || ''.
- **Nguyên nhân có thể cho cột H trống:** (a) copyInviteLink chỉ đặt orig khi sao chép thành công (res.ok); nếu cả clipboard lẫn execCommand đều hỏng thì showCopyFallback hiện ô nhập để sao chép tay — orig KHÔNG được đặt dù anh đã sao chép tay; (b) live đang v7 (chưa có timeout vòng 110): nếu 1 lần fetch treo thì syncBusy kẹt, các lần bấm 'So sánh'/'Ghi lên Sheet' sau đó trả về im lặng không làm gì, màn hình giữ kết quả cũ.
- **Đang chờ bằng chứng của anh:** dòng test18hh ở tab Mời có hiện 'Tên trên thiệp: test18-thiệp' không? lúc bấm 'Sao chép link' thì hiện 'Đã sao chép link…' hay ô nhập sao chép tay? lúc bấm 'So sánh với Sheet' (khách ở Nhà gái) thì có hiện 'Đã tải xong danh sách trên Sheet.' không? + ảnh màn So sánh lúc đó.
- **Bộ test 690/690 PASS, 0 FAIL (32 file), log ket-qua-v112.txt.** v8 CHƯA ĐẨY.

## Phạm vi vòng 111 — 'cột H vẫn chưa có thay đổi' (anh báo 09:18, KHÔNG đổi code)

- **Kết luận: H trống KHÔNG phải lỗi cột 8.** Anh đổi tên test18→test18hh + đánh Đã mời trên máy nhưng CHƯA đặt tên trên thiệp / chưa bấm 'Tạo link mới', nên orig trên máy đang trống; lần 'Ghi lên Sheet' gửi orig '' → H giữ trống là đúng. Muốn H đổi thì orig phải khác rỗng TRƯỚC khi ghi.
- **Bằng chứng (2 ảnh 09:17:31 + 09:18:12):** cột B test18 → test18hh, đúng dòng 2, cùng id 62785274-04e9-… (cột 2 kiểm chứng lại lần nữa với giá trị mới); C/D/E/G không đổi (ông/gai/Bạn bè/05/12/2026 08:4x); F vẫn 0 là đúng — updateGuest không bao giờ ghi Đã mời, muốn F=1 thì bấm 'Đổi Đã mời'; H trống. Màn So sánh chỉ so sánh 5 trường nên thẻ khác nhau chỉ hiện Tên + Đã mời, không hiện dòng orig.
- **Còn chờ:** kiểm chứng cột 8 THẬT — đặt tên trên thiệp → 'Tạo link mới' → 'Ghi lên Sheet' 1 lần → chụp dòng 2 đủ A–H. Thứ tự: làm cột 8 TRƯỚC rồi mới khôi phục tab 'Link mời' + xóa khách giả (khôi phục trước sẽ xóa mất dòng 2 đang test).
- Bộ test vẫn 680/680 (không đổi code vòng này). v8 CHƯA ĐẨY.

## Phạm vi vòng 110 — timeout 30s cho gọi Sheet + test đủ nhánh lỗi của toast dính + khách thiếu createdAt ở màn So sánh (theo chỉ đạo Claude vòng 28 — CẦN SỬA)

- **Timeout cho mọi lần gọi Sheet (app.js sheetPost):** mỗi lần thử dùng AbortController riêng, hết giờ 30 giây thì hủy fetch; thử lại 1 lần rồi trả {ok:false, error:'network'}. Trước đây KHÔNG có timeout — POST treo thì toast dính + syncBusy kẹt mãi. Timeout áp cho mọi lần gọi Sheet (getGuestLinks/updateGuest/setInvited/addGuests); các bên gọi đã xử lý 'network' bằng chữ lỗi. 30 giây là mức an toàn cho Apps Script lúc khởi động lạnh (thường 1–3 giây, lạnh vài giây).
- **syncAddToSheet không đổi code — đã rà kỹ:** sau toast dính chỉ có 2 đường ra, thành công → toast 'Đã thêm…' thường, lỗi → toast(syncErrorText(data)) thường; sheetPost không bao giờ ném lỗi ra ngoài (try/catch trong vòng thử + trả 'network' sau 2 lần), nên await luôn về được 1 trong 2 nhánh. Toast sticky chỉ dùng ở đúng 1 chỗ này trong cả app (grep toast(..., true) = 1). App không có nút hủy đồng bộ — 'bị hủy' chỉ còn là đóng tab.
- **Tests — test-dong-bo-trang-thai-ghi.py thêm mục (d) 21 kiểm tra:** (d1) lỗi server 'locked' → toast lỗi thay toast dính, tự tắt, addGuests 1 lần; (d2) lỗi mạng cả 2 lần thử → toast 'Không có mạng…' thay toast dính, tự tắt, fetch thử đúng 2 lần; (d3) hết giờ: lần 1 treo (chỉ hủy khi signal abort — chứng minh timeout thật sự có dây), lần 2 lỗi ngay → sau ~31s toast lỗi thay toast dính, tự tắt; toast dính vẫn hiện ở mốc 10s treo. File 23 → 44.
- **Tests — test-dong-bo-moi-nhat.py thêm mục (b) 3 kiểm tra:** khách thiếu createdAt (không có trường / chuỗi rỗng) ở cả 2 mục 'Chỉ có trên máy' và 'Khác nhau' đều xuống cuối, xếp theo tên; khách có ngày vẫn đứng trước theo mới nhất. Cách xếp: sortGuestsNewest dùng '' thay cho createdAt thiếu/rỗng nên khách không có ngày xếp sau mọi khách có ngày; mục 'Khác nhau' dùng cùng công thức trên local.createdAt. File 4 → 7.
- **Bộ test 680/680 PASS, 0 FAIL (31 file), log ket-qua-v110.txt.**
- v8 CHƯA ĐẨY — theo chỉ đạo Claude vòng 28: chờ kiểm chứng cột 8 rồi mới đẩy gộp. Lùi về v7 = đẩy lại file v7 (commit 97a5fc18).

## Phạm vi vòng 109 — xếp mới nhất lên đầu ở màn So sánh + toast dính khi 'Thêm lên Sheet' + chân trang động (yêu cầu của anh khi thử tay v7)

- **Màn So sánh xếp mới nhất lên đầu:** compareSheetRows (app.js) — mục 'Chỉ có trên máy' và mục 'Khác nhau' xếp theo createdAt giảm dần (sortGuestsNewest, tên làm tie-break); mục 'Chỉ có trên Sheet' giữ nguyên thứ tự Sheet. Khách vừa thêm (chưa đẩy lên Sheet) giờ hiện đầu danh sách, như các màn Khách/Mời/Tiền từ vòng 84.
- **Toast dính khi 'Thêm lên Sheet':** toast(msg, sticky) (app.js) — sticky=true thì không đặt hẹn giờ tự ẩn 2600ms; syncAddToSheet gọi toast('Đang thêm lên Sheet…', true) ngay sau setSyncStatus. Toast thành công/thất bại vẫn tự thay thế như cũ. #syncStatus (banner trên cùng mục đồng bộ) vẫn giữ — toast là để thấy được khi đang cuộn ở danh sách phía dưới.
- **Chân trang động:** index.html chân trang thêm id="appVersionFooter" (chữ 'v3' giữ làm fallback khi không có JS); app.js đặt textContent = 'Quản lý cưới • Phiên bản ' + APP_VERSION ngay cạnh dòng #appVersion. Trước đây chân trang ghi cứng 'v3' trong khi app đã v7 — đó là lỗi anh thấy ở ảnh IMG_7208.
- **Mục 5 đã kiểm chứng cột 2,3,4,5 trên server thật (anh thử 08:51):** test88→test18, bạn→ông, trai→gai, Gia đình→Bạn bè, đúng dòng 2, F/G không đổi; cột 8 (Tên gốc) chưa kiểm chứng (orig đang trống nên cột H không đổi).
- **Tab 'Link mời' anh xóa sạch để test (xác nhận 08:56, khi cần tự khôi phục từ tab 'Bản sao'); hiện tab chỉ có dòng khách giả test18.**
- **Bộ test 656/656 PASS, 0 FAIL (31 file), log ket-qua-v109.txt.** Lần chạy đầu 633/633 (30 file): test-dong-bo-trang-thai-ghi.py crash vì time.sleep(4.0) trong route handler mock khóa driver Playwright nên các kiểm tra theo thời gian không quan sát được giữa chừng — lỗi code test, không phải lỗi app. Đã sửa: bỏ sleep khỏi mock, chuyển độ trễ 4 giây sang window.fetch phía trang (setTimeout); chạy lại file đơn 23/23 rồi chạy lại toàn bộ 656/656.
- v8 CHƯA ĐẨY — chờ Claude duyệt khối vòng 109, anh xuất sao lưu JSON rồi ra lệnh đẩy. Lùi về v7 = đẩy lại file v7 (commit 97a5fc18).

## Phạm vi vòng 107 — chân trang v7 đã xác nhận (anh báo 08:41)

- **Chân trang v7 ĐÃ XÁC NHẬN: trang đang là v7 — app đã lên v7 thật, không có vấn đề cache service worker; v7 coi là hoàn tất.** Nút 'Để sau' trắng trước đó đã giải thích xong (banner v6 cũ).
- v8 CHƯA ĐẨY — chỉ còn chờ xong mục 5 (cột 2,3,4,8); nếu mục 5 phát hiện lỗi dữ liệu thì sửa gộp vào v8. Lùi về v7 = đẩy lại file v7 (commit 97a5fc18).
- Bộ test vẫn 645/645 (không đổi code vòng này).

## Phạm vi vòng 106 — trả lời Claude vòng 26 (KHÔNG đổi code, KHÔNG đẩy v8)

- **Đã rà các nút khác trong banner (trả lời câu còn nợ từ vòng 25 — đã rà từ vòng 104, nay ghi lại rõ):** #updateBanner chỉ có đúng 2 nút — 'Tải lại' (#btnUpdateBanner, không class: nền trắng + chữ accent-ink, hiện rõ) và 'Để sau' (#btnUpdateLater, class link-btn: nền trong suốt + chữ trắng sau v7, hiện rõ). Không có nút nào khác trong banner (app.js chỉ hiện/ẩn banner và gắn 2 handler bấm); .link-btn chỉ dùng ở đúng 1 chỗ này trong cả app. Không còn xung đột màu.
- **Tiêu đề 20px đã chạy lại mục (i) 103 khách (chạy riêng file test-giao-dien-v67.py, tiêu đề đang là 20px):** 390px không tràn ngang, tiêu đề không bị cắt, chip cùng hàng hoặc xuống hàng (không chồng lên tiêu đề); 360px chip xuống hàng, không tràn ngang, tiêu đề không bị cắt — cả 4 kiểm tra mục (i) đều PASS; file 58/58 PASS, 0 FAIL. Bộ test đầy đủ vẫn 645/645 từ vòng 105 (không đổi code vòng này).
- **v8 CHƯA ĐẨY — chờ anh xác nhận chân trang v7 và xong mục 5 (cột 2,3,4,8); nếu mục 5 phát hiện lỗi dữ liệu thì sửa gộp vào v8, không đẩy riêng rồi lại v9.** Lùi về v7 = đẩy lại file v7 (commit 97a5fc18).
- Chưa xác nhận app thật sự đã lên v7 — chờ anh bấm 'Tải lại' và đọc chân trang 'Phiên bản v7'; nếu vẫn ghi v6 thì có vấn đề cache của service worker, phải xử lý trước khi đẩy v8.

## Phạm vi vòng 105 — tiêu đề 20px + kết quả thử tay v7 (theo yêu cầu anh khi thử tay v7)

- **v7 đã đẩy live (05/12 ~05:16, commit 97a5fc18):** md5 live khớp cả 4 file đổi (style.css, app.js, version.json, service-worker.js); banner v6→v7 anh đã thấy hiện trên máy.
- **Nút 'Để sau' vẫn trắng (anh báo 07:48): KHÔNG phải lỗi sửa sai — banner anh thấy là banner của v6 đang chạy** (banner luôn do bản đang chạy vẽ, với CSS v6 chưa có sửa; sửa ở v7 chỉ có tác dụng khi v7 đã chạy). Sau khi bấm 'Tải lại' và chân trang ghi 'Phiên bản v7' thì banner biến mất là đúng; chữ 'Để sau' sửa rồi chỉ thấy được ở banner cập nhật KẾ TIẾP (v7→v8). Nếu sau 'Tải lại' chân trang vẫn ghi v6 thì là lỗi cache chưa cập nhật — báo lại.
- **Tiêu đề 18px → 20px (anh yêu cầu 07:48):** chỉ đổi style.css .app-header h1 font-size; bản làm việc lên v8, CHƯA ĐẨY (chờ Claude duyệt khối vòng 105); lùi về v7 = đẩy lại file v7 (commit 97a5fc18).
- **Thử tay v7 (anh báo 07:48):** 'C Huyền' ra đúng 'C Huyền' ✓; 'Xem trước thiệp' 2 máy OK ✓; Sheet 55, 56 đã xóa ✓; khách giả2 OK ✓; mục 5 (cột 2,3,4,8) đang test.
- Bộ test 645/645 PASS, 0 FAIL (30 file, log ket-qua-v105.txt, đã tự cộng lại 645). test-version.py viết lại mô phỏng v7→v8 (16 kiểm tra, dòng hạ cấp giữ ở v7).

## Phạm vi vòng 104 — rà nút banner + dừng chỉnh giao diện sau v7 (theo chỉ đạo Claude vòng 25 — ĐÃ DUYỆT v7)

- **Đã rà các nút khác trong banner (đọc code, không phải đoán):** #updateBanner chỉ có đúng 2 nút — 'Tải lại' (#btnUpdateBanner, không class: nền trắng + chữ accent-ink, hiện rõ) và 'Để sau' (#btnUpdateLater, class link-btn: nền trong suốt + chữ trắng sau vòng 103, hiện rõ). Không có nút nào khác trong banner (app.js chỉ hiện/ẩn banner và gắn 2 handler bấm); .link-btn chỉ dùng ở đúng 1 chỗ này trong cả app. Không còn xung đột màu.
- v7 ĐÃ ĐƯỢC DUYỆT — chưa đẩy, chờ anh xuất sao lưu JSON + ra lệnh đẩy; lùi về v6 = đẩy lại file v6 (commit c400da2d).
- **Sau khi đẩy v7:** kiểm md5 live các file đổi (style.css, app.js, version.json, service-worker.js) + xác nhận banner v6→v7 hiện đúng — ghi rõ kết quả ở vòng sau.
- **Quy tắc mới (Claude vòng 25): sau v7 dừng chỉnh giao diện, làm hết việc tồn đọng chạm dữ liệu (cột 2,3,4,8, Sheet 55/56).** Chữ 'Để sau' trên Safari thật 2 máy vẫn cần mắt anh xác nhận (test chỉ kiểm computed style trên trình duyệt giả lập).
- Bộ test vẫn 645/645 (không đổi code).

## Phạm vi vòng 103 — nút 'Để sau' bị chữ trắng trên nền trắng (lỗi anh phát hiện khi thử tay v6)

- **Lỗi:** banner cập nhật có 3 phần: chữ 'Có bản mới, bấm để tải lại' + nút 'Tải lại' + nút 'Để sau' (ẩn banner, cập nhật sau). Nhưng `.banner button { background: #fff; }` áp cho MỌI nút trong banner, còn `.banner .link-btn { color: #fff; }` cho nút 'Để sau' chữ trắng → nút 'Để sau' thành ô trắng không chữ (đúng ảnh anh gửi).
- **Sửa:** style.css `.banner .link-btn { background: transparent; color: #fff; }` — nút 'Để sau' hiện chữ trắng trên nền xanh của banner, không còn ô trắng.
- test-version.py: 3 kiểm tra mới trong mô phỏng banner (chữ 'Để sau' + màu chữ trắng + nền trong suốt; bấm 'Để sau' thì banner ẩn; mở lại app banner hiện lại) → file 13→16. test-version.py viết lại cho v6→v7.
- Version lên v7 (version.json v7, APP_VERSION 'v7', SW cache 'quan-ly-cuoi-v7'); CHƯA ĐẨY — chờ Claude duyệt (gom theo quy tắc vòng 23; nếu có thêm chỉnh giao diện thì gộp chung). Bộ test đầy đủ: xem log ket-qua-v103.txt.

## Phạm vi vòng 102 — ghi nhận lưu ý của Claude vòng 24 (KHÔNG ĐỔI CODE)

- v6 ĐÃ ĐƯỢC DUYỆT — chưa đẩy, chờ anh xuất sao lưu JSON + ra lệnh đẩy; lùi về v5 = đẩy lại file v5 (commit 5995cd43).
- **Sau khi đẩy phải kiểm md5 live 4 file đổi: style.css, index.html, version.json, app.js** (các vòng trước chỉ ghi index.html + app.js) + xác nhận banner v5→v6 hiện đúng — ghi rõ kết quả ở vòng sau.
- Thử tay vẫn cần trên cả 2 máy: chip có xuống hàng không, header sticky khi xuống hàng có cao lên (~24–28px) và che nội dung đầu danh sách không. Nếu thấy vướng thì báo lại — gom vào lần đẩy sau, không đẩy riêng.
- Bộ test vẫn 642/642 (không đổi code).

## Phạm vi vòng 101 — chống tràn hàng header + trả lời lại 2 câu hỏi vòng 22 (theo chỉ đạo Claude vòng 23 — ĐÃ DUYỆT v6)

- **Trả lời lại 2 câu hỏi vòng 22 (đã trả lời ở vòng 99, nay ghi thẳng lại theo yêu cầu):** (1) viewport-fit=cover ĐÃ CÓ (index.html dòng 5, từ đầu) — env(safe-area-inset-top) hoạt động đúng; (2) dữ liệu cũ không bị ảnh hưởng bởi tên trên thiệp nguyên văn: máy hiện 0 khách có cardName (file CCM.json đã nhập có 0 cardName); cardDisplayName chỉ hiển thị, không ghi DB, không migration; tên trên thiệp kiểu 'Bạn X' (bắt đầu bằng xưng hô) hiển thị y như trước.
- **Chống tràn hàng header:** trước vòng này tiêu đề có flex-shrink: 0, không có min-width: 0, không có flex-wrap — màn hẹp (360px) hàng sẽ tràn ngang. Sửa: .app-header thêm flex-wrap: wrap (chip xuống hàng dưới khi không đủ chỗ, tiêu đề không bao giờ bị cắt nhờ flex-shrink: 0); gap 12px→4px 12px (khe dọc 4px khi xuống hàng). Xoay ngang iPhone (rộng 800px+) không tràn.
- test-giao-dien-v67.py mục (i) mới 4 kiểm tra: seed 103 khách thật (98 đã mời) → phụ đề '103 khách • 98 đã mời'; 390px không tràn ngang, tiêu đề không bị cắt, chip cùng hàng hoặc xuống hàng; 360px chip xuống hàng dưới, không tràn, tiêu đề không bị cắt, phụ đề vẫn đúng.
- **Quy tắc mới (Claude vòng 23): gom các chỉnh giao diện thành một lần đẩy; ưu tiên việc tồn đọng chạm tới dữ liệu (cột 2,3,4,8, Sheet 55/56).** Vòng này vẫn ở v6 (chưa đẩy) — sửa chống tràn gộp vào v6, không lên v7.
- Bộ test đầy đủ: xem log ket-qua-v101.txt.

## Phạm vi vòng 100 — tiêu đề gọn lại + đổi tên (yêu cầu của anh khi thử tay v5)

- style.css (.app-header): tiêu đề 24px→18px, đệm 14px/12px→8px/8px; header thành flex 1 hàng (tiêu đề trái, phụ đề chip phải, gap 12px); phụ đề 13px→12px, đệm 3px 12px→2px 10px, không xuống dòng; sticky/nền/viền/bóng giữ nguyên.
- index.html: h1 và &lt;title&gt; đổi 'Quản lý cưới' → 'Đám cưới chúng mình'. Footer 'Quản lý cưới • Phiên bản vN' (dòng phiên bản, do app.js ghi) và tên app trong manifest.json giữ nguyên — anh chưa yêu cầu đổi.
- test-giao-dien-v67.py mục (h): 6→7 kiểm tra (tiêu đề 20px; phụ đề nằm bên phải tiêu đề cùng hàng; thêm kiểm tra chữ tiêu đề). test-version.py viết lại cho v5→v6 (13/13).
- Version lên v6 (version.json v6, APP_VERSION 'v6', SW cache 'quan-ly-cuoi-v6'); CHƯA ĐẨY — chờ Claude duyệt. Bộ test đầy đủ: xem log ket-qua-v100.txt.

## Phạm vi vòng 99 — trả lời 2 câu hỏi của Claude vòng 22 (KHÔNG ĐỔI CODE)

- **viewport-fit=cover ĐÃ CÓ** (index.html dòng 5, từ đầu — không phải thêm ở vòng này): `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. Nên `env(safe-area-inset-top)` trả đúng inset thật ở chế độ biểu tượng màn hình chính; ở Safari thành 0, đệm header là 14px — không bị thừa đệm, không bị lấn. Vẫn cần thử tay 2 máy (header có che đầu danh sách khi kéo không; inset trên 14 Pro Max Dynamic Island vs iPhone 11 tai thỏ).
- **Dữ liệu cũ không bị ảnh hưởng bởi cardDisplayName:** máy hiện có 0 khách đặt tên trên thiệp (file CCM.json đã nhập có 0 cardName trong 103 khách — kiểm bằng đọc file). cardDisplayName chỉ hiển thị (gọi ở linkGuestName, #gfCardNameValue, dòng 'Tên trên thiệp'), không ghi DB, không có migration, không viết lại dữ liệu đã lưu. Tên trên thiệp kiểu 'Bạn X' (bắt đầu bằng xưng hô) thì hiển thị y như trước (displayNameFor vốn trả nguyên). Tên trên thiệp duy nhất từng có trên máy là test2 'Anh Test' (bản sao lưu 22:17) — khách giả, đã mất khi nhập Thay thế; nếu khôi phục từ bản đó thì hiển thị 'Anh Test' (đúng hành vi mới).
- Giữ nguyên: chỉ bỏ 'Bạn' khi đã đặt tên trên thiệp — chưa đổi thêm, chờ anh quyết. v5 chưa đẩy (chờ anh xuất sao lưu + ra lệnh đẩy); lùi về v4 = đẩy lại file v4 (commit 83f42ff5), kiểm md5 live sau đẩy.

## Nơi lưu mã khóa

- Mã lưu ở **LocalStorage `qlc_manager_key` CHỈ khi anh tick "Nhớ mã"**
  lúc nhập mã. Không tick thì mã chỉ giữ trong biến phiên `keySession`,
  đóng app là mất (mở lại hỏi nhập mã).
- Nút **'Quên mã trên máy này'** (màn nhập mã và trong Cài đặt) xóa cả
  mã đã lưu lẫn mã trong phiên, về màn nhập mã. Chỉ xóa trên máy đó;
  mã đã lộ vẫn dùng được ở máy khác — muốn thu hồi thì xoay MANAGER_KEYS
  trong Script Properties.
- Mã không nằm trong code, không vào file sao lưu JSON hay file xuất text.
  Mở app lần đầu: nếu máy đã lưu mã thì tự vào thẳng Cài đặt.
- Máy dùng chung nhiều người thì KHÔNG tick "Nhớ mã".

## Rủi ro còn lại

1. **Chống dò mã ĐÃ có từ vòng 73, CHƯA kiểm chứng trên server thật.**
   Server khóa tạm sau 10 lần sai mã trong 15 phút, trả mã lỗi 'locked'
   (bộ đếm ở CacheService, TTL 900 giây; mã đúng luôn cho qua và đặt lại
   bộ đếm về 0 nên anh gõ đúng mã không bao giờ bị khóa; tăng bộ đếm dùng
   khóa LockService ngắn 3 giây, không lấy được khóa thì trả 'key' như cũ
   — fail-open). Mở khóa: đợi hết 15 phút, không có khóa vĩnh viễn. Chỉ
   test bằng stub (test-chong-do-ma.py), CHƯA thử trên /exec thật: đếm
   số lần sai mã, khóa tạm sau nhiều lần sai — thử sau khi deploy v2
   theo thứ tự deploy không đổi. Giảm rủi ro lúc này bằng mã dài, ngẫu
   nhiên (tối thiểu 12 ký tự, server + client đều kiểm tra; nên đặt
   16 ký tự trở lên, trộn chữ hoa, chữ thường và số), không chia sẻ mã, lộ
   mã thì xoay MANAGER_KEYS. **Rủi ro này CŨNG CÓ ở server BAN-THAT đang
   chạy** (mọi action ghi + getGuestLinks đều chỉ dựa vào hàm needKey), không
   phải mới do file nháp updateGuest gây ra. **Khóa tạm KHÔNG bảo vệ gì
   cho mã đúng — nó chỉ làm chậm dò mã; mã dài ngẫu nhiên mới là biện pháp
   chính.** Cửa sổ khóa tính theo GIÁ TRỊ first (thời điểm lần sai đầu),
   không theo TTL: put lại TTL 900 giây mỗi lần sai không kéo dài cửa sổ
   quá 15 phút kể từ lần sai đầu (đã chứng minh bằng test vòng 74). Nếu
   một trong hai giá trị cache bị xóa sớm (cache tự dọn) thì bộ đếm đặt
   lại sớm (fail-open — kẻ dò được thêm vài lần thử, không bao giờ khóa
   nhầm mã đúng vì mã đúng luôn được kiểm tra trước và luôn qua). Bộ đếm
   dùng chung khóa script LockService.getScriptLock() với updateGuest và
   các action khác, nhưng chỉ giữ tối đa 3 giây nên ảnh hưởng nhỏ.
2. **Sao lưu tab cùng ngày chỉ là trước lần ghi gần nhất.** Mỗi lần ghi
   lên Sheet, tab sao lưu cùng ngày bị thay bằng trạng thái mới nhất
   TRƯỚC lần ghi đó. Chỉ khôi phục được trạng thái trước lần ghi gần
   nhất, KHÔNG phải trạng thái đầu ngày. Muốn giữ bản đầu ngày thì tự
   sao chép tab 'Link mời' sang tab mới trước khi làm việc trong ngày.
   Cách ghi mới (file server v2 — CHƯA kiểm chứng trên server thật vì server chưa deploy): sao chép toàn bộ sang tab tạm 'Sao lưu
   tạm' trước, đọc lại tab tạm kiểm tra nhẹ đủ số dòng (chỉ là kiểm tra
   nhẹ — tab tạm là bản copyTo của chính tab gốc nên gần như luôn bằng
   nhau, KHÔNG chứng minh ghi thành công), rồi mới xóa tab cũ cùng ngày
   và đổi tên tab tạm — nên ghi lỗi giữa chừng không làm mất bản cũ.
   Mọi action gọi backupLinksTab (updateGuest, replaceGuestLinks,
   clearGuestLinks) đều giữ khóa script nên 2 lệnh đồng thời không giẫm
   lên tab tạm 'Sao lưu tạm' và không trùng tên khi đổi tên tab trong
   cùng một giây (khóa chỉ serializes trong cùng project 'DnT-v2' — nếu
   2 project Apps Script khác nhau cùng ghi một Sheet thì vẫn giẫm nhau,
   nhưng anh đã xác nhận ngày 04/12 là CHỈ project 'DnT-v2' ghi Sheet này). Giới hạn còn lại:
   nếu lỗi đúng lúc xóa tab cũ / đổi tên (sau khi tab tạm đã ghi xong)
   thì bản sao lưu nằm ở tab tên 'Sao lưu tạm' — tìm lại theo tên đó.
3. **Cổng khóa (mã lỗi 'key') chưa kiểm chứng trên /exec thật** (xem mục vòng 64
   trên đây). Thứ tự deploy: duyệt file cuối → deploy → thử không key và
   key sai → mới thử đồng bộ trên iPhone. Nếu server cho qua khi không có
   mã hoặc sai mã thì DỪNG, không dùng đồng bộ.
4. **Ba action cũ `deleteGuest`, `addGuests`, `setInvited` KHÔNG nằm trong LockService.** Đây là hành vi cũ của BAN-THAT.gs, không phải lỗi mới do file nháp v2 gây ra (v2 chỉ bọc khóa cho `updateGuest`, `replaceGuestLinks`, `clearGuestLinks`). Nếu hai máy cùng ghi một lúc thì `findLinkRow` có thể lệch dòng giữa lúc tìm và lúc xóa/ghi — dòng này xóa nhầm dòng kia. Cách dùng an toàn hiện tại: chỉ một máy ghi cùng lúc; các action ghi theo từng dòng có duyệt của app mới (updateGuest) đều giữ khóa. Tránh dùng các action này (trang cũ, máy khác) đồng thời với lần ghi chuẩn hóa bên lần đầu sau deploy. Chưa sửa vòng này (ghi nhận theo nhận xét vòng 74).
5. **`updateGuest` yêu cầu `side` là `trai` hoặc `gai`, chặt hơn các action cũ.** Dữ liệu cũ trong Sheet CHƯA kiểm chứng được từ máy em (không có mã khóa, máy em không ra mạng ngoài, không có file sao lưu thật trên máy — chỉ có fixture mẫu 6 khách, toàn 'trai'/'gai'; file nhập của app cũng từ chối khách có bên khác 'trai'/'gai'). An toàn: màn So sánh hiện bên của từng dòng trên Sheet trước khi ghi nên giá trị khác (nếu có) sẽ thấy trước; khi ghi, expected mang đúng giá trị gốc trên Sheet nên không bị 'changed' oan, và lần ghi sẽ chuẩn hóa bên của dòng đó về 'trai'/'gai' theo khách trên máy — không mất dữ liệu. Chỉ khi bên trên máy khác 'trai'/'gai' (app không cho) thì server trả 'invalid' và không ghi gì. TRƯỚC KHI bấm 'Ghi lên Sheet' lần đầu sau deploy, sao lưu tab 'Link mời' bằng tay (nhân đôi tab) — lần ghi sẽ sửa dữ liệu thật trên Sheet.

## KIỂM TRA BẮT BUỘC TRƯỚC KHI ĐẨY LIVE

Link live <https://blvckd2096.github.io/CCMv2/> đã mở được (đẩy v1
04/12, bật Pages 04/12, kiểm chứng byte-identical). Thử tay 04/12
~08:06: bước 1–8, 11–12 đạt; bước 9 làm được từ v3 (màn Tiền, chờ đẩy
v3 mới thử trên iPhone thật), bước 10 bỏ qua (chưa deploy v2). Checklist từng bước xem
`KIEM-TRA-TAY-IPHONE.md` (12 bước: mở app, nhập JSON cũ, thêm/sửa khách,
sao chép link, tạo link mới, xuất PNG, chia sẻ, đánh dấu đã mời, ghi tiền,
đồng bộ Sheet, banner SW, thử cả Safari và biểu tượng màn hình chính).
Thử tay ĐẦU TIÊN (rủi ro cao nhất):

1. Xuất PNG thiệp + font chữ + chia sẻ ảnh trên iPhone thật: rủi ro đã
   biết — `navigator.share` với file trên Safari và html2canvas với font
   web hay lỗi (chữ lệch, font rơi về mặc định). Thử cả Safari lẫn biểu
   tượng màn hình chính.
2. Thử cập nhật service worker thật trên iPhone: đẩy v2, mở lại app từ biểu
   tượng màn hình chính, xem banner 'Có bản mới, bấm để tải lại' có hiện
   không. (Banner mới chỉ kiểm chứng bằng mô phỏng; các em sẽ dùng bản cũ
   nếu cập nhật hỏng.)
3. Thử tải file tự sao lưu trên Safari (chưa kiểm chứng: Safari có thể chặn
   tải file hoặc lưu vào Tệp mà người dùng không để ý).
4. POST getGuestLinks / updateGuest thật lên /exec thật: vòng 63 CHƯA
   kiểm chứng được từ VM (trình duyệt Playwright trên VM không ra được
   mạng ngoài — fetch cả google.com cũng lỗi; xem `ket-qua-v63.txt`).
   Vòng 64 thử lại bằng curl cũng CHƯA kiểm chứng được: /exec trả 302 về
   `script.googleusercontent.com/macros/echo?...`, trang đó trả HTTP 405
   + HTML "Page Not Found" (xem `ket-qua-v64.txt`). Thử lại từ máy có
   mạng hoặc trên iPhone sau khi deploy file nháp, theo thứ tự: duyệt
   file cuối → deploy → thử không key và key sai (kỳ vọng
   `{ok:false, error:'key'}`) → mới thử đồng bộ.
5. Nhập file sao lưu thật của anh.

## Cách đếm số test link (tránh lệch '10' với '11')

- `test-link-moi.py`: **18 test = 1 kiểm tra BASE** (BASE gốc = DT2_BASE)
  **+ 17 trường hợp so link** giống từng ký tự với công cụ cũ (10 cũ +
  7 dạng tên mới vòng 61: dấu cách thừa, tên 1 từ, `&`, `#`, `'`, `"`, `(em)`).
- `test-detect-pronoun.py`: **15 test = 7 trường hợp × 2 kiểm tra**
  (detectPronoun đúng + quan hệ link đúng như dự kiến) **+ 1 kiểm tra
  giải mã `?guest=`** cho lệch (a) 'Gia đình anh Văn Mẫu'.

## Cấu trúc file

- `index.html` — khung 4 tab (thanh điều hướng cố định ở đáy, vòng 67)
  + màn nhập mã + hộp nhập sao lưu + hộp xác nhận + form thêm/sửa khách
  + form thêm/đổi tên nhóm + hộp quản lý nhóm + chi tiết khách ở màn Mời.
- `db.js` — IndexedDB kho riêng `quan-ly-cuoi` v1 (2 store guests/groups).
- `app.js` — `APP_VERSION='v3'`, trình tạo link, nhập JSON, khóa Cài đặt,
  xuất sao lưu, banner cập nhật, trạng thái html2canvas, màn Khách
  (danh sách/tìm/lọc, thêm/sửa/xóa khách, quản lý nhóm, bấm thẻ sang màn
  Mời), màn Mời (danh sách Chưa/Đã mời, chi tiết khách + khách
  trước/sau + sửa nhanh, sao chép link, tạo link mới, xem trước thiệp,
  xuất PNG, chia sẻ ảnh), màn Tiền (vòng 71: tóm tắt tiền mừng theo công
  thức CCM, ghi tiền theo khách, Thu chi, Sổ mình đi mừng, Phong bì
  ngoài danh sách), đồng bộ Sheet (`SHEET_API_URL`, `sheetPost`,
  màn So sánh, ghi từng dòng có duyệt: `syncFromSheet` / `syncToSheet` /
  `syncSetInvited` / `syncAddToSheet` / `syncAddToLocal`).
- `style.css` — biến màu dùng lại từ CCM (trai #477FA5, gái #EE7FA8).
- `version.json` — `{"version":"v3"}` (khớp `APP_VERSION` trong app.js).
- `service-worker.js` — cache `quan-ly-cuoi-v3` (mẫu CCM).
- `manifest.json` — PWA `Quản lý cưới`.
- `vendor/html2canvas.min.js` — html2canvas 1.4.1 (198689 byte).
- `HUONG-DAN.md` — hướng dẫn cho các em dùng (vòng 64, không có màn
  Hướng dẫn trong app).
- `CHUYEN-DOI.md` — kế hoạch chuyển từ trang cũ sang app mới, CHƯA LÀM
  (vòng 64, chỉ chuẩn bị).
- `KIEM-TRA-TAY-IPHONE.md` — checklist 12 bước thử tay trên iPhone khi
  có link live (vòng 65).

## Chạy test

Test ở `~/workspace/qlc-test/`, chạy bằng Playwright (xem README trong đó):

```
PYTHONPATH=$HOME/.local/lib/python3.12/site-packages PLAYWRIGHT_BROWSERS_PATH=$HOME/.cache/ms-playwright python3 test-nhap-json.py
```

Server app mới chạy ở cổng 8141 từ thư mục này.

File server nháp (không deploy): `~/workspace/goals/c-i-ch-ng-m-nh-wedding-guest-app/thiep-backend-apps-script-UPDATEGUEST-v2.gs`
— sao chép nguyên văn BAN-THAT.gs + thêm action updateGuest + LockService
(vòng 64), vòng 65 xác nhận releaseLock + thêm chú thích chống hồi quy
(không sửa logic). **Đây là bản cuối để anh gửi lại cho em duyệt trước
khi deploy.** Bản v1 đã bỏ (v2 thay thế). Thứ tự deploy: duyệt
file cuối → deploy giữ nguyên /exec → 4 bước kiểm chứng cổng khóa (xem mục
'KIỂM CHỨNG CỔNG KHÓA (mã lỗi 'key') TRƯỚC KHI DEPLOY v2') → mới thử đồng bộ trên iPhone;
rollback = deploy lại bản BAN-THAT.gs cũ.
