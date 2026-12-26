import { site, siteProfiles, storeDirectionsUrl } from "@/content/site";
import { conditions } from "./conditions";
import { variantHref } from "./listing";
import { videosOf } from "./product-media";
import type { ListingItem, Product } from "./types";

const abs = (path: string) => new URL(path, site.url).toString();

/** Danh sách link sản phẩm của một trang danh mục; mỗi sản phẩm một lần, dùng địa chỉ canonical */
export function itemListSchema(items: ListingItem[], name: string) {
  const names = new Map(items.map((i) => [i.href.split("?")[0], i.name]));
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: names.size,
    itemListElement: [...names].map(([path, itemName], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: itemName,
      url: abs(path),
    })),
  };
}

/** Phí giao hàng cho Google: chỉ khai báo khi web thật sự miễn phí giao hàng */
const shippingDetails = site.freeShipping && {
  shippingDetails: {
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "VND" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "VN" },
  },
};

export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.href),
    })),
  };
}

const organizationId = abs("/#organization");
const websiteId = abs("/#website");

/** Doanh nghiệp và website, gắn ở mọi trang (layout) để AI và Google biết shop là ai */
export function siteSchema() {
  const sameAs = siteProfiles();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: site.name,
        legalName: site.legalName,
        alternateName: "LIOA Cũ Hà Nội",
        url: abs("/"),
        logo: abs("/icon.png"),
        image: abs("/icon.png"),
        description: site.description,
        telephone: site.hotline.tel,
        ...(site.taxCode && { taxID: site.taxCode }),
        ...(sameAs.length > 0 && { sameAs }),
        address: {
          "@type": "PostalAddress",
          streetAddress: site.stores[0].street,
          addressLocality: site.stores[0].district,
          addressRegion: "Hà Nội",
          addressCountry: "VN",
        },
        contactPoint: [site.hotline, site.hotline2].map((line) => ({
          "@type": "ContactPoint",
          telephone: line.tel,
          contactType: "sales",
          areaServed: "VN",
          availableLanguage: "vi",
        })),
        areaServed: { "@type": "Country", name: "Việt Nam" },
        knowsAbout: ["Ổn áp LIOA", "Biến áp", "Sửa chữa ổn áp", "Thu mua ổn áp cũ"],
        subOrganization: site.stores.map((store) => ({ "@id": abs(`/cua-hang#${store.id}`) })),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: site.name,
        url: abs("/"),
        inLanguage: "vi-VN",
        publisher: { "@id": organizationId },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${abs("/tim-kiem")}?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

/** Danh sách máy kèm giá (Offer): trang bảng giá và trang chủ */
export function priceListSchema(items: ListingItem[], name: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name,
    url: abs(url),
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: item.name,
        sku: item.sku,
        mpn: item.model,
        brand: { "@type": "Brand", name: item.brand },
        url: abs(item.href),
        ...(item.image && { image: abs(item.image.src) }),
        offers: {
          "@type": "Offer",
          price: item.price,
          priceCurrency: "VND",
          itemCondition: conditions[item.condition].schema,
          availability: item.stock === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          url: abs(item.href),
          seller: { "@id": organizationId },
        },
      },
    })),
  };
}

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": site.stores.map((store) => ({
      "@type": "ElectronicsStore",
      "@id": abs(`/cua-hang#${store.id}`),
      name: `${site.name} – ${store.name}`,
      legalName: site.legalName,
      url: abs("/cua-hang"),
      telephone: site.hotline.tel,
      parentOrganization: { "@id": organizationId },
      address: {
        "@type": "PostalAddress",
        streetAddress: store.street,
        addressLocality: store.district,
        addressRegion: "Hà Nội",
        addressCountry: "VN",
      },
      image: abs("/icon.png"),
      hasMap: storeDirectionsUrl(store),
    })),
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function productSchema(product: Product) {
  const url = abs(`/san-pham/${product.slug}`);
  const images = product.variants.flatMap((v) => v.images.map((img) => abs(img.src)));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    description: product.description || product.headline,
    sku: product.model,
    mpn: product.model,
    brand: { "@type": "Brand", name: product.brand },
    url,
    ...(images.length > 0 && { image: images }),
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      name: `${product.name} – ${conditions[v.condition].label}`,
      url: abs(variantHref(product.slug, v.condition)),
      price: v.price,
      priceCurrency: "VND",
      itemCondition: conditions[v.condition].schema,
      availability: v.stock === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      seller: { "@id": organizationId },
      ...shippingDetails,
    })),
  };
}

export function videoSchemas(product: Product) {
  return videosOf(product).flatMap((video): Record<string, string>[] => {
    const base = {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: `${video.title} – ${product.name}`,
      description: `${video.title}: ${product.headline}`,
      uploadDate: video.uploadDate,
      ...(video.duration && { duration: video.duration }),
    };
    if (video.youtubeId) {
      return [
        {
          ...base,
          thumbnailUrl: `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`,
          embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}`,
        },
      ];
    }
    // Google bắt buộc có ảnh bìa: file tải lên chưa có ảnh bìa thì không khai báo
    if (!video.src || !video.poster) return [];
    return [{ ...base, thumbnailUrl: abs(video.poster), contentUrl: abs(video.src) }];
  });
}
