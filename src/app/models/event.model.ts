export interface EventReqs {
  id?: string;
  name: string;
  type: 'Wedding' | 'Birthday' | 'Corporate' | 'Reception' | 'College Fest';
  location: string;
  date: string;
  guestsCount: number;
  budget: number;
  requirements: string;
  generatedReqsText?: string;
  status?: string;
}
