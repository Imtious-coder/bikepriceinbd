import type { BlogPost } from "@/types/Blog";

const photos = {
  gixxer: ["gixxer-sf-250", "Blue Suzuki Gixxer SF 250", "Suzuki_Gixxer_Sf250_トリトンブルー.jpg", "ShunyaIshiwatari", "4.0"],
  sport: ["sport-motorcycle", "Suzuki Gixxer SF 250 MotoGP edition", "2021_Suzuki_Gixxer_SF_250_100th_Anniversary_MotoGP_Edition_01.jpg", "Haysnawri10", "4.0"],
  commuter: ["gixxer-155", "Black Suzuki Gixxer 155 motorcycle", "Suzuki_Gixxer_155cc_DD_black_edition.jpg", "NahidHossain", "4.0"],
  chains: ["motorcycle-chains", "Drive chains shown side by side", "Kettenvergleich.jpg", "Ralf Roletschek", "3.0"],
  helmet: ["full-face-helmet", "Black full-face motorcycle helmet", "BlackFullCoverageMotorcycleHelmet.jpg", "Amoore", "3.0"],
  shop: ["dhaka-motorcycle-shop", "Motorcycle shop in Dhaka, Bangladesh", "Motor_bike_Shop_at_Dhaka.jpg", "Aashaa", "3.0"],
} as const;

const categoryPhotos: Record<string, keyof typeof photos> = {
  Review: "commuter", "Buying Guide": "shop", Comparison: "sport",
  Maintenance: "chains", Ownership: "commuter", Safety: "helmet", Editorial: "shop",
};

function withCredit([file, alt, original, creator, version]: (typeof photos)[keyof typeof photos]) {
  return {
    src: `/blog/${file}.webp`,
    alt,
    credit: {
      creator,
      source: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(original)}`,
      license: `https://creativecommons.org/licenses/by-sa/${version}/`,
      label: `CC BY-SA ${version}`,
    },
  };
}

export const blogPhotoCredits = Object.values(photos).map(withCredit);

export function getBlogCover(post: Pick<BlogPost, "coverImage" | "slug" | "title" | "category">) {
  if (post.coverImage && post.coverImage !== "/placeholder-blog.png") {
    return { src: post.coverImage, alt: post.title, credit: null };
  }
  const key = post.slug === "suzuki-gixxer-sf-250-review" ? "gixxer" : categoryPhotos[post.category] ?? "commuter";
  return withCredit(photos[key]);
}
