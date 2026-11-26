import { Schema, model, models, type Model, type Types } from "mongoose";

export type Visibility = "public" | "unlisted" | "private";

export interface IVideo {
  _id: Types.ObjectId;
  channel: Types.ObjectId;
  uploader: Types.ObjectId;
  title: string;
  description: string;
  tags: string[];
  thumbnailUrl: string;
  mediaUrl: string;
  mediaName: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  visibility: Visibility;
  viewsCount: number;
  likesCount: number;
  dislikesCount: number;
  commentsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const videoSchema = new Schema<IVideo>(
  {
    channel: {
      type: Schema.Types.ObjectId,
      ref: "Channel",
      required: true,
      index: true,
    },
    uploader: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 10000 },
    tags: { type: [String], default: [] },
    thumbnailUrl: { type: String, default: "" },
    mediaUrl: { type: String, default: "" },
    mediaName: { type: String, default: "" },
    mimeType: { type: String, default: "" },
    sizeBytes: { type: Number, default: 0, min: 0 },
    durationSec: { type: Number, default: 0, min: 0 },
    visibility: {
      type: String,
      enum: ["public", "unlisted", "private"],
      default: "public",
      index: true,
    },
    viewsCount: { type: Number, default: 0, min: 0 },
    likesCount: { type: Number, default: 0, min: 0 },
    dislikesCount: { type: Number, default: 0, min: 0 },
    commentsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

videoSchema.index({ createdAt: -1 });
videoSchema.index({ viewsCount: -1 });
videoSchema.index({ channel: 1, createdAt: -1 });
videoSchema.index({ visibility: 1, createdAt: -1 });
videoSchema.index({ title: "text", description: "text", tags: "text" });

export const Video: Model<IVideo> =
  (models.Video as Model<IVideo>) || model<IVideo>("Video", videoSchema);
