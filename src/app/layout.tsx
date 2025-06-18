import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/theme";
import { AuthProvider } from "@/firebase/auth";
import { UserProvider } from "@/components/context/UserContext";
import { NotificationProvider } from "@/components/context/NotificationContext";
import NavigationProgress from "@/components/navigation/NavigationProgress";

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ["latin"],
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Swasthyam Physiotherapy Center - Admin Panel",
  description: "Admin panel for Swasthyam Physiotherapy Center",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={roboto.className}>
        <ThemeProvider>
          <AuthProvider>
            <UserProvider>
              <NotificationProvider>
                <NavigationProgress />
                {children}
              </NotificationProvider>
            </UserProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
