import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import type { Venue } from "@/data/venues";

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface VenueMapProps {
  venues: Venue[];
  onBook: (venue: Venue) => void;
  onDetail: (venue: Venue) => void;
}

const VenueMap = ({ venues, onBook, onDetail }: VenueMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([41.31, 64.58], 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;

    // Remove old cluster group
    if (clusterRef.current) {
      map.removeLayer(clusterRef.current);
    }

    // Create new cluster group
    const cluster = L.markerClusterGroup({
      maxClusterRadius: 50,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
    });

    venues.forEach((venue) => {
      const marker = L.marker([venue.coordinates.lat, venue.coordinates.lng]);
      const popupContent = document.createElement("div");
      popupContent.innerHTML = `
        <div style="min-width:200px">
          <h3 style="font-weight:600;font-size:13px;margin:0 0 6px">${venue.title}</h3>
          <div style="font-size:11px;color:#666;margin-bottom:4px">
            📍 ${venue.location} &nbsp; ⭐ ${venue.rating} &nbsp; 👥 ${venue.capacity}
          </div>
          <p style="font-size:12px;font-weight:600;color:#3b82f6;margin:4px 0 8px">${venue.pricePerDay}</p>
          <div style="display:flex;gap:6px">
            <button class="venue-detail-btn" style="font-size:11px;padding:4px 10px;border-radius:4px;background:#3b82f6;color:#fff;border:none;cursor:pointer">Batafsil</button>
            <button class="venue-book-btn" style="font-size:11px;padding:4px 10px;border-radius:4px;background:#e5e7eb;color:#333;border:none;cursor:pointer">Band qilish</button>
          </div>
        </div>
      `;
      popupContent.querySelector(".venue-detail-btn")?.addEventListener("click", () => onDetail(venue));
      popupContent.querySelector(".venue-book-btn")?.addEventListener("click", () => onBook(venue));
      marker.bindPopup(popupContent);
      cluster.addLayer(marker);
    });

    map.addLayer(cluster);
    clusterRef.current = cluster;

    return () => {};
  }, [venues, onBook, onDetail]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={mapRef}
      className="rounded-xl overflow-hidden border border-border h-[500px] z-0"
    />
  );
};

export default VenueMap;
