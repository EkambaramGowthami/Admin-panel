import User from "../models/User.js";

function getDistance(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function notifyNearbyStaff(report) {
  const staff = await User.find({ role: "staff", department: report.category });
  const nearby = staff.filter((user) => {
    const dist = getDistance(
      report.location.latitude,
      report.location.longitude,
      user.location.latitude,
      user.location.longitude
    );
    return dist <= 5; 
  });

  nearby.forEach((user) => {
    console.log(`Notify ${user.name} about new report in ${report.category}`);
  });
}

export default notifyNearbyStaff;

