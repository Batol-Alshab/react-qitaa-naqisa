import api, {
  assertAllowedPayloadKeys,
  pathId,
  responseData,
} from "./api";

const categoryFields = ["name", "description", "isActive"];

function getCategories() {
  return responseData(api.get("/categories"));
}

function getCategoryById(id) {
  return responseData(api.get(`/categories/${pathId(id, "category id")}`));
}

function createCategory(payload) {
  assertAllowedPayloadKeys(payload, categoryFields, "CreateCategoryDto");
  return responseData(api.post("/categories", payload));
}

function updateCategory(id, payload) {
  assertAllowedPayloadKeys(payload, categoryFields, "UpdateCategoryDto");
  return responseData(
    api.patch(`/categories/${pathId(id, "category id")}`, payload),
  );
}

function deleteCategory(id) {
  return responseData(api.delete(`/categories/${pathId(id, "category id")}`));
}

const categoriesService = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};

export {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
export default categoriesService;
