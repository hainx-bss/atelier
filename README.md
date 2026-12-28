# Phối — Tủ đồ nam

Mở index.html trong trình duyệt. model.html chuyển đến màn hình chính. flat.html giữ bản thử nghiệm trải phẳng riêng.

Chọn áo, quần, giày và áo khoác. Thêm món theo kiểu và màu. Chọn màu yêu thích để xem ba bộ gợi ý. Bấm bảng màu để mặc thử. Lưu bộ để mở lại cùng cách mặc. Tủ đồ dùng localStorage trên trình duyệt hiện tại. Dữ liệu phụ thuộc vào quyền lưu của trình duyệt khi mở file trực tiếp.

Hình vẽ dùng dáng mẫu theo loại đồ. Gợi ý xét tối đa sáu món gần màu yêu thích mỗi nhóm, ưu tiên bộ có ít màu nổi. Áo khoác che tay sơ mi nên tùy chọn xắn tay hiện khi bỏ áo khoác.

## Lộ trình

1. Kiểm tra trên điện thoại, bàn phím và trình duyệt khác nhau. Tách phần vẽ, lưu và gợi ý thành module có kiểm thử.
2. Thêm sửa, xóa, tìm kiếm và lọc theo dịp, mùa, phong cách. Chuyển sang ID ổn định và IndexedDB để lưu ảnh. Kiểm tra bộ tham chiếu món đã xóa. Hỗ trợ sao lưu và khôi phục.
3. Thêm kiểu dáng, độ rộng, chiều dài, phụ kiện và điều chỉnh từng lớp. Cho phép chọn ảnh tham khảo khi thêm đồ.
4. Thêm màu tránh, khóa món, lọc theo dịp, giải thích gợi ý và xử lý tủ thiếu món.
5. Kiểm tra lưu qua lần tải lại, lỗi ảnh, tủ trống, màn hình 360px và thao tác bàn phím. Chạy kiểm thử tự động trên GitHub Actions trước khi phát hành bản tĩnh.
6. Mở rộng lịch mặc, trạng thái đang giặt, gợi ý hành lý, thống kê món ít mặc và đồng bộ thiết bị.
