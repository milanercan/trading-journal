import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";

export default function ReviewPage() {
  return (
    <div className="flex flex-1 flex-col gap-8 p-6 lg:p-8">
      <PageHeader
        title="AI Review"
        description="Weekly trader reviews — strengths, weaknesses, recurring mistakes, emotional patterns, action steps."
      />

      <Card>
        <CardHeader>
          <CardTitle>Coming in Step 11</CardTitle>
          <CardDescription>
            Pick a week, click &ldquo;Generate Weekly AI Review&rdquo;, confirm the credit
            usage. The result is saved to the database — every subsequent visit shows the
            cached review until you explicitly click &ldquo;Regenerate&rdquo;.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          No AI calls happen on page load. Ever.
        </CardContent>
      </Card>
    </div>
  );
}
