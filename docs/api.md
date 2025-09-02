# HairRevive AI API Documentation

This document provides comprehensive documentation for the HairRevive AI application's API endpoints and services.

## Table of Contents

1. [Authentication](#authentication)
2. [User Management](#user-management)
3. [Analysis](#analysis)
4. [Progress Tracking](#progress-tracking)
5. [Payments](#payments)
6. [Storage](#storage)

## Authentication

Authentication is handled through Supabase Auth, which provides secure user authentication and session management.

### Sign Up

Register a new user account.

**Method:** `POST`  
**Endpoint:** `/auth/signup`  
**Service:** `authService.register()`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "session": {
    "access_token": "jwt-token",
    "refresh_token": "refresh-token",
    "expires_at": 1672531200
  }
}
```

### Sign In

Authenticate an existing user.

**Method:** `POST`  
**Endpoint:** `/auth/signin`  
**Service:** `authService.login()`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "subscriptionStatus": "trial",
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "session": {
    "access_token": "jwt-token",
    "refresh_token": "refresh-token",
    "expires_at": 1672531200
  }
}
```

### Sign Out

End the current user session.

**Method:** `POST`  
**Endpoint:** `/auth/signout`  
**Service:** `authService.logout()`

**Response:**
```json
{
  "success": true
}
```

### Reset Password

Send a password reset link to the user's email.

**Method:** `POST`  
**Endpoint:** `/auth/reset-password`  
**Service:** `authService.resetPassword()`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true
}
```

### Update Password

Update the user's password.

**Method:** `POST`  
**Endpoint:** `/auth/update-password`  
**Service:** `authService.updatePassword()`

**Request Body:**
```json
{
  "password": "newSecurePassword123"
}
```

**Response:**
```json
{
  "success": true
}
```

## User Management

Endpoints for managing user profiles and subscription status.

### Get User Profile

Retrieve the current user's profile information.

**Method:** `GET`  
**Endpoint:** `/user/profile`  
**Service:** `userService.getUserProfile()`

**Response:**
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "avatarUrl": "https://example.com/avatar.jpg",
  "subscriptionStatus": "active",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### Update User Profile

Update the current user's profile information.

**Method:** `PUT`  
**Endpoint:** `/user/profile`  
**Service:** `userService.updateUserProfile()`

**Request Body:**
```json
{
  "name": "John Smith",
  "avatarUrl": "https://example.com/new-avatar.jpg"
}
```

**Response:**
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "name": "John Smith",
  "avatarUrl": "https://example.com/new-avatar.jpg",
  "subscriptionStatus": "active",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### Update Subscription Status

Update the user's subscription status.

**Method:** `PUT`  
**Endpoint:** `/user/subscription`  
**Service:** `userService.updateSubscription()`

**Request Body:**
```json
{
  "status": "active"
}
```

**Response:**
```json
{
  "success": true,
  "subscriptionStatus": "active"
}
```

## Analysis

Endpoints for hair analysis and recommendations.

### Analyze Hair Photo

Analyze a hair photo to determine hair loss stage and percentage.

**Method:** `POST`  
**Endpoint:** `/analysis/analyze`  
**Service:** `analyzeHairPhoto()`

**Request Body:**
```json
{
  "imageBase64": "data:image/jpeg;base64,..."
}
```

**Response:**
```json
{
  "estimatedLossPercentage": 35,
  "norwoodStage": "III",
  "analysis": "Based on the analysis, hair loss appears to be in the III stage of the Norwood scale with approximately 35% hair loss. The pattern shows typical male pattern baldness characteristics with moderate progression.",
  "severity": "moderate"
}
```

### Generate Recommendations

Generate personalized recommendations based on analysis data.

**Method:** `POST`  
**Endpoint:** `/analysis/recommendations`  
**Service:** `generateRecommendations()`

**Request Body:**
```json
{
  "estimatedLossPercentage": 35,
  "norwoodStage": "III",
  "severity": "moderate",
  "analysis": "Based on the analysis, hair loss appears to be in the III stage of the Norwood scale with approximately 35% hair loss."
}
```

**Response:**
```json
{
  "nutrition": {
    "title": "Nutritional Support",
    "description": "Essential nutrients for hair health",
    "items": [
      "Biotin 10,000 mcg daily for hair strength and growth",
      "Iron-rich foods (spinach, lean meat) if deficient - get tested first",
      "Vitamin D3 2000 IU daily - supports hair follicle health",
      "Omega-3 fatty acids from fish oil or flaxseed (1000mg daily)",
      "Protein intake: 1.2-1.6g per kg body weight daily"
    ]
  },
  "medication": {
    "title": "Medical Treatment Options",
    "description": "FDA-approved treatments (consult doctor)",
    "items": [
      "Minoxidil 5% foam or solution - apply twice daily to affected areas",
      "Finasteride 1mg daily (prescription) - blocks DHT hormone",
      "Low-level laser therapy (LLLT) devices for home use (15-30 minutes, 3x weekly)",
      "Ketoconazole 2% shampoo - use 2-3 times per week",
      "Consider PRP (Platelet-Rich Plasma) therapy consultation"
    ]
  },
  "scalpCare": {
    "title": "Scalp Care Routine",
    "description": "Daily practices for scalp health",
    "items": [
      "Scalp massage 5-10 minutes daily with fingertips (not nails)",
      "Use gentle, sulfate-free shampoo every other day",
      "Rosemary oil diluted in carrier oil - massage 2-3 times weekly",
      "Avoid tight hairstyles and excessive heat styling",
      "Sleep on silk pillowcase to reduce friction and breakage"
    ]
  }
}
```

### Save Analysis Report

Save an analysis report to the database.

**Method:** `POST`  
**Endpoint:** `/analysis/reports`  
**Service:** `analysisService.saveAnalysisReport()`

**Request Body:**
```json
{
  "userId": "user-uuid",
  "imageUrl": "https://example.com/analysis-photo.jpg",
  "estimatedLossPercentage": 35,
  "norwoodStage": "III",
  "analysis": "Based on the analysis, hair loss appears to be in the III stage of the Norwood scale with approximately 35% hair loss.",
  "recommendations": {
    "nutrition": { ... },
    "medication": { ... },
    "scalpCare": { ... }
  }
}
```

**Response:**
```json
{
  "id": "report-uuid",
  "userId": "user-uuid",
  "imageUrl": "https://example.com/analysis-photo.jpg",
  "estimatedLossPercentage": 35,
  "norwoodStage": "III",
  "analysis": "Based on the analysis, hair loss appears to be in the III stage of the Norwood scale with approximately 35% hair loss.",
  "recommendations": {
    "nutrition": { ... },
    "medication": { ... },
    "scalpCare": { ... }
  },
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### Get User Analysis Reports

Retrieve all analysis reports for a user.

**Method:** `GET`  
**Endpoint:** `/analysis/reports`  
**Service:** `analysisService.getUserAnalysisReports()`

**Response:**
```json
[
  {
    "id": "report-uuid-1",
    "userId": "user-uuid",
    "imageUrl": "https://example.com/analysis-photo-1.jpg",
    "estimatedLossPercentage": 35,
    "norwoodStage": "III",
    "analysis": "Based on the analysis, hair loss appears to be in the III stage of the Norwood scale with approximately 35% hair loss.",
    "recommendations": { ... },
    "createdAt": "2024-01-01T00:00:00Z"
  },
  {
    "id": "report-uuid-2",
    "userId": "user-uuid",
    "imageUrl": "https://example.com/analysis-photo-2.jpg",
    "estimatedLossPercentage": 30,
    "norwoodStage": "III",
    "analysis": "Based on the analysis, hair loss appears to be in the III stage of the Norwood scale with approximately 30% hair loss.",
    "recommendations": { ... },
    "createdAt": "2024-02-01T00:00:00Z"
  }
]
```

### Get Analysis Report by ID

Retrieve a specific analysis report.

**Method:** `GET`  
**Endpoint:** `/analysis/reports/:reportId`  
**Service:** `analysisService.getAnalysisReport()`

**Response:**
```json
{
  "id": "report-uuid",
  "userId": "user-uuid",
  "imageUrl": "https://example.com/analysis-photo.jpg",
  "estimatedLossPercentage": 35,
  "norwoodStage": "III",
  "analysis": "Based on the analysis, hair loss appears to be in the III stage of the Norwood scale with approximately 35% hair loss.",
  "recommendations": { ... },
  "createdAt": "2024-01-01T00:00:00Z"
}
```

## Progress Tracking

Endpoints for tracking progress with photos and comparisons.

### Save Progress Photo

Save a progress photo to the database.

**Method:** `POST`  
**Endpoint:** `/progress/photos`  
**Service:** `progressService.saveProgressPhoto()`

**Request Body:**
```json
{
  "userId": "user-uuid",
  "imageUrl": "https://example.com/progress-photo.jpg"
}
```

**Response:**
```json
{
  "id": "photo-uuid",
  "userId": "user-uuid",
  "imageUrl": "https://example.com/progress-photo.jpg",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### Get User Progress Photos

Retrieve all progress photos for a user.

**Method:** `GET`  
**Endpoint:** `/progress/photos`  
**Service:** `progressService.getUserProgressPhotos()`

**Response:**
```json
[
  {
    "id": "photo-uuid-1",
    "userId": "user-uuid",
    "imageUrl": "https://example.com/progress-photo-1.jpg",
    "createdAt": "2024-01-01T00:00:00Z"
  },
  {
    "id": "photo-uuid-2",
    "userId": "user-uuid",
    "imageUrl": "https://example.com/progress-photo-2.jpg",
    "createdAt": "2024-02-01T00:00:00Z"
  }
]
```

### Delete Progress Photo

Delete a progress photo.

**Method:** `DELETE`  
**Endpoint:** `/progress/photos/:photoId`  
**Service:** `progressService.deleteProgressPhoto()`

**Response:**
```json
{
  "success": true
}
```

### Compare Analysis Reports

Compare two analysis reports to track progress.

**Method:** `POST`  
**Endpoint:** `/progress/compare`  
**Service:** `compareAnalysisResults()`

**Request Body:**
```json
{
  "currentReportId": "report-uuid-2",
  "previousReportId": "report-uuid-1"
}
```

**Response:**
```json
{
  "lossPercentageDiff": 5,
  "isImprovement": true,
  "percentageChange": "5.0",
  "stageChange": false,
  "previousStage": "III",
  "currentStage": "III",
  "summary": "Improvement of 5.0% in hair density"
}
```

## Payments

Endpoints for handling payments and subscriptions.

### Create Subscription Checkout

Create a checkout session for subscription payment.

**Method:** `POST`  
**Endpoint:** `/payments/subscription-checkout`  
**Service:** `paymentService.createSubscriptionCheckout()`

**Request Body:**
```json
{
  "userId": "user-uuid",
  "plan": "monthly",
  "successUrl": "https://example.com/payment-success",
  "cancelUrl": "https://example.com/pricing"
}
```

**Response:**
```json
{
  "url": "https://checkout.stripe.com/c/pay/..."
}
```

### Create One-Time Checkout

Create a checkout session for one-time payment.

**Method:** `POST`  
**Endpoint:** `/payments/one-time-checkout`  
**Service:** `paymentService.createOneTimeCheckout()`

**Request Body:**
```json
{
  "userId": "user-uuid",
  "productType": "analysis",
  "successUrl": "https://example.com/payment-success",
  "cancelUrl": "https://example.com/pricing"
}
```

**Response:**
```json
{
  "url": "https://checkout.stripe.com/c/pay/..."
}
```

### Get Subscription Status

Get the user's subscription status.

**Method:** `GET`  
**Endpoint:** `/payments/subscription-status`  
**Service:** `paymentService.getSubscriptionStatus()`

**Response:**
```json
{
  "status": "active",
  "currentPeriodEnd": "2024-02-01T00:00:00Z",
  "cancelAtPeriodEnd": false
}
```

### Cancel Subscription

Cancel the user's subscription.

**Method:** `POST`  
**Endpoint:** `/payments/cancel-subscription`  
**Service:** `paymentService.cancelSubscription()`

**Request Body:**
```json
{
  "subscriptionId": "sub_123456"
}
```

**Response:**
```json
{
  "success": true,
  "status": "canceled"
}
```

### Get Customer Portal URL

Get the URL for the Stripe customer portal.

**Method:** `GET`  
**Endpoint:** `/payments/customer-portal`  
**Service:** `paymentService.getCustomerPortalUrl()`

**Response:**
```json
{
  "url": "https://billing.stripe.com/p/..."
}
```

## Storage

Endpoints for handling file uploads and storage.

### Upload Analysis Photo

Upload an analysis photo to storage.

**Method:** `POST`  
**Endpoint:** `/storage/analysis-photo`  
**Service:** `storageService.uploadAnalysisPhoto()`

**Request Body:**
```
FormData with 'file' field containing the image file
```

**Response:**
```json
{
  "path": "user-uuid/filename.jpg",
  "url": "https://example.com/analysis-photo.jpg"
}
```

### Upload Progress Photo

Upload a progress photo to storage.

**Method:** `POST`  
**Endpoint:** `/storage/progress-photo`  
**Service:** `storageService.uploadProgressPhoto()`

**Request Body:**
```
FormData with 'file' field containing the image file
```

**Response:**
```json
{
  "path": "user-uuid/filename.jpg",
  "url": "https://example.com/progress-photo.jpg"
}
```

### Delete Photo

Delete a photo from storage.

**Method:** `DELETE`  
**Endpoint:** `/storage/photo`  
**Service:** `storageService.deletePhoto()`

**Request Body:**
```json
{
  "bucket": "progress-photos",
  "path": "user-uuid/filename.jpg"
}
```

**Response:**
```json
{
  "success": true
}
```

