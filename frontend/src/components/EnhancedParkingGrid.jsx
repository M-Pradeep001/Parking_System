import React from 'react';
import EnhancedParkingSlot from './EnhancedParkingSlot';

const EnhancedParkingGrid = ({ slots, onSlotClick, selectedSlot, readOnly = false }) => {
  const occupiedSlots = slots.filter(slot => slot.status === 'occupied');
  const availableSlots = slots.filter(slot => slot.status === 'available');

  return (
    <div className="space-y-6">
      {/* Grid Layout */}
      <div className="grid grid-cols-10 gap-x-[1px] gap-y-[4px] p-1 bg-gray-50 rounded-2xl shadow-lg">
        {slots.map((slot) => (
          <EnhancedParkingSlot
            key={slot.slot_number}
            slot={slot}
            onClick={onSlotClick}
            isSelected={selectedSlot?.slot_number === slot.slot_number}
            readOnly={readOnly}
          />
        ))}
      </div>

      {/* Legend and Stats */}
      <div className="flex flex-wrap items-center gap-6 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-50 border-2 border-dashed border-gray-300 rounded"></div>
          <span className="text-sm text-gray-600">Available ({availableSlots.length})</span>
        </div>
        
        {/* Vehicle Type Legend */}
        {occupiedSlots.length > 0 && (
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-600">Occupied by type:</span>
            {Array.from(new Set(occupiedSlots.map(slot => slot.vehicle_type))).map(vehicleType => {
              const count = occupiedSlots.filter(slot => slot.vehicle_type === vehicleType).length;
              return (
                <div key={vehicleType} className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-xs text-gray-600 capitalize">{vehicleType} ({count})</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{slots.length}</div>
          <div className="text-xs text-blue-600">Total Slots</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{availableSlots.length}</div>
          <div className="text-xs text-green-600">Available</div>
        </div>
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <div className="text-2xl font-bold text-red-600">{occupiedSlots.length}</div>
          <div className="text-xs text-red-600">Occupied</div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedParkingGrid;
