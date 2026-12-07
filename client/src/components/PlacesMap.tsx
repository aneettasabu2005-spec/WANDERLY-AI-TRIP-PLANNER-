import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import * as L from 'leaflet';
import { MapPin } from 'lucide-react';
import type { Coordinates } from '../types';
import { cn } from '../lib/format';

export interface MapPlace {
  name: string;
  description?: string;
  coordinates?: Coordinates;
  order?: number;
  category?: string;
  rating?: number;
}

function createMarkerIcon(label: string, hotel = false) {
  return L.divIcon({
    className: 'wanderly-marker',
    html: `<div class="marker-pin ${hotel ? 'hotel' : ''}"><span>${label}</span></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -30],
  });
}

function FitBounds({ points, center }: { points: Array<[number, number]>; center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    if (points.length === 1) {
      map.setView(points[0], 12);
    } else if (points.length > 1) {
      map.fitBounds(points, { padding: [44, 44], maxZoom: 13 });
    } else {
      map.setView(center, 12);
    }
  }, [map, points, center]);
  return null;
}

export function PlacesMap({
  places,
  center,
  height = '420px',
  showRoute = true,
  stayLabel,
  className,
}: {
  places: MapPlace[];
  center?: Coordinates | null;
  height?: string;
  showRoute?: boolean;
  stayLabel?: string;
  className?: string;
}) {
  const validPlaces = places.filter((place) => place.coordinates?.lat && place.coordinates?.lng);
  const mapCenter = useMemo<[number, number]>(() => {
    if (center?.lat && center?.lng) return [center.lat, center.lng];
    if (validPlaces[0]?.coordinates) return [validPlaces[0].coordinates.lat, validPlaces[0].coordinates.lng];
    return [20, 10];
  }, [center, validPlaces]);

  const points = useMemo(
    () =>
      validPlaces
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((place) => [place.coordinates!.lat, place.coordinates!.lng] as [number, number]),
    [validPlaces],
  );

  if (!validPlaces.length) {
    return (
      <div
        className={cn('grid place-items-center rounded-3xl border border-navy-100 bg-navy-50 text-center', className)}
        style={{ height }}
      >
        <div className="p-8">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white text-sky-500 shadow-soft">
            <MapPin size={22} />
          </span>
          <p className="mt-3 text-sm font-bold text-navy-800">Map coordinates unavailable</p>
          <p className="mt-1 text-xs text-navy-400">This destination will still have a full itinerary.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden rounded-3xl border border-white/60 shadow-soft', className)} style={{ height }}>
      <MapContainer
        center={mapCenter}
        zoom={12}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
        zoomControl
        attributionControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <FitBounds points={points} center={mapCenter} />
        {showRoute && points.length > 1 && (
          <Polyline
            positions={points}
            pathOptions={{ color: '#06bdf1', weight: 3, opacity: 0.75, dashArray: '8 10', lineCap: 'round' }}
          />
        )}
        {validPlaces.map((place, index) => (
          <Marker
            key={`${place.name}-${index}`}
            position={[place.coordinates!.lat, place.coordinates!.lng]}
            icon={createMarkerIcon(String(place.order || index + 1))}
          >
            <Popup>
              <strong style={{ color: '#071b2e', fontSize: 13 }}>{place.name}</strong>
              {place.category && (
                <span style={{ display: 'block', marginTop: 2, color: '#0284c7', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>
                  {place.category}
                </span>
              )}
              {place.description && <span style={{ display: 'block', marginTop: 6 }}>{place.description}</span>}
            </Popup>
          </Marker>
        ))}
        {stayLabel && center?.lat && center?.lng && (
          <Marker position={[center.lat, center.lng]} icon={createMarkerIcon('H', true)}>
            <Popup>
              <strong style={{ color: '#071b2e', fontSize: 13 }}>Your base</strong>
              <span style={{ display: 'block', marginTop: 4 }}>{stayLabel}</span>
            </Popup>
          </Marker>
        )}
      </MapContainer>
      <div className="map-overlay absolute inset-x-0 bottom-0 h-24" />
      <div className="pointer-events-none absolute left-4 top-4 z-[400] rounded-full border border-white/70 bg-white/90 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-navy-700 shadow-soft backdrop-blur-md">
        Interactive itinerary map
      </div>
    </div>
  );
}
