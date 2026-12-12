import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { analyzeInquiry } from "@/lib/ai";
import { sendEmail, isResendConfigured } from "@/lib/resend";

// Resend webhook payload schema (email received)
const resendWebhookSchema = z.object({
  type: z.literal("email.received"),
  data: z.object({
    from: z.string().email(),
    to: z.array(z.string().email()),
    subject: z.string(),
    text: z.string().optional(),
    html: z.string().optional(),
    headers: z.record(z.string(), z.string()).optional(),
  }),
});

const INBOUND_TARGET_EMAIL = process.env.INBOUND_TARGET_EMAIL;

export async function POST(request: NextRequest) {
  try {
    // Verify the webhook is for our configured inbound email
    if (!INBOUND_TARGET_EMAIL) {
      console.error("INBOUND_TARGET_EMAIL not configured");
      return NextResponse.json({ error: "Inbound email not configured" }, { status: 500 });
    }

    const body = await request.json();
    const parsed = resendWebhookSchema.safeParse(body);
    if (!parsed.success) {
      console.error("Invalid webhook payload", parsed.error.flatten());
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { from, to, subject, text, html } = parsed.data.data;

    // Verify this email is for our inbound address
    const isForUs = to.some((addr) => addr.toLowerCase() === INBOUND_TARGET_EMAIL.toLowerCase());
    if (!isForUs) {
      return NextResponse.json({ ignored: true });
    }

    // Resolve organization from the target email config
    // Find the user with this email, then get their organization
    const user = await prisma.user.findUnique({
      where: { email: INBOUND_TARGET_EMAIL.toLowerCase() },
      select: { organizationId: true, autoSend: true },
    });

    if (!user) {
      console.error(`No user found for inbound target email: ${INBOUND_TARGET_EMAIL}`);
      return NextResponse.json({ error: "Target user not found" }, { status: 500 });
    }

    const organizationId = user.organizationId;
    const autoSend = user.autoSend ?? false;

    // Extract inquiry text (prefer text, fallback to html stripped)
    const inquiry = text?.trim() || html?.replace(/<[^>]*>/g, "").trim() || "";

    if (!inquiry) {
      return NextResponse.json({ error: "Empty email body" }, { status: 400 });
    }

    // Check for existing lead with this email (dedupe)
    let lead = await prisma.lead.findFirst({
      where: { email: from.toLowerCase(), organizationId },
      orderBy: { createdAt: "desc" },
    });

    let isNewLead = false;

    if (!lead) {
      // Create new lead from inbound email
      isNewLead = true;
      const name = from.split("@")[0]; // fallback name from email
      lead = await prisma.lead.create({
        data: {
          organizationId,
          name,
          email: from.toLowerCase(),
          inquiry,
          source: "EMAIL",
          status: "NEW",
        },
      });
    } else {
      // Update existing lead with new inquiry
      lead = await prisma.lead.update({
        where: { id: lead.id },
        data: {
          inquiry,
          status: "NEW",
          // Reset AI fields for re-analysis
          aiSummary: null,
          aiService: null,
          aiBudget: null,
          aiTimeline: null,
          aiPriority: null,
          aiPriorityReason: null,
          aiDraftReply: null,
          aiReplyApprovedAt: null,
          aiAnalyzedAt: null,
        },
      });
    }

    // Run AI analysis on the inquiry
    let analysis;
    try {
      analysis = await analyzeInquiry({ inquiry });
    } catch (error) {
      console.error("AI analysis failed for inbound lead", error);
      // Continue without analysis - lead is still created
    }

    if (analysis && lead) {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          aiSummary: analysis.summary,
          aiService: analysis.service,
          aiBudget: analysis.budget,
          aiTimeline: analysis.timeline,
          aiPriority: analysis.priority,
          aiPriorityReason: analysis.priorityReason,
          aiAnalyzedAt: new Date(),
        },
      });
    }

    // Auto-send if enabled and we have an approved draft (or generate draft then send)
    if (autoSend && lead && isResendConfigured()) {
      try {
        // Generate a draft reply
        const { draftReply } = await import("@/lib/ai");
        const draft = await draftReply({
          name: lead.name,
          company: lead.company,
          inquiry: lead.inquiry ?? "",
        });

        // Send the reply
        await sendEmail({
          to: lead.email,
          subject: `Re: ${subject}`,
          text: draft.reply,
          html: draft.reply.replace(/\n/g, "<br>"),
        });

        // Log sent email
        await prisma.sentEmail.create({
          data: {
            organizationId,
            leadId: lead.id,
            to: lead.email,
            subject: `Re: ${subject}`,
            bodyExcerpt: draft.reply.slice(0, 200),
            providerId: "resend-auto",
            sentAt: new Date(),
            trigger: "AUTO_SEND",
          },
        });

        // Update lead status
        await prisma.lead.update({
          where: { id: lead.id },
          data: { status: "CONTACTED" },
        });
      } catch (error) {
        console.error("Auto-send failed for inbound lead", error);
        // Don't fail the webhook - lead was created
      }
    }

    return NextResponse.json({
      success: true,
      leadId: lead.id,
      isNewLead,
    });
  } catch (error) {
    console.error("Inbound webhook error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}