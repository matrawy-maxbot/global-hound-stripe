# 📚 توثيق Stripe API - دليل المستخدم الشامل

## فهرس المحتويات

1. [نظرة عامة](#نظرة-عامة)
2. [إعداد البيئة](#إعداد-البيئة)
3. [البنية الأساسية](#البنية-الأساسية)
4. [مسارات الـ API](#مسارات-الـ-api)
   - [Config Routes](#1-config-routes---الإعدادات)
   - [Customer Routes](#2-customer-routes---العملاء)
   - [Payment Routes](#3-payment-routes---المدفوعات)
   - [Subscription Routes](#4-subscription-routes---الاشتراكات)
   - [Checkout Routes](#5-checkout-routes---صفحة-الدفع)
   - [Refund Routes](#6-refund-routes---الاستردادات)
   - [Balance Routes](#7-balance-routes---الرصيد)
   - [Webhook Routes](#8-webhook-routes---أحداث-stripe)
   - [Health Routes](#9-health-routes---فحص-صحة-النظام)
5. [أنواع البيانات](#أنواع-البيانات)
6. [الأخطاء الشائعة](#الأخطاء-الشائعة)
7. [أمثلة عملية](#أمثلة-عملية)

---

## نظرة عامة

هذا المشروع هو خادم Node.js/Express يوفر واجهة برمجية (API) متكاملة للتعامل مع Stripe للمدفوعات. يدعم:

- ✅ إدارة العملاء (Customers)
- ✅ معالجة المدفوعات (Payment Intents)
- ✅ إدارة الاشتراكات (Subscriptions)
- ✅ صفحات الدفع (Checkout Sessions)
- ✅ الاستردادات (Refunds)
- ✅ مراقبة الرصيد (Balance)
- ✅ أحداث Webhook
- ✅ فحص صحة النظام (Health Checks)

### الـ Base URL

```
http://localhost:4242/api
```

### العملات المدعومة

| العملة | الرمز |
|--------|-------|
| الدولار الأمريكي | `usd` |
| اليورو | `eur` |
| الجنيه الإسترليني | `gbp` |
| الين الياباني | `jpy` |
| الدولار الكندي | `cad` |
| الدولار الأسترالي | `aud` |
| الفرنك السويسري | `chf` |
| الكرونة السويدية | `sek` |
| الكرونة النرويجية | `nok` |
| الكرونة الدنماركية | `dkk` |

### طرق الدفع المدعومة

- `card` - بطاقات الائتمان/الخصم
- `us_bank_account` - الحسابات البنكية الأمريكية
- `sepa_debit` - الخصم المباشر SEPA
- `ideal` - iDEAL (هولندا)
- `bancontact` - Bancontact (بلجيكا)

---

## إعداد البيئة

### ملف `.env` المطلوب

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

# Redis (اختياري)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
```

---

## البنية الأساسية

### هيكل المسارات

```
/api
├── /config          → إعدادات Stripe والأسعار
├── /customers       → إدارة العملاء
├── /payments        → معالجة المدفوعات
├── /subscriptions   → إدارة الاشتراكات
├── /checkout        → جلسات الدفع
├── /refunds         → الاستردادات
├── /balance         → معاملات الرصيد
├── /webhooks        → أحداث Stripe
├── /health          → فحص صحة النظام
└── /metrics         → مقاييس الأداء
```

### Rate Limiting

| المسار | الحد |
|--------|------|
| `/config`, `/balance` | General Limiter |
| `/customers` | Registration Limiter |
| `/payments`, `/subscriptions`, `/refunds`, `/checkout` | Payment Limiter |
| `/webhooks` | Webhook Limiter |
| `/health` | بدون حد |

---

## مسارات الـ API

## 1. Config Routes - الإعدادات

### `GET /api/config`

**الوصف:** الحصول على المفتاح العام والأسعار المتاحة

**الاستجابة:**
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

**الوصف:** الحصول على قائمة الأسعار فقط

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | عدد النتائج |
| `active` | boolean | true | الأسعار النشطة فقط |

**الاستجابة:**
```json
{
  "prices": [...],
  "hasMore": false
}
```

---

### `GET /api/config/products`

**الوصف:** الحصول على قائمة المنتجات

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | عدد النتائج |
| `active` | boolean | true | المنتجات النشطة فقط |

**الاستجابة:**
```json
{
  "products": [...],
  "hasMore": false
}
```

---

## 2. Customer Routes - العملاء

### `POST /api/customers`

**الوصف:** إنشاء عميل جديد

**Request Body:**
```json
{
  "email": "user@example.com",
  "name": "اسم العميل",
  "phone": "+1234567890",
  "description": "وصف العميل",
  "address": {
    "line1": "عنوان السطر 1",
    "line2": "عنوان السطر 2",
    "city": "المدينة",
    "state": "المنطقة",
    "postalCode": "12345",
    "country": "US"
  },
  "metadata": {
    "key": "value"
  }
}
```

**Required Fields:** `email`

**الاستجابة:**
```json
{
  "customer": {
    "id": "cus_xxx",
    "email": "user@example.com",
    "name": "اسم العميل",
    "phone": "+1234567890",
    "description": "وصف العميل",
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

**ملاحظة:** يتم حفظ `customer.id` تلقائياً في Cookie باسم `customer`

---

### `GET /api/customers/:customerId`

**الوصف:** الحصول على بيانات عميل محدد

**المصادقة:** يتطلب Ownership Validation (العميل نفسه فقط)

**الاستجابة:**
```json
{
  "customer": { ... }
}
```

---

### `GET /api/customers`

**الوصف:** الحصول على قائمة العملاء

**المصادقة:** يتطلب صلاحيات Admin

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | عدد النتائج |
| `starting_after` | string | - | للصفحات التالية |
| `email` | string | - | فلترة بالبريد الإلكتروني |

**الاستجابة:**
```json
{
  "customers": [...],
  "hasMore": true
}
```

---

### `GET /api/customers/me`

**الوصف:** الحصول على بيانات العميل الحالي من Cookie

**الاستجابة:**
```json
{
  "customer": { ... }
}
```

---

### `PUT /api/customers/:customerId`

**الوصف:** تحديث بيانات عميل

**المصادقة:** يتطلب Ownership Validation

**Request Body:**
```json
{
  "email": "new@example.com",
  "name": "الاسم الجديد",
  "phone": "+1234567890",
  "description": "وصف جديد",
  "address": { ... },
  "metadata": { ... }
}
```

---

### `DELETE /api/customers/:customerId`

**الوصف:** حذف عميل

**المصادقة:** يتطلب Ownership Validation

**الاستجابة:**
```json
{
  "id": "cus_xxx",
  "deleted": true
}
```

---

### `GET /api/customers/:customerId/payment-methods`

**الوصف:** الحصول على طرق الدفع للعميل

**المصادقة:** يتطلب Ownership Validation

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `type` | string | "card" | نوع طريقة الدفع |

**الاستجابة:**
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

**الوصف:** ربط طريقة دفع بعميل

**المصادقة:** يتطلب Ownership Validation

**Request Body:**
```json
{
  "paymentMethodId": "pm_xxx",
  "setAsDefault": true
}
```

---

### `DELETE /api/customers/:customerId/payment-methods/:paymentMethodId`

**الوصف:** فصل طريقة دفع عن عميل

**المصادقة:** يتطلب Ownership Validation

---

## 3. Payment Routes - المدفوعات

### `POST /api/payments/intents`

**الوصف:** إنشاء Payment Intent جديد

**المصادقة:** يتطلب Customer Cookie

**Request Body:**
```json
{
  "amount": 1000,
  "currency": "usd",
  "paymentMethodTypes": ["card"],
  "description": "وصف الدفعة",
  "metadata": { "orderId": "123" },
  "receiptEmail": "user@example.com",
  "captureMethod": "automatic",
  "setupFutureUsage": "on_session"
}
```

**Required Fields:** `amount`, `currency`

**قيم `captureMethod`:**
- `automatic` - التقاط تلقائي (افتراضي)
- `manual` - التقاط يدوي

**قيم `setupFutureUsage`:**
- `on_session` - استخدام مستقبلي عندما يكون العميل موجوداً
- `off_session` - استخدام مستقبلي بدون وجود العميل

**الاستجابة:**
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
    "description": "وصف الدفعة",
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

**الوصف:** إنشاء Payment Intent بسيط (للاستخدام السريع)

**Request Body:**
```json
{
  "amount": 1000,
  "currency": "usd"
}
```

---

### `GET /api/payments/intents/:paymentIntentId`

**الوصف:** الحصول على تفاصيل Payment Intent

**المصادقة:** يتطلب التحقق من ملكية الـ Payment Intent

---

### `GET /api/payments/intents`

**الوصف:** الحصول على قائمة Payment Intents

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | عدد النتائج |
| `starting_after` | string | - | للصفحات التالية |

---

### `PUT /api/payments/intents/:paymentIntentId`

**الوصف:** تحديث Payment Intent

**المصادقة:** يتطلب التحقق من ملكية الـ Payment Intent

**Request Body:**
```json
{
  "amount": 2000,
  "currency": "usd",
  "description": "وصف محدث",
  "metadata": { ... },
  "receiptEmail": "new@example.com"
}
```

---

### `POST /api/payments/intents/:paymentIntentId/confirm`

**الوصف:** تأكيد Payment Intent

**المصادقة:** يتطلب التحقق من ملكية الـ Payment Intent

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

**الوصف:** التقاط Payment Intent (للـ Manual Capture فقط)

**المصادقة:** يتطلب التحقق من ملكية الـ Payment Intent

**Request Body:**
```json
{
  "amountToCapture": 500
}
```

**ملاحظة:** `amountToCapture` اختياري، إذا لم يُحدد يتم التقاط المبلغ الكامل

---

### `POST /api/payments/intents/:paymentIntentId/cancel`

**الوصف:** إلغاء Payment Intent

**المصادقة:** يتطلب التحقق من ملكية الـ Payment Intent

**Request Body:**
```json
{
  "cancellationReason": "requested_by_customer"
}
```

**قيم `cancellationReason`:**
- `duplicate` - مكرر
- `fraudulent` - احتيالي
- `requested_by_customer` - بطلب من العميل
- `abandoned` - مهجور

---

## 4. Subscription Routes - الاشتراكات

### `POST /api/subscriptions`

**الوصف:** إنشاء اشتراك جديد

**المصادقة:** يتطلب Customer Cookie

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

**قيم `paymentBehavior`:**
- `default_incomplete` - غير مكتمل افتراضياً (افتراضي)
- `allow_incomplete` - السماح بعدم الاكتمال
- `error_if_incomplete` - خطأ إذا غير مكتمل
- `pending_if_incomplete` - معلق إذا غير مكتمل

**الاستجابة:**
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

**الوصف:** الحصول على قائمة الاشتراكات للعميل الحالي

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `status` | string | - | فلترة بالحالة |
| `limit` | number | 20 | عدد النتائج |

**حالات الاشتراك المتاحة:**
- `incomplete` - غير مكتمل
- `incomplete_expired` - منتهي الصلاحية
- `trialing` - في فترة تجريبية
- `active` - نشط
- `past_due` - متأخر السداد
- `canceled` - ملغي
- `unpaid` - غير مدفوع

---

### `GET /api/subscriptions/:subscriptionId`

**الوصف:** الحصول على تفاصيل اشتراك محدد

**المصادقة:** يتطلب التحقق من ملكية الاشتراك

---

### `PUT /api/subscriptions/:subscriptionId`

**الوصف:** تحديث اشتراك

**المصادقة:** يتطلب التحقق من ملكية الاشتراك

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

**قيم `prorationBehavior`:**
- `create_prorations` - إنشاء تناسب (افتراضي)
- `none` - بدون تناسب
- `always_invoice` - فوترة دائماً

---

### `DELETE /api/subscriptions/:subscriptionId`

**الوصف:** إلغاء اشتراك فوراً

**المصادقة:** يتطلب التحقق من ملكية الاشتراك

---

### `POST /api/subscriptions/:subscriptionId/cancel-at-period-end`

**الوصف:** إلغاء اشتراك في نهاية الفترة الحالية

**المصادقة:** يتطلب التحقق من ملكية الاشتراك

---

### `POST /api/subscriptions/:subscriptionId/reactivate`

**الوصف:** إعادة تفعيل اشتراك ملغي

**المصادقة:** يتطلب التحقق من ملكية الاشتراك

---

### `POST /api/subscriptions/:subscriptionId/pause`

**الوصف:** إيقاف اشتراك مؤقتاً

**المصادقة:** يتطلب التحقق من ملكية الاشتراك

**Request Body:**
```json
{
  "resumesAt": "2024-03-01T00:00:00.000Z"
}
```

---

### `POST /api/subscriptions/:subscriptionId/resume`

**الوصف:** استئناف اشتراك متوقف

**المصادقة:** يتطلب التحقق من ملكية الاشتراك

---

### `GET /api/subscriptions/:subscriptionId/invoice-preview`

**الوصف:** معاينة الفاتورة القادمة للاشتراك

**المصادقة:** يتطلب التحقق من ملكية الاشتراك

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `newPriceId` | string | السعر الجديد للمعاينة |

---

### `GET /api/subscriptions/invoice-preview`

**الوصف:** معاينة الفاتورة (مسار بديل)

**المصادقة:** يتطلب Customer Cookie

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `subscriptionId` | string | ✅ | معرف الاشتراك |
| `newPriceLookupKey` | string | - | مفتاح البحث عن السعر |
| `priceId` | string | - | معرف السعر |

---

### `POST /api/subscriptions/cancel`

**الوصف:** إلغاء اشتراك (مسار بديل)

**المصادقة:** يتطلب Customer Cookie

**Request Body:**
```json
{
  "subscriptionId": "sub_xxx"
}
```

---

### `POST /api/subscriptions/update`

**الوصف:** تحديث اشتراك (مسار بديل)

**المصادقة:** يتطلب Customer Cookie

**Request Body:**
```json
{
  "subscriptionId": "sub_xxx",
  "newPriceLookupKey": "PREMIUM_MONTHLY"
}
```

---

## 5. Checkout Routes - صفحة الدفع

### `POST /api/checkout/subscription`

**الوصف:** إنشاء Checkout Session للاشتراك

**المصادقة:** يتطلب Customer Cookie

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

**الاستجابة:**
```json
{
  "sessionId": "cs_xxx",
  "url": "https://checkout.stripe.com/pay/cs_xxx"
}
```

---

### `POST /api/checkout/payment`

**الوصف:** إنشاء Checkout Session للدفع لمرة واحدة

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

**الوصف:** الحصول على تفاصيل Checkout Session

---

### `POST /api/checkout/:sessionId/expire`

**الوصف:** إلغاء Checkout Session

---

### `GET /api/checkout`

**الوصف:** الحصول على قائمة Checkout Sessions للعميل الحالي

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `status` | string | - | فلترة بالحالة (`open`, `complete`, `expired`) |
| `limit` | number | 20 | عدد النتائج |

---

## 6. Refund Routes - الاستردادات

### `POST /api/refunds`

**الوصف:** إنشاء استرداد جديد

**المصادقة:** يتطلب Customer Cookie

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

**ملاحظة:** يجب توفير `paymentIntentId` أو `chargeId`

**قيم `reason`:**
- `duplicate` - مكرر
- `fraudulent` - احتيالي
- `requested_by_customer` - بطلب من العميل

**الاستجابة:**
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

**الوصف:** استرداد كامل المبلغ لـ Payment Intent

**المصادقة:** يتطلب Customer Cookie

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

**الوصف:** استرداد جزئي لـ Payment Intent

**المصادقة:** يتطلب Customer Cookie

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

**الوصف:** الحصول على تفاصيل استرداد

---

### `PUT /api/refunds/:refundId`

**الوصف:** تحديث metadata الاسترداد

**Request Body:**
```json
{
  "metadata": { ... }
}
```

---

### `POST /api/refunds/:refundId/cancel`

**الوصف:** إلغاء استرداد معلق

---

### `GET /api/refunds`

**الوصف:** الحصول على قائمة الاستردادات

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `limit` | number | عدد النتائج |
| `starting_after` | string | للصفحات التالية |
| `charge` | string | فلترة بالـ Charge ID |
| `payment_intent` | string | فلترة بالـ Payment Intent ID |

---

## 7. Balance Routes - الرصيد

### `GET /api/balance`

**الوصف:** الحصول على الرصيد الحالي

**الاستجابة:**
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

**الوصف:** الحصول على ملخص الرصيد حسب العملة

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `currency` | string | "usd" | العملة |

---

### `GET /api/balance/transactions`

**الوصف:** الحصول على قائمة معاملات الرصيد

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | عدد النتائج |
| `starting_after` | string | - | للصفحات التالية |
| `type` | string | - | نوع المعاملة |
| `payout` | string | - | فلترة بالـ Payout ID |

---

### `GET /api/balance/transactions/:transactionId`

**الوصف:** الحصول على تفاصيل معاملة رصيد محددة

---

### `GET /api/balance/stats`

**الوصف:** الحصول على إحصائيات المعاملات

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `start_date` | string | تاريخ البداية (ISO 8601) |
| `end_date` | string | تاريخ النهاية (ISO 8601) |
| `max_records` | number | الحد الأقصى للسجلات (افتراضي: 1000) |

---

## 8. Webhook Routes - أحداث Stripe

### `POST /api/webhooks`

**الوصف:** معالجة أحداث Stripe Webhook

**Headers المطلوبة:**
```
stripe-signature: xxx
Content-Type: application/json
```

**ملاحظة:** هذا المسار يستخدم raw body للتحقق من التوقيع

**الاستجابة:**
```json
{
  "received": true,
  "eventId": "evt_xxx",
  "eventType": "payment_intent.succeeded"
}
```

### أحداث Webhook المدعومة

| الحدث | الوصف |
|-------|-------|
| `invoice.payment_succeeded` | نجاح دفع الفاتورة |
| `invoice.payment_failed` | فشل دفع الفاتورة |
| `invoice.finalized` | اكتمال الفاتورة |
| `invoice.created` | إنشاء فاتورة |
| `customer.subscription.created` | إنشاء اشتراك |
| `customer.subscription.updated` | تحديث اشتراك |
| `customer.subscription.deleted` | حذف اشتراك |
| `customer.subscription.trial_will_end` | انتهاء الفترة التجريبية |
| `payment_intent.succeeded` | نجاح الدفع |
| `payment_intent.payment_failed` | فشل الدفع |
| `customer.created` | إنشاء عميل |
| `customer.updated` | تحديث عميل |
| `payment_method.attached` | ربط طريقة دفع |
| `payment_method.detached` | فصل طريقة دفع |

---

### `POST /api/webhooks/legacy`

**الوصف:** معالجة Webhook بالطريقة القديمة (للتوافق مع الكود الحالي)

---

## 9. Health Routes - فحص صحة النظام

### `GET /api/health`

**الوصف:** فحص صحة النظام السريع

**الاستجابة:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 12345,
  "checks": { ... }
}
```

**حالات الصحة:**
- `healthy` - النظام سليم
- `degraded` - أداء منخفض
- `unhealthy` - النظام غير سليم

---

### `GET /api/health/full`

**الوصف:** فحص صحة النظام الكامل (يشمل اتصال Stripe)

---

### `GET /api/health/ready`

**الوصف:** فحص جاهزية النظام (Readiness Probe)

**الاستجابة:**
```json
{
  "ready": true
}
```

---

### `GET /api/health/live`

**الوصف:** فحص حياة النظام (Liveness Probe)

**الاستجابة:**
```json
{
  "alive": true,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## أنواع البيانات

### حالات Payment Intent

| الحالة | الوصف |
|--------|-------|
| `requires_payment_method` | يتطلب طريقة دفع |
| `requires_confirmation` | يتطلب تأكيد |
| `requires_action` | يتطلب إجراء (مثل 3D Secure) |
| `processing` | قيد المعالجة |
| `requires_capture` | يتطلب التقاط |
| `canceled` | ملغي |
| `succeeded` | ناجح |

### حالات الاسترداد

| الحالة | الوصف |
|--------|-------|
| `pending` | معلق |
| `requires_action` | يتطلب إجراء |
| `succeeded` | ناجح |
| `failed` | فشل |
| `canceled` | ملغي |

---

## الأخطاء الشائعة

### هيكل الخطأ

```json
{
  "error": {
    "message": "وصف الخطأ"
  }
}
```

### أكواد HTTP

| الكود | الوصف |
|-------|-------|
| `200` | نجاح |
| `201` | تم الإنشاء بنجاح |
| `400` | طلب غير صالح |
| `401` | غير مصادق |
| `403` | غير مصرح |
| `404` | غير موجود |
| `429` | تجاوز حد الطلبات |
| `500` | خطأ في الخادم |
| `503` | الخدمة غير متاحة |

---

## أمثلة عملية

### 1. تدفق إنشاء عميل ودفعة

```javascript
// 1. إنشاء عميل
const customerResponse = await fetch('/api/customers', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    name: 'محمد أحمد'
  })
});
const { customer } = await customerResponse.json();

// 2. إنشاء Payment Intent
const paymentResponse = await fetch('/api/payments/intents', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    amount: 5000, // 50.00 USD
    currency: 'usd'
  })
});
const { paymentIntent, clientSecret } = await paymentResponse.json();

// 3. استخدام clientSecret في Stripe Elements
const stripe = Stripe('pk_test_xxx');
const { error } = await stripe.confirmCardPayment(clientSecret, {
  payment_method: {
    card: cardElement
  }
});
```

### 2. تدفق إنشاء اشتراك

```javascript
// 1. إنشاء اشتراك
const subscriptionResponse = await fetch('/api/subscriptions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    priceId: 'price_xxx',
    trialPeriodDays: 14
  })
});
const { subscription, clientSecret } = await subscriptionResponse.json();

// 2. إذا كان الاشتراك يتطلب دفع
if (clientSecret) {
  const { error } = await stripe.confirmCardPayment(clientSecret);
}
```

### 3. استخدام Checkout Session

```javascript
// إنشاء جلسة دفع وتوجيه المستخدم
const checkoutResponse = await fetch('/api/checkout/subscription', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    priceId: 'price_xxx'
  })
});
const { url } = await checkoutResponse.json();

// توجيه المستخدم إلى صفحة Stripe Checkout
window.location.href = url;
```

---

## ملاحظات هامة

1. **المصادقة:** معظم المسارات تتطلب Cookie باسم `customer` يحتوي على معرف العميل في Stripe
2. **Idempotency:** يتم توليد مفاتيح Idempotency تلقائياً للعمليات الكتابية
3. **Rate Limiting:** تطبق حدود مختلفة للطلبات حسب نوع المسار
4. **Webhooks:** يجب تكوين Webhook Secret في متغيرات البيئة للتحقق من التوقيع
5. **الأمان:** لا تشارك المفتاح السري (Secret Key) أبداً في الـ Frontend

---

## روابط مفيدة

- [Stripe API Documentation](https://stripe.com/docs/api)
- [Stripe Elements](https://stripe.com/docs/stripe-js)
- [Stripe Checkout](https://stripe.com/docs/checkout)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
- [Stripe Testing](https://stripe.com/docs/testing)

---

## 🖥️ دليل تكامل Frontend مع Stripe Server

هذا القسم يوضح كيفية استخدام Frontend للتواصل مع `stripe_server` بناءً على التطبيق الفعلي المستخدم.

### إعداد البيئة في Frontend

```env
# .env.local
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
NEXT_PUBLIC_API_URL=http://localhost:4242
```

### إعداد Stripe Provider

يجب تغليف التطبيق بـ `StripeProvider` لتوفير Stripe Elements:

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
      console.error('❌ خطأ: NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY غير موجود');
      return;
    }

    const stripe = loadStripe(publishableKey);
    setStripePromise(stripe);
  }, []);

  if (!stripePromise) {
    return <div>جاري تحميل نموذج الدفع...</div>;
  }

  return (
    <Elements stripe={stripePromise}>
      {children}
    </Elements>
  );
};
```

### استخدام Provider في Layout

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

## 📱 استخدامات Frontend الكاملة

### 1️⃣ تسجيل عميل جديد (Register)

**الموقع:** `/register`  
**الـ API المستخدم:** `POST /api/customers`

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
        credentials: 'include', // ✅ مهم جداً: للسماح بإرسال واستقبال الكوكيز
        body: JSON.stringify({
          email: email,
        }),
      });
      
      const data = await response.json();
      console.log('Customer created:', data);
      
      // التحويل إلى صفحة الأسعار بعد التسجيل
      router.push('/prices');
    } catch (error) {
      console.error('❌ خطأ:', error);
      setError('حدث خطأ أثناء التسجيل');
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
        {loading ? 'جاري التسجيل...' : 'التسجيل الآن'}
      </button>
    </form>
  );
};
```

**ملاحظة مهمة:** `credentials: 'include'` ضروري لأن الـ Backend يحفظ `customer.id` في Cookie.

---

### 2️⃣ جلب قائمة الأسعار (Prices)

**الموقع:** `/prices`  
**الـ API المستخدم:** `GET /api/config`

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
        console.error('❌ خطأ في جلب الأسعار:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPrices();
  }, []);

  const handleSubscribe = (priceId: string) => {
    // التحويل إلى صفحة الاشتراك مع priceId
    router.push(`/subscribe?priceId=${priceId}`);
  };

  return (
    <div>
      {prices.map((price) => (
        <div key={price.id}>
          <h2>{price.product.name}</h2>
          <p>${(price.unit_amount / 100).toFixed(2)} / شهر</p>
          <button onClick={() => handleSubscribe(price.id)}>
            اشترك الآن
          </button>
        </div>
      ))}
    </div>
  );
};
```

---

### 3️⃣ إنشاء اشتراك وتأكيد الدفع (Subscribe) ⭐

**الموقع:** `/subscribe`  
**الـ APIs المستخدمة:** 
- `POST /api/subscriptions` (إنشاء اشتراك)
- `stripe.confirmCardPayment()` (تأكيد الدفع مباشرة مع Stripe)

هذا هو أهم جزء - يوضح كيفية إنشاء اشتراك وتأكيد الدفع:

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
 * تدفق الاشتراك:
 * 1. الحصول على priceId من URL
 * 2. إنشاء Subscription في الـ Backend (يُرجع clientSecret)
 * 3. المستخدم يدخل بيانات البطاقة في CardElement
 * 4. تأكيد الدفع عبر stripe.confirmCardPayment
 * 
 * ملاحظة: استخدام stripe.confirmCardPayment من الـ Frontend آمن لأن:
 * - بيانات البطاقة تذهب مباشرة لـ Stripe (لا تمر عبر خادمنا)
 * - مطلوب لـ 3D Secure authentication
 * - هذا هو النهج الموصى به رسمياً من Stripe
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

  // منع استدعاء الـ API مرتين (React Strict Mode)
  const subscriptionCreatedRef = useRef<boolean>(false);

  const stripe = useStripe();
  const elements = useElements();

  // ========================================
  // الخطوة 1: إنشاء الاشتراك في الـ Backend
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
        // إنشاء مفتاح فريد للطلب (Idempotency)
        const idempotencyKey = `sub_${priceId}_${Date.now()}`;
        
        const response = await fetch('http://localhost:4242/api/subscriptions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey, // لمنع التكرار
          },
          credentials: 'include', // مهم للكوكيز
          body: JSON.stringify({ priceId }),
        });

        const data = await response.json();

        if (!response.ok) {
          subscriptionCreatedRef.current = false;
          throw new Error(data.error?.message || 'فشل في إنشاء الاشتراك');
        }

        // حفظ clientSecret و subscriptionId
        setClientSecret(data.clientSecret);
        setSubscriptionId(data.subscription?.id);
        setIsInitializing(false);
      } catch (err) {
        subscriptionCreatedRef.current = false;
        setMessages(err instanceof Error ? err.message : 'حدث خطأ');
        setIsInitializing(false);
      }
    };

    createSubscription();
  }, [priceId, router]);

  // ========================================
  // الخطوة 2: تأكيد الدفع مباشرة مع Stripe
  // ========================================
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setMessages('');

    const cardElement = elements?.getElement(CardElement);

    if (!cardElement) {
      setMessages('خطأ: لم يتم العثور على عنصر البطاقة');
      setIsLoading(false);
      return;
    }

    if (!clientSecret) {
      setMessages('خطأ: لم يتم الحصول على معلومات الدفع');
      setIsLoading(false);
      return;
    }

    try {
      // ⭐ تأكيد الدفع - بيانات البطاقة تذهب مباشرة لـ Stripe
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
        setMessages(error.message || 'حدث خطأ في المعالجة');
        setIsLoading(false);
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        setMessages('تم الاشتراك بنجاح!');
        setTimeout(() => {
          router.push('/account');
        }, 1500);
      }
    } catch (err) {
      console.error('❌ Unexpected error:', err);
      setMessages('حدث خطأ غير متوقع');
      setIsLoading(false);
    }
  };

  // Loading states
  if (!stripe || !elements || isInitializing) {
    return <div>جاري التحميل...</div>;
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Name Input */}
      <input 
        type="text" 
        value={name} 
        onChange={(e) => setName(e.target.value)}
        required
        placeholder="الاسم الكامل"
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
        {isLoading ? 'جاري معالجة الدفع...' : 'الاشتراك الآن'}
      </button>
    </form>
  );
};

export default Subscribe;
```

---

### 4️⃣ جلب اشتراكات العميل (Account)

**الموقع:** `/account`  
**الـ API المستخدم:** `GET /api/subscriptions`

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
  // ... المزيد من الحقول
}

const Account = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:4242/api/subscriptions', {
          credentials: 'include', // مهم للكوكيز
        });
        
        const data = await response.json();
        setSubscriptions(data.subscriptions || []);
      } catch (error) {
        console.error('❌ خطأ في جلب الاشتراكات:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  return (
    <div>
      <h1>اشتراكاتي</h1>
      {subscriptions.map((subscription) => (
        <div key={subscription.id}>
          <p>معرف الاشتراك: {subscription.id}</p>
          <p>الحالة: {subscription.status}</p>
          <p>العملة: {subscription.currency.toUpperCase()}</p>
          <p>تاريخ التجديد: {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
          
          <Link href={`/cancel?subscriptionId=${subscription.id}`}>
            إلغاء الاشتراك
          </Link>
        </div>
      ))}
    </div>
  );
};

export default Account;
```

---

### 5️⃣ إلغاء الاشتراك (Cancel)

**الموقع:** `/cancel`  
**الـ API المستخدم:** `DELETE /api/subscriptions/:subscriptionId`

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
          credentials: 'include', // مهم للكوكيز
        }
      );

      const data = await response.json();
      console.log('Subscription canceled:', data);

      // التحويل إلى صفحة الحساب
      router.push('/account');
    } catch (error) {
      console.error('❌ خطأ:', error);
      setError('فشل في إلغاء الاشتراك');
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>إلغاء الاشتراك</h1>
      <p>هل أنت متأكد من رغبتك في إلغاء الاشتراك؟</p>
      
      {error && <div className="error">{error}</div>}
      
      <button 
        onClick={handleCancelSubscription}
        disabled={loading}
      >
        {loading ? 'جاري الإلغاء...' : 'تأكيد الإلغاء'}
      </button>
      
      <button onClick={() => router.push('/account')}>
        إلغاء
      </button>
    </div>
  );
};

export default Cancel;
```

---

## 🔐 كود تأكيد الدفع مباشرة مع Stripe

هذا هو الكود الأساسي الذي يتعامل مباشرة مع Stripe لتأكيد الدفع:

```tsx
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';

// داخل Component
const stripe = useStripe();
const elements = useElements();

const confirmPayment = async (clientSecret: string, cardholderName: string) => {
  const cardElement = elements?.getElement(CardElement);
  
  if (!stripe || !cardElement || !clientSecret) {
    throw new Error('Stripe not ready');
  }

  // ⭐ هذا الكود يرسل بيانات البطاقة مباشرة إلى Stripe
  // بيانات البطاقة لا تمر أبداً عبر الـ Backend الخاص بك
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
    // خطأ في الدفع (بطاقة مرفوضة، 3DS فاشل، إلخ)
    throw new Error(error.message);
  }

  if (paymentIntent?.status === 'succeeded') {
    // الدفع نجح ✅
    return paymentIntent;
  }

  if (paymentIntent?.status === 'requires_action') {
    // يتطلب إجراء إضافي (مثل 3D Secure)
    // Stripe يتعامل مع هذا تلقائياً
  }

  return paymentIntent;
};
```

---

## 📋 ملخص APIs المستخدمة في Frontend

| الصفحة | الـ API | الوصف |
|--------|---------|-------|
| `/register` | `POST /api/customers` | إنشاء عميل جديد |
| `/prices` | `GET /api/config` | جلب الأسعار والمنتجات |
| `/subscribe` | `POST /api/subscriptions` | إنشاء اشتراك |
| `/subscribe` | `stripe.confirmCardPayment()` | تأكيد الدفع (مباشر مع Stripe) |
| `/account` | `GET /api/subscriptions` | جلب اشتراكات العميل |
| `/cancel` | `DELETE /api/subscriptions/:id` | إلغاء اشتراك |

---

## ⚠️ نقاط مهمة للتكامل

### 1. Credentials و Cookies

```tsx
// ✅ صحيح - يجب دائماً استخدام credentials: 'include'
fetch('http://localhost:4242/api/...', {
  credentials: 'include',
});

// ❌ خطأ - لن يرسل/يستقبل الكوكيز
fetch('http://localhost:4242/api/...');
```

### 2. Idempotency Key

```tsx
// لمنع تكرار الطلبات (خاصة للمدفوعات)
const idempotencyKey = `sub_${priceId}_${Date.now()}`;

fetch('http://localhost:4242/api/subscriptions', {
  headers: {
    'Idempotency-Key': idempotencyKey,
  },
});
```

### 3. منع React Strict Mode من التكرار

```tsx
const subscriptionCreatedRef = useRef<boolean>(false);

useEffect(() => {
  if (subscriptionCreatedRef.current) return;
  subscriptionCreatedRef.current = true;
  
  // الكود هنا يُنفذ مرة واحدة فقط
}, []);
```

### 4. بطاقات الاختبار

| رقم البطاقة | الوصف |
|-------------|-------|
| `4242424242424242` | بطاقة ناجحة |
| `4000002500003155` | تتطلب 3D Secure |
| `4000000000000002` | بطاقة مرفوضة |

**استخدم:**
- أي تاريخ انتهاء مستقبلي (مثل 12/34)
- أي CVC (مثل 123)

---

## 📦 Dependencies المطلوبة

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

## 📞 الدعم والتواصل

- **المؤلف:** El-khodary
- **الإصدار:** 1.0.0
- **الترخيص:** ISC

---

*آخر تحديث: يناير 2026*

