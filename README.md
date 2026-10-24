# Mô phỏng A* và BFS trên bản đồ 20 × 20

Ứng dụng web dùng lưới 20 × 20, di chuyển bốn hướng, mỗi bước có chi phí 1. A* dùng khoảng cách Manhattan; BFS dùng hàng đợi. Hai thuật toán trả về `found`, `path`, `cost`, `expanded_count` và `trace`.

## Chạy bằng trình duyệt

- Mở `index.html` để vẽ vật cản, đặt S/G và xem hoạt ảnh A* hoặc BFS.
- Mở `tests/browser.html` để xem 7 ca kiểm thử cố định. Trang này chỉ kiểm tra mã, không thay đổi ứng dụng chính.
- Trong `index.html`, kéo xuống phần **So sánh A* và BFS**, chọn bản đồ hiện tại hoặc bốn bản đồ chuẩn, đặt số lần chạy, rồi nhấn **Chạy so sánh**. Trang hiển thị bảng và biểu đồ số ô mở rộng/thời gian; nhấn **Tải CSV** để lấy dữ liệu cho báo cáo.

Các trang chạy trực tiếp bằng Chrome, không cần cài Node.js. Giữ các tệp trong đúng cấu trúc thư mục vì HTML tải các tệp `.js` theo đường dẫn tương đối.

## Ý nghĩa các tệp

- `grid.js`: tạo và kiểm tra bản đồ, tìm ô kề, tạo bản đồ mẫu/ngẫu nhiên.
- `pathfinding.js`: cài đặt A* và BFS. Tham số thứ tư `recordTrace` mặc định là `true` để phục vụ hoạt ảnh. Khi so sánh, `false` bỏ việc ghi lịch sử hoạt ảnh.
- `index.html`: sửa bản đồ, chạy A* hoặc BFS từng lượt, xem hoạt ảnh, bảng đo và biểu đồ so sánh.
- `comparison.js`: tạo bốn bản đồ cố định, chạy và đo A*/BFS, xuất dữ liệu CSV.
- `tests/`: kiểm tra kết quả thuật toán và phép so sánh.

## Cách đọc kết quả so sánh

`cost` là số bước ngắn nhất; `expanded_count` là số ô thuật toán đã lấy ra xử lý, tính cả đích. Thời gian `average_ms` là tổng thời gian tìm đường chia cho số lần chạy. Mỗi thuật toán chạy trên **cùng bản đồ, cùng S/G và cùng số lần lặp**. CSV chứa thêm tọa độ S/G, số vật cản và ma trận 0/1 để xác định đầy đủ bản đồ đã đo. Phép đo không gồm vẽ hoạt ảnh; thời gian có thể thay đổi theo máy và trình duyệt. Không kết luận A* luôn nhanh hơn BFS chỉ từ một lần chạy.

## Bước 6: kiểm tra và trình diễn dự án

Các tệp cần ở đúng cấu trúc thư mục như trong dự án. Khi bàn giao cho thành viên khác, gửi cả thư mục; các trang HTML nạp JavaScript theo đường dẫn tương đối.

1. Mở `tests/browser.html` trong Chrome. Kết quả mong đợi là **7/7 ca đạt**.
2. Mở `index.html`. Trên bản đồ mẫu ban đầu, chạy A* rồi BFS. Cả hai cần tìm đường có chi phí 38 bước; hoạt ảnh và số ô mở rộng được hiển thị riêng cho mỗi lần chạy.
3. Kéo xuống **So sánh A* và BFS**, chọn **Bản đồ đang hiển thị**, nhập số lần chạy (ví dụ 100), rồi chọn **Chạy so sánh**. Bảng có 2 dòng và biểu đồ so sánh số ô mở rộng cùng thời gian trung bình.
4. Chọn **Bốn bản đồ chuẩn** rồi chạy lại. Bảng có 8 dòng; phần mô tả cho biết đặc điểm của bốn bản đồ và biểu đồ được chia theo từng bản đồ.
5. Chọn **Tải CSV**. Tệp có kết quả, số lần lặp, S/G, số vật cản và ma trận bản đồ. Có thể mở CSV bằng Excel để làm bảng báo cáo.

Để trình bày, giải thích `cost` là số bước của đường tìm được, `expanded_count` là số ô đã lấy ra xử lý, còn `average_ms` là thời gian tìm đường trung bình, không tính hoạt ảnh. Dùng cùng một bản đồ và nhiều lần chạy để so sánh; thời gian phụ thuộc máy và trình duyệt.

Ứng dụng và kiểm thử trình duyệt không yêu cầu cài Node.js. Node.js chỉ cần nếu muốn chạy thêm các tệp kiểm thử `.cjs` từ terminal.

