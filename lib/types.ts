export type Visibility = "public" | "unlisted" | "private";
export type ReactionValue = "like" | "dislike";

export type ChannelSummaryDTO = {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
};

export type ChannelDTO = ChannelSummaryDTO & {
  ownerId: string;
  description: string;
  bannerUrl: string;
  subscribersCount: number;
  videosCount: number;
  createdAt: string;
  subscribedByMe: boolean;
};

export type VideoDTO = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  thumbnailUrl: string;
  mediaUrl: string;
  visibility: Visibility;
  viewsCount: number;
  likesCount: number;
  dislikesCount: number;
  commentsCount: number;
  createdAt: string;
  channel: ChannelSummaryDTO;
  myReaction: ReactionValue | null;
  canEdit: boolean;
  hasMedia: boolean;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
};

export type CommentDTO = {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; avatarUrl: string };
  likesCount: number;
  likedByMe: boolean;
  replies: CommentDTO[];
};

export type PlaylistDTO = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  videoCount: number;
  videos: Array<{ id: string; addedAt: string; video: VideoDTO | null }>;
};
