import { api } from "@/lib/api-client";
import type { Booking, BookingMarketer, BookingStatus, BookingUpdateDto, CreateBookingDto, ManualBookingDto } from "../types/booking.types";

export class BookingService {
  getAll = () => api.get<Booking[]>("/bookings");
  getMarketers = () => api.get<BookingMarketer[]>("/bookings/marketers");
  create = (dto: CreateBookingDto) => api.post<{ id: string }>("/bookings", dto);
  createManual = (dto: ManualBookingDto) => api.post<Booking>("/bookings/manual", dto);
  update = (id: string, changes: BookingUpdateDto) => api.patch<Booking>(`/bookings/${id}`, changes);
  setCommissionPaid = (id: string, commissionPaid: boolean) => api.patch<Booking>(`/bookings/${id}`, { commissionPaid });
  setStatus = (id: string, status: BookingStatus) => api.patch<Booking>(`/bookings/${id}`, { status });
}

export const bookingService = new BookingService();
