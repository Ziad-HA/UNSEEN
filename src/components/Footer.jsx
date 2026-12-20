
import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { EASE } from '../lib/motion'
import { supabase } from '../lib/supabase'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [newsletterStatus, setNewsletterStatus] = useState('idle')
  const [newsletterMessage, setNewsletterMessage] = useState('')
  const reduce = useReducedMotion()

  const { pathname } = useLocation()
  const hideNewsletter =
    pathname === '/login' || pathname === '/reset-password'

  const onSubmit = async (event) => {
    event.preventDefault()
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail) return
    if (!supabase) {
      setNewsletterStatus('error')
      setNewsletterMessage('Newsletter signups are temporarily unavailable.')
      return
    }
    setNewsletterStatus('loading')
    setNewsletterMessage('')
    try {
      const { error } = await supabase.from('newsletter_subscribers').insert({ email: cleanEmail })
      if (error && error.code !== '23505') throw error
      setNewsletterStatus('success')
      setNewsletterMessage(error ? "You're already on the list." : "You're on the list. Thanks for joining UNSEEN.")
      setEmail('')
    } catch {
      setNewsletterStatus('error')
      setNewsletterMessage('We could not add your email. Please try again.')
    }
  }

  return (
    <motion.footer
      className="footer"
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <div className="footer-brand"><Link to="/" aria-label="UNSEEN home"><img src="/assets/logos/unseen-logo.svg" alt="UNSEEN" /></Link><span>MORE THAN JUST CLOTHES.</span></div>

      <div className={`footer-top ${hideNewsletter ? 'footer-top-single' : ''}`}>

        {!hideNewsletter && (
          <div className="footer-newsletter">
            <p className="eyebrow">UNSEEN / DROP ALERTS</p>
            <h2>STAY ON THE LIST<span>.</span></h2>

            <p className="muted">
              Get early access to new drops and exclusive releases.
            </p>

            {newsletterStatus === 'success' ? (
              <p className="muted" role="status">{newsletterMessage}</p>
            ) : (
              <form className="newsletter" onSubmit={onSubmit}>
                <input
                  type="email"
                  aria-label="Email address for UNSEEN drop alerts"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
                <button type="submit" disabled={newsletterStatus === 'loading'}>
                  {newsletterStatus === 'loading' ? 'JOINING…' : 'JOIN ↗'}
                </button>
              </form>
            )}
            {newsletterStatus === 'error' && <p className="muted" role="alert">{newsletterMessage}</p>}
          </div>
        )}

        <div className="footer-cols">

          <div className="footer-col">
            <p className="eyebrow">HOUSE</p>
            <Link to="/shop">Shop</Link>
            <Link to="/lookbook">Lookbook</Link>
            <Link to="/about">About</Link>
          </div>

          <div className="footer-col footer-support">
            <p className="eyebrow">ORDER INFO</p>
            <p>Shipping and delivery details will be confirmed before checkout.</p>
            <p>Returns and sizing information will be published with the store policies.</p>
          </div>

          <div className="footer-col footer-socials">
            <p className="eyebrow">FOLLOW UNSEEN</p>

            <div className="social-links">
              <a
                href="https://www.instagram.com/zi4dddd/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect
                    x="3"
                    y="3"
                    width="18"
                    height="18"
                    rx="5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
                </svg>
                <span>@zi4dddd</span>
              </a>

              <a
                href="https://www.linkedin.com/in/z-nobii/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M5.2 3.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM3.3 9.5h3.8v11H3.3v-11Zm6.1 0H13v1.5h.1a4 4 0 0 1 3.6-1.9c3.9 0 4.6 2.5 4.6 5.7v5.7h-3.8v-5c0-1.2 0-2.8-1.8-2.8s-2.1 1.3-2.1 2.7v5.1H9.4v-11Z"
                  />
                </svg>
                <span>z-nobii</span>
              </a>
            </div>
          </div>

        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} UNSEEN STUDIO</p>

        <p className="muted">
          CUT FOR THE NIGHT. MADE IN SMALL RUNS.
        </p>

        <button
          type="button"
          className="back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
        >
          BACK TO TOP ↑
        </button>
      </div>
    </motion.footer>
  )
}
