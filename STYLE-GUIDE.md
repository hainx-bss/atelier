# Phối — Hướng dẫn giao diện

## Ý chính

Phòng thử đồ: mannequin và năm ô đang mặc (Áo, Lớp giữa, Quần, Giày, Áo khoác) luôn hiện, mọi thứ khác là dãy quần áo bên cạnh. Giao diện trầm, quần áo mang màu. Xanh lá chỉ dành cho hành động chính, mục đang chọn và viền focus.

## Nguồn giá trị

OpenDesigner quản lý token trong opendesigner/tokens/. Thêm giá trị bằng `engine.py set ... --why`, rồi `engine.py build`. CSS chỉ dùng biến `--ds-*`. Ngoại lệ: màu quần áo là dữ liệu, đặt bằng script và giữ nguyên ở cả hai chủ đề.

| Vai trò | Biến |
| --- | --- |
| Nền, lớp nổi, lớp chìm, hộp thoại | --ds-color-surface-base, -raised, -sunken, -overlay |
| Chữ chính, chữ phụ | --ds-color-text-primary, -secondary |
| Hành động chính | --ds-color-bg-action-primary, --ds-color-text-on-action |
| Đang chọn | --ds-color-bg-accent-subtle, --ds-color-border-focus, --ds-color-text-accent |
| Xóa, lỗi | --ds-color-text-danger, --ds-color-bg-danger-subtle |

Chữ system-ui: nội dung 14 px, ô nhập trên điện thoại 16 px, tiêu đề 19 và 25 px. Câu viết thường, có dấu, động từ ngắn.

## Hình khối

Nút và ô nhập bo 12 px, mục trong menu 8 px, thẻ và hộp thoại 16 px, chip và segmented bo tròn hết. Phân lớp bằng viền, không bóng đổ, không gradient, không kính mờ, không thẻ lồng thẻ, không vạch màu một bên.

## Điều khiển (css/ui.css)

CSS của từng trang chỉ sắp xếp các lớp này, không vẽ lại.

| Lớp | Dùng cho |
| --- | --- |
| .btn, --primary, --quiet, --danger, --icon | Nút. Mỗi vùng một nút chính |
| .segmented | Chọn một trong vài mục (tab, góc nhìn) |
| .chips > .chip[aria-pressed] | Lọc, chọn kiểu phối |
| .toggle-chip | Bật tắt cách mặc (nút aria-pressed hoặc nhãn bọc hộp kiểm) |
| .check | Hộp kiểm kèm nhãn |
| .field, .select | Ô nhập, tìm kiếm, danh sách chọn |
| .swatch | Chấm màu trang phục |
| .menu | Menu popover (sửa, xóa) |
| .sheet | Hộp thoại, trên điện thoại trượt từ dưới |
| .notice | Thông báo ngắn, có thể kèm một nút |
| .empty, .visually-hidden | Trạng thái trống, chữ cho trình đọc màn hình |

Danh sách chọn dùng `appearance: base-select` để tạo popup bo tròn, có dấu chọn và cuộn (Chrome, Edge). Trình duyệt khác dùng popup gốc với ô đóng giống hệt. Thanh trượt, hộp kiểm và ô màu cùng một kiểu.

Trạng thái lấy từ aria-pressed, :checked, :disabled. Vùng chạm tối thiểu 44 px. Viền focus 2 px. Chuyển động 100 đến 250 ms. Khi người dùng chọn giảm chuyển động thì bỏ phần trượt, chỉ còn đổi màu.

## Năm ô và hàng phối lớp

Thứ tự trên màn hình luôn là Áo, Lớp giữa, Quần, Giày, Áo khoác (`groupOrder`); chỉ số lưu trong dữ liệu không đổi. Trên điện thoại năm ô xếp sát để vừa khung ghim, chip nhóm xếp hai hàng ba cột. Kiểu phối lớp là một hàng cuộn ngang, mỗi thẻ là hình mannequin kèm tên ngắn, trạng thái đang mặc lấy từ aria-pressed.

## Icon

icons.js, hàm `icon(tên)`: nét 1.5 trên lưới 20 px, theo màu chữ, ẩn với trình đọc màn hình. Bộ icon tự vẽ cho dự án, không dùng nguồn ngoài. Không dùng emoji hay ký tự thay icon. Nút chỉ có icon phải có aria-label.

## Tương phản đã đo

Chữ đạt tối thiểu 4.5:1 ở cả sáng và tối (thấp nhất 4.84:1 ở chữ trên nút chính chủ đề tối). Viền ô nhập đạt trên 3:1. Viền nút thường thấp hơn 3:1, nút nhận ra bằng nhãn. Chữ bị tắt không tính theo WCAG.

## Kiểm tra

320, 390, 820, 1440 px, sáng và tối, bàn phím, chế độ tương phản cao, tủ ít món, dữ liệu cũ.
