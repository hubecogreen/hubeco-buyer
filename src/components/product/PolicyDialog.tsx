"use client";

import DOMPurify from "dompurify";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { normalizePath } from "@/lib/utils";

const assetURL = process.env.NEXT_PUBLIC_ASSET_URL;

type Policy = {
  type?: "return" | "cancellation" | "refund";
  title?: string;
  description?: string;
  durationInDays?: number;
  returnPolicyDoc?: string;
  cancellationPolicyDoc?: string;
  refundPolicyDoc?: string;
};

const DAYS_LABEL = {
  return: "Return within",
  cancellation: "Cancel within",
  refund: "Refund within",
};

// Opens the vendor's full policy (title, duration, description, document) from the product page
const PolicyDialog = ({ policy, children }: { policy: Policy; children: ReactNode }) => {
  const type = policy?.type || "return";
  const doc =
    type === "cancellation"
      ? policy?.cancellationPolicyDoc
      : type === "refund"
        ? policy?.refundPolicyDoc
        : policy?.returnPolicyDoc;
  const days = Number(policy?.durationInDays) || 0;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="text-left text-sm font-normal cursor-pointer">
          {children}
        </button>
      </DialogTrigger>
      <DialogContent className="w-[95%] md:max-w-2xl max-h-[85vh] overflow-y-auto bg-cream text-brown">
        <DialogTitle className="pr-6">{policy?.title || "Policy"}</DialogTitle>

        {days > 0 && (
          <p className="text-sm">
            <span className="font-semibold">{DAYS_LABEL[type] ?? "Within"}:</span>{" "}
            {days} {days === 1 ? "day" : "days"}
          </p>
        )}

        {policy?.description ? (
          <div
            className="text-sm [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold"
            // vendor-written rich text: sanitized so no script runs on the buyer site
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(policy.description) }}
          />
        ) : (
          !doc && <p className="text-sm">No further details were added by the seller.</p>
        )}

        {doc && (
          <Link
            target="_blank"
            href={normalizePath(`${assetURL}/${doc}`)}
            className="text-secondary text-sm font-semibold underline w-fit"
          >
            View policy document
          </Link>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PolicyDialog;
