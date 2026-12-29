export type Place = {
  id: string;
  name: string;
  cityName: string;
  category: string;
  summary: string;
  description: string;
  icon: string;
  location?: { latitude: number; longitude: number };
  completed?: boolean;
};
