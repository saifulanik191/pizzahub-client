import { Bricolage_Grotesque, Geist_Mono, Manrope } from "next/font/google";
import "./globals.css";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Chatbot from "./components/chatbot/Chatbot";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteTitle = "BechaKena.com — Buy & Sell New & Used Products";
const siteDescription =
  "BechaKena.com is a trusted community marketplace to buy and sell new and used products — from electronics and furniture to fashion, books and more. Discover great finds from verified local sellers.";

export const metadata = {
  title: {
    default: siteTitle,
    template: "%s | BechaKena.com",
  },
  description: siteDescription,
  applicationName: "BechaKena.com",
  keywords: [
    "BechaKena",
    "online marketplace",
    "buy and sell new and used",
    "second-hand marketplace",
    "used products",
    "local sellers",
    "community marketplace",
  ],
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: "BechaKena.com",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${bricolage.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper font-sans text-ink" suppressHydrationWarning>
        <Navbar />
        {children}
        <Footer />
        <Chatbot />
      </body>
    </html>
  );
}
