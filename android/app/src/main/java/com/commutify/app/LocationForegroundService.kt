package com.commutify.app

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.content.pm.PackageManager
import android.os.IBinder
import android.os.Looper
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import com.google.android.gms.location.*
import com.commutify.app.network.LocationRequest as ApiLocationRequest
import com.commutify.app.network.RetrofitClient
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.cancel

import android.location.Location

class LocationForegroundService : Service() {

    private val serviceScope =
        CoroutineScope(Dispatchers.IO)

    private var previousLocation: Location? = null

    private lateinit var fusedLocationClient: FusedLocationProviderClient

    private val locationRequest = LocationRequest.Builder(
        Priority.PRIORITY_HIGH_ACCURACY,
        5000L
    )
        .setMinUpdateIntervalMillis(2000L)
        .build()

    private val locationCallback = object : LocationCallback() {

        override fun onLocationResult(result: LocationResult) {

            val location = result.lastLocation ?: return

            val speedKmh = location.speed * 3.6

println(
    "COMMUTIFY LOCATION: " +
    "${location.latitude}, " +
    "${location.longitude}, " +
    "speed=${"%.2f".format(speedKmh)} km/h"
)

if (speedKmh > 10.0) {

    val request = ApiLocationRequest(
        userId = 8,
        latitude = location.latitude,
        longitude = location.longitude,
        speed = speedKmh,
        timestamp =
            java.time.Instant
                .ofEpochMilli(location.time)
                .toString()
    )

    serviceScope.launch {

        try {

            val response =
                RetrofitClient.api.addLocation(request)

            println(
                "COMMUTIFY BACKEND: " +
                "stored=${response.stored}, " +
                "message=${response.message}"
            )

        } catch (e: Exception) {

            println(
                "COMMUTIFY BACKEND ERROR: " +
                "${e.message}"
            )
        }
    }
}
        }
    }

    override fun onCreate() {
        super.onCreate()

        fusedLocationClient =
            LocationServices.getFusedLocationProviderClient(this)

        createNotificationChannel()
    }

    override fun onStartCommand(
        intent: Intent?,
        flags: Int,
        startId: Int
    ): Int {

        val notification = createNotification()

        startForeground(
            NOTIFICATION_ID,
            notification
        )

        startLocationUpdates()

        return START_STICKY
    }

    private fun startLocationUpdates() {

        if (
            ActivityCompat.checkSelfPermission(
                this,
                Manifest.permission.ACCESS_FINE_LOCATION
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            stopSelf()
            return
        }

        fusedLocationClient.requestLocationUpdates(
            locationRequest,
            locationCallback,
            Looper.getMainLooper()
        )
    }

    private fun createNotificationChannel() {

        val channel = NotificationChannel(
            CHANNEL_ID,
            "Commutify Location Tracking",
            NotificationManager.IMPORTANCE_LOW
        )

        val notificationManager =
            getSystemService(NotificationManager::class.java)

        notificationManager.createNotificationChannel(channel)
    }

    private fun createNotification(): Notification {

        return NotificationCompat.Builder(
            this,
            CHANNEL_ID
        )
            .setContentTitle("Commutify")
            .setContentText("Location tracking is active")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setOngoing(true)
            .build()
    }

    override fun onDestroy() {

        fusedLocationClient.removeLocationUpdates(
            locationCallback
        )
        serviceScope.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? {
        return null
    }

    companion object {

        private const val CHANNEL_ID =
            "commutify_location"

        private const val NOTIFICATION_ID =
            1001
    }
}