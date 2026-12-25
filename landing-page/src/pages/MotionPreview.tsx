import { publicUrl } from '../utils/publicUrl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import ExcavatorIntroSequence, { INTRO_SEEN_KEY, shouldPlayIntro } from '../components/ExcavatorIntroSequence';
import { useAppContext } from '../context/AppContext';
import TrackMargLogo from '../components/brand/TrackMargLogo';

const TRACKMARG_HUB_URL = (import.meta.env.VITE_TRACKMARG_URL || 'https://trackmarg.in').replace(/\/+$/, '');
import '../components/landing/trackmargLanding.css';

interface ModuleCard {
  id: string;
  pill: string;
  indexLabel: string;
  title: string;
  description: string;
  bullets: string[];
  image: string;
  alt: string;
}

type Platform = 'transport' | 'excavator';

const PLATFORM_LABEL: Record<Platform, string> = {
  transport: 'Transport',
  excavator: 'Excavator',
};

const TRANSPORT_MODULES: ModuleCard[] = [
  {
    id: 'tr-0',
    pill: '01 Overview',
    indexLabel: '01 / BUSINESS OVERVIEW',
    title: 'Trip revenue, collections & pending cash in one screen',
    description:
      'See daily trip revenue, collected vs. pending amounts, top customers, and vehicle document alerts the moment you open your dashboard.',
    bullets: [
      'Live updates as drivers submit trips',
      'Date-range analytics & KPI sparklines',
      'Instant view of trips not yet billed',
    ],
    image: publicUrl('/images/landing/app-dashboard.png'),
    alt: 'TrackMarg Transport business overview dashboard',
  },
  {
    id: 'tr-1',
    pill: '02 Vehicles',
    indexLabel: '02 / VEHICLES & DOCUMENTS',
    title: 'Every truck, tipper & trailer — papers always valid',
    description:
      'Keep each vehicle’s insurance, PUC, fitness and permit dates in one place and get reminded before anything expires.',
    bullets: [
      'In-app and phone push reminders before expiry',
      'Snooze or dismiss per document',
      'Trip history per vehicle number',
    ],
    image: publicUrl('/images/landing/app-vehicles.png'),
    alt: 'TrackMarg Transport vehicles and document reminders',
  },
  {
    id: 'tr-2',
    pill: '03 Approvals',
    indexLabel: '03 / TRIP APPROVALS',
    title: 'Eliminate WhatsApp slip errors before billing',
    description:
      'Every trip a driver submits lands in your approval queue. Check pickup, drop, material and amount, handle edit requests, then approve.',
    bullets: [
      'Audit trail on every change',
      'Duplicate-safe when a driver resubmits offline',
      'Only admins can approve trips',
    ],
    image: publicUrl('/images/landing/app-approvals.png'),
    alt: 'TrackMarg Transport trip approvals queue',
  },
  {
    id: 'tr-3',
    pill: '04 Bills',
    indexLabel: '04 / BRANDED TRIP BILLS',
    title: 'Turn approved trips into sharp PDF bills',
    description:
      'Generate customer-ready bills with your logo, bank details and signature from a customer’s trips — and share them on WhatsApp instantly.',
    bullets: [
      'Your branding on every bill',
      'Advance payments deducted automatically',
      'Bill history & payment tracking built in',
    ],
    image: publicUrl('/images/landing/app-billing.png'),
    alt: 'TrackMarg Transport branded trip bill',
  },
  {
    id: 'tr-4',
    pill: '05 Driver App',
    indexLabel: '05 / DRIVER APP',
    title: 'Drivers submit trips from the road — even without signal',
    description:
      'A simple phone app for drivers. If the network drops on the highway, the trip is saved on the phone and sent automatically once signal returns.',
    bullets: [
      'Offline queue with automatic sync',
      'Drivers join with your business code or QR',
      'Works on Android, iOS and the web',
    ],
    image: publicUrl('/images/landing/app-driver.png'),
    alt: 'TrackMarg Transport driver mobile app',
  },
];

