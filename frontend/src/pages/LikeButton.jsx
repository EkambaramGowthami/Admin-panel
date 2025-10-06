import React, { useState } from "react";
import axios from "axios";

export default function LikeButton({ reportId, initialLikes }) {
  const [likes, setLikes] = useState(initialLikes || 0);
  const [liked, setLiked] = useState(false);

  const handleLike = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `http://localhost:5000/api/reports/${reportId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setLikes(res.data.likes);
      setLiked(true);
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "Error liking report");
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={liked}
      className={`flex items-center space-x-2 px-3 py-1 rounded-full transition duration-300 ${
        liked
          ? "bg-red-500 text-white cursor-not-allowed"
          : "bg-gray-200 hover:bg-red-100 text-gray-700"
      }`}
    >
      <span className="text-lg">{liked ? "❤️" : "🤍"}</span>
      <span>{likes}</span>
    </button>
  );
}
