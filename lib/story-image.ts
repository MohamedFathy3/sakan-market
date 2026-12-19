// صورة 1080×1920 للستوري: صورة الوحدة والعنوان والسعر واللينك
export async function downloadStory({ image, title, city, price, link, brand }: Record<"image" | "title" | "city" | "price" | "link" | "brand", string>) {
  const canvas = Object.assign(document.createElement("canvas"), { width: 1080, height: 1920 });
  const ctx = canvas.getContext("2d")!;
  const photo = new Image();
  photo.crossOrigin = "anonymous";
  photo.src = image;
  await photo.decode();
  await document.fonts.ready;

  ctx.fillStyle = "#0f2c45";
  ctx.fillRect(0, 0, 1080, 1920);
  const scale = Math.max(1080 / photo.width, 1150 / photo.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1080, 1150);
  ctx.clip();
  ctx.drawImage(photo, (1080 - photo.width * scale) / 2, (1150 - photo.height * scale) / 2, photo.width * scale, photo.height * scale);
  ctx.restore();

  const font = getComputedStyle(document.body).fontFamily;
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  const line = (text: string, y: number, size: number, color: string) => {
    ctx.font = `800 ${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.fillText(text, 540, y, 980);
  };
  line(brand, 1270, 44, "#d9b76a");
  line(title, 1400, 62, "#fff");
  line(city, 1490, 40, "#c9d4e0");
  line(price, 1640, 84, "#d9b76a");
  ctx.direction = "ltr";
  line(link, 1790, 34, "#fff");

  const anchor = Object.assign(document.createElement("a"), { href: canvas.toDataURL("image/png"), download: "story.png" });
  anchor.click();
}
