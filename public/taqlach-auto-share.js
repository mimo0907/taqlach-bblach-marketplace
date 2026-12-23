(() => {
  const WEBHOOK_URL = "https://hook.eu1.make.com/gz18hwg86b32phuxjkq556l8c073afwd";
  const STORAGE_KEY = "taqlach_shared_listing_ids";

  const readSharedIds = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value.map(String) : [];
    } catch {
      return [];
    }
  };

  window.taqlachNotifyNewAd = async (ad) => {
    if (!ad || ad.status !== "approved" || !ad.id || !ad.title) return false;

    const id = String(ad.id);
    const sharedIds = readSharedIds();
    if (sharedIds.includes(id)) return false;

    const language = ["ar", "fr", "en"].includes(ad.language) ? ad.language : "ar";
    const payload = {
      event: "listing_approved",
      id,
      status: "approved",
      language,
      title: String(ad.title),
      description: String(ad.description || ""),
      price: ad.price ?? null,
      wilaya: String(ad.wilaya || ""),
      category_name: String(ad.category_name || ""),
      seller_name: String(ad.seller_name || ""),
      image_url: typeof ad.image_url === "string" && /^https:\/\//i.test(ad.image_url) ? ad.image_url : null,
      listing_url: String(ad.listing_url || window.location.href),
      approved_at: new Date().toISOString()
    };

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Make webhook returned HTTP " + response.status);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...sharedIds, id].slice(-500)));
      console.info("[Taqlach] Listing approval sent to Make:", id);
      return true;
    } catch (error) {
      console.error("[Taqlach] Could not send listing to Make:", error);
      return false;
    }
  };
})();
