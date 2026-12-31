# ISO-HODAP — Bộ Công Cụ Chuẩn Hóa AutoCAD Thủy Lợi - Hồ Đập (v1.2.0)

Tương thích **AutoCAD 2007** đến **AutoCAD 2024/2025+** | Giao diện **5 Hạng mục** Tiếng Việt có dấu + Hình minh họa trực tiếp.

## Cách cài đặt nhanh
1. Tải tệp **`ISO-HODAP-v1.2.0-AutoCAD.zip`** ở trên và giải nén ra một thư mục bất kỳ.
2. Nhấp đúp tệp **`Cai-dat-ISO-HODAP.bat`** để tự động cài đặt vào `C:\CAD_Standard_Tool\` và gắn thanh công cụ `ISO-HODAP` vào mọi đời AutoCAD trên máy.
3. Mở cửa sổ kích hoạt, bấm **Sao chép MÃ MÁY** gửi cho tác giả; sau khi được duyệt, bấm **Kiểm tra đã được duyệt** là dùng được ngay.

## Kiến trúc 5 Hạng mục (`ISOHODAP`)
1. **Thiết kế**: Cài đặt `Layer` (cột thẳng, chọn màu ACI, Bộ mẫu Preset, Khóa chốt chuẩn, hình minh họa nền đen CAD), `CHUANHOA`, `LAYCHUAN`.
2. **Trình bày bản vẽ**: Tô `DIACHAT` (xem trước nét thật) + Tự vẽ Bảng Chú giải (`CHUGIAI`), Bộ Ký hiệu (`KYHIEU`: Cao độ tự tính, Taluy tự tính độ dốc `m`, Mực nước, Thước cao trình dọc `THUOCCD`).
3. **Khung bản vẽ & Hồ sơ**: Chèn `KHUNGTEN` (`A4/A3/A2/A1/A0` + hình minh họa sống động + nhớ dự án + tự tăng ký hiệu), `SUAKHUNG`, `DANHSO`, `DANHMUC` (CAD & Excel).
4. **Kiểm tra QA/QC & In PDF**: `QUETCHUAN`, `DONBANVE` (ép ByLayer + PURGE + AUDIT), `INNHANH` (In PDF hàng loạt với `NetIn_Chuan.ctb`).
5. **Hệ thống**: `ISOMENU`, `CAPNHAT` (tự động cập nhật từ GitHub), `BANQUYEN`.
