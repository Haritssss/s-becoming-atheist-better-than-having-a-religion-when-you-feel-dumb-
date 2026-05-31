import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "isbecomingatheistbetterthanhavingareligionwhenyoufeeldumb",
  description: "look at the thing you keep avoiding.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
