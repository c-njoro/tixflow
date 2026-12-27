// src/lib/images.ts
//
// Ask Cloudinary for an image at the width it's shown (f_auto serves WebP or
// AVIF where the browser takes it; c_limit never upscales). Other hosts get
// the original URL.
export function sized(url: string, width: number) {
  return url.includes("res.cloudinary.com") && url.includes("/upload/")
    ? url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`)
    : url;
}
