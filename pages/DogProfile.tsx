import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StorageService } from '../services/storage';
import { parseDogProfileFromText, initializeGenAI } from '../services/geminiService';
import { Dog, Booking } from '../types';
import { calculateAge, formatCurrency } from '../constants';

const DogProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === 'new';
  
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(isNew);
  const [aiPromptOpen, setAiPromptOpen] = useState(false);
  const [aiText, setAiText] = useState('');
  const [apiKey, setApiKey] = useState(process.env.API_KEY || '');
  const [bookings, setBookings] = useState<Booking[]>([]);
  
  const [formData, setFormData] = useState<Dog>({
    id: Date.now().toString(),
    name: '',
    photoUrl: 'https://cdn-icons-png.flaticon.com/512/616/616408.png',
    dob: '',
    breed: '',
    weight: 0,
    gender: 'Male',
    isVaccinated: false,
    foodAggression: false,
    mealsPerDay: 2,
    foodAllergies: 'None',
    medications: 'None',
    pottyTraining: 'Both',
    peeBreaksPerDay: 3,
    notes: '',
    rate: 0
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isNew && id) {
      const dogs = StorageService.getDogs();
      const allBookings = StorageService.getBookings();
      const found = dogs.find(d => d.id === id);
      
      if (found) {
        setFormData(found);
        setBookings(allBookings.filter(b => b.dogId === id).sort((a, b) => b.startDate.localeCompare(a.startDate)));
      } else {
        navigate('/dogs');
      }
    }
  }, [id, isNew, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    StorageService.saveDog(formData);
    setIsEditing(false);
    if (isNew) navigate(`/dogs/${formData.id}`, { replace: true });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this profile?')) {
      StorageService.deleteDog(formData.id);
      navigate('/dogs');
    }
  };

  const handleAiParse = async () => {
    if (!aiText) return;
    if (!apiKey) {
        const key = prompt("Please enter your Gemini API Key:");
        if (key) {
            setApiKey(key);
            initializeGenAI(key);
        } else return;
    } else initializeGenAI(apiKey);

    setLoading(true);
    const result = await parseDogProfileFromText(aiText);
    setLoading(false);
    
    if (result) {
      setFormData(prev => ({ ...prev, ...result, id: prev.id }));
      setAiPromptOpen(false);
    } else {
      alert("Could not parse info.");
    }
  };

  // ------------------------------------
  // READ ONLY VIEW
  // ------------------------------------
  if (!isEditing) {
    return (
      <div className="pb-20 bg-gray-50 min-h-screen relative">
        {/* Top Sticky Header */}
        <div className="sticky top-0 bg-white z-20 shadow-sm border-b border-gray-100 flex justify-between items-center p-4">
            <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center text-gray-600">
                <i className="fas fa-arrow-left"></i>
            </button>
            <h1 className="font-bold text-lg text-gray-800">{formData.name}</h1>
            <button onClick={() => setIsEditing(true)} className="text-teal-600 font-medium text-sm bg-teal-50 px-3 py-1.5 rounded-full">
                Edit
            </button>
        </div>

        {/* Profile Photo Area */}
        <div className="bg-white pb-6 pt-2 flex flex-col items-center border-b border-gray-100">
             <div className="w-32 h-32 rounded-full p-1 border-2 border-teal-100 mb-3 shadow-sm">
                <img src={formData.photoUrl} alt={formData.name} className="w-full h-full rounded-full object-cover" />
             </div>
             <h2 className="text-2xl font-bold text-gray-900 font-serif">{formData.name}</h2>
             <p className="text-gray-500 text-sm">{formData.breed}</p>
        </div>

        <div className="p-4 space-y-5">
          
          {/* 1. CALENDAR */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="bg-teal-600 p-3 flex justify-between items-center text-white">
                <h3 className="font-bold flex items-center text-sm"><i className="fas fa-calendar-alt mr-2"></i> Boarding Calendar</h3>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-sm">{bookings.length} stays</span>
             </div>
             <div className="p-0">
                {bookings.length > 0 ? (
                  <ul className="divide-y divide-gray-100">
                    {bookings.map(b => (
                      <li key={b.id} className="flex justify-between items-center p-3 text-sm hover:bg-gray-50">
                        <div className="flex flex-col">
                           <span className="font-medium text-gray-700">
                                {new Date(b.startDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})} - {new Date(b.endDate).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'})}
                           </span>
                           <span className="text-[10px] text-gray-400">Duration: {Math.ceil(Math.abs(new Date(b.endDate).getTime() - new Date(b.startDate).getTime()) / (1000 * 60 * 60 * 24))} days</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${b.status === 'confirmed' || b.status === 'checked-in' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {b.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-4 text-center text-gray-400 text-sm italic">No bookings history.</div>
                )}
                <div className="p-2 border-t border-gray-50 text-center">
                    <button className="text-teal-600 text-xs font-bold uppercase">Add Booking +</button>
                </div>
             </div>
          </div>

          {/* 2. BASIC INFO (Name, Age, Weight, Breed) */}
          <Section title="Basic Details">
             <DetailRow label="Name" value={formData.name} />
             <DetailRow label="Age (DOB)" value={`${calculateAge(formData.dob)} (${formData.dob || 'N/A'})`} />
             <div className="grid grid-cols-2 gap-4 pt-2">
                 <div className="bg-gray-50 p-2 rounded-lg text-center">
                     <span className="block text-xs text-gray-400 font-bold uppercase">Weight</span>
                     <span className="font-bold text-gray-800">{formData.weight} kg</span>
                 </div>
                 <div className="bg-gray-50 p-2 rounded-lg text-center">
                     <span className="block text-xs text-gray-400 font-bold uppercase">Breed</span>
                     <span className="font-bold text-gray-800 truncate">{formData.breed}</span>
                 </div>
             </div>
          </Section>

          {/* 3. MEDICATIONS & HEALTH */}
          <Section title="Medical & Health">
             <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 mb-3">
                 <span className="block text-xs text-blue-600 font-bold uppercase mb-1">Medication (Bring along if have)</span>
                 <p className={`text-sm font-medium ${!formData.medications || formData.medications === 'None' ? 'text-gray-500' : 'text-gray-900'}`}>
                    {formData.medications || "None"}
                 </p>
             </div>

             <div className="grid grid-cols-2 gap-4 mb-3">
                 <div className="flex flex-col">
                     <span className="text-xs font-bold text-gray-500">Gender</span>
                     <span className="text-sm font-semibold">{formData.gender} <i className={`fas ${formData.gender === 'Male' ? 'fa-mars text-blue-500' : 'fa-venus text-pink-500'} ml-1`}></i></span>
                 </div>
                 <div className="flex flex-col">
                     <span className="text-xs font-bold text-gray-500">Vaccinated?</span>
                     <span className={`text-sm font-bold ${formData.isVaccinated ? 'text-green-600' : 'text-red-500'}`}>
                        {formData.isVaccinated ? "Yes, Vaccinated" : "No / Unknown"}
                     </span>
                 </div>
             </div>

             <DetailRow 
                label="Food Aggression?" 
                value={formData.foodAggression ? "YES - CAUTION" : "No"} 
                alert={formData.foodAggression} 
                icon="fa-bone"
             />
             <DetailRow 
                label="Food Allergies" 
                subtext="(Can sure allergy result if have)"
                value={formData.foodAllergies} 
                alert={formData.foodAllergies !== 'None' && formData.foodAllergies !== ''} 
                icon="fa-exclamation-triangle"
             />
          </Section>

          {/* 4. ROUTINE */}
          <Section title="Daily Routine">
             <div className="grid grid-cols-2 gap-3 mb-2">
                 <div className="bg-gray-50 rounded-xl p-3 flex flex-col items-center text-center">
                    <i className="fas fa-drumstick-bite text-orange-400 mb-1"></i>
                    <span className="text-sm font-bold">{formData.mealsPerDay}</span>
                    <span className="text-[10px] text-gray-400 uppercase font-bold">Meals / Day</span>
                 </div>
                 <div className="bg-gray-50 rounded-xl p-3 flex flex-col items-center text-center">
                    <i className="fas fa-toilet text-blue-400 mb-1"></i>
                    <span className="text-sm font-bold">{formData.peeBreaksPerDay}</span>
                    <span className="text-[10px] text-gray-400 uppercase font-bold">Pee Breaks</span>
                 </div>
             </div>
             <DetailRow label="Potty Training" value={formData.pottyTraining} icon="fa-leaf" />
          </Section>

          {/* 5. NOTES & CHARGE */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <h3 className="font-bold text-gray-800 mb-3 text-sm flex items-center text-teal-700 uppercase tracking-wide">
                  <i className="fas fa-sticky-note mr-2"></i> Notes
              </h3>
              <div className="bg-yellow-50 p-3 rounded-xl border border-yellow-100 text-sm text-gray-800 mb-4 min-h-[60px]">
                  {formData.notes ? formData.notes : <span className="text-gray-400 italic">No additional notes.</span>}
              </div>
              
              <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                 <span className="font-medium text-gray-600 text-sm">Charging Rate</span>
                 <span className="text-xl font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-lg">{formatCurrency(formData.rate)}<span className="text-xs font-normal text-gray-500">/night</span></span>
              </div>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------
  // EDIT VIEW
  // ------------------------------------
  return (
    <div className="p-4 pb-20 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6 sticky top-0 bg-gray-50 z-20 py-2 border-b border-gray-200">
        <button onClick={() => isNew ? navigate('/dogs') : setIsEditing(false)} className="text-gray-500 font-medium text-sm">Cancel</button>
        <h1 className="text-lg font-bold text-gray-800">{isNew ? 'New Profile' : 'Edit Profile'}</h1>
        <button onClick={handleSave} className="text-white bg-teal-600 px-5 py-1.5 rounded-full font-bold shadow-md text-sm">Save</button>
      </div>

      {/* AI Assistant */}
      <div className="mb-6">
         <button onClick={() => setAiPromptOpen(!aiPromptOpen)} className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white p-3 rounded-xl flex items-center justify-center space-x-2 shadow-lg">
           <i className="fas fa-magic"></i><span>Auto-Fill from Text</span>
         </button>
         {aiPromptOpen && (
           <div className="mt-3 bg-white p-3 rounded-xl shadow border border-teal-100 animate-fade-in">
             <p className="text-xs text-gray-500 mb-2">Paste a message from the owner (e.g. WhatsApp) to auto-fill details.</p>
             <textarea className="w-full border border-gray-200 rounded-lg text-sm p-2 mb-2 bg-gray-50" rows={4} placeholder="e.g. Hi, Fluffy is a 3yo Poodle, 5kg. He eats 2 times a day..." value={aiText} onChange={(e) => setAiText(e.target.value)} />
             <button onClick={handleAiParse} disabled={loading || !aiText} className="w-full bg-teal-50 text-teal-700 py-2 rounded-lg text-sm font-bold border border-teal-100">
                {loading ? <span className="flex items-center justify-center"><i className="fas fa-spinner fa-spin mr-2"></i> Analyzing...</span> : 'Generate Profile'}
             </button>
           </div>
         )}
      </div>

      <div className="space-y-4">
        {/* Photo */}
        <div className="flex flex-col items-center py-4 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="relative w-24 h-24 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <img src={formData.photoUrl} alt="Profile" className="w-full h-full rounded-full object-cover border-4 border-gray-100 shadow-md" />
                <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <i className="fas fa-camera text-white"></i>
                </div>
                <div className="absolute bottom-0 right-0 bg-teal-600 text-white rounded-full w-7 h-7 flex items-center justify-center shadow-sm border-2 border-white">
                    <i className="fas fa-plus text-xs"></i>
                </div>
            </div>
            <span className="text-xs text-gray-400 mt-2">Tap to upload photo</span>
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
        </div>

        {/* Basic Info */}
        <Section title="1. Basic Info">
            <Input label="Name" name="name" value={formData.name} onChange={handleChange} placeholder="Dog's Name" />
            <div className="grid grid-cols-2 gap-4">
               <Input label="Date of Birth (DOB)" name="dob" type="date" value={formData.dob} onChange={handleChange} />
               <Input label="Weight (kg)" name="weight" type="number" value={formData.weight} onChange={handleChange} />
            </div>
            <Input label="Breed" name="breed" value={formData.breed} onChange={handleChange} placeholder="e.g. Golden Retriever" />
        </Section>

        {/* Medical & Health */}
        <Section title="2. Medical & Health">
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 mb-3">
                 <Input 
                    label="Medication (Bring along if have)" 
                    name="medications" 
                    value={formData.medications} 
                    onChange={handleChange} 
                    placeholder="List meds or 'None'" 
                />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-3">
                <Select label="Gender" name="gender" value={formData.gender} onChange={handleChange} options={['Male', 'Female']} />
                <div className="flex items-end h-10 pb-2">
                    <Checkbox label="Vaccinated?" name="isVaccinated" checked={formData.isVaccinated} onChange={handleChange} />
                </div>
            </div>

            <div className="space-y-3">
                <Checkbox label="Any Food Aggression?" name="foodAggression" checked={formData.foodAggression} onChange={handleChange} />
                <Input 
                    label="Any Food Allergy? (Can sure allergy result if have)" 
                    name="foodAllergies" 
                    value={formData.foodAllergies} 
                    onChange={handleChange} 
                    placeholder="e.g. Chicken, Beef" 
                />
            </div>
        </Section>

        {/* Routine */}
        <Section title="3. Routine">
            <div className="grid grid-cols-2 gap-4">
                <Input label="How many meals a day?" name="mealsPerDay" type="number" value={formData.mealsPerDay} onChange={handleChange} />
                <Input label="How many pee breaks a day?" name="peeBreaksPerDay" type="number" value={formData.peeBreaksPerDay} onChange={handleChange} />
            </div>
            <Select label="Potty Training (Pee pad or Grass)" name="pottyTraining" value={formData.pottyTraining} onChange={handleChange} options={['Pee Pad', 'Grass', 'Both']} />
        </Section>

        {/* Notes & Charge */}
        <Section title="4. Notes & Pricing">
            <label className="block text-xs font-bold text-gray-600 mb-1">Anything else I should take note?</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} className="w-full border border-gray-200 bg-white rounded-lg p-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none mb-3" placeholder="Behavior quirks, fears, favorites..."></textarea>
            
            <Input label="How much we charging them? ($/night)" name="rate" type="number" value={formData.rate} onChange={handleChange} />
        </Section>

        {!isNew && (
            <button onClick={handleDelete} className="w-full py-4 text-red-600 font-bold text-sm bg-white rounded-xl border border-red-100 shadow-sm mt-4">
                Delete Profile
            </button>
        )}
      </div>
    </div>
  );
};

// UI Components
const Section = ({ title, children }: any) => (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <h3 className="font-bold text-teal-800 text-sm border-b border-gray-100 pb-2 mb-2 uppercase tracking-wide">{title}</h3>
        {children}
    </div>
);

const Input = ({ label, name, value, onChange, type = "text", placeholder }: any) => (
  <div>
    <label className="block text-xs font-bold text-gray-500 mb-1">{label}</label>
    <input 
        type={type} 
        name={name} 
        value={value} 
        onChange={onChange} 
        placeholder={placeholder}
        className="w-full border border-gray-300 bg-white rounded-lg h-10 px-3 text-sm focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all" 
    />
  </div>
);

const Select = ({ label, name, value, onChange, options }: any) => (
  <div>
    <label className="block text-xs font-bold text-gray-500 mb-1">{label}</label>
    <select name={name} value={value} onChange={onChange} className="w-full border border-gray-300 bg-white rounded-lg h-10 px-3 text-sm focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none">
      {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

const Checkbox = ({ label, name, checked, onChange }: any) => (
    <label className={`flex items-center space-x-2 cursor-pointer p-3 rounded-lg border transition-colors ${checked ? 'bg-teal-50 border-teal-200' : 'bg-white border-gray-200'}`}>
        <div className={`w-5 h-5 rounded border flex items-center justify-center ${checked ? 'bg-teal-500 border-teal-500' : 'bg-white border-gray-300'}`}>
            {checked && <i className="fas fa-check text-white text-xs"></i>}
        </div>
        <input type="checkbox" name={name} checked={checked} onChange={onChange} className="hidden" />
        <span className={`text-sm font-bold ${checked ? 'text-teal-800' : 'text-gray-600'}`}>{label}</span>
    </label>
);

const DetailRow = ({ label, value, subtext, alert, icon }: any) => (
    <div className="flex justify-between items-start py-2 border-b border-gray-50 last:border-0">
        <div className="w-2/3 pr-2">
            <span className="text-xs font-bold text-gray-500 block flex items-center">
                {icon && <i className={`fas ${icon} mr-1.5 opacity-50 w-4 text-center`}></i>}
                {label}
            </span>
            {subtext && <span className="text-[10px] text-gray-400 italic leading-tight block pl-6 mt-0.5">{subtext}</span>}
        </div>
        <div className="w-1/3 text-right">
            <span className={`text-sm font-semibold inline-block ${alert ? 'text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-100' : 'text-gray-800'}`}>
                {value}
            </span>
        </div>
    </div>
);

export default DogProfile;