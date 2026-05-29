import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Home from './pages/Home';
import './App.css';

const apiBase = import.meta.env.VITE_BASE || 'http://localhost:5000';

const fetchNotes = async () => {
  const response = await fetch(`${apiBase}/allnotebooks`);
  if (!response.ok) {
    throw new Error('Unable to fetch notes');
  }
  const data = await response.json();
  return data.allnotebooks || [];
};

const createNote = async (payload) => {
  const response = await fetch(`${apiBase}/CreateNotebook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error('Unable to create note');
  }
  return response.json();
};

const updateNote = async (id, payload) => {
  const response = await fetch(`${apiBase}/update/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error('Unable to update note');
  }
  return response.json();
};

const deleteNote = async (id) => {
  const response = await fetch(`${apiBase}/api/delete-note/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Unable to delete note');
  }
  return response.text();
};

function App() {
  const [user, setUser] = useState(null);

  // Check if user is logged in on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('notebookUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('notebookUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('notebookUser');
  };

  return (
    <Routes>
      <Route path="/" element={user ? <Home user={user} onLogout={handleLogout} /> : <Login onLoginSuccess={handleLoginSuccess} />} />
      <Route path="/login" element={user ? <Home user={user} onLogout={handleLogout} /> : <Login onLoginSuccess={handleLoginSuccess} />} />
      <Route path="/signup" element={user ? <Home user={user} onLogout={handleLogout} /> : <SignUp onSignUpSuccess={handleLoginSuccess} />} />
      <Route path="/home" element={user ? <Home user={user} onLogout={handleLogout} /> : <Login onLoginSuccess={handleLoginSuccess} />} />
    </Routes>
  );
}

export default App;
