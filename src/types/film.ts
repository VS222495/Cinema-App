export interface Film {
  id: number;
  title: string;
  description: string;
  genre: string;
  duration_minutes: number;
  poster_url: string | null;
  rating: string;
  created_at: string;
}

export interface FilmsResponse {
  success: boolean;
  data: Film[];
  count: number;
}

export interface Screening {
  id: number;
  film_id: number;
  hall_name: string;
  start_time: string;
  price: string;
  total_seats: number;
  available_seats: number;
}

export interface FilmDetail extends Film {
  screenings: Screening[];
}

export interface FilmDetailResponse {
  success: boolean;
  data: FilmDetail;
}

export interface ScreeningDetail extends Screening {
  film_title: string;
  film_genre: string;
  duration_minutes: number;
  film_description: string;
  taken_seats: number[];
}

export interface ScreeningDetailResponse {
  success: boolean;
  data: ScreeningDetail;
}

export interface Reservation {
  id: number;
  screening_id: number;
  customer_name: string;
  customer_email: string;
  seat_numbers: number[];
  status: string;
  created_at: string;
  start_time?: string;
  hall_name?: string;
  price?: string;
  film_title?: string;
}

export interface ReservationResponse {
  success: boolean;
  data: Reservation;
  message?: string;
}

export interface ReservationsListResponse {
  success: boolean;
  data: Reservation[];
  count: number;
}
