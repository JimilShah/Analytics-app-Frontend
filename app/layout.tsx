import "@/styles/globals.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata = { title: "Analytics Dashboard" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <div className="flex h-screen">
          <aside className="w-64 bg-white border-r p-4 flex flex-col">
            <h1 className="text-2xl font-bold mb-6">📊 Analytics</h1>
            <nav className="space-y-2">
              <a href="/" className="block px-2 py-1 rounded hover:bg-gray-100">Dashboard</a>
              <a href="/chat" className="block px-2 py-1 rounded hover:bg-gray-100">Chat with Data</a>
            </nav>
          </aside>
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
