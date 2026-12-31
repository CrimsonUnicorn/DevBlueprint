import { personalAIEnabled } from "@/server/generation-config";
import ConnectionsPage from "./connection-form";

export default function Page() {
  return <ConnectionsPage enabled={personalAIEnabled()} />;
}
