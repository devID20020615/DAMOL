import { useState, type FormEvent } from 'react';
import { Check, LogIn, Pencil, Send, Trash2, X } from 'lucide-react';
import type { GallerySocialState, PhotoCommentRecord } from '../hooks/useGallerySocial';
import AuthNoticeBanner from './AuthNoticeBanner';

interface CommentSectionProps {
  photoId: string;
  social: GallerySocialState;
  surface?: 'card' | 'darkroom';
  compact?: boolean;
}

function formatRelativeTime(timestampMs: number): string {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestampMs) / 1000));
  if (diffSeconds < 45) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestampMs).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'V';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CommentSection({
  photoId,
  social,
  surface = 'card',
  compact = false,
}: CommentSectionProps) {
  const [draft, setDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const comments: PhotoCommentRecord[] = social.commentsByPhotoId[photoId] || [];
  const isDarkroom = surface === 'darkroom';

  const borderClass = isDarkroom ? 'border-white/12' : 'border-[var(--border)]';
  const inputBgClass = isDarkroom
    ? 'bg-white/[0.04] border-white/15 text-slate-100 placeholder:text-slate-400 focus:border-[#ffb82b]'
    : 'bg-[var(--bg)] border-[var(--border-strong)] text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)]';
  const subtleTextClass = isDarkroom ? 'text-slate-400' : 'text-[var(--muted)]';
  const bodyTextClass = isDarkroom ? 'text-slate-200' : 'text-[var(--fg)]';
  const hoverAccentClass = isDarkroom ? 'hover:text-[#ffb82b]' : 'hover:text-[var(--accent)]';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || trimmed.length > 500 || submitting) return;

    setSubmitting(true);
    try {
      const ok = await social.addComment(photoId, trimmed);
      if (ok) {
        setDraft('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (comment: PhotoCommentRecord) => {
    setEditingId(comment.id);
    setEditDraft(comment.text);
  };

  const handleSaveEdit = async (commentId: string) => {
    const trimmed = editDraft.trim();
    if (!trimmed || trimmed.length > 500 || savingEdit) return;
    setSavingEdit(true);
    try {
      const ok = await social.editComment(commentId, trimmed);
      if (ok) {
        setEditingId(null);
        setEditDraft('');
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (deletingId) return;
    setDeletingId(commentId);
    try {
      await social.deleteComment(commentId);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <AuthNoticeBanner social={social} surface={surface} />
      {/* Comment Composer */}
      {social.user ? (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <label htmlFor={`comment-input-${surface}-${photoId}`} className="sr-only">
            Write a comment on this photograph
          </label>
          <textarea
            id={`comment-input-${surface}-${photoId}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={500}
            rows={compact ? 2 : 3}
            placeholder="Share an observation, critique, or appreciation for this photograph..."
            className={`w-full rounded-md border px-3.5 py-2.5 text-sm leading-relaxed outline-none transition-colors duration-150 resize-none ${inputBgClass}`}
          />
          <div className="flex items-center justify-between gap-3">
            <span className={`font-mono text-[11px] tabular-nums ${subtleTextClass}`}>
              {draft.trim().length} / 500
            </span>
            <button
              type="submit"
              disabled={submitting || draft.trim().length === 0 || draft.trim().length > 500}
              className={`inline-flex items-center justify-center gap-1.5 px-4 min-h-[38px] rounded-md text-xs font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                isDarkroom
                  ? 'bg-[#ffb82b] text-[#0b1220] hover:bg-[#ffc652]'
                  : 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
              }`}
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{submitting ? 'Posting…' : 'Post comment'}</span>
            </button>
          </div>
        </form>
      ) : (
        <div
          className={`rounded-md border px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 ${borderClass} ${
            isDarkroom ? 'bg-white/[0.03]' : 'bg-[var(--bg)]/70'
          }`}
        >
          <p className={`text-xs sm:text-sm ${subtleTextClass}`}>
            Sign in with Google to leave a comment on this photograph.
          </p>
          <button
            type="button"
            onClick={() => void social.signIn()}
            disabled={social.authBusy}
            className={`inline-flex items-center justify-center gap-2 px-3.5 min-h-[38px] rounded-md text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap disabled:opacity-50 ${
              isDarkroom
                ? 'bg-[#ffb82b] text-[#0b1220] hover:bg-[#ffc652]'
                : 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{social.authBusy ? 'Opening…' : 'Sign in with Google'}</span>
          </button>
        </div>
      )}

      {/* Comments List */}
      <div
        className={`space-y-3 ${
          compact ? 'max-h-[260px]' : 'max-h-[340px]'
        } overflow-y-auto overscroll-contain pr-1`}
      >
        {social.dataLoading ? (
          <p className={`text-xs py-3 ${subtleTextClass}`}>Loading visitor notes…</p>
        ) : comments.length === 0 ? (
          <p className={`text-xs sm:text-sm py-3 ${subtleTextClass}`}>
            No comments yet. Be the first to share a note about this photograph.
          </p>
        ) : (
          comments.map((comment) => {
            const isOwner = Boolean(social.user && social.user.uid === comment.userId);
            const canDelete = isOwner || social.isCuratorAdmin;
            const isEditing = editingId === comment.id;

            return (
              <div
                key={comment.id}
                className={`pt-3 first:pt-0 border-t first:border-t-0 ${borderClass}`}
              >
                <div className="flex items-start gap-2.5">
                  {comment.authorPhotoUrl ? (
                    <img
                      src={comment.authorPhotoUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover shrink-0 border border-white/15 mt-0.5"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className={`w-7 h-7 rounded-full shrink-0 mt-0.5 flex items-center justify-center text-[11px] font-semibold ${
                        isDarkroom
                          ? 'bg-white/10 text-[#ffb82b]'
                          : 'bg-[var(--accent)]/15 text-[var(--accent)]'
                      }`}
                    >
                      {getInitials(comment.authorName)}
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                        <span className={`text-xs font-semibold truncate ${bodyTextClass}`}>
                          {comment.authorName}
                        </span>
                        <span className={`font-mono text-[11px] ${subtleTextClass}`}>
                          {formatRelativeTime(comment.createdAtMs)}
                          {comment.updatedAtMs ? ' · edited' : ''}
                        </span>
                      </div>

                      {(isOwner || canDelete) && !isEditing && (
                        <div className="flex items-center gap-1 shrink-0">
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => handleStartEdit(comment)}
                              className={`p-1.5 rounded hover:bg-white/5 transition-colors duration-150 cursor-pointer ${subtleTextClass} ${hoverAccentClass}`}
                              aria-label="Edit comment"
                              title="Edit comment"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => void handleDelete(comment.id)}
                              disabled={deletingId === comment.id}
                              className={`p-1.5 rounded hover:bg-white/5 transition-colors duration-150 cursor-pointer disabled:opacity-40 ${subtleTextClass} hover:text-rose-400`}
                              aria-label="Delete comment"
                              title="Delete comment"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          value={editDraft}
                          onChange={(event) => setEditDraft(event.target.value)}
                          maxLength={500}
                          rows={2}
                          className={`w-full rounded-md border px-3 py-2 text-xs sm:text-sm outline-none resize-none ${inputBgClass}`}
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditDraft('');
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 min-h-[32px] rounded text-xs font-medium border cursor-pointer ${borderClass} ${subtleTextClass}`}
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Cancel</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleSaveEdit(comment.id)}
                            disabled={
                              savingEdit ||
                              editDraft.trim().length === 0 ||
                              editDraft.trim().length > 500
                            }
                            className={`inline-flex items-center gap-1 px-3 min-h-[32px] rounded text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                              isDarkroom
                                ? 'bg-[#ffb82b] text-[#0b1220]'
                                : 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{savingEdit ? 'Saving…' : 'Save'}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p
                        className={`mt-1 text-xs sm:text-sm leading-relaxed break-words whitespace-pre-wrap ${bodyTextClass}`}
                      >
                        {comment.text}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
