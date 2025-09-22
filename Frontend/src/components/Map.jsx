import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix for default markers not showing
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons for different issue statuses
const createCustomIcon = (status) => {
  const colors = {
    open: '#ef4444', // red
    'in-progress': '#f59e0b', // amber
    resolved: '#10b981' // green
  };
  
  return L.divIcon({
    html: `
      <div style="
        background-color: ${colors[status] || colors.open};
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 1px 3px rgba(0,0,0,0.3);
      "></div>
    `,
    className: 'custom-marker',
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });
};

// Component to handle map clicks for location selection
const LocationSelector = ({ onLocationSelect, selectedLocation }) => {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect({
          lat: e.latlng.lat,
          lng: e.latlng.lng
        });
      }
    }
  });

  return selectedLocation ? (
    <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
      <Popup>Selected location</Popup>
    </Marker>
  ) : null;
};

// Component to recenter map when center prop changes
const RecenterMap = ({ center }) => {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  
  return null;
};

const Map = ({
  issues = [],
  center = [28.6139, 77.2090], // Default to Delhi
  zoom = 12,
  height = '400px',
  onIssueClick,
  onLocationSelect,
  selectedLocation,
  showLocationSelector = false
}) => {
  const mapRef = useRef();

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation && !selectedLocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          if (mapRef.current) {
            mapRef.current.setView([latitude, longitude], zoom);
          }
        },
        (error) => {
          console.warn('Unable to get current location:', error);
        }
      );
    }
  }, [zoom, selectedLocation]);

  return (
    <div className="relative">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height, width: '100%' }}
        ref={mapRef}
        className="rounded-lg border border-gray-300"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <RecenterMap center={center} />
        
        {/* Render issue markers */}
        {issues.map((issue) => (
          <Marker
            key={issue._id}
            position={[
              issue.location.coordinates[1], // latitude
              issue.location.coordinates[0]  // longitude
            ]}
            icon={createCustomIcon(issue.status)}
            eventHandlers={{
              click: () => onIssueClick && onIssueClick(issue)
            }}
          >
            <Popup>
              <div className="max-w-xs">
                <h3 className="font-semibold text-sm">{issue.title}</h3>
                <p className="text-xs text-gray-600 mt-1">{issue.description}</p>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className={`px-2 py-1 rounded-full text-white ${
                    issue.status === 'open' ? 'bg-red-500' :
                    issue.status === 'in-progress' ? 'bg-amber-500' :
                    'bg-green-500'
                  }`}>
                    {issue.status}
                  </span>
                  <span className="text-gray-500">
                    {issue.upvoteCount} upvotes
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Category: {issue.category}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
        
        {/* Location selector for reporting new issues */}
        {showLocationSelector && (
          <LocationSelector
            onLocationSelect={onLocationSelect}
            selectedLocation={selectedLocation}
          />
        )}
      </MapContainer>
      
      {showLocationSelector && (
        <div className="absolute top-2 left-2 bg-white p-2 rounded-lg shadow-lg text-sm z-[1000]">
          Click on the map to select location
        </div>
      )}
    </div>
  );
};

export default Map;