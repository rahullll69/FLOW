import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import {
  MessageSquare, ArrowBigUp, Sparkles, Send, Flag,
  CheckCircle2, ShieldCheck, Plus, FileText
} from 'lucide-react';
import { api } from '../lib/api';
import { FormattedText } from '../components/FormattedText';

interface Comment {
  id: string;
  author: string;
  role: 'Student' | 'CR' | 'FLOW AI';
  content: string;
  createdAt: string;
}

interface Post {
  id: string;
  channel: 'general' | 'doubts' | 'notes' | 'announcements';
  postType: 'doubt' | 'note' | 'announcement';
  author: string;
  branch: string;
  semester: string;
  section: string;
  title: string;
  body: string;
  tag: string;
  upvotedBy: string[];
  comments: Comment[];
  reportedBy: string[];
  createdAt: string;
}

interface PendingNote {
  id: string;
  title: string;
  subject: string;
  unit: string;
  author: string;
  visibility: string;
  verified: boolean;
}

const CHANNELS = [
  { id: 'all', label: 'All Channels' },
  { id: 'doubts', label: 'Doubts' },
  { id: 'notes', label: 'Notes & Resources' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'general', label: 'General' },
];

export default function CommunityPage() {
  const [channel, setChannel] = useState('all');
  const [posts, setPosts] = useState<Post[]>([]);
  const [pendingNotes, setPendingNotes] = useState<PendingNote[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [postChannel, setPostChannel] = useState<'doubts' | 'notes' | 'general'>('doubts');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [askingFlowId, setAskingFlowId] = useState<string | null>(null);
  const [showComposer, setShowComposer] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setErrorMsg(null);
      const [pRes, nRes] = await Promise.all([
        api<{ posts: Post[] }>(`/api/posts?channel=${channel}`),
        api<{ notes: PendingNote[] }>('/api/notes'),
      ]);
      setPosts(pRes.posts || []);
      setPendingNotes((nRes.notes || []).filter((n) => n.visibility === 'pending'));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not reach community backend');
    }
  }, [channel]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    try {
      const res = await api<{ post: Post }>('/api/posts', {
        method: 'POST',
        body: JSON.stringify({
          channel: postChannel,
          postType: postChannel === 'notes' ? 'note' : 'doubt',
          title,
          body,
          tag: postChannel === 'notes' ? 'Resource' : 'Doubt',
        }),
      });
      setPosts((prev) => [res.post, ...prev]);
      setTitle('');
      setBody('');
      setShowComposer(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to publish post');
    }
  };

  const handleUpvote = async (postId: string) => {
    try {
      await api(`/api/posts/${postId}/upvote`, { method: 'POST' });
      loadData();
    } catch {
      // ignore
    }
  };

  const handleAddComment = async (postId: string) => {
    const content = (commentInputs[postId] || '').trim();
    if (!content) return;
    try {
      const res = await api<{ post: Post }>(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
      setPosts((prev) => prev.map((p) => (p.id === postId ? res.post : p)));
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    } catch {
      // ignore
    }
  };

  const handleAskFlow = async (postId: string) => {
    setAskingFlowId(postId);
    try {
      const res = await api<{ post: Post }>(`/api/posts/${postId}/ask-flow`, { method: 'POST' });
      setPosts((prev) => prev.map((p) => (p.id === postId ? res.post : p)));
    } finally {
      setAskingFlowId(null);
    }
  };

  const handleReport = async (postId: string) => {
    try {
      await api(`/api/posts/${postId}/report`, { method: 'POST' });
      loadData();
    } catch {
      // ignore
    }
  };

  const handleApproveNote = async (noteId: string) => {
    try {
      await api(`/api/notes/${noteId}/visibility`, {
        method: 'PATCH',
        body: JSON.stringify({ visibility: 'approved' }),
      });
      setPendingNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#8C8880] mb-1">
              B.Tech CSE · Sem 5 · Section CSE-5-A
            </p>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1B1B1B]">
              Campus Study Community
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShowComposer((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#181818] text-[#FAF9F5] text-xs font-semibold cursor-pointer self-start"
          >
            <Plus className="w-3.5 h-3.5" /> New Post
          </button>
        </div>

        {/* Channel Switcher */}
        {errorMsg && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-red-50 text-red-700 text-xs flex items-center justify-between">
            <span>{errorMsg}</span>
            <button type="button" onClick={loadData} className="underline font-semibold cursor-pointer">
              Retry
            </button>
          </div>
        )}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
          {CHANNELS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setChannel(c.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                channel === c.id
                  ? 'bg-[#181818] text-[#FAF9F5]'
                  : 'bg-white/75 text-[#8C8880] hover:text-[#1B1B1B]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Composer */}
        {showComposer && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleCreatePost}
            className="bg-white/80 backdrop-blur-xl rounded-2xl p-5 mb-6 shadow-[0_8px_24px_rgba(0,0,0,0.04)] space-y-3"
          >
            <div className="flex items-center gap-2">
              {(['doubts', 'notes', 'general'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setPostChannel(ch)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    postChannel === ch ? 'bg-[#181818] text-[#FAF9F5]' : 'bg-[#F0EFEB] text-[#8C8880]'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Post title (e.g., Doubt in OS Deadlock Avoidance)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] text-xs text-[#1B1B1B] focus:outline-none"
            />
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Explain your question or share a resource..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] text-xs text-[#1B1B1B] focus:outline-none resize-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#181818] text-[#FAF9F5] text-xs font-semibold cursor-pointer"
              >
                Publish Post
              </button>
            </div>
          </motion.form>
        )}

        {/* Pending Shared Notes Approval Queue (CR / Admin) */}
        {pendingNotes.length > 0 && (
          <div className="bg-amber-50/70 backdrop-blur-xl rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <h2 className="text-xs font-bold text-[#1B1B1B]">
                Pending Shared Notes ({pendingNotes.length}) — CR Approval Queue
              </h2>
            </div>
            <div className="space-y-2">
              {pendingNotes.map((n) => (
                <div key={n.id} className="flex items-center justify-between gap-3 bg-white/80 rounded-xl px-3.5 py-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-[#8C8880] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1B1B1B] truncate">{n.title}</p>
                      <p className="text-[10px] text-[#8C8880]">{n.subject} · {n.unit} · by {n.author}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApproveNote(n.id)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="w-3 h-3" /> Approve & Verify
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Posts Feed */}
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-white/75 backdrop-blur-xl rounded-2xl p-5 shadow-[0_6px_24px_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#8C8880]">
                  <span className="font-semibold text-[#1B1B1B]">{post.author}</span>
                  <span>·</span>
                  <span>{post.section}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#F0EFEB] text-[#1B1B1B] font-medium">
                    {post.tag}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAskFlow(post.id)}
                    disabled={askingFlowId === post.id}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#181818] text-[#FAF9F5] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3 h-3" />
                    {askingFlowId === post.id ? 'Thinking...' : 'Ask FLOW'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReport(post.id)}
                    className="p-1.5 rounded-lg text-[#8C8880] hover:text-red-500 cursor-pointer"
                    title="Report post"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-base font-bold text-[#1B1B1B] mb-1.5">{post.title}</h3>
              <p className="text-xs text-[#1B1B1B]/80 leading-relaxed mb-4">{post.body}</p>

              <div className="flex items-center gap-4 text-xs text-[#8C8880] mb-3">
                <button
                  type="button"
                  onClick={() => handleUpvote(post.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF9F5] hover:bg-[#F0EFEB] text-[#1B1B1B] font-medium cursor-pointer"
                >
                  <ArrowBigUp className="w-4 h-4" /> {post.upvotedBy.length}
                </button>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" /> {post.comments.length} replies
                </span>
              </div>

              {/* Comments */}
              {post.comments.length > 0 && (
                <div className="space-y-2 mb-3 pl-3 border-l-2 border-[#E5E3DD]">
                  {post.comments.map((c) => (
                    <div
                      key={c.id}
                      className={`p-3 rounded-xl text-xs ${
                        c.role === 'FLOW AI' ? 'bg-[#181818]/5' : 'bg-[#FAF9F5]'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-[#1B1B1B]">{c.author}</span>
                        {c.role === 'FLOW AI' && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#181818] text-[#FAF9F5]">
                            AI Bot
                          </span>
                        )}
                      </div>
                      <FormattedText text={c.content} className="text-[#1B1B1B]/85 leading-relaxed" />
                    </div>
                  ))}
                </div>
              )}

              {/* Add Comment */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentInputs[post.id] || ''}
                  onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                  placeholder="Write a helpful reply..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[#FAF9F5] text-xs text-[#1B1B1B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddComment(post.id)}
                  className="p-2 rounded-xl bg-[#181818] text-[#FAF9F5] cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
