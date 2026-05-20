import type { Page } from '../types';
import { UserService, type User } from '../../services/user.service';
import { createButton } from '../../components/button';
import type { I18n } from '../../core/i18n/i18n';

export function createUsersPage(i18n: I18n): Page {
  let root: HTMLElement | null = null;
  const userService = new UserService();

  return {
    async mount(container) {
      root = document.createElement('section');
      root.className = 'page users-page';

      const header = document.createElement('div');
      header.className = 'users-header';

      const h1 = document.createElement('h1');
      h1.textContent = 'Users';

      const createBtn = createButton({
        label: 'Add User',
        kind: 'primary',
        onClick: () => {
          showCreateUserModal();
        }
      });

      header.append(h1, createBtn);

      const listContainer = document.createElement('div');
      listContainer.className = 'users-list';
      listContainer.innerHTML = '<p>Loading users...</p>';

      root.append(header, listContainer);
      container.append(root);

      try {
        const users = await userService.listUsers();

        if (users.length === 0) {
          listContainer.innerHTML = '<p class="empty-state">No users yet. Create one to get started!</p>';
          return;
        }

        listContainer.replaceChildren(
          ...users.map((user) => createUserRow(user))
        );
      } catch (error) {
        listContainer.innerHTML = '<p class="error">Failed to load users</p>';
        console.error('Failed to load users:', error);
      }
    },

    unmount() {
      if (root) {
        root.remove();
      }
    }
  };

  function createUserRow(user: User): HTMLElement {
    const row = document.createElement('div');
    row.className = 'user-row';

    const name = document.createElement('div');
    name.className = 'user-name';
    name.innerHTML = `<strong>${user.name}</strong><br><small>${user.email}</small>`;

    const created = document.createElement('div');
    created.className = 'user-created';
    created.textContent = `Created: ${new Date(user.created_at).toLocaleDateString()}`;

    row.append(name, created);
    return row;
  }

  function showCreateUserModal(): void {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';

    const content = document.createElement('div');
    content.className = 'modal';

    const title = document.createElement('h2');
    title.textContent = 'Create New User';

    const form = document.createElement('form');

    const nameField = createFormField('Name', 'name', 'text');
    const emailField = createFormField('Email', 'email', 'email');
    const passwordField = createFormField('Password', 'password', 'password');

    const actions = document.createElement('div');
    actions.className = 'modal-actions';

    const cancelBtn = createButton({
      label: 'Cancel',
      kind: 'secondary',
      onClick: () => modal.remove()
    });

    const submitBtn = createButton({
      label: 'Create',
      kind: 'primary',
      type: 'submit'
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = (document.getElementById('form-name') as HTMLInputElement).value.trim();
      const email = (document.getElementById('form-email') as HTMLInputElement).value.trim();
      const password = (document.getElementById('form-password') as HTMLInputElement).value;

      if (!name || !email || !password) {
        alert('All fields are required');
        return;
      }

      try {
        await userService.createUser({ name, email, password });
        modal.remove();
        location.reload(); // Reload to show new user
      } catch (error) {
        alert('Failed to create user');
        console.error('Failed to create user:', error);
      }
    });

    form.append(nameField, emailField, passwordField);
    actions.append(cancelBtn, submitBtn);
    content.append(title, form, actions);
    modal.append(content);

    document.body.append(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  function createFormField(label: string, id: string, type: string): HTMLElement {
    const field = document.createElement('div');
    field.className = 'form-group';

    const labelEl = document.createElement('label');
    labelEl.htmlFor = `form-${id}`;
    labelEl.textContent = label;

    const input = document.createElement('input');
    input.id = `form-${id}`;
    input.name = id;
    input.type = type;
    input.required = true;

    field.append(labelEl, input);
    return field;
  }
}
