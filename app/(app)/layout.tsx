import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Channel } from "@/models/Channel";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  if (!session) redirect("/login");

  await connectDB();
  const [user, channel] = await Promise.all([
    User.findById(session.userId).select("name avatarUrl").lean(),
    Channel.findOne({ owner: session.userId }).select("_id").lean(),
  ]);
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen">
      <Header
        user={{
          name: user.name,
          avatarUrl: user.avatarUrl ?? "",
          channelId: channel ? channel._id.toString() : null,
        }}
      />
      <main className="mx-auto max-w-[1600px] px-3 py-6 sm:px-5">{children}</main>
    </div>
  );
}
