import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { Dog } from '../types';
import { Link } from 'react-router-dom';

const DogList: React.FC = () => {
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setDogs(StorageService.getDogs());
  }, []);

  const filteredDogs = dogs.filter(dog => 
    dog.name.toLowerCase().includes(search.toLowerCase()) || 
    dog.breed.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 pb-20 min-h-screen">
      <div className="sticky top-0 bg-[#f3f4f6] pb-4 z-10">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-gray-800">Guests</h1>
          <Link to="/dogs/new" className="bg-indigo-600 w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <i className="fas fa-plus"></i>
          </Link>
        </div>

        <div className="relative">
          <i className="fas fa-search absolute left-4 top-3.5 text-gray-400"></i>
          <input 
            type="text" 
            placeholder="Search by name or breed..." 
            className="w-full bg-white border-none rounded-xl py-3 pl-10 pr-4 shadow-sm text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {filteredDogs.map(dog => (
          <Link to={`/dogs/${dog.id}`} key={dog.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex flex-col items-center text-center active:scale-95 transition-transform">
            <div className="relative mb-2">
              <img src={dog.photoUrl} alt={dog.name} className="w-20 h-20 rounded-full object-cover border-2 border-gray-100" />
              {dog.foodAggression && (
                <span className="absolute -top-1 -right-1 bg-red-100 text-red-600 w-6 h-6 rounded-full flex items-center justify-center text-xs border border-white" title="Food Aggression">
                  <i className="fas fa-bone"></i>
                </span>
              )}
            </div>
            <h3 className="font-bold text-gray-800 truncate w-full">{dog.name}</h3>
            <p className="text-xs text-gray-500 truncate w-full">{dog.breed}</p>
            <div className="mt-2 flex gap-1">
              {dog.isVaccinated && (
                 <span className="text-[9px] bg-green-50 text-green-600 px-1.5 py-0.5 rounded">Vax</span>
              )}
               <span className="text-[9px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">{dog.gender === 'Male' ? 'M' : 'F'}</span>
            </div>
          </Link>
        ))}
      </div>
      
      {filteredDogs.length === 0 && (
        <div className="text-center mt-20 text-gray-400">
          <i className="fas fa-dog text-4xl mb-4"></i>
          <p>No dogs found matching "{search}"</p>
        </div>
      )}
    </div>
  );
};

export default DogList;