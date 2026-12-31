import { z } from "zod";
import { handle, json, failure } from "@/server/http";
import { session } from "@/server/session";

export function GET(request: Request) {
  return handle(request, async () => {
    const auth = await session();
    const { data, error } = await auth.getUser();
    if (error || !data.user) return failure(401, "SESSION", "Sign in to continue.");
    return json({ signedIn: true });
  });
}

export function POST(request: Request) {
  return handle(request, async body => {
    const auth = await session();
    const credentials = z.strictObject({ email: z.email(), password: z.string().min(1) }).parse(body);
    const { error } = await auth.signInWithPassword(credentials);
    if (error) return failure(401, "SIGN_IN", "Sign-in failed. Check your credentials.");
    return json({ signedIn: true });
  });
}

export function DELETE(request: Request) {
  return handle(request, async body => {
    z.strictObject({}).parse(body);
    const auth = await session();
    const { error } = await auth.signOut({ scope: "local" });
    if (error) return failure(503, "SIGN_OUT", "Could not sign out. Try again.");
    return json({ signedIn: false });
  });
}
