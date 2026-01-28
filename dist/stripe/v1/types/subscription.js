"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProrationBehavior = exports.PaymentBehavior = exports.BillingInterval = void 0;
/**
 * فترات الفوترة
 */
var BillingInterval;
(function (BillingInterval) {
    BillingInterval["DAY"] = "day";
    BillingInterval["WEEK"] = "week";
    BillingInterval["MONTH"] = "month";
    BillingInterval["YEAR"] = "year";
})(BillingInterval || (exports.BillingInterval = BillingInterval = {}));
/**
 * سلوك الدفع
 */
var PaymentBehavior;
(function (PaymentBehavior) {
    PaymentBehavior["DEFAULT_INCOMPLETE"] = "default_incomplete";
    PaymentBehavior["ALLOW_INCOMPLETE"] = "allow_incomplete";
    PaymentBehavior["ERROR_IF_INCOMPLETE"] = "error_if_incomplete";
    PaymentBehavior["PENDING_IF_INCOMPLETE"] = "pending_if_incomplete";
})(PaymentBehavior || (exports.PaymentBehavior = PaymentBehavior = {}));
/**
 * سلوك التناسب
 */
var ProrationBehavior;
(function (ProrationBehavior) {
    ProrationBehavior["CREATE_PRORATIONS"] = "create_prorations";
    ProrationBehavior["NONE"] = "none";
    ProrationBehavior["ALWAYS_INVOICE"] = "always_invoice";
})(ProrationBehavior || (exports.ProrationBehavior = ProrationBehavior = {}));
//# sourceMappingURL=subscription.js.map