const EXCAVATOR_MODULES: ModuleCard[] = [
  {
    id: 'ex-0',
    pill: '01 Dashboard',
    indexLabel: '01 / MACHINE BUSINESS OVERVIEW',
    title: 'Revenue, collections & profit across your whole yard',
    description:
      'Monthly revenue, amount received, pending dues and hours worked — with alerts for operator readings that are waiting for your approval.',
    bullets: [
      'Paid, partial & overdue bill tracker',
      'Profit = revenue − expenses, every month',
      'Hours this month vs. last month',
    ],
    image: publicUrl('/images/landing/excavator/ex-dashboard.jpg'),
    alt: 'TrackMarg Excavator dashboard with revenue, pending amount and approval alerts',
  },
  {
    id: 'ex-1',
    pill: '02 Machines',
    indexLabel: '02 / MACHINE PERFORMANCE',
    title: 'Earnings & hours for every excavator',
    description:
      'See what each machine earned and how many hours it ran — daily, weekly, monthly or yearly — with its live status and assigned operator.',
    bullets: [
      'Working, Idle & Under Service status',
      'Service-due countdown from the hour meter',
      'Work, job & service history per machine',
    ],
    image: publicUrl('/images/landing/excavator/ex-machines.jpg'),
    alt: 'TrackMarg Excavator machine performance by month',
  },
  {
    id: 'ex-2',
    pill: '03 Approvals',
    indexLabel: '03 / HOUR-METER APPROVALS',
    title: 'Approve readings before they reach a bill',
    description:
      'Operators send start and end hour-meter readings, attachment and diesel. Nothing moves the machine’s meter or your billing until you approve it.',
    bullets: [
      'Start / end meter, hours & attachment per entry',
      'Diesel litres reported with each reading',
      'One tap to approve or send back',
    ],
    image: publicUrl('/images/landing/excavator/ex-approvals.jpg'),
    alt: 'TrackMarg Excavator pending hour-meter approvals',
  },
  {
    id: 'ex-3',
    pill: '04 Sites',
    indexLabel: '04 / SITE ANALYSIS',
    title: 'Know exactly what every site earns',
    description:
      'Each site carries its own bucket and breaker hourly rates. See hours worked, revenue and pending amount per site and per customer.',
    bullets: [
      'Bucket & breaker rates with rate history',
      'Machines working at each site',
      'Built-in diesel average checker',
    ],
    image: publicUrl('/images/landing/excavator/ex-sites.jpg'),
    alt: 'TrackMarg Excavator site analysis with rates and revenue',
  },
  {
    id: 'ex-4',
    pill: '05 GST Bills',
    indexLabel: '05 / HOURLY GST BILLING',
    title: 'Hour-based GST invoices in a few taps',
    description:
      'Pick a customer and TrackMarg pulls every unbilled work record. Choose GST or non-GST, preview the letterhead invoice and generate.',
    bullets: [
      'CGST / SGST, bank details & amount in words',
      'Each work record can only be billed once',
      'Record part-payments against every bill',
    ],
    image: publicUrl('/images/landing/excavator/ex-billing.jpg'),
    alt: 'TrackMarg Excavator GST bill preview',
  },
  {
    id: 'ex-5',
    pill: '06 Operator App',
    indexLabel: '06 / OPERATOR APP',
    title: 'Operators log readings in their own language',
    description:
      'Operators sign in on their own phone with a PIN, submit today’s hour-meter reading or a diesel-only entry, and see what is still pending.',
    bullets: [
      'PIN login — no email needed',
      'English, हिंदी & मराठी — chosen per operator',
      'Recent readings with approval status',
    ],
    image: publicUrl('/images/landing/excavator/ex-operator.jpg'),
    alt: 'TrackMarg Excavator operator app in English and Marathi',
  },
];

const AI_FEATURES = [
  {
    num: '01 / LANGUAGE',
    title: 'Speaks your language',
    body: 'Talk or type in मराठी, हिंदी, English — or a mix. Even Hinglish typed in English letters, like “reading add karo”.',
  },
  {
    num: '02 / ACTION',
    title: 'Does the work for you',
    body: 'Start or stop a job, add a reading, approve operator readings or record a customer payment — it fills the app’s own forms.',
  },
  {
    num: '03 / SAFETY',
    title: 'Always asks before saving',
    body: 'It shows the exact values and waits for “Yes, save it”. It says “done” only after the app shows the record was saved.',
  },
  {
    num: '04 / HELP',
    title: 'Answers “how do I…?”',
    body: 'Ask how billing works or why pending is high — it answers from the app guide, and tells you plainly when it doesn’t know.',
  },
];

