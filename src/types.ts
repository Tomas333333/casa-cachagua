export interface AvailabilityEntry {
  going: boolean;
  note?: string;
  updatedAt: string; // ISO datetime
}

// availability[weekendId][personId] = entry
export type AvailabilityData = Record<string, Record<string, AvailabilityEntry>>;
