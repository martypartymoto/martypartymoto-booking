import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const isSupabaseConfigured = Boolean(url && key);
export const supabase = isSupabaseConfigured ? createClient(url!, key!) : null;

export type BookingStatus = 'Pending' | 'Confirmed' | 'Motorcycle received' | 'Completed' | 'Cancelled';
export type Booking = { id: string; created_at?: string; customer_name: string; phone: string; bike_brand: string; bike_model: string; bike_year: string; problem_description: string; appointment_date: string; appointment_time: string; status: BookingStatus };

export const slots = ['08:00','09:30','11:00','13:00','14:30','16:00'];
export const formatTime = (time: string) => new Date(`1970-01-01T${time}:00`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
