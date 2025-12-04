import React, { useState } from 'react';
import { StorageService } from '../services/storage';

const Settings: React.FC = () => {
  const [key, setKey] = useState('');

  const clearData = () => {
    if (confirm("This will erase all dog profiles and bookings. Are you sure?")) {
        localStorage.clear();
        window.location.reload();
    }
  };

  return (
    <div className="p-4 pb-20">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div className="p-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-800">Google Gemini API</h2>
              <p className="text-xs text-gray-500 mt-1">Required for Magic Profile creation.</p>
          </div>
          <div className="p-4 bg-gray-50">
             <input 
                type="password" 
                placeholder="Paste API Key here..."
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 text-sm mb-2"
             />
             <button className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg font-medium" onClick={() => alert("Key Saved (In memory for demo)")}>
                 Save Key
             </button>
             <p className="text-[10px] text-gray-400 mt-2">Get your key from Google AI Studio.</p>
          </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
         <div className="p-4">
             <h2 className="font-bold text-red-600">Danger Zone</h2>
             <button onClick={clearData} className="mt-3 w-full border border-red-200 text-red-600 py-3 rounded-lg text-sm font-bold">
                 Reset App Data
             </button>
         </div>
      </div>

      <div className="mt-8 text-center text-xs text-gray-400">
          <p>PawManager v1.0.0</p>
          <p>Internal Use Only</p>
      </div>
    </div>
  );
};

export default Settings;