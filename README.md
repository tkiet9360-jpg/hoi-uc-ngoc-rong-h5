# Hồi Ức Ngọc Rồng H5 — Safari Offline

Đây là bản H5 tái triển khai bằng HTML/CSS/JavaScript, hướng tới iPhone Safari và chơi offline sau lần tải đầu tiên. Đây chưa phải bản Unity PC được chuyển đổi nguyên trạng.

## Chạy trên iPhone
1. Mở trang HTTPS bằng Safari và đợi tải xong.
2. Chọn Chia sẻ → Thêm vào Màn hình chính.
3. Mở lại khi online ít nhất một lần để Service Worker lưu các tệp.
4. Sau đó có thể thử mở khi ngắt mạng. Tiến trình được lưu trên trình duyệt của thiết bị.

## Điều khiển
- ◀ / ▶ hoặc phím mũi tên: di chuyển.
- ĐÁNH / Space: đánh thường; đánh liên tiếp tạo combo.
- ✦ KI / K: kỹ năng tiêu hao KI.
- NÉ / Shift: lướt né, có thời gian tránh sát thương và hồi chiêu.
- LƯU GAME: lưu thủ công; tự lưu định kỳ.

## Đã triển khai trong H5
- Nhân vật chính pixel-art được ghép từ tài nguyên đã đưa vào assets/hunr/hero-full.webp.
- Có sprite phụ trợ trong assets/hunr/hunr-sprites.webp, sprite đối thủ assets/characters/rival.webp.
- Năm khu vực có màu cảnh, núi, mây, cây và chi tiết nền khác nhau.
- Đối thủ áp sát và phản công; thanh HP quái; đòn đánh, combo, chưởng KI, né, hiệu ứng va chạm.
- HP/KI/EXP, lên cấp, vàng, đậu thần, hồi sinh, nhiệm vụ hạ đối thủ và lưu tiến trình localStorage.
- Giao diện co giãn cho màn hình điện thoại; Service Worker cache phiên bản v8.

## Giới hạn còn lại
- Chưa có đầy đủ sprite sheet và hoạt ảnh chạy/đứng/đánh/chết của tất cả nhân vật và quái.
- Bản đồ hiện là cảnh H5 tự dựng, chưa phải bản đồ gốc PC.
- Chưa có toàn bộ hệ thống nhiệm vụ, NPC, hội thoại, trang bị, kỹ năng và âm thanh gốc.
- Chưa thể nhập save PC save.mv.db hoặc chạy trực tiếp server.jar trong Safari.
- Muốn tái tạo sát PC cần tiếp tục trích xuất và phân loại toàn bộ tài nguyên gốc cùng việc viết lại logic Unity sang JavaScript. ZIP tài nguyên ảnh riêng không thay thế được mã nguồn Unity.
