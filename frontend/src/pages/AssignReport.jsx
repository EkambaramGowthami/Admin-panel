import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import LikeButton from "./LikeButton"; 

export default function AssignReport() {
  const { category,id } = useParams();
  const [staff,setStaff] = useState([]);
  const [report, setReport] = useState(null);
  const [loading,setLoading] = useState(false);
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
    <div className="flex">
      <div>
        <strong className="text-blue-600">{report.title}</strong>
        <div className="text-gray-700">{report.description}</div>
        <div className="text-sm text-gray-500">Status: {report.status}</div>
        <div className="text-sm text-gray-500">Category: {report.category}</div>

        {report.media && report.media.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {report.media.map((img, idx) => (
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
              className="p-2 border rounded-md shadow-sm bg-gray-50"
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
