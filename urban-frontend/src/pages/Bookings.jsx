import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const Bookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({
    service_id: "",
    serviceman_id: "",
    scheduled_at: "",
    address: "",
    notes: "",
    status: "requested",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isCustomer = user?.role === "customer";

  const fetchBookings = async () => {
    setError("");
    try {
      const res = await axiosClient.get("/bookings/");
      setBookings(res.data);
    } catch (err) {
      console.error("Fetch bookings error:", err);
      setError("Failed to load bookings.");
    }
  };

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!isCustomer) return;
    setLoading(true);
    setError("");
    try {
      const payload = {
        service_id: parseInt(form.service_id, 10),
        serviceman_id: form.serviceman_id
          ? parseInt(form.serviceman_id, 10)
          : null,
        scheduled_at: form.scheduled_at,
        address: form.address,
        notes: form.notes,
        status: form.status,
      };
      await axiosClient.post("/bookings/", payload);
      setForm({
        service_id: "",
        serviceman_id: "",
        scheduled_at: "",
        address: "",
      });
      fetchBookings();
    } catch (err) {
      console.error("Create booking error:", err);
      setError("Failed to create booking (customers only).");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-4">
        <p className="text-sm text-gray-700">Please login to see bookings.</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Bookings</h1>
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2 mb-3">
          {error}
        </p>
      )}

      {isCustomer && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid gap-3 grid-cols-1 md:grid-cols-4 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Service ID
            </label>
            <input
              name="service_id"
              value={form.service_id}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Serviceman ID (optional)
            </label>
            <input
              name="serviceman_id"
              value={form.serviceman_id}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Notes
            </label>
            <input
              name="notes"
              value={form.notes}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Scheduled At
            </label>
            <input
              type="datetime-local"
              name="scheduled_at"
              value={form.scheduled_at}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Address
            </label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-4 inline-flex justify-center rounded bg-blue-600 text-white text-sm font-medium px-4 py-2 hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Create Booking (Customer)"}
          </button>
        </form>
      )}

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-3 py-2">ID</th>
              <th className="px-3 py-2">Service ID</th>
              <th className="px-3 py-2">Serviceman ID</th>
              <th className="px-3 py-2">Serviceman Name</th>
              <th className="px-3 py-2">Scheduled At</th>
              <th className="px-3 py-2">Address</th>
              <th className="px-3 py-2">Notes</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            
            {bookings.map((b) => (
              <tr key={b.id} className="border-t">
                <td className="px-3 py-2">{b.id}</td>
                <td className="px-3 py-2">{b.service_id}</td>
                <td className="px-3 py-2">{b.serviceman_id}</td>
                <td className="px-3 py-2">{b.serviceman?.user?.profile?.name || "Not Assigned"}</td>
                <td className="px-3 py-2">{b.scheduled_at}</td>
                <td className="px-3 py-2">{b.address}</td>
                <td className="px-3 py-2">{b.notes}</td>
                <td className="px-3 py-2">{b.status}</td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr>
                <td
                  className="px-3 py-3 text-center text-gray-500"
                  colSpan={4}
                >
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Bookings;


