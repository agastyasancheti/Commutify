import { Request, Response } from "express";
import { sendTrackingCommand } from "../services/fcm.service";

export async function sendTestTrackingCommand(req: Request, res: Response) {
  try {
    const { token, command } = req.body;

    if (!token || !command) {
      return res.status(400).json({
        message: "token and command are required",
      });
    }

    if (command !== "START_TRACKING" && command !== "STOP_TRACKING") {
      return res.status(400).json({
        message: "command must be START_TRACKING or STOP_TRACKING",
      });
    }

    const result = await sendTrackingCommand(token, command);

    return res.json({
      success: true,
      messageId: result,
    });
  } catch (error) {
    console.error("FCM TEST ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send FCM command",
    });
  }
}