import { personalAIEnabled } from "@/server/generation-config";
import ConnectionsPage from "./connection-form";

export default function Page() {
  return personalAIEnabled() ? <ConnectionsPage /> : <p>Personal AI connections are disabled.</p>;
}
