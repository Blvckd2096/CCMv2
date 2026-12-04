# Hướng dẫn dùng app Quản lý cưới (cho các em)

App này quản lý toàn bộ khách mời đám cưới: từ thêm khách, tạo link mời,
đánh dấu đã mời, tới ghi tiền mừng. Chỉ dùng trên máy của nhà mình, không
cần tài khoản.

## Luồng làm việc (theo thứ tự)

1. **Thêm khách** — Vào tab **Khách**, bấm **Thêm khách**. Gõ tên khách,
   chọn bên Nhà trai / Nhà gái và nhóm (Bạn bè, Họ hàng...). Tên gõ đúng
   như trên thiệp mời. Xưng hô (Anh/Chị/Thầy...) chọn trong danh sách.
   - Khách là vợ chồng đi chung 1 thiệp thì gõ tên dạng
     "Anh X - Chị Y" (app tự làm link "Gia đình anh X chị Y").
   - Thêm xong thì khách nằm trong danh sách, chưa mời.
2. **Tạo link mời** — Vào tab **Mời**, bấm tên khách để xem trước thiệp,
   bấm **Sao chép link** rồi gửi link qua Zalo/Messenger cho khách.
   - Link gửi đi mở ra đúng trang thiệp cưới (trang cũ, không đổi).
   - Link đã gửi rồi thì ĐỪNG sửa tên khách. Nếu lỡ sửa tên, app hiện
     nút **Tạo link mới** — bấm thì link cũ vẫn mở được nhưng hiện tên cũ,
     link mới hiện tên mới. Gửi lại link mới cho khách.
3. **Đánh dấu đã mời** — Sau khi gửi link, bấm nút **Chưa mời** trên thẻ
   khách để đổi thành **Đã mời ✓**. Làm vậy để biết ai đã gửi, ai chưa.
4. **Ghi tiền mừng** — Vào tab **Tiền** (sẽ làm ở vòng sau), chọn khách,
   nhập số tiền khách mừng. Tiền chỉ lưu trên máy này, không đưa lên mạng.

## Mã khóa quản lý

- Mở tab **Cài đặt** lần đầu sẽ hỏi mã khóa. Nhập mã anh Đăng đưa, bấm
  **Vào Cài đặt**. Mã này mở Cài đặt và cho phép đồng bộ danh sách lên
  Sheet (bảng online chung).
- **Máy dùng chung nhiều người thì KHÔNG tick "Nhớ mã".** Không tick thì
  đóng app là mã mất, lần sau nhập lại. Tick thì mã lưu trên máy đó.
- **Không chia sẻ mã cho ai khác**, không chụp màn hình mã gửi đi. Mã lộ
  thì người khác ghi được vào danh sách chung — lúc đó báo anh Đăng để
  đổi mã mới.
- Bấm **Quên mã trên máy này** khi không muốn máy đó nhớ mã nữa (chỉ xóa
  trên máy đó, mã vẫn còn dùng được ở máy khác).

## Sao lưu trước khi làm gì lớn

- Trước khi nhập file sao lưu, xóa nhiều khách, hay đồng bộ Sheet lần
  đầu: vào **Cài đặt → Sao lưu JSON → Xuất sao lưu (JSON)** để tải file
  về máy. File này chứa toàn bộ khách + tiền. Giữ file cẩn thận, đừng
  gửi cho người ngoài (trong file có tên khách và tiền mừng).
- Lỡ làm sai thì vào Cài đặt, bấm **Nhập sao lưu (JSON)** rồi chọn file
  đã tải để khôi phục.

## Đồng bộ Sheet (bảng online chung) — tùy chọn

- App vẫn đủ dùng khi không đồng bộ. Đồng bộ chỉ để danh sách trên máy
  khớp với bảng online chung.
- Vào **Cài đặt → Đồng bộ Sheet → So sánh với Sheet**. App hiện các
  dòng khác nhau, **mỗi dòng bấm riêng, không ghi hàng loạt**:
  "Lấy từ Sheet" (lấy giá trị trên bảng về máy) hoặc "Ghi lên Sheet"
  (đẩy giá trị trên máy lên bảng). Không chắc thì hỏi anh Đăng trước khi bấm.
- **Tiền mừng không bao giờ lên Sheet.** Màn đồng bộ chỉ có tên, xưng hô,
  bên, nhóm, trạng thái đã mời — không có tiền.
- **Kiểm chứng mã khóa trước khi deploy:** phần này anh Đăng làm trên
  laptop (xem README, mục "KIỂM CHỨNG needKey TRƯỚC KHI DEPLOY v2") —
  không phải việc của các em.

## Những điều không được làm

- Không xóa khách đã mời khi chưa hỏi anh Đăng (xóa là mất cả tiền đã ghi).
- Không đổi tên nhóm thành tên có chứa ` > ` (app sẽ từ chối).
- Không sửa ngày/giờ/địa điểm trên thiệp trong code — muốn đổi thì báo
  anh Đăng (chỗ sửa nằm trong file của app, sẽ đưa vào Cài đặt sau).
- Link mời đã gửi cho khách vẫn mở được bình thường, kể cả sau khi app
  mới thay app cũ.
