export type GeoLocation = {
  lat: number;
  lng: number;
  label: string;
  district?: string;
};

export type PostComment = {
  id: string;
  authorName: string;
  authorHandle: string;
  text: string;
  createdAt: string;
};

export type ServicePost = {
  id: string;
  authorName: string;
  authorHandle: string;
  authorRating: number;
  authorVerified: boolean;
  category: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  scheduledAt: string;
  isUrgent?: boolean;
  images: string[];
  location: GeoLocation;
  likesCount: number;
  isLiked: boolean;
  comments: PostComment[];
};

export type OfferPayload = {
  postId: string;
  proposedPrice: number;
  message: string;
};

export type OfferStatus = 'PENDIENTE' | 'ACEPTADO' | 'RECHAZADO' | 'TERMINADO';

export type ChatMessagePayload = {
  chatId: string;
  kind: 'text' | 'offer' | 'location' | 'image';
  text: string;
  amount?: number;
  location?: GeoLocation;
  imageUri?: string;
};

export type ServiceRatingPayload = {
  requestId: string;
  score: number;
  comment: string;
};

export type ServiceReportPayload = {
  requestId: string;
  reason: string;
};

export type UserProfileData = {
  fullName: string;
  nickname: string;
  bio: string;
  rating: number;
  completedServices: number;
  verified: boolean;
  documentLabel: string;
  email: string;
  locationLabel: string;
  roleLabel: string;
  birthDate: string;
};