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
2. **Tạo link mời** — Vào tab **Mời**, bấm tên khách (hoặc nút **Xem trước
   thiệp** trên thẻ khách) để xem trước thiệp, bấm **Sao chép link** rồi
   gửi link qua Zalo/Messenger cho khách.
   - Link gửi đi mở ra đúng trang thiệp cưới (trang cũ, không đổi).
   - Link đã gửi rồi thì ĐỪNG sửa tên khách. Nếu lỡ sửa tên, app hiện
     nút **Tạo link mới** — bấm thì link cũ vẫn mở được nhưng hiện tên cũ,
     link mới hiện tên mới. Gửi lại link mới cho khách.
   - Muốn thiệp hiện tên ngắn gọn hơn tên đã lưu (ví dụ tên đã lưu là
     "A Long lái xe" chỉ để nhận diện, thiệp chỉ hiện "A Long") thì bấm
     nút **Sửa tên trên thiệp** trên thẻ khách — xem mục "Tên trên thiệp"
     dưới đây.
3. **Đánh dấu đã mời** — Sau khi gửi link, bấm nút **Chưa mời** trên thẻ
   khách để đổi thành **Đã mời ✓**. Làm vậy để biết ai đã gửi, ai chưa.
4. **Ghi tiền mừng** — Vào tab **Tiền**, chọn khách, nhập số tiền khách
   mừng. Tab Tiền có 5 mục: tóm tắt (tổng nhận, đã ghi/chưa ghi, còn
   lại), ghi tiền theo khách, thu chi, sổ mình đi mừng, phong bì ngoài.
   Tiền chỉ lưu trên máy này, không đưa lên mạng.

## Tên trên thiệp (tên riêng cho thiệp)

- Tên khách đã lưu có thể kèm chữ gợi nhớ để nhận diện (ví dụ "A Long
  lái xe") — chữ gợi nhớ đó chỉ để nhận diện trong app, không lên thiệp.
- Muốn thiệp và link mời hiện tên khác (ví dụ chỉ "A Long") thì bấm nút
  **Sửa tên trên thiệp** trên thẻ khách ở tab **Mời**, gõ tên muốn hiện
  trên thiệp rồi bấm **Lưu tên trên thiệp**. Tên khách đã lưu KHÔNG đổi;
  thẻ khách vẫn hiện tên đã lưu để nhận diện, kèm dòng "Tên trên thiệp: …".
- Sửa tên khách trong tab **Khách** không làm đổi tên trên thiệp. Nếu
  khách đó có tên trên thiệp riêng, form sửa sẽ hiện dòng nhắc "Tên trên
  thiệp đang là …, không đổi theo" — muốn đổi thì bấm nút **Sửa tên trên
  thiệp** ở tab **Mời**.
- **Tên trên thiệp chỉ lưu trên máy này, không lên Sheet.** Đổi máy khác
  hoặc xóa dữ liệu trình duyệt là mất tên riêng — lúc đó thiệp lại hiện
  tên khách đã lưu. Muốn giữ thì xuất file sao lưu JSON (xem mục "Sao lưu
  trước khi làm gì lớn") rồi nhập lại trên máy mới — file sao lưu có giữ
  tên trên thiệp. Trên Sheet, cột "Tên" vẫn là tên khách đã lưu, cột
  "Tên gốc" là tên trong link đã gửi (tức tên trên thiệp lúc gửi).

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
- Nếu máy báo "Máy chủ đang tạm khóa vì thử sai mã nhiều lần — đợi 15
  phút rồi bấm Thử lại" thì chỉ cần đợi 15 phút rồi gõ lại mã đúng — mã
  đúng luôn mở được, không bị khóa. Nếu gõ nhầm mã trong lúc máy đang
  khóa thì sẽ thấy câu này thay vì câu mã sai; cứ đợi hết 15 phút rồi gõ
  lại mã đúng.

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
