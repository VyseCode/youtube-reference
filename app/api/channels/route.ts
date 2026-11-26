import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, isDuplicateKeyError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Channel } from "@/models/Channel";
import { queryChannels } from "@/lib/queries";

const createSchema = z.object({
  name: z.string().trim().min(2, "Channel name must be at least 2 characters").max(100),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,30}$/, "Handle must be 3-30 letters, numbers or underscores"),
  description: z.string().max(2000).optional().default(""),
});

export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    await connectDB();
    const result = await queryChannels({
      viewerId: session?.userId ?? "",
      q: searchParams.get("q") ?? "",
      sort: searchParams.get("sort") === "new" ? "new" : "popular",
      page: Number(searchParams.get("page") ?? 1),
      limit: Number(searchParams.get("limit") ?? 12),
    });
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const body = createSchema.parse(await readJson(request));
    await connectDB();

    if (await Channel.exists({ owner: session.userId })) {
      return fail("You already have a channel", 409);
    }

    const channel = await Channel.create({
      owner: session.userId,
      name: body.name,
      handle: body.handle,
      description: body.description,
    });

    return ok(
      {
        channel: {
          id: channel._id.toString(),
          ownerId: channel.owner.toString(),
          name: channel.name,
          handle: channel.handle,
          description: channel.description,
          avatarUrl: "",
          bannerUrl: "",
          subscribersCount: 0,
          videosCount: 0,
          createdAt: channel.createdAt.toISOString(),
          subscribedByMe: false,
        },
      },
      201,
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return fail("That handle is already taken", 409);
    }
    return handleError(error);
  }
}
