import media from "@/content/product-media.json";
import type { Product, ProductVideo } from "@/lib/types";

/**
 * Ảnh 3D và video giới thiệu:
 *  - 104 máy cũ: dựng sẵn bằng `npm run media`, nằm trong public/ và tra theo slug ở product-media.json
 *  - máy thêm từ nhóm Telegram: `npm run media -- --api <slug>` tải lên MEDIA_DIR, đường dẫn lưu trong MySQL
 *    (product.stillImage, video giới thiệu nằm cùng product.videos)
 */
const table: Record<string, { seconds: number; date: string } | undefined> = media;

export const INTRO_VIDEO_TITLE = "Video giới thiệu";
export const isIntroVideo = (v: ProductVideo) => v.title === INTRO_VIDEO_TITLE;

export function stillOf(product: Pick<Product, "slug" | "stillImage">): string | null {
  if (product.stillImage) return product.stillImage;
  return table[product.slug] ? `/3d/${product.slug}.webp` : null;
}

/** Video quay máy thật (trang quản trị, nhóm Telegram) đứng trước, sau đó là video giới thiệu dựng sẵn */
export function videosOf(product: Pick<Product, "slug" | "videos">): ProductVideo[] {
  const real = product.videos.filter((v) => !isIntroVideo(v));
  const intro = product.videos.filter(isIntroVideo);
  const made = table[product.slug];
  if (intro.length || !made) return [...real, ...intro];
  return [
    ...real,
    {
      youtubeId: null,
      src: `/videos/${product.slug}.mp4`,
      poster: `/videos/${product.slug}.webp`,
      title: INTRO_VIDEO_TITLE,
      duration: `PT${made.seconds}S`,
      uploadDate: made.date,
    },
  ];
}

/** Có video quay máy thật không (không tính video giới thiệu dựng sẵn) */
export const hasRealVideo = (product: Pick<Product, "videos">) => product.videos.some((v) => !isIntroVideo(v));
