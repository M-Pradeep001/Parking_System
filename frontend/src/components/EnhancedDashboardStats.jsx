import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Users, Car, MapPin, BarChart3, IndianRupee, TrendingUp, Clock } from 'lucide-react';
import { getVehicleTypeConfig } from '../config/vehicleTypes';

const EnhancedDashboardStats = ({ stats }) => {
  if (!stats) return null;

  const getVehicleTypeIcon = (type) => {
    const config = getVehicleTypeConfig(type);
    return config.emoji;
  };

  const getVehicleTypeColor = (type) => {
    const config = getVehicleTypeConfig(type);
    return config.color.replace('bg-', 'text-');
  };

  return (
    <div className="space-y-6">
      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Residents</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_residents}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Vehicles</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_vehicles}</p>
              </div>
              <Car className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Occupied Slots</p>
                <p className="text-2xl font-bold text-gray-900">{stats.occupied_slots}</p>
              </div>
              <MapPin className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Occupancy Rate</p>
                <p className="text-2xl font-bold text-gray-900">{stats.occupancy_rate}%</p>
              </div>
              <BarChart3 className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{stats.total_revenue}</p>
              </div>
              <IndianRupee className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vehicle Type Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="w-5 h-5" />
              Vehicle Type Distribution
            </CardTitle>
            <CardDescription>
              Breakdown of vehicles by type in the parking system
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats.vehicle_type_breakdown && stats.vehicle_type_breakdown.length > 0 ? (
              <div className="space-y-3">
                {stats.vehicle_type_breakdown.map((type) => (
                  <div key={type._id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getVehicleTypeIcon(type._id)}</span>
                      <div>
                        <p className="font-medium capitalize">{type._id}</p>
                        <p className="text-sm text-gray-500">
                          {type.count} vehicle{type.count !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className={getVehicleTypeColor(type._id)}>
                      {((type.count / stats.total_vehicles) * 100).toFixed(1)}%
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">No vehicle data available</p>
            )}
          </CardContent>
        </Card>

        {/* Occupied Slots by Vehicle Type */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Occupied Slots by Type
            </CardTitle>
            <CardDescription>
              Current parking occupancy by vehicle type
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats.occupied_by_type && stats.occupied_by_type.length > 0 ? (
              <div className="space-y-3">
                {stats.occupied_by_type.map((type) => (
                  <div key={type._id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getVehicleTypeIcon(type._id)}</span>
                      <div>
                        <p className="font-medium capitalize">{type._id}</p>
                        <p className="text-sm text-gray-500">
                          {type.count} slot{type.count !== 1 ? 's' : ''} occupied
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-orange-600">
                      {((type.count / stats.occupied_slots) * 100).toFixed(1)}%
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-4">No occupied slots data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Most Common Vehicle
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-4xl mb-2">
                {stats.most_common_vehicle_type ? 
                  getVehicleTypeIcon(stats.most_common_vehicle_type) : 
                  '🚗'
                }
              </div>
              <p className="text-lg font-semibold capitalize">
                {stats.most_common_vehicle_type || 'Car'}
              </p>
              <p className="text-sm text-gray-500">
                {stats.most_common_vehicle_count || 0} vehicles
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Billing Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Bills:</span>
                <span className="font-semibold">{stats.total_bills}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Paid:</span>
                <Badge className="bg-green-100 text-green-800">{stats.paid_bills}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Pending:</span>
                <Badge className="bg-yellow-100 text-yellow-800">{stats.pending_bills}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Parking Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Available:</span>
                <Badge className="bg-green-100 text-green-800">{stats.available_slots}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Occupied:</span>
                <Badge className="bg-red-100 text-red-800">{stats.occupied_slots}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Rate:</span>
                <span className="font-semibold text-blue-600">{stats.occupancy_rate}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EnhancedDashboardStats;
