import type { Page } from '../types';
import { ArticleService, type Article } from '../../services/article.service';
import { bus } from '../../app/app';

export function createArticlesListPage(): Page {
  let root: HTMLElement | null = null;
  const articleService = new ArticleService();

  return {
    async mount(container) {
      root = document.createElement('section');
      root.className = 'page articles-page';

      const header = document.createElement('div');
      header.className = 'articles-header';

      const h1 = document.createElement('h1');
      h1.textContent = 'Wiki Articles';

      const createBtn = document.createElement('button');
      createBtn.className = 'btn btn-primary';
      createBtn.textContent = 'Create Article';
      createBtn.addEventListener('click', () => {
        bus.emit('ui:navigate', { path: '/articles/create' });
      });

      header.append(h1, createBtn);

      const listContainer = document.createElement('div');
      listContainer.className = 'articles-list';
      listContainer.innerHTML = '<p>Loading articles...</p>';

      root.append(header, listContainer);
      container.append(root);

      try {
        const articles = await articleService.listArticles();

        if (articles.length === 0) {
          listContainer.innerHTML = '<p class="empty-state">No articles yet. Create one to get started!</p>';
          return;
        }

        listContainer.replaceChildren(
          ...articles.map((article) => {
            const card = document.createElement('div');
            card.className = 'article-card';
            card.style.cursor = 'pointer';

            const title = document.createElement('h3');
            title.textContent = article.title;

            const meta = document.createElement('p');
            meta.className = 'article-meta';
            meta.textContent = `By ${article.author} • ${new Date(article.created_at).toLocaleDateString()}`;

            const preview = document.createElement('p');
            preview.className = 'article-preview';
            preview.textContent = article.content.substring(0, 150) + '...';

            card.append(title, meta, preview);
            card.addEventListener('click', () => {
              bus.emit('ui:navigate', { path: `/articles/${article.id}` });
            });

            return card;
          })
        );
      } catch (error) {
        listContainer.innerHTML = '<p class="error">Failed to load articles</p>';
      }
    },

    unmount() {
      if (root) {
        root.remove();
      }
    }
  };
}
