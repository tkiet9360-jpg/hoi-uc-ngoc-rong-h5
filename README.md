# Hồi Ức Ngọc Rồng H5 — Safari Offline

Bản H5 viết lại bằng HTML/CSS/JavaScript, có lưu tiến trình trên thiết bị và cache PWA để chơi offline sau lần tải đầu tiên.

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

## Tài nguyên đã tích hợp
- assets/characters/rival.webp: sprite nhân vật trích từ bộ Hunr2025, đã nén WebP khoảng 4 KB.
- Service Worker hoiuc-h5-v2 cache sprite này để dùng offline.

## Giới hạn hiện tại
Đây vẫn là bản H5 tái triển khai, chưa phải bản chuyển đổi hoàn chỉnh game Unity PC. Mới tích hợp một sprite nhân vật vào cảnh chiến đấu; nhân vật người chơi, bản đồ, quái khác, hoạt ảnh, âm thanh, nhiệm vụ và hệ thống chiến đấu nâng cao vẫn cần tiếp tục dựng và tích hợp. Save chỉ nằm trên trình duyệt/thiết bị hiện tại, chưa đọc được save.mv.db hoặc server.jar.

## Công cụ tài nguyên Unity
Công cụ trích xuất Texture2D, Sprite, AudioClip và TextAsset nằm trong tools/UNITY-ASSET-PIPELINE.md.
