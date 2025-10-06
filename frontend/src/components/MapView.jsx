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
function Recenter({ center }){
  const map = useMap();
  useEffect(()=>{
    if(center){
      map.flyTo(center,13);
    }

  },[center,map]);
  return null;
 
}
export default function MapView({ center, reports, onBoundsChange }) {
  return (
    <MapContainer center={center} zoom={13} style={{ height: "500px", width: "100%" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />

      {Array.isArray(reports) &&
        reports.map((r) => (
          <Marker
            key={r._id}
            position={[r.location.coordinates[1], r.location.coordinates[0]]}
          >
            <Popup>
              <strong>{r.title}</strong>
              <div>{r.description}</div>
              <div>Status: {r.status}</div>
              <div>Category: {r.category}</div>
            </Popup>
          </Marker>
        ))}

      <MapEvents onBoundsChange={onBoundsChange} />
      <Recenter center={center} />
    </MapContainer>
  );
}
