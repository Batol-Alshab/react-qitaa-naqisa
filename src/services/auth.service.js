import api, { assertAllowedPayloadKeys, responseData } from "./api";
import { clearAccessToken, getAccessToken, setAccessToken } from "./authToken";

export const API_ROLES = Object.freeze({
  CUSTOMER: "CUSTOMER",
  BUSINESS_OWNER: "BUSINESS_OWNER",
  ADMIN: "ADMIN",
});

async function saveTokenFromResponse(request) {
  const result = await responseData(request);
  setAccessToken(result.accessToken);
  return result;
}

function login(credentials) {
  assertAllowedPayloadKeys(credentials, ["phone", "password"], "LoginDto");
  return saveTokenFromResponse(api.post("/auth/login", credentials));
}

function registerCustomer(payload) {
  assertAllowedPayloadKeys(
    payload,
    ["fullName", "phone", "email", "password"],
    "RegisterDto",
  );
  return saveTokenFromResponse(api.post("/auth/register", payload));
}

function registerBusinessOwner(payload) {
  assertAllowedPayloadKeys(
    payload,
    [
      "fullName",
      "phone",
      "email",
      "password",
      "businessName",
      "address",
      "description",
    ],
    "RegisterBusinessOwnerDto",
  );
  return saveTokenFromResponse(
    api.post("/auth/register-business-owner", payload),
  );
}

function logout() {
  clearAccessToken();
}

const authService = {
  login,
  registerCustomer,
  registerBusinessOwner,
  logout,
  getAccessToken,
};

export { login, registerCustomer, registerBusinessOwner, logout };
export default authService