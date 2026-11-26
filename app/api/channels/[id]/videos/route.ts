import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { queryVideos } from "@/lib/queries";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid channel id"),
});

export async function GET(
  request: Request,
  context: RouteContext<"/api/channels/[id]/videos">,
) {
  try {
    const session = await getSession();
    const { id } = paramsSchema.parse(await context.params);
    const { searchParams } = new URL(request.url);
    await connectDB();
    const result = await queryVideos({
      viewerId: session?.userId ?? "",
      channelIds: [id],
      sort: searchParams.get("sort") === "popular" ? "popular" : "new",
      page: Number(searchParams.get("page") ?? 1),
      limit: Number(searchParams.get("limit") ?? 12),
    });
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}
