import api, {
  assertAllowedPayloadKeys,
  createImageFilesFormData,
  pathId,
  responseData,
} from "./api";

const productFields = [
  "name",
  "description",
  "basePrice",
  "material",
  "categoryId",
  "isAvailable",
  "isActive",
];

function getProducts() {
  return responseData(api.get("/products"));
}

function getProductById(id) {
  return responseData(api.get(`/products/${pathId(id, "product id")}`));
}

function createProduct(payload) {
  assertAllowedPayloadKeys(payload, productFields, "CreateProductDto");
  return responseData(api.post("/products", payload));
}

function updateProduct(id, payload) {
  assertAllowedPayloadKeys(payload, productFields, "UpdateProductDto");
  return responseData(
    api.patch(`/products/${pathId(id, "product id")}`, payload),
  );
}

function deleteProduct(id) {
  return responseData(api.delete(`/products/${pathId(id, "product id")}`));
}

function uploadProductImages(id, files) {
  const formData = createImageFilesFormData(files);
  return responseData(
    api.post(`/products/${pathId(id, "product id")}/images`, formData),
  );
}

function getProductImages(id) {
  return responseData(api.get(`/products/${pathId(id, "product id")}/images`));
}

function getProductImageFile(id, imageId) {
  return responseData(
    api.get(
      `/products/${pathId(id, "product id")}/images/${pathId(imageId, "image id")}/file`,
      { responseType: "blob" },
    ),
  );
}

function setPrimaryProductImage(id, imageId) {
  return responseData(
    api.patch(
      `/products/${pathId(id, "product id")}/images/${pathId(imageId, "image id")}/primary`,
    ),
  );
}

function deleteProductImage(id, imageId) {
  return responseData(
    api.delete(
      `/products/${pathId(id, "product id")}/images/${pathId(imageId, "image id")}`,
    ),
  );
}

const productsService = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  getProductImages,
  getProductImageFile,
  setPrimaryProductImage,
  deleteProductImage,
};

export {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  getProductImages,
  getProductImageFile,
  setPrimaryProductImage,
  deleteProductImage,
};
export default productsService