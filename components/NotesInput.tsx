import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { sampleNotes } from "@/lib/demo-data";

type NotesInputProps = {
  notes: string;
  onChange: (value: string) => void;
  onSample: (value: string) => void;
};

export function NotesInput({ notes, onChange, onSample }: NotesInputProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle>Step 1: Paste confusing lecture notes</CardTitle>
            <CardDescription>
              Messy notes are fine. StudyRescue will turn them into a diagnostic
              flow.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => onSample(sampleNotes)}
            className="gap-2"
          >
            <FileText className="h-4 w-4" />
            Sample notes
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea
          value={notes}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-[260px] resize-y"
          placeholder="Paste lecture notes, textbook extracts, or your own confusing summary here..."
        />
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>{notes.trim().length} characters</span>
          <span>No upload, no login, no database.</span>
        </div>
      </CardContent>
    </Card>
  );
}

