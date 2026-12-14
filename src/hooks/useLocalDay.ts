import { useEffect, useState } from "react";

// Refresh calendar-based totals at local midnight, even without new records.
export function useLocalDay() {
  const [day, setDay] = useState(() => new Date().setHours(0, 0, 0, 0));
  useEffect(() => {
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const timer = window.setTimeout(() => setDay(new Date().setHours(0, 0, 0, 0)), next.getTime() - Date.now());
    return () => window.clearTimeout(timer);
  }, [day]);
  return new Date(day);
}
