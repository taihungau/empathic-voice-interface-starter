import type { Metadata } from "next";
import { GramProvider } from "@/utils/gram/store";
import { Shell } from "@/components/gram/Shell";

export const metadata: Metadata = {
  title: "Gram",
  description: "A photo-sharing app built on the Next.js starter.",
};

export default function GramLayout({ children }: { children: React.ReactNode }) {
  return (
    <GramProvider>
      <Shell>{children}</Shell>
    </GramProvider>
  );
}
