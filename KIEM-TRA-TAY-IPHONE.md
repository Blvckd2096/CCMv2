# Kiểm tra tay trên iPhone (khi đã có link live)

Link live: <https://blvckd2096.github.io/CCMv2/> (đã đẩy code v1 04/12,
Pages đã bật, đã kiểm chứng mở được + giống hệt file đã đẩy).

Chạy từng bước theo thứ tự, trên iPhone thật. Đợt này làm bước 1-8,
11-12; **bỏ qua bước 9** (màn Tiền làm xong ở v3, chờ đẩy v3 lên Pages
mới thử được) và **bước 10** (chưa deploy file server v2). Mỗi bước ghi: làm gì, kỳ vọng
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

## Bước 9 — Ghi tiền mừng (CHỈ SAU khi đẩy v3 lên Pages)

- Làm: mở tab Tiền. Xem tóm tắt: Tổng tiền mừng đã nhận, Đã ghi/Chưa
  ghi tiền, Tổng thu/chi/dự kiến chi, Còn lại, Sổ mình đi mừng.
- Làm: bấm một khách trong 'Ghi tiền theo khách', nhập tiền mừng (vd
  500000), chọn 'Mình đi mừng', Lưu. Kỳ vọng: thẻ khách hiện số tiền,
  tóm tắt đổi theo (Tổng tiền đã nhận tăng, số Chưa ghi giảm 1).
- Làm: lọc 'Chưa ghi' — kỳ vọng chỉ còn khách chưa ghi tiền; lọc 'Đã
  ghi' — kỳ vọng chỉ còn khách đã ghi tiền.
- Làm: thêm 1 dòng Thu chi (loại Chi, vd 200000), 1 lượt Sổ mình đi
  mừng (vd 500000), 1 phong bì ngoài danh sách (vd 400000). Kỳ vọng:
  Tổng chi và Còn lại đổi theo; Sổ mình đi mừng KHÔNG làm tăng Tổng
  tiền đã nhận; phong bì ngoài làm tăng Tổng tiền đã nhận.
- Làm: đóng app rồi mở lại. Kỳ vọng: tiền vừa ghi vẫn còn đủ.
- Nếu sai: ghi rõ mục nào sai, số nào lệch, có mất sau khi mở lại không.

## Bước 10 — Đồng bộ Sheet (CHỈ SAU khi deploy v2 + 4 bước needKey đã đạt)

- TRƯỚC KHI bấm 'Ghi lên Sheet' lần đầu: sao lưu tab 'Link mời' bằng
  tay (nhân đôi tab trong Google Sheets), vì lần ghi sẽ sửa dữ liệu thật
  trên Sheet (vd chuẩn hóa bên về 'trai'/'gai'). Server v2 cũng được
  thiết kế để tự sao lưu tab cùng ngày trước mỗi lần ghi, nhưng CHƯA
  kiểm chứng được (server chưa deploy) — đừng dựa vào nó, cứ sao lưu tay.
- Trong lúc bấm ghi, đừng dùng trang cũ hay máy khác ghi Sheet cùng lúc.
- Làm: Cài đặt → Đồng bộ Sheet → So sánh với Sheet, thử 1 dòng 'Ghi
  lên Sheet' (khách giả) rồi 1 dòng 'Lấy từ Sheet'.
- Kỳ vọng: màn So sánh hiện đúng các dòng khác nhau; bấm từng dòng thì
  chỉ dòng đó đổi; sai mã thì báo rõ, không ghi gì.
- Màn So sánh phải hiện rõ từng chỗ khác TRƯỚC nút 'Ghi lên Sheet' (ví
  dụ dòng 'Bên: máy "Nhà trai" / Sheet "Nhà gái"' nếu bên khác nhau) —
  kiểm tra thấy dòng đó rồi mới bấm ghi; nếu có dòng bên lạ thì màn phải
  hiện nguyên văn giá trị trên Sheet.
- Thử bên lạ thật: trên Sheet, sửa ô Bên của 1 dòng (CHỈ dùng khách
  giả, không dùng khách thật) thành 'khac', rồi So sánh lại trên iPhone — dòng đó phải hiện
  'khac (không phải trai/gái)' (từ v3; bản live v2 hiện 'Nhà gái' theo
  hành vi cũ — đúng với v2, không phải lỗi mới). Sau đó bấm 'Ghi lên Sheet' cho dòng đó
  để đưa bên về lại 'trai'/'gai' (hoặc sửa lại ô Bên trên Sheet bằng tay).
- Nếu sai: ghi rõ bước nào lỗi, chữ báo lỗi hiện ra là gì.
- **Chưa deploy v2 hoặc chưa xong 4 bước kiểm chứng needKey thì BỎ QUA
  bước này, không thử.** Đã deploy v2 + 4 bước đạt ngày 04/12 ~15:41 — làm được bước này.

Chi tiết từng bước (04/12, sau khi deploy v2 + 4 bước needKey đạt):

A. Chuẩn bị — làm trước khi bấm ghi lần đầu
1. Sao lưu tay tab 'Link mời': mở Google Sheets trên laptop → chuột
   phải tab 'Link mời' → Duplicate. Kiểm tra đã có tab copy rồi mới làm
   tiếp. (Sao lưu tự động của server CHƯA kiểm chứng — đừng dựa vào nó.)
