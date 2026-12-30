# DUY BẢO — Roblox Script Hub

Website responsive cho PC/điện thoại, chỉ hiển thị script được đánh dấu miễn phí. Có tìm kiếm, lọc PC/Mobile, sao chép mã, danh sách executor, đề xuất script và trang Admin.

## Chạy thử
Mở `index.html` bằng trình duyệt. Khi chưa cấu hình Supabase, trang hiển thị dữ liệu demo; Admin không thể lưu dữ liệu dùng chung.

## Bật dữ liệu dùng chung và Admin
1. Tạo project tại https://supabase.com/ (gói miễn phí có thể đủ cho bản thử nghiệm).
2. Mở SQL Editor, chạy toàn bộ nội dung `supabase.sql`.
3. Trong Authentication, tạo tài khoản admin (email + mật khẩu). Tài khoản Admin được nhận diện bằng email quản trị đã cấu hình trong `app.js` và `supabase.sql`; hãy đăng ký bằng email đó và xác minh email trước khi đăng nhập. Đăng ký thành viên công khai được hỗ trợ bởi website.
4. Mở `app.js`, thay `SUPABASE_URL` và `SUPABASE_ANON_KEY` bằng Project URL và anon/public key trong Supabase Project Settings → API.
5. **Bảo mật:** `supabase.sql` giới hạn quyền ghi/xóa nội dung và đọc đề xuất theo email Admin đã cho phép. Chỉ dùng publishable/anon key ở trình duyệt; tuyệt đối không đặt `service_role` key trong mã frontend.
6. Đưa các file này lên dịch vụ hosting static như Netlify, Cloudflare Pages hoặc GitHub Pages. Thiết lập deploy từ thư mục chứa `index.html`.

## Quản trị
- Đăng nhập qua nút Admin.
- Thêm script chỉ khi bạn có quyền chia sẻ và đã kiểm tra nguồn; script mới được đánh dấu miễn phí.
- Thêm executor với link tải chính thức HTTPS.
- Đề xuất từ cộng đồng chỉ được lưu ở bảng `proposals`, không tự động xuất bản.

## Lưu ý
- Danh sách executor không tự tải/cài đặt hay tự xác minh phiên bản. Muốn tự đồng bộ phiên bản cần tích hợp API/release feed chính thức của từng dự án; không nên scrape link không rõ nguồn.
- Website cần được triển khai lên hosting static và chạy SQL trong đúng Supabase project trước khi đăng nhập, đăng ký và đồng bộ dữ liệu hoạt động đầy đủ.
