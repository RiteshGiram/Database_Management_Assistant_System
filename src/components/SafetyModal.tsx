import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface SafetyModalProps {
  open: boolean;
  query: string;
  affectedCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function SafetyModal({ open, query, affectedCount, onConfirm, onCancel }: SafetyModalProps) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-destructive flex items-center gap-2">
            Confirm Write Operation
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              This query may affect <strong>{affectedCount} document(s)</strong>. Review it before execution.
            </p>
            <pre className="rounded-md bg-code-bg p-3 text-xs font-mono text-code-foreground overflow-x-auto whitespace-pre-wrap">
              {query}
            </pre>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Execute
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
