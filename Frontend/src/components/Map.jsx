import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, TrendingUp, Calendar, User } from 'lucide-react';

// Fix for default markers not showing
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Enhanced custom marker icons for different issue statuses
const createCustomIcon = (status) => {
  const colors = {
    open: '#ef4444', // red
    'in-progress': '#f59e0b', // amber
    resolved: '#10b981' // green
  };
  
  const statusIcons = {
    open: '!',
    'in-progress': '⚡',
    resolved: '✓'
  };
  
  return L.divIcon({
    html: `
      <div style="
        background: linear-gradient(135deg, ${colors[status] || colors.open}, ${colors[status] || colors.open}cc);
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.25);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 12px;
        position: relative;
      " class="pulse-marker">
        ${statusIcons[status] || statusIcons.open}
      </div>
      <style>
        .pulse-marker::after {
          content: '';
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: ${colors[status] || colors.open};
          opacity: 0.3;
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.3; }
          50% { transform: scale(1.5); opacity: 0.1; }
          100% { transform: scale(2); opacity: 0; }
        }
      </style>
    `,
    className: 'custom-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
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

  // Custom icon for selected location
  const selectedIcon = L.divIcon({
    html: `
      <div style="
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 14px;
        animation: bounce 1s infinite;
      ">
        📍
      </div>
      <style>
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
      </style>
    `,
    className: 'selected-location-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });

  return selectedLocation ? (
    <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={selectedIcon}>
      <Popup>
        <div className="text-center p-2">
          <MapPin className="w-6 h-6 mx-auto text-primary mb-2" />
          <p className="font-medium">Selected Location</p>
          <p className="text-sm text-muted-foreground">
            {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
          </p>
        </div>
      </Popup>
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
    <div className="relative group">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height, width: '100%' }}
        ref={mapRef}
        className="rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md"
      >
        {/* Modern tile layer with better contrast */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="map-tiles"
        />
        
        <RecenterMap center={center} />
        
        {/* Render issue markers with enhanced popups */}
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
              <Card className="w-72 border-0 shadow-lg">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-base">{issue.title}</h3>
                    <Badge 
                      variant={issue.status === 'open' ? 'destructive' : 
                              issue.status === 'in-progress' ? 'default' : 'secondary'}
                      className="ml-2 shrink-0"
                    >
                      {issue.status}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {issue.description.length > 100 
                      ? `${issue.description.substring(0, 100)}...` 
                      : issue.description}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-muted-foreground" />
                      <span className="capitalize">{issue.category}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="w-3 h-3 text-primary" />
                      <span>{issue.upvoteCount} upvotes</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <User className="w-3 h-3 text-muted-foreground" />
                      <span>{issue.reporter?.name || 'Anonymous'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-muted-foreground" />
                      <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  {onIssueClick && (
                    <button 
                      onClick={() => onIssueClick(issue)}
                      className="w-full mt-3 px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                      View Details
                    </button>
                  )}
                </CardContent>
              </Card>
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
      
      {/* Enhanced location selector instruction */}
      {showLocationSelector && (
        <div className="absolute top-4 left-4 z-[1000]">
          <Card className="shadow-lg">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2 text-sm">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="font-medium">Click on the map to select location</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Map legend for issue statuses */}
      {issues.length > 0 && (
        <div className="absolute bottom-4 right-4 z-[1000]">
          <Card className="shadow-lg">
            <CardContent className="p-3">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Issue Status</p>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-xs">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span>Open</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs">
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <span>In Progress</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span>Resolved</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Map;