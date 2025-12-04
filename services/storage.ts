import { Dog, Booking } from '../types';
import { MOCK_DOGS, MOCK_BOOKINGS } from '../constants';

const DOGS_KEY = 'pawmanager_dogs';
const BOOKINGS_KEY = 'pawmanager_bookings';

export const StorageService = {
  getDogs: (): Dog[] => {
    const stored = localStorage.getItem(DOGS_KEY);
    if (!stored) {
      // Initialize with mock data if empty
      localStorage.setItem(DOGS_KEY, JSON.stringify(MOCK_DOGS));
      return MOCK_DOGS;
    }
    return JSON.parse(stored);
  },

  saveDog: (dog: Dog): void => {
    const dogs = StorageService.getDogs();
    const index = dogs.findIndex(d => d.id === dog.id);
    if (index >= 0) {
      dogs[index] = dog;
    } else {
      dogs.push(dog);
    }
    localStorage.setItem(DOGS_KEY, JSON.stringify(dogs));
  },

  deleteDog: (id: string): void => {
    const dogs = StorageService.getDogs().filter(d => d.id !== id);
    localStorage.setItem(DOGS_KEY, JSON.stringify(dogs));
  },

  getBookings: (): Booking[] => {
    const stored = localStorage.getItem(BOOKINGS_KEY);
    if (!stored) {
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(MOCK_BOOKINGS));
      return MOCK_BOOKINGS;
    }
    return JSON.parse(stored);
  },

  saveBooking: (booking: Booking): void => {
    const bookings = StorageService.getBookings();
    const index = bookings.findIndex(b => b.id === booking.id);
    if (index >= 0) {
      bookings[index] = booking;
    } else {
      bookings.push(booking);
    }
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  },

  deleteBooking: (id: string): void => {
    const bookings = StorageService.getBookings().filter(b => b.id !== id);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  },
  
  // Simulated Google Calendar Sync
  syncWithGoogle: async (): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(true);
      }, 1500);
    });
  }
};