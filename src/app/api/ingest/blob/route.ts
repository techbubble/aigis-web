import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSession } from "@/lib/tenancy";
import { hasFeature } from "@/lib/plans";

export const dynamic = "force-dynamic";

// Client-to-Blob upload token so 300–1,000 page packets skip the serverless body limit.
export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.org) return Response.json({ error: "Sign in to upload" }, { status: 401 });
  if (!session.superAdmin && !hasFeature(session.org.plan, "stories")) {
    return Response.json({ error: "Upgrade to Solo or Pro to upload Phase I packages." }, { status: 403 });
  }
  const body = (await req.json()) as HandleUploadBody;
  const json = await handleUpload({
    body,
    request: req,
    onBeforeGenerateToken: async (pathname) => {
      if (!/^aigis\/uploads\/[a-zA-Z0-9._-]+$/.test(pathname)) throw new Error("Invalid upload path");
      return {
        allowedContentTypes: [
          "application/pdf",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "text/plain",
          "text/csv",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "image/jpeg",
          "image/png",
          "image/webp",
        ],
        maximumSizeInBytes: 200 * 1024 * 1024,
        addRandomSuffix: false,
        tokenPayload: JSON.stringify({ org: session.org!.id, email: session.user.email }),
      };
    },
  });
  return Response.json(json);
}
