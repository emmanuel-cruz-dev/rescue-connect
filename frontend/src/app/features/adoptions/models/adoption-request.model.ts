import { IPet } from '../../pets/models/pet.model';
import { IUser } from '../../../core/models/user.model';

export type AdoptionStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface IAdoptionRequest {
  _id: string;
  petId: Pick<IPet, '_id' | 'name' | 'type' | 'breed' | 'images'>;
  userId: string;
  status: AdoptionStatus;
  message?: string;
  adminNotes?: string;
  reviewedBy: Pick<IUser, '_id' | 'email'> | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdoptionRequestFilters {
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'reviewedAt' | 'status';
  order?: 'asc' | 'desc';
  status?: AdoptionStatus;
  petId?: string;
  userId?: string;
  reviewedBy?: string;
  fromDate?: string;
  toDate?: string;
}

export interface AdoptionRequestPagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface CreateAdoptionRequestData {
  message?: string;
}

export interface ReviewAdoptionRequestData {
  adminNotes?: string;
}

export interface MyAdoptionRequestsResponse {
  requests: IAdoptionRequest[];
}

export interface AdoptionStatsMonthly {
  month: number;
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  cancelled: number;
}
