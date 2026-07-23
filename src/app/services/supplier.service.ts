import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Supplier } from '../models/supplier.model';

const MOCK_SUPPLIERS: Supplier[] = [
  {
    id: '1',
    name: 'Crystal Palace Ballroom',
    category: 'Venue',
    rating: 4.8,
    price: 250000,
    location: 'Downtown City Center',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=800',
    description: 'A luxurious banqueting ballroom featuring modern crystal chandeliers, high ceilings, and a spacious stage. Ideal for premium wedding receptions and major corporate galas.',
    facilities: ['A/C Ballroom', 'Stage Lighting', 'Valet Parking', 'Dedicated Bride Suite', 'In-house Audio System'],
    gallery: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1507504038482-7621c51b3050?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'Jane Miller', rating: 5, comment: 'Stunning place! The service was flawless.', date: '2026-05-14' },
      { author: 'Robert Dow', rating: 4, comment: 'Spacious and elegant, slightly expensive but worth it.', date: '2026-06-01' }
    ]
  },
  {
    id: '2',
    name: 'Gourmet Feast Caterers',
    category: 'Catering',
    rating: 4.7,
    price: 75000,
    location: 'North Suburbs',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=800',
    description: 'Premium catering service delivering traditional, international, and fusion cuisines. We curate customized menus using fresh local ingredients for crowds of any size.',
    facilities: ['Custom Menu Curation', 'Live Cooking Stations', 'Buffet Cleanup', 'Wait Staffing', 'Desert Display Counter'],
    gallery: [
      'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'David Beckham', rating: 5, comment: 'The sushi counter and desserts were the highlight of the night!', date: '2026-04-20' }
    ]
  },
  {
    id: '3',
    name: 'Vivid Memories Photography',
    category: 'Photography',
    rating: 4.9,
    price: 60000,
    location: 'West Metro',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800',
    description: 'Award-winning photo and video production company specializing in candid event journalism, cinematic highlights reels, and aerial drone captures.',
    facilities: ['Candid Photography', 'Cinematic Drone Shots', 'High-Res Digital Album', 'Pre-event Shoot', 'Fast 2-Week Delivery'],
    gallery: [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1520854221256-17451cc35953?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'Sara Green', rating: 5, comment: 'Unbelievable photos. They captured every emotional moment.', date: '2026-06-25' }
    ]
  },
  {
    id: '4',
    name: 'Floral Fantasy Decors',
    category: 'Decoration',
    rating: 4.5,
    price: 110000,
    location: 'South City Side',
    image: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&q=80&w=800',
    description: 'Creative design studio designing custom event environments, floral installations, archways, mood lighting panels, and themed wedding stages.',
    facilities: ['Fresh Floral Mandaps', 'LED Mood Wash Lights', 'Theme Stage Backdrops', 'Entrance Archway', 'Table Centerpieces'],
    gallery: [
      'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'Nate Cole', rating: 4, comment: 'Beautiful flowers, setup was done perfectly on time.', date: '2026-03-10' }
    ]
  },
  {
    id: '5',
    name: 'Beat Drop Sound & DJ',
    category: 'DJ',
    rating: 4.6,
    price: 45000,
    location: 'East Coast Line',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800',
    description: 'Professional DJ and high-end sound system rentals. We offer customizable playlists, premium subwoofer stacks, smoke machines, and dynamic dance floor laser lights.',
    facilities: ['Dual Subwoofer Console', 'Pioneer Controller Deck', 'Dance Floor Moving Beams', 'Haze/Fog Emitters', 'Wireless MIC sets'],
    gallery: [
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'Marcus V.', rating: 5, comment: 'Had the crowd dancing until 2 AM! Excellent track selections.', date: '2026-07-02' }
    ]
  },
  {
    id: '6',
    name: 'Cozy Corner Cafe',
    category: 'Venue',
    rating: 4.6,
    price: 8000,
    location: 'Downtown City Center',
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800',
    description: 'A warm, aesthetic cafe ideal for intimate birthday celebrations, family get-togethers, and small reunions. Seats up to 25 guests comfortably.',
    facilities: ['Cozy Seating', 'Music System', 'Free WiFi', 'Birthday Decoration Support', 'Dessert Platter Option'],
    gallery: [
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'Aisha K.', rating: 5, comment: 'Perfect place for my birthday party! Loved the aesthetic ambiance.', date: '2026-06-12' },
      { author: 'Karan P.', rating: 4, comment: 'Great food and compact cozy environment for an evening get-together.', date: '2026-07-01' }
    ]
  },
  {
    id: '7',
    name: 'Budget Bites Catering',
    category: 'Catering',
    rating: 4.5,
    price: 5000,
    location: 'North Suburbs',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=800',
    description: 'Affordable and delicious catering specializing in small events, birthday parties, and casual family get-togethers. Customized snack and fast-food packages.',
    facilities: ['Buffet Style', 'Snack Platters', 'Kid-friendly Menu', 'Fast Setup', 'Trash Disposal'],
    gallery: [
      'https://images.unsplash.com/photo-1490717064594-3b8c6976124f?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'Suresh Kumar', rating: 5, comment: 'The snack platters were tasty and very affordable for our gathering.', date: '2026-05-18' }
    ]
  },
  {
    id: '8',
    name: 'SnapShot Indie Photography',
    category: 'Photography',
    rating: 4.4,
    price: 10000,
    location: 'West Metro',
    image: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&q=80&w=800',
    description: 'Budget-friendly freelance photography service. Excellent candid coverage for birthday parties, family get-togethers, and small warm gatherings.',
    facilities: ['1 Photographer', 'Candid Shots', 'Digital Album Delivery', 'Edit Selection', '3-Day Turnaround'],
    gallery: [
      'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'Divya S.', rating: 4, comment: 'Very friendly photographer. Delivered the birthday album in just 2 days!', date: '2026-07-15' }
    ]
  },
  {
    id: '9',
    name: 'Balloon Magic Decorators',
    category: 'Decoration',
    rating: 4.5,
    price: 6000,
    location: 'South City Side',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&q=80&w=800',
    description: 'Creative balloon design and banner setups for kid birthdays, anniversaries, and casual get-together backdrops. Simple and budget-friendly.',
    facilities: ['Theme Balloons', 'Happy Birthday Banner', 'LED Fairy Lights', 'Table Decor', 'Prompt Setup'],
    gallery: [
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'Neha Sharma', rating: 5, comment: 'Loved the custom balloon arch! The kids were thrilled.', date: '2026-06-30' }
    ]
  },
  {
    id: '10',
    name: 'Jukebox Sound & DJ',
    category: 'DJ',
    rating: 4.3,
    price: 9000,
    location: 'East Coast Line',
    image: 'https://images.unsplash.com/photo-1516873240891-4bf014598ab4?auto=format&fit=crop&q=80&w=800',
    description: 'Compact party speaker rentals and custom playlist DJ setup. Perfect for house parties, cafes, and rooftop get-togethers.',
    facilities: ['Portable PA Speakers', 'Bluetooth Mics', 'Custom Playlists', 'Laser Party Lights', 'Haze Effect'],
    gallery: [
      'https://images.unsplash.com/photo-1516873240891-4bf014598ab4?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { author: 'Rohan G.', rating: 4, comment: 'Loud and clear sound. Set up perfectly on my terrace for a get-together.', date: '2026-07-10' }
    ]
  }
];

