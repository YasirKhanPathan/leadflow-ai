import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/brand";
import { ArrowRight } from "lucide-react";

async function DatabaseStatus() {
  await connection();

  let connected = true;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    connected = false;
  }

  return (
    <p
      className={`text-sm font-medium ${
        connected ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
      }`}
    >
      {connected ? "Database: connected" : "Database: error"}
    </p>
  );
}

function DatabaseStatusFallback() {
  return (
    <p className="text-sm font-medium text-muted-foreground">
      Database: checking…
    </p>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 font-sans">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <BrandLogo />
            <CardTitle className="text-2xl">LeadFlow AI</CardTitle>
          </div>
          <CardDescription>
            Smart lead management &amp; follow-up for agencies
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3">
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "default" }), "w-full")}
            >
              Sign in
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "w-full",
              )}
            >
              Create account
            </Link>
          </div>
          <div className="border-t pt-4">
            <Suspense fallback={<DatabaseStatusFallback />}>
              <DatabaseStatus />
            </Suspense>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
