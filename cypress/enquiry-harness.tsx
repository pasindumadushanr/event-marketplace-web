"use client";

import { useState } from "react";
import { EventInquiryDialog } from "@/components/business/EventInquiryDialog";

// Public profiles use WhatsApp. Keep the standalone dialog's retry and
// translation coverage without adding an enquiry route to the release.
export default function EnquiryHarness() {
  const [open, setOpen] = useState(true);
  return (
    <EventInquiryDialog
      open={open}
      onClose={() => setOpen(false)}
      businessId="vendor-test"
      businessName="Wedding Studio"
    />
  );
}