const PLATFORM_MODULES: Record<Platform, ModuleCard[]> = {
  transport: TRANSPORT_MODULES,
  excavator: EXCAVATOR_MODULES,
};

const WORKFLOW_STEPS: Record<Platform, { num: string; title: string; body: string }[]> = {
  transport: [
    {
      num: '01 / DRIVER',
      title: 'Trip from the Phone',
      body: 'Driver enters pickup, drop, material, amount and advance — saved on the phone if there is no signal.',
    },
    {
      num: '02 / SYNC',
      title: 'Lands Instantly',
      body: 'The trip appears in your approval queue in real time, with duplicate protection on retries.',
    },
    {
      num: '03 / ADMIN',
      title: 'One-Tap Approval',
      body: 'Check the details, resolve edit requests and approve the trip before it is billed.',
    },
    {
      num: '04 / BILLING',
      title: 'Branded PDF Bill',
      body: 'Generate the customer’s bill with your logo and bank details and share it on WhatsApp.',
    },
  ],
  excavator: [
    {
      num: '01 / OPERATOR',
      title: 'Hour-Meter Reading',
      body: 'Operator submits start/end meter, attachment and diesel from the site in their own language.',
    },
    {
      num: '02 / REVIEW',
      title: 'Waits for You',
      body: 'Readings land in Approvals and never touch the machine’s meter or billing until approved.',
    },
    {
      num: '03 / ADMIN',
      title: 'Approve & Track',
      body: 'Approve readings, watch hours and diesel per site, and keep each machine’s service due date in view.',
    },
    {
      num: '04 / BILLING',
      title: 'Hourly GST Invoice',
      body: 'Bill unbilled work at the site’s bucket or breaker rate, then record payments as they come in.',
    },
  ],
};

const MARQUEE_ITEMS = [
  'Trip & Driver Tracking',
  'Excavator Hour Meters',
  'Offline Driver & Operator Queue',
  'One-Tap Admin Approvals',
  'Branded GST PDF Billing',
  'Vehicle Document Alerts',
  'AI Assistant · हिंदी & मराठी',
  'Multi-Tenant Isolation',
];

