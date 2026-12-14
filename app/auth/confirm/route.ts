import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const next = url.searchParams.get("next") ?? "/dashboard";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  if (!tokenHash || !type) return NextResponse.redirect(new URL("/login?error=invalid_link", url.origin));

  const response = NextResponse.redirect(new URL(safeNext, url.origin));
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet: { name: string; value: string; options?: Parameters<typeof response.cookies.set>[2] }[]) =>
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options)),
      },
    }
  );
  const allowedTypes = ["invite", "email", "signup", "magiclink"];
  if (!allowedTypes.includes(type)) return NextResponse.redirect(new URL("/login?error=invalid_link", url.origin));
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as "invite" | "email" | "signup" | "magiclink" });
  if (error) return NextResponse.redirect(new URL("/login?error=expired_link", url.origin));
  return response;
}
