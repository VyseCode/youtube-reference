import { Types } from "mongoose";
import { Channel } from "@/models/Channel";
import { Video } from "@/models/Video";
import { VideoReaction } from "@/models/VideoReaction";
import { Subscription } from "@/models/Subscription";
import { Comment } from "@/models/Comment";
import { CommentLike } from "@/models/CommentLike";
import { Playlist } from "@/models/Playlist";
import type {
  ChannelDTO,
  ChannelSummaryDTO,
  CommentDTO,
  Paginated,
  PlaylistDTO,
  ReactionValue,
  VideoDTO,
} from "@/lib/types";

type LeanChannel = {
  _id: Types.ObjectId;
  owner?: Types.ObjectId;
  name: string;
  handle: string;
  avatarUrl?: string;
  description?: string;
  bannerUrl?: string;
  subscribersCount?: number;
  videosCount?: number;
  createdAt: Date;
};

export type LeanVideo = {
  _id: Types.ObjectId;
  title: string;
  description?: string;
  tags?: string[];
  thumbnailUrl?: string;
  mediaUrl?: string;
  visibility: "public" | "unlisted" | "private";
  viewsCount?: number;
  likesCount?: number;
  dislikesCount?: number;
  commentsCount?: number;
  createdAt: Date;
  uploader?: Types.ObjectId;
  channel: LeanChannel | null;
};

type LeanReaction = { video: Types.ObjectId; value: ReactionValue };

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function validId(id: string) {
  return Types.ObjectId.isValid(id);
}

function toChannelSummary(channel: LeanChannel | null): ChannelSummaryDTO {
  if (!channel) return { id: "", name: "Unknown channel", handle: "", avatarUrl: "" };
  return {
    id: channel._id.toString(),
    name: channel.name,
    handle: channel.handle ?? "",
    avatarUrl: channel.avatarUrl ?? "",
  };
}

export async function toVideoDTOs(
  videos: LeanVideo[],
  viewerId: string,
): Promise<VideoDTO[]> {
  let reactions: LeanReaction[] = [];
  if (videos.length && validId(viewerId)) {
    reactions = (await VideoReaction.find({
      user: viewerId,
      video: { $in: videos.map((video) => video._id) },
    })
      .select("video value")
      .lean()) as unknown as LeanReaction[];
  }
  const reactionMap = new Map(
    reactions.map((reaction) => [reaction.video.toString(), reaction.value]),
  );

  return videos.map((video) => ({
    id: video._id.toString(),
    title: video.title,
    description: video.description ?? "",
    tags: video.tags ?? [],
    thumbnailUrl: video.thumbnailUrl ?? "",
    mediaUrl: video.mediaUrl ?? "",
    visibility: video.visibility,
    viewsCount: video.viewsCount ?? 0,
    likesCount: video.likesCount ?? 0,
    dislikesCount: video.dislikesCount ?? 0,
    commentsCount: video.commentsCount ?? 0,
    createdAt: video.createdAt.toISOString(),
    channel: toChannelSummary(video.channel),
    myReaction: reactionMap.get(video._id.toString()) ?? null,
    canEdit: Boolean(viewerId && video.uploader?.toString() === viewerId),
    hasMedia: Boolean(video.mediaUrl),
  }));
}

type QueryVideosOptions = {
  viewerId?: string;
  q?: string;
  sort?: "new" | "popular";
  page?: number;
  limit?: number;
  channelIds?: string[];
  uploaderId?: string;
  includePrivate?: boolean;
};

