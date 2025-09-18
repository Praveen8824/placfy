import User from "../../authentication/models/userModel.js"; // assuming you have User model

// Get current user's settings
export const getSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("email name preferences");
    res.status(200).json({ settings: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update current user's settings
export const updateSettings = async (req, res) => {
  try {
    const updates = req.body;
    const updatedUser = await User.findByIdAndUpdate(req.user.id, updates, { new: true });
    res.status(200).json({ message: "Settings updated", settings: updatedUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
