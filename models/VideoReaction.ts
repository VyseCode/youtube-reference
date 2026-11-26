import { Schema, model, models, type Model, type Types } from "mongoose";

export type ReactionValue = "like" | "dislike";

export interface IVideoReaction {
  _id: Types.ObjectId;
  video: Types.ObjectId;
  user: Types.ObjectId;
  value: ReactionValue;
  createdAt: Date;
}

const videoReactionSchema = new Schema<IVideoReaction>(
  {
    video: {
      type: Schema.Types.ObjectId,
      ref: "Video",
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    value: { type: String, enum: ["like", "dislike"], required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

videoReactionSchema.index({ video: 1, user: 1 }, { unique: true });

export const VideoReaction: Model<IVideoReaction> =
  (models.VideoReaction as Model<IVideoReaction>) ||
  model<IVideoReaction>("VideoReaction", videoReactionSchema);
