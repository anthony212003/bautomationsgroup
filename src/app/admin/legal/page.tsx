import { getLegalDocument } from "@/lib/legal";
import { AdminLegalEditor } from "@/components/AdminLegalEditor";

export default async function AdminLegalPage() {
  const [terms, privacy, cookies] = await Promise.all([
    getLegalDocument("terms"),
    getLegalDocument("privacy"),
    getLegalDocument("cookies"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// LEGAL COMPLIANCE</span>
        <h1 className="mt-1 text-2xl font-bold">Terms, Privacy & Cookie Policies</h1>
      </div>
      <AdminLegalEditor docs={{ terms, privacy, cookies }} />
    </div>
  );
}
