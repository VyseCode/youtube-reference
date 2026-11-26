import Link from "next/link";
import { UploadForm } from "@/components/UploadForm";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Channel } from "@/models/Channel";

export const metadata = { title: "Upload" };

export default async function UploadPage() {
  const session = await getSession();
  await connectDB();
  const channel = await Channel.findOne({ owner: session?.userId }).select("_id").lean();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-2 text-2xl font-bold">Upload video</h1>
      <p className="mb-6 text-sm text-[#aaa]">
        Simulated upload — your file is stored locally and served through a media route.
      </p>
      {channel ? (
        <UploadForm />
      ) : (
        <div className="rounded-xl border border-[#303030] bg-[#181818] p-8 text-center">
          <h2 className="text-lg font-semibold">Create a channel first</h2>
          <p className="mt-2 text-sm text-[#aaa]">Videos need a channel to be published.</p>
          <Link href="/channel/new" className="mt-4 inline-block rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold">
            Create channel
          </Link>
        </div>
      )}
    </div>
  );
}
