# Phối — Tủ đồ nam

Mở index.html trong trình duyệt. model.html chuyển đến màn hình chính. flat.html giữ bản thử nghiệm trải phẳng riêng.

Chọn một trong bốn nhóm đang mặc để mở phần tương ứng trong tủ. Chọn Tất cả trong bộ lọc để xem toàn bộ tủ. Thêm món theo kiểu và màu. Chọn màu yêu thích để xem ba bộ gợi ý. Bấm bảng màu để mặc thử. Lưu bộ để mở lại cùng cách mặc. Tủ đồ dùng localStorage trên trình duyệt hiện tại. Dữ liệu phụ thuộc vào quyền lưu của trình duyệt khi mở file trực tiếp.

Mô hình 3D dùng dáng mẫu theo loại đồ. Cần trình duyệt hỗ trợ WebGL 2. Kéo ngang hoặc dùng phím trái, phải khi chọn khung xem. Hai nút Chính diện và Mặt sau đặt góc nhìn. Ảnh PNG giữ góc hiện tại và nền trong suốt. Gợi ý xét tối đa tám món gần màu yêu thích mỗi nhóm, ưu tiên màu trung tính và bộ đa dạng. Áo khoác che tay sơ mi nên tùy chọn xắn tay hiện khi bỏ áo khoác.

## Quản lý tủ đồ

Thêm hoặc sửa món bằng tên, kiểu và màu. Chọn nhanh một trong tám màu hoặc dùng bộ chọn màu. Tìm kiếm, lọc theo nhóm và đánh dấu yêu thích bằng nút tim. Giữ ít nhất một áo, quần và đôi giày. Khi xóa món, hộp thoại thông báo số bộ đã lưu sẽ bị xóa cùng món đó. Thay đổi tên và màu được áp dụng cho các bộ đã lưu.

Mở Gợi ý phối màu để chọn màu nhanh và khóa nhóm đồ. Các mục được khóa giữ nguyên khi đổi bộ và thử gợi ý. Chọn lại món đang mặc giữ nguyên cách mặc. Bấm Tải ảnh để lưu hình mannequin dạng PNG. Dữ liệu phoi-v1 được chuyển sang phoi-v2 khi mở trang.

Xem [hướng dẫn giao diện](STYLE-GUIDE.md), [hệ thống thiết kế](DESIGN.md) và [bảng mẫu](opendesigner/overview.html).

## Kết xuất 3D

mannequin.js tạo lưới từ các tiết diện theo chiều cao. Vật liệu vải dùng màu sRGB từ tủ đồ, độ nhám cao và vân dệt tạo bằng bản đồ pháp tuyến. Đây là mô hình tĩnh, không mô phỏng chuyển động vải. Three.js 0.188.0 được đóng gói cục bộ trong vendor/three.js để mở qua file://. Giấy phép MIT nằm trong vendor/THREE-LICENSE.txt.

## Kiểm tra giao diện

Trên điện thoại cao từ 680 px, khung xem và thanh lưu bộ nằm ngoài vùng cuộn của tủ. Kiểm tra bằng Chrome ở chiều rộng 320, 360, 390, 768, 1024 và 1440 px. Khi đổi món, kiểm tra lần lượt áo thun, sơ mi, áo khoác mở và đóng, xắn tay, sơ vin và xắn gấu ở góc trước, bên và sau. Kiểm tra cả thao tác chọn lại món, khóa món khi đổi bộ và chuyển tiêu điểm bằng Tab.

## Lộ trình

1. Kiểm tra trên điện thoại, bàn phím và trình duyệt khác nhau. Tách phần vẽ, lưu và gợi ý thành module có kiểm thử.
2. Thêm lọc theo dịp, mùa, phong cách. Chuyển sang ID ổn định và IndexedDB để lưu ảnh. Kiểm tra bộ tham chiếu món đã xóa. Hỗ trợ sao lưu và khôi phục.
3. Thêm kiểu dáng, độ rộng, chiều dài, phụ kiện và điều chỉnh từng lớp. Cho phép chọn ảnh tham khảo khi thêm đồ.
4. Thêm màu tránh, lọc theo dịp và xử lý tủ thiếu món.
5. Kiểm tra lưu qua lần tải lại, lỗi ảnh, tủ trống, màn hình 360px và thao tác bàn phím. Chạy kiểm thử tự động trên GitHub Actions trước khi phát hành bản tĩnh.
6. Mở rộng lịch mặc, trạng thái đang giặt, gợi ý hành lý, thống kê món ít mặc và đồng bộ thiết bị.
