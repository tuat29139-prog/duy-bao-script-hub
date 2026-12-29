# DUY BẢO — Roblox Script Hub

Website responsive cho PC/điện thoại, chỉ hiển thị script được đánh dấu miễn phí. Có tìm kiếm, lọc PC/Mobile, sao chép mã, danh sách executor, đề xuất script và trang Admin.

## Chạy thử
Mở `index.html` bằng trình duyệt. Khi chưa cấu hình Supabase, trang hiển thị dữ liệu demo; Admin không thể lưu dữ liệu dùng chung.

## Bật dữ liệu dùng chung và Admin
1. Tạo project tại https://supabase.com/ (gói miễn phí có thể đủ cho bản thử nghiệm).
2. Mở SQL Editor, chạy toàn bộ nội dung `supabase.sql`.
3. Trong Authentication, tạo tài khoản admin (email + mật khẩu). Không bật đăng ký công khai.
4. Mở `app.js`, thay `SUPABASE_URL` và `SUPABASE_ANON_KEY` bằng Project URL và anon/public key trong Supabase Project Settings → API.
5. **Bảo mật:** SQL mẫu cho nhanh cần được siết thêm bằng policy chỉ cho phép UID admin ghi/xóa. Trước khi website công khai, thay các policy `to authenticated` bằng kiểm tra UID cụ thể của admin. Không bao giờ đặt `service_role` key trong trình duyệt.
6. Đưa các file này lên dịch vụ hosting static như Netlify, Cloudflare Pages hoặc GitHub Pages. Thiết lập deploy từ thư mục chứa `index.html`.

## Quản trị
- Đăng nhập qua nút Admin.
- Thêm script chỉ khi bạn có quyền chia sẻ và đã kiểm tra nguồn; script mới được đánh dấu miễn phí.
- Thêm executor với link tải chính thức HTTPS.
- Đề xuất từ cộng đồng chỉ được lưu ở bảng `proposals`, không tự động xuất bản.

## Lưu ý
- Danh sách executor không tự tải/cài đặt hay tự xác minh phiên bản. Muốn tự đồng bộ phiên bản cần tích hợp API/release feed chính thức của từng dự án; không nên scrape link không rõ nguồn.
- Đây là bộ mã nguồn khởi đầu, chưa phải website đã được xuất bản và chưa có URL công khai.
