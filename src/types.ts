export type Vehicle = {
  make: string;
  model: string;
  year: string;
  custom: boolean;
};
export type Booking = {
  id: string;
  vehicle: Vehicle;
  serviceIds: string[];
  date: string;
  time: string;
  status: string;
  total: number;
};
export type Store = { cars: Vehicle[]; bookings: Booking[] };
export type Service = {
  id: string;
  category: string;
  name: string;
  basePrice: number | null;
  durationMinutes: number | null;
  includedServiceIds: string[];
};
