export type SlotStatus = 'available' | 'booked' | 'checking' | 'error';

export interface GVCWCenter {
  id: string;
  name: string;
  city: string;
  lastChecked: string;
  status: SlotStatus;
  nextAvailableDate?: string;
}

export interface UserPreferences {
  sourceCountry: string;
  destinationCountry: string;
  preferredCenters: string[];
  notificationEnabled: boolean;
  visaType: 'Schengen' | 'National' | 'Residence';
}

export interface VisaAdvice {
  summary: string;
  checklist: string[];
  tips: string[];
}
