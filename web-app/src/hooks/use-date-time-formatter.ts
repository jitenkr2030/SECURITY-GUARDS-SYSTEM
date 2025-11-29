import { useAuth } from "@/context/AuthContext";
import { format as dateFnsFormat } from "date-fns";
import * as dateFnsTz from "date-fns-tz";

export function useDateTimeFormatter() {
  const { profile } = useAuth();
  const userTimezone = profile?.timezone || 'Asia/Kolkata'; // Default to India Standard Time
  const userDateFormat = profile?.date_format || 'dd/MM/yyyy'; // Default to DD/MM/YYYY

  // Custom format function that uses user's timezone and date format from AuthContext
  const formatDateTime = (
    date: Date | string,
    formatStr?: string,
    options?: { includeTimezone?: boolean }
  ): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;

    if (options?.includeTimezone) {
      return dateFnsTz.formatInTimeZone(dateObj, userTimezone, `${formatStr || userDateFormat} HH:mm:ss zzz`);
    }
    return dateFnsTz.formatInTimeZone(dateObj, userTimezone, formatStr || userDateFormat);
  };

  // Helper to convert a date to UTC based on user's timezone (useful for saving to DB)
  const convertToUTC = (date: Date | string): Date => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateFnsTz.zonedTimeToUtc(dateObj, userTimezone);
  };

  return { formatDateTime, convertToUTC };
}