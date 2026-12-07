import api, {
  assertAllowedPayloadKeys,
  pathId,
  responseData,
} from "./api";

const paymentMethods = ["SHAM_CASH", "CASH_ON_DELIVERY"];

function getMyPayments() {
  return responseData(api.get("/payments/my"));
}

function getPaymentById(id) {
  return responseData(api.get(`/payments/${pathId(id, "payment id")}`));
}

function createOrderPayment(orderId, payload) {
  assertAllowedPayloadKeys(
    payload,
    ["paymentMethod", "notes"],
    "CreateOrderPaymentDto",
  );
  if (!paymentMethods.includes(payload.paymentMethod)) {
    throw new TypeError("Payment method is not supported by the backend.");
  }
  return responseData(
    api.post(`/payments/orders/${pathId(orderId, "order id")}`, payload),
  );
}

function submitOrderShamCash(orderId, payload) {
  assertAllowedPayloadKeys(
    payload,
    ["providerReference", "notes"],
    "SubmitShamCashTransactionDto",
  );
  if (
    typeof payload.providerReference !== "string" ||
    payload.providerReference.trim().length < 3 ||
    payload.providerReference.trim().length > 150
  ) {
    throw new TypeError("providerReference must contain 3 to 150 characters.");
  }
  return responseData(
    api.post(
      `/payments/orders/${pathId(orderId, "order id")}/sham-cash`,
      { ...payload, providerReference: payload.providerReference.trim() },
    ),
  );
}

function createSubscriptionPayment(subscriptionId, payload = {}) {
  assertAllowedPayloadKeys(
    payload,
    ["notes"],
    "CreateSubscriptionPaymentDto",
  );
  return responseData(
    api.post(
      `/payments/subscriptions/${pathId(subscriptionId, "subscription id")}`,
      payload,
    ),
  );
}

function submitSubscriptionShamCash(subscriptionId, payload) {
  assertAllowedPayloadKeys(
    payload,
    ["providerReference", "notes"],
    "SubmitShamCashTransactionDto",
  );
  if (
    typeof payload.providerReference !== "string" ||
    payload.providerReference.trim().length < 3 ||
    payload.providerReference.trim().length > 150
  ) {
    throw new TypeError("providerReference must contain 3 to 150 characters.");
  }
  return responseData(
    api.post(
      `/payments/subscriptions/${pathId(subscriptionId, "subscription id")}/sham-cash`,
      { ...payload, providerReference: payload.providerReference.trim() },
    ),
  );
}

const paymentsService = {
  getMyPayments,
  getPaymentById,
  createOrderPayment,
  submitOrderShamCash,
  createSubscriptionPayment,
  submitSubscriptionShamCash,
};

export {
  getMyPayments,
  getPaymentById,
  createOrderPayment,
  submitOrderShamCash,
  createSubscriptionPayment,
  submitSubscriptionShamCash,
};
export default paymentsService;
