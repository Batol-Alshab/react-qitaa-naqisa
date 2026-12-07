import { useNavigate } from "react-router-dom";
import AdminDashboardPage from "./AdminDashboardPage";
import adminPreviewServices from "./adminPreviewServices";

const previewUser = {
  id: "admin-preview",
  name: "مدير تجريبي",
  role: "ADMIN",
};

function AdminPreviewPage() {
  const navigate = useNavigate();

  return (
    <AdminDashboardPage
      onExitPreview={() => navigate("/")}
      previewMode
      previewUser={previewUser}
      services={adminPreviewServices}
    />
  );
}

export default AdminPreviewPage;