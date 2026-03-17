import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const ServicemanDashboard = () => {
  const { user } = useAuth();

  const [serviceman, setServiceman] = useState(null);
  const [servicemanForm, setServicemanForm] = useState({
    skills: "",
    rating: 0,
    service_area: "",
    is_verified: false,
  });

  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  /* ---------------- ROLE PROTECTION ---------------- */
  if (!user) return <p className="p-4">Please login first.</p>;
  if (user.role !== "serviceman")
    return <p className="p-4">Only serviceman can access this.</p>;

  /* ---------------- FETCH SERVICEMAN ---------------- */
  const fetchServicemanProfile = async () => {
    try {
      const res = await axiosClient.get("/servicemen/", {
        headers: { Authorization: `Bearer ${user.token}` },
      });

      const mine = res.data.find((s) => s.user_id === user.id);

      if (mine) {
        setServiceman(mine);
        setServicemanForm({
          skills: mine.skills || "",
          rating: mine.rating || 0,
          service_area: mine.service_area || "",
          is_verified: mine.is_verified || false,
        });
      }
    } catch {
      setError("Failed to load serviceman profile");
    }
  };

  /* ---------------- BOOKINGS ---------------- */
  const fetchBookings = async (servicemanId) => {
    try {
      const res = await axiosClient.get("/bookings/", {
        headers: { Authorization: `Bearer ${user.token}` },
      });

      const mine = res.data.filter((b) => b.serviceman_id === servicemanId);
      setBookings(mine);
    } catch {
      setError("Failed to load bookings");
    }
  };

  useEffect(() => {
    fetchServicemanProfile();
  }, []);

  useEffect(() => {
    if (serviceman?.id) {
      fetchBookings(serviceman.id);
    }
  }, [serviceman]);

  /* ---------------- FORM CHANGE ---------------- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setServicemanForm((prev) => ({ ...prev, [name]: value }));
  };

  /* ---------------- CREATE ---------------- */
const handleCreate = async () => {
  try {
    const formData = new FormData();

    formData.append("user_id", user.id);
    formData.append("phone", user.phone || ""); // backend ke liye mandatory
    formData.append("email", user.email || "");
    formData.append("skills", servicemanForm.skills);
    formData.append("service_area", servicemanForm.service_area);
    formData.append("rating", Number(servicemanForm.rating));
    formData.append("is_verified", false);

    await axiosClient.post("/servicemen", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${user.token}`,
      },
    });

    setMessage("Serviceman profile created");
    fetchServicemanProfile();
  } catch {
    setError("Create failed");
  }
};

  /* ---------------- UPDATE ---------------- */
  const handleUpdate = async () => {
    try {
      const formData = new FormData();

      formData.append("skills", servicemanForm.skills);
      formData.append("service_area", servicemanForm.service_area);
      formData.append("rating", Number(servicemanForm.rating));

      await axiosClient.put(`/servicemen/${serviceman.id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${user.token}`,
        },
      });

      setMessage("Profile updated");
      fetchServicemanProfile();
    } catch {
      setError("Update failed");
    }
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async () => {
    if (!window.confirm("Delete profile?")) return;

    try {
      await axiosClient.delete(`/servicemen/${serviceman.id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });

      setServiceman(null);
      setMessage("Profile deleted");
    } catch {
      setError("Delete failed");
    }
  };

  /* ---------------- BOOKING STATUS ---------------- */
  const updateBookingStatus = async (bookingId, status) => {
    try {
      if (status === "accepted") {
        await axiosClient.put(`/bookings/${bookingId}/accept`, null, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
      }

      if (status === "cancelled") {
        await axiosClient.put(`/bookings/${bookingId}/reject`, null, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
      }

      if (status === "completed") {
        await axiosClient.put(`/bookings/${bookingId}/complete`, null, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
      }

      setMessage(`Booking ${status}`);
      fetchBookings(serviceman.id);
    } catch {
      setError("Status update failed");
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Serviceman Dashboard</h1>

      {error && <p className="text-red-600">{error}</p>}
      {message && <p className="text-green-600">{message}</p>}

      {/* PROFILE */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-3">My Profile</h2>

        <div className="grid md:grid-cols-3 gap-4">
          <input
            name="skills"
            value={servicemanForm.skills}
            onChange={handleChange}
            placeholder="Skills"
            className="border p-2 rounded"
          />

          <input
            type="number"
            name="rating"
            value={servicemanForm.rating}
            onChange={handleChange}
            placeholder="Rating"
            className="border p-2 rounded"
          />

          <input
            name="service_area"
            value={servicemanForm.service_area}
            onChange={handleChange}
            placeholder="Service Area"
            className="border p-2 rounded"
          />
        </div>

        <div className="mt-4 flex gap-3">
          {!serviceman ? (
            <button
              onClick={handleCreate}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Create
            </button>
          ) : (
            <>
              <button
                onClick={handleUpdate}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                Update
              </button>

              <button
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* BOOKINGS */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-3">Assigned Bookings</h2>

        {bookings.length === 0 ? (
          <p className="text-gray-500 text-sm">No bookings assigned</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2">Booking ID</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-t">
                    <td className="p-2 text-center">{b.id}</td>

                    <td className="p-2 text-center capitalize">{b.status}</td>

                    <td className="p-2 text-center">
                      {b.status === "requested" && (
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() =>
                              updateBookingStatus(b.id, "accepted")
                            }
                            className="bg-green-600 text-white px-3 py-1 rounded text-sm"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() =>
                              updateBookingStatus(b.id, "cancelled")
                            }
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm"
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {b.status === "accepted" && (
                        <button
                          onClick={() =>
                            updateBookingStatus(b.id, "completed")
                          }
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                        >
                          Complete
                        </button>
                      )}

                      {b.status === "completed" && <span>Completed ✅</span>}
                      {b.status === "cancelled" && <span>Cancelled ❌</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServicemanDashboard;