import Job from "../recruiter/jobposting/job.model.js";
import Candidate from "../recruiter/candidate-sourcing/candidateModel.js";
import Interview from "../recruiter/interview-scheduling/interviewModel.js";
import Notification from "../recruiter/notifications/notificationModel.js";

export const getDashboardStats = async (req, res) => {
  try {
    const recruiterId = req.user.id;

    const totalJobs = await Job.countDocuments({ postedBy: recruiterId });
    const totalCandidates = await Candidate.countDocuments({ linkedTo: recruiterId });
    const totalInterviews = await Interview.countDocuments({ recruiter: recruiterId });
    const unreadNotifications = await Notification.countDocuments({ user: recruiterId, isRead: false });

    res.json({
      success: true,
      data: { totalJobs, totalCandidates, totalInterviews, unreadNotifications },
    });
  } catch (err) {
    console.error("getDashboardStats:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
