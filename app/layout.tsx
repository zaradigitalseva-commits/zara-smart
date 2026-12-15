import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZARA SMART | हर सुविधा, एक ही जगह!",
  description: "अपने शहर की दुकानें, सेवाएँ, होटल, स्वास्थ्य सुविधाएँ और बहुत कुछ एक ही जगह खोजें।"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hi">
      <body>{children}</body>
    </html>
  );
}