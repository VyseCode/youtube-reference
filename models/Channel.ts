import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IChannel {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  name: string;
  handle: string;
  description: string;
  avatarUrl: string;
  bannerUrl: string;
  subscribersCount: number;
  videosCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const channelSchema = new Schema<IChannel>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    handle: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9_]{3,30}$/,
    },
    description: { type: String, default: "", maxlength: 2000 },
    avatarUrl: { type: String, default: "" },
    bannerUrl: { type: String, default: "" },
    subscribersCount: { type: Number, default: 0, min: 0 },
    videosCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

channelSchema.index({ name: "text", handle: "text", description: "text" });
channelSchema.index({ subscribersCount: -1 });
channelSchema.index({ createdAt: -1 });

export const Channel: Model<IChannel> =
  (models.Channel as Model<IChannel>) ||
  model<IChannel>("Channel", channelSchema);
