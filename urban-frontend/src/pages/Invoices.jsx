import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const Invoices = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [form, setForm] = useState({
    booking_id: "",
    number: "",
    paid_status: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";

  const fetchInvoices = async () => {
    setError("");
    try {
      const res = await axiosClient.get("/invoices");
      setInvoices(res.data);
    } catch (err) {
      console.error("Fetch invoices error:", err);
      setError("Failed to load invoices.");
    }
  };

  useEffect(() => {
    if (user) {
      fetchInvoices();
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setLoading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("booking_id", form.booking_id);
      body.append("number", form.number);
      body.append("paid_status", form.paid_status);
      // pdf optional, abhi upload nahi kar rahe UI se

      await axiosClient.post("/invoice", body);
      setForm({
        booking_id: "",
        number: "",
        paid_status: "",
      });
      fetchInvoices();
    } catch (err) {
      console.error("Create invoice error:", err);
      setError("Failed to create invoice (admin only).");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-4">
        <p className="text-sm text-gray-700">Please login to see invoices.</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Invoices</h1>
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2 mb-3">
          {error}
        </p>
      )}

      {isAdmin && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid gap-3 grid-cols-1 md:grid-cols-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Booking ID
            </label>
            <input
              name="booking_id"
              value={form.booking_id}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Number
            </label>
            <input
              name="number"
              value={form.number}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Paid Status
            </label>
            <input
              name="paid_status"
              value={form.paid_status}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-3 inline-flex justify-center rounded bg-blue-600 text-white text-sm font-medium px-4 py-2 hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Create Invoice (Admin)"}
          </button>
        </form>
      )}

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-3 py-2">ID</th>
              <th className="px-3 py-2">Booking</th>
              <th className="px-3 py-2">Number</th>
              <th className="px-3 py-2">Paid Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((i) => (
              <tr key={i.id} className="border-t">
                <td className="px-3 py-2">{i.id}</td>
                <td className="px-3 py-2">{i.booking_id}</td>
                <td className="px-3 py-2">{i.number}</td>
                <td className="px-3 py-2">{i.paid_status}</td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td
                  className="px-3 py-3 text-center text-gray-500"
                  colSpan={4}
                >
                  No invoices found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Invoices;


