import api, {
  assertAllowedPayloadKeys,
  pathId,
  responseData,
} from "./api";

function addRequestMeasurements(requestId, payload) {
  assertAllowedPayloadKeys(payload, ["measurements"], "AddMeasurementsDto");
  if (
    !Array.isArray(payload.measurements) ||
    payload.measurements.length < 1 ||
    payload.measurements.length > 20
  ) {
    throw new TypeError("Measurements must contain between 1 and 20 entries.");
  }
  for (const measurement of payload.measurements) {
    assertAllowedPayloadKeys(
      measurement,
      ["name", "value", "unit"],
      "CreateMeasurementDto",
    );
  }
  return responseData(
    api.post(
      `/requests/${pathId(requestId, "request id")}/measurements`,
      payload,
    ),
  );
}

const measurementsService = { addRequestMeasurements };

export { addRequestMeasurements };
export default measurementsService