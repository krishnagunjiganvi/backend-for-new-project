const apiBase = import.meta.env.VITE_BASE || 'http://localhost:5000';
const noteForm = document.getElementById('note-form');
const headingInput = document.getElementById('heading');
const contentInput = document.getElementById('content');
const notesContainer = document.getElementById('notes-container');
const messageEl = document.getElementById('message');
const submitButton = document.getElementById('submit-button');
const cancelEditButton = document.getElementById('cancel-edit');
const formTitle = document.getElementById('form-title');
const refreshButton = document.getElementById('refresh-button');

let editingId = null;

const showMessage = (text, type = 'info') => {
  messageEl.textContent = text;
  messageEl.style.color = type === 'error' ? '#b91c1c' : '#166534';
};

const clearMessage = () => {
  messageEl.textContent = '';
};

const loadNotes = async () => {
  notesContainer.innerHTML = '<p class="loading">Loading notes…</p>';

  try {
    const response = await fetch(`${apiBase}/allnotebooks`);
    const result = await response.json();
    const notebooks = result.allnotebooks || [];

    if (!notebooks.length) {
      notesContainer.innerHTML = '<p class="loading">No notes yet. Add one above.</p>';
      return;
    }

    notesContainer.innerHTML = notebooks
      .map(
        (note) => `
        <article class="note-card">
          <h3>${note.heading}</h3>
          <p>${note.content}</p>
          <div class="note-actions">
            <button class="edit" data-id="${note._id}" data-heading="${encodeURIComponent(note.heading)}" data-content="${encodeURIComponent(note.content)}">Edit</button>
            <button class="delete" data-id="${note._id}">Delete</button>
          </div>
        </article>
      `
      )
      .join('');
  } catch (error) {
    notesContainer.innerHTML = '<p class="loading">Unable to load notes.</p>';
    showMessage('Failed to fetch notes. Is the backend running on http://localhost:5000?', 'error');
  }
};

const createNote = async (payload) => {
  const response = await fetch(`${apiBase}/CreateNotebook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return response.json();
};

const updateNote = async (id, payload) => {
  const response = await fetch(`${apiBase}/update/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return response.json();
};

const deleteNote = async (id) => {
  const response = await fetch(`${apiBase}/api/delete-note/${id}`, {
    method: 'DELETE',
  });
  return response.text();
};

const resetForm = () => {
  editingId = null;
  noteForm.reset();
  submitButton.textContent = 'Save Note';
  formTitle.textContent = 'Create a New Note';
  cancelEditButton.classList.add('hidden');
  clearMessage();
};

noteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage();

  const payload = {
    heading: headingInput.value.trim(),
    content: contentInput.value.trim(),
  };

  if (!payload.heading || !payload.content) {
    showMessage('Please provide both heading and content.', 'error');
    return;
  }

  try {
    if (editingId) {
      await updateNote(editingId, payload);
      showMessage('Note updated successfully.');
    } else {
      await createNote(payload);
      showMessage('Note created successfully.');
    }
    resetForm();
    loadNotes();
  } catch (error) {
    showMessage('Unable to save note. Please try again.', 'error');
  }
});

cancelEditButton.addEventListener('click', resetForm);

refreshButton.addEventListener('click', () => {
  clearMessage();
  loadNotes();
});

notesContainer.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const noteId = button.dataset.id;
  if (button.classList.contains('edit')) {
    editingId = noteId;
    headingInput.value = decodeURIComponent(button.dataset.heading);
    contentInput.value = decodeURIComponent(button.dataset.content);
    submitButton.textContent = 'Update Note';
    formTitle.textContent = 'Edit Note';
    cancelEditButton.classList.remove('hidden');
    clearMessage();
    return;
  }

  if (button.classList.contains('delete')) {
    const confirmDelete = confirm('Delete this note?');
    if (!confirmDelete) return;

    try {
      await deleteNote(noteId);
      showMessage('Note deleted successfully.');
      loadNotes();
    } catch (error) {
      showMessage('Unable to delete note. Please try again.', 'error');
    }
  }
});

window.addEventListener('load', loadNotes);
