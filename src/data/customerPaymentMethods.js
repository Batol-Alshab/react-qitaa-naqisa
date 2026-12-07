import { CreditCard, QrCode } from "lucide-react";

export const customerPaymentMethods = [
  {
    id: "SHAM_CASH",
    title: "شام كاش",
    detail: "أرسل مرجع التحويل ليتم التحقق منه.",
    icon: QrCode,
  },
  {
    id: "CASH_ON_DELIVERY",
    title: "الدفع عند الاستلام",
    detail: "ادفع المبلغ نقداً للمندوب عند استلام الطلب.",
    icon: CreditCard,
  },
];
