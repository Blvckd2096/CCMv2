# Kiểm tra tay trên iPhone (khi đã có link live)

Link live: <https://blvckd2096.github.io/CCMv2/> (đã đẩy code v1 04/12,
Pages đã bật, đã kiểm chứng mở được + giống hệt file đã đẩy).

Chạy từng bước theo thứ tự, trên iPhone thật. Đợt này làm bước 1-8,
11-12; **bỏ qua bước 9** (màn Tiền chưa làm, chưa ghi được tiền mới) và
**bước 10** (chưa deploy file server v2). Mỗi bước ghi: làm gì, kỳ vọng
thấy gì, nếu sai thì báo lại cái gì. **Chụp ảnh màn hình mỗi bước lỗi
gửi cho em.**

## Bước 1 — Mở app lần đầu

- Làm: mở link live <https://blvckd2096.github.io/CCMv2/> bằng Safari.
- Kỳ vọng: 4 tab hiện đủ (Khách / Mời / Tiền / Cài đặt), không trắng
  trang, không báo lỗi.
- Nếu sai: chụp ảnh màn hình + ghi rõ mở bằng Safari hay biểu tượng màn
  hình chính.

## Bước 2 — Nhập JSON sao lưu cũ của CCM từ máy thật

- Làm: vào Cài đặt → Nhập sao lưu (JSON), chọn file sao lưu CCM cũ đã
  xuất từ máy thật.
- Kỳ vọng: số khách khớp với CCM cũ, số tiền trên từng thẻ khách ở tab
  Khách khớp với CCM cũ (chưa có màn tổng kết — màn Tiền chưa làm),
  không mất khách, không trùng khách.
- Nếu sai: ghi rõ số khách trên CCM cũ, số khách app mới hiện, tên 1-2
  khách bị thiếu/trùng (không gửi file sao lưu cho em).

## Bước 3 — Thêm/sửa 1 khách giả

- Làm: tab Khách → Thêm khách, gõ tên giả (ví dụ "Anh Văn Mẫu"), chọn
  bên + nhóm, lưu. Rồi bấm sửa, đổi tên thành "Anh Văn Mẫu 2", lưu.
- Kỳ vọng: khách mới hiện trong danh sách đúng bên/nhóm; sửa xong tên
  đổi ngay, không lỗi.
- Nếu sai: chụp ảnh màn hình đoạn báo lỗi (nếu có).

## Bước 4 — Sao chép link

- Làm: tab Mời → bấm tên khách giả → **Sao chép link**, rồi dán thử
  vào Ghi chú.
- Kỳ vọng: dán ra đủ 1 link dạng `https://blvckd2096.github.io/DT-v2/
  ?guest=...`, bấm vào link thì mở đúng trang thiệp với đúng tên khách.
- Nếu sai: ghi rõ bấm Sao chép có hiện chữ "Đã sao chép" không, dán ra
  được gì (trống / thiếu đoạn / link sai tên).

## Bước 5 — Tạo link mới cho khách đã đổi tên

- Làm: đổi tên khách giả đã mời (tab Khách → sửa tên), sang tab Mời,
  bấm **Tạo link mới** (nếu hiện), sao chép link mới.
- Kỳ vọng: nút chỉ hiện khi tên đã đổi; link mới mở thiệp với tên mới,
  link cũ vẫn mở được với tên cũ.
- Nếu sai: ghi rõ nút có hiện không, link mới hiện tên nào.

## Bước 6 — Xem trước thiệp + xuất PNG

- Làm: tab Mời → bấm tên khách → xem trước thiệp → **Tải ảnh thiệp
  (PNG)**, chờ xong, xem ảnh.
- Kỳ vọng: chữ không lệch, font đúng như thiệp tay (tên viết tay, số
  kiểu cũ), nền đúng màu, đủ 2 mặt (tiệc + lễ).
- Nếu sai: chụp ảnh PNG lỗi gửi cho em (chữ lệch chỗ nào, font rơi về
  chữ thường hay không).

## Bước 7 — Chia sẻ ảnh PNG

- Làm: sau khi xuất PNG, bấm nút **Chia sẻ** (nếu có), chọn gửi qua
  Zalo/Messenger hoặc Lưu hình ảnh.
- Kỳ vọng: menu chia sẻ của iPhone hiện ra, gửi/lưu được ảnh.
- Nếu sai: ghi rõ bấm Chia sẻ thì hiện gì (không hiện gì / báo lỗi /
  chỉ hiện "nhấn giữ ảnh").

## Bước 8 — Đánh dấu đã mời

- Làm: tab Mời (hoặc tab Khách) → chạm 1 lần nút **Chưa mời** của khách
  giả.
- Kỳ vọng: đổi thành **Đã mời ✓** ngay, số lượng mục Chưa mời/Đã mời
  đổi theo.
- Nếu sai: ghi rõ chạm rồi có đổi không, có cần chạm 2 lần không.

## Bước 9 — Ghi tiền mừng (BỎ QUA đợt này)

- **Chưa chạy được:** màn Tiền chưa làm (tab Tiền còn trống 'Chưa có —
  sẽ làm ở vòng sau'), chưa ghi được tiền mới. Tiền đã có trong file sao
  lưu thì kiểm tra ở bước 2 (số tiền hiện trên thẻ khách). Ghi tiền mới
  chờ vòng làm màn Tiền.

## Bước 10 — Đồng bộ Sheet (CHỈ SAU khi deploy v2 + 4 bước needKey đã đạt)

- Làm: Cài đặt → Đồng bộ Sheet → So sánh với Sheet, thử 1 dòng 'Ghi
  lên Sheet' (khách giả) rồi 1 dòng 'Lấy từ Sheet'.
- Kỳ vọng: màn So sánh hiện đúng các dòng khác nhau; bấm từng dòng thì
  chỉ dòng đó đổi; sai mã thì báo rõ, không ghi gì.
- Nếu sai: ghi rõ bước nào lỗi, chữ báo lỗi hiện ra là gì.
- **Chưa deploy v2 hoặc chưa xong 4 bước kiểm chứng needKey thì BỎ QUA
  bước này, không thử.**

## Bước 11 — Banner cập nhật (nếu có bản mới)

- Làm: khi có bản app mới, tắt app hẳn rồi mở lại từ biểu tượng màn
  hình chính.
- Kỳ vọng: banner 'Có bản mới, bấm để tải lại' hiện (nếu có bản mới);
  bấm thì app tải lại bản mới.
- Đợt này chưa có bản mới (v1 là bản đầu) nên bước này ghi 'chưa thử
  được banner', thử sau khi có bản mới.

## Bước 12 — Thử cả 2 cách mở

- Làm: chạy lại nhanh bước 1, 4, 6 một lần bằng **Safari** và một lần
  bằng **biểu tượng màn hình chính** (thêm vào màn hình chính rồi mở
  từ biểu tượng).
- Kỳ vọng: ghi rõ từng bước đã thử bằng cách nào; kết quả của 2 cách có
  thể khác nhau (đặc biệt sao chép link, chia sẻ, banner cập nhật).
- **Không suy rộng:** chỉ kết luận "đã thử bằng Safari" cho đúng cách đã
  thử, không nói "đã thử trên iPhone" chung chung khi chỉ thử 1 cách.

---

**Nhắc lại: chụp ảnh màn hình mỗi bước lỗi gửi cho em, kèm theo bước
số mấy và mở bằng Safari hay biểu tượng màn hình chính.**
