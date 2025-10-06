import React, { useState } from "react";
import MapView from "../components/MapView";
import axios from "axios";
import LikeButton from "./LikeButton";
import { useNavigate } from "react-router-dom";

export default function ReportPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [center, setCenter] = useState([13.0827, 80.2707]);
  const [address, setAddress] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedCoords, setSelectedCoords] = useState(null);
  const token = localStorage.getItem("token");

  const fetchReportsInBounds = async (bounds) => {
    try {
      const minLat = bounds.getSouthWest().lat;
      const minLng = bounds.getSouthWest().lng;
      const maxLat = bounds.getNorthEast().lat;
      const maxLng = bounds.getNorthEast().lng;

      const { data } = await axios.get("http://localhost:5000/api/reports/bbox", {
        params: { bbox: `${minLng},${minLat},${maxLng},${maxLat}` },
      });

      setReports(data.reports || []);
    } catch (err) {
      console.error(err);
      setReports([]);
    }
  };

  const handleAddressChange = async (e) => {
    const value = e.target.value;
    setAddress(value);

    if (value.length > 2) {
      try {
        const { data } = await axios.get("https://nominatim.openstreetmap.org/search", {
          params: {
            q: value,
            format: "json",
            addressdetails: 1,
            limit: 5,
          },
        });
        setSuggestions(data);
      } catch (err) {
        console.error(err);
      }
    } else {
      setSuggestions([]);
    }
  };

  const handleSelectSuggestion = (s) => {
    const lat = parseFloat(s.lat);
    const lng = parseFloat(s.lon);

    setAddress(s.display_name);
    setSuggestions([]);
    setSelectedCoords({ lat, lng });
    setCenter([lat, lng]);

    fetchReportsInBounds({
      getSouthWest: () => ({ lat: lat - 0.05, lng: lng - 0.05 }),
      getNorthEast: () => ({ lat: lat + 0.05, lng: lng + 0.05 }),
    });
  };

  const submitReport = async (e) => {
    e.preventDefault();
    const form = new FormData();

    const target = e.target;
    form.append("title", target.title.value);
    form.append("description", target.description.value);
    form.append("category", target.category.value);

    if (!selectedCoords) {
      alert("Please select a valid address from suggestions.");
      return;
    }

    form.append("latitude", selectedCoords.lat);
    form.append("longitude", selectedCoords.lng);

    const files = target.media.files;
    for (let i = 0; i < files.length; i++) {
      form.append("media", files[i]);
    }

    try {
      await axios.post("http://localhost:5000/api/reports/add", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Report submitted");
      target.reset();
      setAddress("");
      setSelectedCoords(null);
      fetchReportsInBounds({
        getSouthWest: () => ({ lat: center[0] - 0.05, lng: center[1] - 0.05 }),
        getNorthEast: () => ({ lat: center[0] + 0.05, lng: center[1] + 0.05 }),
      });
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  const onStatusChange = async (id, status) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/reports/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchReportsInBounds({
        getSouthWest: () => ({ lat: center[0] - 0.05, lng: center[1] - 0.05 }),
        getNorthEast: () => ({ lat: center[0] + 0.05, lng: center[1] + 0.05 }),
      });
    } catch (err) {
      console.error(err);
    }
  };
  const handleAssignReport = ({ report }) =>{

  }
  return (
    <div className="grid md:grid-cols-[1fr_350px] gap-4 p-4">
     
        <div className="relative w-full">
          <input type="text" value={address} onChange={handleAddressChange} name="Address" placeholder="Address" className="w-full px-4 py-2 border rounded" />
          {suggestions.length > 0 && (
            <ul className="absolute top-full left-0 w-full max-h-40 overflow-y-auto border border-gray-300 bg-white z-50 rounded shadow">
              {suggestions.map((s, i) => (
                <li key={i} onClick={() => handleSelectSuggestion(s)} className="px-3 py-2 hover:bg-blue-100 cursor-pointer">
                  {s.display_name}
                </li>
              ))}
            </ul>
          )}
          {/* <button className="bg-blue-500 rounded-2xl px-4 py-2 text-white">Search</button> */}


        </div>
        <div>
        <MapView center={center} reports={reports} onBoundsChange={fetchReportsInBounds} />
      </div>

      <aside className="border-l border-gray-200 pl-4 space-y-4">
        <h4 className="text-lg font-semibold mb-2">Reports in view</h4>
        {reports.length > 0 ? (
          reports.map((r) => (
            <div
              key={r._id}
              className="bg-white p-4 rounded-lg shadow space-y-2"
              onClick={() => navigate(`/assign/${r.category}/${r._id}`)}

            >
              <strong className="text-blue-600">{r.title}</strong>
              <div className="text-gray-700">{r.description}</div>
              <div className="text-sm text-gray-500">Status: {r.status}</div>
              <div className="text-sm text-gray-500">Category: {r.category}</div>

              {r.media && r.media.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {r.media.map((img, idx) => (
                    <img
                      key={idx}
                      src={`http://localhost:5000${img}`}
                      alt={`report-${idx}`}
                      className="w-full rounded-md max-h-48 object-cover"
                    />
                  ))}
                </div>
              )}

              <div className="mt-2">
                <LikeButton reportId={r._id} initialLikes={r.likes} />
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No reports in this area</p>
        )}
      </aside>
    </div>
  );
}
