import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import LikeButton from "./LikeButton";

export default function AssignReport() {
  const { category, id } = useParams();
  const [staff, setStaff] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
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

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`http://localhost:5000/api/reports/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log(res.data);
        setReport(res.data);
      } catch (err) {
        console.error("Error fetching report:", err.response?.data || err.message);
      }
    };
    fetchReport();
  }, [id]);

  if (!report) return <div>Loading...</div>;

  return (
    <div className="flex p-4">
      <div className="p-6 shadow-2xl rounded-2xl">
        <div className="w-64 flex items-start justify-between">
          <h3 className="text-gray-800 font-semibold text-lg">
            {report.description}
          </h3>
          <span
            className={`text-md font-semibold px-3 py-1 rounded-full ${report.status === "Pending"
              ? "bg-yellow-100 text-yellow-800"
              : report.status === "Resolved"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
              }`}
          >
            {report.status}
          </span>
        </div>

        <div className="text-lg text-gray-600 mb-6 mt-6">
          <span className="font-semibold text-blue-600">Category:</span> {report.category}
        </div>

        {report.media && report.media.length > 0 && (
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
          <LikeButton reportId={report._id} initialLikes={report.likes} />
        </div>
      </div>

      <div className="p-4">
        <h2 className="text-lg font-bold text-blue-600">
          Nearby staff for {category} report
        </h2>

        {staff.length === 0 ? (
          <p className="text-gray-600">No staff found nearby</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {staff.map((s) => (
              <li
                key={s._id}
                className="p-4 border rounded-md shadow-2xl bg-gray-50"
              >
                <p className="font-semibold">{s.name}</p>
                <p className="text-sm text-gray-600">{s.email}</p>
                <p className="text-sm">Dept: {s.department}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
