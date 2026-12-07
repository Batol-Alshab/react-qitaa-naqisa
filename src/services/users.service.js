import api, {
  assertAllowedPayloadKeys,
  pathId,
  responseData,
} from "./api";

function getUsers() {
  return responseData(api.get("/users"));
}

function getCurrentUser() {
  return responseData(api.get("/users/me"));
}

function getUserById(id) {
  return responseData(api.get(`/users/${pathId(id, "user id")}`));
}

function createUser(payload) {
  assertAllowedPayloadKeys(
    payload,
    ["fullName", "phone", "email", "password", "role"],
    "CreateUserDto",
  );
  return responseData(api.post("/users", payload));
}

function assertUserUpdatePayload(payload) {
  if (
    payload &&
    typeof payload === "object" &&
    Object.prototype.hasOwnProperty.call(payload, "role")
  ) {
    throw new TypeError("UpdateUserDto does not support the role field.");
  }
  return assertAllowedPayloadKeys(
    payload,
    ["fullName", "phone", "email"],
    "UpdateUserDto",
  );
}

function updateCurrentUser(payload) {
  assertUserUpdatePayload(payload);
  return responseData(api.patch("/users/me", payload));
}

function updateUser(id, payload) {
  assertUserUpdatePayload(payload);
  return responseData(api.patch(`/users/${pathId(id, "user id")}`, payload));
}

function updateUserStatus(id, isActive) {
  if (typeof isActive !== "boolean") {
    throw new TypeError("isActive must be a boolean.");
  }
  return responseData(
    api.patch(`/users/${pathId(id, "user id")}/status`, { isActive }),
  );
}

function changePassword(currentPassword, newPassword) {
  const payload = { currentPassword, newPassword };
  assertAllowedPayloadKeys(
    payload,
    ["currentPassword", "newPassword"],
    "ChangePasswordDto",
  );
  return responseData(api.patch("/users/me/password", payload));
}

const usersService = {
  getUsers,
  getCurrentUser,
  getUserById,
  createUser,
  updateCurrentUser,
  updateUser,
  updateUserStatus,
  changePassword,
};

export {
  getUsers,
  getCurrentUser,
  getUserById,
  createUser,
  updateCurrentUser,
  updateUser,
  updateUserStatus,
  changePassword,
};
export default usersService