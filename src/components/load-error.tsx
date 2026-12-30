import { CloudOff, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface LoadErrorProps {
  title: string;
  error: Error;
  onRetry: () => void;
}

export function LoadError({ title, error, onRetry }: LoadErrorProps) {
  return (
    <Card role="alert">
      <CardContent className="flex flex-col items-center gap-3 py-10 text-center text-sm">
        <CloudOff className="text-muted-foreground size-6" />
        <div className="space-y-1">
          <p className="font-medium">{title}</p>
          <p className="text-muted-foreground">
            The database didn&apos;t answer as expected. This doesn&apos;t mean your
            trades are gone.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCw />
          Try again
        </Button>
        <p className="text-muted-foreground max-w-md text-xs break-words">
          Details: {error.message}
        </p>
      </CardContent>
    </Card>
  );
}
