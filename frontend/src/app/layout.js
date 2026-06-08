import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from 'react-hot-toast';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "AI Rate My Professor",
  description: "AI-powered professor review assistant.",
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon', sizes: 'any' }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} overflow-hidden bg-slate-100 antialiased`}
      >
        {children}
        <Toaster 

        position="top-right"

        toastOptions={{

          // Default options

          duration: 4000,

          style: {

            background: '#363636',

            color: '#fff',

          },

        }}

      />
      </body>
    </html>
  );
}
