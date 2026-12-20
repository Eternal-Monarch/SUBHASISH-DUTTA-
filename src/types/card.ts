export type AppLanguage = 'en' | 'bn';

export interface ContactCardData {
  firstName: string;
  lastName: string;
  company: string;
  jobTitle: string;
  phones: string[];
  emails: string[];
  website: string;
  address: string;
  notes: string;
  detectedLanguage: string;
}

export interface ScannedCardRecord {
  id: string;
  scannedAt: string;
  thumbnailDataUrl: string;
  data: ContactCardData;
}

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  text: string;
  variant: ToastVariant;
}

export const EMPTY_CONTACT_DATA: ContactCardData = {
  firstName: '',
  lastName: '',
  company: '',
  jobTitle: '',
  phones: [''],
  emails: [''],
  website: '',
  address: '',
  notes: '',
  detectedLanguage: '',
};
