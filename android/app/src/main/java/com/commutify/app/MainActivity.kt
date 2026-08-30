package com.commutify.app

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import com.google.firebase.messaging.FirebaseMessaging
import android.util.Log

class MainActivity : AppCompatActivity() {

    private lateinit var locationText: TextView

    private val preferences by lazy {
        getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
    }

    private val locationPermissionLauncher =
        registerForActivityResult(
            ActivityResultContracts.RequestMultiplePermissions()
        ) { permissions ->

            val fineGranted =
                permissions[Manifest.permission.ACCESS_FINE_LOCATION] == true

            if (fineGranted) {
                startLocationService()
            } else {
                locationText.text =
                    "Location permission denied"
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContentView(R.layout.activity_main)

        locationText = findViewById(R.id.locationText)

        val startButton =
            findViewById<Button>(R.id.locationButton)

        val stopButton =
            findViewById<Button>(R.id.stopLocationButton)

        updateTrackingStatus()

        startButton.setOnClickListener {
            requestLocationPermission()
        }

        stopButton.setOnClickListener {
            stopLocationService()
        }

        FirebaseMessaging.getInstance().token
    .addOnCompleteListener { task ->
        if (!task.isSuccessful) {
            Log.e("COMMUTIFY_FCM", "Failed to get FCM token", task.exception)
            return@addOnCompleteListener
        }

        val token = task.result
        Log.d("COMMUTIFY_FCM", "CURRENT FCM TOKEN: $token")
    }
    }

    private fun requestLocationPermission() {

        val fineGranted =
            ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.ACCESS_FINE_LOCATION
            ) == PackageManager.PERMISSION_GRANTED

        if (fineGranted) {
            startLocationService()
        } else {
            locationPermissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                )
            )
        }
    }

    private fun updateTrackingStatus() {

    val tracking =
        TrackingController.isTracking(this)

    locationText.text =
        if (tracking) {
            "Location tracking is active"
        } else {
            "Location tracking is stopped"
        }
}


private fun startLocationService() {

    TrackingController.start(this)

    updateTrackingStatus()
}

    private fun stopLocationService() {

    TrackingController.stop(this)

    updateTrackingStatus()
}
    companion object {

        private const val PREFS_NAME =
            "commutify_preferences"

        private const val KEY_TRACKING =
            "tracking_enabled"
    }
}