export async function queryVideos(
  options: QueryVideosOptions = {},
): Promise<Paginated<VideoDTO>> {
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const limit = Math.min(50, Math.max(1, Math.floor(options.limit ?? 12)));

  const and: Record<string, unknown>[] = [];
  if (!options.includePrivate) and.push({ visibility: "public" });
  if (options.channelIds) {
    and.push({ channel: { $in: options.channelIds.filter(validId) } });
  }
  if (options.uploaderId && validId(options.uploaderId)) {
    and.push({ uploader: new Types.ObjectId(options.uploaderId) });
  }
  const term = (options.q ?? "").trim();
  if (term) {
    const regex = new RegExp(escapeRegex(term), "i");
    and.push({ $or: [{ title: regex }, { description: regex }, { tags: regex }] });
  }
  const filter = and.length ? { $and: and } : {};

  const sort: Record<string, 1 | -1> =
    options.sort === "popular" ? { viewsCount: -1, _id: -1 } : { createdAt: -1, _id: -1 };
  const [docs, total] = await Promise.all([
    Video.find(filter)
      .populate("channel", "name handle avatarUrl")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Video.countDocuments(filter),
  ]);

  const videos = (await toVideoDTOs(docs as unknown as LeanVideo[], options.viewerId ?? ""));
  return {
    items: videos,
    page,
    limit,
    total,
    hasMore: page * limit < total,
  };
}

export async function queryChannels(options: {
  viewerId?: string;
  q?: string;
  sort?: "popular" | "new";
  page?: number;
  limit?: number;
} = {}): Promise<Paginated<ChannelDTO>> {
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const limit = Math.min(50, Math.max(1, Math.floor(options.limit ?? 12)));
  const filter: Record<string, unknown> = {};
  const term = (options.q ?? "").trim();
  if (term) {
    const regex = new RegExp(escapeRegex(term), "i");
    filter.$or = [{ name: regex }, { handle: regex }, { description: regex }];
  }
  const sort: Record<string, 1 | -1> =
    options.sort === "new" ? { createdAt: -1 } : { subscribersCount: -1 };

  const [docs, total] = await Promise.all([
    Channel.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Channel.countDocuments(filter),
  ]);

  const channels = docs as unknown as LeanChannel[];
  let subscribedIds = new Set<string>();
  if (options.viewerId && validId(options.viewerId) && channels.length) {
    const subs = await Subscription.find({
      subscriber: options.viewerId,
      channel: { $in: channels.map((channel) => channel._id) },
    })
      .select("channel")
      .lean();
    subscribedIds = new Set(subs.map((sub) => sub.channel.toString()));
  }

  return {
    items: channels.map<ChannelDTO>((channel) => ({
      id: channel._id.toString(),
      ownerId: channel.owner?.toString() ?? "",
      name: channel.name,
      handle: channel.handle,
      avatarUrl: channel.avatarUrl ?? "",
      description: channel.description ?? "",
      bannerUrl: channel.bannerUrl ?? "",
      subscribersCount: channel.subscribersCount ?? 0,
      videosCount: channel.videosCount ?? 0,
      createdAt: channel.createdAt.toISOString(),
      subscribedByMe: subscribedIds.has(channel._id.toString()),
    })),
    page,
    limit,
    total,
    hasMore: page * limit < total,
  };
}

export async function getChannelDTO(
  channelId: string,
  viewerId?: string,
): Promise<ChannelDTO | null> {
  if (!validId(channelId)) return null;
  const doc = (await Channel.findById(channelId).lean()) as unknown as LeanChannel | null;
  if (!doc) return null;
  const subscribedByMe = Boolean(
    viewerId &&
      validId(viewerId) &&
      (await Subscription.exists({ subscriber: viewerId, channel: channelId })),
  );
  return {
    id: doc._id.toString(),
    ownerId: doc.owner?.toString() ?? "",
    name: doc.name,
    handle: doc.handle,
    avatarUrl: doc.avatarUrl ?? "",
    description: doc.description ?? "",
    bannerUrl: doc.bannerUrl ?? "",
    subscribersCount: doc.subscribersCount ?? 0,
    videosCount: doc.videosCount ?? 0,
    createdAt: doc.createdAt.toISOString(),
    subscribedByMe,
  };
}

type LeanComment = {
  _id: Types.ObjectId;
  video: Types.ObjectId;
  parent: Types.ObjectId | null;
  content: string;
  likesCount?: number;
  createdAt: Date;
  author: { _id: Types.ObjectId; name: string; avatarUrl?: string } | null;
};

