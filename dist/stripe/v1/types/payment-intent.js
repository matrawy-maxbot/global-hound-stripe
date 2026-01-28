"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CaptureMethod = exports.PaymentIntentStatus = void 0;
/**
 * حالات Payment Intent
 */
var PaymentIntentStatus;
(function (PaymentIntentStatus) {
    PaymentIntentStatus["REQUIRES_PAYMENT_METHOD"] = "requires_payment_method";
    PaymentIntentStatus["REQUIRES_CONFIRMATION"] = "requires_confirmation";
    PaymentIntentStatus["REQUIRES_ACTION"] = "requires_action";
    PaymentIntentStatus["PROCESSING"] = "processing";
    PaymentIntentStatus["REQUIRES_CAPTURE"] = "requires_capture";
    PaymentIntentStatus["CANCELED"] = "canceled";
    PaymentIntentStatus["SUCCEEDED"] = "succeeded";
})(PaymentIntentStatus || (exports.PaymentIntentStatus = PaymentIntentStatus = {}));
/**
 * أنواع الالتقاط
 */
var CaptureMethod;
(function (CaptureMethod) {
    CaptureMethod["AUTOMATIC"] = "automatic";
    CaptureMethod["MANUAL"] = "manual";
})(CaptureMethod || (exports.CaptureMethod = CaptureMethod = {}));
//# sourceMappingURL=payment-intent.js.map