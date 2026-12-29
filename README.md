# Phối — Tủ đồ nam

Mở index.html trong trình duyệt. Không cần cài đặt hay build. model.html chuyển đến màn hình chính, flat.html giữ bản thử nghiệm trải phẳng riêng.


## Kiểm thử và phát hành

Cần Node và Google Chrome: `npm ci`, rồi `npm test`. GitHub Actions (.github/workflows/site.yml) chạy các kiểm thử này trên mỗi pull request và mỗi lần đẩy lên main. Khi repo public, main đạt kiểm thử thì được đưa lên GitHub Pages.

## Màn hình

Mannequin và năm ô đang mặc (Áo, Lớp giữa, Quần, Giày, Áo khoác) luôn nằm trên màn hình. Phần còn lại là ba tab: Tủ của tôi, Kho mẫu, Gợi ý màu. Chạm món nào thì mannequin mặc ngay.

- Từ 1100 px: khung mặc đứng yên bên trái (mannequin, cạnh đó là các ô và phần chỉnh), lưới đồ ba cột bên phải.
- Từ 761 đến 1099 px: mannequin nằm trên các ô, lưới hai cột.
- Từ 760 px trở xuống: khung mặc ở trên, đồ cuộn bên dưới. Phần chỉnh của một ô mở thành bảng trượt từ dưới lên.

## Lớp giữa

Lớp giữa mặc ngoài áo, dưới áo khoác: áo len cổ tròn, len cổ V, cardigan, gile len, len khóa kéo, sơ mi khoác. Mặc định không mặc, có nút Bỏ lớp giữa. Áo len cổ lọ vẫn thuộc nhóm Áo vì là lớp trong.

Trong Kho mẫu, chọn nhóm Lớp giữa để thấy hàng Kiểu phối lớp (sáu cách phối sẵn). Chạm một kiểu để thử cả áo và lớp giữa cùng lúc; quần, giày, áo khoác và các ô đang khóa giữ nguyên, có Hoàn tác.

## Ô đang mặc

Chạm một ô để chọn: phần chỉnh bên cạnh áp dụng cho món đó, tab Tủ của tôi và Kho mẫu lọc theo loại đồ đó. Phần chỉnh gồm cách mặc (sơ vin, xắn tay, xắn gấu, cài nút cho cardigan và sơ mi khoác, đóng áo khoác). Xắn tay chỉ hiện khi không có lớp giữa có tay hay áo khoác che, phom (độ rộng và chiều dài, năm mức) và họa tiết cho món đang thử.

Món đang thử có nhãn Đang thử, nút Thêm vào tủ (hoặc Mặc từ tủ) và Bỏ thử. Nút khóa giữ món đó khi đổi bộ hoặc áp dụng gợi ý.

## Thêm đồ

- Từ kho mẫu: chạm hình hoặc ô màu để thử, nút +N mở hết màu. Thêm vào tủ giữ nguyên tab và các món đang thử khác, thông báo có nút Hoàn tác. Kho có 31 kiểu, 46 màu, 642 tổ hợp, bảy họa tiết (Trơn, Sọc dọc, Sọc ngang, Kẻ ô, Caro nhỏ, Caro lớn, Xương cá).
- Tự thêm món: chọn kiểu bằng ô hình, chọn màu bằng ô màu hoặc màu riêng, chọn họa tiết, xem trước món đồ. Tên được gợi ý sẵn.

Trong tủ: tim để đánh dấu yêu thích, nút ba chấm để sửa hoặc xóa. Tủ giữ ít nhất một áo, một quần và một đôi giày. Xóa món cũng xóa các bộ đã lưu có món đó, hộp xác nhận nêu số bộ.

## Gợi ý màu

