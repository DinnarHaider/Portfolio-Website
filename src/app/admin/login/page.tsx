import { configured } from "@/lib/cms/server";
import Login from "@/components/admin/Login";
export default function Page() {
  return <Login configured={configured} />;
}
