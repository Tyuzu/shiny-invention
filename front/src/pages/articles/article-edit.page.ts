import type { Page } from '../types';
import { ArticleService } from '../../services/article.service';
import { bus } from '../../app/app';

export function createArticleEditPage(articleId?: string): Page {
  let root: HTMLElement | null = null;
  const articleService = new ArticleService();
  const isEdit = !!articleId;

  return {
    async mount(container) {
      root = document.createElement('section');
      root.className = 'page article-edit-page';

      const h1 = document.createElement('h1');
      h1.textContent = isEdit ? 'Edit Article' : 'Create Article';

      const form = document.createElement('form');
      form.className = 'article-form';

      const titleGroup = document.createElement('div');
      titleGroup.className = 'form-group';
      titleGroup.innerHTML = `
        <label for="article-title">Title</label>
        <input type="text" id="article-title" name="title" required placeholder="Enter article title">
      `;

      const authorGroup = document.createElement('div');
      authorGroup.className = 'form-group';
      authorGroup.innerHTML = `
        <label for="article-author">Author</label>
        <input type="text" id="article-author" name="author" required placeholder="Your name">
      `;

      const contentGroup = document.createElement('div');
      contentGroup.className = 'form-group';
      contentGroup.innerHTML = `
        <label for="article-content">Content</label>
        <textarea id="article-content" name="content" required placeholder="Write your article content..." rows="10"></textarea>
      `;

      const actions = document.createElement('div');
      actions.className = 'form-actions';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-secondary';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', () => {
        if (isEdit && articleId) {
          bus.emit('ui:navigate', { path: `/articles/${articleId}` });
        } else {
          bus.emit('ui:navigate', { path: '/articles' });
        }
      });

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'btn btn-primary';
      submitBtn.textContent = 'Save Article';

      actions.append(cancelBtn, submitBtn);
      form.append(titleGroup, authorGroup, contentGroup, actions);
      root.append(h1, form);
      container.append(root);

      if (isEdit && articleId) {
        try {
          const article = await articleService.getArticle(articleId);
          (document.getElementById('article-title') as HTMLInputElement).value = article.title;
          (document.getElementById('article-author') as HTMLInputElement).value = article.author;
          (document.getElementById('article-content') as HTMLTextAreaElement).value = article.content;
        } catch (error) {
          alert('Failed to load article');
          bus.emit('ui:navigate', { path: '/articles' });
        }
      }

      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const title = (document.getElementById('article-title') as HTMLInputElement).value.trim();
        const author = (document.getElementById('article-author') as HTMLInputElement).value.trim();
        const content = (document.getElementById('article-content') as HTMLTextAreaElement).value.trim();

        if (!title || !author || !content) {
          alert('All fields are required');
          return;
        }

        try {
          if (isEdit && articleId) {
            const updated = await articleService.updateArticle(articleId, { title, author, content });
            bus.emit('ui:navigate', { path: `/articles/${updated.id}` });
          } else {
            const created = await articleService.createArticle({ title, author, content });
            bus.emit('ui:navigate', { path: `/articles/${created.id}` });
          }
        } catch (error) {
          alert(`Failed to ${isEdit ? 'update' : 'create'} article`);
        }
      });
    },

    unmount() {
      if (root) {
        root.remove();
      }
    }
  };
}
