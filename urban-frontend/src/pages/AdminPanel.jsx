import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const AdminPanel = () => {
  const { user } = useAuth();

  const [services, setServices] = useState([]);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    base_price: "",
  });

  const [servicemen, setServicemen] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [assignForm, setAssignForm] = useState({
    booking_id: "",
    serviceman_id: "",
  });

  const [chargeForm, setChargeForm] = useState({
    booking_id: "",
    subtotal: "",
    taxes: "",
    discount: "",
    total: "",
    currency: "INR",
  });

  const [invoiceForm, setInvoiceForm] = useState({
    booking_id: "",
    number: "",
    paid_status: "",
  });

  const [emailLogs, setEmailLogs] = useState([]);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  if (!user) {
    return (
      <div className="p-4">
        <p className="text-sm text-gray-700">
          Please login as admin to access the admin panel.
        </p>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="p-4">
        <p className="text-sm text-gray-700">
          This panel is only accessible to admin users.
        </p>
      </div>
    );
  }

  const loadServices = async () => {
    try {
      const res = await axiosClient.get("/services/");
      setServices(res.data || []);
    } catch (err) {
      console.error("Load services error:", err);
      setError("Failed to load services.");
    }
  };

  const loadServicemen = async () => {
    try {
      const res = await axiosClient.get("/servicemen/");
      setServicemen(res.data || []);
    } catch (err) {
      console.error("Load servicemen error:", err);
      setError("Failed to load servicemen.");
    }
  };

  const loadBookings = async () => {
    try {
      const res = await axiosClient.get("/bookings/");
      setBookings(res.data || []);
    } catch (err) {
      console.error("Load bookings error:", err);
      setError("Failed to load bookings.");
    }
  };

  const loadEmailLogs = async () => {
    try {
      const res = await axiosClient.get("/email_logs");
      setEmailLogs(res.data || []);
    } catch (err) {
      console.error("Load email logs error:", err);
      setError("Failed to load email logs.");
    }
  };

  useEffect(() => {
    setError("");
    setMessage("");
    loadServices();
    loadServicemen();
    loadBookings();
    loadEmailLogs();
  }, []);

  const handleServiceChange = (e) => {
    const { name, value } = e.target;
    setServiceForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const payload = {
        service_name: serviceForm.name,
        description: serviceForm.description,
        base_price: parseFloat(serviceForm.base_price || 0),
        category: "electrician",
        unit: "hour",
        is_active: true
      };
      
      
      
      await axiosClient.post("/service/", payload);
      setServiceForm({ name: "", description: "", base_price: "" });
      setMessage("Service created.");
      loadServices();
    } catch (err) {
      console.error("Create service error:", err);
      setError("Failed to create service.");
    }
  };

  const handleDeleteService = async (id) => {
    setError("");
    setMessage("");
    try {
      await axiosClient.delete(`/services/${id}`);
      setMessage("Service deleted.");
      loadServices();
    } catch (err) {
      console.error("Delete service error:", err);
      setError("Failed to delete service.");
    }
  };

  const handleVerifyServiceman = async (id, isVerified) => {
    setError("");
    setMessage("");
    try {
      const body = new FormData();
      body.append("is_verified", String(!isVerified));
      await axiosClient.put(`/servicemen/${id}`, body);
      setMessage("Serviceman verification updated.");
      loadServicemen();
    } catch (err) {
      console.error("Verify serviceman error:", err);
      setError("Failed to update serviceman verification.");
    }
  };

  const handleAssignChange = (e) => {
    const { name, value } = e.target;
    setAssignForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAssignBooking = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const body = new FormData();
      body.append("serviceman_id", assignForm.serviceman_id);
      // Note: backend route is GET with Form which is unusual; adjust if needed
      await axiosClient.put(`/bookings/${assignForm.booking_id}/assign`, body);
      setMessage("Booking assigned.");
      setAssignForm({ booking_id: "", serviceman_id: "" });
      loadBookings();
    } catch (err) {
      console.error("Assign booking error:", err);
      setError("Failed to assign booking.");
    }
  };

  const handleChargeChange = (e) => {
    const { name, value } = e.target;
    setChargeForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateCharge = async (e) => {
    // console.log("TOKEN =>", localStorage.getItem("token"));

    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const payload = {
        booking_id: parseInt(chargeForm.booking_id, 10),
        subtotal: parseFloat(chargeForm.subtotal || 0),
        taxes: parseFloat(chargeForm.taxes || 0),
        discount: parseFloat(chargeForm.discount || 0),
        total: parseFloat(chargeForm.total || 0),
        currency: chargeForm.currency,
      };

      await axiosClient.post("/charges", payload);
      setMessage("Charge created.");
      setChargeForm({
        booking_id: "",
        subtotal: "",
        taxes: "",
        discount: "",
        total: "",
        currency: "INR",
      });
    } catch (err) {
      console.error("Create charge error:", err);
      setError("Failed to create charge.");
    }
  };

  const handleInvoiceChange = (e) => {
    const { name, value } = e.target;
    setInvoiceForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const body = new FormData();
      body.append("booking_id", invoiceForm.booking_id);
      body.append("number", invoiceForm.number);
      body.append("paid_status", invoiceForm.paid_status);
      await axiosClient.post("/invoice", body);
      setMessage("Invoice created.");
      setInvoiceForm({
        booking_id: "",
        number: "",
        paid_status: "",
      });
    } catch (err) {
      console.error("Create invoice error:", err);
      setError("Failed to create invoice.");
    }
  };

  return (
    <div className="p-4 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold mb-2">Admin Panel</h1>
      <p className="text-xs text-gray-600 mb-4">
        Logged in as {user.email} (admin)
      </p>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2 mb-1">
          {error}
        </p>
      )}
      {message && (
        <p className="text-sm text-green-600 bg-green-50 border border-green-100 rounded-md px-3 py-2 mb-1">
          {message}
        </p>
      )}

      {/* Services CRUD (basic create + delete) */}
      <div className="bg-white shadow rounded-xl p-4">
        <h2 className="text-base font-semibold mb-3">Services</h2>
        <form
          onSubmit={handleCreateService}
          className="mb-4 grid gap-3 grid-cols-1 md:grid-cols-4 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Service Name
            </label>
            <input
              name="name"
              value={serviceForm.name}
              onChange={handleServiceChange}
              className="w-full border rounded px-2 py-1 text-sm"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Description
            </label>
            <input
              name="description"
              value={serviceForm.description}
              onChange={handleServiceChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Base Price
            </label>
            <input
              name="base_price"
              type="number"
              value={serviceForm.base_price}
              onChange={handleServiceChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Category
            </label>
            <input
              name="category"
              value={serviceForm.category}
              onChange={handleServiceChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Unit
            </label>
            <input
              name="unit"
              value={serviceForm.unit}
              onChange={handleServiceChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            
            
            <button
              type="submit"
              className="md:col-span-4 inline-flex justify-center rounded bg-blue-600 text-white text-sm font-medium px-4 py-2 hover:bg-blue-700"
            >
              Create Service
            </button>

          </div>
        </form>

        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">Service Name</th>
                <th className="px-3 py-2">Description</th>
                <th className="px-3 py-2">Base Price</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Unit</th>
                <th className="px-3 py-2">Is Active</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id} className="border-t">
                  <td className="px-3 py-2">{s.id}</td>
                  <td className="px-3 py-2">{s.service_name}</td>
                  <td className="px-3 py-2">{s.description || "-"}</td>
                  <td className="px-3 py-2">{s.base_price}</td>
                  <td className="px-3 py-2">{s.category}</td>
                  <td className="px-3 py-2">{s.unit}</td>
                  <td className="px-3 py-2">{s.is_active ? "Yes" : "No"}</td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => handleDeleteService(s.id)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Delete
                    </button>

                  </td>
                </tr>
              ))}
              {services.length === 0 && (
                <tr>
                  <td
                    className="px-3 py-3 text-center text-gray-500"
                    colSpan={4}
                  >
                    No services found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Servicemen verify + Booking assign */}
      <div className="grid gap-4 md:grid-cols-1">
        <div className="bg-white shadow rounded-xl p-4">
          <h2 className="text-base font-semibold mb-3">Servicemen</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-xs md:text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="px-3 py-2">ID</th>
                  <th className="px-3 py-2">User ID</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Skills</th>
                  <th className="px-3 py-2">Service Area</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Verified</th>
                  
                  <th className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {servicemen.map((s) => (
                  <tr key={s.id} className="border-t">
                    <td className="px-3 py-2">{s.id}</td>
                    <td className="px-3 py-2">{s.user?.id}</td>
                    <td className="px-3 py-2">{s.user?.profile?.name || "N/A"}</td>
                    <td className="px-3 py-2">{s.skills || "N/A"}</td>
                    <td className="px-3 py-2">{s.service_area || "N/A"}</td>
                    <td className="px-3 py-2">{s.user?.email || "N/A"}</td>
                    <td className="px-3 py-2">{s.user?.profile?.phone || "N/A"}</td>
                    <td className="px-3 py-2">
                      {String(s.is_verified ?? false)}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() =>
                          handleVerifyServiceman(s.id, s.is_verified ?? false)
                        }
                        className="text-xs text-blue-600 hover:underline"
                      >
                        {s.is_verified ? "Unverify" : "Verify"}
                      </button>
                    </td>
                  </tr>
                ))}
                {servicemen.length === 0 && (
                  <tr>
                    <td
                      className="px-3 py-3 text-center text-gray-500"
                      colSpan={4}
                    >
                      No servicemen found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white shadow rounded-xl p-4">
          <h2 className="text-base font-semibold mb-3">Assign Booking</h2>
          <form
            onSubmit={handleAssignBooking}
            className="grid gap-3 grid-cols-1 md:grid-cols-2 items-end mb-4"
          >
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Booking ID
              </label>
              <input
                name="booking_id"
                value={assignForm.booking_id}
                onChange={handleAssignChange}
                className="w-full border rounded px-2 py-1 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Serviceman ID
              </label>
              <input
                name="serviceman_id"
                value={assignForm.serviceman_id}
                onChange={handleAssignChange}
                className="w-full border rounded px-2 py-1 text-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="md:col-span-2 inline-flex justify-center rounded bg-blue-600 text-white text-sm font-medium px-4 py-2 hover:bg-blue-700"
            >
              Assign
            </button>
          </form>

          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-xs md:text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="px-3 py-2">Booking ID</th>
                  <th className="px-3 py-2">Service ID</th>
                  <th className="px-3 py-2">Serviceman</th>
                  <th className="px-3 py-2">Service Name</th>
                  <th className="px-3 py-2">Service category</th>
                  <th className="px-3 py-2">Address</th>
                  <th className="px-3 py-2">Base Price</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Scheduled At</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-t">
                    <td className="px-3 py-2">{b.id}</td>
                    <td className="px-3 py-2">{b.service_id}</td>
                    <td className="px-3 py-2">{b.serviceman_id}</td>
                    <td className="px-3 py-2">{b.service?.service_name}</td>
                    <td className="px-3 py-2">{b.service?.category}</td>
                    <td className="px-3 py-2">{b.address}</td>
                    <td className="px-3 py-2">{b.service?.base_price}</td>
                    <td className="px-3 py-2">{b.status}</td>
                    <td className="px-3 py-2">{b.scheduled_at}</td>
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
      </div>

      {/* Charges + Invoices + Email logs summary create forms */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="bg-white shadow rounded-xl p-4">
          <h2 className="text-base font-semibold mb-3">Create Charge</h2>
          <form
            onSubmit={handleCreateCharge}
            className="grid gap-3 grid-cols-1 md:grid-cols-3 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Booking ID
              </label>
              <input
                name="booking_id"
                value={chargeForm.booking_id}
                onChange={handleChargeChange}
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
                value={chargeForm.subtotal}
                onChange={handleChargeChange}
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
                value={chargeForm.taxes}
                onChange={handleChargeChange}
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
                value={chargeForm.discount}
                onChange={handleChargeChange}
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
                value={chargeForm.total}
                onChange={handleChargeChange}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Currency
              </label>
              <input
                name="currency"
                value={chargeForm.currency}
                onChange={handleChargeChange}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
            <button
              type="submit"
              className="md:col-span-3 inline-flex justify-center rounded bg-blue-600 text-white text-sm font-medium px-4 py-2 hover:bg-blue-700"
            >
              Create Charge
            </button>
          </form>
        </div>

        <div className="bg-white shadow rounded-xl p-4">
          <h2 className="text-base font-semibold mb-3">Create Invoice</h2>
          <form
            onSubmit={handleCreateInvoice}
            className="grid gap-3 grid-cols-1 md:grid-cols-3 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Booking ID
              </label>
              <input
                name="booking_id"
                value={invoiceForm.booking_id}
                onChange={handleInvoiceChange}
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
                value={invoiceForm.number}
                onChange={handleInvoiceChange}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Paid Status
              </label>
              <input
                name="paid_status"
                value={invoiceForm.paid_status}
                onChange={handleInvoiceChange}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
            <button
              type="submit"
              className="md:col-span-3 inline-flex justify-center rounded bg-blue-600 text-white text-sm font-medium px-4 py-2 hover:bg-blue-700"
            >
              Create Invoice
            </button>
          </form>
        </div>
      </div>

      {/* Email logs view */}
      <div className="bg-white shadow rounded-xl p-4">
        <h2 className="text-base font-semibold mb-3">Email Logs</h2>
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-xs md:text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">To</th>
                <th className="px-3 py-2">Subject</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {emailLogs.map((l) => (
                <tr key={l.id} className="border-t">
                  <td className="px-3 py-2">{l.id}</td>
                  <td className="px-3 py-2">{l.to}</td>
                  <td className="px-3 py-2">{l.subject}</td>
                  <td className="px-3 py-2">{l.status}</td>
                </tr>
              ))}
              {emailLogs.length === 0 && (
                <tr>
                  <td
                    className="px-3 py-3 text-center text-gray-500"
                    colSpan={4}
                  >
                    No email logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;


