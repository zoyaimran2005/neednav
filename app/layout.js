import { Inter, JetBrains_Mono, Lora } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] }); // normal text
const lora = Lora({ variable: "--font-lora", subsets: ["latin"] }); // headings
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] }); // the email on the verify page

export const metadata = {
  title: "NeedNavigator",
  description: "Verified help, delivered with dignity.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${lora.variable} ${jetbrains.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
