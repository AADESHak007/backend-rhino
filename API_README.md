# Rhinoplasty AI Backend API Documentation

## Base URL
```
http://localhost:3001
```

## Authentication
Most endpoints require authentication via JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## API Endpoints

### Authentication

#### POST `/auth/login`
User login endpoint.

**Input:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Output:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com"
  }
}
```

#### POST `/auth/register`
User registration endpoint.

**Input:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Output:**
```json
{
  "success": true,
  "message": "User registered successfully"
}
```

### User Management

#### GET `/user/profile`
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

**Output:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "created_at": "2025-01-01T00:00:00Z"
  }
}
```

#### PUT `/user/profile`
Update user profile.

**Headers:** `Authorization: Bearer <token>`

**Input:**
```json
{
  "name": "John Smith",
  "email": "john.smith@example.com"
}
```

**Output:**
```json
{
  "success": true,
  "message": "Profile updated successfully"
}
```

### Image Generation

#### POST `/generate-image`
Generate AI rhinoplasty image.

**Headers:** `Authorization: Bearer <token>`

**Input:**
```json
{
  "originalImageId": "image_id",
  "noseType": "Roman nose",
  "description": "Generate a Roman nose style"
}
```

**Output:**
```json
{
  "success": true,
  "jobId": "job_id_here",
  "message": "Image generation started"
}
```

#### GET `/generate-image/status/:jobId`
Check generation job status.

**Headers:** `Authorization: Bearer <token>`

**Output:**
```json
{
  "success": true,
  "status": "completed",
  "imageUrl": "https://example.com/generated-image.jpg",
  "progress": 100
}
```

### Image Management

#### POST `/upload`
Upload original image.

**Headers:** `Authorization: Bearer <token>`

**Input:** `multipart/form-data`
- `image`: Image file
- `description`: Image description (optional)

**Output:**
```json
{
  "success": true,
  "image": {
    "id": "image_id",
    "url": "https://example.com/image.jpg",
    "created_at": "2025-01-01T00:00:00Z"
  }
}
```

#### POST `/upload-with-mask`
Upload image with mask overlay.

**Headers:** `Authorization: Bearer <token>`

**Input:** `multipart/form-data`
- `image`: Original image
- `mask`: Mask image
- `description`: Description (optional)

**Output:**
```json
{
  "success": true,
  "maskedImage": {
    "id": "masked_image_id",
    "url": "https://example.com/masked-image.jpg"
  }
}
```

#### GET `/images/view/:imageId`
Get signed URL for image viewing.

**Headers:** `Authorization: Bearer <token>`

**Output:**
```json
{
  "success": true,
  "signedUrl": "https://example.com/signed-image-url",
  "expiresAt": "2025-01-01T01:00:00Z"
}
```

### History & Generations

#### GET `/history`
Get user's generation history.

**Headers:** `Authorization: Bearer <token>`

**Output:**
```json
{
  "success": true,
  "generations": [
    {
      "id": "generation_id",
      "generatedImageUrl": "https://example.com/generated.jpg",
      "originalImageUrl": "https://example.com/original.jpg",
      "originalImageId": "original_image_id",
      "description": "Roman nose",
      "noseType": "Roman nose",
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    }
  ]
}
```

#### GET `/history/:id`
Get specific generation details.

**Headers:** `Authorization: Bearer <token>`

**Output:**
```json
{
  "success": true,
  "generation": {
    "id": "generation_id",
    "generatedImageUrl": "https://example.com/generated.jpg",
    "originalImageUrl": "https://example.com/original.jpg",
    "originalImageId": "original_image_id",
    "description": "Roman nose",
    "noseType": "Roman nose",
    "createdAt": "2025-01-01T00:00:00Z",
    "updatedAt": "2025-01-01T00:00:00Z"
  }
}
```

### Plans & Subscriptions

#### GET `/plans`
Get available subscription plans.

**Output:**
```json
{
  "success": true,
  "plans": [
    {
      "id": "plan_id",
      "name": "Basic Plan",
      "price": 9.99,
      "generationsPerMonth": 10,
      "features": ["Basic nose types", "Standard quality"]
    }
  ]
}
```

#### GET `/user/current-plan`
Get user's current subscription plan.

**Headers:** `Authorization: Bearer <token>`

**Output:**
```json
{
  "success": true,
  "plan": {
    "id": "plan_id",
    "name": "Premium Plan",
    "expiresAt": "2025-02-01T00:00:00Z",
    "generationsRemaining": 25
  }
}
```

### Payment Processing

#### POST `/create-payment-intent`
Create Stripe payment intent.

**Headers:** `Authorization: Bearer <token>`

**Input:**
```json
{
  "planId": "plan_id",
  "amount": 2999
}
```

**Output:**
```json
{
  "success": true,
  "clientSecret": "pi_client_secret_here"
}
```

#### POST `/verify-payment`
Verify payment completion.

**Headers:** `Authorization: Bearer <token>`

**Input:**
```json
{
  "paymentIntentId": "pi_payment_intent_id",
  "planId": "plan_id"
}
```

**Output:**
```json
{
  "success": true,
  "message": "Payment verified successfully"
}
```

#### POST `/webhooks/stripe`
Stripe webhook endpoint (no auth required).

**Input:** Raw webhook payload from Stripe

**Output:**
```json
{
  "success": true,
  "message": "Webhook processed"
}
```

### Utility Endpoints

#### POST `/optimize-prompt`
Optimize user prompt for better AI generation.

**Headers:** `Authorization: Bearer <token>`

**Input:**
```json
{
  "prompt": "I want a Roman nose"
}
```

**Output:**
```json
{
  "success": true,
  "optimizedPrompt": "Generate a classic Roman nose with prominent bridge and defined tip"
}
```

#### GET `/check-generation-limit`
Check if user has reached generation limit.

**Headers:** `Authorization: Bearer <token>`

**Output:**
```json
{
  "success": true,
  "canGenerate": true,
  "generationsRemaining": 5,
  "limit": 10
}
```

#### POST `/store-generated-image`
Store generated image metadata.

**Headers:** `Authorization: Bearer <token>`

**Input:**
```json
{
  "imageUrl": "https://example.com/generated.jpg",
  "originalImageId": "original_image_id",
  "noseType": "Roman nose",
  "description": "Generated Roman nose style"
}
```

**Output:**
```json
{
  "success": true,
  "generationId": "generation_id"
}
```

## Error Responses

All endpoints return consistent error formats:

```json
{
  "success": false,
  "error": "Error message description"
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Rate Limited
- `500` - Internal Server Error

## Rate Limiting

- Authentication endpoints: 5 requests per minute
- Image generation: 10 requests per hour
- Other endpoints: 100 requests per minute

## File Upload Limits

- Maximum image size: 10MB
- Supported formats: JPG, PNG, WEBP
- Maximum dimensions: 4096x4096 pixels

## WebSocket Events

For real-time updates on image generation:

```javascript
// Connect to WebSocket
const ws = new WebSocket('ws://localhost:3001/ws');

// Listen for generation updates
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'generation_update') {
    console.log('Generation progress:', data.progress);
  }
};
```

## Testing

Use the provided Postman collection or test endpoints with tools like:
- Postman
- Insomnia
- cURL
- Thunder Client (VS Code extension)

## Support

For API support or questions, contact the development team or refer to the main project documentation.
