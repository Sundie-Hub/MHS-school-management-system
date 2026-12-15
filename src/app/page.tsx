import { SchoolApp } from "@/components/school-app";
import { getSchoolData } from "@/lib/school";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getSchoolData();
  return <SchoolApp initialData={data} />;
}
