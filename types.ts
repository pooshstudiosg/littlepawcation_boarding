export interface Dog {
  id: string;
  name: string;
  photoUrl: string;
  dob: string; // YYYY-MM-DD
  breed: string;
  weight: number; // in kg
  gender: 'Male' | 'Female';
  isVaccinated: boolean;
  foodAggression: boolean;
  mealsPerDay: number;
  foodAllergies: string;
  medications: string;
  pottyTraining: 'Pee Pad' | 'Grass' | 'Both';
  peeBreaksPerDay: number;
  notes: string;
  rate: number;
}

export interface Booking {
  id: string;
  dogId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: 'confirmed' | 'checked-in' | 'completed' | 'cancelled';
  notes?: string;
}

export enum CalendarViewType {
  MONTH = 'MONTH',
  LIST = 'LIST'
}

export interface DayData {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: Booking[];
}