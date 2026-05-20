import type { Page } from '../types';
import { ArticleService } from '../../services/article.service';
import { bus } from '../../app/app';

export function createArticleReadPage(articleId: string): Page {
  let root: HTMLElement | null = null;
  const articleService = new ArticleService();

  return {
    async mount(container) {
      root = document.createElement('section');
      root.className = 'page article-page';

      const content = document.createElement('div');
      content.className = 'article-content';
      content.innerHTML = '<p>Loading article...</p>';

      root.append(content);
      container.append(root);

      try {
        const article = await articleService.getArticle(articleId);

        const backBtn = document.createElement('button');
        backBtn.className = 'btn btn-secondary';
        backBtn.textContent = '← Back';
        backBtn.addEventListener('click', () => {
          bus.emit('ui:navigate', { path: '/articles' });
        });

        const h1 = document.createElement('h1');
        h1.textContent = article.title;

        const info = document.createElement('div');
        info.className = 'article-info';
        info.innerHTML = `
          <span>By ${article.author}</span>
          <span>Last updated: ${new Date(article.updated_at).toLocaleDateString()}</span>
        `;

        const actions = document.createElement('div');
        actions.className = 'article-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'btn btn-primary';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => {
          bus.emit('ui:navigate', { path: `/articles/${articleId}/edit` });
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-danger';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', async () => {
          if (confirm('Are you sure you want to delete this article?')) {
            try {
              await articleService.deleteArticle(articleId);
              bus.emit('ui:navigate', { path: '/articles' });
            } catch (error) {
              alert('Failed to delete article');
            }
          }
        });

        actions.append(editBtn, deleteBtn);

        const body = document.createElement('div');
        body.className = 'article-body';
        body.replaceChildren(
          ...article.content.split('\n').map((line) => {
            const p = document.createElement('p');
            p.textContent = line;
            return p;
          })
        );

        content.replaceChildren(backBtn, h1, info, actions, body);
      } catch (error) {
        const errorContainer = document.createElement('div');
        errorContainer.className = 'error-view';

        const errorMsg = document.createElement('p');
        errorMsg.textContent = 'Article not found';

        const backBtn = document.createElement('button');
        backBtn.className = 'btn btn-secondary';
        backBtn.textContent = '← Back';
        backBtn.addEventListener('click', () => {
          bus.emit('ui:navigate', { path: '/articles' });
        });

        errorContainer.append(errorMsg, backBtn);
        content.replaceChildren(errorContainer);
      }
    },

    unmount() {
      if (root) {
        root.remove();
      }
    }
  };
}
