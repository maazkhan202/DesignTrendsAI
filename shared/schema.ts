import { z } from "zod";

// Medical Clinic Appointment Schema
export const appointmentSchema = z.object({
  callerName: z.string(),
  clientName: z.string(),
  phone: z.string(),
  callDateTime: z.string(),
  callDuration: z.string(),
  appointmentDateTime: z.string(),
  status: z.enum(["Confirmed", "Not Confirmed", "Cancelled"]),
  serviceType: z.string(),
});

export type Appointment = z.infer<typeof appointmentSchema>;

export interface AppointmentStats {
  totalCalls: number;
  totalBookingsConfirmed: number;
  averageCallDuration: string;
  peakCallTime: string;
  callsPerDay: Array<{ date: string; count: number }>;
  conversionRate: number;
  confirmedCount: number;
  cancelledCount: number;
  notConfirmedCount: number;
}
