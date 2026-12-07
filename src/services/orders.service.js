import api, {
  assertAllowedPayloadKeys,
  pathId,
  responseData,
} from "./api";

function createOrder(payload) {
  assertAllowedPayloadKeys(
    payload,
    ["items", "deliveryAddress", "notes"],
    "CreateOrderDto",
  );
  if (
    !Array.isArray(payload.items) ||
    payload.items.length < 1 ||
    payload.items.length > 50
  ) {
    throw new TypeError("An order must contain between 1 and 50 items.");
  }
  for (const item of payload.items) {
    assertAllowedPayloadKeys(item, ["productId", "quantity"], "CreateOrderItemDto");
  }
  return responseData(api.post("/orders", payload));
}

function getOrders() {
  return responseData(api.get("/orders"));
}

function getOrderById(id) {
  return responseData(api.get(`/orders/${pathId(id, "order id")}`));
}

function updateOrder(id, payload) {
  assertAllowedPayloadKeys(payload, ["status"], "UpdateOrderDto");
  if (
    ![
      "PENDING",
      "CONFIRMED",
      "IN_PROGRESS",
      "READY",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ].includes(payload.status)
  ) {
    throw new TypeError("Order status is not supported by the backend.");
  }
  return responseData(api.patch(`/orders/${pathId(id, "order id")}`, payload));
}

function deleteOrder(id) {
  return responseData(api.delete(`/orders/${pathId(id, "order id")}`));
}

const ordersService = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
};

export { createOrder, getOrders, getOrderById, updateOrder, deleteOrder };
export default ordersService