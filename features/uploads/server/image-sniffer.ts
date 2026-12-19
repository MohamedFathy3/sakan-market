import "server-only";

// النوع بيتحدد من محتوى الملف نفسه مش من اسمه
export class ImageSniffer {
  static detect(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
    if (String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
    return null;
  }
}
