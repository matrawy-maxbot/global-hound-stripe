# 📚 Stripe API Documentation - Comprehensive User Guide

## Table of Contents

1. [Overview](#overview)
2. [Environment Setup](#environment-setup)
3. [Core Architecture](#core-architecture)
4. [API Routes](#api-routes)
   - [Config Routes](#1-config-routes---configuration)
   - [Customer Routes](#2-customer-routes---customers)
   - [Payment Routes](#3-payment-routes---payments)
   - [Subscription Routes](#4-subscription-routes---subscriptions)
   - [Checkout Routes](#5-checkout-routes---checkout-page)
   - [Refund Routes](#6-refund-routes---refunds)
   - [Balance Routes](#7-balance-routes---balance)
   - [Webhook Routes](#8-webhook-routes---stripe-events)
   - [Health Routes](#9-health-routes---system-health-check)
5. [Data Types](#data-types)
6. [Common Errors](#common-errors)
7. [Practical Examples](#practical-examples)

---

## Overview

This project is a Node.js/Express server that provides a comprehensive API interface for handling Stripe payments. It supports:

- ✅ Customer Management (Customers)
- ✅ Payment Processing (Payment Intents)
- ✅ Subscription Management (Subscriptions)
- ✅ Checkout Pages (Checkout Sessions)
- ✅ Refunds
- ✅ Balance Monitoring (Balance)
- ✅ Webhook Events
- ✅ System Health Checks

### Base URL

```
http://localhost:4242/api
```

### Supported Currencies

| Currency | Code |
|----------|------|
| US Dollar | `usd` |
| Euro | `eur` |
| British Pound | `gbp` |
| Japanese Yen | `jpy` |
| Canadian Dollar | `cad` |
| Australian Dollar | `aud` |
| Swiss Franc | `chf` |
| Swedish Krona | `sek` |
| Norwegian Krone | `nok` |
| Danish Krone | `dkk` |

### Supported Payment Methods

- `card` - Credit/Debit Cards
- `us_bank_account` - US Bank Accounts
- `sepa_debit` - SEPA Direct Debit
- `ideal` - iDEAL (Netherlands)
- `bancontact` - Bancontact (Belgium)

---

## Environment Setup

### Required `.env` File

```env
# Stripe keys
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Server Configuration
PORT=4242
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000,http://localhost:3003
STATIC_DIR=public

# Redis (Optional)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
```

---

## Core Architecture

### Routes Structure

```
/api
├── /config          → Stripe settings and prices
├── /customers       → Customer management
├── /payments        → Payment processing
├── /subscriptions   → Subscription management
├── /checkout        → Checkout sessions
├── /refunds         → Refunds
├── /balance         → Balance transactions
├── /webhooks        → Stripe events
├── /health          → System health check
└── /metrics         → Performance metrics
```

### Rate Limiting

| Route | Limit |
|-------|-------|
| `/config`, `/balance` | General Limiter |
| `/customers` | Registration Limiter |
| `/payments`, `/subscriptions`, `/refunds`, `/checkout` | Payment Limiter |
| `/webhooks` | Webhook Limiter |
| `/health` | No Limit |

---

## API Routes

## 1. Config Routes - Configuration

### `GET /api/config`

**Description:** Get the publishable key and available prices

**Response:**
```json
{
  "publishableKey": "pk_test_xxx",
  "prices": [
    {
      "id": "price_xxx",
      "product": { ... },
      "unit_amount": 1000,
      "currency": "usd",
      "recurring": { ... }
    }
  ]
}
```

---

### `GET /api/config/prices`

**Description:** Get the list of prices only

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | Number of results |
| `active` | boolean | true | Active prices only |

**Response:**
```json
{
  "prices": [...],
  "hasMore": false
}
```

---

### `GET /api/config/products`

**Description:** Get the list of products

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | Number of results |
| `active` | boolean | true | Active products only |

**Response:**
```json
{
  "products": [...],
  "hasMore": false
}
```

---

## 2. Customer Routes - Customers

### `POST /api/customers`

**Description:** Create a new customer

**Request Body:**
```json
{
  "email": "user@example.com",
  "name": "Customer Name",
  "phone": "+1234567890",
  "description": "Customer description",
  "address": {
    "line1": "Address Line 1",
    "line2": "Address Line 2",
    "city": "City",
    "state": "State",
    "postalCode": "12345",
    "country": "US"
  },
  "metadata": {
    "key": "value"
  }
}
```

**Required Fields:** `email`

**Response:**
```json
{
  "customer": {
    "id": "cus_xxx",
    "email": "user@example.com",
    "name": "Customer Name",
    "phone": "+1234567890",
    "description": "Customer description",
    "address": { ... },
    "metadata": { ... },
    "defaultPaymentMethod": null,
    "balance": 0,
    "currency": null,
    "created": "2024-01-01T00:00:00.000Z",
    "livemode": false,
    "delinquent": false
  }
}
```

**Note:** The `customer.id` is automatically saved in a Cookie named `customer`

---

### `GET /api/customers/:customerId`

**Description:** Get a specific customer's data

**Authentication:** Requires Ownership Validation (customer themselves only)

**Response:**
```json
{
  "customer": { ... }
}
```

---

### `GET /api/customers`

**Description:** Get the list of customers

**Authentication:** Requires Admin permissions

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | Number of results |
| `starting_after` | string | - | For pagination |
| `email` | string | - | Filter by email |

**Response:**
```json
{
  "customers": [...],
  "hasMore": true
}
```

---

### `GET /api/customers/me`

**Description:** Get the current customer's data from Cookie

**Response:**
```json
{
  "customer": { ... }
}
```

---

### `PUT /api/customers/:customerId`

**Description:** Update customer data

**Authentication:** Requires Ownership Validation

**Request Body:**
```json
{
  "email": "new@example.com",
  "name": "New Name",
  "phone": "+1234567890",
  "description": "New description",
  "address": { ... },
  "metadata": { ... }
}
```

---

### `DELETE /api/customers/:customerId`

**Description:** Delete a customer

**Authentication:** Requires Ownership Validation

**Response:**
```json
{
  "id": "cus_xxx",
  "deleted": true
}
```

---

### `GET /api/customers/:customerId/payment-methods`

**Description:** Get the customer's payment methods

**Authentication:** Requires Ownership Validation

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `type` | string | "card" | Payment method type |

**Response:**
```json
{
  "paymentMethods": [
    {
      "id": "pm_xxx",
      "type": "card",
      "card": {
        "brand": "visa",
        "last4": "4242",
        "expMonth": 12,
        "expYear": 2025
      }
    }
  ]
}
```

---

### `POST /api/customers/:customerId/payment-methods`

**Description:** Attach a payment method to a customer

**Authentication:** Requires Ownership Validation

**Request Body:**
```json
{
  "paymentMethodId": "pm_xxx",
  "setAsDefault": true
}
```

---

### `DELETE /api/customers/:customerId/payment-methods/:paymentMethodId`

**Description:** Detach a payment method from a customer

**Authentication:** Requires Ownership Validation

---

## 3. Payment Routes - Payments

### `POST /api/payments/intents`

**Description:** Create a new Payment Intent

**Authentication:** Requires Customer Cookie

**Request Body:**
```json
{
  "amount": 1000,
  "currency": "usd",
  "paymentMethodTypes": ["card"],
  "description": "Payment description",
  "metadata": { "orderId": "123" },
  "receiptEmail": "user@example.com",
  "captureMethod": "automatic",
  "setupFutureUsage": "on_session"
}
```

**Required Fields:** `amount`, `currency`

**`captureMethod` Values:**
- `automatic` - Automatic capture (default)
- `manual` - Manual capture

**`setupFutureUsage` Values:**
- `on_session` - Future usage when customer is present
- `off_session` - Future usage without customer presence

**Response:**
```json
{
  "paymentIntent": {
    "id": "pi_xxx",
    "amount": 1000,
    "amountFormatted": "$10.00",
    "amountReceived": 0,
    "currency": "usd",
    "status": "requires_payment_method",
    "clientSecret": "pi_xxx_secret_xxx",
    "customerId": "cus_xxx",
    "paymentMethodId": null,
    "description": "Payment description",
    "metadata": { ... },
    "receiptEmail": "user@example.com",
    "captureMethod": "automatic",
    "confirmationMethod": "automatic",
    "created": "2024-01-01T00:00:00.000Z",
    "canceledAt": null,
    "cancellationReason": null,
    "latestChargeId": null,
    "livemode": false,
    "setupFutureUsage": "on_session",
    "statementDescriptor": null,
    "statementDescriptorSuffix": null
  },
  "clientSecret": "pi_xxx_secret_xxx"
}
```

---

### `POST /api/payments/simple`

**Description:** Create a simple Payment Intent (for quick usage)

**Request Body:**
```json
{
  "amount": 1000,
  "currency": "usd"
}
```

---

### `GET /api/payments/intents/:paymentIntentId`

**Description:** Get Payment Intent details

**Authentication:** Requires Payment Intent ownership verification

---

### `GET /api/payments/intents`

**Description:** Get the list of Payment Intents

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | Number of results |
| `starting_after` | string | - | For pagination |

---

### `PUT /api/payments/intents/:paymentIntentId`

**Description:** Update a Payment Intent

**Authentication:** Requires Payment Intent ownership verification

**Request Body:**
```json
{
  "amount": 2000,
  "currency": "usd",
  "description": "Updated description",
  "metadata": { ... },
  "receiptEmail": "new@example.com"
}
```

---

### `POST /api/payments/intents/:paymentIntentId/confirm`

**Description:** Confirm a Payment Intent

**Authentication:** Requires Payment Intent ownership verification

**Request Body:**
```json
{
  "paymentMethodId": "pm_xxx",
  "returnUrl": "https://example.com/return",
  "receiptEmail": "user@example.com",
  "setupFutureUsage": "off_session"
}
```

---

### `POST /api/payments/intents/:paymentIntentId/capture`

**Description:** Capture a Payment Intent (for Manual Capture only)

**Authentication:** Requires Payment Intent ownership verification

**Request Body:**
```json
{
  "amountToCapture": 500
}
```

**Note:** `amountToCapture` is optional; if not specified, the full amount will be captured

---

### `POST /api/payments/intents/:paymentIntentId/cancel`

**Description:** Cancel a Payment Intent

**Authentication:** Requires Payment Intent ownership verification

**Request Body:**
```json
{
  "cancellationReason": "requested_by_customer"
}
```

**`cancellationReason` Values:**
- `duplicate` - Duplicate
- `fraudulent` - Fraudulent
- `requested_by_customer` - Requested by customer
- `abandoned` - Abandoned

---

## 4. Subscription Routes - Subscriptions

### `POST /api/subscriptions`

**Description:** Create a new subscription

**Authentication:** Requires Customer Cookie

**Request Body:**
```json
{
  "priceId": "price_xxx",
  "quantity": 1,
  "trialPeriodDays": 14,
  "metadata": { "plan": "premium" },
  "paymentBehavior": "default_incomplete",
  "defaultPaymentMethod": "pm_xxx",
  "couponId": "coupon_xxx"
}
```

**Required Fields:** `priceId`

**`paymentBehavior` Values:**
- `default_incomplete` - Incomplete by default (default)
- `allow_incomplete` - Allow incomplete
- `error_if_incomplete` - Error if incomplete
- `pending_if_incomplete` - Pending if incomplete

**Response:**
```json
{
  "subscription": {
    "id": "sub_xxx",
    "customerId": "cus_xxx",
    "status": "incomplete",
    "currentPeriodStart": "2024-01-01T00:00:00.000Z",
    "currentPeriodEnd": "2024-02-01T00:00:00.000Z",
    "cancelAtPeriodEnd": false,
    "cancelAt": null,
    "canceledAt": null,
    "endedAt": null,
    "trialStart": "2024-01-01T00:00:00.000Z",
    "trialEnd": "2024-01-15T00:00:00.000Z",
    "startDate": "2024-01-01T00:00:00.000Z",
    "created": "2024-01-01T00:00:00.000Z",
    "items": [...],
    "latestInvoiceId": "in_xxx",
    "defaultPaymentMethodId": "pm_xxx",
    "metadata": { ... },
    "collectionMethod": "charge_automatically",
    "currency": "usd",
    "livemode": false
  },
  "clientSecret": "pi_xxx_secret_xxx"
}
```

---

### `GET /api/subscriptions`

**Description:** Get the list of subscriptions for the current customer

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `status` | string | - | Filter by status |
| `limit` | number | 20 | Number of results |

**Available Subscription Statuses:**
- `incomplete` - Incomplete
- `incomplete_expired` - Incomplete Expired
- `trialing` - In trial period
- `active` - Active
- `past_due` - Past Due
- `canceled` - Canceled
- `unpaid` - Unpaid

---

### `GET /api/subscriptions/:subscriptionId`

**Description:** Get a specific subscription's details

**Authentication:** Requires subscription ownership verification

---

### `PUT /api/subscriptions/:subscriptionId`

**Description:** Update a subscription

**Authentication:** Requires subscription ownership verification

**Request Body:**
```json
{
  "priceId": "price_new_xxx",
  "quantity": 2,
  "metadata": { ... },
  "prorationBehavior": "create_prorations",
  "defaultPaymentMethod": "pm_xxx",
  "couponId": "coupon_xxx"
}
```

**`prorationBehavior` Values:**
- `create_prorations` - Create prorations (default)
- `none` - No prorations
- `always_invoice` - Always invoice

---

### `DELETE /api/subscriptions/:subscriptionId`

**Description:** Cancel a subscription immediately

**Authentication:** Requires subscription ownership verification

---

### `POST /api/subscriptions/:subscriptionId/cancel-at-period-end`

**Description:** Cancel a subscription at the end of the current period

**Authentication:** Requires subscription ownership verification

---

### `POST /api/subscriptions/:subscriptionId/reactivate`

**Description:** Reactivate a canceled subscription

**Authentication:** Requires subscription ownership verification

---

### `POST /api/subscriptions/:subscriptionId/pause`

**Description:** Pause a subscription temporarily

**Authentication:** Requires subscription ownership verification

**Request Body:**
```json
{
  "resumesAt": "2024-03-01T00:00:00.000Z"
}
```

---

### `POST /api/subscriptions/:subscriptionId/resume`

**Description:** Resume a paused subscription

**Authentication:** Requires subscription ownership verification

---

### `GET /api/subscriptions/:subscriptionId/invoice-preview`

**Description:** Preview the upcoming invoice for a subscription

**Authentication:** Requires subscription ownership verification

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `newPriceId` | string | New price for preview |

---

### `GET /api/subscriptions/invoice-preview`

**Description:** Invoice preview (alternative route)

**Authentication:** Requires Customer Cookie

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `subscriptionId` | string | ✅ | Subscription ID |
| `newPriceLookupKey` | string | - | Price lookup key |
| `priceId` | string | - | Price ID |

---

### `POST /api/subscriptions/cancel`

**Description:** Cancel a subscription (alternative route)

**Authentication:** Requires Customer Cookie

**Request Body:**
```json
{
  "subscriptionId": "sub_xxx"
}
```

---

### `POST /api/subscriptions/update`

**Description:** Update a subscription (alternative route)

**Authentication:** Requires Customer Cookie

**Request Body:**
```json
{
  "subscriptionId": "sub_xxx",
  "newPriceLookupKey": "PREMIUM_MONTHLY"
}
```

---

## 5. Checkout Routes - Checkout Page

### `POST /api/checkout/subscription`

**Description:** Create a Checkout Session for subscription

**Authentication:** Requires Customer Cookie

**Request Body:**
```json
{
  "priceId": "price_xxx",
  "quantity": 1,
  "trialPeriodDays": 14,
  "metadata": { ... },
  "allowPromotionCodes": true
}
```

**Required Fields:** `priceId`

**Response:**
```json
{
  "sessionId": "cs_xxx",
  "url": "https://checkout.stripe.com/pay/cs_xxx"
}
```

---

### `POST /api/checkout/payment`

**Description:** Create a Checkout Session for one-time payment

**Request Body:**
```json
{
  "lineItems": [
    {
      "price": "price_xxx",
      "quantity": 1
    }
  ],
  "customerEmail": "user@example.com",
  "metadata": { ... }
}
```

**Required Fields:** `lineItems`

---

### `GET /api/checkout/:sessionId`

**Description:** Get Checkout Session details

---

### `POST /api/checkout/:sessionId/expire`

**Description:** Cancel a Checkout Session

---

### `GET /api/checkout`

**Description:** Get the list of Checkout Sessions for the current customer

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `status` | string | - | Filter by status (`open`, `complete`, `expired`) |
| `limit` | number | 20 | Number of results |

---

## 6. Refund Routes - Refunds

### `POST /api/refunds`

**Description:** Create a new refund

**Authentication:** Requires Customer Cookie

**Request Body:**
```json
{
  "paymentIntentId": "pi_xxx",
  "chargeId": "ch_xxx",
  "amount": 500,
  "reason": "requested_by_customer",
  "metadata": { ... }
}
```

**Note:** Either `paymentIntentId` or `chargeId` must be provided

**`reason` Values:**
- `duplicate` - Duplicate
- `fraudulent` - Fraudulent
- `requested_by_customer` - Requested by customer

**Response:**
```json
{
  "refund": {
    "id": "re_xxx",
    "amount": 500,
    "amountFormatted": "$5.00",
    "currency": "usd",
    "chargeId": "ch_xxx",
    "paymentIntentId": "pi_xxx",
    "reason": "requested_by_customer",
    "status": "succeeded",
    "failureReason": null,
    "metadata": { ... },
    "created": "2024-01-01T00:00:00.000Z",
    "receiptNumber": "xxx",
    "sourceTransferReversal": null,
    "transferReversal": null
  }
}
```

---

### `POST /api/refunds/full`

**Description:** Full refund for a Payment Intent

**Authentication:** Requires Customer Cookie

**Request Body:**
```json
{
  "paymentIntentId": "pi_xxx",
  "reason": "requested_by_customer",
  "metadata": { ... }
}
```

---

### `POST /api/refunds/partial`

**Description:** Partial refund for a Payment Intent

**Authentication:** Requires Customer Cookie

**Request Body:**
```json
{
  "paymentIntentId": "pi_xxx",
  "amount": 500,
  "reason": "requested_by_customer",
  "metadata": { ... }
}
```

**Required Fields:** `paymentIntentId`, `amount`

---

### `GET /api/refunds/:refundId`

**Description:** Get refund details

---

### `PUT /api/refunds/:refundId`

**Description:** Update refund metadata

**Request Body:**
```json
{
  "metadata": { ... }
}
```

---

### `POST /api/refunds/:refundId/cancel`

**Description:** Cancel a pending refund

---

### `GET /api/refunds`

**Description:** Get the list of refunds

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `limit` | number | Number of results |
| `starting_after` | string | For pagination |
| `charge` | string | Filter by Charge ID |
| `payment_intent` | string | Filter by Payment Intent ID |

---

## 7. Balance Routes - Balance

### `GET /api/balance`

**Description:** Get the current balance

**Response:**
```json
{
  "balance": {
    "available": [
      {
        "amount": 10000,
        "currency": "usd"
      }
    ],
    "pending": [
      {
        "amount": 5000,
        "currency": "usd"
      }
    ]
  }
}
```

---

### `GET /api/balance/summary`

**Description:** Get balance summary by currency

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `currency` | string | "usd" | Currency |

---

### `GET /api/balance/transactions`

**Description:** Get the list of balance transactions

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | Number of results |
| `starting_after` | string | - | For pagination |
| `type` | string | - | Transaction type |
| `payout` | string | - | Filter by Payout ID |

---

### `GET /api/balance/transactions/:transactionId`

**Description:** Get a specific balance transaction's details

---

### `GET /api/balance/stats`

**Description:** Get transaction statistics

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `start_date` | string | Start date (ISO 8601) |
| `end_date` | string | End date (ISO 8601) |
| `max_records` | number | Maximum records (default: 1000) |

---

## 8. Webhook Routes - Stripe Events

### `POST /api/webhooks`

**Description:** Handle Stripe Webhook events

**Required Headers:**
```
stripe-signature: xxx
Content-Type: application/json
```

**Note:** This route uses raw body for signature verification

**Response:**
```json
{
  "received": true,
  "eventId": "evt_xxx",
  "eventType": "payment_intent.succeeded"
}
```

### Supported Webhook Events

| Event | Description |
|-------|-------------|
| `invoice.payment_succeeded` | Invoice payment succeeded |
| `invoice.payment_failed` | Invoice payment failed |
| `invoice.finalized` | Invoice finalized |
| `invoice.created` | Invoice created |
| `customer.subscription.created` | Subscription created |
| `customer.subscription.updated` | Subscription updated |
| `customer.subscription.deleted` | Subscription deleted |
| `customer.subscription.trial_will_end` | Trial ending |
| `payment_intent.succeeded` | Payment succeeded |
| `payment_intent.payment_failed` | Payment failed |
| `customer.created` | Customer created |
| `customer.updated` | Customer updated |
| `payment_method.attached` | Payment method attached |
| `payment_method.detached` | Payment method detached |

---

### `POST /api/webhooks/legacy`

**Description:** Handle Webhook with legacy method (for backward compatibility)

---

## 9. Health Routes - System Health Check

### `GET /api/health`

**Description:** Quick system health check

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 12345,
  "checks": { ... }
}
```

**Health Statuses:**
- `healthy` - System is healthy
- `degraded` - Low performance
- `unhealthy` - System is unhealthy

---

### `GET /api/health/full`

**Description:** Full system health check (includes Stripe connection)

---

### `GET /api/health/ready`

**Description:** System readiness check (Readiness Probe)

**Response:**
```json
{
  "ready": true
}
```

---

### `GET /api/health/live`

**Description:** System liveness check (Liveness Probe)

**Response:**
```json
{
  "alive": true,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Data Types

### Payment Intent Statuses

| Status | Description |
|--------|-------------|
| `requires_payment_method` | Requires payment method |
| `requires_confirmation` | Requires confirmation |
| `requires_action` | Requires action (e.g., 3D Secure) |
| `processing` | Processing |
| `requires_capture` | Requires capture |
| `canceled` | Canceled |
| `succeeded` | Succeeded |

### Refund Statuses

| Status | Description |
|--------|-------------|
| `pending` | Pending |
| `requires_action` | Requires action |
| `succeeded` | Succeeded |
| `failed` | Failed |
| `canceled` | Canceled |

---

## Common Errors

### Error Structure

```json
{
  "error": {
    "message": "Error description"
  }
}
```

### HTTP Codes

| Code | Description |
|------|-------------|
| `200` | Success |
| `201` | Created successfully |
| `400` | Bad request |
| `401` | Unauthenticated |
| `403` | Unauthorized |
| `404` | Not found |
| `429` | Rate limit exceeded |
| `500` | Server error |
| `503` | Service unavailable |

---

## Practical Examples

### 1. Customer Creation and Payment Flow

```javascript
// 1. Create customer
const customerResponse = await fetch('/api/customers', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    name: 'John Doe'
  })
});
const { customer } = await customerResponse.json();

// 2. Create Payment Intent
const paymentResponse = await fetch('/api/payments/intents', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    amount: 5000, // 50.00 USD
    currency: 'usd'
  })
});
const { paymentIntent, clientSecret } = await paymentResponse.json();

// 3. Use clientSecret with Stripe Elements
const stripe = Stripe('pk_test_xxx');
const { error } = await stripe.confirmCardPayment(clientSecret, {
  payment_method: {
    card: cardElement
  }
});
```

### 2. Subscription Creation Flow

```javascript
// 1. Create subscription
const subscriptionResponse = await fetch('/api/subscriptions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    priceId: 'price_xxx',
    trialPeriodDays: 14
  })
});
const { subscription, clientSecret } = await subscriptionResponse.json();

// 2. If subscription requires payment
if (clientSecret) {
  const { error } = await stripe.confirmCardPayment(clientSecret);
}
```

### 3. Using Checkout Session

```javascript
// Create checkout session and redirect user
const checkoutResponse = await fetch('/api/checkout/subscription', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    priceId: 'price_xxx'
  })
});
const { url } = await checkoutResponse.json();

// Redirect user to Stripe Checkout page
window.location.href = url;
```

---

## Important Notes

1. **Authentication:** Most routes require a Cookie named `customer` containing the Stripe customer ID
2. **Idempotency:** Idempotency keys are automatically generated for write operations
3. **Rate Limiting:** Different request limits are applied based on route type
4. **Webhooks:** Webhook Secret must be configured in environment variables for signature verification
5. **Security:** Never share the Secret Key in the Frontend

---

## Useful Links

- [Stripe API Documentation](https://stripe.com/docs/api)
- [Stripe Elements](https://stripe.com/docs/stripe-js)
- [Stripe Checkout](https://stripe.com/docs/checkout)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
- [Stripe Testing](https://stripe.com/docs/testing)

---

## 🖥️ Frontend Integration Guide with Stripe Server

This section explains how to use the Frontend to communicate with `stripe_server` based on the actual implementation used.

### Frontend Environment Setup

```env
# .env.local
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
NEXT_PUBLIC_API_URL=http://localhost:4242
```

### Stripe Provider Setup

The application must be wrapped with `StripeProvider` to provide Stripe Elements:

```tsx
// components/StripeProvider.tsx
'use client';

import React, { ReactNode, useEffect, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import type { Stripe } from '@stripe/stripe-js';

interface StripeProviderProps {
  children: ReactNode;
}

export const StripeProvider: React.FC<StripeProviderProps> = ({ children }) => {
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);

  useEffect(() => {
    const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    
    if (!publishableKey) {
      console.error('❌ Error: NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is missing');
      return;
    }

    const stripe = loadStripe(publishableKey);
    setStripePromise(stripe);
  }, []);

  if (!stripePromise) {
    return <div>Loading payment form...</div>;
  }

  return (
    <Elements stripe={stripePromise}>
      {children}
    </Elements>
  );
};
```

### Using Provider in Layout

```tsx
// app/layout.tsx
import { StripeProvider } from "@/components/StripeProvider";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StripeProvider>
          {children}
        </StripeProvider>
      </body>
    </html>
  );
}
```

---

## 📱 Complete Frontend Usage Examples

### 1️⃣ Register New Customer (Register)

**Location:** `/register`  
**API Used:** `POST /api/customers`

```tsx
'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

const Register = () => {
  const [email, setEmail] = useState<string>('jenny.rosen@example.com');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const router = useRouter();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await fetch('http://localhost:4242/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // ✅ Very important: to allow sending and receiving cookies
        body: JSON.stringify({
          email: email,
        }),
      });
      
      const data = await response.json();
      console.log('Customer created:', data);
      
      // Redirect to prices page after registration
      router.push('/prices');
    } catch (error) {
      console.error('❌ Error:', error);
      setError('An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Registering...' : 'Register Now'}
      </button>
    </form>
  );
};
```

**Important Note:** `credentials: 'include'` is required because the Backend saves `customer.id` in a Cookie.

---

### 2️⃣ Fetch Prices List (Prices)

**Location:** `/prices`  
**API Used:** `GET /api/config`

```tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Price {
  id: string;
  product: {
    name: string;
  };
  unit_amount: number;
}

const Prices = () => {
  const router = useRouter();
  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch('http://localhost:4242/api/config');
        const data = await response.json();
        
        setPrices(data.prices);
      } catch (error) {
        console.error('❌ Error fetching prices:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPrices();
  }, []);

  const handleSubscribe = (priceId: string) => {
    // Redirect to subscription page with priceId
    router.push(`/subscribe?priceId=${priceId}`);
  };

  return (
    <div>
      {prices.map((price) => (
        <div key={price.id}>
          <h2>{price.product.name}</h2>
          <p>${(price.unit_amount / 100).toFixed(2)} / month</p>
          <button onClick={() => handleSubscribe(price.id)}>
            Subscribe Now
          </button>
        </div>
      ))}
    </div>
  );
};
```

---

### 3️⃣ Create Subscription and Confirm Payment (Subscribe) ⭐

**Location:** `/subscribe`  
**APIs Used:** 
- `POST /api/subscriptions` (Create subscription)
- `stripe.confirmCardPayment()` (Confirm payment directly with Stripe)

This is the most important part - shows how to create a subscription and confirm payment:

```tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { useRouter, useSearchParams } from 'next/navigation';

/**
 * Subscription Flow:
 * 1. Get priceId from URL
 * 2. Create Subscription in Backend (returns clientSecret)
 * 3. User enters card details in CardElement
 * 4. Confirm payment via stripe.confirmCardPayment
 * 
 * Note: Using stripe.confirmCardPayment from Frontend is safe because:
 * - Card data goes directly to Stripe (doesn't pass through our server)
 * - Required for 3D Secure authentication
 * - This is the officially recommended approach by Stripe
 */
const Subscribe = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const priceId = searchParams.get('priceId') || '';

  const [name, setName] = useState<string>('');
  const [messages, setMessages] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [subscriptionId, setSubscriptionId] = useState<string>('');

  // Prevent calling API twice (React Strict Mode)
  const subscriptionCreatedRef = useRef<boolean>(false);

  const stripe = useStripe();
  const elements = useElements();

  // ========================================
  // Step 1: Create subscription in Backend
  // ========================================
  useEffect(() => {
    if (!priceId) {
      router.push('/prices');
      return;
    }

    if (subscriptionCreatedRef.current) return;

    const createSubscription = async () => {
      if (subscriptionCreatedRef.current) return;
      subscriptionCreatedRef.current = true;

      try {
        // Create unique request key (Idempotency)
        const idempotencyKey = `sub_${priceId}_${Date.now()}`;
        
        const response = await fetch('http://localhost:4242/api/subscriptions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey, // To prevent duplication
          },
          credentials: 'include', // Important for cookies
          body: JSON.stringify({ priceId }),
        });

        const data = await response.json();

        if (!response.ok) {
          subscriptionCreatedRef.current = false;
          throw new Error(data.error?.message || 'Failed to create subscription');
        }

        // Save clientSecret and subscriptionId
        setClientSecret(data.clientSecret);
        setSubscriptionId(data.subscription?.id);
        setIsInitializing(false);
      } catch (err) {
        subscriptionCreatedRef.current = false;
        setMessages(err instanceof Error ? err.message : 'An error occurred');
        setIsInitializing(false);
      }
    };

    createSubscription();
  }, [priceId, router]);

  // ========================================
  // Step 2: Confirm payment directly with Stripe
  // ========================================
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setMessages('');

    const cardElement = elements?.getElement(CardElement);

    if (!cardElement) {
      setMessages('Error: Card element not found');
      setIsLoading(false);
      return;
    }

    if (!clientSecret) {
      setMessages('Error: Payment information not received');
      setIsLoading(false);
      return;
    }

    try {
      // ⭐ Confirm payment - card data goes directly to Stripe
      const { error, paymentIntent } = await stripe!.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: name,
          },
        },
      });

      if (error) {
        console.error('❌ Payment error:', error);
        setMessages(error.message || 'An error occurred during processing');
        setIsLoading(false);
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        setMessages('Subscription successful!');
        setTimeout(() => {
          router.push('/account');
        }, 1500);
      }
    } catch (err) {
      console.error('❌ Unexpected error:', err);
      setMessages('An unexpected error occurred');
      setIsLoading(false);
    }
  };

  // Loading states
  if (!stripe || !elements || isInitializing) {
    return <div>Loading...</div>;
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Name Input */}
      <input 
        type="text" 
        value={name} 
        onChange={(e) => setName(e.target.value)}
        required
        placeholder="Full Name"
      />

      {/* Stripe Card Element */}
      <CardElement
        options={{
          style: {
            base: {
              fontSize: '16px',
              color: '#ffffff',
              '::placeholder': {
                color: '#9ca3af',
              },
            },
            invalid: {
              color: '#ef4444',
            },
          },
        }}
      />

      {/* Messages */}
      {messages && <div>{messages}</div>}

      {/* Submit Button */}
      <button 
        type="submit"
        disabled={isLoading || !stripe || !clientSecret}
      >
        {isLoading ? 'Processing payment...' : 'Subscribe Now'}
      </button>
    </form>
  );
};

export default Subscribe;
```

---

### 4️⃣ Fetch Customer Subscriptions (Account)

**Location:** `/account`  
**API Used:** `GET /api/subscriptions`

```tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface Subscription {
  id: string;
  customerId: string;
  status: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  currency: string;
  // ... more fields
}

const Account = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:4242/api/subscriptions', {
          credentials: 'include', // Important for cookies
        });
        
        const data = await response.json();
        setSubscriptions(data.subscriptions || []);
      } catch (error) {
        console.error('❌ Error fetching subscriptions:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  return (
    <div>
      <h1>My Subscriptions</h1>
      {subscriptions.map((subscription) => (
        <div key={subscription.id}>
          <p>Subscription ID: {subscription.id}</p>
          <p>Status: {subscription.status}</p>
          <p>Currency: {subscription.currency.toUpperCase()}</p>
          <p>Renewal Date: {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
          
          <Link href={`/cancel?subscriptionId=${subscription.id}`}>
            Cancel Subscription
          </Link>
        </div>
      ))}
    </div>
  );
};

export default Account;
```

---

### 5️⃣ Cancel Subscription (Cancel)

**Location:** `/cancel`  
**API Used:** `DELETE /api/subscriptions/:subscriptionId`

```tsx
'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const Cancel = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  const subscriptionId = searchParams.get('subscriptionId') || '';

  const handleCancelSubscription = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        `http://localhost:4242/api/subscriptions/${subscriptionId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', // Important for cookies
        }
      );

      const data = await response.json();
      console.log('Subscription canceled:', data);

      // Redirect to account page
      router.push('/account');
    } catch (error) {
      console.error('❌ Error:', error);
      setError('Failed to cancel subscription');
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Cancel Subscription</h1>
      <p>Are you sure you want to cancel your subscription?</p>
      
      {error && <div className="error">{error}</div>}
      
      <button 
        onClick={handleCancelSubscription}
        disabled={loading}
      >
        {loading ? 'Canceling...' : 'Confirm Cancellation'}
      </button>
      
      <button onClick={() => router.push('/account')}>
        Cancel
      </button>
    </div>
  );
};

export default Cancel;
```

---

## 🔐 Payment Confirmation Code Directly with Stripe

This is the core code that interacts directly with Stripe to confirm payment:

```tsx
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';

// Inside Component
const stripe = useStripe();
const elements = useElements();

const confirmPayment = async (clientSecret: string, cardholderName: string) => {
  const cardElement = elements?.getElement(CardElement);
  
  if (!stripe || !cardElement || !clientSecret) {
    throw new Error('Stripe not ready');
  }

  // ⭐ This code sends card data directly to Stripe
  // Card data never passes through your Backend
  const { error, paymentIntent } = await stripe.confirmCardPayment(
    clientSecret,
    {
      payment_method: {
        card: cardElement,
        billing_details: {
          name: cardholderName,
        },
      },
    }
  );

  if (error) {
    // Payment error (card declined, 3DS failed, etc.)
    throw new Error(error.message);
  }

  if (paymentIntent?.status === 'succeeded') {
    // Payment succeeded ✅
    return paymentIntent;
  }

  if (paymentIntent?.status === 'requires_action') {
    // Requires additional action (like 3D Secure)
    // Stripe handles this automatically
  }

  return paymentIntent;
};
```

---

## 📋 Summary of APIs Used in Frontend

| Page | API | Description |
|------|-----|-------------|
| `/register` | `POST /api/customers` | Create new customer |
| `/prices` | `GET /api/config` | Fetch prices and products |
| `/subscribe` | `POST /api/subscriptions` | Create subscription |
| `/subscribe` | `stripe.confirmCardPayment()` | Confirm payment (directly with Stripe) |
| `/account` | `GET /api/subscriptions` | Fetch customer subscriptions |
| `/cancel` | `DELETE /api/subscriptions/:id` | Cancel subscription |

---

## ⚠️ Important Integration Points

### 1. Credentials and Cookies

```tsx
// ✅ Correct - always use credentials: 'include'
fetch('http://localhost:4242/api/...', {
  credentials: 'include',
});

// ❌ Wrong - won't send/receive cookies
fetch('http://localhost:4242/api/...');
```

### 2. Idempotency Key

```tsx
// To prevent duplicate requests (especially for payments)
const idempotencyKey = `sub_${priceId}_${Date.now()}`;

fetch('http://localhost:4242/api/subscriptions', {
  headers: {
    'Idempotency-Key': idempotencyKey,
  },
});
```

### 3. Preventing React Strict Mode Duplication

```tsx
const subscriptionCreatedRef = useRef<boolean>(false);

useEffect(() => {
  if (subscriptionCreatedRef.current) return;
  subscriptionCreatedRef.current = true;
  
  // Code here executes only once
}, []);
```

### 4. Test Cards

| Card Number | Description |
|-------------|-------------|
| `4242424242424242` | Successful card |
| `4000002500003155` | Requires 3D Secure |
| `4000000000000002` | Declined card |

**Use:**
- Any future expiry date (e.g., 12/34)
- Any CVC (e.g., 123)

---

## 📦 Required Dependencies

```bash
npm install @stripe/stripe-js @stripe/react-stripe-js
```

```json
// package.json
{
  "dependencies": {
    "@stripe/react-stripe-js": "^2.x.x",
    "@stripe/stripe-js": "^2.x.x"
  }
}
```

---

## 📞 Support and Contact

- **Author:** El-khodary
- **Version:** 1.0.0
- **License:** ISC

---

*Last Updated: January 2026*
