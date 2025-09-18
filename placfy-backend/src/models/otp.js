import mongoose from 'mongoose';

/**
 * type: 'signup' | 'login' | 'reset'
 */
const otpSchema = new mongoose.Schema(
  {
    email: { type: String, index: true, required: true, lowercase: true },
    type:  { type: String, enum: ['signup', 'login', 'reset'], required: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } }, // TTL handled manually below
    attempts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// optional TTL index (auto-delete after expiry)
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Otp = mongoose.model('Otp', otpSchema);
