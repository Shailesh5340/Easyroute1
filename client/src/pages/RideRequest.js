import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Car, MapPin, Clock, DollarSign, User, Star } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';

const GOOGLE_MAPS_API_KEY = 'AIzaSyAfxGg5GR3wiAt8TJIFY_1EfM12bGsUCLY';
const DEFAULT_CENTER = { lat: 28.6139, lng: 77.2090 }; // Example: New Delhi
const DEFAULT_ZOOM = 12;

const RideRequest = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [availableRides, setAvailableRides] = useState([]);
  const [formData, setFormData] = useState({
    pickup: '',
    destination: '',
    price: '',
    scheduledTime: '',
    specialRequests: ''
  });
  const [pickupPos, setPickupPos] = useState(DEFAULT_CENTER);
  const [destPos, setDestPos] = useState({ lat: 28.6200, lng: 77.2100 });
  const [mapLoaded, setMapLoaded] = useState(false);
  const geocoderRef = useRef(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: ['places']
  });

  

  useEffect(() => {
    if (user.role === 'driver') {
      loadAvailableRides();
    }
  }, [user.role]);

  const loadAvailableRides = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/rides/available');
      setAvailableRides(response.data);
    } catch (error) {
      console.error('Error loading available rides:', error);
      toast.error('Failed to load available rides');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.pickup || !formData.destination || !formData.price) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const rideData = {
        pickup: {
          address: formData.pickup,
          coordinates: [pickupPos.lng, pickupPos.lat]
        },
        destination: {
          address: formData.destination,
          coordinates: [destPos.lng, destPos.lat]
        },
        price: parseFloat(formData.price),
        scheduledTime: formData.scheduledTime || null,
        specialRequests: formData.specialRequests
      };
      await axios.post('/api/rides', rideData);
      toast.success('Ride request created successfully!');
      setFormData({
        pickup: '',
        destination: '',
        price: '',
        scheduledTime: '',
        specialRequests: ''
      });
    } catch (error) {
      console.error('Error creating ride:', error);
      toast.error('Failed to create ride request');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRide = async (rideId) => {
    try {
      await axios.put(`/api/rides/${rideId}/accept`);
      toast.success('Ride accepted successfully!');
      loadAvailableRides();
    } catch (error) {
      console.error('Error accepting ride:', error);
      toast.error('Failed to accept ride');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Geocode position to address
  const geocodeLatLng = useCallback((latlng, cb) => {
    if (!geocoderRef.current) return;
    geocoderRef.current.geocode({ location: latlng }, (results, status) => {
      if (status === 'OK' && results[0]) {
        cb(results[0].formatted_address);
      }
    });
  }, []);

  // When pickup marker is dragged
  const onPickupDragEnd = (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setPickupPos({ lat, lng });
    geocodeLatLng({ lat, lng }, (address) => {
      setFormData(prev => ({ ...prev, pickup: address }));
    });
  };

  // When destination marker is dragged
  const onDestDragEnd = (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setDestPos({ lat, lng });
    geocodeLatLng({ lat, lng }, (address) => {
      setFormData(prev => ({ ...prev, destination: address }));
    });
  };

  // GoogleMap onLoad handler
  const handleMapLoad = useCallback((mapInstance) => {
    if (window.google && window.google.maps && typeof window.google.maps.Geocoder === 'function') {
      geocoderRef.current = new window.google.maps.Geocoder();
      console.log('Geocoder created successfully');
    } else {
      console.error('window.google.maps.Geocoder is not available');
    }
    setMapLoaded(true);
  }, []);

  if (user.role === 'passenger') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-secondary-900 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Book a Ride</h1>
            <p className="text-gray-600 mt-2">
              Enter your pickup and destination details to request a ride.
            </p>
          </div>
          <div className="card p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="mb-6">
                {isLoaded ? (
                  <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '350px', borderRadius: '12px' }}
                  center={pickupPos}
                  zoom={DEFAULT_ZOOM}
                  onLoad={handleMapLoad}
                  >
                    <Marker
                      position={pickupPos}
                      draggable
                      onDragEnd={onPickupDragEnd}
                      label="P"
                    />
                    <Marker
                      position={destPos}
                      draggable
                      onDragEnd={onDestDragEnd}
                      label="D"
                    />
                  </GoogleMap>
                ) : (
                  <div className="text-center text-red-500">Google Maps API not loaded. Check your API key and network.</div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="pickup" className="label">
                    Pickup Location *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="pickup"
                      name="pickup"
                      value={formData.pickup}
                      onChange={handleChange}
                      className="input pl-10 pr-3"
                      placeholder="Enter pickup address"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="destination" className="label">
                    Destination *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="destination"
                      name="destination"
                      value={formData.destination}
                      onChange={handleChange}
                      className="input pl-10 pr-3"
                      placeholder="Enter destination address"
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="price" className="label">
                    Estimated Price ($) *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      className="input pl-10 pr-3"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="scheduledTime" className="label">
                    Scheduled Time (Optional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Clock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="datetime-local"
                      id="scheduledTime"
                      name="scheduledTime"
                      value={formData.scheduledTime}
                      onChange={handleChange}
                      className="input pl-10 pr-3"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label htmlFor="specialRequests" className="label">
                  Special Requests (Optional)
                </label>
                <textarea
                  id="specialRequests"
                  name="specialRequests"
                  value={formData.specialRequests}
                  onChange={handleChange}
                  rows={3}
                  className="input"
                  placeholder="Any special requests or instructions for your driver..."
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary px-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Request Ride'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Driver view - show available rides
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-secondary-900 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Available Rides</h1>
          <p className="text-gray-600 mt-2">
            Accept ride requests from passengers to start earning.
          </p>
        </div>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : availableRides.length === 0 ? (
          <div className="text-center py-12">
            <Car className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No rides available</h3>
            <p className="mt-1 text-sm text-gray-500">
              Check back later for new ride requests.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {availableRides.map((ride) => (
              <div key={ride._id} className="card p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {ride.passenger.firstName} {ride.passenger.lastName}
                      </p>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">
                          {ride.passenger.rating || 'No rating'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-primary-600">
                    ${ride.price}
                  </span>
                </div>
                <div className="space-y-3 mb-4">
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-5 w-5 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Pickup</p>
                      <p className="text-sm text-gray-600">{ride.pickup.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-5 w-5 text-red-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Destination</p>
                      <p className="text-sm text-gray-600">{ride.destination.address}</p>
                    </div>
                  </div>
                </div>
                {ride.specialRequests && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Special requests:</span> {ride.specialRequests}
                    </p>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">
                    {new Date(ride.createdAt).toLocaleString()}
                  </span>
                  <button
                    onClick={() => handleAcceptRide(ride._id)}
                    className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                  >
                    Accept Ride
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RideRequest;
