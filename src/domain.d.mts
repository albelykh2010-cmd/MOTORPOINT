import type { Vehicle, Booking, Service, Store } from "./types";
export const services: Service[];
export const categories: {
  id: string;
  name: string;
  description: string;
  price: string;
}[];
export const models: Record<string, string[]>;
export const makes: string[];
export const emptyVehicle: Vehicle;
export const times: string[];
export const storageKey: string;
export function projectNow(now?: Date): {
  date: string;
  time: string;
  year: number;
};
export function yearsFor(make: string, model: string): string[];
export function validVehicle(v: Vehicle): boolean;
export function changeMake(v: Vehicle, make: string): Vehicle;
export function changeModel(v: Vehicle, model: string): Vehicle;
export function vehicleLabel(v: Vehicle): string;
export function money(n: number): string;
export function estimate(
  v: Vehicle,
  ids: string[],
): {
  entries: (Service & { price: number | null })[];
  total: number;
  quote: Service[];
  included: Service[];
  duration: number | null;
};
export function filterServices(query?: string, category?: string): Service[];
export function slotAvailable(
  date: string,
  time: string,
  bookings?: Booking[],
  ignoreId?: string,
  now?: Date,
): boolean;
export function validateContacts(data: {
  name: string;
  phone: string;
  consent: boolean;
}): Record<string, string>;
export function saveBooking(
  bookings: Booking[],
  input: {
    id?: string;
    vehicle: Vehicle;
    serviceIds: string[];
    date: string;
    time: string;
  },
  now?: Date,
): Booking[];
export function cancelBooking(bookings: Booking[], id: string): Booking[];
export function readStore(storage: Storage): Store;
export function writeStore(storage: Storage, data: Store): void;
export function track(name: string): void;
