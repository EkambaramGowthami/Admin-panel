import React, { useState, useEffect } from "react";
import MapView from "../components/MapView";
import axios from "axios";
import LikeButton from "./LikeButton";
import { useNavigate } from "react-router-dom";
import Search from "../icons/Search";

export default function ReportPage() {
  const lat = localStorage.getItem("latitude");
  const lng = localStorage.getItem("langitude");
  console.log("latitude", lat);
  console.log("longitude", lng);


  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [center, setCenter] = useState([lat, lng]);
  const [address, setAddress] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [category, setCapegory] = useState("");
  const [id, setId] = useState(null);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");
  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `http://localhost:5000/api/reports/staff/${category}/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setStaff(res.data.staff);
      } catch (err) {
        console.error("Error fetching staff:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, [id, category]);
  async function assignReport(reportId, staffId) {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/reports/assign",
        { reportId, staffId },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      alert(res.data.message);
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "Error assigning report");
    }
  }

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
  const handleAssignReport = ({ report }) => {

  }
  const handleReportClick = (report) => {
    setSelectedReport(report);
    setCapegory(report.category);
    setId(report._id);
  }
  return (
    <div className="grid md:grid-cols-[1fr_1400px] gap-4 p-4 h-screen">
      <div className="relative w-full">
        <div className="relative w-full">
          <input
            type="text"
            value={address}
            onChange={handleAddressChange}
            name="Address"
            placeholder="Search city or Zoom in"
            className="w-96 py-2 pl-10 pr-4 border rounded-lg focus:outline-none text-xl"
          />
          <div className="absolute inset-y-0 left-3 flex items-center">
            <Search className="w-5 h-5 text-gray-400" />
          </div>
        </div>
        {suggestions.length > 0 && (
          <ul className="absolute top-14 left-0 max-w-96 max-h-40 overflow-y-auto border border-gray-300 bg-white z-50 rounded-2xl shadow-2xl p-4 text-xl">
            {suggestions.map((s, i) => (
              <li key={i} onClick={() => handleSelectSuggestion(s)} className="px-3 py-2 hover:bg-blue-100 cursor-pointer">
                {s.display_name}
              </li>
            ))}
          </ul>
        )}
        <aside className="absolute top-56 left-0 w-full md:w-80 lg:w-96 h-screen overflow-y-auto border-l border-gray-200 bg-gradient-to-b from-white via-blue-50 to-blue-100 p-5 rounded-2xl shadow-2xl space-y-5">
          <h4 className="text-2xl text-blue-800 font-semibold mb-2">Reports in View</h4>

          {reports.length > 0 ? (
            reports.map((r) => (
              <div
                key={r._id}
                onClick={() => handleReportClick(r)}
                className="cursor-pointer p-4 rounded-2xl border border-gray-200 bg-white/70 backdrop-blur-sm shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ease-in-out space-y-3"
              >
                <div className="flex items-start justify-between">
                  <h3 className="text-gray-800 font-semibold text-lg leading-tight">
                    {r.description}
                  </h3>
                  <span
                    className={`text-lg font-xl px-3 py-1 rounded-full
      ${r.status === "not assigned"
                        ? "bg-red-100 text-red-600"
                        : r.status === "assigned"
                          ? "bg-blue-100 text-blue-800"
                          : r.status === "in progress"
                            ? "bg-yellow-100 text-yellow-800"
                            : r.status === "resolved"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                      }`}
                  >
                    {r.status}
                  </span>
                </div>


                <div className="text-lg text-gray-600">
                  <span className="font-semibold text-blue-600">Category:</span> {r.category}
                </div>

                {r.media && r.media.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {r.media.map((img, idx) => (
                      <img
                        key={idx}
                        src={`http://localhost:5000${img}`}
                        alt={`report-${idx}`}
                        className="rounded-lg object-cover w-full h-32 border border-gray-200 hover:scale-105 transition-transform duration-300"
                      />
                    ))}
                  </div>
                )}

                <div className="pt-1">
                  <LikeButton reportId={r._id} initialLikes={r.likes} />
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center mt-10">No reports in this area</p>
          )}
        </aside>

      </div>
      <div className="flex flex-col h-screen rounded-2xl shadow-2xl overflow-hidden">
        <MapView center={center} reports={reports} onBoundsChange={fetchReportsInBounds} />
      </div>
      {selectedReport && (
        <div
          className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-xl w-full shadow-2xl relative space-y-6  max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedReport(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-red-600 transition text-xs"
            >
              ✖
            </button>
            <div>
              <h2 className="text-3xl text-center font-bold text-blue-600 mb-4">
                Nearby staff for {category} report
              </h2>

              {staff.length === 0 ? (
                <p className="text-gray-600 text-center">No staff found nearby</p>
              ) : (
                <ul className="space-y-2">
                  {staff.map((s) => (
                    <li
                      key={s._id}
                      className="p-4 border rounded-md shadow bg-gray-50 space-y-2"
                    >
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-md text-gray-600">{s.email}</p>
                      <div className="flex space-x-4 justify-between items-center">
                        <p className="text-md"><span className="text-violet-800">Department : </span>{s.department}</p>
                        <button className="px-4 py-2 rounded-xl hover:border-2 hover:border-green-600 text-md bg-green-500 items-center text-white font-md" onClick={() => assignReport(selectedReport._id, s._id)}>Assign Work</button>
                      </div>

                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
