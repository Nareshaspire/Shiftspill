import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { DisputeModal } from './components/DisputeModal';
import { EmployerDirectory } from './components/EmployerDirectory';
import { EmployerProfileModal } from './components/EmployerProfileModal';
import { FeedToolbar } from './components/FeedToolbar';
import { ModerationQueueModal } from './components/ModerationQueueModal';
import { Navbar } from './components/Navbar';
import { PostCard } from './components/PostCard';
import { PostComposerModal } from './components/PostComposerModal';
import { PostDetailModal } from './components/PostDetailModal';
import { VerificationModal } from './components/VerificationModal';
import type {
  ActiveTab,
  AppState,
  DisputeReport,
  Employer,
  EmployerCategory,
  Post,
  SortOption,
  UserSession,
} from './types/shiftspill';
import { computeEmployerStats, filterAndSortPosts } from './utils/aggregation';
import { generateAnonymousHandle } from './utils/campusAuth';
import { loadAppState, saveAppState } from './utils/storage';

interface ToastMessage {
  id: string;
  phase: 'pending_mod' | 'published' | 'info';
  text: string;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('feed');

  // Feed filters
  const [selectedCategory, setSelectedCategory] = useState<EmployerCategory | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Drawers
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [modQueueOpen, setModQueueOpen] = useState(false);
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [activeEmployerId, setActiveEmployerId] = useState<string | null>(null);
  const [disputeTarget, setDisputeTarget] = useState<{
    post?: Post;
    employer: Employer;
  } | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Persist every state change to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Auto-dismiss info toasts
  useEffect(() => {
    if (!toast || toast.phase === 'pending_mod') return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const employerMap = useMemo(
    () => new Map(state.employers.map((emp) => [emp.id, emp])),
    [state.employers],
  );

  const visiblePosts = useMemo(
    () =>
      filterAndSortPosts(state.posts, state.employers, {
        category: selectedCategory,
        sort: sortBy,
        searchQuery,
      }),
    [state.posts, state.employers, selectedCategory, sortBy, searchQuery],
  );

  const activePost = useMemo(
    () => state.posts.find((p) => p.id === activePostId) ?? null,
    [state.posts, activePostId],
  );

  const activePostEmployer = activePost
    ? employerMap.get(activePost.employerId) ?? null
    : null;

  const activeEmployer = useMemo(
    () => state.employers.find((e) => e.id === activeEmployerId) ?? null,
    [state.employers, activeEmployerId],
  );

  const campusSummary = useMemo(() => {
    const totalPosts = state.posts.length;
    const onTimeCount = state.posts.filter(
      (p) => p.payReliability === 'On Time',
    ).length;
    const totalConfirmations = state.posts.reduce(
      (acc, p) => acc + p.confirmations,
      0,
    );
    const topEmployers = state.employers
      .map((emp) => ({
        employer: emp,
        stats: computeEmployerStats(emp, state.posts),
      }))
      .sort((a, b) => b.stats.totalConfirmations - a.stats.totalConfirmations)
      .slice(0, 3);

    return {
      totalPosts,
      onTimePct: totalPosts > 0 ? Math.round((onTimeCount / totalPosts) * 100) : 0,
      totalConfirmations,
      topEmployers,
    };
  }, [state.posts, state.employers]);

  const handleUpdateSession = (nextSession: UserSession) => {
    setState((prev) => ({ ...prev, session: nextSession }));
  };

  const handleQuickRegenerateHandle = () => {
    const nextHandle = generateAnonymousHandle(state.session.handle);
    setState((prev) => ({
      ...prev,
      session: { ...prev.session, handle: nextHandle },
    }));
    setToast({
      id: `toast-${Date.now()}`,
      phase: 'info',
      text: `Anonymous handle rotated to ${nextHandle}.`,
    });
  };

  const handleToggleUpvote = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const nextUpvoted = !post.upvotedByMe;
        return {
          ...post,
          upvotedByMe: nextUpvoted,
          upvotes: Math.max(0, post.upvotes + (nextUpvoted ? 1 : -1)),
        };
      }),
    }));
  };

  const handleToggleConfirm = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const nextConfirmed = !post.confirmedByMe;
        return {
          ...post,
          confirmedByMe: nextConfirmed,
          confirmations: Math.max(0, post.confirmations + (nextConfirmed ? 1 : -1)),
        };
      }),
    }));
  };

  const handleAddComment = (postId: string, body: string) => {
    const newComment = {
      id: `c-${Date.now()}`,
      postId,
      handle: state.session.handle,
      campusTag: state.session.campusName,
      body,
      createdAt: Date.now(),
    };

    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId
          ? { ...post, comments: [...post.comments, newComment] }
          : post,
      ),
    }));
  };

  const handleCreatePost = (payload: {
    post: Omit<
      Post,
      'id' | 'createdAt' | 'upvotes' | 'confirmations' | 'comments' | 'status'
    >;
    newEmployer?: Omit<Employer, 'id'>;
  }) => {
    const now = Date.now();
    const newEmployerId = payload.newEmployer
      ? `emp-${now}`
      : payload.post.employerId;

    const createdEmployer: Employer | null = payload.newEmployer
      ? { id: newEmployerId, ...payload.newEmployer }
      : null;

    const postId = `post-${now}`;
    const newPost: Post = {
      ...payload.post,
      id: postId,
      employerId: newEmployerId,
      createdAt: now,
      upvotes: 1,
      upvotedByMe: true,
      confirmations: 1,
      confirmedByMe: true,
      comments: [],
      status: 'pending_mod',
    };

    setState((prev) => ({
      ...prev,
      employers: createdEmployer
        ? [createdEmployer, ...prev.employers]
        : prev.employers,
      posts: [newPost, ...prev.posts],
    }));

    setActiveTab('feed');
    setSortBy('recent');
    setSelectedCategory('All');

    setToast({
      id: `toast-${now}`,
      phase: 'pending_mod',
      text: 'pending_mod → Checking campus safety rules...',
    });

    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId ? { ...p, status: 'published' } : p,
        ),
      }));
      setToast({
        id: `toast-${now}-pub`,
        phase: 'published',
        text: 'pending_mod → published: Your anonymous spill is live.',
      });
    }, 650);
  };

  const handleSubmitDispute = (
    report: Omit<DisputeReport, 'id' | 'createdAt' | 'status'>,
  ) => {
    const newReport: DisputeReport = {
      ...report,
      id: `disp-${Date.now()}`,
      createdAt: Date.now(),
      status: 'In Review',
    };

    setState((prev) => ({
      ...prev,
      disputes: [newReport, ...prev.disputes],
    }));

    setToast({
      id: `toast-${Date.now()}`,
      phase: 'info',
      text: `Dispute logged to Moderation Queue for ${report.employerName}.`,
    });
  };

  const handleToggleDisputeStatus = (disputeId: string) => {
    setState((prev) => ({
      ...prev,
      disputes: prev.disputes.map((d) =>
        d.id === disputeId
          ? { ...d, status: d.status === 'In Review' ? 'Resolved' : 'In Review' }
          : d,
      ),
    }));
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        session={state.session}
        disputeCount={state.disputes.length}
        onOpenVerify={() => setVerifyOpen(true)}
        onOpenComposer={() => setComposerOpen(true)}
        onOpenModeration={() => setModQueueOpen(true)}
      />

      {/* Active Campus & Anonymous Handle Identity Bar */}
      <div className="bg-zinc-900/50 border-b border-zinc-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-zinc-300 min-w-0">
            <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-zinc-100 truncate max-w-[130px] sm:max-w-none">
              {state.session.campusName}
            </span>
            <span aria-hidden="true" className="text-zinc-600 hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-emerald-300 whitespace-nowrap">
              <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Decoupled</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setVerifyOpen(true)}
              aria-label="Manage campus verification and anonymous handle"
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 text-xs font-mono text-amber-300 inline-flex items-center gap-1.5 transition-colors max-w-[170px] sm:max-w-none"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span data-testid="header-handle" className="truncate">
                {state.session.handle}
              </span>
            </button>
            <button
              type="button"
              onClick={handleQuickRegenerateHandle}
              aria-label="Regenerate anonymous handle"
              title="Regenerate handle"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
          {/* Primary Column */}
          <div className="min-w-0 space-y-5">
            {activeTab === 'feed' ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-zinc-50 tracking-tight">
                      The Spill Feed
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                      Real pay checks, shift policies, and manager vibes around{' '}
                      {state.session.campusName}.
                    </p>
                  </div>
                </div>

                <FeedToolbar
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  resultCount={visiblePosts.length}
                />

                {visiblePosts.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-zinc-900/70 border border-zinc-800 text-center space-y-3">
                    <h2 className="text-base font-semibold text-zinc-100">
                      No matching spills found
                    </h2>
                    <p className="text-sm text-zinc-400 max-w-md mx-auto">
                      Try clearing your search or switching employer categories, or post
                      the first report for this spot.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('All');
                          setSearchQuery('');
                        }}
                        className="min-h-[40px] px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-100"
                      >
                        Clear Filters
                      </button>
                      <button
                        type="button"
                        onClick={() => setComposerOpen(true)}
                        className="min-h-[40px] px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-semibold text-zinc-950 inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Spill the Tea</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {visiblePosts.map((post) => {
                      const employer = employerMap.get(post.employerId);
                      if (!employer) return null;
                      return (
                        <PostCard
                          key={post.id}
                          post={post}
                          employer={employer}
                          onToggleUpvote={handleToggleUpvote}
                          onToggleConfirm={handleToggleConfirm}
                          onOpenComments={setActivePostId}
                          onOpenDispute={(p, emp) =>
                            setDisputeTarget({ post: p, employer: emp })
                          }
                          onOpenEmployer={setActiveEmployerId}
                        />
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <EmployerDirectory
                employers={state.employers}
                posts={state.posts}
                onSelectEmployer={setActiveEmployerId}
              />
            )}
          </div>

          {/* Desktop Context Rail */}
          <aside className="hidden lg:block space-y-4 sticky top-24">
            <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-zinc-100">
                  Campus Pulse
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Live totals across {state.employers.length} local employers
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800">
                <div>
                  <div className="text-[11px] text-zinc-500">Total Spills</div>
                  <div className="font-mono tabular-nums text-lg font-bold text-zinc-50">
                    {campusSummary.totalPosts}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">On-Time Pay</div>
                  <div className="font-mono tabular-nums text-lg font-bold text-emerald-400">
                    {campusSummary.onTimePct}%
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-[11px] text-zinc-500">
                    Verified Shift Confirmations
                  </div>
                  <div className="font-mono tabular-nums text-lg font-bold text-amber-300">
                    {campusSummary.totalConfirmations}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-zinc-100">
                  Most Confirmed Spots
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('employers')}
                  className="text-xs text-amber-400 hover:text-amber-300"
                >
                  View all
                </button>
              </div>

              <div className="divide-y divide-zinc-800/80">
                {campusSummary.topEmployers.map(({ employer, stats }) => (
                  <button
                    key={employer.id}
                    type="button"
                    onClick={() => setActiveEmployerId(employer.id)}
                    className="w-full py-2.5 text-left group flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-zinc-200 group-hover:text-amber-300 truncate">
                        {employer.name}
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {employer.locationHint} · {stats.onTimePayPct}% on-time
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-zinc-400 shrink-0">
                      {stats.totalConfirmations}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Status Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="status-toast"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 shadow-2xl flex items-center gap-2.5 text-xs font-medium text-zinc-100"
        >
          {toast.phase === 'pending_mod' ? (
            <Clock className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className="w-4 h-4 text-emerald-400 shrink-0"
              aria-hidden="true"
            />
          )}
          <span className="font-mono leading-snug">{toast.text}</span>
        </div>
      )}

      {/* Modals */}
      <VerificationModal
        isOpen={verifyOpen}
        session={state.session}
        onClose={() => setVerifyOpen(false)}
        onUpdateSession={handleUpdateSession}
      />

      <PostComposerModal
        isOpen={composerOpen}
        employers={state.employers}
        session={state.session}
        onClose={() => setComposerOpen(false)}
        onOpenVerify={() => {
          setComposerOpen(false);
          setVerifyOpen(true);
        }}
        onSubmitPost={handleCreatePost}
      />

      <PostDetailModal
        post={activePost}
        employer={activePostEmployer}
        session={state.session}
        onClose={() => setActivePostId(null)}
        onToggleUpvote={handleToggleUpvote}
        onToggleConfirm={handleToggleConfirm}
        onAddComment={handleAddComment}
        onOpenDispute={(p, emp) => {
          setActivePostId(null);
          setDisputeTarget({ post: p, employer: emp });
        }}
        onOpenEmployer={(empId) => {
          setActivePostId(null);
          setActiveEmployerId(empId);
        }}
      />

      <EmployerProfileModal
        employer={activeEmployer}
        posts={state.posts}
        onClose={() => setActiveEmployerId(null)}
        onToggleUpvote={handleToggleUpvote}
        onToggleConfirm={handleToggleConfirm}
        onOpenComments={(postId) => {
          setActiveEmployerId(null);
          setActivePostId(postId);
        }}
        onOpenDispute={(p, emp) => {
          setActiveEmployerId(null);
          setDisputeTarget({ post: p, employer: emp });
        }}
      />

      <DisputeModal
        target={disputeTarget}
        onClose={() => setDisputeTarget(null)}
        onSubmitDispute={handleSubmitDispute}
      />

      <ModerationQueueModal
        isOpen={modQueueOpen}
        disputes={state.disputes}
        onClose={() => setModQueueOpen(false)}
        onToggleDisputeStatus={handleToggleDisputeStatus}
      />
    </div>
  );
}
