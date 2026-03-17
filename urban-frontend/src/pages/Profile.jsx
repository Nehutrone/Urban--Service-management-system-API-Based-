import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axiosClient from "../api/axiosClient";

const Profile = () => {
  const { user } = useAuth();
  const [profileId, setProfileId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    bio: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      setLoading(true);
      setError("");
      setMessage("");
      try {
        // Logged-in user ka profile find karne ke liye /profiles use kar rahe hain
        const res = await axiosClient.get("/profiles");
        const profiles = res.data || [];
        const myProfile = profiles.find((p) => p.user_id === user.id);

        if (myProfile) {
          setProfileId(myProfile.id);
          setForm({
            name: myProfile.name || "",
            phone: myProfile.phone || "",
            address: myProfile.address || "",
            city: myProfile.city || "",
            pincode: myProfile.pincode || "",
            bio: myProfile.bio || "",
          });
          if (myProfile.avatar_url) {
            setAvatarPreview(`http://127.0.0.1:8000${myProfile.avatar_url}`);
          }
        } else {
          setProfileId(null);
          setForm({
            name: "",
            phone: "",
            address: "",
            city: "",
            pincode: "",
            bio: "",
          });
          setAvatarPreview(null);
        }
      } catch (err) {
        console.error("Fetch profile error:", err);
        setError("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    setAvatarFile(file || null);
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const body = new FormData();
      body.append("name", form.name);
      body.append("phone", form.phone);
      if (form.address) body.append("address", form.address);
      if (form.city) body.append("city", form.city);
      if (form.pincode) body.append("pincode", form.pincode);
      if (form.bio) body.append("bio", form.bio);
      if (avatarFile) body.append("avatar", avatarFile);

      let res;
      if (profileId) {
        // Update
        res = await axiosClient.put(`/profile/${profileId}`, body);
        setMessage("Profile updated successfully.");
      } else {
        // Create
        res = await axiosClient.post("/profile", body);
        setMessage("Profile created successfully.");
      }

      const saved = res.data;
      setProfileId(saved.id);
      if (saved.avatar_url) {
        setAvatarPreview(`http://127.0.0.1:8000${saved.avatar_url}`);
      }
    } catch (err) {
      console.error("Save profile error:", err);
      setError("Failed to save profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!user || !profileId) return;
    if (!window.confirm("Are you sure you want to delete your profile?")) {
      return;
    }
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await axiosClient.delete(`/profile/${profileId}`);
      setMessage("Profile deleted successfully.");
      setProfileId(null);
      setForm({
        name: "",
        phone: "",
        address: "",
        city: "",
        pincode: "",
        bio: "",
      });
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (err) {
      console.error("Delete profile error:", err);
      setError("Failed to delete profile.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-4">
        <p className="text-gray-700 text-sm">
          Please login to create or manage your profile.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md bg-white shadow-md rounded-xl p-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          {profileId ? "Edit Profile" : "Create Profile"}
        </h1>
        <p className="text-xs text-gray-500 mb-4">
          Logged in as {user.email} ({user.role})
        </p>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2 mb-3">
            {error}
          </p>
        )}
        {message && (
          <p className="text-sm text-green-600 bg-green-50 border border-green-100 rounded-md px-3 py-2 mb-3">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col items-center gap-3">
            <div className="h-20 w-20 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs text-gray-500">No Image</span>
              )}
            </div>
            <label className="text-xs text-gray-600">
              <span className="underline cursor-pointer">Change avatar</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                City
              </label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pincode
              </label>
              <input
                type="text"
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bio
            </label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between gap-3 mt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-blue-600 text-white font-medium py-2.5 text-sm hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Saving..." : profileId ? "Update Profile" : "Create Profile"}
            </button>
            {profileId && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="flex-1 rounded-lg bg-red-600 text-white font-medium py-2.5 text-sm hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                Delete
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;

