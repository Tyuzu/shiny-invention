import { ApiClient } from '../core/api/api-client';

export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface CreateUserInput {
  email: string;
  name: string;
  password?: string;
}

export class UserService {
  private api: ApiClient;

  constructor() {
    this.api = new ApiClient();
  }

  async listUsers(): Promise<User[]> {
    const response = await this.api.get<{ items: User[] }>('/api/v1/users');
    return response.items || [];
  }

  async createUser(data: CreateUserInput): Promise<User> {
    return await this.api.post<User>('/api/v1/users', data);
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      return await this.api.get<User>('/api/v1/users/me');
    } catch {
      return null;
    }
  }
}
