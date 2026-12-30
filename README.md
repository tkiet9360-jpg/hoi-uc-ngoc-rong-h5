# Hồi Ức Ngọc Rồng H5 — Safari Offline

Bản H5 viết lại bằng HTML/CSS/JavaScript, lưu tiến trình trên thiết bị và cache PWA để chơi offline sau lần tải đầu tiên.

## Chạy thử trên iPhone
1. Mở GitHub Pages qua HTTPS bằng Safari.
2. Đợi trang tải xong lần đầu và mở thử một lần để Service Worker cache tài nguyên.
3. Chọn Chia sẻ → Thêm vào Màn hình chính.
4. Mở lại từ biểu tượng đã thêm; kiểm tra offline sau khi cache hoàn tất.

## Điều khiển
- ◀ / ▶ hoặc phím mũi tên: di chuyển.
- ĐÁNH hoặc phím Space: tấn công thường.
- ✦ KI hoặc phím K: kỹ năng tiêu hao 15 KI.
- NÉ hoặc phím Shift: lướt né, có thời gian bất tử ngắn và hồi chiêu.
- LƯU GAME: lưu thủ công; tự lưu định kỳ.

## Đã tích hợp
- `assets/characters/rival.webp`: một sprite đối thủ được trích từ bộ Hunr2025.
- Đối thủ di chuyển áp sát và phản công; có lướt né, thời gian bất tử, đòn KI dạng đạn, hiệu ứng va chạm, hồi sinh, KI tự hồi, EXP, lên cấp, vàng và phần thưởng.
- Năm khu vực chọn được; tiến trình được lưu trong localStorage.
- Túi đồ có thể dùng đậu thần để hồi 45% HP và 35% KI; nhiệm vụ hạ 3 đối thủ có theo dõi tiến độ.
- Service Worker cache phiên bản `hoiuc-h5-v8` để cập nhật tài nguyên offline.

## Giới hạn cần nói rõ
Đây là bản H5 tái triển khai, không phải bản Unity PC chuyển đổi nguyên trạng. Hiện mới có một sprite đối thủ đã tích hợp; nhân vật chính và cảnh nền vẫn là hình dựng tạm. Chưa có đầy đủ bộ nhân vật, bản đồ, quái, hoạt ảnh, âm thanh và nhiệm vụ gốc. Save chỉ nằm trên trình duyệt/thiết bị hiện tại, chưa đọc được `save.mv.db` hoặc `server.jar`.

## Công cụ trích xuất
Công cụ UnityPy và hướng dẫn nằm trong `tools/UNITY-ASSET-PIPELINE.md`. Cần có file Unity gốc để chạy trích xuất hàng loạt; ZIP H5 không chứa dữ liệu Unity PC.
