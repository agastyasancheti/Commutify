package com.commutify.app.network

import retrofit2.http.Body
import retrofit2.http.POST

data class LocationRequest(
    val userId: Int,
    val latitude: Double,
    val longitude: Double,
    val speed: Double,
    val timestamp: String
)

data class LocationResponse(
    val stored: Boolean,
    val message: String? = null
)

interface CommutifyApi {

    @POST("location")
    suspend fun addLocation(
        @Body location: LocationRequest
    ): LocationResponse
}