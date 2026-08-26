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

    private fun startLocationService() {

        val serviceIntent =
            Intent(
                this,
                LocationForegroundService::class.java
            )

        ContextCompat.startForegroundService(
            this,
            serviceIntent
        )

        preferences.edit()
            .putBoolean(KEY_TRACKING, true)
            .apply()

        updateTrackingStatus()
    }

    private fun stopLocationService() {

        val serviceIntent =
            Intent(
                this,
                LocationForegroundService::class.java
            )

        stopService(serviceIntent)

        preferences.edit()
            .putBoolean(KEY_TRACKING, false)
            .apply()

        updateTrackingStatus()
    }

    private fun updateTrackingStatus() {

        val tracking =
            preferences.getBoolean(KEY_TRACKING, false)

        locationText.text =
            if (tracking) {
                "Location tracking is active"
            } else {
                "Location tracking is stopped"
            }
    }

    companion object {

        private const val PREFS_NAME =
            "commutify_preferences"

        private const val KEY_TRACKING =
            "tracking_enabled"
    }
}