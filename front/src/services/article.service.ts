import { ApiClient } from '../core/api/api-client';

export interface Article {
  id: string;
  title: string;
  content: string;
  author: string;
  created_at: string;
  updated_at: string;
}

export interface ArticleInput {
  title: string;
  content: string;
  author: string;
}

export class ArticleService {
  private api: ApiClient;

  constructor(baseUrl?: string) {
    this.api = new ApiClient(baseUrl);
  }

  async listArticles(): Promise<Article[]> {
    const response = await this.api.get<{ items: Article[] }>('/api/v1/articles');
    return response.items || [];
  }

  async getArticle(id: string): Promise<Article> {
    return await this.api.get<Article>(`/api/v1/articles/${id}`);
  }

  async createArticle(data: ArticleInput): Promise<Article> {
    return await this.api.post<Article>('/api/v1/articles', data);
  }

  async updateArticle(id: string, data: ArticleInput): Promise<Article> {
    return await this.api.put<Article>(`/api/v1/articles/${id}`, data);
  }

  async deleteArticle(id: string): Promise<void> {
    await this.api.delete(`/api/v1/articles/${id}`);
  }
}
