import Profile from "./profileModel.js";
import bcrypt from "bcryptjs";

// GET profile
export const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ recruiterId: req.user.id }).select("-password");
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// UPDATE profile
export const updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    const profile = await Profile.findOneAndUpdate(
      { recruiterId: req.user.id },
      updates,
      { new: true, upsert: true }
    ).select("-password");
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: "Update failed", error });
  }
};

// CHANGE password
export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const profile = await Profile.findOne({ recruiterId: req.user.id });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    const isMatch = await bcrypt.compare(oldPassword, profile.password);
    if (!isMatch) return res.status(400).json({ message: "Old password incorrect" });

    profile.password = await bcrypt.hash(newPassword, 10);
    await profile.save();

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Password update failed", error });
  }
};
