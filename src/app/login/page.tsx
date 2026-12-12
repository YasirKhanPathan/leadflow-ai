"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Sparkles } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, type AuthState } from "@/lib/actions/auth";

const initialState: AuthState = { error: null };

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <AuthShell>
      <Card>
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
          <CardDescription>Sign in to your LeadFlow AI workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>

            {state.error ? (
              <p className="text-sm font-medium text-destructive" role="alert">
                {state.error}
              </p>
            ) : null}

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            No account yet?{" "}
            <Link
              href="/register"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Create one
            </Link>
          </p>

          <div className="mt-6 rounded-lg border border-dashed p-4">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Sparkles className="h-3.5 w-3.5" />
              Just exploring?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try the demo workspace — it comes pre-loaded with sample leads and
              follow-ups.
            </p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              demo@leadflow.ai · Demo1234!
            </p>
            <form action={formAction} className="mt-3">
              <input type="hidden" name="email" value="demo@leadflow.ai" />
              <input type="hidden" name="password" value="Demo1234!" />
              <Button
                type="submit"
                variant="outline"
                className="w-full"
                disabled={pending}
              >
                {pending ? "Signing in…" : "Sign in to the demo account"}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
