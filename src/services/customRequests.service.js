import api, {
  assertAllowedPayloadKeys,
  pathId,
  responseData,
} from "./api";

function createRequest(payload) {
  assertAllowedPayloadKeys(payload, ["title", "description"], "CreateRequestDto");
  return responseData(api.post("/requests", payload));
}

function getMyRequests() {
  return responseData(api.get("/requests/my"));
}

function getAdminRequests() {
  return responseData(api.get("/requests/admin"));
}

function getRequestById(id) {
  return responseData(api.get(`/requests/${pathId(id, "request id")}`));
}

function updateRequestStatus(id, payload) {
  assertAllowedPayloadKeys(
    payload,
    ["status", "note"],
    "UpdateRequestStatusDto",
  );
  if (!["UNDER_REVIEW", "REJECTED"].includes(payload.status)) {
    throw new TypeError("Request status must be UNDER_REVIEW or REJECTED.");
  }
  return responseData(
    api.patch(`/requests/${pathId(id, "request id")}/status`, payload),
  );
}

const customRequestsService = {
  createRequest,
  getMyRequests,
  getAdminRequests,
  getRequestById,
  updateRequestStatus,
};

export {
  createRequest,
  getMyRequests,
  getAdminRequests,
  getRequestById,
  updateRequestStatus,
};
export default customRequestsService