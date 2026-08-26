package com.commutify.app

import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

object TrackingController {

    private const val PREFS_NAME = "commutify_preferences"
    private const val KEY_TRACKING = "tracking_enabled"

    private fun preferences(context: Context) =
        context.getSharedPreferences(
            PREFS_NAME,
            Context.MODE_PRIVATE
        )

    fun start(context: Context) {

        val serviceIntent =
            Intent(
                context,
                LocationForegroundService::class.java
            )

        ContextCompat.startForegroundService(
            context,
            serviceIntent
        )

        preferences(context)
            .edit()
            .putBoolean(KEY_TRACKING, true)
            .apply()
    }

    fun stop(context: Context) {

        val serviceIntent =
            Intent(
                context,
                LocationForegroundService::class.java
            )

        context.stopService(serviceIntent)

        preferences(context)
            .edit()
            .putBoolean(KEY_TRACKING, false)
            .apply()
    }

    fun isTracking(context: Context): Boolean {

        return preferences(context)
            .getBoolean(KEY_TRACKING, false)
    }
}