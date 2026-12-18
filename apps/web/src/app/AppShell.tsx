import { Suspense, useEffect, useState, type MouseEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Heart } from 'lucide-react'
import { Outlet, useLocation } from 'react-router-dom'
import { AuthModal } from '../components/AuthModal'
import { CyclingFooterName } from '../components/CyclingFooterName'
import { LoadingWheel } from '../components/LoadingWheel'
import { NavigationBar } from '../features/discovery/components/NavigationBar'
import { useWheelSpin } from '../features/discovery/useWheelSpin'
import { clearCallbackFlags, takeCallbackError, takeRecoveryMode } from '../features/auth/callback'
import { useAuth } from '../features/auth/AuthProvider'
import { CompleteProfile } from '../features/auth/CompleteProfile'
import { clearPendingAction, takePendingAction } from '../features/auth/pendingAction'
import { interactionAdapter } from '../lib/adapters/interactions'

export function AppShell() {
  const [callbackError] = useState(takeCallbackError)
  const [recoveryMode, setRecoveryMode] = useState(takeRecoveryMode)
  const [authOpen, setAuthOpen] = useState(Boolean(callbackError || recoveryMode))
  const [pendingError, setPendingError] = useState<string | null>(null)
  const [dismissedCompletion, setDismissedCompletion] = useState(() => sessionStorage.getItem('flukewheel:profile-completion-dismissed'))
  const { user, profile } = useAuth()
  const userId = user?.id
  const queryClient = useQueryClient()
  const pathname = useLocation().pathname
  const isViewer = pathname.startsWith('/viewer/')
  const hasPageGradient = ['/', '/settings', '/bookmarks', '/history', '/admin'].includes(pathname)
  const wheel = useWheelSpin()

  useEffect(() => { clearCallbackFlags() }, [])

  useEffect(() => {
    if (!userId) return
    const pending = takePendingAction()
    if (!pending) return
    const run = async () => {
      if (pending.kind === 'bookmark') await interactionAdapter.saveBookmark(pending.websiteId)
      else await interactionAdapter.setReaction(pending.websiteId, pending.kind, pending.reason ?? null)
      const interactionKey = ['interaction', userId, pending.websiteId] as const
      await queryClient.cancelQueries({ queryKey: interactionKey })
      queryClient.setQueryData(interactionKey, (current: { reaction: 'love' | 'dislike' | null; reason: string | null; bookmarked: boolean } | undefined) => ({
        reaction: pending.kind === 'bookmark' ? current?.reaction ?? null : pending.kind,
        reason: pending.kind === 'dislike' ? pending.reason ?? null : pending.kind === 'bookmark' ? current?.reason ?? null : null,
        bookmarked: pending.kind === 'bookmark' ? true : current?.bookmarked ?? false,
      }))
      await queryClient.invalidateQueries({ queryKey: interactionKey })
      if (pending.kind === 'bookmark') await queryClient.invalidateQueries({ queryKey: ['bookmarks', userId] })
      await queryClient.invalidateQueries({ queryKey: ['recommendations', userId] })
    }
    void run().catch(() => setPendingError('Your saved action could not be completed. Please try again.'))
  }, [userId, queryClient])

  function cancelAuth() { clearPendingAction(); setAuthOpen(false); setRecoveryMode(false) }

  function skipToMain(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    const main = [...document.querySelectorAll<HTMLElement>('main#main-content')]
      .find((element) => element.getClientRects().length > 0)
    if (!main) return
    main.tabIndex = -1
    main.focus({ preventScroll: true })
    main.scrollIntoView({ block: 'start' })
  }

  return (
    <div className={`app-shell${hasPageGradient ? ' app-shell--page-gradient' : ''}`}>
      <a className="skip-link" href="#main-content" onClick={skipToMain}>
        Skip to main content
      </a>
      <NavigationBar onOpenAuth={() => setAuthOpen(true)} wheel={wheel} />
      {pendingError && <p className="toolbar-error" role="alert">{pendingError}</p>}
      <Suspense fallback={<LoadingWheel />}>
        <Outlet context={{ openAuth: () => setAuthOpen(true), spinWheel: wheel.bump, spinBusy: wheel.bumping }} />
      </Suspense>
      {!isViewer && (
        <footer className="site-footer">
          <div className="site-footer__credit">
            <span>made with</span>
            <Heart aria-label="love" fill="currentColor" />
            <span className="site-footer__by">by</span>
            <a href="https://shaunschwegler.github.io/"><CyclingFooterName /></a>
          </div>
          <small className="site-footer__copyright">© Flukewheel, 2027</small>
        </footer>
      )}
      {authOpen && <AuthModal initialError={callbackError} initialMode={recoveryMode ? 'new-password' : 'login'} onAuthenticated={() => { setAuthOpen(false); setRecoveryMode(false) }} onClose={cancelAuth} open />}
      {!authOpen && userId && profile?.id === userId && !profile.username && dismissedCompletion !== userId && (
        <CompleteProfile
          onComplete={() => { sessionStorage.removeItem('flukewheel:profile-completion-dismissed'); setDismissedCompletion(null) }}
          onDismiss={() => { sessionStorage.setItem('flukewheel:profile-completion-dismissed', userId); setDismissedCompletion(userId) }}
        />
      )}
    </div>
  )
}
