import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const LISTING_SELECT = `
  id, title, description, price, wilaya, category_id, seller_name, seller_phone,
  images, status, rejection_reason, created_at, updated_at,
  category:categories(id, name, slug, icon)
`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

    const body = await req.json().catch(() => null);
    const code = body?.code;
    if (typeof code !== "string" || !code) return json({ error: "missing_code" }, 400);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Verify passcode via RPC (rate limited per visitor IP).
    const clientIp = req.headers.get("cf-connecting-ip") ??
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    const { data: ok, error: verifyErr } = await admin.rpc("check_admin_code", {
      provided_code: code,
      client_ip: clientIp,
    });
    if (verifyErr) return json({ error: "verify_failed" }, 502);
    if (ok !== true) return json({ error: "invalid_code" }, 401);

    const action = typeof body.action === "string" ? body.action : "verify";

    if (action === "verify") {
      return json({ ok: true });
    }

    if (action === "data") {
      const [listingsRes, ordersRes, commentsRes] = await Promise.all([
        admin.from("listings").select(LISTING_SELECT).order("created_at", { ascending: false }).limit(500),
        admin
          .from("orders")
          .select("id, listing_id, buyer_name, buyer_phone, buyer_wilaya, buyer_municipality, buyer_address, delivery_method, quantity, note, status, created_at, listing:listings(id, title, price, seller_name, seller_phone, images)")
          .order("created_at", { ascending: false })
          .limit(500),
        admin.from("comments").select("*").order("created_at", { ascending: false }).limit(500),
      ]);

      if (listingsRes.error || ordersRes.error || commentsRes.error) {
        return json({ error: "data_failed" }, 500);
      }

      const listings = listingsRes.data ?? [];
      const orders = ordersRes.data ?? [];
      const comments = commentsRes.data ?? [];

      return json({
        listings,
        orders,
        comments,
        counts: {
          pending: listings.filter((l: { status: string }) => l.status === "pending").length,
          approved: listings.filter((l: { status: string }) => l.status === "approved").length,
          rejected: listings.filter((l: { status: string }) => l.status === "rejected").length,
          orders: orders.length,
          newOrders: orders.filter((o: { status: string }) => o.status === "new").length,
          comments: comments.length,
        },
      });
    }

    if (action === "set_admin_code") {
      const newCode = body.new_code;
      if (typeof newCode !== "string" || newCode.length < 6) {
        return json({ error: "weak_code" }, 400);
      }
      const { error } = await admin.rpc("set_admin_code", { new_code: newCode });
      if (error) return json({ error: "update_failed" }, 500);
      return json({ ok: true });
    }

    // Listing moderation
    if (action === "set_listing_status") {
      const { listing_id, status, rejection_reason } = body;
      if (typeof listing_id !== "string" || !["approved", "pending", "rejected"].includes(status)) {
        return json({ error: "bad_payload" }, 400);
      }

      // Capture the previous state so social sharing only fires on a new approval.
      const { data: previousListing } = await admin
        .from("listings")
        .select("id, title, description, price, wilaya, images, status, created_at")
        .eq("id", listing_id)
        .maybeSingle();

      const { error } = await admin
        .from("listings")
        .update({ status, rejection_reason: status === "rejected" ? (rejection_reason ?? null) : null })
        .eq("id", listing_id);
      if (error) return json({ error: "update_failed" }, 500);

      // The webhook URL is stored only as a Supabase Edge Function secret.
      // A missing/failed social webhook never rolls back the moderation decision.
      const makeWebhookUrl = Deno.env.get("MAKE_WEBHOOK_URL");
      const makeWebhookApiKey = Deno.env.get("MAKE_WEBHOOK_API_KEY");
      const imageUrl = Array.isArray(previousListing?.images)
        ? previousListing.images.find((image: unknown) => typeof image === "string" && image.startsWith("https://"))
        : null;
      if (
        status === "approved" &&
        previousListing &&
        previousListing.status !== "approved" &&
        makeWebhookUrl &&
        makeWebhookApiKey &&
        imageUrl
      ) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        try {
          const webhookResponse = await fetch(makeWebhookUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-make-apikey": makeWebhookApiKey,
            },
            signal: controller.signal,
            body: JSON.stringify({
              event: "listing.approved",
              source: "taqlach-bblach",
              // Root fields match the Make Facebook/Instagram image and caption mappings.
              title: previousListing.title,
              price: previousListing.price,
              image_url: imageUrl,
              listing: {
                id: previousListing.id,
                title: previousListing.title,
                description: previousListing.description,
                price: previousListing.price,
                wilaya: previousListing.wilaya,
                images: previousListing.images,
                created_at: previousListing.created_at,
                url: "https://taqlach-bblach.netlify.app/",
              },
            }),
          });
          if (!webhookResponse.ok) {
            console.error("Make webhook returned HTTP", webhookResponse.status);
          }
        } catch (webhookError) {
          console.error("Make webhook delivery failed", webhookError);
        } finally {
          clearTimeout(timeout);
        }
      }
      return json({ ok: true });
    }

    if (action === "delete_listing") {
      const listingId = body.listing_id;
      if (typeof listingId !== "string") return json({ error: "bad_payload" }, 400);
      const { data: row } = await admin
        .from("listings")
        .select("images")
        .eq("id", listingId)
        .maybeSingle();
      const { error } = await admin.from("listings").delete().eq("id", listingId);
      if (error) return json({ error: "delete_failed" }, 500);
      const images: string[] = Array.isArray(row?.images) ? row.images : [];
      await Promise.all(
        images.map((url) => {
          const marker = "/listing-images/";
          const idx = url.indexOf(marker);
          if (idx === -1) return Promise.resolve();
          const path = url.slice(idx + marker.length).split("?")[0];
          return admin.storage.from("listing-images").remove([path]);
        }),
      );
      return json({ ok: true });
    }

    // Orders
    if (action === "set_order_status") {
      const { order_id, status } = body;
      if (typeof order_id !== "string" || !["new", "contacted", "confirmed", "delivering", "delivered", "completed", "cancelled"].includes(status)) {
        return json({ error: "bad_payload" }, 400);
      }
      const { error } = await admin.from("orders").update({ status }).eq("id", order_id);
      if (error) return json({ error: "update_failed" }, 500);
      return json({ ok: true });
    }

    if (action === "delete_order") {
      const orderId = body.order_id;
      if (typeof orderId !== "string") return json({ error: "bad_payload" }, 400);
      const { error } = await admin.from("orders").delete().eq("id", orderId);
      if (error) return json({ error: "delete_failed" }, 500);
      return json({ ok: true });
    }

    // Comments
    if (action === "set_comment_status") {
      const { comment_id, status } = body;
      if (typeof comment_id !== "string" || !["approved", "hidden"].includes(status)) {
        return json({ error: "bad_payload" }, 400);
      }
      const { error } = await admin.from("comments").update({ status }).eq("id", comment_id);
      if (error) return json({ error: "update_failed" }, 500);
      return json({ ok: true });
    }

    if (action === "delete_comment") {
      const commentId = body.comment_id;
      if (typeof commentId !== "string") return json({ error: "bad_payload" }, 400);
      const { error } = await admin.from("comments").delete().eq("id", commentId);
      if (error) return json({ error: "delete_failed" }, 500);
      return json({ ok: true });
    }

    // Categories
    if (action === "list_categories") {
      const { data, error } = await admin
        .from("categories")
        .select("*")
        .order("sort_order");
      if (error) return json({ error: "data_failed" }, 500);
      return json({ categories: data ?? [] });
    }

    if (action === "create_category") {
      const { name, slug, icon, sort_order } = body;
      if (typeof name !== "string" || !name.trim() || typeof slug !== "string" || !slug.trim()) {
        return json({ error: "bad_payload" }, 400);
      }
      const { error } = await admin.from("categories").insert({
        name: name.trim(),
        slug: slug.trim(),
        icon: typeof icon === "string" && icon.trim() ? icon.trim() : "tag",
        sort_order: Number.isFinite(sort_order) ? Number(sort_order) : 99,
      });
      if (error) return json({ error: "insert_failed" }, 500);
      return json({ ok: true });
    }

    if (action === "update_category") {
      const { category_id, name, slug, icon, sort_order } = body;
      if (typeof category_id !== "string") return json({ error: "bad_payload" }, 400);
      const patch: Record<string, unknown> = {};
      if (typeof name === "string" && name.trim()) patch.name = name.trim();
      if (typeof slug === "string" && slug.trim()) patch.slug = slug.trim();
      if (typeof icon === "string" && icon.trim()) patch.icon = icon.trim();
      if (Number.isFinite(sort_order)) patch.sort_order = Number(sort_order);
      const { error } = await admin.from("categories").update(patch).eq("id", category_id);
      if (error) return json({ error: "update_failed" }, 500);
      return json({ ok: true });
    }

    if (action === "delete_category") {
      const categoryId = body.category_id;
      if (typeof categoryId !== "string") return json({ error: "bad_payload" }, 400);
      const { error } = await admin.from("categories").delete().eq("id", categoryId);
      if (error) return json({ error: "delete_failed" }, 500);
      return json({ ok: true });
    }

    return json({ error: "unknown_action" }, 400);
  } catch {
    return json({ error: "server_error" }, 500);
  }
});
