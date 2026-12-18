# Nhà Mẹ Bé – Hướng dẫn cài đặt và sử dụng Frontend

## 1. Cài đặt công cụ

1. Cài Node.js bản LTS: https://nodejs.org/
2. Cài Git: https://git-scm.com/
3. Trên điện thoại Android, mở Google Play và tìm **Expo Go** để cài đặt.
4. Trên iPhone, mở App Store và tìm **Expo Go** để cài đặt.

## 2. Tải mã nguồn Frontend

git clone <FRONTEND_REPOSITORY_URL>
cd frontend


## 3. Cài đặt thư viện

Chạy lần lượt:

npm install
npx expo install

Cài các thư viện Expo được sử dụng trong ứng dụng:

npx expo install expo-status-bar expo-image-picker expo-file-system expo-secure-store expo-image
npm install axios


## 4. Cấu hình kết nối Backend

1. Mở PowerShell trên máy tính chạy Backend.
2. Nhập lệnh:

ipconfig

3. Tìm địa chỉ `IPv4 Address` trong mục Wi-Fi.
4. Mở file `.env` trong thư mục `frontend`.
5. Cấu hình địa chỉ API tại .env:

EXPO_PUBLIC_API_URL=http://192.168.1.23:3000/api/v1.0.0


Thay `192.168.1.23` bằng địa chỉ IPv4 của máy tính.

## 5. Khởi động ứng dụng

Mở PowerShell tại thư mục `frontend`, chạy:

npx expo start -c

Đợi Expo khởi động và hiển thị mã QR trên màn hình.

## 6. Mở ứng dụng trên điện thoại

1. Kết nối điện thoại và máy tính vào cùng mạng Wi-Fi.
2. Mở ứng dụng Expo Go trên điện thoại.
3. Chọn chức năng quét mã QR.
4. Quét mã QR hiển thị trên PowerShell hoặc trình duyệt Expo.
5. Đợi ứng dụng Nhà Mẹ Bé tải và mở trên điện thoại.

## 7. Sử dụng ứng dụng Nhà Mẹ Bé

 Đăng ký tài khoản

1. Mở ứng dụng.
2. Chọn **Đăng ký**.
3. Nhập thông tin tài khoản theo yêu cầu.
4. Hoàn tất đăng ký và xác thực OTP nếu được yêu cầu.
Nếu muốn đăng nhập luôn thì sử dụng tài khoản:
gmail:ngocuyennhu2004@gmail.com
pass:nguyenbichngoc12


 Dừng và mở lại ứng dụng

- Để tải lại ứng dụng, nhấn `r` trong cửa sổ PowerShell đang chạy Expo.
- Để dừng Expo, nhấn `Ctrl + C`.
- Để mở lại ứng dụng, chạy:


npx expo start


Sau đó mở Expo Go và quét lại mã QR.


Chạy trong database "Users service" (docker: cổng 5433). Chạy lại nhiều lần được.
Tài khoản test:  admin.test@mevabe.local  (hoặc SĐT 0900000000)  /  Admin@123456
CHỈ dùng cho môi trường dev/test.