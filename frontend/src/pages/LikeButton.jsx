import React, { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

export default function LikeButton({ reportId, initialLikes }) {
  const [likes, setLikes] = useState(initialLikes || 0);
  const [liked, setLiked] = useState(false);
  const [animating, setAnimating] = useState(false);

  const handleLike = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `http://localhost:5000/api/reports/${reportId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Toggle like status
      if (liked) {
        setLikes((prev) => prev - 1);
      } else {
        setLikes((prev) => prev + 1);
      }

      setLiked(!liked);
      setAnimating(true);

      // stop animation after short delay
      setTimeout(() => setAnimating(false), 300);
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "Error liking report");
    }
  };

  return (
    <button
      onClick={handleLike}
      className="flex items-center space-x-2 bg-transparent border-none focus:outline-none"
    >
      <motion.span
        animate={animating ? { scale: [1, 1.4, 1] } : {}}
        transition={{ duration: 0.3 }}
        className={`text-2xl ${
          liked ? "text-red-500" : "text-gray-500 hover:text-red-400"
        }`}
      >
        {liked ? "❤️" : "🤍"}
      </motion.span>
      <span className="text-gray-700 text-lg">{likes}</span>
    </button>
  );
}
