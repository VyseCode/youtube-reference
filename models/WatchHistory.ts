import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IWatchHistory {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  video: Types.ObjectId;
  watchedAt: Date;
}

const watchHistorySchema = new Schema<IWatchHistory>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    video: {
      type: Schema.Types.ObjectId,
      ref: "Video",
      required: true,
      index: true,
    },
    watchedAt: { type: Date, default: Date.now },
  },
  { timestamps: false },
);

watchHistorySchema.index({ user: 1, video: 1 }, { unique: true });
watchHistorySchema.index({ user: 1, watchedAt: -1 });

export const WatchHistory: Model<IWatchHistory> =
  (models.WatchHistory as Model<IWatchHistory>) ||
  model<IWatchHistory>("WatchHistory", watchHistorySchema);
