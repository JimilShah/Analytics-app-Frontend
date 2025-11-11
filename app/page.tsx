"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from "recharts";

const API = process.env.NEXT_PUBLIC_API_BASE || "https://analytics-appbackend.vercel.app/";

export default function Dashboard() {
  const [stats, setStats] = useState<any>({});
  const [trends, setTrends] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [cash, setCash] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const responses = await Promise.all([
          fetch(`${API}/stats`),
          fetch(`${API}/invoice-trends`),
          fetch(`${API}/vendors/top10`),
          fetch(`${API}/category-spend`),
          fetch(`${API}/cash-outflow`),
          fetch(`${API}/invoices?limit=10`)
        ]);

        const data = await Promise.all(responses.map(r => r.json()));

        const [s, t, v, c, co, i] = data;

        // ✅ Ensure all chart data are arrays to prevent Recharts .slice error
        setStats(s || {});
        setTrends(Array.isArray(t) ? t : []);
        setVendors(Array.isArray(v) ? v : []);
        setCategories(Array.isArray(c) ? c : []);
        setCash(Array.isArray(co) ? co : []);
        setInvoices(Array.isArray(i?.data) ? i.data : []);
      } catch (err: any) {
        console.error("❌ Error fetching dashboard data:", err);
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return <p className="text-center text-gray-500 mt-20">Loading dashboard...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500 mt-20">{error}</p>;
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><h2 className="text-sm">Total Spend (YTD)</h2><p className="text-2xl font-bold">${stats.totalSpendYTD?.toLocaleString() || 0}</p></CardContent></Card>
        <Card><CardContent className="p-4"><h2 className="text-sm">Invoices Processed</h2><p className="text-2xl font-bold">{stats.totalInvoices || 0}</p></CardContent></Card>
        <Card><CardContent className="p-4"><h2 className="text-sm">Documents Uploaded</h2><p className="text-2xl font-bold">{stats.documentsUploaded || 0}</p></CardContent></Card>
        <Card><CardContent className="p-4"><h2 className="text-sm">Avg Invoice Value</h2><p className="text-2xl font-bold">${stats.avgInvoiceValue?.toFixed(2) || 0}</p></CardContent></Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invoice Trend */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-2">Invoice Volume & Value Trend</h3>
            {Array.isArray(trends) && trends.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={trends}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="invoiceCount" stroke="#8884d8" />
                  <Line type="monotone" dataKey="totalSpend" stroke="#82ca9d" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-sm">No trend data available</p>
            )}
          </CardContent>
        </Card>

        {/* Top Vendors */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-2">Top 10 Vendors by Spend</h3>
            {Array.isArray(vendors) && vendors.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={vendors}>
                  <XAxis dataKey="name" hide />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="totalSpend" fill="#4f46e5" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-sm">No vendor data available</p>
            )}
          </CardContent>
        </Card>

        {/* Spend by Category */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-2">Spend by Category</h3>
            {Array.isArray(categories) && categories.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={categories} dataKey="totalSpend" nameKey="category" outerRadius={80}>
                    {categories.map((_, i) => (
                      <Cell key={i} fill={`hsl(${i * 35},70%,60%)`} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-sm">No category data available</p>
            )}
          </CardContent>
        </Card>

        {/* Cash Outflow */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-2">Cash Outflow Forecast</h3>
            {Array.isArray(cash) && cash.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={cash}>
                  <XAxis dataKey="date" hide />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="expectedOutflow" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-sm">No cash outflow data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Invoice Table */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-medium mb-2">Recent Invoices</h3>
          {Array.isArray(invoices) && invoices.length > 0 ? (
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Vendor</th>
                  <th className="text-left p-2">Date</th>
                  <th className="text-left p-2">Invoice #</th>
                  <th className="text-right p-2">Amount</th>
                  <th className="text-left p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv: any) => (
                  <tr key={inv.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{inv.vendor}</td>
                    <td className="p-2">{new Date(inv.date).toLocaleDateString()}</td>
                    <td className="p-2">{inv.invoiceNumber}</td>
                    <td className="p-2 text-right">${inv.amount?.toFixed(2) || 0}</td>
                    <td className="p-2 capitalize">{inv.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500 text-sm">No invoice data available</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
