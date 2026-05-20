# Wikipedia-like Article Management System

A complete CRUD (Create, Read, Update, Delete) implementation for managing articles across the full stack.

## Features

### Backend (Go)
- **RESTful API** with standard HTTP methods
- **Memory-based storage** for articles
- **Validation** for required fields (title, content, author)
- **Timestamp tracking** for creation and updates
- **Clean architecture** following existing patterns

### Frontend (TypeScript/Vite)
- **Article List Page** - Browse all articles with preview cards
- **Article Read Page** - View full article content with edit/delete options
- **Article Create/Edit Page** - Form for creating and editing articles
- **Dynamic routing** with URL parameters
- **Responsive design** with modern UI
- **Multilingual support** (English and Spanish)

## API Endpoints

### Base URL
`/api/v1/articles`

### Endpoints

#### List All Articles
```
GET /api/v1/articles
Response: { "items": [Article, ...] }
```

#### Create Article
```
POST /api/v1/articles
Body: { "title": string, "content": string, "author": string }
Response: Article (with generated ID and timestamps)
```

#### Get Article by ID
```
GET /api/v1/articles/{id}
Response: Article
```

#### Update Article
```
PUT /api/v1/articles/{id}
Body: { "title": string, "content": string, "author": string }
Response: Article (with updated timestamp)
```

#### Delete Article
```
DELETE /api/v1/articles/{id}
Response: { "message": "article deleted" }
```

## Article Model

```typescript
interface Article {
  id: string;              // Generated hex string
  title: string;           // Article title
  content: string;         // Article content (plain text)
  author: string;          // Author name
  created_at: string;      // ISO 8601 timestamp
  updated_at: string;      // ISO 8601 timestamp
}
```

## Frontend Routes

| Route | Component | Purpose |
|-------|-----------|---------|
| `/articles` | ArticlesList | View all articles |
| `/articles/create` | ArticleEdit | Create new article |
| `/articles/{id}` | ArticleRead | View single article |
| `/articles/{id}/edit` | ArticleEdit | Edit existing article |

## Backend Architecture

### Module Structure
```
internal/modules/article/
├── model.go          # Data structures
├── repository.go     # Data persistence layer
├── service.go        # Business logic
├── handler.go        # HTTP handlers
└── routes.go         # Route registration
```

### Design Patterns
- **Repository Pattern**: Abstraction for data access
- **Service Layer**: Business logic separation
- **Handler Pattern**: HTTP request handling
- **Dependency Injection**: Through `deps.Dependencies`

## Usage Examples

### Create an Article
```bash
curl -X POST http://localhost:8000/api/v1/articles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Getting Started",
    "content": "This is the article content...",
    "author": "John Doe"
  }'
```

### Get All Articles
```bash
curl http://localhost:8000/api/v1/articles
```

### Update an Article
```bash
curl -X PUT http://localhost:8000/api/v1/articles/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "Updated content...",
    "author": "John Doe"
  }'
```

### Delete an Article
```bash
curl -X DELETE http://localhost:8000/api/v1/articles/{id}
```

## Frontend Integration

### ArticleService
Access articles from anywhere in the frontend:

```typescript
import { ArticleService } from './services/article.service';

const articleService = new ArticleService();

// List articles
const articles = await articleService.listArticles();

// Get specific article
const article = await articleService.getArticle(articleId);

// Create article
const newArticle = await articleService.createArticle({
  title: "My Article",
  content: "Content here",
  author: "Author Name"
});

// Update article
const updated = await articleService.updateArticle(articleId, {
  title: "Updated Title",
  content: "Updated content",
  author: "Author Name"
});

// Delete article
await articleService.deleteArticle(articleId);
```

## Navigation

An "Articles" link has been added to the main navigation menu, accessible from any page.

## Styling

The implementation includes comprehensive styling for:
- Article cards with hover effects
- Responsive grid layout for article lists
- Article detail views with metadata
- Article form with focus states and validation feedback
- Dark/light theme support

## Internationalization

Article-related UI strings support both English and Spanish:
- Navigation link: "Articles" / "Artículos"
- Fully translatable UI components

## Future Enhancements

Consider implementing:
- Search functionality
- Filtering by author
- Article categories/tags
- Article versioning/history
- Comments/discussions
- Article ratings
- Database persistence (instead of memory-based)
- User authentication for author verification
- Markdown support for content
- Full-text search indexing
