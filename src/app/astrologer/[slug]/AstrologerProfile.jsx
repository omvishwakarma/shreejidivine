'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Footer from '../../../components/Footer'
import { SITE_NAME, WHATSAPP_NUMBER } from '../../../lib/site'
import {
  CONSULTATION_PACKAGES,
  CONSULTATION_TOPICS,
  HOW_STEPS,
  WHY_POINTS,
  formatInr,
} from '../../../lib/astrologerLanding'
import './astrologer.css'

function waHref(number, name, extra = '') {
  const phone = String(number || WHATSAPP_NUMBER || '').replace(/\D/g, '')
  if (!phone) return '#'
  const base = `Namaste, I would like a consultation with ${name || 'your astrologer'}.`
  const text = encodeURIComponent(extra ? `${base}\n\n${extra}` : base)
  return `https://wa.me/${phone}?text=${text}`
}

function splitParas(text) {
  return String(text || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
}

function Nav({ brand, name, bookHref, menuOpen, setMenuOpen }) {
  const links = [
    { href: '#legacy', label: 'Legacy' },
    { href: '#expertise', label: 'Expertise' },
    { href: '#packages', label: 'Packages' },
    { href: '#how', label: 'How it works' },
  ]

  return (
    <header className="astro-nav">
      <div className="astro-nav__inner">
        <Link href="/" className="astro-nav__brand" aria-label={`${SITE_NAME} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-transparent.png" alt="" className="astro-nav__logo" />
          <span>
            <strong>{brand || name}</strong>
            <small>{SITE_NAME}</small>
          </span>
        </Link>

        <nav className="astro-nav__links" aria-label="Page sections">
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="astro-nav__actions">
          <a
            className="astro-btn astro-btn--primary astro-btn--sm"
            href={bookHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Book now
          </a>
          <button
            type="button"
            className="astro-nav__burger"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="astro-nav__drawer">
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </a>
          ))}
          <a
            href={bookHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
          >
            Book consultation
          </a>
          <Link href="/shop" onClick={() => setMenuOpen(false)}>
            Shop remedies
          </Link>
        </div>
      ) : null}
    </header>
  )
}

export default function AstrologerProfile({ astrologer }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const brand = String(astrologer.brand || astrologer.subtitle || '').trim()
  const motto = String(astrologer.motto || '').trim()
  const legacy = String(astrologer.legacy || '').trim()
  const vision = String(astrologer.vision || '').trim()
  const bio = String(astrologer.bio || '').trim()
  const qualifications = Array.isArray(astrologer.qualifications)
    ? astrologer.qualifications
    : []
  const expertise = Array.isArray(astrologer.expertise) ? astrologer.expertise : []
  const bookHref = waHref(astrologer.whatsapp, astrologer.name)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <div className={`astro-page${scrolled ? ' is-scrolled' : ''}`}>
      <Nav
        brand={brand}
        name={astrologer.name}
        bookHref={bookHref}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main id="main-content">
        <section className="astro-hero" aria-label={`${astrologer.name} consultation`}>
          <div className="astro-hero__media">
            {astrologer.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={astrologer.photo}
                alt={`${astrologer.name}, ${astrologer.title}`}
                className="astro-hero__img"
              />
            ) : (
              <div className="astro-hero__img astro-hero__img--empty" aria-hidden="true" />
            )}
            <div className="astro-hero__veil" aria-hidden="true" />
            <div className="astro-hero__stars" aria-hidden="true" />
          </div>
          <div className="astro-hero__copy">
            {brand ? <p className="astro-hero__brand">{brand}</p> : null}
            <h1 className="astro-hero__name">{astrologer.name}</h1>
            <p className="astro-hero__role">
              {astrologer.title || 'Astrologer · Spiritual Healer'}
            </p>
            <p className="astro-hero__lead">
              {astrologer.highlight ||
                'Ancestral Vedic wisdom for clarity, healing, and informed decisions.'}
            </p>
            <div className="astro-hero__actions">
              <a
                className="astro-btn astro-btn--primary"
                href={bookHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Book consultation
              </a>
              <a className="astro-btn astro-btn--ghost" href="#expertise">
                Areas of expertise
              </a>
            </div>
            {motto ? <p className="astro-hero__motto">{motto}</p> : null}
          </div>
        </section>

        {(legacy || bio) && (
          <section className="astro-section" id="legacy" aria-labelledby="astro-legacy-heading">
            <div className="container astro-legacy">
              <p className="section-label">Legacy</p>
              <h2 id="astro-legacy-heading" className="astro-section__title">
                Legacy of Astrological Wisdom
              </h2>
              <div className="astro-prose">
                {splitParas(legacy || bio).map((para) => (
                  <p key={para.slice(0, 40)}>{para}</p>
                ))}
              </div>
            </div>
          </section>
        )}

        {(qualifications.length > 0 || expertise.length > 0) && (
          <section
            className="astro-section astro-section--night"
            id="expertise"
            aria-labelledby="astro-expertise-heading"
          >
            <div className="container astro-split">
              {qualifications.length ? (
                <div>
                  <p className="section-label section-label--gold">Education</p>
                  <h2 className="astro-section__title astro-section__title--light">
                    Educational Qualifications
                  </h2>
                  <ul className="astro-quals">
                    {qualifications.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {expertise.length ? (
                <div>
                  <p className="section-label section-label--gold">Practice</p>
                  <h2
                    id="astro-expertise-heading"
                    className="astro-section__title astro-section__title--light"
                  >
                    Areas of Expertise
                  </h2>
                  <ul className="astro-expertise">
                    {expertise.map((item, index) => (
                      <li key={item} style={{ '--i': index }}>
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <strong>{item}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </section>
        )}

        {vision ? (
          <section className="astro-section" id="vision" aria-labelledby="astro-vision-heading">
            <div className="container astro-vision">
              <p className="section-label">Philosophy</p>
              <h2 id="astro-vision-heading" className="astro-section__title">
                Vision &amp; Philosophy
              </h2>
              <div className="astro-prose astro-prose--wide">
                {splitParas(vision).map((para) => (
                  <p key={para.slice(0, 40)}>{para}</p>
                ))}
              </div>
              {motto ? <p className="astro-vision__motto">{motto}</p> : null}
            </div>
          </section>
        ) : null}

        <section
          className="astro-section astro-section--soft"
          id="guidance"
          aria-labelledby="astro-guide-heading"
        >
          <div className="container">
            <p className="section-label">Guidance</p>
            <h2 id="astro-guide-heading" className="astro-section__title">
              Questions that matter to you
            </h2>
            <p className="astro-section__lead">
              From life&apos;s big decisions to everyday concerns — choose the area you would like
              to explore.
            </p>
            <div className="astro-topics">
              {CONSULTATION_TOPICS.map((topic) => (
                <a
                  key={topic.id}
                  className="astro-topic"
                  href={waHref(astrologer.whatsapp, astrologer.name, `Topic: ${topic.title}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="astro-topic__num">{topic.id}</span>
                  <span className="astro-topic__body">
                    <strong>{topic.title}</strong>
                    <span>{topic.blurb}</span>
                  </span>
                  <span className="astro-topic__cta">Explore →</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="astro-section" id="packages" aria-labelledby="astro-pack-heading">
          <div className="container">
            <p className="section-label">Consultations</p>
            <h2 id="astro-pack-heading" className="astro-section__title">
              Choose your consultation
            </h2>
            <p className="astro-section__lead">
              A dedicated conversation with time to explore what is on your mind.
            </p>
            <div className="astro-packs">
              {CONSULTATION_PACKAGES.map((pack) => (
                <article
                  key={pack.id}
                  className={`astro-pack${pack.featured ? ' is-featured' : ''}`}
                >
                  {pack.featured ? <p className="astro-pack__badge">Most chosen</p> : null}
                  <h3>{pack.name}</h3>
                  <p className="astro-pack__tag">{pack.tagline}</p>
                  <p className="astro-pack__price">
                    {formatInr(pack.price)}
                    <small> · {pack.duration}</small>
                  </p>
                  <ul>
                    {pack.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                  <a
                    className="astro-btn astro-btn--primary"
                    href={waHref(
                      astrologer.whatsapp,
                      astrologer.name,
                      `Package: ${pack.name} (${formatInr(pack.price)})`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Book this session
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="astro-section astro-section--soft" aria-labelledby="astro-why-heading">
          <div className="container">
            <p className="section-label">Approach</p>
            <h2 id="astro-why-heading" className="astro-section__title">
              Why consult {astrologer.name}?
            </h2>
            <div className="astro-why">
              {WHY_POINTS.map((point) => (
                <article key={point.title} className="astro-why__item">
                  <h3>{point.title}</h3>
                  <p>{point.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="astro-section" id="how" aria-labelledby="astro-how-heading">
          <div className="container">
            <p className="section-label">Process</p>
            <h2 id="astro-how-heading" className="astro-section__title">
              How the consultation works
            </h2>
            <ol className="astro-steps">
              {HOW_STEPS.map((step) => (
                <li key={step.id}>
                  <span className="astro-steps__num">{step.id}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="astro-cta" aria-labelledby="astro-cta-heading">
          <div className="container astro-cta__inner">
            <p className="section-label section-label--gold">Ready when you are</p>
            <h2 id="astro-cta-heading">Begin with clarity</h2>
            <p>
              Private, one-to-one consultations — share what is on your mind and we will guide you
              to the right session.
            </p>
            <div className="astro-hero__actions">
              <a
                className="astro-btn astro-btn--primary"
                href={bookHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Book on WhatsApp
              </a>
              <Link className="astro-btn astro-btn--ghost" href="/shop">
                Explore remedies
              </Link>
            </div>
          </div>
        </section>
      </main>

      <a
        className="astro-fab"
        href={bookHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp consultation"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 1.82c4.46 0 8.09 3.63 8.09 8.09 0 4.46-3.63 8.09-8.09 8.09-1.42 0-2.8-.37-4.01-1.07l-.29-.17-3.12.82.83-3.04-.19-.31a8.04 8.04 0 0 1-1.22-4.32c0-4.46 3.63-8.09 8.09-8.09zm4.56 10.56c-.21-.11-1.26-.62-1.46-.69-.2-.07-.34-.1-.49.11-.14.21-.56.69-.69.83-.13.14-.26.16-.47.05-.21-.11-.89-.33-1.7-1.05-.63-.56-1.05-1.25-1.17-1.46-.12-.21-.01-.33.1-.43.1-.1.21-.26.32-.39.11-.13.14-.21.21-.36.07-.14.04-.27-.02-.38-.05-.11-.49-1.18-.67-1.61-.18-.43-.36-.37-.49-.38h-.42c-.14 0-.38.05-.58.27-.2.21-.76.74-.76 1.81s.78 2.1.89 2.24c.11.14 1.53 2.34 3.71 3.28.52.22.92.36 1.24.46.52.16.99.14 1.36.08.42-.07 1.26-.52 1.44-1.01.18-.5.18-.92.13-1.01-.05-.09-.19-.14-.4-.25z"
          />
        </svg>
      </a>

      <Footer />
    </div>
  )
}
