import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function session() {
  const jar = await cookies();
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Auth unavailable");
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(entries) {
        for (const { name, value, options } of entries) {
          jar.set(name, value, {
            ...options, httpOnly: true, sameSite: "lax",
            secure: process.env.APP_ORIGIN?.startsWith("https://") ?? true,
          });
        }
      },
    },
  }).auth;
}
