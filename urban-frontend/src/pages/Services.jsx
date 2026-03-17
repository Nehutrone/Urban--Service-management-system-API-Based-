import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const Services = () => {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    base_price: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";

  const fetchServices = async () => {
    setError("");
    try {
      const res = await axiosClient.get("/services/");
      setServices(res.data);
    } catch (err) {
      console.error("Fetch services error:", err);
      setError("Failed to load services.");
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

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
        service_name: form.name,
        description: form.description,
        base_price: parseFloat(form.base_price || 0),
        category: "electrician",
        unit: "hour",
        is_active: true
      };
      
      
      await axiosClient.post("/service/", payload);
      setForm({ name: "", description: "", base_price: "" });
      fetchServices();
    } catch (err) {
      console.error("Create service error:", err);
      setError("Failed to create service (admin only).");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Services</h1>
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2 mb-3">
          {error}
        </p>
      )}

      {isAdmin && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid gap-3 grid-cols-1 md:grid-cols-4 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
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
              value={form.description}
              onChange={handleChange}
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
              value={form.base_price}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
              step="0.01"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-4 inline-flex justify-center rounded bg-blue-600 text-white text-sm font-medium px-4 py-2 hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Create Service (Admin)"}
          </button>
        </form>
      )}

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
  );
};

export default Services;


