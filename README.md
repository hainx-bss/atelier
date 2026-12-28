# Phối — Tủ đồ nam

Mở index.html trong trình duyệt. model.html chuyển đến màn hình chính. flat.html giữ bản thử nghiệm trải phẳng riêng.

Chọn một trong bốn nhóm đang mặc để mở phần tương ứng trong tủ. Chọn Tất cả trong bộ lọc để xem toàn bộ tủ. Thêm món theo kiểu, màu và họa tiết. Chọn màu yêu thích để xem ba bộ gợi ý. Bấm bảng màu để mặc thử. Lưu bộ để mở lại cùng cách mặc, phom và họa tiết. Tủ đồ dùng localStorage trên trình duyệt hiện tại. Dữ liệu phụ thuộc vào quyền lưu của trình duyệt khi mở file trực tiếp.

Mannequin 2D hiển thị chính diện và mặt sau. Ảnh PNG giữ góc hiện tại và nền trong suốt. Gợi ý xét tối đa tám món gần màu yêu thích mỗi nhóm, ưu tiên màu trung tính và bộ đa dạng. Áo khoác che tay sơ mi nên tùy chọn xắn tay hiện khi bỏ áo khoác.

## Kho mẫu

Kho mẫu có 25 kiểu, 46 màu và 505 tổ hợp kiểu và màu. Mỗi tổ hợp chọn được một trong bảy họa tiết: Trơn, Sọc dọc, Sọc ngang, Kẻ ô, Caro nhỏ, Caro lớn và Xương cá. Tìm kiếm hỗ trợ tiếng Việt không dấu. Lọc theo nhóm, kiểu dáng và họ màu. Chỉ những món trong Tủ của tôi được dùng để gợi ý phối đồ.

## Thử nhiều món

Chạm hình hoặc ô màu để thử trên mannequin. Có thể thử cùng lúc một món cho mỗi nhóm áo, quần, giày và áo khoác; món thử sau thay món cùng nhóm. Món đang thử được giữ khi thử món khác, lọc, chuyển giữa Tủ của tôi và Kho mẫu hoặc tải lại trang. Chọn một món trong tủ chỉ thay món đang thử cùng nhóm.

Khung Đang thử liệt kê từng món. Thêm vào tủ (hoặc Mặc từ tủ khi đã có món cùng kiểu, màu và họa tiết) chuyển riêng món đó, không đổi tab và giữ các món còn lại. Bỏ gỡ một món, Bỏ thử tất cả gỡ hết. Lưu bộ lưu cả món đang thử cùng món đang mặc mà không thêm gì vào tủ.

## Họa tiết

Bộ chọn họa tiết luôn ghi rõ đang áp dụng cho món nào. Khi có món đang thử được chọn, nhãn là "Họa tiết · tên món" và đổi họa tiết chỉ đổi món đó. Chạm một dòng trong khung Đang thử để chọn lại món. Khi chưa chọn món nào, nhãn là "Họa tiết cho món tiếp theo" và lựa chọn áp dụng cho thẻ được chạm tiếp theo. Thẻ áp dụng đúng họa tiết đang hiện trên hình của nó: thẻ cùng nhóm với món đang chọn theo bộ chọn, thẻ nhóm khác theo họa tiết đang thử của nhóm đó, nếu chưa thử thì trơn.

## Quản lý tủ đồ

Thêm hoặc sửa món bằng tên, kiểu, màu và họa tiết. Chọn nhanh một trong tám màu hoặc dùng bộ chọn màu. Tìm kiếm, lọc theo nhóm và đánh dấu yêu thích bằng nút tim. Giữ ít nhất một áo, quần và đôi giày. Khi xóa món, hộp thoại thông báo số bộ đã lưu sẽ bị xóa cùng món đó. Thay đổi tên và màu được áp dụng cho các bộ đã lưu.

Mở Gợi ý phối màu để chọn màu nhanh và khóa nhóm đồ. Các mục được khóa giữ nguyên khi đổi bộ và thử gợi ý. Chọn lại món đang mặc giữ nguyên cách mặc. Bấm Tải ảnh để lưu hình mannequin dạng PNG. Dữ liệu phoi-v1 được chuyển sang phoi-v2 khi mở trang.

Xem [hướng dẫn giao diện](STYLE-GUIDE.md), [hệ thống thiết kế](DESIGN.md) và [bảng mẫu](opendesigner/overview.html).

## Chỉnh phom

Chọn nhóm đang mặc, mở Chỉnh phom và điều chỉnh độ rộng, chiều dài theo năm mức. Về phom chuẩn đặt lại cả hai mức. Khi sơ vin, bỏ sơ vin để xem chiều dài áo. Với giày, chiều dài thay đổi phần mũi ở góc trước. Mỗi món nhớ phom gần nhất. Bộ đã lưu giữ thông số tại thời điểm lưu.

Ngoài áo thun cổ tròn, cổ V, dài tay, polo và áo len, có sơ mi cổ bẻ, Oxford, cổ trụ và ngắn tay. Các kiểu quần gồm âu, chino, jeans, ống rộng và short. Giày gồm sneaker, loafer, sneaker cổ cao và boot. Áo khoác gồm denim, bomber, áo dài thân, Harrington, blouson, áo gió và blazer. Dùng Sửa để đổi kiểu trong cùng nhóm.

mannequin.js vẽ các lớp trên Canvas 2D bằng tọa độ chung cho vai, cạp, gấu và cổ chân. Các mức là tỷ lệ minh họa, không phải số đo may mặc.

## Kiểm tra giao diện

Trên điện thoại cao từ 680 px, khung xem và thanh lưu bộ nằm ngoài vùng cuộn của tủ. Kiểm tra bằng Chrome ở chiều rộng 320, 360, 390, 768, 1024 và 1440 px. Khi đổi món, kiểm tra lần lượt áo thun, sơ mi, áo khoác mở và đóng, xắn tay, sơ vin và xắn gấu ở góc trước và sau. Kiểm tra cả thao tác chọn lại món, khóa món khi đổi bộ và chuyển tiêu điểm bằng Tab.

## Kiểm thử tự động

Bộ kiểm thử Playwright nằm trong thư mục work/ cạnh outputs/, ngoài kho git. Chạy `node work/run-all.cjs` (cần Chrome).

## Lộ trình

1. Kiểm tra trên điện thoại, bàn phím và trình duyệt khác nhau. Tách phần vẽ, lưu và gợi ý thành module nhỏ hơn.
2. Thêm lọc theo dịp, mùa, phong cách. Chuyển sang ID ổn định và IndexedDB để lưu ảnh. Kiểm tra bộ tham chiếu món đã xóa. Hỗ trợ sao lưu và khôi phục.
3. Thêm phụ kiện và điều chỉnh từng lớp. Cho phép chọn ảnh tham khảo khi thêm đồ.
4. Thêm màu tránh, lọc theo dịp và xử lý tủ thiếu món.
5. Kiểm tra lưu qua lần tải lại, lỗi ảnh, tủ trống, màn hình 360px và thao tác bàn phím. Chạy kiểm thử tự động trên GitHub Actions trước khi phát hành bản tĩnh.
6. Mở rộng lịch mặc, trạng thái đang giặt, gợi ý hành lý, thống kê món ít mặc và đồng bộ thiết bị.
