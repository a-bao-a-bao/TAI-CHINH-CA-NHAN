# Bản 2.19: xuất / nhập dữ liệu bằng file

- Trang Sao lưu (nút đĩa lưu góc trên phải) có thêm 2 nút: **Xuất dữ liệu ra file** (file `tai-chinh-ca-nhan-YYYY-MM-DD.json`, cùng định dạng với nút Chép dữ liệu) và **Nhập dữ liệu từ file**.
- Nhập file luôn **gộp** (dùng đúng hàm của nút "Gộp vào dữ liệu hiện tại"): thêm mục còn thiếu, khoản giống hệt không nhân đôi, không xóa gì. Trước khi gộp app giữ một bản sao trên máy ("trước khi nhập file").
- Hộp "App đã chuyển sang Claude" của bản cài có thêm nút **Xuất dữ liệu ra file**.
- Bản trên Claude lưu file qua quyền `downloads` của artifact (đã khai báo); bản cài dùng tải xuống của trình duyệt, điện thoại thì mở bảng Chia sẻ.
- `patch.py`: chèn thay đổi vào bản 2.18. `thu-trinh-duyet.js`: 8 phép thử Playwright (sửa đường dẫn app.html trong file).
- Bộ thử 2.18 (`../v2.18-luu-an-toan/t1.js`) vẫn đạt 36/38; 2 phép thử còn lại chỉ vì nhãn phiên bản ghi cứng "2.18".
