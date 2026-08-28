"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/* ─── Fix Leaflet default marker icon path issue in bundlers ─── */
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

/* ─── Constants ─── */
const WORKSHOP_LAT = 2.293692298870149;
const WORKSHOP_LNG = 98.88281618031777;
const ZOOM_LEVEL = 16;

/* ═══════════════════════════════════════════
   WORKSHOP MAP COMPONENT
   ═══════════════════════════════════════════ */
interface WorkshopMapProps {
  isModern: boolean;
}

export default function WorkshopMap({ isModern }: WorkshopMapProps) {
  return (
    <div
      className={`
        overflow-hidden rounded-2xl transition-all duration-300
        ${
          isModern
            ? "border border-primary/20 shadow-[0_0_30px_rgba(59,130,246,0.12)] hover:shadow-[0_0_40px_rgba(59,130,246,0.2)]"
            : "border-[3px] border-border shadow-md hover:shadow-lg"
        }
      `}
    >
      <MapContainer
        center={[WORKSHOP_LAT, WORKSHOP_LNG]}
        zoom={ZOOM_LEVEL}
        scrollWheelZoom={false}
        style={{ height: "400px", width: "100%", zIndex: 0 }}
        attributionControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[WORKSHOP_LAT, WORKSHOP_LNG]} icon={markerIcon}>
          <Popup>
            <div style={{ fontFamily: "inherit", minWidth: 200 }}>
              <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, color: "#1A1A1A" }}>
                🔧 Bengkel Bintang Uli Motor
              </p>
              <p style={{ fontSize: 13, color: "#555", lineHeight: 1.5, margin: 0 }}>
                Bengkel terpercaya untuk servis dan sparepart motor.
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
