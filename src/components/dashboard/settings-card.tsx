"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateUserSettings } from "@/lib/actions/auth";

const settingsSchema = z.object({
  autoSend: z.boolean(),
});

type SettingsForm = z.infer<typeof settingsSchema>;

export function SettingsCard({ userEmail, autoSend }: { userEmail: string; autoSend: boolean }) {
  const [isSaving, startSaveTransition] = useTransition();

  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { autoSend },
  });

  function handleSubmit(data: SettingsForm) {
    startSaveTransition(async () => {
      const result = await updateUserSettings({ autoSend: data.autoSend });
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.success) {
        toast.success("Settings saved");
      }
    });
  }

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
      <Card className="border-muted/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Settings
            <span className="text-xs text-muted-foreground font-normal">({userEmail})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoSend}
                onChange={(e) => form.setValue("autoSend", e.target.checked)}
                disabled={isSaving}
              />
              <span className="text-sm font-medium">Auto-send approved replies</span>
            </label>
            <p className="text-xs text-muted-foreground mt-1">
              When enabled, approved AI replies are sent automatically without
              requiring a manual click. Default is OFF for safety.
            </p>
          </div>
          <div className="mt-4 flex justify-end">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving…" : "Save settings"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}