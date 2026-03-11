import "./globals.css";
import { AppShell } from "@/shared/ui/AppShell";
import { FlagsProvider } from "@/modules/flags/FlagsProvider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <FlagsProvider>
          <AppShell>{children}</AppShell>
        </FlagsProvider>
      </body>
    </html>
  );
}