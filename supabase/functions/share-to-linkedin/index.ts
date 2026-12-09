import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const authorization = req.headers.get("authorization");

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(
        JSON.stringify({ error: "Service temporarily unavailable" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!authorization) {
      return new Response(
        JSON.stringify({ error: "Sign-in required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const authenticatedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: authorization } },
    });
    const { data: { user }, error: userError } = await authenticatedClient.auth.getUser();

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Sign-in required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: isAdmin, error: roleError } = await authenticatedClient.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });

    if (roleError || isAdmin !== true) {
      return new Response(
        JSON.stringify({ error: "Administrator access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const requestBody: unknown = await req.json();
    const postId =
      typeof requestBody === "object" && requestBody !== null && "postId" in requestBody
        ? requestBody.postId
        : null;

    if (typeof postId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(postId)) {
      return new Response(
        JSON.stringify({ error: "Invalid post selection" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY
    );

    // Only administrators may share an article after it is publicly published.
    const { data: post, error: postError } = await supabase
      .from("blog_posts")
      .select("title, excerpt, slug")
      .eq("id", postId)
      .eq("published", true)
      .single();

    if (postError || !post) {
      throw new Error("Blog post not found");
    }

    // Fetch LinkedIn settings
    const { data: settings, error: settingsError } = await supabase
      .from("linkedin_settings")
      .select("access_token, expires_at, auto_share_enabled")
      .limit(1)
      .single();

    if (settingsError || !settings || !settings.auto_share_enabled || !settings.access_token) {
      console.log("LinkedIn auto-sharing not configured or disabled");
      return new Response(
        JSON.stringify({ success: false, message: "LinkedIn sharing not configured" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    // Check if token is expired
    if (settings.expires_at && new Date(settings.expires_at) < new Date()) {
      console.log("LinkedIn access token expired");
      return new Response(
        JSON.stringify({ success: false, message: "LinkedIn token expired" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 401,
        }
      );
    }

    const postUrl = `${Deno.env.get("SUPABASE_URL")?.replace("supabase.co", "lovableproject.com")}/blog/${post.slug}`;
    
    // Share to LinkedIn
    const linkedInResponse = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${settings.access_token}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        author: "urn:li:person:YOUR_PERSON_URN",
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: {
              text: `${post.title}\n\n${post.excerpt}\n\nRead more: ${postUrl}`,
            },
            shareMediaCategory: "ARTICLE",
            media: [
              {
                status: "READY",
                originalUrl: postUrl,
              },
            ],
          },
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      }),
    });

    if (!linkedInResponse.ok) {
      const errorText = await linkedInResponse.text();
      console.error("LinkedIn API error:", errorText);
      throw new Error(`LinkedIn API error: ${linkedInResponse.status}`);
    }

    console.log(`Successfully shared blog post "${post.title}" to LinkedIn`);

    return new Response(
      JSON.stringify({ success: true, message: "Post shared to LinkedIn" }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error sharing to LinkedIn:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
