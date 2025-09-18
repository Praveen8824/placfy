import Message from "./messageModel.js";

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const message = new Message({ ...req.body, senderId: req.user.id });
    const savedMessage = await message.save();
    res.status(201).json({ message: "Message sent", data: savedMessage });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get messages between current user and another user
export const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const messages = await Message.find({
      $or: [
        { senderId: req.user.id, receiverId: userId },
        { senderId: userId, receiverId: req.user.id },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json({ count: messages.length, messages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark message as read
export const markAsRead = async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
    res.status(200).json({ message: "Message marked as read", data: message });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
