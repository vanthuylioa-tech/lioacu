import media from "@/content/product-media.json";
import type { Product, ProductVideo } from "@/lib/types";

/** Ảnh 3D và video dựng sẵn bằng `npm run media`, tra theo slug nên không phụ thuộc dữ liệu trong MySQL */
const table: Record<string, { seconds: number; date: string } | undefined> = media;

export function stillOf(slug: string): string | null {
  return table[slug] ? `/3d/${slug}.webp` : null;
}

/** Video thật đăng trong trang quản trị luôn được ưu tiên; chưa có thì dùng video giới thiệu dựng sẵn */
export function videosOf(product: Pick<Product, "slug" | "videos">): ProductVideo[] {
  const made = table[product.slug];
  if (product.videos.length || !made) return product.videos;
  return [
    {
      youtubeId: null,
      src: `/videos/${product.slug}.mp4`,
      poster: `/videos/${product.slug}.webp`,
      title: "Video giới thiệu",
      duration: `PT${made.seconds}S`,
      uploadDate: made.date,
    },
  ];
}
