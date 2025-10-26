import express from "express";
import { authenticateToken, authorizeRole } from "../middleware/auth.js";
import {
  createClientStages,
  getClientStages,
  updateStageStatus,
  updateStageDetails,
  updateStageLink,
  updateStageNotesAndActions,
  openNextStage
} from "../services/stageService.js";

const router = express.Router();

router.get("/client/:clientId", authenticateToken, async (req, res) => {
  try {
    const { clientId } = req.params;
    const userRole = req.user.role;

    if (userRole === "client" && req.user.id !== clientId) {
      return res.status(403).json({ message: "غير مصرح لك بالوصول لهذا العميل" });
    }
    
    const stages = await getClientStages(clientId);
    res.json({ success: true, stages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/:stageId/status", authenticateToken, authorizeRole(["admin", "super_admin"]), async (req, res) => {
  try {
    const { stageId } = req.params;
    const { status } = req.body;
    const updatedBy = req.user.id;
    
    const updatedStage = await updateStageStatus(stageId, status, updatedBy);
    
    if (status === "completed") {
      await openNextStage(updatedStage.clientId, updatedStage.order);
    }
    
    res.json({ success: true, stage: updatedStage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/:stageId/details", authenticateToken, authorizeRole(["admin", "super_admin"]), async (req, res) => {
  try {
    const { stageId } = req.params;
    const { details } = req.body;
    const updatedBy = req.user.id;
    
    const updatedStage = await updateStageDetails(stageId, details, updatedBy);
    res.json({ success: true, stage: updatedStage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/:stageId/link", authenticateToken, authorizeRole(["admin", "super_admin"]), async (req, res) => {
  try {
    const { stageId } = req.params;
    const { link } = req.body;
    const updatedBy = req.user.id;
    
    const updatedStage = await updateStageLink(stageId, link, updatedBy);
    res.json({ success: true, stage: updatedStage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/:stageId/notes-actions", authenticateToken, authorizeRole(["admin", "super_admin"]), async (req, res) => {
  try {
    const { stageId } = req.params;
    const { notes, actions } = req.body;
    const updatedBy = req.user.id;
    
    const updatedStage = await updateStageNotesAndActions(stageId, notes, actions, updatedBy);
    res.json({ success: true, stage: updatedStage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/client/:clientId/create", authenticateToken, authorizeRole(["admin", "super_admin"]), async (req, res) => {
  try {
    const { clientId } = req.params;
    
    const clientStages = await createClientStages(clientId);
    res.json({ success: true, stages: clientStages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
