# Kế hoạch chuyển từ trang cũ sang app Quản lý cưới mới

**CHƯA LÀM — chỉ chuẩn bị.** App mới chưa live. Repo **CCMv2** đã tạo
trên GitHub (04/12, <https://github.com/Blvckd2096/CCMv2>), chưa đẩy
code, Pages chưa bật; link live dự kiến
<https://blvckd2096.github.io/CCMv2/> — **CHƯA kiểm chứng** (chưa mở
được cho tới khi đẩy code + bật Pages). Trang cũ (CCM + thiệp tay) vẫn
đang dùng bình thường. **KHÔNG gắn chuyển hướng bây giờ.**

## Thứ tự thực hiện (khi tới lúc)

1. Repo CCMv2 đã tạo (04/12) — xong.
2. Đẩy app mới lên GitHub (repo CCMv2, nhánh main) + **bật GitHub
   Pages cho repo CCMv2** (Settings → Pages → Deploy from a branch →
   main, /(root)), rồi mở thử link live
   <https://blvckd2096.github.io/CCMv2/> xem có mở được không (tới lúc
   này link mới được coi là đã kiểm chứng).
3. Thử tay trên iPhone thật: thêm khách, tạo link, sao chép link, xuất
   PNG, đồng bộ Sheet, cập nhật service worker.
   **Điều kiện bắt buộc trước khi gắn chuyển hướng (không được bỏ): đã
   thử tay trên iPhone xong cả 3 mục — xuất PNG (chữ không lệch, font
   đúng như thiệp tay), chia sẻ ảnh, và nhập được file JSON sao lưu cũ
   của CCM từ máy thật. Thiếu bất kỳ mục nào thì CHƯA gắn chuyển hướng,
   trang cũ vẫn dùng như cũ.**
4. Chỉ khi app mới đã thử xong mới gắn chuyển hướng ở trang cũ.
5. Sau khi gắn chuyển hướng: mở thử 1 link CCM cũ + 1 link thiệp tay cũ
   + 1 link mời đã gửi khách, kiểm tra tất cả đều tới đúng chỗ.

## Chuyển hướng trang CCM cũ (blvckd2096.github.io/CCM)

CCM cũ là app 8 file (index.html + app.js + db.js + ...). Gắn đoạn sau
ngay sau thẻ `<body>` trong `index.html` của CCM (KHÔNG sửa các file khác):

```html
<script>
  // Chuyển sang app quản lý cưới mới. Giữ lại ?demo=1 để bản thử vẫn mở được.
  // Link live CCMv2 — CHƯA kiểm chứng cho tới khi đẩy code + bật Pages (xem mục 'Thứ tự thực hiện' bước 2).
  var NEW_APP = 'https://blvckd2096.github.io/CCMv2/';
  if (!/[?&]demo=1/.test(location.search)) {
    location.replace(NEW_APP);
  }
</script>
```

Lưu ý: `location.replace` (không để lại trang cũ trong nút Back).
`?demo=1` được giữ lại để bản thử CCM vẫn mở được khi cần đối chiếu.

## Chuyển hướng trang thiệp tay cũ (DT-v2/thiep-tay-sua-ten.html)

Thiệp tay là 1 file trong repo DT-v2. Gắn đoạn sau ngay sau thẻ `<body>`
trong `thiep-tay-sua-ten.html`:

```html
<script>
  // Thiệp tay đã gộp vào app quản lý cưới mới.
  // Link live CCMv2 — CHƯA kiểm chứng cho tới khi đẩy code + bật Pages (xem mục 'Thứ tự thực hiện' bước 2).
  var NEW_APP = 'https://blvckd2096.github.io/CCMv2/';
  location.replace(NEW_APP + '#moi');
</script>
```

`#moi` để app mới mở thẳng tab Mời (nơi tạo thiệp/link).

## Những gì KHÔNG chuyển hướng

- **Trang thiệp mời / trang kỷ niệm DT-v2 (`index.html`)**: KHÔNG chuyển
  hướng. Link mời đã gửi khách (`DT-v2/?guest=...`) phải mở được mãi mãi,
  trỏ về đúng trang thiệp/kỷ niệm cũ.
- **Trang Duyệt lời chúc (`duyet.html`)**: giữ nguyên, không chuyển.

## Dữ liệu cũ

- Danh sách khách: nhập bằng file sao lưu JSON từ CCM cũ (mục Cài đặt →
  Nhập sao lưu). Không đọc trực tiếp kho IndexedDB của CCM cũ (khác
  origin nên trình duyệt không cho đọc chéo).
- Danh sách trên Sheet: đồng bộ bằng màn So sánh trong Cài đặt (vòng 63),
  ghi từng dòng có duyệt. Tiền mừng chỉ ở trên máy, không lên Sheet.

## Lùi lại nếu có sự cố

- Gỡ 2 đoạn script chuyển hướng khỏi CCM và thiệp tay rồi đẩy lại là
  trang cũ chạy lại như trước. App mới và trang cũ dùng kho dữ liệu
  riêng nên không ảnh hưởng lẫn nhau.
- Link mời đã gửi khách không bị ảnh hưởng trong mọi trường hợp (vẫn trỏ
  về DT-v2).
