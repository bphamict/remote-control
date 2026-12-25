Frame1: Thường chứa các thông tin mode, nhiệt độ, một phần cờ đặc biệt.
Frame2: Thường chứa fan, swing, special mode, checksum / repeat info.

Frame1 là 64-bit (8 byte), nhưng chúng ta thường chỉ quan tâm đến vài byte đầu để decode mode và nhiệt độ:

Byte0 | Byte1 | Byte2 | Byte3 | Byte4 | Byte5 | Byte6 | Byte7
0x22  | 0x31  | 0xCD  | 0x10  | 0xCF  | 0x5A  | 0xAA  | <LSB?>


Ý nghĩa:

Byte	Chức năng
Byte0	Mode (0x20 = Auto, 0x22 = Cool, 0x23 = Dry, 0x34 = Fan), ...
Byte1	ON/OFF special mode (0x61 = ON, 0x71 = OFF)
Byte2	Một phần của nhiệt độ hoặc cờ
Byte3	Chưa rõ
Byte4-Byte7	Hầu hết không đổi, padding hoặc mã kiểm tra bên trong, hầu như không dùng khi decode

Trong bảng mapping của bạn, nhiệt độ được xác định bằng Byte2 và Byte3 của Frame1.

3️⃣ Cấu trúc Frame2

Frame2 là 32-bit (4 byte) nhưng Arduino nhận kiểu uint64_t, vẫn đặt trong mảng 2 phần tử.
Ví dụ: 0x61E004800B:

Byte0 | Byte1 | Byte2 | Byte3 | Byte4 (nếu có)
0x61  | 0xE0  | 0x04  | 0x80  | 0x0B


Ý nghĩa:

Byte	Chức năng
Byte0	Checksum
Byte1	Special mode
Byte2	Special mode
Byte3	Chưa rõ, hầu hết giữ nguyên
Byte4	Fan/Swing

Khi bạn muốn decode fan hoặc special mode, thường dùng Byte0 của Frame2.
Nếu Byte0 = 0x61 → JET, 0x51 → BABY, …

