import { personalAIEnabled } from "@/server/generation-config";
import Workspace from "./workspace";

export const dynamic = "force-dynamic";

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  return <Workspace connectionsEnabled={personalAIEnabled()}>{children}</Workspace>;
}
