import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Car, MapPin, Clock, DollarSign, User, Star, Filter } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const RideHistory = () => {
  const { user } = useAuth();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadRides();
  }, []);

  const loadRides = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/rides');
      setRides(response.data);
    } catch (error) {
      console.error('Error loading rides:', error);
      toast.error('Failed to load ride history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredRides = rides.filter(ride => {
    const matchesFilter = filter === 'all' || ride.status === filter;
    const matchesSearch = searchTerm === '' || 
      ride.pickup.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ride.destination.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <div className="w-3 h-3 bg-green-500 rounded-full"></div>;
      case 'in-progress':
        return <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>;
      case 'cancelled':
        return <div className="w-3 h-3 bg-red-500 rounded-full"></div>;
      case 'pending':
        return <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>;
      case 'accepted':
        return <div className="w-3 h-3 bg-purple-500 rounded-full"></div>;
      default:
        return <div className="w-3 h-3 bg-gray-500 rounded-full"></div>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-secondary-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Ride History</h1>
          <p className="text-gray-600 mt-2">
            View all your {user.role === 'passenger' ? 'rides' : 'driving'} history.
          </p>
        </div>

        {/* Filters and Search */}
        <div className="card p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="search" className="label">
                Search rides
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-10 pr-3"
                  placeholder="Search by pickup or destination..."
                />
              </div>
            </div>

            <div>
              <label htmlFor="filter" className="label">
                Filter by status
              </label>
              <select
                id="filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="input"
              >
                <option value="all">All Rides</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Rides List */}
        {filteredRides.length === 0 ? (
          <div className="text-center py-12">
            <Car className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No rides found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {rides.length === 0 
                ? 'You haven\'t taken any rides yet.' 
                : 'No rides match your current filters.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRides.map((ride) => (
              <div key={ride._id} className="card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                        <Car className="h-6 w-6 text-primary-600" />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        {getStatusIcon(ride.status)}
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(ride.status)}`}>
                          {ride.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {formatDate(ride.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-600">
                      ${ride.price}
                    </p>
                    {ride.distance && (
                      <p className="text-sm text-gray-500">
                        {ride.distance.toFixed(1)} km
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div className="space-y-3">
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

                  <div className="space-y-3">
                    {user.role === 'passenger' && ride.driver && (
                      <div className="flex items-center space-x-3">
                        <User className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Driver</p>
                          <p className="text-sm text-gray-600">
                            {ride.driver.firstName} {ride.driver.lastName}
                          </p>
                        </div>
                      </div>
                    )}

                    {user.role === 'driver' && ride.passenger && (
                      <div className="flex items-center space-x-3">
                        <User className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Passenger</p>
                          <p className="text-sm text-gray-600">
                            {ride.passenger.firstName} {ride.passenger.lastName}
                          </p>
                        </div>
                      </div>
                    )}

                    {ride.scheduledTime && (
                      <div className="flex items-center space-x-3">
                        <Clock className="h-5 w-5 text-purple-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Scheduled</p>
                          <p className="text-sm text-gray-600">
                            {formatDate(ride.scheduledTime)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {ride.specialRequests && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-md">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Special requests:</span> {ride.specialRequests}
                    </p>
                  </div>
                )}

                {/* Ride Timeline */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Created: {formatDate(ride.createdAt)}</span>
                    {ride.actualPickupTime && (
                      <span>Picked up: {formatDate(ride.actualPickupTime)}</span>
                    )}
                    {ride.actualDropoffTime && (
                      <span>Completed: {formatDate(ride.actualDropoffTime)}</span>
                    )}
                  </div>
                </div>

                {/* Rating Section */}
                {ride.status === 'completed' && ride.rating && (
                  <div className="mt-4 p-3 bg-yellow-50 rounded-md">
                    <div className="flex items-center space-x-2">
                      <Star className="h-5 w-5 text-yellow-500 fill-current" />
                      <span className="text-sm font-medium text-gray-900">
                        {user.role === 'passenger' ? 'Driver Rating' : 'Passenger Rating'}:
                      </span>
                      <span className="text-sm text-gray-600">
                        {user.role === 'passenger' ? ride.rating.driverRating : ride.rating.passengerRating}/5
                      </span>
                    </div>
                    {ride.rating.driverComment && (
                      <p className="text-sm text-gray-600 mt-1">
                        "{user.role === 'passenger' ? ride.rating.driverComment : ride.rating.passengerComment}"
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Summary Stats */}
        {rides.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary-600">{rides.length}</p>
                <p className="text-sm text-gray-600">Total Rides</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {rides.filter(r => r.status === 'completed').length}
                </p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">
                  {rides.filter(r => r.status === 'pending').length}
                </p>
                <p className="text-sm text-gray-600">Pending</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">
                  {rides.filter(r => r.status === 'cancelled').length}
                </p>
                <p className="text-sm text-gray-600">Cancelled</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RideHistory;
