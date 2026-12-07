import api, { pathId, responseData } from "./api";

function getBusinesses() {
  return responseData(api.get("/businesses"));
}

function getBusinessById(id) {
  return responseData(api.get(`/businesses/${pathId(id, "business id")}`));
}

function approveBusiness(id) {
  return responseData(
    api.patch(`/businesses/${pathId(id, "business id")}/approve`),
  );
}

function rejectBusiness(id, reason) {
  if (typeof reason !== "string" || reason.length < 3 || reason.length > 500) {
    throw new TypeError("A rejection reason between 3 and 500 characters is required.");
  }
  return responseData(
    api.patch(`/businesses/${pathId(id, "business id")}/reject`, { reason }),
  );
}

const businessesService = {
  getBusinesses,
  getBusinessById,
  approveBusiness,
  rejectBusiness,
};

export { getBusinesses, getBusinessById, approveBusiness, rejectBusiness };
export default businessesService