import React, { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const EmailLogs = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({
    to: "",
    subject: "",
    template: "",
    status: "",
    error: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const isAdmin = user?.role === "admin";

  const fetchLogs = async () => {
    setErrorMsg("");
    try {
      const res = await axiosClient.get("/email_logs");
      setLogs(res.data);
    } catch (err) {
      console.error("Fetch email logs error:", err);
      setErrorMsg("Failed to load email logs.");
    }
  };

  useEffect(() => {
    if (user) {
      fetchLogs();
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
    setErrorMsg("");
    try {
      const body = new FormData();
      body.append("to", form.to);
      body.append("subject", form.subject);
      body.append("template", form.template);
      body.append("status", form.status);
      if (form.error) body.append("error", form.error);

      await axiosClient.post("/email_logs", body);
      setForm({
        to: "",
        subject: "",
        template: "",
        status: "",
        error: "",
      });
      fetchLogs();
    } catch (err) {
      console.error("Create email log error:", err);
      setErrorMsg("Failed to create email log (admin only).");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-4">
        <p className="text-sm text-gray-700">Please login to see email logs.</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Email Logs</h1>
      {errorMsg && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2 mb-3">
          {errorMsg}
        </p>
      )}

      {isAdmin && (
        <form
          onSubmit={handleCreate}
          className="mb-6 grid gap-3 grid-cols-1 md:grid-cols-2 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              To
            </label>
            <input
              name="to"
              value={form.to}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Subject
            </label>
            <input
              name="subject"
              value={form.subject}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Template
            </label>
            <textarea
              name="template"
              value={form.template}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Status
            </label>
            <input
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Error (optional)
            </label>
            <input
              name="error"
              value={form.error}
              onChange={handleChange}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-2 inline-flex justify-center rounded bg-blue-600 text-white text-sm font-medium px-4 py-2 hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Create Email Log (Admin)"}
          </button>
        </form>
      )}

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-3 py-2">ID</th>
              <th className="px-3 py-2">To</th>
              <th className="px-3 py-2">Subject</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-t">
                <td className="px-3 py-2">{l.id}</td>
                <td className="px-3 py-2">{l.to}</td>
                <td className="px-3 py-2">{l.subject}</td>
                <td className="px-3 py-2">{l.status}</td>
              </tr>
            ))}
            {logs.length === 0 && (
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
  );
};

export default EmailLogs;


