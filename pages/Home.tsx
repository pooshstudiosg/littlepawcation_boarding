import React, { useEffect, useState, useRef } from 'react';
import { StorageService } from '../services/storage';
import { Booking, Dog } from '../types';
import { Link } from 'react-router-dom';
import { calculateAge } from '../constants';

const Home: React.FC = () => {
  const [activeBookings, setActiveBookings] = useState<{ booking: Booking; dog: Dog | undefined }[]>([]);
  const [stats, setStats] = useState({ totalDogs: 0, checkedIn: 0, upcoming: 0 });
  // Default to a paw logo if none uploaded
  const [logoUrl, setLogoUrl] = useState<string>(localStorage.getItem('app_logo') || 'https://cdn-icons-png.flaticon.com/512/3047/3047928.png');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dogs = StorageService.getDogs();
    const bookings = StorageService.getBookings();
    
    const today = new Date().toISOString().split('T')[0];

    // Find active check-ins (today is between start and end)
    const active = bookings.filter(b => b.startDate <= today && b.endDate >= today && b.status !== 'cancelled').map(b => ({
      booking: b,
      dog: dogs.find(d => d.id === b.dogId)
    }));

    const upcoming = bookings.filter(b => b.startDate > today && b.status !== 'cancelled').length;

    setActiveBookings(active);
    setStats({
      totalDogs: dogs.length,
      checkedIn: active.length,
      upcoming: upcoming
    });
  }, []);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setLogoUrl(result);
        localStorage.setItem('app_logo', result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-4 pb-20 space-y-6 bg-gray-50 min-h-screen">
      {/* Branding / Logo Section */}
      <div className="flex flex-col items-center justify-center pt-8 pb-4">
        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
          <img 
            src={logoUrl} 
            alt="Little Pawcation" 
            className="h-32 w-auto object-contain drop-shadow-sm hover:opacity-90 transition-opacity"
          />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="bg-black/50 text-white text-xs px-2 py-1 rounded">Change Logo</span>
          </div>
        </div>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
        <h1 className="text-2xl font-bold text-teal-700 mt-2 font-serif tracking-wide">Little Pawcation</h1>
        <p className="text-xs text-gray-400 font-medium tracking-wider uppercase mt-1">Boarding & Daycare</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-teal-600">{stats.checkedIn}</span>
          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">On Site</span>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-indigo-500">{stats.upcoming}</span>
          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Upcoming</span>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-orange-500">{stats.totalDogs}</span>
          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Guests</span>
        </div>
      </div>

      {/* Currently Boarding List */}
      <div>
        <div className="flex justify-between items-end mb-4 px-1">
          <h2 className="text-lg font-bold text-gray-800">Checked In</h2>
          <Link to="/calendar" className="text-teal-600 text-xs font-bold uppercase tracking-wide">View Calendar <i className="fas fa-arrow-right ml-1"></i></Link>
        </div>
        
        {activeBookings.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-sm">
             <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-home text-gray-300 text-2xl"></i>
             </div>
             <p className="text-gray-500 font-medium text-sm">No dogs currently checked in.</p>
             <Link to="/calendar" className="text-teal-600 text-xs font-bold mt-2 inline-block">Check Schedule</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {activeBookings.map((item) => {
               const startDate = new Date(item.booking.startDate);
               const endDate = new Date(item.booking.endDate);
               const today = new Date();
               // Calculate day number
               const diffTime = Math.abs(today.getTime() - startDate.getTime());
               const dayNum = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
               // Ensure at least Day 1 if checked in today
               const currentDay = dayNum === 0 ? 1 : dayNum;

               return (
                <Link to={`/dogs/${item.dog?.id}`} key={item.booking.id} className="block bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4 active:scale-98 transition-transform">
                  <div className="relative">
                    <img 
                        src={item.dog?.photoUrl} 
                        alt={item.dog?.name} 
                        className="w-16 h-16 rounded-xl object-cover border border-gray-100 shadow-sm"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-teal-500 text-white text-[10px] px-1.5 py-0.5 rounded-md font-bold shadow-sm">
                        Day {currentDay}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-lg text-gray-800 truncate">{item.dog?.name}</h3>
                      <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-1 rounded-full">{item.dog?.breed}</span>
                    </div>
                    
                    <div className="mt-2 flex items-center text-xs text-gray-500 bg-gray-50 rounded-lg p-2 border border-gray-100">
                      <i className="far fa-calendar-alt text-teal-500 mr-2"></i>
                      <div className="flex flex-col leading-tight">
                         <span className="font-semibold text-gray-700">Until {endDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                         <span className="text-[10px]">{startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link to="/dogs/new" className="bg-teal-600 text-white p-4 rounded-xl shadow-lg shadow-teal-200/50 flex items-center justify-center space-x-2 active:bg-teal-700 transition-colors">
           <i className="fas fa-plus-circle text-lg"></i>
           <span className="font-bold text-sm">Add New Dog</span>
        </Link>
        <Link to="/calendar" className="bg-white text-teal-700 border border-teal-100 p-4 rounded-xl shadow-sm flex items-center justify-center space-x-2 active:bg-gray-50 transition-colors">
           <i className="fas fa-calendar-check text-lg"></i>
           <span className="font-bold text-sm">Calendar</span>
        </Link>
      </div>
    </div>
  );
};

export default Home;