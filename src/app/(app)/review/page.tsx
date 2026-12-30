import { PageHeader } from "@/components/layout/page-header";
import { ReviewPanel } from "@/components/review/review-panel";

export default function ReviewPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
      <PageHeader
        title="AI Review"
        description="Claude looks for patterns across your trades: what works, what costs you money, what to do next."
      />
      <ReviewPanel />
    </div>
  );
}
