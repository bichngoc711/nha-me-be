import importlib

try:
    Image = importlib.import_module("PIL.Image")
except ModuleNotFoundError as exc:
    if exc.name == "PIL":
        raise SystemExit(
            "Pillow is required. Install it with: python -m pip install Pillow"
        ) from exc
    raise

im = Image.open("assets/images/logo.png").convert("RGBA")
out = Image.new("RGBA", im.size)
src, dst = im.load(), out.load()
for y in range(im.height):
    for x in range(im.width):
        r, g, b, a = src[x, y]
        alpha = min(255, int((255 - min(r, g, b)) * 2.5)) * a // 255
        dst[x, y] = (255, 255, 255, alpha)
out = out.resize((96, 96), Image.LANCZOS)
out.save("assets/images/notification-icon.png")
print("Đã tạo assets/images/notification-icon.png")