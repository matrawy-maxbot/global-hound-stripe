"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RefundStatus = exports.RefundReason = void 0;
/**
 * أسباب الاسترداد
 */
var RefundReason;
(function (RefundReason) {
    RefundReason["DUPLICATE"] = "duplicate";
    RefundReason["FRAUDULENT"] = "fraudulent";
    RefundReason["REQUESTED_BY_CUSTOMER"] = "requested_by_customer";
})(RefundReason || (exports.RefundReason = RefundReason = {}));
/**
 * حالات الاسترداد
 */
var RefundStatus;
(function (RefundStatus) {
    RefundStatus["PENDING"] = "pending";
    RefundStatus["REQUIRES_ACTION"] = "requires_action";
    RefundStatus["SUCCEEDED"] = "succeeded";
    RefundStatus["FAILED"] = "failed";
    RefundStatus["CANCELED"] = "canceled";
})(RefundStatus || (exports.RefundStatus = RefundStatus = {}));
//# sourceMappingURL=refund.js.map