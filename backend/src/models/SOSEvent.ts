import mongoose, { Schema, Document } from 'mongoose';

export interface ISOSEvent extends Document {
  userId: string;
  timestamp: Date;
  coordinates: { lat: number; lon: number };
  address: string;
  status: 'active' | 'resolved' | 'cancelled';
  contactsNotified: string[];
  countryCode: string;
}

const SOSEventSchema = new Schema<ISOSEvent>(
  {
    userId: { type: String, required: true, index: true },
    timestamp: { type: Date, default: Date.now },
    coordinates: {
      lat: { type: Number, required: true },
      lon: { type: Number, required: true },
    },
    address: { type: String, default: '' },
    status: { type: String, enum: ['active', 'resolved', 'cancelled'], default: 'active' },
    contactsNotified: [{ type: String }],
    countryCode: { type: String, default: 'IN' },
  },
  { timestamps: true }
);

SOSEventSchema.index({ 'coordinates.lat': 1, 'coordinates.lon': 1 });

export const SOSEvent = mongoose.model<ISOSEvent>('SOSEvent', SOSEventSchema);
