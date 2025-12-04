import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { Booking, Dog } from '../types';
import { Link } from 'react-router-dom';

const CalendarPage: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [googleUser, setGoogleUser] = useState<string | null>(localStorage.getItem('google_user_email'));
  
  useEffect(() => {
    setBookings(StorageService.getBookings());
    setDogs(StorageService.getDogs());
  }, []);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = [];
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Add empty slots for days before the 1st
    for (let i = 0; i < firstDay.getDay(); i++) {
        days.push(null);
    }
    
    // Add days
    for (let i = 1; i <= lastDay.getDate(); i++) {
        days.push(new Date(year, month, i));
    }
    return days;
  };

  const getBookingsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return bookings.filter(b => b.startDate <= dateStr && b.endDate >= dateStr && b.status !== 'cancelled').map(b => ({
      booking: b,
      dog: dogs.find(d => d.id === b.dogId)
    }));
  };

  const handleLogin = () => {
      // Simulate Google Login
      const email = prompt("Enter your Google Email to sync:", "owner@littlepawcation.com");
      if (email) {
          setGoogleUser(email);
          localStorage.setItem('google_user_email', email);
          handleSync();
      }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    await StorageService.syncWithGoogle();
    
    // Simulate pulling data
    setIsSyncing(false);
    alert(`Synced successfully with ${googleUser || 'Google Calendar'}!`);
  };

  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + offset)));
  };

  const days = getDaysInMonth(currentDate);
  const selectedDateBookings = getBookingsForDate(selectedDate);

  const isSameDate = (date1: Date, date2: Date) => {
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="p-4 bg-white sticky top-0 z-20 shadow-sm border-b border-gray-100">
        <div className="flex justify-between items-center mb-4">
             <h1 className="text-xl font-bold text-teal-800 font-serif">
                {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h1>
            <div className="flex space-x-2">
                <button onClick={() => changeMonth(-1)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-teal-50"><i className="fas fa-chevron-left"></i></button>
                <button onClick={() => changeMonth(1)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-teal-50"><i className="fas fa-chevron-right"></i></button>
            </div>
        </div>

        {/* Google Sync Button */}
        {!googleUser ? (
             <button 
                onClick={handleLogin}
                className="w-full bg-white border border-gray-300 text-gray-700 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center shadow-sm active:bg-gray-50 transition-colors"
             >
                <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" className="w-4 h-4 mr-2" alt="Google" />
                Login & Sync Calendar
             </button>
        ) : (
            <div className="flex items-center justify-between bg-blue-50 px-3 py-2 rounded-xl border border-blue-100">
                <div className="flex items-center text-blue-800 text-xs font-medium truncate mr-2">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" className="w-3 h-3 mr-1.5" alt="Google" />
                    {googleUser}
                </div>
                <button 
                    onClick={handleSync}
                    disabled={isSyncing}
                    className="text-blue-600 text-xs font-bold whitespace-nowrap bg-white px-2 py-1 rounded shadow-sm"
                >
                    {isSyncing ? <i className="fas fa-spinner fa-spin"></i> : <><i className="fas fa-sync-alt mr-1"></i> Sync</>}
                </button>
            </div>
        )}
      </div>

      {/* Calendar Grid */}
      <div className="p-2 bg-white mb-2 shadow-sm">
        <div className="grid grid-cols-7 gap-1 mb-2 text-center border-b border-gray-100 pb-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                <div key={day} className="text-[10px] font-bold text-gray-400 uppercase">{day}</div>
            ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1">
            {days.map((date, idx) => {
                if (!date) return <div key={idx} className="h-16 bg-gray-50/50 rounded-lg"></div>;
                
                const dayBookings = getBookingsForDate(date);
                const isSelected = isSameDate(date, selectedDate);
                const isToday = isSameDate(date, new Date());
                
                return (
                    <div 
                        key={idx} 
                        onClick={() => setSelectedDate(date)}
                        className={`h-16 rounded-lg flex flex-col items-center justify-start pt-1 cursor-pointer transition-all relative border
                            ${isSelected ? 'bg-teal-600 text-white border-teal-600 shadow-md z-10 scale-105' : 'bg-white text-gray-700 border-gray-100 hover:border-teal-200'}
                            ${isToday && !isSelected ? 'border-teal-500 text-teal-600 font-bold' : ''}
                        `}
                    >
                        <span className="text-xs font-medium">{date.getDate()}</span>
                        
                        {/* Dots for bookings */}
                        <div className="flex -space-x-1 mt-1 overflow-hidden px-1 justify-center w-full">
                             {dayBookings.slice(0, 3).map((item, i) => (
                                 <div key={i} className={`w-4 h-4 rounded-full border border-white ${isSelected ? 'border-teal-600' : ''}`}>
                                    <img src={item.dog?.photoUrl} className="w-full h-full object-cover rounded-full" alt="" />
                                 </div>
                             ))}
                             {dayBookings.length > 3 && (
                                 <div className="w-4 h-4 rounded-full bg-gray-200 flex items-center justify-center text-[6px] text-gray-600 font-bold border border-white">
                                     +{dayBookings.length - 3}
                                 </div>
                             )}
                        </div>
                        {dayBookings.length > 0 && (
                            <span className={`text-[8px] mt-0.5 font-bold ${isSelected ? 'text-teal-100' : 'text-gray-400'}`}>
                                {dayBookings.length} dogs
                            </span>
                        )}
                    </div>
                );
            })}
        </div>
      </div>
      
      {/* Selected Day Details List */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 bg-gray-50">
          <div className="sticky top-0 bg-gray-50 py-3 z-10 flex items-center justify-between">
              <h2 className="text-lg font-bold text-teal-900">
                  {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
              </h2>
              <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full font-bold">
                  {selectedDateBookings.length} Boarding
              </span>
          </div>

          {selectedDateBookings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl bg-white">
                  <i className="fas fa-bed text-3xl mb-2 opacity-30"></i>
                  <p className="text-sm font-medium">No dogs boarding on this date.</p>
              </div>
          ) : (
              <div className="space-y-3">
                  {selectedDateBookings.map((item, idx) => (
                      <Link to={`/dogs/${item.dog?.id}`} key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4 active:scale-98 transition-transform">
                          <div className="relative">
                              <img src={item.dog?.photoUrl} alt={item.dog?.name} className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm" />
                              {item.dog?.foodAggression && (
                                  <div className="absolute -bottom-1 -right-1 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] border-2 border-white shadow-sm" title="Food Aggression">
                                      <i className="fas fa-bone"></i>
                                  </div>
                              )}
                          </div>
                          <div className="flex-1 min-w-0">
                              <div className="flex justify-between">
                                <h3 className="font-bold text-gray-800 text-lg truncate">{item.dog?.name}</h3>
                                <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2 py-1 rounded-md whitespace-nowrap">
                                    {item.dog?.weight} kg
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 mb-2">{item.dog?.breed}</p>
                              
                              <div className="flex items-center text-xs text-gray-500 bg-gray-50 rounded p-1.5">
                                  <i className="far fa-clock mr-1.5 text-teal-500"></i>
                                  {new Date(item.booking.startDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})} 
                                  <span className="mx-1">➔</span>
                                  {new Date(item.booking.endDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                              </div>
                          </div>
                          <i className="fas fa-chevron-right text-gray-300"></i>
                      </Link>
                  ))}
              </div>
          )}
      </div>
    </div>
  );
};

export default CalendarPage;