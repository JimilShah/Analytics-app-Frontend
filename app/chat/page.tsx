"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_BASE || "https://analytics-appbackend.vercel.app/";

export default function ChatWithData() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendQuery() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const res = await fetch(`${API}/chat-with-data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) throw new Error("Failed to fetch response from AI backend");

      const data = await res.json();
      setResponse(data);
    } catch (err: any) {
      console.error("❌ Chat request failed:", err);
      setError("Something went wrong while fetching data.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold mb-2">💬 Chat with Data</h1>
      <p className="text-gray-600 mb-4">
        Ask natural-language questions about your data. For example:
        <br />
        <span className="text-sm italic">
          “What’s the total spend in the last 90 days?” or “List top 5 vendors by spend.”
        </span>
      </p>

      {/* Query input */}
      <div className="flex gap-2">
        <Input
          placeholder="Type your question..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1"
        />
        <Button onClick={sendQuery} disabled={loading || !query.trim()}>
          {loading ? (
            <>
              <Loader2 className="animate-spin w-4 h-4 mr-2" /> Thinking...
            </>
          ) : (
            "Ask"
          )}
        </Button>
      </div>

      {/* Response Section */}
      {error && <p className="text-red-600">{error}</p>}

      {response && (
        <Card className="border mt-6">
          <CardContent className="p-4 space-y-4">
            <div>
              <h3 className="font-semibold mb-2">🧠 Generated SQL</h3>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
                {response.sql || response.sampleSQL || "No SQL returned"}
              </pre>
            </div>

            {response.results && Array.isArray(response.results) && response.results.length > 0 ? (
              <div>
                <h3 className="font-semibold mb-2">📊 Query Results</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full border text-sm">
                    <thead>
                      <tr className="bg-gray-100 border-b">
                        {Object.keys(response.results[0]).map((key) => (
                          <th key={key} className="px-3 py-2 text-left capitalize">{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {response.results.map((row: any, i: number) => (
                        <tr key={i} className="border-b hover:bg-gray-50">
                          {Object.values(row).map((val: any, j: number) => (
                            <td key={j} className="px-3 py-2">{String(val)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No results returned for this query.</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
