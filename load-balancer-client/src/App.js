// src/App.js
import React, { useState, useEffect } from 'react';

// URL API Load Balancer Anda
const API_URL = 'http://localhost:8080/api/posts';

function App() {
  const [posts, setPosts] = useState([]);
  // State untuk Form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  
  // State untuk Mode Edit
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // State Indikator
  const [connectedServer, setConnectedServer] = useState('');
  const [loading, setLoading] = useState(false);

  // --- READ: Fetch Data ---
  const fetchPosts = async () => {
    try {
      const response = await fetch(API_URL);
      const result = await response.json(); 
      
      if (result.data && Array.isArray(result.data)) {
        setPosts(result.data); // Ambil array post dari properti .data
        
        // Ambil server_id langsung dari object response (lebih akurat)
        if (result.server_id) {
          setConnectedServer(result.server_id);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      // Opsional: Set indikator error jika fetch gagal total
      setConnectedServer("Disconnected (Check Docker)"); 
    }
  };

  // Auto refresh setiap 3 detik
  useEffect(() => {
    fetchPosts();
    const interval = setInterval(fetchPosts, 3000); 
    return () => clearInterval(interval);
  }, []);

  // --- CREATE & UPDATE: Handle Submit ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (isEditing) {
      // LOGIKA UPDATE (PUT)
      try {
        await fetch(`${API_URL}/${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content }),
        });
        cancelEdit(); // Reset form ke mode normal
      } catch (error) {
        console.error("Error updating post:", error);
        alert("Gagal update data!");
      }
    } else {
      // LOGIKA CREATE (POST)
      try {
        await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content }),
        });
        setTitle('');
        setContent('');
      } catch (error) {
        console.error("Error creating post:", error);
        alert("Gagal membuat post!");
      }
    }

    setLoading(false);
    fetchPosts(); // Refresh data langsung
  };

  // --- DELETE: Handle Hapus ---
  const handleDelete = async (id) => {
    // Konfirmasi sebelum hapus
    if (!window.confirm("Yakin mau menghapus data ini?")) return;
    
    setLoading(true);
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      fetchPosts(); // Refresh list setelah hapus
    } catch (error) {
      console.error("Error deleting post:", error);
      alert("Gagal menghapus data!");
    } finally {
      setLoading(false);
    }
  };

  // --- HELPER: Masuk ke Mode Edit ---
  const handleEditClick = (post) => {
    setIsEditing(true);
    setEditId(post.id);
    setTitle(post.title);
    setContent(post.content);
    // Scroll ke atas agar user melihat form
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  };

  // --- HELPER: Batal Edit ---
  const cancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setTitle('');
    setContent('');
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800 p-4 md:p-8">
      
      {/* HEADER */}
      <div className="max-w-6xl mx-auto mb-8 bg-white p-6 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-indigo-700">Load Balancer Demo 🚀</h1>
          <p className="text-gray-500 text-sm mt-1">Full CRUD Operation Test</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Connected To</p>
          <p className="text-xl font-mono font-bold text-green-600 animate-pulse">
            {connectedServer || 'Connecting...'}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* --- KOLOM KIRI: FORM --- */}
        <div className="lg:col-span-1">
          <div className={`bg-white p-6 rounded-xl shadow-lg border-t-4 ${isEditing ? 'border-yellow-400' : 'border-indigo-500'} sticky top-8`}>
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {isEditing ? 'Edit Post ✏️' : 'Add New Post ✨'}
              </h2>
              {isEditing && (
                <button onClick={cancelEdit} className="text-xs text-red-500 hover:text-red-700 font-bold underline">
                  Batal
                </button>
              )}
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="Judul postingan..."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Content</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows="4"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                  placeholder="Isi konten..."
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 px-4 rounded-lg font-bold text-white shadow-md transition-all transform hover:-translate-y-1 
                  ${isEditing 
                    ? 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-200' 
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading ? 'Processing...' : (isEditing ? 'Update Data' : 'Post Data')}
              </button>
            </form>
          </div>
        </div>

        {/* --- KOLOM KANAN: LIST DATA --- */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-gray-700">Live Data Feed</h2>
            <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">
              Total: {posts.length}
            </span>
          </div>

          {posts.length === 0 && (
            <div className="text-center py-10 bg-white rounded-xl border-2 border-dashed border-gray-300">
              <p className="text-gray-400">Belum ada data. Silakan tambah data baru!</p>
            </div>
          )}

          {posts.map((post) => (
            <div key={post.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all group">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">{post.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-3">{post.content}</p>
                </div>
                <span className="text-xs font-mono text-gray-400 bg-gray-50 px-2 py-1 rounded">#{post.id}</span>
              </div>
              
              <div className="flex justify-between items-center pt-3 border-t border-gray-50 mt-2">
                <div className="text-xs text-gray-500">
                  Via: <span className="font-bold text-indigo-600">{post.server_id || 'Unknown'}</span>
                </div>

                {/* TOMBOL AKSI: EDIT & DELETE */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEditClick(post)}
                    className="flex items-center gap-1 text-xs font-bold text-yellow-700 bg-yellow-100 hover:bg-yellow-200 px-3 py-1.5 rounded transition-colors"
                  >
                    <span>✏️</span> Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(post.id)}
                    className="flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 hover:bg-red-200 px-3 py-1.5 rounded transition-colors"
                  >
                    <span>🗑️</span> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default App;