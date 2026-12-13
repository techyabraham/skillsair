"use client";

import React from "react";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/Toast";
import { SupportChat } from "@/components/support/SupportChat";

// Apollo Client was provided here but nothing used it (no useQuery/useMutation callers), so every
// page shipped its runtime for nothing. src/lib/apollo-client.ts remains for any future caller,
// which should wrap only its own subtree in an ApolloProvider.
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>
        {children}
        <SupportChat />
      </ToastProvider>
    </AuthProvider>
  );
}
