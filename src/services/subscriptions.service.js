import api, {
  assertAllowedPayloadKeys,
  pathId,
  responseData,
} from "./api";

function getSubscriptionPlans() {
  return responseData(api.get("/subscription-plans"));
}

function getMySubscriptions() {
  return responseData(api.get("/subscriptions/my"));
}

function getSubscriptionById(id) {
  return responseData(api.get(`/subscriptions/${pathId(id, "subscription id")}`));
}

function createSubscription(payload) {
  assertAllowedPayloadKeys(payload, ["planId"], "CreateSubscriptionDto");
  if (!Number.isInteger(Number(payload.planId)) || Number(payload.planId) < 1) {
    throw new TypeError("planId must be a positive integer.");
  }
  return responseData(
    api.post("/subscriptions", { planId: Number(payload.planId) }),
  );
}

const subscriptionsService = {
  getSubscriptionPlans,
  getMySubscriptions,
  getSubscriptionById,
  createSubscription,
};

export {
  getSubscriptionPlans,
  getMySubscriptions,
  getSubscriptionById,
  createSubscription,
};
export default subscriptionsService;
