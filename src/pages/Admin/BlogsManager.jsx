import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, FileText, Sparkles, Loader, X } from 'lucide-react';

const BlogsManager = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [seoRunning, setSeoRunning] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [keywords, setKeywords] = useState('');
  const [status, setStatus] = useState('published');
  
  // AI topic query input
  const [aiTopic, setAiTopic] = useState('');

  const fetchBlogs = async () => {
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data = await res.json();
        setBlogs(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem('token');
    const payload = {
      title,
      content,
      image_url: imageUrl || null,
      meta_title: metaTitle || null,
      meta_desc: metaDesc || null,
      keywords: keywords || null,
      status
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/blogs/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/blogs/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setEditingId(null);
        setTitle('');
        setContent('');
        setImageUrl('');
        setMetaTitle('');
        setMetaDesc('');
        setKeywords('');
        setStatus('published');
        setAiTopic('');
        await fetchBlogs();
      } else {
        alert("Failed to save article.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (blog) => {
    setEditingId(blog.id);
    setTitle(blog.title);
    setContent(blog.content);
    setImageUrl(blog.image_url || '');
    setMetaTitle(blog.meta_title || '');
    setMetaDesc(blog.meta_desc || '');
    setKeywords(blog.keywords || '');
    setStatus(blog.status);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this article?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/blogs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setBlogs(prev => prev.filter(b => b.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI Blog Post Generation
  const handleAIGenerateBlog = async () => {
    if (!aiTopic.trim()) {
      alert("Please enter an article topic for the AI generator.");
      return;
    }
    try {
      setGenerating(true);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/ai/blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ topic: aiTopic })
      });

      if (res.ok) {
        const data = await res.json();
        const generatedText = data.response;
        
        // Parse Title out of generated markdown if present
        let parsedTitle = aiTopic;
        let parsedContent = generatedText;
        
        if (generatedText.startsWith("# ")) {
          const lines = generatedText.split("\n");
          parsedTitle = lines[0].replace("# ", "").trim();
          parsedContent = lines.slice(1).join("\n").trim();
        }

        setTitle(parsedTitle);
        setContent(parsedContent);
        
        // Suggest general titles
        setMetaTitle(parsedTitle.slice(0, 55));
        setMetaDesc(`Learn all about ${aiTopic} by Ranjitha Majeti, Varshini Beauty Parlour Chirala. Check details.`);
      } else {
        alert("Failed to communicate with AI Blog generator.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  // AI SEO Optimizer suggestion tool
  const handleAISeoSuggest = async () => {
    if (!content.trim()) {
      alert("Write some article content first to run the SEO suggestions.");
      return;
    }
    try {
      setSeoRunning(true);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/ai/seo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: content.slice(0, 1000) }) // send first portion
      });

      if (res.ok) {
        const data = await res.json();
        alert(`AI SEO SUGGESTIONS:\n\n${data.response}`);
        
        // Quickly parse details if match format or write keywords
        setKeywords("makeup, beauty parlour, chirala, bridal styling, ranjitha");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSeoRunning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader className="animate-spin text-[#D4A373] w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
      {/* List Blogs */}
      <div className="lg:col-span-6 space-y-6">
        <div>
          <h2 className="font-serif text-[#D4A373] text-2xl font-bold flex items-center gap-2">
            <FileText className="text-[#D4A373]" /> Blog Articles Manager
          </h2>
          <p className="text-text-muted text-xs mt-1">Publish and edit skincare and bridal fashion articles.</p>
        </div>

        {/* AI quick generator block */}
        <div className="bg-[#121214] border border-[#D4A373]/20 p-4 rounded-lg space-y-3">
          <h4 className="font-serif text-[#D4A373] text-xs font-semibold flex items-center gap-1">
            <Sparkles size={12} /> AI Blog Article Writer
          </h4>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="e.g., South Indian Bridal Makeup Tips"
              value={aiTopic}
              onChange={e => setAiTopic(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#D4A373]"
            />
            <button 
              type="button"
              onClick={handleAIGenerateBlog}
              disabled={generating}
              className="bg-[#D4A373] hover:bg-[#b88656] text-black font-semibold px-3 py-1.5 rounded text-xs transition-colors flex items-center gap-1"
            >
              {generating ? <Loader className="animate-spin w-3 h-3 text-black" /> : <Sparkles size={12} />}
              <span>Draft</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {blogs.map(blog => (
            <div key={blog.id} className="bg-[#121214] border border-white/5 p-4 rounded flex items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="font-serif text-sm text-white font-medium">{blog.title}</h4>
                <span className="text-[9px] text-[#D4A373] block uppercase tracking-wider">{blog.status}</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleEditClick(blog)}
                  className="p-1.5 rounded bg-white/5 hover:bg-[#D4A373] text-text-muted hover:text-black transition-colors"
                >
                  <Edit2 size={12} />
                </button>
                <button 
                  onClick={() => handleDelete(blog.id)}
                  className="p-1.5 rounded bg-white/5 hover:bg-red-600 text-text-muted hover:text-white transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
          {blogs.length === 0 && (
            <div className="text-xs text-text-muted italic py-6 text-center">No blog articles saved yet.</div>
          )}
        </div>
      </div>

      {/* Editor Form */}
      <div className="lg:col-span-6 bg-[#121214] border border-white/5 p-6 rounded-lg h-fit space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-[#D4A373] text-base font-semibold">
            {editingId ? 'Edit Article' : 'Write New Article'}
          </h3>
          {editingId && (
            <button 
              onClick={() => {
                setEditingId(null);
                setTitle('');
                setContent('');
                setImageUrl('');
                setMetaTitle('');
                setMetaDesc('');
                setKeywords('');
                setStatus('published');
              }}
              className="text-[10px] text-red-400 flex items-center gap-0.5"
            >
              <X size={10} /> Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleCreateOrUpdate} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Article Title *</label>
            <input 
              type="text" 
              required
              placeholder="Enter title..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] text-text-muted uppercase">Article Body Content *</label>
              <button 
                type="button"
                onClick={handleAISeoSuggest}
                disabled={seoRunning}
                className="text-[9px] text-[#D4A373] flex items-center gap-0.5"
              >
                {seoRunning ? <Loader className="animate-spin w-2.5 h-2.5" /> : <Sparkles size={10} />}
                <span>AI SEO Suggestions</span>
              </button>
            </div>
            <textarea 
              rows="10" 
              required
              placeholder="Write content here..."
              value={content}
              onChange={e => setContent(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            ></textarea>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Image URL (Optional)</label>
            <input 
              type="text" 
              placeholder="/images/hero_bridal.png or upload image"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase">SEO Keywords</label>
              <input 
                type="text" 
                placeholder="skincare tips, bridal makeup"
                value={keywords}
                onChange={e => setKeywords(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase">Meta Title</label>
              <input 
                type="text" 
                placeholder="SEO optimized meta title"
                value={metaTitle}
                onChange={e => setMetaTitle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Meta Description</label>
            <input 
              type="text" 
              placeholder="SEO meta description snippet..."
              value={metaDesc}
              onChange={e => setMetaDesc(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <button 
            type="submit"
            disabled={saving}
            className="w-full bg-[#D4A373] hover:bg-[#b88656] text-black font-semibold py-2.5 rounded transition-colors flex items-center justify-center gap-1.5"
          >
            {saving ? (
              <Loader className="animate-spin w-3.5 h-3.5 text-black" />
            ) : (
              <>
                <Plus size={14} />
                <span>{editingId ? 'Save Edits' : 'Publish Article'}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BlogsManager;
