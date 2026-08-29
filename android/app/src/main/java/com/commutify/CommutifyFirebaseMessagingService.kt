package com.commutify.app

import android.util.Log
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class CommutifyFirebaseMessagingService : FirebaseMessagingService() {

    override fun onNewToken(token: String) {
        super.onNewToken(token)

        Log.d(
            "COMMUTIFY_FCM",
            "FCM TOKEN: $token"
        )

        // We'll send this token to our backend next.
    }

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)

        val command = message.data["command"]

        Log.d(
            "COMMUTIFY_FCM",
            "COMMAND RECEIVED: $command"
        )

        when (command) {

            "START_TRACKING" -> {

                TrackingController.start(this)

                Log.d(
                    "COMMUTIFY_FCM",
                    "Remote tracking START executed"
                )
            }

            "STOP_TRACKING" -> {

                TrackingController.stop(this)

                Log.d(
                    "COMMUTIFY_FCM",
                    "Remote tracking STOP executed"
                )
            }

            else -> {

                Log.w(
                    "COMMUTIFY_FCM",
                    "Unknown command: $command"
                )
            }
        }
    }
}