2. Trên iPhone, mở app CCMv2 → Cài đặt → nhập mã quản lý, tick 'Nhớ
   mã' (máy của anh) → Lưu. Nếu đã nhập từ trước thì bỏ qua.
3. Trong lúc bấm ghi, đừng dùng trang cũ (thiệp tay/CCM cũ) hay máy
   khác ghi Sheet cùng lúc.

B. Tạo khách giả (làm 1 lần)
4. Tab Khách → thêm khách mới: tên 'Khách Giả' (tên giả bất kỳ, KHÔNG
   dùng tên khách thật), bên Nhà trai, nhóm bất kỳ, chưa mời.
5. Cài đặt → Đồng bộ Sheet → bấm 'So sánh với Sheet' → tìm dòng khách
   giả trong mục 'chỉ có trên máy' → bấm 'Thêm lên Sheet'. Kỳ vọng:
   khách giả xuất hiện trên Sheet.

C. Thử ghi + lấy bình thường
6. Sửa tên khách giả trên máy (vd thêm số 2) → So sánh lại → màn So
   sánh phải hiện rõ chỗ khác TRƯỚC nút 'Ghi lên Sheet' (vd 'Tên: máy
   ... / Sheet ...') → bấm 'Ghi lên Sheet' cho dòng đó. Kỳ vọng: chỉ
   dòng đó đổi trên Sheet, các dòng khác không đổi.
7. Sửa 1 ô trên Sheet cho khách giả (vd đổi tên trên Sheet) → So sánh
   lại → bấm 'Lấy từ Sheet' cho dòng đó. Kỳ vọng: tên trên máy đổi theo
   Sheet.
8. Thử sai mã: nhập mã sai trong Cài đặt → bấm So sánh → phải báo lỗi
   rõ ràng, không ghi gì lên Sheet. Xong nhập lại mã đúng.

D. Thử bên lạ 'khac' (CHỈ khách giả, không dùng khách thật)
9. Trên Sheet: sửa ô Bên của dòng khách giả thành 'khac' (chỉ sửa dòng
   khách giả).
10. Trên iPhone: So sánh lại → LƯU Ý THEO PHIÊN BẢN: bản live v2 CHƯA
    có fix hiển thị bên lạ (vòng 76, chỉ có ở v3) nên dòng khách giả sẽ
    hiện Sheet 'Nhà gái' (hành vi cũ) — ĐÚNG với v2, không phải lỗi mới;
    từ v3 trở đi mới phải hiện 'khac (không phải trai/gái)'. Kiểm tra
    thấy dòng khách giả trong mục 'Khác nhau' rồi mới bấm ghi.
11. Bấm 'Ghi lên Sheet' cho dòng đó. Kỳ vọng: server nhận và ô Bên trên
    Sheet trở về 'trai' (app gửi bên 'trai' từ máy, không gửi 'khac').
    Nếu hiện lỗi 'invalid' thì dừng, chụp ảnh gửi em.
12. Dọn dẹp: xóa dòng khách giả trên Sheet bằng tay + xóa khách giả
    trong app, để dữ liệu thật sạch.

E. Nếu sai ở bước nào: ghi rõ bước số mấy, chữ báo lỗi hiện ra là gì,
chụp ảnh màn hình gửi em, kèm theo mở app bằng Safari hay biểu tượng
màn hình chính.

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

## Bước 13 — Tên trên thiệp (CHỈ SAU khi đẩy v3 lên Pages)

- Làm (CHỈ dùng khách giả): ở tab Mời, bấm nút **Sửa tên trên thiệp**
  trên thẻ khách giả, gõ tên ngắn (ví dụ tên đã lưu "Khách Giả lái xe"
  thì gõ "Khách Giả"), bấm **Lưu tên trên thiệp**.
- Kỳ vọng: thẻ khách vẫn hiện tên đã lưu đầy đủ (để nhận diện), kèm
  dòng "Tên trên thiệp: …" với tên ngắn; link mời và khung xem trước
  thiệp dùng tên ngắn, không còn chữ gợi nhớ.
- Làm: sang tab Khách, mở form sửa khách giả đó (bấm ⋯ rồi **Sửa**).
- Kỳ vọng: form hiện dòng nhắc "Tên trên thiệp đang là …, không đổi
  theo." — sửa tên khách trong form KHÔNG làm đổi tên trên thiệp.
- Làm: mở hộp **Sửa tên trên thiệp** lại, xóa trắng ô nhập rồi bấm Lưu.
- Kỳ vọng: dòng "Tên trên thiệp" biến mất, link và thiệp trở về tên
  khách đã lưu đầy đủ.
- **Lưu ý:** tên trên thiệp chỉ lưu trên máy này, không lên Sheet —
  đổi máy hoặc xóa dữ liệu trình duyệt là mất tên riêng (xem HUONG-DAN.md
  mục "Tên trên thiệp"); file sao lưu JSON thì có giữ tên riêng.

---

**Nhắc lại: chụp ảnh màn hình mỗi bước lỗi gửi cho em, kèm theo bước
số mấy và mở bằng Safari hay biểu tượng màn hình chính.**
