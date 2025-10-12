import React, { useState } from "react";
import { signup } from "../services/api";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("citizen");
  const [department, setDepartment] = useState(null);
  const [address, setAddress] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [coords, setCoords] = useState(null);

  const nav = useNavigate();

  // Fetch suggestions from OpenStreetMap Nominatim
  const handleAddressChange = async (e) => {
    const value = e.target.value;
    setAddress(value);

    if (value.length > 2) {
      try {
        const res = await axios.get(
          `https://nominatim.openstreetmap.org/search?format=json&q=${value}`
        );
        setSuggestions(res.data);
      } catch (err) {
        console.error("Error fetching address suggestions", err);
      }
    } else {
      setSuggestions([]);
    }
  };

  // On selecting a suggestion
  const selectAddress = (suggestion) => {
    setAddress(suggestion.display_name);
    setCoords({
      lat: suggestion.lat,
      lng: suggestion.lon,
    });
    setSuggestions([]);
  };

  const submit = async (e) => {
    e.preventDefault();

    if (!coords) {
      alert("Please select an address from suggestions!");
      return;
    }

    try {
      const { data } = await signup({
        name,
        email,
        password,
        role,
        department,
        address,
        latitude: coords.lat,
        longitude: coords.lng,
      });

      localStorage.setItem("token", data.token);
      console.log(coords.lat);
      console.log(coords.lng);
      localStorage.setItem("latitude",coords.lat);
      localStorage.setItem("langitude",coords.lng);
      nav("/");
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <form
        onSubmit={submit}
        className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md space-y-6"
      >
        <h3 className="text-2xl font-bold text-center text-blue-600">Sign Up</h3>
        <div className="flex flex-col">
          <label className="mb-1 text-gray-600">Name</label>
          <input
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border border-gray-300 rounded px-3 py-2"
          />
        </div>

        {/* Email */}
        <div className="flex flex-col">
          <label className="mb-1 text-gray-600">Email</label>
          <input
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="border border-gray-300 rounded px-3 py-2"
          />
        </div>

        {/* Password */}
        <div className="flex flex-col">
          <label className="mb-1 text-gray-600">Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="border border-gray-300 rounded px-3 py-2"
          />
        </div>

        {/* Role */}
        <div className="flex flex-col">
          <label className="mb-1 text-gray-600">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2"
          >
            <option value="citizen">Citizen</option>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Department (only for staff) */}
        {role === "staff" && (
          <div className="flex flex-col">
            <label className="mb-1 text-gray-600">Department</label>
            <select
              value={department || ""}
              onChange={(e) => setDepartment(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2"
            >
              <option value="">Select Department</option>
              <option value="sanitation">Sanitation</option>
              <option value="roads">Roads</option>
              <option value="social goods">Social goods</option>
            </select>
          </div>
        )}

        {/* Address with suggestions */}
        <div className="flex flex-col relative">
          <label className="mb-1 text-gray-600">Address</label>
          <input
            placeholder="Enter your address"
            value={address}
            onChange={handleAddressChange}
            required
            className="border border-gray-300 rounded px-3 py-2"
          />
          {suggestions.length > 0 && (
            <ul className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded shadow max-h-40 overflow-y-auto z-10">
              {suggestions.map((s, i) => (
                <li
                  key={i}
                  onClick={() => selectAddress(s)}
                  className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
                >
                  {s.display_name}
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded shadow transition-colors duration-200"
        >
          Sign Up
        </button>
      </form>
    </div>
  );
}
