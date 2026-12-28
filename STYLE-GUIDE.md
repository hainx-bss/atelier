# Phối — Hướng dẫn giao diện

## Mục tiêu

Người dùng nhìn thấy màu, lớp áo và tỷ lệ cả bộ trước khi chọn từng món. Mở ở góc chính diện. Mannequin 2D có mặt giản lược và bóng dưới chân. Chọn Chính diện hoặc Mặt sau để đổi góc nhìn. Màu gốc của trang phục lấy từ mã sRGB trong tủ. Các lớp sáng tối tạo khối cho vải và nếp gấp. Ô màu bên cạnh tên món giữ nguyên giá trị gốc. Họa tiết vải vẽ đè lên màu gốc, dưới đường may và túi. Đường may, cổ áo, gấu và đế giày giúp phân biệt kiểu dáng. Mỗi món có năm mức rộng và năm mức dài.

## Nguồn giá trị

OpenDesigner quản lý giao diện trong opendesigner/tokens/. Chạy engine.py build sau khi cập nhật bằng engine.py set. Trang nhập opendesigner/build/css/tokens.css trước app.css. DESIGN.md mô tả hệ thống và overview.html cho xem các mẫu. Dùng biến ngữ nghĩa để giao diện thích ứng sáng và tối. Đọc màu món từ dữ liệu, giữ nguyên khi đổi chủ đề.

| Vai trò | Biến CSS |
| --- | --- |
| Nền, lớp nổi, hộp thoại | --ds-color-surface-base, --ds-color-surface-raised, --ds-color-surface-overlay |
| Chữ, chú thích | --ds-color-text-primary, --ds-color-text-secondary |
| Hành động chính | --ds-color-bg-action-primary, --ds-color-text-on-action |
| Món đang mặc | --ds-color-bg-accent-subtle, --ds-color-border-focus |
| Cảnh báo, xóa | --ds-color-text-danger |
| Logo, tiêu đề, nhóm | --ds-text-headline-sm, --ds-text-title-lg, --ds-text-title-md |
| Nội dung, ghi chú | --ds-text-body-md, --ds-text-body-sm |

Dùng system-ui, thân chữ 14 px, tiêu đề nhóm 19 px, tiêu đề trang 25 px và thương hiệu 33 px. Chữ nhập liệu và hành động chính 16 px. Dùng độ đậm 400 cho nội dung, 600 cho tiêu đề và hành động chính. Khoảng cách theo thang 4, 8, 12, 16, 24, 48 px. Bo góc 8 px cho nút, 16 px cho hộp thoại và 20 px cho khung xem.

## Bố cục và trạng thái

- Trên 960 px, chia khung xem và công cụ theo tỷ lệ 5:7. Giữ khung xem trong tầm mắt khi cuộn. Tủ có ba cột.
- Từ 761 đến 960 px, dùng hai cột cho tủ. Từ 760 px trở xuống, xếp khung xem trên công cụ. Từ 680 px chiều cao, cho phần công cụ cuộn độc lập để giữ mannequin trong tầm nhìn.
- Bốn nút nhóm hiển thị màu món đang mặc. Bấm nút để mở nhóm tương ứng. Mỗi ô có hình minh họa, tên và mẫu màu. Món tự thêm dùng cùng đường cắt với hình trên mannequin. Nút góc nhìn dùng aria-pressed và nền xanh đậm để chỉ mặt đang xem. Viền xanh và aria-pressed cho món đang mặc. Nút tim đánh dấu yêu thích. Dùng nhãn chữ cho sửa và xóa. Khi lọc trống, hiện thông báo ngay tại tủ.
- Dùng vùng chạm tối thiểu 44 px cho nút và nhãn bao quanh hộp kiểm. Giữ viền bàn phím rõ và nhãn cho điều khiển. Hộp thoại dùng dialog, hỗ trợ Escape. Khi xóa, nêu số bộ bị ảnh hưởng trước khi xác nhận.
- Ưu tiên một nút chính mỗi vùng. Dùng động từ ngắn, tiếng Việt có dấu. Tránh chuyển động tự phát.
- Bảng màu quần áo gồm trắng, kem, be, xám, đen, navy, rêu và nâu. Các màu này là dữ liệu trang phục, độc lập với màu giao diện.

## Thử đồ và họa tiết

- Khung Đang thử nằm trên bộ lọc: số món, mỗi món một dòng gồm hình, tên đầy đủ, Thêm vào tủ hoặc Mặc từ tủ, Bỏ; phía trên có Lưu bộ và Bỏ thử tất cả. Dòng của món đang chọn dùng aria-pressed và viền xanh.
- Chỉ có một bộ chọn họa tiết, mỗi nút gồm mẫu dệt và tên. Nhãn nêu đích: "Họa tiết · tên món" hoặc "Họa tiết cho món tiếp theo".
- Hình trên thẻ phải trùng với thứ sẽ mặc khi chạm.
- Không cắt ngắn tên ghép màu và họa tiết. Cho tên xuống dòng.
- Sau khi thêm, bỏ hoặc chọn bằng bàn phím, giữ tiêu điểm ở điều khiển tương ứng.

## Kiểm tra

Chạy kiểm tra ở 360, 390, 768 và 1440 px. Xem cả hai chủ đề, phóng to chữ, thử tên dài, bàn phím, lọc trống và khôi phục dữ liệu. Đối chiếu ảnh trước và sau. Kiểm tra lại chiều ngang và vùng chạm sau mỗi thay đổi.
