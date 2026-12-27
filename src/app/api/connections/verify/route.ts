import { readPersonalPermit } from "@/server/personal-generation";
import { failure, json } from "@/server/http";

export async function POST(request: Request) {
  try {
    const permit = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const claims = permit && permit.length <= 4096 ? readPersonalPermit(permit) : null;
    return claims ? json(claims) : failure(403, "PERMIT", "Invalid or expired permit.");
  } catch {
    return failure(403, "PERMIT", "Invalid or expired permit.");
  }
}