function AnimatedWords({ text, className = '' }: { text: string; className?: string }) {
  const words = text.split(' ');
  return (
    <span className={`tm-word-reveal ${className}`}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="w"
          style={{ transitionDelay: `${idx * 42}ms` }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export default function MotionPreview() {
  const { user } = useAppContext();
  const navigate = useNavigate();

  const [showIntro, setShowIntro] = useState<boolean>(() => shouldPlayIntro());
  const [introKey, setIntroKey] = useState(0);
  const [heroRevealed, setHeroRevealed] = useState<boolean>(() => !shouldPlayIntro());
  const [activeCardIdx, setActiveCardIdx] = useState<Record<Platform, number>>({ transport: 0, excavator: 0 });
  const [workflowPlatform, setWorkflowPlatform] = useState<Platform>('transport');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return window.localStorage.getItem('tm_landing_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem('tm_landing_theme', next);
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const navBrandRef = useRef<HTMLAnchorElement>(null);
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const heroTypeRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<Platform, (HTMLElement | null)[]>>({ transport: [], excavator: [] });
  const quarryImgRef = useRef<HTMLImageElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Signed out, Sign In / Launch App hand off to the TrackMarg hub (Trackmarg-Interface),
  // whose chooser lets people pick Transport, Excavator, Ledger+ or Ledger Pro.
  const openSystemChooser = (mode: 'login' | 'get-started') => {
    if (user) {
      navigate('/');
      return;
    }
    window.location.href = `${TRACKMARG_HUB_URL}/${mode}`;
  };

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReplayIntro = () => {
    try {
      window.sessionStorage.removeItem(INTRO_SEEN_KEY);
    } catch {
      /* ignore */
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setHeroRevealed(false);
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  };

  const handleRevealHero = useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setHeroRevealed(true);
    setShowIntro(false);
  }, []);

  // Scroll-triggered text reveal observer
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -2% 0px' },
    );

    const targets = root.querySelectorAll('.tm-tx-reveal, .tm-word-reveal');
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  // Scroll progress bar + sticky overlapping stacking card depth + quarry parallax
  useEffect(() => {
    const onScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollBarRef.current) {
        scrollBarRef.current.style.width = `${(docH > 0 ? clamp01(window.scrollY / docH) * 100 : 0).toFixed(2)}%`;
      }

      const isCompact = window.innerWidth <= 940;
      const nextActive = { transport: 0, excavator: 0 } as Record<Platform, number>;
      (Object.keys(cardRefs.current) as Platform[]).forEach((platform) => {
        const deck = cardRefs.current[platform];
        deck.forEach((card, i) => {
          if (!card) return;
          const rect = card.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.48) nextActive[platform] = i;

          // Apply compact sticky offset on mobile so cards visibly overlap cleanly under the 62px navbar
          card.style.top = isCompact ? `${70 + i * 8}px` : `${92 + i * 18}px`;

          const next = deck[i + 1];
          if (next) {
            const nextTop = next.getBoundingClientRect().top;
            const start = window.innerHeight * (isCompact ? 0.92 : 0.85);
            const span = window.innerHeight * (isCompact ? 0.56 : 0.58);
            const overlap = clamp01((start - nextTop) / span);
            const targetScale = isCompact ? 0.945 : 0.935;
            const targetBright = isCompact ? 0.78 : 0.72;
            card.style.transform = `scale(${lerp(1, targetScale, overlap).toFixed(4)})`;
            card.style.filter = `brightness(${lerp(1, targetBright, overlap).toFixed(3)})`;
          } else {
            card.style.transform = 'scale(1)';
            card.style.filter = 'brightness(1)';
          }
        });
      });
      setActiveCardIdx((prev) =>
        prev.transport === nextActive.transport && prev.excavator === nextActive.excavator ? prev : nextActive,
      );

      const qImg = quarryImgRef.current;
      if (qImg && qImg.parentElement) {
        const qRect = qImg.parentElement.getBoundingClientRect();
        const prog = clamp01((window.innerHeight - qRect.top) / (window.innerHeight + qRect.height));
        qImg.style.transform = `translate3d(0, ${lerp(-18, 0, prog).toFixed(2)}%, 0)`;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = heroStageRef.current;
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    stage.classList.add('tilting');
    stage.style.transform = `perspective(1200px) rotateY(${nx * 6}deg) rotateX(${-ny * 5}deg)`;
    if (heroTypeRef.current) {
      heroTypeRef.current.style.transform = `translate3d(${-nx * 24}px, ${-ny * 10}px, 0)`;
    }
  };

  const handleHeroPointerLeave = () => {
    const stage = heroStageRef.current;
    if (!stage) return;
    stage.style.transform = 'perspective(1200px) rotateY(0deg) rotateX(0deg)';
    if (heroTypeRef.current) heroTypeRef.current.style.transform = 'translate3d(0,0,0)';
    window.setTimeout(() => stage.classList.remove('tilting'), 140);
  };

  return (
    <div ref={rootRef} className={`tm-v2 ${theme === 'light' ? 'tm-light' : ''} ${heroRevealed ? 'page-revealed' : ''}`}>
      {showIntro && (
        <ExcavatorIntroSequence
          key={introKey}
          targetLogoRef={navBrandRef}
          onRevealHero={handleRevealHero}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Navbar */}
      <header className="tm-site-nav">
        <a
          href="#top"
          ref={navBrandRef}
          className={`tm-nav-brand ${!heroRevealed && showIntro ? 'await-dock' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <TrackMargLogo size={30} textSize={19} tone={theme === 'light' ? 'dark' : 'light'} />
        </a>

        <nav className="tm-nav-links" aria-label="Primary">
          <button type="button" onClick={() => scrollToId('transport-platform')}>Transport Platform</button>
          <button type="button" onClick={() => scrollToId('excavator-platform')}>Excavator Platform</button>
          <button type="button" onClick={() => scrollToId('ai-assistant')}>AI Assistant</button>
          <button type="button" onClick={() => scrollToId('workflow')}>How It Works</button>
        </nav>

        <div className="tm-nav-cta-group">
          <button
            type="button"
            className="tm-theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            className="tm-btn-ghost-sm tm-nav-signin"
            onClick={() => openSystemChooser('login')}
          >
            {user ? 'Dashboard' : 'Sign In'}
          </button>
          <button
            type="button"
            className="tm-btn-amber tm-nav-launch"
            onClick={() => openSystemChooser('get-started')}
          >
            Launch App
          </button>
        </div>
      </header>
      <div className="tm-scroll-bar" ref={scrollBarRef} />

      <main id="top">
        {/* Hero */}
        <section className="tm-hero">
          <div>
            <div className="tm-eyebrow tm-hero-anim" style={{ transitionDelay: '0.04s' }}>
              Transport &amp; Excavator Operations
            </div>
            <h1>
              <span className="tm-line-clip tm-hero-anim" style={{ transitionDelay: '0.12s' }}>
                Every trip.
              </span>
              <span className="tm-line-clip tm-hero-anim" style={{ transitionDelay: '0.20s' }}>
                Every dig.
              </span>
              <span className="tm-line-clip tm-hero-anim" style={{ transitionDelay: '0.28s' }}>
                <em>One ledger.</em>
              </span>
            </h1>
            <p className="tm-hero-lead tm-hero-anim" style={{ transitionDelay: '0.38s' }}>
              One platform for transport fleets and excavator sites. Drivers and operators log work
              from their phones — even offline — admins approve in one tap, and branded GST bills go
              straight out on WhatsApp.
            </p>
            <div className="tm-hero-actions tm-hero-anim" style={{ transitionDelay: '0.46s' }}>
              <button
                type="button"
                className="tm-btn-amber"
                onClick={() => scrollToId('transport-platform')}
              >
                Explore Platform
              </button>
              <button
                type="button"
                className="tm-btn-outline"
                onClick={() => navigate('/studio')}
              >
                Open Studio UI
              </button>
            </div>
            <div className="tm-hero-stats tm-hero-anim" style={{ transitionDelay: '0.56s' }}>
              <div>
                <div className="tm-stat-val">68.5<small>h</small></div>
                <div className="tm-stat-lbl">WEEKLY MACHINE HRS</div>
              </div>
              <div>
                <div className="tm-stat-val">98.2<small>%</small></div>
                <div className="tm-stat-lbl">FLEET UPTIME</div>
              </div>
              <div>
                <div className="tm-stat-val">2</div>
                <div className="tm-stat-lbl">PLATFORMS</div>
              </div>
              <div>
                <div className="tm-stat-val">24/7</div>
                <div className="tm-stat-lbl">OFFLINE SYNC</div>
              </div>
            </div>
          </div>

          <div
            className="tm-hero-stage"
            ref={heroStageRef}
            onPointerMove={handleHeroPointerMove}
            onPointerLeave={handleHeroPointerLeave}
          >
            <div className="tm-hero-stage-type" ref={heroTypeRef} aria-hidden="true">
              TRACKMARG
            </div>
            <img
              src={publicUrl('/images/landing/excavator-truck-studio.jpg')}
              alt="Matte black hydraulic excavator loading heavy tipper"
            />
            <div className="tm-hero-chips">
              <div className="tm-chip">
                <span className="tm-live-dot" />
                <span><strong>CAT 320D (#EX-04)</strong> · 8.5 HRS</span>
              </div>
              <div className="tm-chip" style={{ borderColor: 'rgba(245, 166, 35, 0.4)' }}>
                <span><strong>₹20,400</strong> Unbilled</span>
              </div>
            </div>
          </div>
        </section>

        {/* Industrial Marquee */}
        <div className="tm-marquee" aria-hidden="true">
          <div className="tm-marquee-track">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={`${item}-${idx}`}>
                <b>//</b>
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Sticky Overlapping Module Decks — one per platform */}
        {(['transport', 'excavator'] as Platform[]).map((platform) => (
        <section
          key={platform}
          className={`tm-stack-section tm-platform-${platform}`}
          id={`${platform}-platform`}
        >
          <div className="tm-section-top">
            <div>
              <div className="tm-eyebrow tm-tx-reveal">
                <span className={`tm-platform-tag tm-platform-tag--${platform}`}>{PLATFORM_LABEL[platform]} Platform</span>
                {platform === 'transport' ? 'Trucks · Trips · Drivers' : 'Machines · Sites · Operators'}
              </div>
              <h2 className="tm-section-title">
                <AnimatedWords
                  text={platform === 'transport' ? 'Inside TrackMarg Transport' : 'Inside TrackMarg Excavator'}
                />
              </h2>
            </div>
            <div className="tm-chapter-pills tm-tx-reveal" style={{ transitionDelay: '0.14s' }}>
              {PLATFORM_MODULES[platform].map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  className={`tm-chapter-pill ${activeCardIdx[platform] === idx ? 'active' : ''}`}
                  onClick={() => scrollToId(m.id)}
                >
                  {m.pill}
                </button>
              ))}
            </div>
          </div>

          <div className="tm-stack-deck">
            {PLATFORM_MODULES[platform].map((mod, idx) => (
              <article
                key={mod.id}
                id={mod.id}
                ref={(el) => { cardRefs.current[platform][idx] = el; }}
                className="tm-stack-card"
                style={{ top: `calc(92px + ${idx * 18}px)`, zIndex: 10 + idx }}
              >
                <div className="tm-stack-info">
                  <div>
                    <div className="tm-stack-idx tm-tx-reveal">
                      <span className={`tm-platform-tag tm-platform-tag--${platform}`}>{PLATFORM_LABEL[platform]}</span>
                      {mod.indexLabel}
                    </div>
                    <h3>
                      <AnimatedWords text={mod.title} />
                    </h3>
                    <p className="tm-tx-reveal" style={{ transitionDelay: '0.14s' }}>
                      {mod.description}
                    </p>
                  </div>
                  <ul className="tm-stack-bullets">
                    {mod.bullets.map((bullet, bIdx) => (
                      <li
                        key={bullet}
                        className="tm-tx-reveal"
                        style={{ transitionDelay: `${0.2 + bIdx * 0.07}s` }}
                      >
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="tm-stack-shot">
                  <img src={mod.image} alt={mod.alt} loading="lazy" />
                </div>
              </article>
            ))}
          </div>
        </section>
        ))}

        {/* AI Assistant — Excavator platform only */}
        <section className="tm-ai-section" id="ai-assistant">
          <div className="tm-eyebrow tm-tx-reveal">
            <span className="tm-platform-tag tm-platform-tag--excavator">Excavator Platform</span>
            TrackMarg AI Assistant
          </div>
          <h2 className="tm-section-title">
            <AnimatedWords text="Just say it. TrackMarg does the rest." />
          </h2>
          <p className="tm-ai-lead tm-tx-reveal" style={{ transitionDelay: '0.12s' }}>
            A voice and text assistant built into the Excavator app. Ask a question or give an
            instruction the way you would tell your munshi — it opens the right screen, fills in the
            details and checks with you before anything is saved.
          </p>

          <div className="tm-ai-shot tm-tx-reveal" style={{ transitionDelay: '0.18s' }}>
            <img
              src={publicUrl('/images/landing/excavator/ex-assistant.jpg')}
              alt="TrackMarg AI Assistant answering a billing question and asking to confirm a meter reading before saving"
              loading="lazy"
            />
          </div>

          <div className="tm-ai-grid">
            {AI_FEATURES.map((f, idx) => (
              <div
                key={f.num}
                className="tm-wf-card tm-tx-reveal"
                style={{ transitionDelay: `${0.06 + idx * 0.08}s` }}
              >
                <div className="tm-wf-num">{f.num}</div>
                <h4>{f.title}</h4>
                <p>{f.body}</p>
              </div>
            ))}
          </div>

          <div className="tm-ai-split">
            <div className="tm-tx-reveal">
              <div className="tm-stack-idx">FOR OPERATORS TOO</div>
              <h3 className="tm-ai-subtitle">On the operator’s phone, in the operator’s language</h3>
              <p className="tm-ai-copy">
                Operators can speak their work instead of typing it. The assistant only offers the
                operator’s own actions — owner screens and money stay with the owner.
              </p>
              <ul className="tm-ai-quotes">
                <li>“काम शुरू करो, बकेट”</li>
                <li>“काम बंद, मीटर 1248”</li>
                <li>“40 लीटर डीज़ल लिया”</li>
              </ul>
              <ul className="tm-stack-bullets">
                <li>Every save it makes is listed under Settings → Assistant</li>
                <li>One-tap shortcuts keep working even if the AI is offline</li>
              </ul>
            </div>
            <div className="tm-ai-phones tm-tx-reveal" style={{ transitionDelay: '0.12s' }}>
              <img
                src={publicUrl('/images/landing/excavator/ex-assistant-phones.jpg')}
                alt="TrackMarg AI Assistant on phones — owner asking in Marathi, operator panel in Hindi"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        {/* Workflow Grid */}
        <section className="tm-workflow-section" id="workflow">
          <div className="tm-eyebrow tm-tx-reveal">How It Works</div>
          <h2 className="tm-section-title">
            <AnimatedWords text="From field entry to paid bill in four steps" />
          </h2>
          <div className="tm-wf-switch tm-tx-reveal" role="tablist" aria-label="Choose a platform">
            {(['transport', 'excavator'] as Platform[]).map((platform) => (
              <button
                key={platform}
                type="button"
                role="tab"
                aria-selected={workflowPlatform === platform}
                className={`tm-wf-switch-btn tm-wf-switch-btn--${platform} ${workflowPlatform === platform ? 'active' : ''}`}
                onClick={() => setWorkflowPlatform(platform)}
              >
                {PLATFORM_LABEL[platform]}
              </button>
            ))}
          </div>
          <div className="tm-wf-grid">
            {WORKFLOW_STEPS[workflowPlatform].map((step, idx) => (
              <div
                // Index keys keep the same nodes across tabs, so the one-shot reveal class survives a switch.
                key={idx}
                className="tm-wf-card tm-tx-reveal"
                style={{ transitionDelay: `${0.06 + idx * 0.08}s` }}
              >
                <div className="tm-wf-num">{step.num}</div>
                <h4>{step.title}</h4>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Parallax Quarry CTA */}
        <section className="tm-cta-wrap" id="operations">
          <div className="tm-cta-banner">
            <img
              ref={quarryImgRef}
              src={publicUrl('/images/landing/excavator-site.jpg')}
              alt="Aerial quarry excavator site"
              loading="lazy"
            />
            <div className="tm-cta-scrim">
              <div className="tm-eyebrow tm-tx-reveal">Ready to run smarter operations</div>
              <h2>
                <AnimatedWords text="From first trip to final payment — zero friction." />
              </h2>
              <p className="tm-tx-reveal" style={{ transitionDelay: '0.18s' }}>
                Every vehicle, machine, driver, operator, approval and GST invoice — on one
                TrackMarg platform.
              </p>
              <div className="tm-tx-reveal" style={{ transitionDelay: '0.26s' }}>
                <button
                  type="button"
                  className="tm-btn-amber"
                  onClick={() => openSystemChooser('get-started')}
                >
                  Get Started with TrackMarg
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="tm-footer">
        <div>&copy; {new Date().getFullYear()} TrackMarg · Transport &amp; Excavator Operations</div>
        <div className="tm-footer-links">
          <button type="button" onClick={() => scrollToId('transport-platform')}>Transport Platform</button>
          <button type="button" onClick={() => scrollToId('excavator-platform')}>Excavator Platform</button>
          <button type="button" onClick={() => scrollToId('ai-assistant')}>AI Assistant</button>
          <button type="button" onClick={() => scrollToId('workflow')}>How It Works</button>
          <button type="button" onClick={handleReplayIntro}>Replay Intro</button>
        </div>
      </footer>

    </div>
  );
}
