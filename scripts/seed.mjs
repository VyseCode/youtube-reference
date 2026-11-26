import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/youtube_ref";
const STORAGE = path.join(process.cwd(), "storage");

const TINY_MP4_BASE64 =
  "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";

const objectId = mongoose.Schema.Types.ObjectId;

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    password: String,
    avatarUrl: String,
    bannerUrl: String,
  },
  { timestamps: true },
);
userSchema.index({ name: "text" });

const channelSchema = new mongoose.Schema(
  {
    owner: { type: objectId, ref: "User", unique: true, required: true },
    name: String,
    handle: { type: String, unique: true, lowercase: true },
    description: String,
    avatarUrl: String,
    bannerUrl: String,
    subscribersCount: { type: Number, default: 0 },
    videosCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
channelSchema.index({ name: "text", handle: "text", description: "text" });
channelSchema.index({ subscribersCount: -1 });
channelSchema.index({ createdAt: -1 });

const subscriptionSchema = new mongoose.Schema(
  { subscriber: { type: objectId, ref: "User" }, channel: { type: objectId, ref: "Channel" } },
  { timestamps: { createdAt: true, updatedAt: false } },
);
subscriptionSchema.index({ subscriber: 1, channel: 1 }, { unique: true });
subscriptionSchema.index({ channel: 1, createdAt: -1 });
subscriptionSchema.index({ subscriber: 1, createdAt: -1 });

const videoSchema = new mongoose.Schema(
  {
    channel: { type: objectId, ref: "Channel" },
    uploader: { type: objectId, ref: "User" },
    title: String,
    description: String,
    tags: [String],
    thumbnailUrl: String,
    mediaUrl: String,
    mediaName: String,
    mimeType: String,
    sizeBytes: Number,
    durationSec: Number,
    visibility: { type: String, enum: ["public", "unlisted", "private"], default: "public" },
    viewsCount: { type: Number, default: 0 },
    likesCount: { type: Number, default: 0 },
    dislikesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
videoSchema.index({ createdAt: -1 });
videoSchema.index({ viewsCount: -1 });
videoSchema.index({ channel: 1, createdAt: -1 });
videoSchema.index({ visibility: 1, createdAt: -1 });
videoSchema.index({ title: "text", description: "text", tags: "text" });

const reactionSchema = new mongoose.Schema(
  { video: objectId, user: objectId, value: { type: String, enum: ["like", "dislike"] } },
  { timestamps: { createdAt: true, updatedAt: false } },
);
reactionSchema.index({ video: 1, user: 1 }, { unique: true });

const commentSchema = new mongoose.Schema(
  {
    video: objectId,
    author: objectId,
    parent: { type: objectId, default: null },
    content: String,
    likesCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
commentSchema.index({ video: 1, parent: 1, createdAt: 1 });
commentSchema.index({ parent: 1 });

const commentLikeSchema = new mongoose.Schema(
  { comment: objectId, user: objectId },
  { timestamps: { createdAt: true, updatedAt: false } },
);
commentLikeSchema.index({ comment: 1, user: 1 }, { unique: true });

const playlistSchema = new mongoose.Schema(
  {
    owner: objectId,
    name: String,
    description: String,
    videos: [{ video: objectId, addedAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true },
);
playlistSchema.index({ owner: 1, createdAt: -1 });

const historySchema = new mongoose.Schema(
  { user: objectId, video: objectId, watchedAt: { type: Date, default: Date.now } },
  { timestamps: false },
);
historySchema.index({ user: 1, video: 1 }, { unique: true });
historySchema.index({ user: 1, watchedAt: -1 });

const User = mongoose.model("User", userSchema);
const Channel = mongoose.model("Channel", channelSchema);
const Subscription = mongoose.model("Subscription", subscriptionSchema);
const Video = mongoose.model("Video", videoSchema);
const VideoReaction = mongoose.model("VideoReaction", reactionSchema);
const Comment = mongoose.model("Comment", commentSchema);
const CommentLike = mongoose.model("CommentLike", commentLikeSchema);
const Playlist = mongoose.model("Playlist", playlistSchema);
const WatchHistory = mongoose.model("WatchHistory", historySchema);

const people = [
  { email: "alex@example.com", name: "Alex Morgan", handle: "alexcodes", channel: "Alex Codes", bio: "Backend engineer. I make videos about Node.js, APIs and TypeScript." },
  { email: "priya@example.com", name: "Priya Sharma", handle: "priyacreates", channel: "Priya Creates", bio: "Product designer sharing Figma, design systems and color theory." },
  { email: "marcus@example.com", name: "Marcus Lee", handle: "dataworks", channel: "DataWorks", bio: "Data scientist. SQL, Python and making charts that make sense." },
  { email: "sofia@example.com", name: "Sofia Rodriguez", handle: "sofialive", channel: "Sofia Live", bio: "Live coding, lofi beats and late-night streams." },
  { email: "viewer@example.com", name: "View Viddler", handle: null, channel: null, bio: null },
];

const videos = [
  { key: "v0", owner: 0, title: "Build a REST API with Node.js", description: "A complete walkthrough of designing and shipping a REST API with Node.js, validation and MongoDB.", tags: ["node", "api", "backend"], visibility: "public", views: 15200, likes: 840, dislikes: 12 },
  { key: "v1", owner: 1, title: "Design Systems in Figma — Full Walkthrough", description: "From tokens to components: how we built a design system that engineers actually use.", tags: ["design", "figma", "ui"], visibility: "public", views: 9800, likes: 520, dislikes: 8 },
  { key: "v2", owner: 2, title: "SQL for Data Scientists", description: "The SQL queries you actually need: joins, window functions and CTEs explained with examples.", tags: ["sql", "data", "analytics"], visibility: "public", views: 24100, likes: 1310, dislikes: 21 },
  { key: "v3", owner: 3, title: "Morning Coding Stream — Live", description: "Casual morning stream: refactoring a side project and answering chat questions.", tags: ["live", "coding"], visibility: "public", views: 3100, likes: 190, dislikes: 3 },
  { key: "v4", owner: 0, title: "Advanced TypeScript Patterns (Unlisted)", description: "Unlisted deep-dive on conditional types, generics and inference. Only for people with the link.", tags: ["typescript", "advanced"], visibility: "unlisted", views: 540, likes: 41, dislikes: 1 },
  { key: "v5", owner: 0, title: "Private Team Sync Recording", description: "Private internal recording. Only the channel owner can watch this.", tags: ["private", "team"], visibility: "private", views: 12, likes: 0, dislikes: 0 },
  { key: "v6", owner: 0, title: "React 19 Server Components Explained", description: "What changed in React 19, why Server Components matter, and how they work with Next.js 16.", tags: ["react", "nextjs", "frontend"], visibility: "public", views: 33100, likes: 2140, dislikes: 33 },
  { key: "v7", owner: 1, title: "Color Theory for Product Designers", description: "A practical color theory primer: contrast, hierarchy and accessible palettes.", tags: ["design", "color", "accessibility"], visibility: "public", views: 6700, likes: 410, dislikes: 5 },
  { key: "v8", owner: 2, title: "Python Pandas Crash Course", description: "Pandas in 30 minutes: Series, DataFrames, grouping and cleaning messy data.", tags: ["python", "pandas", "data"], visibility: "public", views: 18900, likes: 980, dislikes: 14 },
  { key: "v9", owner: 3, title: "Late Night Jazz & Code", description: "Lo-fi jazz and a quiet coding session. No talking, just vibes.", tags: ["music", "lofi", "coding"], visibility: "public", views: 42300, likes: 3120, dislikes: 44 },
];

async function main() {
  await mongoose.connect(URI);

  await mongoose.connection.db.dropDatabase();
  await Promise.all([
    User.createIndexes(),
    Channel.createIndexes(),
    Subscription.createIndexes(),
    Video.createIndexes(),
    VideoReaction.createIndexes(),
    Comment.createIndexes(),
    CommentLike.createIndexes(),
    Playlist.createIndexes(),
    WatchHistory.createIndexes(),
  ]);

  fs.mkdirSync(STORAGE, { recursive: true });
  for (const entry of fs.readdirSync(STORAGE)) {
    const target = path.join(STORAGE, entry);
    if (fs.statSync(target).isFile()) fs.unlinkSync(target);
  }
  const media = Buffer.from(TINY_MP4_BASE64, "base64");

  const password = await bcrypt.hash("password123", 12);
  const users = await User.create(
    people.map((person) => ({ ...person, password, avatarUrl: "", bannerUrl: "" })),
  );
  const [alex, priya, marcus, sofia, viewer] = users;

  const channels = await Channel.create(
    people
      .filter((person) => person.channel)
      .map((person, index) => ({
        owner: users[index]._id,
        name: person.channel,
        handle: person.handle,
        description: person.bio,
        avatarUrl: "",
        bannerUrl: "",
        subscribersCount: 0,
        videosCount: 0,
      })),
  );
  const [alexChannel, priyaChannel, marcusChannel, sofiaChannel] = channels;

  const createdVideos = [];
  for (const item of videos) {
    const video = await Video.create({
      channel: [alexChannel, priyaChannel, marcusChannel, sofiaChannel][item.owner]._id,
      uploader: users[item.owner]._id,
      title: item.title,
      description: item.description,
      tags: item.tags,
      thumbnailUrl: "",
      mediaUrl: "",
      mediaName: "",
      mimeType: "video/mp4",
      sizeBytes: media.length,
      durationSec: 1,
      visibility: item.visibility,
      viewsCount: item.views,
      likesCount: item.likes,
      dislikesCount: item.dislikes,
      commentsCount: 0,
    });
    const fileName = `${video._id.toString()}.mp4`;
    fs.writeFileSync(path.join(STORAGE, fileName), media);
    video.mediaUrl = `/api/media/${video._id.toString()}`;
    video.mediaName = fileName;
    await video.save();
    createdVideos.push(video);
  }
  const byKey = Object.fromEntries(videos.map((item, index) => [item.key, createdVideos[index]]));

  const channelVideoCounts = new Map();
  for (const video of createdVideos) {
    channelVideoCounts.set(video.channel.toString(), (channelVideoCounts.get(video.channel.toString()) ?? 0) + 1);
  }
  for (const channel of channels) {
    await Channel.updateOne(
      { _id: channel._id },
      { $set: { videosCount: channelVideoCounts.get(channel._id.toString()) ?? 0 } },
    );
  }

  await Subscription.create([
    { subscriber: viewer._id, channel: alexChannel._id },
    { subscriber: viewer._id, channel: priyaChannel._id },
    { subscriber: priya._id, channel: alexChannel._id },
    { subscriber: marcus._id, channel: alexChannel._id },
    { subscriber: alex._id, channel: sofiaChannel._id },
  ]);
  await Channel.updateOne({ _id: alexChannel._id }, { $set: { subscribersCount: 3 } });
  await Channel.updateOne({ _id: priyaChannel._id }, { $set: { subscribersCount: 1 } });
  await Channel.updateOne({ _id: sofiaChannel._id }, { $set: { subscribersCount: 1 } });

  await VideoReaction.create([
    { video: byKey.v0._id, user: viewer._id, value: "like" },
    { video: byKey.v0._id, user: priya._id, value: "like" },
    { video: byKey.v0._id, user: marcus._id, value: "dislike" },
    { video: byKey.v2._id, user: viewer._id, value: "dislike" },
    { video: byKey.v1._id, user: alex._id, value: "like" },
  ]);

  const comments = await Comment.create([
    { video: byKey.v0._id, author: marcus._id, parent: null, content: "Clear and practical. The validation section was especially useful.", likesCount: 1 },
    { video: byKey.v0._id, author: alex._id, parent: null, content: "I cover error handling in the next video. Subscribe if you want the follow-up!", likesCount: 0 },
    { video: byKey.v2._id, author: sofia._id, parent: null, content: "Window functions finally clicked for me. Thank you!", likesCount: 0 },
    { video: byKey.v6._id, author: priya._id, parent: null, content: "Great explanation of the server/client boundary.", likesCount: 0 },
  ]);
  comments[1].parent = comments[0]._id;
  await comments[1].save();
  await Video.updateOne({ _id: byKey.v0._id }, { $set: { commentsCount: 2 } });
  await Video.updateOne({ _id: byKey.v2._id }, { $set: { commentsCount: 1 } });
  await Video.updateOne({ _id: byKey.v6._id }, { $set: { commentsCount: 1 } });

  await CommentLike.create({ comment: comments[0]._id, user: priya._id });

  await Playlist.create([
    {
      owner: viewer._id,
      name: "Watch Later",
      description: "Things I want to watch when I have time.",
      videos: [{ video: byKey.v6._id }, { video: byKey.v2._id }],
    },
    { owner: viewer._id, name: "Empty Playlist", description: "Nothing here yet.", videos: [] },
    {
      owner: alex._id,
      name: "Backend Deep Dives",
      description: "My favourite backend videos.",
      videos: [{ video: byKey.v0._id }],
    },
  ]);

  await WatchHistory.create([
    { user: viewer._id, video: byKey.v0._id, watchedAt: new Date(Date.now() - 3 * 3600 * 1000) },
    { user: viewer._id, video: byKey.v6._id, watchedAt: new Date(Date.now() - 2 * 3600 * 1000) },
    { user: viewer._id, video: byKey.v2._id, watchedAt: new Date(Date.now() - 3600 * 1000) },
    { user: alex._id, video: byKey.v9._id, watchedAt: new Date(Date.now() - 7200 * 1000) },
  ]);

  console.log(
    `Seeded ${users.length} users, ${channels.length} channels, ${videos.length} videos, ` +
      `5 subscriptions, 5 reactions, 4 comments, 1 comment like, 3 playlists, 4 history entries.`,
  );
  console.log("Demo logins (password123): alex@example.com, priya@example.com, marcus@example.com, sofia@example.com, viewer@example.com");
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
