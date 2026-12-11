import type { Metadata } from "next";
import type { ReactNode } from "react";
export const metadata: Metadata = {
  title: "Dennis Ellis Trellis | Handcrafted Redwood Trellises",
  description: "Handcrafted redwood trellises. Built for the California garden. Humboldt County, California."
};
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body style={{ margin: 0 }}>{children}</body></html>;
}
