import mongoose, { Schema, Document } from 'mongoose';

export interface IServiceCache extends Document {
  category: string;
  lat: number;
  lon: number;
  radiusKm: number;
  services: Record<string, unknown>[];
  cachedAt: Date;
  ttlSeconds: number;
}

const ServiceCacheSchema = new Schema<IServiceCache>({
  category: { type: String, required: true },
  lat: { type: Number, required: true },
  lon: { type: Number, required: true },
  radiusKm: { type: Number, required: true },
  services: [Schema.Types.Mixed],
  cachedAt: { type: Date, default: Date.now },
  ttlSeconds: { type: Number, default: 300 },
});

ServiceCacheSchema.index(
  { category: 1, lat: 1, lon: 1 },
  { unique: true }
);

ServiceCacheSchema.index({ cachedAt: 1 }, { expireAfterSeconds: 300 });

export const ServiceCache = mongoose.model<IServiceCache>('ServiceCache', ServiceCacheSchema);
