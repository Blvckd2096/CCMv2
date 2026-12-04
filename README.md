# Quản lý cưới — app quản trị mới (gộp CCM + thiệp tay + tạo link)

Bản thử vòng 65 — vòng rà + chuẩn bị thử tay, không thêm tính năng
mới. Chưa đẩy live. Repo CCMv2 đã tạo 04/12
(<https://github.com/Blvckd2096/CCMv2>), chưa đẩy code, Pages chưa bật;
link live dự kiến <https://blvckd2096.github.io/CCMv2/> (CHƯA kiểm
chứng). Chỉ chạy bằng server cục bộ để test.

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
  Kiểm tra bằng node --check.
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

1. **CHƯA chống dò mã — HOÃN, không bỏ.** Server không giới hạn số
   lần sai mã: ai có địa chỉ /exec cũng thử được không giới hạn số lần.
   Quyết định vòng 65: làm ở vòng sau khi có link live (chống dò mã cần
   thử trên server thật: đếm số lần sai mã, khóa tạm sau nhiều lần sai —
   không thử được bằng mock một cách đáng tin). Tới lúc đó: đếm số lần
   sai mã, khóa tạm sau nhiều lần sai. Giảm rủi ro lúc này bằng mã dài,
   ngẫu nhiên (tối thiểu 12 ký tự, server + client đều kiểm tra; nên đặt
   16 ký tự trở lên, trộn chữ hoa, chữ thường và số), không chia sẻ mã, lộ
   mã thì xoay MANAGER_KEYS. **Rủi ro này CŨNG CÓ ở server BAN-THAT đang
   chạy** (mọi action ghi + getGuestLinks đều chỉ dựa vào hàm needKey), không
   phải mới do file nháp updateGuest gây ra.
2. **Sao lưu tab cùng ngày chỉ là trước lần ghi gần nhất.** Mỗi lần ghi
   lên Sheet, tab sao lưu cùng ngày bị thay bằng trạng thái mới nhất
   TRƯỚC lần ghi đó. Chỉ khôi phục được trạng thái trước lần ghi gần
   nhất, KHÔNG phải trạng thái đầu ngày. Muốn giữ bản đầu ngày thì tự
   sao chép tab 'Link mời' sang tab mới trước khi làm việc trong ngày.
   Cách ghi mới (file server v2): sao chép toàn bộ sang tab tạm 'Sao lưu
   tạm' trước, đọc lại tab tạm kiểm tra nhẹ đủ số dòng (chỉ là kiểm tra
   nhẹ — tab tạm là bản copyTo của chính tab gốc nên gần như luôn bằng
   nhau, KHÔNG chứng minh ghi thành công), rồi mới xóa tab cũ cùng ngày
   và đổi tên tab tạm — nên ghi lỗi giữa chừng không làm mất bản cũ.
   Mọi action gọi backupLinksTab (updateGuest, replaceGuestLinks,
   clearGuestLinks) đều giữ khóa script nên 2 lệnh đồng thời không giẫm
   lên tab tạm 'Sao lưu tạm' và không trùng tên khi đổi tên tab trong
   cùng một giây (khóa chỉ serializes trong cùng project 'DnT-v2' — nếu
   2 project Apps Script khác nhau cùng ghi một Sheet thì vẫn giẫm nhau,
   nhưng "chỉ project 'DnT-v2' ghi Sheet này" là GIẢ ĐỊNH chưa kiểm chứng
   — em không xem được các project Apps Script khác của anh; anh xác nhận
   giúp có project nào khác ghi Sheet này không). Giới hạn còn lại:
   nếu lỗi đúng lúc xóa tab cũ / đổi tên (sau khi tab tạm đã ghi xong)
   thì bản sao lưu nằm ở tab tên 'Sao lưu tạm' — tìm lại theo tên đó.
3. **Cổng khóa (mã lỗi 'key') chưa kiểm chứng trên /exec thật** (xem mục vòng 64
   trên đây). Thứ tự deploy: duyệt file cuối → deploy → thử không key và
   key sai → mới thử đồng bộ trên iPhone. Nếu server cho qua khi không có
   mã hoặc sai mã thì DỪNG, không dùng đồng bộ.

## KIỂM TRA BẮT BUỘC TRƯỚC KHI ĐẨY LIVE

Link live <https://blvckd2096.github.io/CCMv2/> đã mở được (đẩy v1
04/12, bật Pages 04/12, kiểm chứng byte-identical). Thử tay 04/12
~08:06: bước 1–8, 11–12 đạt; bước 9 bỏ qua (màn Tiền chưa làm), bước 10
bỏ qua (chưa deploy v2). Checklist từng bước xem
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
- `app.js` — `APP_VERSION='v2'`, trình tạo link, nhập JSON, khóa Cài đặt,
  xuất sao lưu, banner cập nhật, trạng thái html2canvas, màn Khách
  (danh sách/tìm/lọc, thêm/sửa/xóa khách, quản lý nhóm, bấm thẻ sang màn
  Mời), màn Mời (danh sách Chưa/Đã mời, chi tiết khách + khách
  trước/sau + sửa nhanh, sao chép link, tạo link mới, xem trước thiệp,
  xuất PNG, chia sẻ ảnh), đồng bộ Sheet (`SHEET_API_URL`, `sheetPost`,
  màn So sánh, ghi từng dòng có duyệt: `syncFromSheet` / `syncToSheet` /
  `syncSetInvited` / `syncAddToSheet` / `syncAddToLocal`).
- `style.css` — biến màu dùng lại từ CCM (trai #477FA5, gái #EE7FA8).
- `version.json` — `{"version":"v2"}` (khớp `APP_VERSION` trong app.js).
- `service-worker.js` — cache `quan-ly-cuoi-v2` (mẫu CCM).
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
