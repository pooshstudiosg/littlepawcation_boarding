import { Dog, Booking } from './types';

export const APP_NAME = "PawManager";

export const MOCK_DOGS: Dog[] = [
  {
    id: '1',
    name: 'Cooper',
    photoUrl: 'https://picsum.photos/id/237/400/400',
    dob: '2020-05-15',
    breed: 'Golden Retriever',
    weight: 32,
    gender: 'Male',
    isVaccinated: true,
    foodAggression: false,
    mealsPerDay: 2,
    foodAllergies: 'Chicken',
    medications: 'None',
    pottyTraining: 'Grass',
    peeBreaksPerDay: 3,
    notes: 'Loves belly rubs, scared of thunder.',
    rate: 55
  },
  {
    id: '2',
    name: 'Luna',
    photoUrl: 'https://picsum.photos/id/1025/400/400',
    dob: '2021-08-20',
    breed: 'Pug',
    weight: 8,
    gender: 'Female',
    isVaccinated: true,
    foodAggression: true,
    mealsPerDay: 2,
    foodAllergies: 'None',
    medications: 'Eye drops daily',
    pottyTraining: 'Pee Pad',
    peeBreaksPerDay: 4,
    notes: 'Snored loudly. Watch fingers when feeding.',
    rate: 45
  }
];

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: '101',
    dogId: '1',
    startDate: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0],
    endDate: new Date(new Date().setDate(new Date().getDate() + 4)).toISOString().split('T')[0],
    status: 'confirmed'
  },
  {
    id: '102',
    dogId: '2',
    startDate: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString().split('T')[0],
    endDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString().split('T')[0],
    status: 'checked-in'
  }
];

// Helper to calculate age from DOB
export const calculateAge = (dob: string): string => {
  if (!dob) return 'Unknown';
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return `${age} years`;
};

// Helper to format currency
export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};
