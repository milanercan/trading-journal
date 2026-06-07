import { PageHeader } from "@/components/layout/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
      <PageHeader title="Settings" description="Account, profile, preferences." />

      <Card>
        <CardHeader>
          <CardTitle>Profile &amp; account</CardTitle>
          <CardDescription>
            Display name, default market, theme toggle, and account/danger zone arrive
            with auth in Step 9 + Step 12.
          </CardDescription>
        </CardHeader>
        <CardContent />
      </Card>
    </div>
  );
}
