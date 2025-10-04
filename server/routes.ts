import type { Express } from "express";
import { createServer, type Server } from "http";
import { Appointment, AppointmentStats } from "@shared/schema";

const GOOGLE_SHEETS_URL = "https://script.google.com/macros/s/AKfycbx7eeoLFVNPZRwmB2Awnb4nBRuHFrJiDPsuExguF8CHPxXlnFGC3OqgeceLky6ki8Gx/exec";

function parseExcelTime(excelTime: string): number | null {
  try {
    if (!excelTime || excelTime.trim() === '') {
      return null;
    }
    
    // Try parsing as ISO date (Excel format: "1899-12-29T19:35:33.000Z")
    const date = new Date(excelTime);
    if (!isNaN(date.getTime())) {
      const hours = date.getUTCHours();
      const minutes = date.getUTCMinutes();
      const seconds = date.getUTCSeconds();
      return hours * 60 + minutes + Math.round(seconds / 60);
    }
    
    // Try parsing as HH:MM:SS format
    const timeMatch = excelTime.match(/(\d+):(\d+):(\d+)/);
    if (timeMatch) {
      const hours = parseInt(timeMatch[1], 10);
      const minutes = parseInt(timeMatch[2], 10);
      const seconds = parseInt(timeMatch[3], 10);
      return hours * 60 + minutes + Math.round(seconds / 60);
    }
    
    // Try parsing as decimal fraction of a day
    const fraction = parseFloat(excelTime);
    if (!isNaN(fraction) && fraction >= 0 && fraction < 1) {
      // Convert fraction of day to minutes (1 day = 1440 minutes)
      return Math.round(fraction * 1440);
    }
    
    return null;
  } catch (error) {
    return null;
  }
}

function formatDuration(totalMinutes: number): string {
  // Round to nearest minute first
  const roundedMinutes = Math.round(totalMinutes);
  
  // Calculate hours and minutes, handling overflow
  let hours = Math.floor(roundedMinutes / 60);
  let minutes = roundedMinutes % 60;
  
  // Handle the edge case where rounding causes 60 minutes
  if (minutes === 60) {
    hours += 1;
    minutes = 0;
  }
  
  return `${hours}:${minutes.toString().padStart(2, '0')}`;
}

function processAppointmentsData(rawData: any[][]): { appointments: Appointment[], stats: AppointmentStats } {
  const headers = rawData[0];
  const rows = rawData.slice(1);
  
  const appointments: Appointment[] = rows.map(row => ({
    callerName: row[0] || "",
    clientName: row[1] || "",
    phone: row[2]?.toString() || "",
    callDateTime: row[3] || "",
    callDuration: row[4] || "",
    appointmentDateTime: row[5] || "N/A",
    status: (row[6] === "Confirmed" ? "Confirmed" : row[6] === "Cancelled" ? "Cancelled" : "Not Confirmed") as any,
    serviceType: row[7] || "",
  }));

  const totalCalls = appointments.length;
  const confirmedCount = appointments.filter(a => a.status === "Confirmed").length;
  const cancelledCount = appointments.filter(a => a.status === "Cancelled").length;
  const notConfirmedCount = appointments.filter(a => a.status === "Not Confirmed").length;
  
  const callDurations = appointments
    .map(a => parseExcelTime(a.callDuration))
    .filter((duration): duration is number => duration !== null);
  
  const avgDurationMinutes = callDurations.length > 0 
    ? callDurations.reduce((a, b) => a + b, 0) / callDurations.length 
    : 0;
  const averageCallDuration = formatDuration(avgDurationMinutes);
  
  const callHours = appointments.map(a => {
    try {
      const date = new Date(a.callDateTime);
      return date.getUTCHours();
    } catch {
      return 0;
    }
  });
  
  const hourCounts: { [key: number]: number } = {};
  callHours.forEach(hour => {
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
  });
  
  const peakHour = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
  const peakCallTime = peakHour ? `${peakHour[0].padStart(2, '0')}:00` : "N/A";
  
  const callsByDate: { [key: string]: number } = {};
  appointments.forEach(a => {
    try {
      const date = new Date(a.callDateTime);
      const dateStr = date.toISOString().split('T')[0];
      callsByDate[dateStr] = (callsByDate[dateStr] || 0) + 1;
    } catch {}
  });
  
  const callsPerDay = Object.entries(callsByDate)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
  
  const conversionRate = totalCalls > 0 ? Math.round((confirmedCount / totalCalls) * 100) : 0;

  const stats: AppointmentStats = {
    totalCalls,
    totalBookingsConfirmed: confirmedCount,
    averageCallDuration,
    peakCallTime,
    callsPerDay,
    conversionRate,
    confirmedCount,
    cancelledCount,
    notConfirmedCount,
  };

  return { appointments, stats };
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.get("/api/appointments", async (req, res) => {
    try {
      const response = await fetch(GOOGLE_SHEETS_URL);
      const data = await response.json();
      
      const { appointments, stats } = processAppointmentsData(data);
      
      res.json({ appointments, stats });
    } catch (error: any) {
      console.error('Error fetching appointments:', error);
      res.status(500).json({ message: error.message || "Failed to fetch appointments" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
