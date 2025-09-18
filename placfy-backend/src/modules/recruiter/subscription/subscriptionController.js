import Subscription from "./subscriptionModel.js";

// Get current user's subscription
export const getSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ recruiterId: req.user.id });
    res.status(200).json({ subscription });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create or update subscription
export const createOrUpdateSubscription = async (req, res) => {
  try {
    const { plan, startDate, endDate, status, paymentId } = req.body;
    let subscription = await Subscription.findOne({ recruiterId: req.user.id });

    if (subscription) {
      subscription.plan = plan;
      subscription.startDate = startDate || subscription.startDate;
      subscription.endDate = endDate || subscription.endDate;
      subscription.status = status || subscription.status;
      subscription.paymentId = paymentId || subscription.paymentId;
      await subscription.save();
      return res.status(200).json({ message: "Subscription updated", subscription });
    }

    subscription = new Subscription({ recruiterId: req.user.id, plan, startDate, endDate, status, paymentId });
    await subscription.save();
    res.status(201).json({ message: "Subscription created", subscription });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
