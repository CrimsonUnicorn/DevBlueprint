import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const recoveryCookie = "devblueprint-recovery";

export async function session(purpose?: "recovery") {
  const jar = await cookies();
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Auth unavailable");
  return createServerClient(url, key, {
    cookieOptions: purpose === "recovery" ? { name: recoveryCookie } : undefined,
    cookies: {
      getAll: () => jar.getAll(),
      setAll(entries) {
        for (const { name, value, options } of entries) {
          jar.set(name, value, {
            ...options, httpOnly: true, sameSite: "lax",
            ...(purpose === "recovery" && value ? { maxAge: 15 * 60 } : {}),
            secure: process.env.APP_ORIGIN?.startsWith("https://") ?? true,
          });
        }
      },
    },
  }).auth;
}

function isRecoveryCookie(name: string) {
  return name === recoveryCookie || name.startsWith(recoveryCookie + ".");
}

export async function recoveryAccount() {
  const jar = await cookies();
  if (!jar.getAll().some(cookie => cookie.value && isRecoveryCookie(cookie.name))) return null;
  try {
    const auth = await session("recovery");
    const { data } = await auth.getUser();
    return data.user?.email ? { id: data.user.id, email: data.user.email } : null;
  } catch {
    return null;
  }
}

export async function clearRecoverySession() {
  const jar = await cookies();
  for (const { name } of jar.getAll()) {
    if (isRecoveryCookie(name)) jar.delete(name);
  }
}
