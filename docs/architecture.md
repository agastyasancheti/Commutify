# Commutify Architecture

## Goal

Commutify predicts when a frequently used vehicle route is approaching home and sends a notification 2-4 minutes before arrival.

The system focuses on:
- Low battery usage
- Minimal user disruption
- Privacy-conscious location handling
- Adaptive route learning

---

# System Flow

Vehicle Phone
|
↓
Location Collection
|
↓
Speed Filtering (>10 km/h)
|
↓
Backend Processing
|
↓
Route Learning Engine
|
↓
Arrival Prediction
|
↓
Notification Service
|
↓
Home User

---

# Core Conditions

Notification is triggered only when:

- Rider speed > 10 km/h
- Vehicle is approaching home
- Home user is connected to home WiFi
- Vehicle enters learned prediction zone
- No previous notification exists

Reset condition:

- Vehicle moves >300m away from home after notification

---

# Route Learning

The system learns frequent routes from historical trips.

Initial constraints:

- Maximum learning distance: 1 km from home
- Focus only on arrival prediction
- No full journey tracking required

---

# Tech Stack

## Mobile

- Kotlin
- Android Location Services
- Background Location Service
- Firebase Cloud Messaging

## Backend

- Node.js
- TypeScript
- Express
- PostgreSQL
- Prisma ORM

## Intelligence Layer

- Route matching
- Historical pattern analysis
- Arrival prediction model
