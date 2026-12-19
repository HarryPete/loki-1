import { RefreshCw } from "lucide-react";
import { EmptyState } from "./EmptyState";
import { Button } from "./Button";

/** Failed-load state with an optional retry: <ErrorState title="Couldn't load batches" onRetry={load} /> */
export function ErrorState({ title = "Something went wrong", description = "Check your connection and try again.", onRetry, action, className }) {
  return (
    <EmptyState
      icon={RefreshCw}
      title={title}
      description={description}
      className={className}
      action={
        <>
          {onRetry && <Button onClick={onRetry}>Try again</Button>}
          {action}
        </>
      }
    />
  );
}