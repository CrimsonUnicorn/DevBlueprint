import { z } from "zod";
import { failure, handle, json } from "@/server/http";
import { clearRecoverySession, session } from "@/server/session";

const email = z.email().max(254);
const password = z.string().min(8).max(72)
  .refine(value => new TextEncoder().encode(value).length <= 72);
const tokenHash = z.string().min(1).max(256);
const input = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("sign-up"), email, password }),
  z.strictObject({ action: z.enum(["forgot-password", "resend-confirmation"]), email }),
  z.strictObject({ action: z.literal("confirm-email"), tokenHash }),
  z.strictObject({ action: z.literal("confirm-recovery"), tokenHash }),
  z.strictObject({ action: z.literal("reset-password"), password, userId: z.uuid() }),
]);

export function POST(request: Request) {
  return handle(request, async body => {
    const command = input.parse(body);
    switch (command.action) {
      case "sign-up": {
        const auth = await session();
        const { data, error } = await auth.signUp({ email: command.email, password: command.password });
        if (error?.code === "signup_disabled")
          return failure(403, "SIGNUP_DISABLED", "Registration is closed. If you have a pilot account, sign in.");
        if (error?.code === "weak_password")
          return failure(422, "WEAK_PASSWORD", "Choose a stronger password and try again.");
        if (error && error.code !== "email_exists" && error.code !== "user_already_exists")
          return failure(503, "SIGNUP_FAILED", "Could not start sign-up. Try again later.");
        return json({ signedIn: !!data.session });
      }
      case "forgot-password":
      case "resend-confirmation": {
        const recovery = command.action === "forgot-password";
        const auth = await session(recovery ? "recovery" : undefined);
        const { error } = recovery ? await auth.resetPasswordForEmail(command.email)
          : await auth.resend({ type: "signup", email: command.email });
        if (error && (!error.status || error.status >= 500))
          return failure(503, "EMAIL_FAILED", "Could not request the email. Try again later.");
        return json({ accepted: true }, 202);
      }
      case "confirm-email":
      case "confirm-recovery": {
        const recovery = command.action === "confirm-recovery";
        const auth = await session(recovery ? "recovery" : undefined);
        const { data, error } = await auth.verifyOtp({
          token_hash: command.tokenHash, type: recovery ? "recovery" : "email",
        });
        if (error && (!error.status || error.status >= 500))
          return failure(503, "VERIFY_FAILED", "Could not verify this link. Try again later.");
        if (!data.session)
          return failure(400, "INVALID_LINK", "This link is invalid or expired. Request a new email.");
        return json({ verified: true });
      }
      case "reset-password": {
        const auth = await session("recovery");
        const { data } = await auth.getUser();
        if (data.user?.id !== command.userId)
          return failure(401, "RECOVERY_REQUIRED", "Your reset session has expired or changed. Open a fresh reset link.");
        const { error } = await auth.updateUser({ password: command.password });
        if (error?.code === "same_password" || error?.code === "weak_password")
          return failure(422, "PASSWORD_REJECTED", "Choose a stronger password you have not used for this account.");
        if (error)
          return failure(503, "RESET_FAILED", "Could not save your password. Try again or request a new reset link.");
        await auth.signOut({ scope: "local" }).catch(() => undefined);
        await clearRecoverySession();
        return json({ updated: true });
      }
    }
  });
}
