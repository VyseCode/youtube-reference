import { getSession } from "@/lib/auth";
import { fail, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Channel } from "@/models/Channel";

export async function GET() {
  const session = await getSession();
  if (!session) return fail("Not signed in", 401);

  await connectDB();
  const [user, channel] = await Promise.all([
    User.findById(session.userId).select("name email avatarUrl").lean(),
    Channel.findOne({ owner: session.userId })
      .select("name handle avatarUrl")
      .lean(),
  ]);
  if (!user) return fail("Account not found", 401);

  return ok({
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl ?? "",
    },
    channel: channel
      ? {
          id: channel._id.toString(),
          name: channel.name,
          handle: channel.handle,
          avatarUrl: channel.avatarUrl ?? "",
        }
      : null,
  });
}
