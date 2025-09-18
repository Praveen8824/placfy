import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    plan: { type: String, enum: ["Free", "Basic", "Pro", "Enterprise"], default: "Free" },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date },
    status: { type: String, enum: ["Active", "Expired", "Cancelled"], default: "Active" },
    paymentId: { type: String }, // store payment reference if using payment gateway
  },
  { timestamps: true }
);

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
