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

        Log.d(
            "COMMUTIFY_FCM",
            "MESSAGE RECEIVED: ${message.data}"
        )
    }
}