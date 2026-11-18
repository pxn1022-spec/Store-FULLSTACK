import { Suspense } from "react"
import { Geist, Geist_Mono, Lora } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { AuthProvider } from "@/context/auth-context"
import { CartProvider } from "@/context/cart-context"
import { CartDrawer } from "@/components/cart/CartDrawer"
import { cn } from "@/lib/utils"
import { Metadata } from "next"
import Header from "@/components/header/Header"
import Footer from "@/components/Footer/Footer"
import { TooltipProvider } from "@/components/ui/tooltip"
import ScrollToTop from "@/components/utils/ScrollToTop"
import { ToastProvider } from "@/components/providers/toast-provider"

export const metadata: Metadata = {
  title: "Cửa hàng điện tử - PC, Laptop, Linh kiện, Phụ kiện chính hãng",
  description:
    "Cung cấp linh kiện, phụ kiện điện tử chính hãng với giá tốt nhất. Mua sắm trực tuyến an toàn và tiện lợi.",
}

const lora = Lora({ subsets: ["latin"], variable: "--font-serif" })

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontSans.variable,
        fontMono.variable,
        "font-serif",
        lora.variable
      )}
    >
      <body>
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <Header />

              <TooltipProvider>
                <main className="mx-auto max-w-full bg-secondary">
                  <Suspense fallback={null}>
                    <ScrollToTop />
                  </Suspense>
                  {children}
                </main>
              </TooltipProvider>
              <Footer />
              <CartDrawer />
              <ToastProvider />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
