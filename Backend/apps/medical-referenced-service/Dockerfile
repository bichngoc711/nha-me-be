# Stage 1: Build the application: mục tiêu tạo folder dist để chạy
# Lưu ý khi copy vào thì đặt đúng thứ tự folder như lúc phát triển ứng dụng
# Stage 2: Run the application - copy folder /dist để chạy
FROM node:24.18.0 AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY nest-cli.json tsconfig*.json ./
COPY apps ./apps
COPY libs ./libs

RUN npm run build -- medical-referenced-service

# Stage 2: Run the application - copy folder /dist để chạy
FROM node:24.18.0

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist

CMD ["node", "dist/apps/medical-referenced-service/main.js"]
