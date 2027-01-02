"use client";

import { useAuthContext } from "@/context/AuthContext";

/** A thin strip for the all-access test account, so it's never mistaken for a learner's view. */
export function AllAccessBanner() {
  const { user } = useAuthContext();
  if (!user?.allAccess) return null;
  return (
    <div role="status" className="bg-neutral-900 px-4 py-2 text-center text-xs text-white sm:text-sm">
      <strong className="font-semibold">All-access test account.</strong>{" "}
      Every programme, quiz and exam is open, and lessons can be marked done without watching. Nothing here is charged, counted or certified.
    </div>
  );
}
