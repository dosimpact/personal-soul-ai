import CurationManagementContainer from "@/containers/admin-v2/curation-management/CurationManagementContainer";

export const metadata = {
  title: "Admin V2 - 수동 큐레이션 관리",
  description: "수동 큐레이션 관리",
};

export default function CurationManagementPage() {
  return <CurationManagementContainer />;
}
