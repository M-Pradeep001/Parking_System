import React from 'react';
import { Clock, MapPin } from 'lucide-react';
import { getVehicleTypeConfig } from '../config/vehicleTypes';

const EnhancedParkingSlot = ({ slot, onClick, isSelected, readOnly = false }) => {
  const isOccupied = slot.status === 'occupied';
  const vehicleConfig = isOccupied ? getVehicleTypeConfig(slot.vehicle_type) : null;
  
  const getParkingDuration = (assignedAt) => {
    if (!assignedAt) return '0h 0m';
    
    const now = new Date();
    const assigned = new Date(assignedAt);
    const diffMs = now - assigned;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 24) {
      const days = Math.floor(diffHours / 24);
      const hours = diffHours % 24;
      return `${days}d ${hours}h`;
    }
    
    return `${diffHours}h ${diffMinutes}m`;
  };

  const getLicensePlateDisplay = (licensePlate) => {
    if (!licensePlate) return 'N/A';
    return licensePlate.length > 8 ? licensePlate.substring(0, 8) + '...' : licensePlate;
  };

  if (isOccupied) {
    return (
      <div
        className={`
          relative w-[100px] h-[100px] rounded-lg ${!readOnly ? 'cursor-pointer' : 'cursor-default'}
          transition-all duration-200 transform ${!readOnly ? 'hover:scale-105' : ''}
          border-2 border-gray-300 shadow-lg overflow-hidden
          ${isSelected ? 'ring-4 ring-blue-400' : ''}
        `}
        onClick={() => !readOnly && onClick(slot)}
      >
        {/* Vehicle Image Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200">
          <img
            src={vehicleConfig.image}
            alt={vehicleConfig.label}
            className="w-full h-full object-cover opacity-80"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          {/* Fallback emoji if image fails */}
          <div className="hidden absolute inset-0 items-center justify-center text-4xl bg-gray-200">
            {vehicleConfig.emoji}
          </div>
        </div>

        {/* Slot Number */}
        <div className="absolute top-1 left-1 bg-black/70 text-white text-xs font-bold px-1 py-0.5 rounded">
          {slot.slot_number}
        </div>

        {/* Vehicle Type Badge */}
        <div className="absolute top-1 right-1 bg-white/90 text-gray-800 text-xs font-semibold px-1 py-0.5 rounded">
          {vehicleConfig.emoji}
        </div>

        {/* License Plate */}
        <div className="absolute bottom-2 left-1 right-1 bg-black/80 text-white text-xs font-bold text-center py-1 px-1 rounded truncate">
          {getLicensePlateDisplay(slot.license_plate)}
        </div>

        {/* Parking Duration */}
        <div className="absolute bottom-8 left-1 right-1 bg-white/90 text-gray-800 text-xs font-medium text-center py-1 px-1 rounded">
          <Clock className="inline w-3 h-3 mr-1" />
          {getParkingDuration(slot.assigned_at)}
        </div>

        {/* Hover Tooltip */}
        <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors duration-200 flex items-center justify-center">
          <div className="opacity-0 hover:opacity-100 transition-opacity duration-200 text-white text-center text-xs font-semibold">
            <div className="bg-black/80 px-2 py-1 rounded">
              <div className="font-bold">{vehicleConfig.label}</div>
              <div>{slot.vehicle_name || 'N/A'}</div>
              <div className="text-yellow-300">{slot.license_plate}</div>
              <div className="text-blue-300">{slot.parking_type}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Available slot
  return (
    <button
      type="button"
      onClick={() => !readOnly && onClick(slot)}
      disabled={readOnly}
      className={`
        w-[100px] h-[100px] rounded-lg
        flex items-center justify-center
        text-base font-bold
        ${readOnly ? 'cursor-default' : 'cursor-pointer'}
        transition-all duration-200
        transform ${!readOnly ? 'hover:scale-105' : ''}
        border-2 border-dashed border-gray-300
        bg-gray-50 ${!readOnly ? 'hover:bg-gray-100' : ''}
        text-gray-600 ${!readOnly ? 'hover:text-gray-800' : ''}
        shadow-sm
        ${isSelected && !readOnly ? 'ring-4 ring-green-400 bg-green-50' : ''}
      `}
      aria-label={`Parking slot ${slot.slot_number} - Available`}
    >
      <div className="text-center">
        <div className="text-2xl text-gray-400 mb-1">🚗</div>
        <div className="text-sm font-semibold">{slot.slot_number}</div>
        <div className="text-xs text-gray-500">Available</div>
      </div>
    </button>
  );
};

export default EnhancedParkingSlot;
