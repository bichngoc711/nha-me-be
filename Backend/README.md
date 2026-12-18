# Ứng dụng mẹ và bé

## Các ứng dụng cần có:

1. PostgreSQL - version 16.14-2.
2. NodeJS - version 24.18.0.

## Các bước chạy backend.

1. Thiết lập PostgreSQL
- Tài khoản: 'postgres'.
- Mật khẩu: 'wms123'.
- Port: 5432.

2. Chạy script tạo db.
- B1: Mở ứng dụng 'pg Admin'.
- B2: Mở PSQL Tool WorkSpace và đăng nhập
- B3: Copy nội dung file 'initDB.sql' vào PSQL Tool chạy (backend/script/database/initDB.sql).
- **Nếu khó chạy PSQL thì có thể tạo thủ công từng database qua giao diện pgAdmin:**
  - Children service
  - Medical referenced service
  - Mothers service
  - Notification service
  - System service
  - Users service
- B4: Insert data vào database System service:
  - Mở System service trong pgAdmin
  - Copy script trong file 'backend/script/database/init_SystemService.sql'

3. Chạy backend.
- B1: Chạy rabbitMQ trong docker port: 5672:5672
- B2: Mở folder 'backend' trong visual studio code.
- B3: Tải các file .env vào từng service.
- B4: Mở 'cmd' (không dùng powershell) chạy lệnh:
  - B4.1: Chạy 'npm install'.
  - B4.2: Chạy file 'running_script_for_FE.cmd'.
  - B4.3: Chờ 1p để backend khởi động xong.
  - B4.4: Xong!

4. Xem API docs Swagger tại: http://localhost:3000/api.

5. Mỗi request cần gửi kèm access token (nhận được khi đăng nhập) vào trong header để vượt qua lớp bảo mật ứng dụng:
- 'Authorization': 'Bearer {JWT_Token}'
- VD: 'Authorization' : 'Bearer abcdef12531652365'

## Chạy backend bằng Docker Compose

Từ thư mục `Backend`, chạy:

```sh
docker compose up --build
```

Compose nạp cấu hình runtime từ file env của từng service và khởi động các database trước khi service tương ứng chạy; Dockerfile không đóng gói các file env vào image. Dữ liệu sáu database PostgreSQL được lưu trong volume `postgres_data`, mỗi database dùng một thư mục dữ liệu riêng trong volume này. `social-media-service` không được đưa vào Compose.