import api, {
  assertAllowedPayloadKeys,
  pathId,
  responseData,
} from "./api";

function createQuotation(payload) {
  assertAllowedPayloadKeys(
    payload,
    [
      "requestId",
      "price",
      "material",
      "estimatedDuration",
      "durationUnit",
      "description",
      "validUntil",
    ],
    "CreateQuotationDto",
  );
  if (!["HOURS", "DAYS"].includes(payload.durationUnit)) {
    throw new TypeError("durationUnit must be HOURS or DAYS.");
  }
  return responseData(api.post("/quotations", payload));
}

function getQuotations() {
  return responseData(api.get("/quotations"));
}

function getMyQuotations() {
  return responseData(api.get("/quotations/my"));
}

function getQuotationById(id) {
  return responseData(api.get(`/quotations/${pathId(id, "quotation id")}`));
}

function respondToQuotation(id, action) {
  if (!["ACCEPT", "REJECT"].includes(action)) {
    throw new TypeError("Quotation action must be ACCEPT or REJECT.");
  }
  return responseData(
    api.patch(`/quotations/${pathId(id, "quotation id")}/respond`, { action }),
  );
}

const quotationsService = {
  createQuotation,
  getQuotations,
  getMyQuotations,
  getQuotationById,
  respondToQuotation,
};

export {
  createQuotation,
  getQuotations,
  getMyQuotations,
  getQuotationById,
  respondToQuotation,
};
export default quotationsService