import React, { useState } from "react";
import axios from "axios";
import MapView from "../components/MapView";

export default function MapDashboard() {
    const [center, setCenter] = useState([14.3341002, 78.5387946]);
    const [reports, setReports] = useState([]);
    const [selectedIssue, setSelectedIssue] = useState(null);
    const [staffList, setStaffList] = useState([]);
    const [staffCenter, setStaffCenter] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);

    const handleBoundsChange = async (bounds) => {
        if (!bounds?.getWest) return;
        const bbox = [
            bounds.getWest(),
            bounds.getSouth(),
            bounds.getEast(),
            bounds.getNorth(),
        ].join(",");

        try {
            const res = await axios.get("http://localhost:3000/issues/bbox", {
                params: { bbox },
            });
            const fetchedReports = Array.isArray(res.data.reports)
                ? res.data.reports
                : [];
            setReports(fetchedReports);
        } catch (err) {
            console.error("Failed to fetch issues:", err);
            setReports([]);
        }
    };

    const handleIssueClick = async (issue) => {
        const res = await axios.get(`http://localhost:3000/staff/nearby/${issue.issueType}/${issue._id}`);
        const staffList = Array.isArray(res.data.staff) ? res.data.staff : [];
        setStaffList(staffList);
        console.log("Nearby staff:", staffList);
        setSelectedIssue(issue);

        if (staffList.length > 0) {
            const staff = staffList[0];
            const [lng, lat] = staff.geoLocation.coordinates;
            setStaffCenter([lat, lng]);
        } else {
            alert("No nearby staff found");
            setStaffCenter(null);
        }

    };

    const handleSearchChange = async (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        if (value.length < 3) {
            setSuggestions([]);
            return;
        }

        try {
            const res = await axios.get("https://nominatim.openstreetmap.org/search", {
                params: { q: value, format: "json", addressdetails: 1, limit: 5 },
            });
            setSuggestions(res.data);
        } catch (err) {
            console.error("Failed to fetch suggestions:", err);
            setSuggestions([]);
        }
    };
    const assignReport = async (reportId, staffId) => {
        try {
            const token = localStorage.getItem("token");

            const res = await axios.post(
                "http://localhost:3000/issues/assign",
                { reportId, staffId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            alert(res.data.message);
        } catch (err) {
            console.error("Assignment failed:", err.response?.data || err.message);
            alert("Failed to assign report. Please try again.");
        }
    };


    const handleSuggestionSelect = (s) => {
        const lat = parseFloat(s.lat);
        const lng = parseFloat(s.lon);
        setCenter([lat, lng]);
        setSearchQuery(s.display_name);
        setSuggestions([]);
        handleBoundsChange({
            getWest: () => lng - 0.05,
            getSouth: () => lat - 0.05,
            getEast: () => lng + 0.05,
            getNorth: () => lat + 0.05,
        });
    };

    return (
        <div className="flex flex-col md:flex-row h-screen bg-gradient-to-br from-blue-50 to-indigo-100 font-inter">

            <div className="w-full md:w-1/4 overflow-y-auto p-6 bg-white/80 backdrop-blur-md shadow-2xl border-r border-blue-100 rounded-tr-3xl rounded-br-3xl md:rounded-none">


                <div className="relative mb-8">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={handleSearchChange}
                        placeholder="Search city or area..."
                        className="w-full p-3 rounded-xl border border-gray-300 outline-none transition-all shadow-sm placeholder-gray-400"
                    />
                    {suggestions.length > 0 && (
                        <ul className="absolute top-12 left-0 w-full bg-white rounded-xl shadow-xl border border-gray-200 z-10 max-h-60 overflow-y-auto">
                            {suggestions.map((s, i) => (
                                <li
                                    key={i}
                                    onClick={() => handleSuggestionSelect(s)}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-200  cursor-pointer text-sm transition-all"
                                >
                                    {s.display_name}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>


                <h2 className="text-3xl font-bold mb-4 flex items-center gap-2 text-blue-500">
                    Issues in View
                </h2>

                <div className="flex flex-col gap-4">
                    {reports.map((r) => (
                        <div
                            key={r._id}
                            onClick={() => handleIssueClick(r)}
                            className="bg-white rounded-2xl border border-gray-200 shadow-md hover:shadow-xl hover:scale-105 transition-transform duration-300 cursor-pointer p-4 w-full"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <strong className="text-md text-black font-semibold">
                                    {r.issueType}
                                </strong>
                                <span
                                    className={`px-3 py-1 rounded-full text-sm font-semibold border ${r.status === "pending"
                                        ? "bg-yellow-100 text-yellow-700 border-yellow-800"
                                        : r.status === "assigned"
                                            ? "bg-blue-100 text-blue-700 border-blue-800"
                                            : "bg-green-100 text-green-700 border-green-800"
                                        }`}
                                >
                                    {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                                </span>
                            </div>

                            {r.image && (
                                <img
                                    src={r.image}
                                    alt="Issue"
                                    className="w-full h-36 object-cover rounded-xl mb-3 border border-gray-200"
                                />
                            )}

                            <p className="text-gray-700 text-md leading-relaxed mb-3">
                                {r.description}
                            </p>

                            <div className="flex items-center gap-2 text-gray-600 text-sm font-medium">
                                <span className="text-red-500 text-lg">❤️</span>
                                {Array.isArray(r.likes) ? r.likes.length : 0} {r.likes.length === 1 ? "Like" : "Likes"}
                            </div>
                        </div>
                    ))}
                </div>

            </div>
            {selectedIssue && (
                <div
                    className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4"
                    onClick={() => setSelectedIssue(null)}
                >
                    <div
                        className="bg-white rounded-2xl p-6 max-w-xl w-full shadow-2xl relative space-y-6 max-h-[80vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedIssue(null)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-red-600 transition text-xs"
                        >
                            ✖
                        </button>

                        <h2 className="text-3xl text-center font-bold text-blue-600 mb-4">
                            Nearby staff for {selectedIssue.issueType} issue
                        </h2>

                        {staffList.length === 0 ? (
                            <p className="text-gray-600 text-center">No staff found nearby</p>
                        ) : (
                            <ul className="space-y-2">
                                {staffList.map((s) => (
                                    <li
                                        key={s._id}
                                        className="p-4 border rounded-md shadow bg-gray-50 space-y-2"
                                    >
                                        <p className="font-3xl">{s.name || s.email}</p>
                                        <p className="text-md text-gray-600">{s.email}</p>
                                        <div className="flex space-x-4 justify-between items-center">
                                            <p className="text-md">
                                                <span className="text-violet-800">Department: </span>
                                                {s.department}
                                            </p>
                                            <button
                                                className="px-4 py-2 rounded-xl hover:border-2 hover:border-green-600 text-md bg-green-500 items-center text-white font-md"
                                                onClick={() => assignReport(selectedIssue._id, s._id)}
                                            >
                                                Assign Work
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}

            <div className="w-full md:w-3/4 relative">
                <MapView
                    center={staffCenter || center}
                    reports={Array.isArray(reports) ? reports : []}
                    staffList={staffList}
                    onBoundsChange={handleBoundsChange}
                />

                <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-md px-4 py-2 rounded-lg shadow-lg text-gray-700 text-sm font-medium">
                    Map View
                </div>
            </div>
        </div>
    );
}
