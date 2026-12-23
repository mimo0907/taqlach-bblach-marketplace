export {};

declare global {
  interface Window {
    taqlachNotifyNewAd?: (ad: {
      id: string;
      status: "approved";
      language: "ar" | "fr" | "en";
      title: string;
      description: string;
      price: number | null;
      wilaya: string | null;
      category_name: string;
      seller_name: string;
      image_url: string | null;
      listing_url: string;
    }) => Promise<boolean>;
  }
}