- Bộ đồ từ tủ: chọn một món (ví dụ áo khoác xanh) thì mọi bộ đều giữ món đó và ghép phần còn lại từ đồ trong tủ. Món đang thử từ kho mẫu cũng dùng được. Hiện 12 bộ, Xem thêm tới 60. Bỏ dấu Giữ để xem mọi bộ.
- Từng món: các món trong tủ hợp với bộ đang mặc, hợp nhất đứng trước, rồi tới Màu nên thêm vào tủ (tối đa 12 màu của kiểu đang mặc, dấu móc áo là màu đã có).
- Chạm vào gợi ý thì các gợi ý khác đứng yên, mục đang mặc được đánh dấu. Khung có kích thước cố định nên trang không nhảy (kiểm trong tests/colors-test.cjs).
- Kiểu phối (Tất cả, Trung tính, Cùng tông, Tương phản) và màu bạn thích. Màu gần màu bạn thích được xếp lên trước.

### Luật màu (suggestions.js, tính trên OKLCH)

- Trung tính: trắng, xám, đen, navy, xanh denim, be đến nâu. Đi được với mọi màu.
- Cùng tông: hai màu cùng sắc phải chênh độ sáng, nếu gần bằng nhau thì không gợi ý.
- Tối đa hai món nổi (màu mạnh hoặc có họa tiết).
- Ưu tiên áo và quần sáng tối khác nhau, giày và áo khoác trung tính.
- Có lớp giữa thì quần được so với lớp giữa, lớp giữa so với áo bên trong, áo khoác so với lớp giữa.
- Trên áo len cổ lọ chỉ gợi ý cardigan hoặc sơ mi khoác.
- Bộ gợi ý xét tối đa 20 000 tổ hợp, tủ lớn thì mỗi ô chỉ lấy một phần món.

Đây là quy tắc phối phổ biến, không phải điểm chấm khách quan.

## Lưu trữ

Lưu bộ giữ cả món đang thử, cách mặc, phom và họa tiết, không thêm gì vào tủ. Đã lưu hiện từng bộ bằng hình mannequin, có Mặc và Xóa. Dữ liệu nằm trong localStorage (khóa phoi-v2, tự chuyển từ phoi-v1) của trình duyệt đang dùng. Tủ lưu trước khi có lớp giữa được giữ nguyên, thêm hai món lớp giữa mẫu và không mặc sẵn.

Tải ảnh lưu PNG nền trong suốt theo góc đang xem. Mannequin vẽ 2D, các mức phom là tỷ lệ minh họa, không phải số đo may mặc.

## Cấu trúc

| Tệp | Nội dung |
| --- | --- |
| index.html | Khung trang |
| css/ui.css | Nền tảng và mọi điều khiển dùng chung |
| css/look.css, css/wardrobe.css, css/colors.css | Bố cục khung mặc, tủ đồ, gợi ý màu |
| icons.js | Bộ icon |
| mannequin.js | Vẽ mannequin và trang phục trên Canvas |
| suggestions.js | Luật màu và tab Gợi ý màu |
| catalog.js, fabric-picker.js | Kho mẫu, bộ chọn họa tiết |
| closet.js | Dữ liệu, tủ đồ, kho mẫu, form thêm món |
| look.js | Ô đang mặc, phần chỉnh, bộ đã lưu |

Thứ tự nạp: icons, mannequin, suggestions, dữ liệu trong index.html, catalog, fabric-picker, closet, look.

Xem [hướng dẫn giao diện](STYLE-GUIDE.md), [hệ thống thiết kế](DESIGN.md) và [bảng mẫu](opendesigner/overview.html).

## Kiểm thử

Bộ kiểm thử Playwright nằm trong thư mục work/ cạnh outputs/, ngoài kho git. Chạy `node work/run-all.cjs` (cần Chrome).

## Lộ trình

1. Kiểm tra trên điện thoại thật, Safari và Firefox.
2. Lọc theo dịp, mùa, phong cách. ID ổn định và IndexedDB để lưu ảnh. Sao lưu, khôi phục.
3. Phụ kiện, ảnh tham khảo khi thêm đồ, màu cần tránh.
