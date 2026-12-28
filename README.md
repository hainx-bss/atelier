# Phối — Tủ đồ nam

Mở model.html để thử 81 tổ hợp trên mannequin nam. Hình vẽ minh họa màu sắc và dáng tổng thể. Ưu tiên duyệt bố cục này trước khi triển khai.

Mở index.html trực tiếp trong trình duyệt. Mockup dùng ảnh mẫu tạo bằng AI. Thử chọn đồ, đổi bộ, chỉnh áo, tải ảnh và lưu bộ trong phiên. Dùng ảnh nền trắng để xem rõ. Ba bảng màu mẫu đổi thứ tự theo sở thích. Thêm đồ mới sẽ đưa bộ hiện tại vào danh sách bảng màu. Tải lại trang sẽ xóa dữ liệu phiên.

## Kế hoạch sau khi duyệt

1. Chốt giao diện trên điện thoại và máy tính, kiểu xem trải phẳng, nhóm đồ nam và thao tác mặc. Xác nhận có cần hình người mặc ở phiên bản sau.
2. Tách giao diện thành React + TypeScript với Vite. Tổ chức src/wardrobe, src/outfits, src/colors, src/storage và tests. Dùng IndexedDB cho dữ liệu cá nhân trên thiết bị. Thêm xuất và nhập bản sao lưu.
3. Tủ đồ. Thêm, sửa, xóa, tìm theo loại, màu, mùa, dịp và phong cách. Chuẩn hóa ảnh, cho chỉnh vùng cắt và màu chính. Mỗi Item có ID, tên, ảnh, loại, màu, nhãn và trạng thái sẵn dùng.
4. Phối đồ. Outfit lưu danh sách ID theo lớp, vị trí, tỷ lệ và cách mặc từng món. Hỗ trợ áo trong, áo khoác, quần, giày, thắt lưng, đồng hồ. Dùng ảnh biến thể hoặc mặt nạ để sơ vin, xắn tay, mở cúc và xắn gấu. Kiểm tra món bị xóa trước khi mở bộ đã lưu.
5. Gợi ý. Preference lưu màu yêu thích, màu tránh, phong cách và dịp. Tạo tổ hợp từ món sẵn dùng, lọc theo dịp và màu tránh, chấm điểm theo màu thích, độ tương phản và nhóm màu trung tính. Hiển thị lý do, cho khóa một món và đổi phần còn lại. Khi thiếu món, đề xuất bộ một phần.
6. Kiểm thử và phát hành. Kiểm tra tủ trống, ảnh lỗi, lưu qua lần tải lại, chỉnh độc lập từng bộ, gợi ý chỉ dùng đồ có sẵn, bàn phím và màn hình 360px. Chạy kiểm tra kiểu, test và build trên GitHub Actions. Triển khai bản tĩnh sau nghiệm thu.

## Mở rộng ưu tiên

- Theo dõi đồ đang giặt và lịch mặc để tránh lặp bộ.
- Gói đồ theo chuyến đi bằng các món dùng chung nhiều bộ.
- Thống kê món ít mặc và gợi ý phối lại.
- Đồng bộ nhiều thiết bị và xem trên mẫu người nam khi có nhu cầu.
