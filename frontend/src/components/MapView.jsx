
import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl, iconUrl, shadowUrl });

function MapEvents({ onBoundsChange }) {
  useMapEvents({
    moveend: (map) => onBoundsChange(map.target.getBounds()),
    zoomend: (map) => onBoundsChange(map.target.getBounds()),
  });
  return null;
}

function Recenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 14);
    }
  }, [center, map]);
  return null;
}

export default function MapView({ center, reports, onBoundsChange, staffList }) {
  return (
    <MapContainer center={center} zoom={14} style={{ height: "100%", width: "100%" }} className="rounded-xl shadow-xl">
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />

      {Array.isArray(reports) &&
        reports.map((r) => (
          <Marker
            key={r._id}
            position={[r.geoLocation.coordinates[1], r.geoLocation.coordinates[0]]}
          >
            <Popup>
              <strong>{r.issueType}</strong>
              <div>{r.description}</div>
              <div>Status: {r.status}</div>
            </Popup>
          </Marker>
        ))}
      {Array.isArray(staffList) &&
        staffList.map((staff) => (
          <Marker
            key={staff._id}
            position={[staff.geoLocation.coordinates[1], staff.geoLocation.coordinates[0]]}
          >
            <Popup>
              <strong>{staff.name || staff.email}</strong>
              <div>Department: {staff.department}</div>
            </Popup>
          </Marker>
        ))}


      <MapEvents onBoundsChange={onBoundsChange} />
      <Recenter center={center} />
    </MapContainer>
  );
}
