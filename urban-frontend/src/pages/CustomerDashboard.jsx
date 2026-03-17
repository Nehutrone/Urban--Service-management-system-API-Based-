import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const CustomerDashboard = () => {
  const { user } = useAuth();

  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [bookingForm, setBookingForm] = useState({
    service_id: "",
    serviceman_id: "",
    scheduled_at: "",
    address: "",
    notes: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  /* ---------------- LOAD DATA ---------------- */
  const loadServices = async () => {
    const res = await axiosClient.get("/services/");
    setServices(res.data || []);
  };

  const loadBookings = async () => {
    const res = await axiosClient.get("/bookings/my");
    setBookings(res.data || []);
  };


  useEffect(() => {
    if (user?.role === "customer") {
      loadServices();
      loadBookings();
    }
    // eslint-disable-next-line
  }, [user]);

  /* ---------------- FORM ---------------- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setBookingForm((p) => ({ ...p, [name]: value }));
  };

  /* ---------------- CREATE ---------------- */
  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        service_id: Number(bookingForm.service_id),
        serviceman_id: Number(bookingForm.serviceman_id),
        scheduled_at: bookingForm.scheduled_at,
        address: bookingForm.address,
        notes: bookingForm.notes,
        status: "requested",
      };

      await axiosClient.post("/bookings/", payload);
      setMessage("Booking created successfully");
      setBookingForm({
        service_id: "",
        serviceman_id: "",
        scheduled_at: "",
        address: "",
        notes: "",
        status: "requested",
      });
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.detail || "Create booking failed");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- EDIT ---------------- */
  const startEdit = (b) => {
    setEditingId(b.id);
    setBookingForm({
      service_id: b.service_id,
      serviceman_id: b.serviceman_id,
      scheduled_at: b.scheduled_at?.slice(0, 16),
      address: b.address,
      notes: b.notes || "",
    });
  };

  /* ---------------- UPDATE ---------------- */
  const handleUpdateBooking = async () => {
    try {
      await axiosClient.put(`/bookings/${editingId}`, {
        ...bookingForm,
        service_id: Number(bookingForm.service_id),
        serviceman_id: Number(bookingForm.serviceman_id),
      });
      setMessage("Booking updated");
      setEditingId(null);
      loadBookings();
    } catch {
      setError("Update failed");
    }
  };

  /* ---------------- DELETE ---------------- */
  const handleDeleteBooking = async (id) => {
    if (!window.confirm("Delete booking?")) return;
    try {
      await axiosClient.delete(`/bookings/${id}`);
      setMessage("Booking deleted");
      loadBookings();
    } catch {
      setError("Delete failed");
    }
  };

  /* ---------------- UI ---------------- */
  if (!user || user.role !== "customer") {
    return <p className="p-4">Customer login required</p>;
  }

  return (
    <div className="p-4 max-w-6xl mx-auto space-y-6">
      <h1 className="text-xl font-semibold">Customer Dashboard</h1>

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {message && <p className="text-green-600 text-sm">{message}</p>}

      {/* CREATE / UPDATE */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-2">
          {editingId ? "Update Booking" : "Create Booking"}
        </h2>

        <form className="grid md:grid-cols-3 gap-3">
          <select
            name="service_id"
            value={bookingForm.service_id}
            onChange={handleChange}
            className="border px-2 py-1"
          >
            <option value="">Select service</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.service_name}
              </option>
            ))}
          </select>

          <input
            name="serviceman_id"
            placeholder="Serviceman ID"
            value={bookingForm.serviceman_id}
            onChange={handleChange}
            className="border px-2 py-1"
          />

          <input
            type="datetime-local"
            name="scheduled_at"
            value={bookingForm.scheduled_at}
            onChange={handleChange}
            className="border px-2 py-1"
          />

          <input
            name="address"
            placeholder="Address"
            value={bookingForm.address}
            onChange={handleChange}
            className="border px-2 py-1"
          />

          <input
            name="notes"
            placeholder="Notes"
            value={bookingForm.notes}
            onChange={handleChange}
            className="border px-2 py-1"
          />
        </form>

        <div className="mt-3 flex gap-2">
          {!editingId ? (
            <button
              onClick={handleCreateBooking}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-1 rounded"
            >
              Create
            </button>
          ) : (
            <>
              <button
                onClick={handleUpdateBooking}
                className="bg-green-600 text-white px-4 py-1 rounded"
              >
                Update
              </button>
              <button
                onClick={() => setEditingId(null)}
                className="bg-gray-400 text-white px-4 py-1 rounded"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>

      {/* BOOKINGS LIST */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-2">My Bookings</h2>

        {bookings.length === 0 ? (
          <p className="text-sm text-gray-500">No bookings</p>
        ) : (
          <table className="w-full text-sm border">
            <thead className="bg-gray-100">
              <tr>
                <th>ID</th>
                <th>Service ID</th>
                <th>Service Name</th>
                <th>Serviceman ID</th>
                <th>Serviceman Name</th>
                <th>Scheduled At</th>
                <th>Address</th>
                <th>Notes</th>
                <th>Status</th>
                <th>Invoice</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-t">
                  <td className="text-center">{b.id}</td>
                  <td className="text-center">{b.service_id}</td>
                  <td className="text-center">{b.service_name}</td>
                  <td className="text-center">{b.serviceman_id}</td>
                  <td className="text-center">{b.serviceman?.user?.profile?.name || "Not Assigned"}</td>
                  <td className="text-center">{b.scheduled_at}</td>
                  <td className="text-center">{b.address}</td>
                  <td className="text-center">{b.notes}</td>

                  <td className="text-center">{b.status}</td>
                  <td className="text-center">
                    {b.invoice ? (
                      <div className="text-xs space-y-1">
                        <div>
                          <strong>Status:</strong>{" "}
                          <span
                            className={
                              b.invoice.paid_status === "paid"
                                ? "text-green-600"
                                : "text-red-600"
                            }
                          >
                            {b.invoice.paid_status}
                          </span>
                        </div>

                        {b.invoice.pdf_url && (
                          <a
                            href={`http://127.0.0.1:8000${b.invoice.pdf_url}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 underline"
                          >
                            View PDF
                          </a>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-400 text-xs">
                        Not Generated
                      </span>
                    )}
                  </td>

                  <td className="text-center space-x-2">
                    <button
                      onClick={() => startEdit(b)}
                      className="text-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteBooking(b.id)}
                      className="text-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}


      </div>


    </div>
  );
};

export default CustomerDashboard;
