import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'

const solarPinIcon = L.divIcon({
  className: 'solarwise-map-pin',
  html: `<div style="width:22px;height:22px;border-radius:9999px;background:#0F5A36;border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(15,61,38,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:6px;height:6px;border-radius:9999px;background:#E7F3EB;"></div></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

function MapController({
  latitude,
  longitude,
  onSelectCoordinates,
}: {
  latitude: number
  longitude: number
  onSelectCoordinates: (lat: number, lng: number) => void
}) {
  const map = useMap()

  useEffect(() => {
    map.flyTo([latitude, longitude], map.getZoom(), { duration: 0.5 })
  }, [latitude, longitude, map])

  useMapEvents({
    click(event) {
      onSelectCoordinates(
        Number(event.latlng.lat.toFixed(4)),
        Number(event.latlng.lng.toFixed(4))
      )
    },
  })

  return null
}

interface LeafletLocationMapProps {
  latitude: number
  longitude: number
  onSelectCoordinates: (lat: number, lng: number) => void
}

export function LeafletLocationMap({
  latitude,
  longitude,
  onSelectCoordinates,
}: LeafletLocationMapProps) {
  return (
    <div className="relative h-[320px] sm:h-[400px] w-full overflow-hidden rounded-xl border border-[#122019]/12">
      <MapContainer
        center={[latitude, longitude]}
        zoom={13}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[latitude, longitude]} icon={solarPinIcon} />
        <MapController
          latitude={latitude}
          longitude={longitude}
          onSelectCoordinates={onSelectCoordinates}
        />
      </MapContainer>
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-lg border border-[#122019]/12 bg-white/95 px-3 py-1.5 text-xs text-[#122019] font-mono-num shadow-sm">
        {latitude.toFixed(4)}° N, {longitude.toFixed(4)}° E
      </div>
    </div>
  )
}
