import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';



import './App.css';

// Import UI components
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';

// Import Enhanced Components
import EnhancedParkingGrid from './components/EnhancedParkingGrid';
import EnhancedVehicleAssignmentDialog from './components/EnhancedVehicleAssignmentDialog';
import EnhancedDashboardStats from './components/EnhancedDashboardStats';
import { getVehicleTypeConfig } from './config/vehicleTypes';

// Icons
import { Car, Users, MapPin, BarChart3, LogOut, Shield, User, Plus, Search, CreditCard, Receipt, IndianRupee, CheckCircle, XCircle, Clock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = React.createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    const userId = localStorage.getItem('userId');
    const residentId = localStorage.getItem('residentId');
    if (token && userType && userId) {
      setUser({ token, userType, userId, residentId });
    }
    setLoading(false);
  }, []);

  const login = (token, userType, userId, residentId = null) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userType', userType);
    localStorage.setItem('userId', userId);
    if (residentId) {
      localStorage.setItem('residentId', residentId);
    }
    setUser({ token, userType, userId, residentId });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userId');
    localStorage.removeItem('residentId');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Protected Route Component
const ProtectedRoute = ({ children, requiredUserType }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (requiredUserType && user.userType !== requiredUserType) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Login Component
const LoginPage = () => {
  const [activeTab, setActiveTab] = useState('admin');
  const [loading, setLoading] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');

    try {
      const response = await axios.post(`${API}/auth/admin/login`, {
        username,
        password
      });
      const { access_token, user_type, user_id } = response.data;
      login(access_token, user_type, user_id);
      toast.success('Admin login successful!');
      navigate('/admin');
    } catch (error) {
      toast.error('Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleResidentLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const resident_id = formData.get('resident_id');
    const pin = formData.get('pin');

    try {
      const response = await axios.post(`${API}/auth/resident/login`, {
        resident_id,
        pin
      });
      const { access_token, user_type, user_id, resident_id: residentId } = response.data;
      login(access_token, user_type, user_id, residentId);
      toast.success('Resident login successful!');
      navigate('/resident');
    } catch (error) {
      console.error('Resident login error:', error.response?.data || error.message);
      const errorMessage = error.response?.data?.detail || error.response?.data?.message || 'Invalid resident ID or PIN';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResidentSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const signupData = {
      name: formData.get('name'),
      floor_no: parseInt(formData.get('floor_no')),
      door_no: formData.get('door_no'),
      contact: formData.get('contact'),
      email: formData.get('email'),
      aadhar: formData.get('aadhar'),
      pin: formData.get('pin')
    };

    try {
      const response = await axios.post(`${API}/auth/resident/signup`, signupData);
      toast.success(`Registration successful! Your Resident ID is: ${response.data.resident_id}`);
      setShowSignup(false);
      setActiveTab('resident');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
       {/* Background */}
  <div className="fixed inset-0 z-0">
    <img
      src="/LOGIN.PNG"
      alt="Login Background"
      className="w-full h-full object-cover filter blur-md opacity-99"
    />
    <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 to-purple-900/30"></div>
  </div>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <Car className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ParkMate</h1>
          <p className="text-gray-600">Smart Parking Management System</p>
        </div>

        <Card className="backdrop-blur-lg bg-white/80 border-0 shadow-xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-semibold text-center">
              {showSignup ? 'Create Account' : 'Sign In'}
            </CardTitle>
            <CardDescription className="text-center">
              {showSignup ? 'Register as a new resident' : 'Choose your login type'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {showSignup ? (
              <form onSubmit={handleResidentSignup} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" name="name" required className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="contact">Contact</Label>
                    <Input id="contact" name="contact" required className="mt-1" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required className="mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="floor_no">Floor No</Label>
                    <Input id="floor_no" name="floor_no" type="number" required className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="door_no">Door No</Label>
                    <Input id="door_no" name="door_no" required className="mt-1" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="aadhar">Aadhar Number</Label>
                  <Input id="aadhar" name="aadhar" maxLength="12" required className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="signup-pin">PIN (4 digits)</Label>
                  <Input id="signup-pin" name="pin" type="password" maxLength="4" required className="mt-1" />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowSignup(false)}
                >
                  Back to Login
                </Button>
              </form>
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid grid-cols-2 w-full mb-6">
                  <TabsTrigger value="admin" className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Admin
                  </TabsTrigger>
                  <TabsTrigger value="resident" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Resident
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="admin">
                  <form onSubmit={handleAdminLogin} className="space-y-4">
                    <div>
                      <Label htmlFor="username">Username</Label>
                      <Input 
                        id="username" 
                        name="username" 
                        type="text" 
                        placeholder="Enter username"
                        required 
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="admin-password">Password</Label>
                      <Input 
                        id="admin-password" 
                        name="password" 
                        type="password" 
                        placeholder="Enter password"
                        required 
                        className="mt-1"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Signing in...' : 'Sign In as Admin'}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="resident">
                  <form onSubmit={handleResidentLogin} className="space-y-4">
                    <div>
                      <Label htmlFor="resident_id">Resident ID</Label>
                      <Input 
                        id="resident_id" 
                        name="resident_id" 
                        type="text" 
                        placeholder="e.g., R123456"
                        required 
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="resident-pin">PIN</Label>
                      <Input 
                        id="resident-pin" 
                        name="pin" 
                        type="password" 
                        placeholder="Enter your PIN"
                        required 
                        className="mt-1"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Signing in...' : 'Sign In as Resident'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => setShowSignup(true)}
                    >
                      New Resident? Create Account
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            )}

            {!showSignup && (
              <div className="mt-6 text-sm text-gray-500 text-center">
                <p>Demo Credentials:</p>
                <p><strong>Admin:</strong> username: admin, password: admin123</p>
                <p><strong>Resident:</strong> Resident ID: R001, PIN: 1212</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Admin Dashboard Component (simplified for now)
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [slots, setSlots] = useState([]);
  const [residents, setResidents] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showAddResident, setShowAddResident] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const axiosConfig = {
    headers: { Authorization: `Bearer ${user.token}` }
  };

  useEffect(() => {
    fetchDashboardStats();
    fetchParkingSlots();
    fetchResidents();
    fetchVehicles();
    fetchBills();
    fetchPayments();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`, axiosConfig);
      setStats(response.data);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to fetch dashboard stats');
    }
  };

  const fetchParkingSlots = async () => {
    try {
      const response = await axios.get(`${API}/parking-slots`, axiosConfig);
      setSlots(response.data);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to fetch parking slots');
    }
  };

  const fetchResidents = async () => {
    try {
      const response = await axios.get(`${API}/residents`, axiosConfig);
      setResidents(response.data);
    } catch (error) {
       if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to fetch residents');
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await axios.get(`${API}/vehicles`, axiosConfig);
      setVehicles(response.data);
    } catch (error) {
       if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to fetch vehicles');
    }
  };

  const fetchBills = async () => {
    try {
      const response = await axios.get(`${API}/bills`, axiosConfig);
      setBills(response.data);
    } catch (error) {
       if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to fetch bills');
    }
  };

  const fetchPayments = async () => {
    try {
      const response = await axios.get(`${API}/payments`, axiosConfig);
      setPayments(response.data);
    } catch (error) {
       if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to fetch payments');
    }
  };

  const handleSlotClick = (slot) => {
    setSelectedSlot(slot);
    if (slot.status === 'available') {
      setShowAssignDialog(true);
    }
  };

  const handleEnhancedAssignSlot = async (assignmentData) => {
    try {
      if (assignmentData.is_new_vehicle) {
        // First create the new vehicle
        const vehicleResponse = await axios.post(`${API}/vehicles`, assignmentData.vehicle_data, axiosConfig);
        const newVehicle = vehicleResponse.data;
        
        // Then assign the slot with the new vehicle
        await axios.post(`${API}/parking-slots/assign`, {
          slot_number: assignmentData.slot_number,
          vehicle_id: newVehicle.id,
          parking_type: assignmentData.parking_type
        }, axiosConfig);
        
        toast.success(`New vehicle created and slot ${assignmentData.slot_number} assigned successfully!`);
      } else {
        // Assign existing vehicle
        await axios.post(`${API}/parking-slots/assign`, {
          slot_number: assignmentData.slot_number,
          vehicle_id: assignmentData.vehicle_id,
          parking_type: assignmentData.parking_type
        }, axiosConfig);
        
        toast.success(`Slot ${assignmentData.slot_number} assigned successfully!`);
      }
      
      setShowAssignDialog(false);
      fetchParkingSlots();
      fetchDashboardStats();
      fetchVehicles();
    } catch (error) {
       if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to assign slot');
    }
  };

  const handleReleaseVehicle = async () => {
    try {
      await axios.post(`${API}/parking-slots/${selectedSlot.slot_number}/unassign`, {}, axiosConfig);
      toast.success(`Vehicle released from slot ${selectedSlot.slot_number} successfully!`);
      setSelectedSlot(null);
      fetchParkingSlots();
      fetchDashboardStats();
      fetchVehicles();
    } catch (error) {
       if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to release vehicle');
    }
  };

  const handleAddResident = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const residentData = {
      resident_id: formData.get('resident_id'),
      name: formData.get('name'),
      floor_no: parseInt(formData.get('floor_no')),
      door_no: formData.get('door_no'),
      contact: formData.get('contact'),
      email: formData.get('email'),
      aadhar: formData.get('aadhar'),
      pin: formData.get('pin')
    };

    try {
      await axios.post(`${API}/residents`, residentData, axiosConfig);
      toast.success('Resident added successfully!');
      setShowAddResident(false);
      fetchResidents();
      fetchDashboardStats();
    } catch (error) {
       if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error(error.response?.data?.detail || 'Failed to add resident');
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const vehicleData = {
      vehicle_number: formData.get('vehicle_number'),
      vehicle_name: formData.get('vehicle_name'),
      model: formData.get('model'),
      resident_id: formData.get('resident_id'),
      vehicle_type: formData.get('vehicle_type'),
      license_plate: formData.get('vehicle_number')
    };

    try {
      await axios.post(`${API}/vehicles`, vehicleData, axiosConfig);
      toast.success('Vehicle added successfully!');
      setShowAddVehicle(false);
      fetchVehicles();
    } catch (error) {
       if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to add vehicle');
    }
  };

  const handleGenerateMonthlyBills = async () => {
    try {
      const response = await axios.post(`${API}/bills/generate-monthly`, {}, axiosConfig);
      toast.success(response.data.message);
      fetchBills();
      fetchDashboardStats();
    } catch (error) {
       if (error.response && error.response.status === 401) {
        toast.error('Session expired. Please login again.');
        logout();
        return;
      }
      toast.error('Failed to generate monthly bills');
    }
  };

  const getPaymentStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
      failed: 'bg-red-100 text-red-800'
    };

    return (
      <Badge className={colors[status] || 'bg-gray-100 text-gray-800'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (!stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">ParkMate Admin</h1>
            </div>
            <Button variant="outline" onClick={logout} className="flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <EnhancedDashboardStats stats={stats} />

        <Tabs defaultValue="parking" className="space-y-6">
          <TabsList>
            <TabsTrigger value="parking">Parking Grid</TabsTrigger>
            <TabsTrigger value="residents">Residents</TabsTrigger>
            <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          <TabsContent value="parking">
            <Card>
              <CardHeader>
                <CardTitle>Parking Lot Overview</CardTitle>
                <CardDescription>
                  Enhanced parking grid with vehicle types, images, and detailed information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EnhancedParkingGrid 
                  slots={slots} 
                  onSlotClick={handleSlotClick} 
                  selectedSlot={selectedSlot}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="residents">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Residents Management</CardTitle>
                  <CardDescription>Manage parking lot residents</CardDescription>
                </div>
                <Dialog open={showAddResident} onOpenChange={setShowAddResident}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add Resident
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Resident</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddResident} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Resident ID</Label>
                          <Input name="resident_id" placeholder="e.g., R001" required />
                        </div>
                        <div>
                          <Label>Name</Label>
                          <Input name="name" placeholder="Full name" required />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Floor No</Label>
                          <Input name="floor_no" type="number" placeholder="e.g., 1" required />
                        </div>
                        <div>
                          <Label>Door No</Label>
                          <Input name="door_no" placeholder="e.g., 101" required />
                        </div>
                      </div>
                      <div>
                        <Label>Contact</Label>
                        <Input name="contact" placeholder="Phone number" required />
                      </div>
                      <div>
                        <Label>Email</Label>
                        <Input name="email" type="email" placeholder="Email address" required />
                      </div>
                      <div>
                        <Label>Aadhar</Label>
                        <Input name="aadhar" placeholder="Aadhar number" required />
                      </div>
                      <div>
                        <Label>PIN</Label>
                        <Input name="pin" type="password" placeholder="4-digit PIN" required />
                      </div>
                      <Button type="submit" className="w-full">Add Resident</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="bg-white space-y-4">
                  {residents.map((resident) => (
                    <div key={resident.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-semibold">{resident.name}</h3>
                        <p className="text-sm text-gray-600">
                          {resident.resident_id} • Floor {resident.floor_no}, Door {resident.door_no}
                        </p>
                        <p className="text-sm text-gray-600">{resident.contact}</p>
                      </div>
                      <Badge variant={resident.status === 'Current' ? 'default' : 'secondary'}>
                        {resident.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vehicles">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Vehicle Management</CardTitle>
                  <CardDescription>Manage resident vehicles</CardDescription>
                </div>
                <Dialog open={showAddVehicle} onOpenChange={setShowAddVehicle}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add Vehicle
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Vehicle</DialogTitle>
                    </DialogHeader>
                                      <form onSubmit={handleAddVehicle} className="space-y-4">
                    <div>
                      <Label>Vehicle Type</Label>
                      <Select name="vehicle_type" defaultValue="car" required>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="car">🚗 Car</SelectItem>
                          <SelectItem value="motorcycle">🏍️ Motorcycle/Bike</SelectItem>
                          <SelectItem value="truck">🚚 Truck</SelectItem>
                          <SelectItem value="van">🚐 Van</SelectItem>
                          <SelectItem value="bus">🚌 Bus</SelectItem>
                          <SelectItem value="scooter">🛵 Scooter</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>License Plate</Label>
                      <Input name="vehicle_number" placeholder="e.g., KA01AB1234" required />
                    </div>
                    <div>
                      <Label>Vehicle Name</Label>
                      <Input name="vehicle_name" placeholder="e.g., Honda City" required />
                    </div>
                    <div>
                      <Label>Model</Label>
                      <Input name="model" placeholder="e.g., 2023" required />
                    </div>
                    <div>
                      <Label>Resident</Label>
                      <Select name="resident_id" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select resident" />
                        </SelectTrigger>
                        <SelectContent>
                          {residents.map((resident) => (
                            <SelectItem key={resident.resident_id} value={resident.resident_id}>
                              {resident.name} ({resident.resident_id})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full">Add Vehicle</Button>
                  </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {vehicles.map((vehicle) => {
                    const vehicleConfig = getVehicleTypeConfig(vehicle.vehicle_type || 'car');
                    return (
                      <div key={vehicle.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{vehicleConfig.emoji}</div>
                          <div>
                            <h3 className="font-semibold">{vehicle.license_plate || vehicle.vehicle_number}</h3>
                            <p className="text-sm text-gray-600">
                              {vehicle.vehicle_name} • {vehicle.model}
                            </p>
                            <p className="text-sm text-gray-600">
                              Owner: {vehicle.resident_id}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className={vehicleConfig.color}>
                          {vehicle.vehicle_type || 'car'}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing">
            <div className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Billing Management</CardTitle>
                    <CardDescription>Generate and manage monthly bills</CardDescription>
                  </div>
                  <Button onClick={handleGenerateMonthlyBills} className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Generate Monthly Bills
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {bills.map((bill) => (
                      <div key={bill.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h3 className="font-semibold">Bill #{bill.bill_number}</h3>
                          <p className="text-sm text-gray-600">
                            Resident: {bill.resident_id} • Month: {bill.month}
                          </p>
                          <p className="text-sm text-gray-600">
                            Amount: ₹{bill.total_amount} • Due: {new Date(bill.due_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {getPaymentStatusBadge(bill.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Records</CardTitle>
                  <CardDescription>View all payment transactions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {payments.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h3 className="font-semibold">Payment #{payment.payment_id}</h3>
                          <p className="text-sm text-gray-600">
                            Resident: {payment.resident_id} • Amount: ₹{payment.amount}
                          </p>
                          <p className="text-sm text-gray-600">
                            Mode: {payment.payment_mode} • TXN: {payment.transaction_id}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {payment.status === 'success' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                          <Badge variant={payment.status === 'success' ? 'default' : 'destructive'}>
                            {payment.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {showAssignDialog && (
        <EnhancedVehicleAssignmentDialog
          isOpen={showAssignDialog}
          onClose={() => setShowAssignDialog(false)}
          slot={selectedSlot}
          vehicles={vehicles}
          residents={residents}
          onSubmit={handleEnhancedAssignSlot}
        />
      )}

      {selectedSlot && selectedSlot.status === 'occupied' && (
        <Dialog open={!!selectedSlot} onOpenChange={() => setSelectedSlot(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Parking Slot {selectedSlot.slot_number}</DialogTitle>
              <DialogDescription>Slot details and management</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <p><strong>Status:</strong> <Badge variant="destructive">Occupied</Badge></p>
                <p><strong>Vehicle:</strong> {selectedSlot.vehicle_name}</p>
                <p><strong>Resident:</strong> {selectedSlot.resident_id}</p>
                <p><strong>Type:</strong> {selectedSlot.vehicle_type}</p>
                <p><strong>Assigned:</strong> {new Date(selectedSlot.assigned_at).toLocaleString()}</p>
              </div>
              <div className="flex gap-3">
                <Button variant="destructive" onClick={handleReleaseVehicle} className="flex-1">
                  Release Vehicle
                </Button>
                <Button variant="outline" onClick={() => setSelectedSlot(null)}>
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

// Resident Dashboard Component (simplified for now)
const ResidentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [slots, setSlots] = useState([]);
  const [allSlots, setAllSlots] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [resident, setResident] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedBill, setSelectedBill] = useState(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const { user, logout } = useAuth();

  const axiosConfig = {
    headers: { Authorization: `Bearer ${user.token}` }
  };

  useEffect(() => {
    fetchResidentData();
    fetchParkingSlots();
    fetchAllParkingSlots();
    fetchVehicles();
    fetchBills();
    fetchPayments();
  }, []);

  const fetchResidentData = async () => {
    try {
      const response = await axios.get(`${API}/residents/${user.residentId}`, axiosConfig);
      setResident(response.data);
    } catch (error) {
      toast.error('Failed to fetch resident profile');
    }
  };

  const fetchParkingSlots = async () => {
    try {
      const response = await axios.get(`${API}/parking-slots`, axiosConfig);
      // Filter slots belonging to this resident
      const userSlots = response.data.filter(slot => slot.resident_id === user.residentId);
      setSlots(userSlots);
    } catch (error) {
      toast.error('Failed to fetch your parking slots');
    }
  };

  const fetchAllParkingSlots = async () => {
    try {
      const response = await axios.get(`${API}/parking-slots`, axiosConfig);
      setAllSlots(response.data);
    } catch (error) {
      toast.error('Failed to fetch all parking slots');
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await axios.get(`${API}/vehicles/resident/${user.residentId}`, axiosConfig);
      setVehicles(response.data);
    } catch (error) {
      toast.error('Failed to fetch your vehicles');
    }
  };

  const fetchBills = async () => {
    try {
      const response = await axios.get(`${API}/bills`, axiosConfig);
      setBills(response.data);
    } catch (error) {
      toast.error('Failed to fetch bills');
    }
  };

  const fetchPayments = async () => {
    try {
      const response = await axios.get(`${API}/payments`, axiosConfig);
      setPayments(response.data);
    } catch (error) {
      // In a real app, payments might be separate endpoints
      console.log('Payments fetch error - might not have endpoint yet');
    }
  };

  const handleSlotClick = (slot) => {
    setSelectedSlot(slot);
    if (slot.status === 'available') {
      setShowAssignDialog(true);
    }
  };

  const handleEnhancedAssignSlot = async (assignmentData) => {
    try {
      if (assignmentData.is_new_vehicle) {
        // First create the new vehicle
        const vehicleResponse = await axios.post(`${API}/vehicles`, {
          ...assignmentData.vehicle_data,
          resident_id: user.residentId
        }, axiosConfig);
        const newVehicle = vehicleResponse.data;
        
        // Then assign the slot
        await axios.post(`${API}/parking-slots/assign`, {
          slot_number: assignmentData.slot_number,
          vehicle_id: newVehicle.id,
          parking_type: assignmentData.parking_type
        }, axiosConfig);
        
        toast.success(`Vehicle created and slot ${assignmentData.slot_number} assigned successfully!`);
      } else {
        await axios.post(`${API}/parking-slots/assign`, {
          slot_number: assignmentData.slot_number,
          vehicle_id: assignmentData.vehicle_id,
          parking_type: assignmentData.parking_type
        }, axiosConfig);
        
        toast.success(`Slot ${assignmentData.slot_number} assigned successfully!`);
      }
      
      setShowAssignDialog(false);
      fetchParkingSlots();
      fetchAllParkingSlots();
      fetchVehicles();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to assign slot');
    }
  };


  const handlePaymentClick = (bill) => {
    setSelectedBill(bill);
    setShowPaymentModal(true);
  };

  if (!resident) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">ParkMate Resident</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 hidden md:inline">Welcome, {resident.name}</span>
              <Button variant="outline" onClick={logout} className="flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="parking" className="space-y-6">
          <TabsList>
            <TabsTrigger value="parking" className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              My Parking
            </TabsTrigger>
            <TabsTrigger value="parking-grid" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Parking Grid
            </TabsTrigger>
            <TabsTrigger value="billing" className="flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              Bills & Payments
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="parking">
            <Card>
              <CardHeader>
                <CardTitle>My Parking Slots</CardTitle>
                <CardDescription>View and manage your assigned parking spaces</CardDescription>
              </CardHeader>
              <CardContent>
                {slots.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed">
                    <Car className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium text-gray-900">No slots assigned</h3>
                    <p className="text-gray-500 max-w-sm mx-auto mt-2">
                      Go to the <strong>Parking Grid</strong> tab to assign yourself a parking space.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {slots.map((slot) => (
                      <Card key={slot.id} className="overflow-hidden border-2 border-blue-100">
                        <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
                          <span className="text-2xl font-bold">Slot {slot.slot_number}</span>
                          <Badge className="bg-white text-blue-600">Active</Badge>
                        </div>
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-center gap-3">
                            <Car className="w-5 h-5 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500 uppercase">Vehicle</p>
                              <p className="font-semibold">{slot.vehicle_name || 'Generic Vehicle'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <CreditCard className="w-5 h-5 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500 uppercase">License Plate</p>
                              <p className="font-semibold">{slot.license_plate || 'N/A'}</p>
                            </div>
                          </div>
                          <div className="pt-4 border-t">
                            <span className="text-sm text-gray-500">Assigned: {new Date(slot.assigned_at).toLocaleDateString()}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="parking-grid">
            <Card>
              <CardHeader>
                <CardTitle>Parking Lot Grid</CardTitle>
                <CardDescription>Select an available slot to assign your vehicle. Click on occupied slots for details.</CardDescription>
              </CardHeader>
              <CardContent>
                <EnhancedParkingGrid 
                  slots={allSlots} 
                  onSlotClick={handleSlotClick} 
                  selectedSlot={selectedSlot}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                <CardContent className="p-6">
                  <p className="text-blue-100 text-sm font-medium">Pending Amount</p>
                  <h3 className="text-3xl font-bold mt-1">₹{bills.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.total_amount, 0)}</h3>
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardContent className="p-6">
                  <p className="text-gray-500 text-sm font-medium">Total Bills</p>
                  <h3 className="text-3xl font-bold mt-1">{bills.length}</h3>
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardContent className="p-6">
                  <p className="text-gray-500 text-sm font-medium">Last Payment</p>
                  <h3 className="text-lg font-bold mt-1">
                    {payments.length > 0 
                      ? `₹${payments[0].amount} on ${new Date(payments[0].payment_date).toLocaleDateString()}` 
                      : 'No payments yet'}
                  </h3>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Billing History</CardTitle>
              </CardHeader>
              <CardContent>
                {bills.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No bills found</p>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {bills.map((bill) => (
                        <div key={bill.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-gray-900"># {bill.bill_number}</span>
                              <Badge className={bill.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                                {bill.status.toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-500">Period: {bill.month} • Due {new Date(bill.due_date).toLocaleDateString()}</p>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right">
                              <p className="text-xl font-bold text-gray-900">₹{bill.total_amount}</p>
                              <p className="text-xs text-gray-400">Incl. Tax</p>
                            </div>
                            {bill.status === 'pending' && (
                              <Button size="sm" onClick={() => handlePaymentClick(bill)}>Pay Now</Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Resident Profile</CardTitle>
                <CardDescription>Your account information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <Label className="text-gray-400 text-xs">RESIDENT ID</Label>
                      <p className="text-lg font-semibold">{resident.resident_id}</p>
                    </div>
                    <div>
                      <Label className="text-gray-400 text-xs">FULL NAME</Label>
                      <p className="text-lg font-semibold">{resident.name}</p>
                    </div>
                    <div>
                      <Label className="text-gray-400 text-xs">EMAIL ADDRESS</Label>
                      <p className="text-lg font-semibold">{resident.email}</p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <Label className="text-gray-400 text-xs">CONTACT NUMBER</Label>
                      <p className="text-lg font-semibold">{resident.contact}</p>
                    </div>
                    <div>
                      <Label className="text-gray-400 text-xs">LOCATION</Label>
                      <p className="text-lg font-semibold">Floor {resident.floor_no}, Flat {resident.door_no}</p>
                    </div>
                    <div>
                      <Label className="text-gray-400 text-xs">MEMBERSHIP STATUS</Label>
                      <div className="mt-1">
                        <Badge className="bg-green-500 capitalize">{resident.status}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {selectedSlot && (
        <EnhancedVehicleAssignmentDialog
          isOpen={showAssignDialog}
          onClose={() => setShowAssignDialog(false)}
          onSubmit={handleEnhancedAssignSlot}
          slot={selectedSlot}
          residents={[resident]}
          vehicles={vehicles}
        />
      )}

      {selectedBill && (
        <PaymentModal
          bill={selectedBill}
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          onPaymentSuccess={() => {
            fetchBills();
            fetchPayments();
          }}
        />
      )}
      <Toaster />
    </div>
  );
};


// Trigger rebuild to ensure onSubmit fix is active
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin" element={
              <ProtectedRoute requiredUserType="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/resident" element={
              <ProtectedRoute requiredUserType="resident">
                <ResidentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
          <Toaster />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

// Add missing PaymentModal component if not defined elsewhere in the file
// (Based on App_backup.js)
const PaymentModal = ({ bill, isOpen, onClose, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [paymentMode, setPaymentMode] = useState('card');
  const { user, logout } = useAuth(); // Added logout for 401 handling

  const axiosConfig = {
    headers: { Authorization: `Bearer ${user.token}` }
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/payments/process`, {
        bill_id: bill.id,
        payment_mode: paymentMode
      }, axiosConfig);

      if (response.data.status === 'success') {
        toast.success('Payment successful!');
        onPaymentSuccess(response.data);
        onClose();
      } else {
        toast.error('Payment failed. Please try again.');
      }
    } catch (error) {
       if (error.response && error.response.status === 401) {
          toast.error('Session expired. Please login again.');
          logout();
          return;
       }
      toast.error('Payment processing failed');
    } finally {
      setLoading(false);
    }
  };

  if (!bill) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment for Bill #{bill.bill_number}
          </DialogTitle>
          <DialogDescription>
            Complete your payment securely
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Amount:</span>
              <span className="font-semibold">₹{bill.amount}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Service Tax:</span>
              <span className="font-semibold">₹{bill.service_tax}</span>
            </div>
            <div className="border-t pt-2">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold">Total Amount:</span>
                <span className="text-lg font-bold text-green-600">₹{bill.total_amount}</span>
              </div>
            </div>
          </div>

          <div>
            <Label>Payment Mode</Label>
            <Select value={paymentMode} onValueChange={setPaymentMode}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="card">Credit/Debit Card</SelectItem>
                <SelectItem value="upi">UPI</SelectItem>
                <SelectItem value="wallet">Digital Wallet</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-700">
              <strong>Demo Payment:</strong> This is a simulated payment system. 
              Click "Pay Now" to process the mock transaction.
            </p>
          </div>

          <div className="flex gap-3">
            <Button onClick={handlePayment} disabled={loading} className="flex-1">
              {loading ? 'Processing...' : `Pay ₹${bill.total_amount}`}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default App;
