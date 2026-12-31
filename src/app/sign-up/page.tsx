import { AccountForm } from "../auth-form";

export default async function SignUp({ searchParams }: PageProps<"/sign-up">) {
  const { resend } = await searchParams;
  return <AccountForm page={resend === "1" ? "resend-confirmation" : "sign-up"} />;
}
