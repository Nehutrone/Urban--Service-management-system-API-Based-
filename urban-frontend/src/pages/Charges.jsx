import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const Charges = () => {
  const { user } = useAuth();
  const [charges, setCharges] = useState([]);
  const [form, setForm] = useState({
    booking_id: "",
    subtotal: "",
    taxes: "",
    discount: "",
    total: "",
    currency: "INR",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";

  const fetchCharges = async () => {
    setError("");
    try {
      const res = await axiosClient.get("/charges/");
      setCharges(res.data);
    } catch (err) {
      console.error("Fetch charges error:", err);
      setError("Failed to load charges.");
    }
  };

  useEffect(() => {
    if (user) {
      fetchCharges();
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
      const payload = {
        booking_id: parseInt(form.booking_id, 10),
        subtotal: parseFloat(form.subtotal || 0),
        taxes: parseFloat(form.taxes || 0),
        discount: parseFloat(form.discount || 0),
        total: parseFloat(form.total || 0),
        currency: form.currency,
      };
      await axiosClient.post("/charges", payload);
      setForm({
        booking_id: "",
        subtotal: "",
        taxes: "",
        discount: "",
        total: "",
        currency: "INR",
      });
      fetchCharges();
    } catch (err) {
      console.error("Create charge error:", err);
      setError("Failed to create charge (admin only).");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-4">
        <p className="text-sm text-gray-700">Please login to see charges.</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Charges</h1>
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2 mb-3">
          {error}
        </p>
      )}

      {isAdmin && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid gap-3 grid-cols-1 md:grid-cols-6 items-end"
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
              Subtotal
            </label>
            <input
              name="subtotal"
              type="number"
              value={form.subtotal}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Taxes
            </label>
            <input
              name="taxes"
              type="number"
              value={form.taxes}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Discount
            </label>
            <input
              name="discount"
              type="number"
              value={form.discount}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Total
            </label>
            <input
              name="total"
              type="number"
              value={form.total}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Currency
            </label>
            <input
              name="currency"
              value={form.currency}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-6 inline-flex justify-center rounded bg-blue-600 text-white text-sm font-medium px-4 py-2 hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Create Charge (Admin)"}
          </button>
        </form>
      )}

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-3 py-2">ID</th>
              <th className="px-3 py-2">Booking</th>
              <th className="px-3 py-2">Subtotal</th>
              <th className="px-3 py-2">Taxes</th>
              <th className="px-3 py-2">Total</th>
              <th className="px-3 py-2">Currency</th>
            </tr>
          </thead>
          <tbody>
            {charges.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="px-3 py-2">{c.id}</td>
                <td className="px-3 py-2">{c.booking_id}</td>
                <td className="px-3 py-2">{c.subtotal}</td>
                <td className="px-3 py-2">{c.taxes}</td>
                <td className="px-3 py-2">{c.total}</td>
                <td className="px-3 py-2">{c.currency}</td>
              </tr>
            ))}
            {charges.length === 0 && (
              <tr>
                <td
                  className="px-3 py-3 text-center text-gray-500"
                  colSpan={6}
                >
                  No charges found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Charges;


