# Hồi Ức Ngọc Rồng H5 — Prototype Safari

Bản thử nghiệm H5 độc lập, có lưu tiến trình bằng localStorage và cache PWA qua Service Worker.

## Chạy thử
- Mở GitHub Pages qua HTTPS trên Safari.
- Đợi trang tải xong lần đầu để Service Worker cache tài nguyên.
- Chọn Chia sẻ → Thêm vào Màn hình chính.
- Sau khi cache xong, có thể mở lại khi offline.

## Điều khiển
- ◀ / ▶: di chuyển
- ĐÁNH: tấn công thường
- ✦ KI: kỹ năng tiêu hao KI
- LƯU GAME: lưu thủ công; game cũng tự lưu định kỳ.

## Giới hạn
Đây là prototype viết lại bằng HTML/CSS/JavaScript, **không phải bản chuyển đổi hoàn chỉnh của game Unity PC**. Chưa có đồ họa/hoạt ảnh/map gốc, chưa đọc được save.mv.db và chưa tích hợp server.jar. Save chỉ nằm trên trình duyệt/thiết bị hiện tại.

## Công cụ chuẩn bị chuyển tài nguyên Unity gốc

Đã thêm bộ trích xuất Texture2D, Sprite, AudioClip và TextAsset tại [`tools/`](./tools/UNITY-ASSET-PIPELINE.md). Khi có lại thư mục build Unity PC (hoặc `resources.assets` cùng các file `.resS`), chạy công cụ này để lấy tài nguyên thật trước khi dựng lại đồ họa H5. Công cụ chưa thể tạo ra asset nếu không có file Unity nguồn.
