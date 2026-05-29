# ⛅ khangdz - Ứng dụng Dự báo Thời tiết Cao cấp (Weather Dashboard)

**khangdz** là một ứng dụng dự báo thời tiết cao cấp, hiện đại và trực quan được phát triển trên nền tảng **ASP.NET Core MVC**. Với giao diện mờ kính (Glassmorphism) thời thượng kết hợp hiệu ứng thay đổi màu sắc khí quyển động theo thời tiết, ứng dụng mang lại trải nghiệm tra cứu thời tiết chân thực và đẳng cấp cho người dùng.

---

## ✨ Các tính năng nổi bật

*   **🎨 Giao diện thích ứng thời tiết (Adaptive Weather Themes):** Toàn bộ hình nền gradient, độ mờ của thẻ và các chỉ số ánh sáng sẽ tự động đồng bộ hóa và biến đổi mượt mà theo thời tiết thực tế của địa điểm tra cứu (Nắng vàng ấm áp, Nhiều mây xám sương mù, Trời mưa xanh thẫm, Giông bão tím huyền ảo, Tuyết trắng mát lạnh và Ban đêm yên ả ngàn sao).
*   **🔍 Tìm kiếm đa năng:**
    *   **Theo tên thành phố:** Tìm kiếm nhanh chóng mọi thành phố trên toàn thế giới (ví dụ: Hà Nội, Paris, London, Tokyo,...).
    *   **Theo tọa độ:** Hỗ trợ nhập trực tiếp Vĩ độ (Latitude) và Kinh độ (Longitude) chính xác để tra cứu thời tiết.
    *   **Định vị tự động:** Nút định vị GPS tiện lợi (Geolocation API) giúp xác định vị trí của bạn ngay lập tức với 1 lần chạm.
    *   **Phím truy cập nhanh:** Danh sách ghim sẵn các thành phố lớn tại Việt Nam (Hà Nội, TP.HCM, Đà Nẵng, Hải Phòng, Nha Trang).
*   **📊 Dữ liệu thời tiết toàn diện (Bản dịch Tiếng Việt chuẩn):**
    *   Nhiệt độ hiện tại, nhiệt độ cảm giác thực tế (feels-like), cấp độ và cảnh báo tia cực tím (UV Index).
    *   Mô tả thời tiết trực quan bằng Tiếng Việt (ví dụ: *"Có mưa giông nhẹ"*, *"Trời quang mây tạnh"*).
    *   Đầy đủ chỉ số: Độ ẩm (`%`), Tốc độ gió (`km/h`), Mật độ mây (`%`), Tầm nhìn xa (`km`).
*   **📅 Dự báo 5 ngày liên tiếp:** Cung cấp thông tin ngày trong tuần được việt hóa hoàn toàn, nhiệt độ cao nhất/thấp nhất, biểu tượng thời tiết tương ứng cho từng ngày.
*   **⏳ Lịch sử tìm kiếm thông minh:** Sidebar hiển thị danh sách 5 địa điểm đã tra cứu gần đây kèm nhiệt độ và trạng thái trực tiếp (Lưu trữ an toàn tại `localStorage` trình duyệt).

---

## 📸 Hình ảnh giao diện ứng dụng

### 1. Thời tiết Hà Nội (Giao diện ban ngày nhiều mây)
![Thời tiết Hà Nội](wwwroot/images/hanoi_weather.png)

### 2. Thời tiết London (Giao diện Ban đêm huyền bí)
![Thời tiết London](wwwroot/images/london_weather.png)

### 3. Tìm kiếm theo tọa độ - Thời tiết Đà Nẵng (Giao diện Nhiều nắng ấm áp)
![Thời tiết Đà Nẵng](wwwroot/images/danang_coordinates.png)

---

## 🛠️ Công nghệ sử dụng

*   **Backend:** ASP.NET Core 8.0 MVC (C#)
*   **Frontend:** HTML5, CSS3 Vanilla (Thiết kế hệ thống Glassmorphic mờ kính 100% không dùng thư viện ngoài), JavaScript ES6 Vanilla
*   **API nguồn dữ liệu:** [WeatherAPI.com](https://www.weatherapi.com/) (Hỗ trợ dịch thuật Tiếng Việt bản địa hóa tự động)
*   **Icons & Components:** Bootstrap Icons, Google Fonts (Outfit)

---

## 🚀 Hướng dẫn cài đặt & Chạy ứng dụng

### Yêu cầu hệ thống
*   Máy tính đã cài đặt **.NET SDK 8.0** trở lên.
*   Trình soạn thảo mã nguồn: Visual Studio 2022 hoặc Visual Studio Code.

### Các bước khởi chạy
1.  **Tải mã nguồn về máy:**
    ```bash
    git clone https://github.com/khang1233/BaiTapWebThoiTiet.git
    cd BaiTapWebThoiTiet
    ```
2.  **Cấu hình API Key (Nếu cần thay đổi):**
    Mở tệp `wwwroot/js/site.js` và cập nhật khóa API cá nhân của bạn tại dòng số 5:
    ```javascript
    const API_KEY = "d6bd7e887cd449f0b7614414262905";
    ```
3.  **Khởi động ứng dụng:**
    Dùng terminal tại thư mục gốc của dự án và chạy lệnh sau:
    ```bash
    dotnet run
    ```
4.  **Trải nghiệm ứng dụng:**
    Mở trình duyệt bất kỳ và truy cập vào đường dẫn cục bộ:
    ```text
    http://localhost:5062
    ```

---

## 📝 Bản quyền & Phát triển
Dự án được xây dựng và hoàn thiện bởi cặp lập trình song hành **Antigravity & khang1233**. Chúc bạn có trải nghiệm tra cứu thời tiết tuyệt vời! ⛅
