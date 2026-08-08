import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"
import { AuthProvider } from "@/lib/auth-context"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Adelex — বাংলাদেশের সেরা অনলাইন শপ",
  description: "সেরা মানের পণ্য সবচেয়ে কম দামে। Adelex-এ পাচ্ছেন ইলেকট্রনিক্স, ফ্যাশন, বই এবং আরও অনেক কিছু।",
  keywords: "অনলাইন শপিং, বাংলাদেশ, ই-কমার্স, Adelex",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="bn">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  )
}
