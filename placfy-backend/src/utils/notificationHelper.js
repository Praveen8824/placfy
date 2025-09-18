import Notification from "../modules/recruiter/notifications/notificationModel.js";

export const sendNotification = async (userId, message, type = "Info") => {
  try {
    const notification = new Notification({
      user: userId,
      message,
      type,
    });
    await notification.save();
    return notification;
  } catch (error) {
    console.error("Notification error:", error.message);
  }
};
