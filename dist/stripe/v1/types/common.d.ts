/**
 * واجهة نطاق التاريخ للفلترة
 */
export interface DateRangeFilter {
    gt?: number;
    gte?: number;
    lt?: number;
    lte?: number;
}
/**
 * واجهة خيارات الصفحات
 */
export interface PaginationOptions {
    limit?: number;
    startingAfter?: string;
    endingBefore?: string;
}
/**
 * واجهة الاستجابة المُرقمة
 */
export interface PaginatedResponse<T> {
    data: T[];
    hasMore: boolean;
    totalCount?: number;
}
/**
 * واجهة البيانات الوصفية
 */
export type Metadata = Record<string, string>;
/**
 * واجهة العنوان
 */
export interface Address {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postalCode?: string | null;
    country?: string | null;
}
//# sourceMappingURL=common.d.ts.map