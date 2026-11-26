import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Channel } from "@/models/Channel";
import { Subscription } from "@/models/Subscription";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid channel id"),
});

export async function POST(
  _request: Request,
  context: RouteContext<"/api/channels/[id]/subscribe">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    await connectDB();

    const channel = await Channel.findById(id).select("owner").lean();
    if (!channel) return fail("Channel not found", 404);
    if (channel.owner.toString() === session.userId) {
      return fail("You cannot subscribe to your own channel", 400);
    }

    const existing = await Subscription.findOne({
      subscriber: session.userId,
      channel: id,
    });
    let subscribed: boolean;

    if (existing) {
      await existing.deleteOne();
      await Channel.updateOne(
        { _id: id, subscribersCount: { $gt: 0 } },
        { $inc: { subscribersCount: -1 } },
      );
      subscribed = false;
    } else {
      await Subscription.create({ subscriber: session.userId, channel: id });
      await Channel.updateOne({ _id: id }, { $inc: { subscribersCount: 1 } });
      subscribed = true;
    }

    const updated = await Channel.findById(id).select("subscribersCount").lean();
    return ok({ subscribed, subscribersCount: updated?.subscribersCount ?? 0 });
  } catch (error) {
    return handleError(error);
  }
}
