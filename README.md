# ISO-HODAP — Bộ Công Cụ Chuẩn Hóa AutoCAD Thủy Lợi - Hồ Đập (v1.3.0)

Tương thích **AutoCAD 2007** đến **AutoCAD 2024/2025+** | Giao diện kỹ thuật chuẩn mắt AutoCAD + Thanh công cụ biểu tượng trong suốt.

## Cách cài đặt nhanh
1. Tải tệp **`ISO-HODAP-v1.3.0-AutoCAD.zip`** ở trên và giải nén ra một thư mục bất kỳ.
2. Nhấp đúp tệp **`Cai-dat-ISO-HODAP.bat`** để tự động cài đặt vào `C:\CAD_Standard_Tool\` và gắn thanh công cụ `ISO-HODAP` vào mọi đời AutoCAD trên máy.
3. Mở cửa sổ kích hoạt, bấm **Sao chép MÃ MÁY** gửi cho tác giả; sau khi được duyệt, bấm **Kiểm tra đã được duyệt** là dùng được ngay.

## Điểm mới nổi bật ở phiên bản v1.3.0
1. **Biểu tượng & giao diện chuẩn AutoCAD**: Bộ 7 biểu tượng nền trong suốt sắc nét đồng bộ AutoCAD Classic; bảng `Layer` hiển thị ô màu ACI 12×12 thật; khung xem trước nền Model `#212830` có trục tọa độ UCS; xem trước Hatch nền trắng chuẩn Hatch Pattern Palette.
2. **Quét tài nguyên trực tiếp từ AutoCAD trên máy**: Tự động đọc toàn bộ tệp kiểu đường nét (`.lin`), mẫu tô Hatch (`.pat`) và phông chữ (`.shx` & `.ttf`) trên máy; hỗ trợ nạp thêm `.lin`/`.pat` và ghim vào Bộ chuẩn dùng chung toàn phòng.
3. **Nạp chuẩn từ Bản vẽ Mẫu (`.dwg` / `.dwt`)**: Trích xuất tự động `Layer`, `Linetype`, `Textstyle`, `Dimstyle` và tạo `Standards/Master_Standard.dwg` (định dạng AutoCAD 2007+) để đồng bộ nguyên vẹn khi chạy `CHUANHOA`.
4. **Thư viện Block chuẩn Phòng (`THUVIEN` / `KYHIEU`)**: Nạp 1 hoặc nhiều tệp `.dwg` làm Block, hoặc tách nạp hàng loạt toàn bộ Block từ 1 bản vẽ `.dwg`, xem trước hình học 2D thật và chèn nhanh vào bản vẽ.
