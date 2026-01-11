import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CodeBlock from '../components/CodeBlock';
import { getPostBySlug, formatDate } from '../utils/blog';
import { useSEO } from '../utils/useSEO';

const BlogPostPage = () => {
  const { slug } = useParams();
  const post = useMemo(() => getPostBySlug(slug), [slug]);

  // Set SEO metadata dynamically for the post
  useSEO({
    title: post ? `${post.title} | Dharmveer Singh` : 'Post Not Found | Blog',
    description: post ? post.description : 'The requested blog post could not be found.',
    type: 'article',
  });

  if (!post) {
    return (
      <div className="min-h-screen bg-[#1a1b26] text-[#c0caf5] flex flex-col justify-between selection:bg-[#7aa2f7]/30 selection:text-[#c0caf5]">
        <Navbar />
        <main className="flex-1 max-w-3xl mx-auto w-full px-4 pt-32 pb-20 flex flex-col items-center justify-center text-center">
          <div className="text-4xl mb-4 font-mono text-[#f7768e]">404 // Post Not Found</div>
          <p className="text-[#a9b1d6] mb-8 max-w-md">
            The article with slug <code className="text-[#7dcfff] font-mono">"{slug}"</code> could not be located in <code className="text-[#7dcfff] font-mono">content/blog/</code>.
          </p>
          <Link
            to="/blog"
            className="tn-btn-primary px-6 py-2.5 text-xs font-mono rounded-none no-underline flex items-center gap-2"
          >
            <span>←</span>
            <span>Back to all posts</span>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1b26] text-[#c0caf5] flex flex-col justify-between selection:bg-[#7aa2f7]/30 selection:text-[#c0caf5]">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 md:px-8 pt-28 pb-20">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#7aa2f7] hover:text-[#7dcfff] transition-colors group no-underline"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span>Back to blog archive</span>
          </Link>
        </div>

        {/* Article Header */}
        

        {/* Article Body */}
        

        {/* Article Footer & Return Nav */}
        <div className="mt-16 pt-8 border-t border-[#414868]/60 flex flex-wrap items-center justify-between gap-4">
          

          <div className="flex items-center gap-2 text-xs font-mono text-[#565f89]">
            <span>// end of post</span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlogPostPage;