export async function getCommentsTree(
  videoId: string,
  viewerId: string,
): Promise<CommentDTO[]> {
  const docs = (await Comment.find({ video: videoId })
    .sort({ createdAt: 1 })
    .limit(500)
    .populate("author", "name avatarUrl")
    .lean()) as unknown as LeanComment[];

  let likedIds = new Set<string>();
  if (docs.length && validId(viewerId)) {
    const likes = await CommentLike.find({
      user: viewerId,
      comment: { $in: docs.map((doc) => doc._id) },
    })
      .select("comment")
      .lean();
    likedIds = new Set(likes.map((like) => like.comment.toString()));
  }

  const byId = new Map<string, CommentDTO>();
  const roots: CommentDTO[] = [];
  for (const doc of docs) {
    const dto: CommentDTO = {
      id: doc._id.toString(),
      content: doc.content,
      createdAt: doc.createdAt.toISOString(),
      author: doc.author
        ? {
            id: doc.author._id.toString(),
            name: doc.author.name,
            avatarUrl: doc.author.avatarUrl ?? "",
          }
        : { id: "", name: "Former member", avatarUrl: "" },
      likesCount: doc.likesCount ?? 0,
      likedByMe: likedIds.has(doc._id.toString()),
      replies: [],
    };
    byId.set(dto.id, dto);
  }
  for (const doc of docs) {
    const dto = byId.get(doc._id.toString());
    if (!dto) continue;
    const parent = doc.parent ? byId.get(doc.parent.toString()) : undefined;
    if (parent) parent.replies.push(dto);
    else roots.push(dto);
  }
  return roots;
}

export async function getPlaylistDTOs(
  ownerId: string,
  viewerId: string,
): Promise<PlaylistDTO[]> {
  if (!validId(ownerId)) return [];
  const docs = await Playlist.find({ owner: ownerId })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  return Promise.all(docs.map((doc) => toPlaylistDTO(doc, viewerId)));
}

export async function toPlaylistDTO(
  doc: {
    _id: Types.ObjectId;
    name: string;
    description?: string;
    createdAt: Date;
    videos: Array<{ _id: Types.ObjectId; video: Types.ObjectId; addedAt: Date }>;
  },
  viewerId: string,
): Promise<PlaylistDTO> {
  const videoIds = doc.videos.map((entry) => entry.video.toString());
  let videoDTOs: VideoDTO[] = [];
  if (videoIds.length) {
    const videoDocs = (await Video.find({ _id: { $in: videoIds } })
      .populate("channel", "name handle avatarUrl")
      .lean()) as unknown as LeanVideo[];
    videoDTOs = await toVideoDTOs(videoDocs, viewerId);
  }
  const byId = new Map(videoDTOs.map((video) => [video.id, video]));
  return {
    id: doc._id.toString(),
    name: doc.name,
    description: doc.description ?? "",
    createdAt: doc.createdAt.toISOString(),
    videoCount: videoIds.length,
    videos: doc.videos.map((entry) => ({
      id: entry._id.toString(),
      addedAt: entry.addedAt.toISOString(),
      video: byId.get(entry.video.toString()) ?? null,
    })),
  };
}

export async function getStudioStats(ownerId: string) {
  if (!validId(ownerId)) {
    return { videos: 0, views: 0, likes: 0, dislikes: 0, comments: 0, subscribers: 0, revenueEstimate: 0 };
  }
  const [channel] = await Promise.all([Channel.findOne({ owner: ownerId }).lean()]);
  const [aggregate] = await Video.aggregate([
    { $match: { uploader: new Types.ObjectId(ownerId) } },
    {
      $group: {
        _id: null,
        videos: { $sum: 1 },
        views: { $sum: "$viewsCount" },
        likes: { $sum: "$likesCount" },
        dislikes: { $sum: "$dislikesCount" },
        comments: { $sum: "$commentsCount" },
      },
    },
  ]);
  const videos = aggregate?.videos ?? 0;
  const views = aggregate?.views ?? 0;
  return {
    videos,
    views,
    likes: aggregate?.likes ?? 0,
    dislikes: aggregate?.dislikes ?? 0,
    comments: aggregate?.comments ?? 0,
    subscribers: channel?.subscribersCount ?? 0,
    revenueEstimate: Math.round(views * 0.0025 * 100) / 100,
  };
}
