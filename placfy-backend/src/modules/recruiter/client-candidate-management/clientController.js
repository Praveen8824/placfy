import Client from "./clientModel.js";
import CandidateLink from "./candidateLinkModel.js";
import { sendNotification } from "../../../utils/notificationHelper.js";
// Create new client
export const createClient = async (req, res) => {
  try {
    const client = new Client({ ...req.body, createdBy: req.user.id });
    await client.save();
    res.status(201).json({ message: "Client created", client });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all clients for recruiter
export const getClients = async (req, res) => {
  try {
    const clients = await Client.find({ createdBy: req.user.id });
    res.status(200).json({ clients });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update client
export const updateClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ message: "Client not found" });
    if (client.createdBy.toString() !== req.user.id)
      return res.status(403).json({ message: "Unauthorized" });

    Object.assign(client, req.body);
    await client.save();
    res.status(200).json({ message: "Client updated", client });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete client
export const deleteClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ message: "Client not found" });
    if (client.createdBy.toString() !== req.user.id)
      return res.status(403).json({ message: "Unauthorized" });

    await client.remove();
    res.status(200).json({ message: "Client deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Link candidate to client
export const linkCandidateToClient = async (req, res) => {
  try {
    const { clientId, candidateId, notes } = req.body;
    const link = new CandidateLink({ clientId, candidateId, notes });
    await link.save();
    res.status(201).json({ message: "Candidate linked to client", link });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all candidates linked to a client
export const getClientCandidates = async (req, res) => {
  try {
    const links = await CandidateLink.find({ clientId: req.params.clientId }).populate(
      "candidateId",
      "name email phone skills appliedPost"
    );
    res.status(200).json({ candidates: links });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createCandidate = async (req, res) => {
  try {
    const candidate = new CandidateLink(req.body);
    await candidate.save();

    // notify recruiter
    await sendNotification(
      req.user.id,
      `New candidate "${candidate.name}" has been added.`,
      "Info"
    );

    res.status(201).json(candidate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};