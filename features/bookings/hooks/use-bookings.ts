"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { bookingService } from "@/features/bookings/services/booking.service";
import type { BookingStatus, BookingUpdateDto } from "@/features/bookings/types/booking.types";

export const useBookings = () => useQuery({ queryKey: queryKeys.bookings, queryFn: bookingService.getAll });
export const useBookingMarketers = (enabled: boolean) => useQuery({
  queryKey: queryKeys.bookingMarketers,
  queryFn: bookingService.getMarketers,
  enabled,
});

export function useBookingStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) => bookingService.setStatus(id, status),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.bookings }),
  });
}

export function useCommissionPaid() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, paid }: { id: string; paid: boolean }) => bookingService.setCommissionPaid(id, paid),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.bookings }),
  });
}

export function useUpdateBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: BookingUpdateDto }) => bookingService.update(id, changes),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.bookings }),
  });
}

export function useManualBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: bookingService.createManual,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.bookings }),
  });
}
