import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Subscription } from "@/models/Subscription";
import { queryVideos } from "@/lib/queries";
import { ALLOWED_MIME_TYPES, MAX_UPLOAD_BYTES, saveMedia } from "@/lib/media";
import { Channel } from "@/models/Channel";
import { z } from "zod";
import { Video } from "@/models/Video";

const uploadSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().max(10000).optional().default(""),
  tags: z.string().max(500).optional().default(""),
  visibility: z.enum(["public", "unlisted", "private"]).optional().default("public"),
});

export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    await connectDB();

    let channelIds: string[] | undefined;
    if (searchParams.get("feed") === "subscriptions") {
      if (!session) return fail("You must be signed in", 401);
      const subs = await Subscription.find({ subscriber: session.userId })
        .select("channel")
        .lean();
      channelIds = subs.map((sub) => sub.channel.toString());
    }

    const result = await queryVideos({
      viewerId: session?.userId ?? "",
      q: searchParams.get("q") ?? "",
      sort: searchParams.get("sort") === "popular" ? "popular" : "new",
      page: Number(searchParams.get("page") ?? 1),
      limit: Number(searchParams.get("limit") ?? 12),
      channelIds,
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

    const form = await request.formData();
    const parsed = uploadSchema.safeParse({
      title: form.get("title"),
      description: form.get("description") ?? "",
      tags: form.get("tags") ?? "",
      visibility: form.get("visibility") ?? "public",
    });
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid upload", 400);
    }

    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return fail("Choose a video file to upload", 400);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return fail("Video exceeds the 25 MB upload limit", 413);
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return fail("Unsupported file type. Upload MP4, WebM, OGG or MOV.", 415);
    }

    await connectDB();
    const channel = await Channel.findOne({ owner: session.userId }).select("_id").lean();
    if (!channel) return fail("Create a channel before uploading", 400);

    const tags = parsed.data.tags
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 12);

    const video = await Video.create({
      channel: channel._id,
      uploader: session.userId,
      title: parsed.data.title,
      description: parsed.data.description,
      tags,
      visibility: parsed.data.visibility,
    });

    const mediaName = await saveMedia(video._id.toString(), file);
    video.mediaUrl = `/api/media/${video._id.toString()}`;
    video.mediaName = mediaName;
    video.mimeType = file.type;
    video.sizeBytes = file.size;
    await video.save();
    await Channel.updateOne({ _id: channel._id }, { $inc: { videosCount: 1 } });

    const channelInfo = await Channel.findById(channel._id)
      .select("name handle avatarUrl")
      .lean();
    return ok(
      {
        video: {
          id: video._id.toString(),
          title: video.title,
          description: video.description,
          tags: video.tags,
          thumbnailUrl: "",
          mediaUrl: video.mediaUrl,
          visibility: video.visibility,
          viewsCount: 0,
          likesCount: 0,
          dislikesCount: 0,
          commentsCount: 0,
          createdAt: video.createdAt.toISOString(),
          channel: {
            id: channel._id.toString(),
            name: channelInfo?.name ?? "",
            handle: channelInfo?.handle ?? "",
            avatarUrl: channelInfo?.avatarUrl ?? "",
          },
          myReaction: null,
          canEdit: true,
          hasMedia: true,
        },
      },
      201,
    );
  } catch (error) {
    return handleError(error);
  }
}
