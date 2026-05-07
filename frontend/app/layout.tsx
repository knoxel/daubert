import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VeriDict | Daubert Evaluation for Forensic AI",
  description: "Legal stress-testing platform for forensic AI explanations under the Daubert standard."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('veridict-theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d)}catch(e){}"
          }}
        />
        {children}
      </body>
    </html>
  );
}
