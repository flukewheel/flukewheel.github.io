import { useQuery } from '@tanstack/react-query'
import { House, Menu, Plus, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { paths } from '../../../app/paths'
import { IconButton } from '../../../components/IconButton'
import { MenuDismissLayer } from '../../../components/MenuDismissLayer'
import GlassSurface from '../../../components/reactbits/GlassSurface'
import { catalogueAdapter } from '../../../lib/adapters'
import type { useWheelSpin } from '../useWheelSpin'
import { SubmissionModal } from '../../submissions/SubmissionModal'
import { useAuth } from '../../auth/AuthProvider'
import { WheelButton } from './WheelButton'
import { InterestSelector } from './InterestSelector'
import { ProfileMenu } from './ProfileMenu'
import { ReactionControls } from './ReactionControls'

interface NavigationBarProps {
  onOpenAuth: () => void
  wheel: ReturnType<typeof useWheelSpin>
}

function HeaderGlass() {
  return (
    <div aria-hidden="true" className="topbar__glass">
      <GlassSurface
        width="100%"
        height="100%"
        borderRadius={0}
        borderWidth={0.12}
        blur={30}
        opacity={0}
        backgroundOpacity={0.5}
        saturation={2.3}
        distortionScale={40}
      />
    </div>
  )
}

export function NavigationBar({ onOpenAuth, wheel }: NavigationBarProps) {
  const { user } = useAuth()
  const location = useLocation()
  const menuContext = `${location.pathname}:${user?.id ?? ''}`
  const [submissionOpen, setSubmissionOpen] = useState(false)
  const [mobile, setMobile] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 620px)').matches)
  const [mobileMenuState, setMobileMenuState] = useState({ open: false, context: menuContext })
  const mobileMenuOpen = mobileMenuState.open && mobileMenuState.context === menuContext
  const setMobileMenuOpen = useCallback((next: boolean | ((open: boolean) => boolean)) => {
    setMobileMenuState((previous) => ({
      open: typeof next === 'function' ? next(previous.open && previous.context === menuContext) : next,
      context: menuContext,
    }))
  }, [menuContext])
  const [secondaryTarget, setSecondaryTarget] = useState<HTMLDivElement | null>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(max-width: 620px)')
    const update = () => setMobile(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (!mobileMenuOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest('[role="dialog"]')) return
      if (!mobileMenuRef.current?.contains(event.target as Node)) setMobileMenuOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof Element && event.target.closest('[role="dialog"]')) return
      if (document.querySelector('.interest-selector__panel, .profile-menu__panel, .dropdown-menu')) return
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
        mobileMenuButtonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileMenuOpen, setMobileMenuOpen])
  const isViewer = location.pathname.startsWith('/viewer/')
  const websiteId = isViewer ? location.pathname.slice('/viewer/'.length) : ''
  const activeWebsite = useQuery({
    queryKey: ['catalogue', websiteId],
    queryFn: () => catalogueAdapter.getById(websiteId),
    enabled: Boolean(websiteId),
  }).data

  return (
    <>
      {mobile ? <header className="topbar topbar--mobile" data-authenticated={Boolean(user)} data-glass-exclude="">
        <HeaderGlass />
        <WheelButton busy={wheel.bumping} onWheel={() => { setMobileMenuOpen(false); void wheel.bump() }} />
        <ReactionControls
          disabled={!isViewer || !activeWebsite}
          mobile
          onOpenAuth={() => { setMobileMenuOpen(false); onOpenAuth() }}
          originalUrl={activeWebsite?.originalUrl}
          secondaryTarget={secondaryTarget}
          websiteId={activeWebsite?.id}
        />
        <div className="mobile-menu" ref={mobileMenuRef}>
          <button aria-controls="mobile-menu-panel" aria-expanded={mobileMenuOpen} aria-label="More options" className="mobile-menu__trigger" onClick={() => setMobileMenuOpen((open) => !open)} ref={mobileMenuButtonRef} type="button">
            {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          {mobileMenuOpen && <MenuDismissLayer onDismiss={() => setMobileMenuOpen(false)} />}
          {mobileMenuOpen && <div className="mobile-menu__panel" id="mobile-menu-panel">
            <strong className="mobile-menu__heading">More options</strong>
            <Link className="mobile-menu__link" onClick={() => setMobileMenuOpen(false)} to={paths.home}><House aria-hidden="true" />Home</Link>
            <IconButton icon={<Plus aria-hidden="true" />} label="Add a website" onClick={() => setSubmissionOpen(true)} showLabel />
            <div ref={setSecondaryTarget} />
            <InterestSelector onSelect={() => setMobileMenuOpen(false)} />
            <ProfileMenu onMenuAction={() => setMobileMenuOpen(false)} onOpenAuth={onOpenAuth} />
          </div>}
        </div>
      </header> : <header className="topbar" data-authenticated={Boolean(user)} data-glass-exclude="">
        <HeaderGlass />
        <div className="topbar__side topbar__side--left">
          <Link aria-label="flukewheel home" className="wordmark" to={paths.home}>
            <img alt="flukewheel" src={`${import.meta.env.BASE_URL}logo1.png`} />
          </Link>
          <div className="toolbar-actions">
            <IconButton
              icon={<Plus aria-hidden="true" />}
              label="Add a website"
              onClick={() => setSubmissionOpen(true)}
            />
            <ReactionControls
              disabled={!isViewer || !activeWebsite}
              onOpenAuth={onOpenAuth}
              originalUrl={activeWebsite?.originalUrl}
              websiteId={activeWebsite?.id}
            />
          </div>
        </div>

        <div className="topbar__centre">
          <WheelButton busy={wheel.bumping} onWheel={() => void wheel.bump()} />
          <InterestSelector />
        </div>

        <div className="topbar__side topbar__side--right">
          <ProfileMenu onOpenAuth={onOpenAuth} />
        </div>
      </header>}
      {wheel.bumpError && (
        <p className="toolbar-error" role="alert">
          {wheel.bumpError === 'empty'
            ? 'No eligible sites in this interest yet. Choose another interest.'
            : wheel.bumpError === 'rate'
              ? 'Too many spins right now. Please try again in a minute.'
            : "We couldn't find a discovery. Please try the Wheel again."}
        </p>
      )}
      {wheel.bumpNotice && <p className="toolbar-error" role="status">{wheel.bumpNotice === 'cycle-reset'
        ? 'You have seen every eligible website this session. The Wheel is starting a new round.'
        : 'A recent discovery may repeat because this interest has few options.'}</p>}
      <SubmissionModal
        onClose={() => setSubmissionOpen(false)}
        open={submissionOpen}
      />
    </>
  )
}
