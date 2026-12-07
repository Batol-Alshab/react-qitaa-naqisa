import api, {
  createImageFilesFormData,
  pathId,
  responseData,
} from "./api";

function uploadRequestAttachments(requestId, files) {
  const formData = createImageFilesFormData(files);
  return responseData(
    api.post(
      `/requests/${pathId(requestId, "request id")}/attachments`,
      formData,
    ),
  );
}

function getRequestAttachments(requestId) {
  return responseData(
    api.get(`/requests/${pathId(requestId, "request id")}/attachments`),
  );
}

function getRequestAttachmentFile(requestId, attachmentId) {
  return responseData(
    api.get(
      `/requests/${pathId(requestId, "request id")}/attachments/${pathId(attachmentId, "attachment id")}`,
      { responseType: "blob" },
    ),
  );
}

const attachmentsService = {
  uploadRequestAttachments,
  getRequestAttachments,
  getRequestAttachmentFile,
};

export {
  uploadRequestAttachments,
  getRequestAttachments,
  getRequestAttachmentFile,
};
export default attachmentsService