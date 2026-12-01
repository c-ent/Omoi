import '@styles/global.css';
import SessionProviderWrapper from '@components/providers/SessionProvider';

export const metadata = {
  title: "Omoi",
  description: "Omoi is a free note app: write notes, sort them with 8 colors you name yourself, and keep them private to your Google account.",
  metadataBase: new URL(process.env.NEXTAUTH_URL || "http://localhost:3000"),
  openGraph: {
    title: "Omoi: a note app for thoughts worth keeping",
    description: "Write notes, sort them with 8 colors you name yourself, and keep them private to your Google account.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#fbfaf5" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      {/* Browser extensions (e.g. ColorZilla) add attributes to <body> before hydration. */}
      <body className="min-h-screen bg-white text-black antialiased" suppressHydrationWarning>
        <SessionProviderWrapper>{children}</SessionProviderWrapper>
      </body>
    </html>
  );
}
