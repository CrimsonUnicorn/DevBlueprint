import { recoveryAccount } from "@/server/session";
import { AccountForm } from "../auth-form";

export default async function ResetPassword() {
  return <AccountForm page="reset-password" account={await recoveryAccount()} />;
}
