export const VEHICLE_TYPES = {
  car: {
    label: 'Car',
    emoji: '🚗',
    image: '/car.gif',
    color: 'bg-blue-500',
    hoverColor: 'hover:bg-blue-600'
  },
  motorcycle: {
    label: 'Motorcycle/Bike',
    emoji: '🏍️',
    image: '/motorcycle.png',
    color: 'bg-green-500',
    hoverColor: 'hover:bg-green-600'
  },
  truck: {
    label: 'Truck',
    emoji: '🚚',
    image: '/new-car.gif', // Using new-car.gif for trucks
    color: 'bg-orange-500',
    hoverColor: 'hover:bg-orange-600'
  },
  van: {
    label: 'Van',
    emoji: '🚐',
    image: '/convertible.gif', // Using convertible.gif for vans
    color: 'bg-purple-500',
    hoverColor: 'hover:bg-purple-600'
  },
  bus: {
    label: 'Bus',
    emoji: '🚌',
    image: '/convertible-car.gif', // Using convertible-car.gif for buses
    color: 'bg-red-500',
    hoverColor: 'hover:bg-red-600'
  },
  scooter: {
    label: 'Scooter',
    emoji: '🛵',
    image: '/scooter.png',
    color: 'bg-teal-500',
    hoverColor: 'hover:bg-teal-600'
  }
};

export const getVehicleTypeConfig = (type) => {
  return VEHICLE_TYPES[type] || VEHICLE_TYPES.car;
};

export const getVehicleTypeOptions = () => {
  return Object.entries(VEHICLE_TYPES).map(([value, config]) => ({
    value,
    label: `${config.emoji} ${config.label}`,
    ...config
  }));
};