@Injectable({
  providedIn: 'root'
})
export class SupplierService {
  private apiUrl = 'http://localhost:8080/api/suppliers';
  private suppliers = signal<Supplier[]>(MOCK_SUPPLIERS);

  constructor(private http: HttpClient) {
    this.loadSuppliers();
  }

  loadSuppliers() {
    this.http.get<Supplier[]>(this.apiUrl).pipe(
      catchError(() => of(MOCK_SUPPLIERS))
    ).subscribe({
      next: (data) => this.suppliers.set(data && data.length > 0 ? data : MOCK_SUPPLIERS),
      error: () => this.suppliers.set(MOCK_SUPPLIERS)
    });
  }

  getSuppliers() {
    return this.suppliers;
  }

  getSupplierById(id: string): Observable<Supplier> {
    return this.http.get<Supplier>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => {
        const found = MOCK_SUPPLIERS.find(s => s.id === id) || MOCK_SUPPLIERS[0];
        return of(found);
      })
    );
  }

  filterSuppliers(category: string, minPrice: number, maxPrice: number, rating: number, search: string): Observable<Supplier[]> {
    let params = new HttpParams()
      .set('minPrice', minPrice.toString())
      .set('maxPrice', maxPrice.toString())
      .set('rating', rating.toString());

    if (category) {
      params = params.set('category', category);
    }
    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<Supplier[]>(`${this.apiUrl}/filter`, { params }).pipe(
      catchError(() => {
        const filtered = MOCK_SUPPLIERS.filter(s => {
          const matchCategory = !category || s.category.toLowerCase() === category.toLowerCase();
          const matchPrice = s.price >= minPrice && s.price <= maxPrice;
          const matchRating = s.rating >= rating;
          const matchSearch = !search ||
            s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.location.toLowerCase().includes(search.toLowerCase());
          return matchCategory && matchPrice && matchRating && matchSearch;
        });
        return of(filtered);
      })
    );
  }
}
