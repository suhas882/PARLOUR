import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Loader } from 'lucide-react';

const BlogDetail = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/blogs/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setBlog(data);

          // Update browser titles dynamically for SEO
          if (data.meta_title) {
            document.title = data.meta_title;
          }
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc && data.meta_desc) {
            metaDesc.setAttribute('content', data.meta_desc);
          }
        }
      } catch (err) {
        console.error("Error fetching blog details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
        <Loader className="animate-spin text-[#D4A373] w-10 h-10" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#09090b] text-center space-y-4">
        <h3 className="font-serif text-[#D4A373] text-xl">Blog Post Not Found</h3>
        <p className="text-text-muted text-sm max-w-xs">The article you are searching for does not exist or has been archived.</p>
        <Link to="/" className="text-sm border border-white/10 px-4 py-2 rounded hover:border-[#D4A373] transition-colors">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <article className="min-h-screen bg-[#09090b] text-text-main py-20 px-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/" className="inline-flex items-center gap-1 text-xs text-[#D4A373] hover:text-white transition-colors">
          <ArrowLeft size={12} /> Back to Home
        </Link>
        
        <header className="space-y-4">
          <h1 className="text-3xl md:text-5xl font-serif text-white leading-tight">{blog.title}</h1>
          <div className="flex items-center gap-4 text-xs text-text-muted">
            <span className="flex items-center gap-1"><User size={12} /> {blog.author}</span>
            <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(blog.created_at).toLocaleDateString()}</span>
          </div>
        </header>

        {blog.image_url && (
          <div className="w-full max-h-[400px] overflow-hidden rounded-lg border border-white/5 bg-[#121214]">
            <img 
              src={blog.image_url} 
              alt={blog.title} 
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div 
          className="prose prose-invert max-w-none text-sm text-text-muted leading-relaxed space-y-4 py-6 border-t border-white/5"
          style={{ whiteSpace: 'pre-line' }}
        >
          {blog.content}
        </div>
      </div>
    </article>
  );
};

export default BlogDetail;
