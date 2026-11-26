import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, isDuplicateKeyError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Channel } from "@/models/Channel";
import { getChannelDTO } from "@/lib/queries";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid channel id"),
});

const updateSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    description: z.string().max(2000).optional(),
    avatarUrl: z.string().max(500).optional(),
    bannerUrl: z.string().max(500).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field");

export async function GET(
  _request: Request,
  context: RouteContext<"/api/channels/[id]">,
) {
  try {
    const session = await getSession();
    const { id } = paramsSchema.parse(await context.params);
    await connectDB();
    const channel = await getChannelDTO(id, session?.userId ?? "");
    if (!channel) return fail("Channel not found", 404);
    return ok({ channel });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/channels/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    const body = updateSchema.parse(await readJson(request));
    await connectDB();

    const channel = await Channel.findById(id);
    if (!channel) return fail("Channel not found", 404);
    if (channel.owner.toString() !== session.userId) {
      return fail("You do not own this channel", 403);
    }

    if (body.name !== undefined) channel.name = body.name;
    if (body.description !== undefined) channel.description = body.description;
    if (body.avatarUrl !== undefined) channel.avatarUrl = body.avatarUrl;
    if (body.bannerUrl !== undefined) channel.bannerUrl = body.bannerUrl;
    await channel.save();

    return ok({ channel: await getChannelDTO(id, session.userId) });
  } catch (error) {
    if (isDuplicateKeyError(error)) return fail("That handle is already taken", 409);
    return handleError(error);
  }
}
