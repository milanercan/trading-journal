import { PageHeader } from "@/components/layout/page-header";
import { TradeForm } from "@/components/trades/trade-form";

export default function NewTradePage() {
  return (
    <div className="flex flex-1 flex-col gap-8 p-6 lg:p-8">
      <PageHeader
        title="New trade"
        description="Log a trade with full context — setup, execution, emotions, and notes."
      />
      <TradeForm mode="create" />
    </div>
  );
}
