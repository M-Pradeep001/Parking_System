import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { getVehicleTypeOptions } from '../config/vehicleTypes';

const EnhancedVehicleAssignmentDialog = ({ 
  isOpen, 
  onClose, 
  slot, 
  vehicles, 
  residents, 
  onSubmit 
}) => {
  // If only one resident is passed, auto-fill and lock the resident selection
  const isSingleResident = residents && residents.length === 1;
  const autoResidentId = isSingleResident ? residents[0]?.resident_id : '';

  const [formData, setFormData] = useState({
    vehicle_id: '',
    parking_type: 'monthly',
    vehicle_type: 'car',
    license_plate: '',
    vehicle_name: '',
    model: '',
    resident_id: autoResidentId
  });
  const [isNewVehicle, setIsNewVehicle] = useState(false);

  const vehicleTypeOptions = getVehicleTypeOptions();

  // Reset form when dialog opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        vehicle_id: '',
        parking_type: 'monthly',
        vehicle_type: 'car',
        license_plate: '',
        vehicle_name: '',
        model: '',
        resident_id: autoResidentId
      });
      setIsNewVehicle(false);
    }
  }, [isOpen, autoResidentId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (typeof onSubmit !== 'function') {
      console.error('onSubmit is not a function — check parent component');
      return;
    }

    if (isNewVehicle) {
      // Validate required new vehicle fields
      if (!formData.license_plate || !formData.vehicle_name || !formData.model) {
        alert('Please fill in all vehicle fields.');
        return;
      }
      const residentId = formData.resident_id || autoResidentId;
      if (!residentId) {
        alert('Please select a resident.');
        return;
      }
      onSubmit({
        slot_number: slot.slot_number,
        vehicle_data: {
          vehicle_number: formData.license_plate,
          vehicle_name: formData.vehicle_name,
          model: formData.model,
          resident_id: residentId,
          vehicle_type: formData.vehicle_type,
          license_plate: formData.license_plate
        },
        parking_type: formData.parking_type,
        is_new_vehicle: true
      });
    } else {
      if (!formData.vehicle_id) {
        alert('Please select a vehicle.');
        return;
      }
      // Assign existing vehicle
      onSubmit({
        slot_number: slot.slot_number,
        vehicle_id: formData.vehicle_id,
        parking_type: formData.parking_type,
        is_new_vehicle: false
      });
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      vehicle_id: '',
      parking_type: 'monthly',
      vehicle_type: 'car',
      license_plate: '',
      vehicle_name: '',
      model: '',
      resident_id: autoResidentId
    });
    setIsNewVehicle(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            🚗 Assign Parking Slot {slot?.slot_number}
          </DialogTitle>
          <DialogDescription>
            {isNewVehicle ? 'Create a new vehicle and assign to this slot' : 'Select an existing vehicle to assign'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Toggle between existing and new vehicle */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={!isNewVehicle ? "default" : "outline"}
              onClick={() => setIsNewVehicle(false)}
              className="flex-1"
            >
              Existing Vehicle
            </Button>
            <Button
              type="button"
              variant={isNewVehicle ? "default" : "outline"}
              onClick={() => setIsNewVehicle(true)}
              className="flex-1"
            >
              New Vehicle
            </Button>
          </div>

          {!isNewVehicle ? (
            /* Existing Vehicle Selection */
            <div className="space-y-4">
              <div>
                <Label>Select Vehicle</Label>
                <Select 
                  value={formData.vehicle_id} 
                  onValueChange={(value) => handleInputChange('vehicle_id', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    {(vehicles || []).map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        <div className="flex items-center gap-2">
                          <span>{vehicle.license_plate || vehicle.vehicle_number}</span>
                          <span className="text-gray-500">-</span>
                          <span>{vehicle.vehicle_name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            /* New Vehicle Creation */
            <div className="space-y-4">
              <div>
                <Label>Vehicle Type</Label>
                <Select 
                  value={formData.vehicle_type} 
                  onValueChange={(value) => handleInputChange('vehicle_type', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicleTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <span>{option.emoji}</span>
                          <span>{option.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>License Plate</Label>
                <Input
                  value={formData.license_plate}
                  onChange={(e) => handleInputChange('license_plate', e.target.value)}
                  placeholder="e.g., KA01AB1234"
                  required
                />
              </div>

              <div>
                <Label>Vehicle Name</Label>
                <Input
                  value={formData.vehicle_name}
                  onChange={(e) => handleInputChange('vehicle_name', e.target.value)}
                  placeholder="e.g., Honda City"
                  required
                />
              </div>

              <div>
                <Label>Model</Label>
                <Input
                  value={formData.model}
                  onChange={(e) => handleInputChange('model', e.target.value)}
                  placeholder="e.g., 2023"
                  required
                />
              </div>

              {/* Only show resident selector if multiple residents (admin mode) */}
              {!isSingleResident && (
                <div>
                  <Label>Resident</Label>
                  <Select 
                    value={formData.resident_id} 
                    onValueChange={(value) => handleInputChange('resident_id', value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select resident" />
                    </SelectTrigger>
                    <SelectContent>
                      {(residents || []).map((resident) => (
                        <SelectItem key={resident.resident_id} value={resident.resident_id}>
                          {resident.name} ({resident.resident_id})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {isSingleResident && (
                <div>
                  <Label>Resident</Label>
                  <Input value={`${residents[0]?.name} (${residents[0]?.resident_id})`} disabled className="bg-gray-50" />
                </div>
              )}
            </div>
          )}

          <div>
            <Label>Parking Type</Label>
            <Select 
              value={formData.parking_type} 
              onValueChange={(value) => handleInputChange('parking_type', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="hourly">Hourly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {isNewVehicle ? 'Create & Assign' : 'Assign Slot'}
            </Button>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedVehicleAssignmentDialog;
