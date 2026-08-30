import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

if (getApps().length === 0) {
  initializeApp({
    credential: applicationDefault(),
  });
}

export async function sendTrackingCommand(
  token: string,
  command: "START_TRACKING" | "STOP_TRACKING"
) {
  return getMessaging().send({
    token,

    data: {
      command,
    },

    android: {
      priority: "high",
    },
  });
}