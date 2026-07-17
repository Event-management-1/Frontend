export interface Review {
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Supplier {
  id: string;
  name: string;
  category: 'Venue' | 'Decoration' | 'Photography' | 'Catering' | 'DJ';
  rating: number;
  price: number;
  location: string;
  image: string;
  description: string;
  facilities: string[];
  gallery: string[];
  reviews: Review[];
}
