import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Home.css';

const apiBase = import.meta.env.VITE_BASE || 'http://localhost:5000';

export default function Home({ user, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({ heading: '', content: '', imageUrl: '' });
  const [editingId, setEditingId] = useState(null);
  const [showNewNote, setShowNewNote] = useState(false);
  const [status, setStatus] = useState({ message: '', type: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const getNoteImage = (note) => {
    if (note.imageUrl?.trim()) {
      return note.imageUrl;
    }
    const seed = encodeURIComponent(note.heading || 'note');
    return `https://api.dicebear.com/6.x/thumbs/svg?seed=${seed}&scale=100&backgroundType=gradient`;
  };

  const getFallbackImage = (note) => {
    const seed = encodeURIComponent(note.heading || 'note');
    return `https://api.dicebear.com/6.x/thumbs/svg?seed=${seed}&scale=100&backgroundType=gradient`;
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    setLoading(true);
    setStatus({ message: '', type: '' });
    try {
      const response = await fetch(`${apiBase}/allnotebooks`);
      const result = await response.json();
      setNotes(result.allnotebooks || []);
    } catch (error) {
      setStatus({ message: 'Failed to load notes', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ message: '', type: '' });

    if (!form.heading.trim() || !form.content.trim()) {
      setStatus({ message: 'Please fill in all fields', type: 'error' });
      return;
    }

    try {
      if (editingId) {
        const response = await fetch(`${apiBase}/update/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        if (!response.ok) throw new Error('Update failed');
        setStatus({ message: 'Note updated successfully', type: 'success' });
      } else {
        const response = await fetch(`${apiBase}/CreateNotebook`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        if (!response.ok) throw new Error('Create failed');
        setStatus({ message: 'Note created successfully', type: 'success' });
      }
      setForm({ heading: '', content: '', imageUrl: '' });
      setEditingId(null);
      loadNotes();
    } catch (error) {
      setStatus({ message: error.message, type: 'error' });
    }
  };

  const handleEdit = (note) => {
    setEditingId(note._id);
    setForm({ heading: note.heading, content: note.content, imageUrl: note.imageUrl || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      const response = await fetch(`${apiBase}/api/delete-note/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Delete failed');
      setStatus({ message: 'Note deleted', type: 'success' });
      loadNotes();
    } catch (error) {
      setStatus({ message: error.message, type: 'error' });
    }
  };

  const handleLogoutClick = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-content">
          <div>
            <h1>My Notebooks</h1>
            <p>Welcome, {user?.name || 'User'}</p>
          </div>
          <div className="header-actions">
            <button
              className="admin-button"
              onClick={() => setShowNewNote((visible) => !visible)}
            >
              {showNewNote ? 'Close Add Note' : 'Add New Note'}
            </button>
            <button className="logout-button" onClick={handleLogoutClick}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="home-layout">
        <main className="main-content">
          {showNewNote && (
            <section className="form-card">
              <h2>{editingId ? '✏️ Edit Note' : '📝 New Note'}</h2>
              {status.message && <div className={`status-message ${status.type}`}>{status.message}</div>}

              <form onSubmit={handleSubmit} className="note-form">
                <div className="form-group">
                  <label htmlFor="heading">Heading</label>
                  <input
                    id="heading"
                    type="text"
                    value={form.heading}
                    onChange={(e) => setForm({ ...form, heading: e.target.value })}
                    placeholder="Enter note title"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="imageUrl">Image URL (optional)</label>
                  <input
                    id="imageUrl"
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                  <small>Enter an image URL to make this note visually unique.</small>
                </div>

                <div className="form-group">
                  <label htmlFor="content">Content</label>
                  <textarea
                    id="content"
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    placeholder="Write your thoughts here..."
                    rows="6"
                    required
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn-primary">
                    {editingId ? 'Update Note' : 'Save Note'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setEditingId(null);
                        setForm({ heading: '', content: '' });
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>
          )}

          <section className="notes-section">
            <div className="notes-header">
              <h2>📚 Your Notes</h2>
              <button className="btn-refresh" onClick={loadNotes}>
                🔄 Refresh
              </button>
            </div>

            {loading ? (
              <div className="loading">Loading your notes...</div>
            ) : notes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <p>No notes yet. Create your first note above!</p>
              </div>
            ) : (
              <div className="notes-grid">
                {notes.map((note) => (
                  <article key={note._id} className="note-item">
                    <div className="note-image-wrapper">
                      <img
                        src={getNoteImage(note)}
                        alt={note.heading || 'Note image'}
                        className="note-image"
                        loading="lazy"
                        onError={(event) => {
                          const fallback = getFallbackImage(note);
                          if (event.currentTarget.src !== fallback) {
                            event.currentTarget.src = fallback;
                          } else {
                            event.currentTarget.style.display = 'none';
                          }
                        }}
                      />
                    </div>
                    <div className="note-content">
                      <h3>{note.heading}</h3>
                      <p>{note.content.substring(0, 100)}...</p>
                    </div>
                    <div className="note-footer">
                      <button className="btn-edit" onClick={() => handleEdit(note)}>
                        ✏️ Edit
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(note._id)}>
                        🗑️ Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
