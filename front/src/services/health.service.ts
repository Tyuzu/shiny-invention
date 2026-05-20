import { ApiClient } from '../core/api/api-client';

export interface HealthStatus {
  status: 'ok' | 'error';
  uptime?: number;
  timestamp: string;
}

export class HealthService {
  private api: ApiClient;

  constructor() {
    this.api = new ApiClient();
  }

  async checkHealth(): Promise<HealthStatus> {
    try {
      const response = await this.api.get<HealthStatus>('/api/v1/health');
      return response;
    } catch (error) {
      return {
        status: 'error',
        timestamp: new Date().toISOString()
      };
    }
  }
}
