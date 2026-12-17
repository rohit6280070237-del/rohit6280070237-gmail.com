import { useState, useEffect, useRef, useMemo } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Sparkles, Phone, Mail, Check } from 'lucide-react';
import {
  ARTICLES,
  ATELIER_STORY_IMAGE,
  COLLECTION_CATEGORIES,
  HERO_IMAGE,
} from './data/catalog';
import {
  Article,
  CartItem,
  CollectionCategory,
  ColorOption,
  FitAudience,
  OrderRecord,
  UserProfile,
} from './types';
import { SakuraWebGLBackground } from './components/SakuraWebGLBackground';
import { HeaderNav } from './components/HeaderNav';
import { ArticleCard } from './components/ArticleCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { AccountModal } from './components/AccountModal';
import { StudioControlBar } from './components/StudioControlBar';
import { ambientAudio } from './utils/ambientAudio';

gsap.registerPlugin(ScrollTrigger);

type SpotlightFilter = 'All' | 'New Arrival' | 'Best Seller' | 'Trendy Print';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadStorage<'light' | 'dark'>('ee_theme', 'light')
  );
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [breezeMultiplier, setBreezeMultiplier] = useState(1.0);

  const [activeCategory, setActiveCategory] = useState<CollectionCategory>('All');
  const [activeFit, setActiveFit] = useState<FitAudience>('All');
  const [spotlightFilter, setSpotlightFilter] = useState<SpotlightFilter>('All');

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadStorage<CartItem[]>('ee_cart', [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadStorage<string[]>('ee_wishlist', ['shibuya-matcha-hoodie', 'hakama-pleated-cargo'])
  );
  const [user, setUser] = useState<UserProfile | null>(() =>
    loadStorage<UserProfile | null>('ee_user', null)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadStorage<OrderRecord[]>('ee_orders', [])
  );

  const [detailTarget, setDetailTarget] = useState<{
    article: Article;
    color: ColorOption | null;
  } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountModal, setAccountModal] = useState<{
    open: boolean;
    tab: 'login' | 'profile';
  }>({ open: false, tab: 'login' });

  const [toast, setToast] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);
  const [storyImgError, setStoryImgError] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const pageRootRef = useRef<HTMLDivElement | null>(null);
  const floatingBookRef = useRef<HTMLDivElement | null>(null);
  const parallaxImgRef = useRef<HTMLImageElement | null>(null);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ee_theme', JSON.stringify(theme));
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  // Persist user data locally
  useEffect(() => {
    try {
      localStorage.setItem('ee_cart', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('ee_wishlist', JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('ee_user', JSON.stringify(user));
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('ee_orders', JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      ambientAudio.dispose();
    };
  }, []);

  // Initialize Lenis smooth scrolling + GSAP ScrollTrigger cinematic animations
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Cinematic section fade-ins (compositor opacity + y only)
      gsap.utils.toArray<HTMLElement>('.gs-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Image parallax inside Tokyo Atelier story section
      if (parallaxImgRef.current) {
        gsap.fromTo(
          parallaxImgRef.current,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: parallaxImgRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      // Floating Lookbook / Brand Folio animation on scroll
      if (floatingBookRef.current) {
        gsap.fromTo(
          floatingBookRef.current,
          { y: 24, rotate: -1.5 },
          {
            y: -18,
            rotate: 1.5,
            ease: 'none',
            scrollTrigger: {
              trigger: floatingBookRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, pageRootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCollection = (cat: CollectionCategory) => {
    setActiveCategory(cat);
    setSpotlightFilter('All');
    scrollToSection('collections');
  };

  const handleSelectNewArrivals = () => {
    setActiveCategory('All');
    setActiveFit('All');
    setSpotlightFilter('New Arrival');
    scrollToSection('collections');
  };

  const handleToggleWishlist = (articleId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(articleId);
      const next = exists
        ? prev.filter((id) => id !== articleId)
        : [...prev, articleId];
      showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
      return next;
    });
  };

  const handleAddToCart = (
    article: Article,
    size: string,
    color: ColorOption
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.articleId === article.id &&
          item.size === size &&
          item.color.name === color.name
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + 1,
        };
        return updated;
      }
      return [
        ...prev,
        {
          articleId: article.id,
          name: article.name,
          sku: article.sku,
          price: article.price,
          size,
          color,
          quantity: 1,
          image: article.image,
          illustrationType: article.illustrationType,
        },
      ];
    });
    showToast(`Added ${article.name} (${size}) to Cart`);
  };

  const handleUpdateCartQty = (
    articleId: string,
    size: string,
    colorName: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (
            item.articleId === articleId &&
            item.size === size &&
            item.color.name === colorName
          ) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (
    articleId: string,
    size: string,
    colorName: string
  ) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.articleId === articleId &&
            item.size === size &&
            item.color.name === colorName
          )
      )
    );
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    showToast(`Order #${order.id} Confirmed`);
  };

  const handleToggleAudio = () => {
    const playing = ambientAudio.toggle();
    setAudioPlaying(playing);
    showToast(
      playing ? 'Tokyo Spring Ambient Sound On' : 'Ambient Sound Muted'
    );
  };

  const filteredArticles = useMemo(() => {
    return ARTICLES.filter((article) => {
      const matchCat =
        activeCategory === 'All' ||
        article.category === activeCategory ||
        (activeCategory === 'Oversized' && article.tags.includes('Oversized'));
      const matchFit = activeFit === 'All' || article.fit === activeFit;
      const matchSpotlight =
        spotlightFilter === 'All' || article.tags.includes(spotlightFilter);
      return matchCat && matchFit && matchSpotlight;
    });
  }, [activeCategory, activeFit, spotlightFilter]);

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div ref={pageRootRef} className="relative min-h-screen flex flex-col">
      {/* 3D WebGL Sakura Petals & Woven Ribbons Background */}
      <SakuraWebGLBackground
        theme={theme}
        breezeMultiplier={breezeMultiplier}
      />

      {/* Sticky Single-Row Top Header */}
      <HeaderNav
        activeCategory={activeCategory}
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        user={user}
        onNavigateSection={scrollToSection}
        onSelectCollection={handleSelectCollection}
        onSelectNewArrivals={handleSelectNewArrivals}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={(tab) => setAccountModal({ open: true, tab })}
      />

      {/* Main Content Layer */}
      <main className="relative z-10 flex-1">
        {/* SECTION 1: HERO SHOWCASE */}
        <section
          id="home"
          className="max-w-[1380px] mx-auto px-5 md:px-10 pt-8 md:pt-12 pb-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 bg-[#FAF8F4]/92 dark:bg-[#161815]/92 items-stretch">
            {/* Hero Editorial Copy Column */}
            <div className="lg:col-span-5 p-7 md:p-12 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10">
              <div className="space-y-5">
                <div className="flex items-center gap-2.5 text-xs text-[#6B675E] dark:text-[#A6A095]">
                  <span>Era &amp; Ever by Rohit Rana</span>
                  <span aria-hidden="true">·</span>
                  <span>Tokyo Spring Edition</span>
                </div>

                <h1
                  className="font-display font-semibold tracking-tight text-[#1C1C1A] dark:text-[#F4F1EA] leading-[1.03]"
                  style={{
                    fontSize: 'clamp(2.6rem, 4.6vw, 4.4rem)',
                    textWrap: 'balance',
                  }}
                >
                  Era Is Yours.
                </h1>

                <p className="text-[15px] md:text-base leading-relaxed text-[#434039] dark:text-[#CFC9BE] max-w-md">
                  It&apos;s not a fashion brand — it&apos;s a story of limitless,
                  versatile, aesthetic streetwear articles. Crafted for men and
                  women in calming Tokyo matcha, stone beige, crisp washi, and
                  crimson accents.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('collections')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210] hover:bg-[#4A634E] dark:hover:bg-[#7D9B80] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore Collections</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleSelectNewArrivals}
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 text-[#1C1C1A] dark:text-[#F4F1EA] hover:border-[#A62C2B] hover:text-[#A62C2B] dark:hover:border-[#D95554] dark:hover:text-[#D95554] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>New Arrival</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Unboxed Brand Signature Row */}
                <div className="pt-5 border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 flex items-center justify-between text-xs text-[#6B675E] dark:text-[#A6A095]">
                  <span className="font-mono-num">era&amp;ever.com</span>
                  <span className="tracking-widest">東京 · 春コレクション</span>
                </div>
              </div>
            </div>

            {/* Hero Full-Bleed Visual Column */}
            <div className="lg:col-span-7 relative min-h-[340px] lg:min-h-[540px] bg-[#ECE6DA] dark:bg-[#1B1D19] overflow-hidden">
              {!heroImgError ? (
                <img
                  src={HERO_IMAGE}
                  alt="Era & Ever Tokyo street campaign models in oversized matcha hoodies and stone-beige wide cargo trousers under cherry blossoms"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full lg:absolute lg:inset-0 object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-10 text-center">
                  <p className="font-display text-3xl text-[#4A634E]">
                    Era &amp; Ever — Tokyo Spring Lookbook
                  </p>
                </div>
              )}

              {/* Subtle Measured Scrim for Campaign Caption */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none"
              />
              <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between text-[#FAF8F4] text-xs">
                <div>
                  <p className="font-medium tracking-wide">
                    Spring Look 01 — Shibuya Matcha &amp; Hakama Stone
                  </p>
                  <p className="text-[#FAF8F4]/75">
                    Unisex Oversized Silhouettes · Men &amp; Women
                  </p>
                </div>
                <span className="font-mono-num hidden sm:inline">480 GSM</span>
              </div>
            </div>
          </div>

          {/* 4-Column Architectural Proof Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-x border-b border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 bg-[#F3EFE6]/92 dark:bg-[#141613]/92 divide-y lg:divide-y-0 divide-x divide-[#1C1C1A]/10 dark:divide-[#F4F1EA]/10">
            <div className="p-5 space-y-1">
              <p className="font-mono-num text-xs text-[#A62C2B] dark:text-[#D95554]">
                01 / Heavyweight Jersey
              </p>
              <p className="text-sm font-medium text-[#1C1C1A] dark:text-[#F4F1EA]">
                300–500 GSM Japanese Cotton
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="font-mono-num text-xs text-[#4A634E] dark:text-[#9CB89F]">
                02 / Unisex Engineering
              </p>
              <p className="text-sm font-medium text-[#1C1C1A] dark:text-[#F4F1EA]">
                Tailored for Men &amp; Women
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="font-mono-num text-xs text-[#4A634E] dark:text-[#9CB89F]">
                03 / Botanical Palette
              </p>
              <p className="text-sm font-medium text-[#1C1C1A] dark:text-[#F4F1EA]">
                Matcha, Washi, Sumi &amp; Crimson
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="font-mono-num text-xs text-[#A62C2B] dark:text-[#D95554]">
                04 / Atelier Guarantee
              </p>
              <p className="text-sm font-medium text-[#1C1C1A] dark:text-[#F4F1EA]">
                COD &amp; Express Global Dispatch
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: COLLECTIONS, NEW ARRIVALS & BEST SELLERS */}
        <section
          id="collections"
          className="max-w-[1380px] mx-auto px-5 md:px-10 py-14 md:py-20 space-y-8"
        >
          <div className="gs-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 pb-6">
            <div className="space-y-2">
              <p className="text-xs tracking-widest uppercase text-[#4A634E] dark:text-[#9CB89F] font-medium">
                Curated Streetwear Archive
              </p>
              <h2 className="font-display text-3xl md:text-5xl font-semibold text-[#1C1C1A] dark:text-[#F4F1EA]">
                Collections &amp; New Launches
              </h2>
            </div>

            {/* Spotlight Quick Tabs: All / New Arrivals / Best Sellers / Trendy Prints */}
            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEAE0] dark:bg-[#1B1D19] border border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 self-start lg:self-auto"
              role="group"
              aria-label="Filter by launch highlight"
            >
              {(
                [
                  { id: 'All', label: 'All Articles' },
                  { id: 'New Arrival', label: 'New Arrivals' },
                  { id: 'Best Seller', label: 'Best Selling' },
                  { id: 'Trendy Print', label: 'Trendy Prints' },
                ] as const
              ).map((tab) => {
                const active = spotlightFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSpotlightFilter(tab.id)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#FAF8F4] dark:bg-[#111210] text-[#1C1C1A] dark:text-[#F4F1EA] shadow-sm'
                        : 'text-[#6B675E] dark:text-[#A6A095] hover:text-[#1C1C1A] dark:hover:text-[#F4F1EA]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category + Men/Women Fit Filter Bar */}
          <div className="gs-reveal flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter by garment category"
            >
              {COLLECTION_CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#4A634E] text-[#FAF8F4] border-[#4A634E] dark:bg-[#7D9B80] dark:text-[#111210] dark:border-[#7D9B80]'
                        : 'bg-[#FAF8F4]/90 dark:bg-[#171916]/90 border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 text-[#434039] dark:text-[#CFC9BE] hover:border-[#4A634E]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#6B675E] dark:text-[#A6A095]">Cut:</span>
              {(['All', 'Men', 'Women', 'Unisex'] as const).map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => setActiveFit(fit)}
                  className={`px-2.5 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeFit === fit
                      ? 'text-[#A62C2B] dark:text-[#D95554] underline underline-offset-4'
                      : 'text-[#6B675E] dark:text-[#A6A095] hover:text-[#1C1C1A] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {fit}
                </button>
              ))}
              <span className="font-mono-num text-[#6B675E] dark:text-[#A6A095] pl-2">
                {filteredArticles.length} items
              </span>
            </div>
          </div>

          {/* 3-Column Product Grid */}
          {filteredArticles.length === 0 ? (
            <div className="p-12 text-center bg-[#FAF8F4]/92 dark:bg-[#171916]/92 border border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 space-y-3">
              <p className="font-display text-2xl">
                No articles match this filter combination
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setActiveFit('All');
                  setSpotlightFilter('All');
                }}
                className="px-5 py-2.5 text-xs font-medium bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  isWishlisted={wishlist.includes(article.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenDetail={(art, col) =>
                    setDetailTarget({ article: art, color: col })
                  }
                  onQuickAdd={(art, col) =>
                    handleAddToCart(
                      art,
                      art.sizes.includes('L') ? 'L' : art.sizes[0],
                      col
                    )
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* SECTION 3: TOKYO ATELIER STORY, FLOATING FOLIO & CRAFTSMANSHIP */}
        <section
          id="about"
          className="max-w-[1380px] mx-auto px-5 md:px-10 py-14 md:py-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Parallax Atelier Craft Photo */}
            <div className="lg:col-span-7 relative min-h-[380px] lg:min-h-[520px] overflow-hidden border border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 bg-[#EFEAE0] dark:bg-[#1B1D19]">
              {!storyImgError ? (
                <img
                  ref={parallaxImgRef}
                  src={ATELIER_STORY_IMAGE}
                  alt="Era & Ever minimalist Tokyo design atelier with matcha, beige, white, and crimson garments on wooden racks"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setStoryImgError(true)}
                  className="w-full h-full lg:absolute lg:inset-0 object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-10">
                  <p className="font-display text-3xl">Era &amp; Ever Atelier</p>
                </div>
              )}
            </div>

            {/* Right Editorial Manifesto + Floating Lookbook Folio Card */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="gs-reveal p-7 md:p-10 bg-[#FAF8F4]/95 dark:bg-[#171916]/95 border border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 space-y-5">
                <p className="text-xs tracking-widest uppercase text-[#A62C2B] dark:text-[#D95554] font-medium">
                  The Story · Rohit Rana
                </p>
                <h2
                  className="font-display text-3xl md:text-4xl font-semibold text-[#1C1C1A] dark:text-[#F4F1EA] leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Limitless, Versatile, Aesthetic Streetwear.
                </h2>
                <p className="text-sm md:text-[15px] leading-relaxed text-[#434039] dark:text-[#CFC9BE]">
                  It&apos;s not a fashion brand — it&apos;s a story of limitless,
                  versatile, aesthetic streetwear articles. Every Era &amp; Ever
                  hoodie, boxy tee, tank, camp shirt, and hakama trouser is
                  designed with the quiet poise of Tokyo spring mornings and built
                  to live effortlessly across seasons.
                </p>

                <div className="pt-4 border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 flex items-center justify-between text-xs text-[#6B675E] dark:text-[#A6A095]">
                  <span>Founder &amp; Creative Director: Rohit Rana</span>
                  <span className="font-mono-num">EST. 2026</span>
                </div>
              </div>

              {/* Floating Lookbook Folio ("Floating Book" Scroll-Triggered Element) */}
              <div
                ref={floatingBookRef}
                className="p-6 md:p-8 bg-[#EFEAE0] dark:bg-[#1C1F1A] border border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 shadow-lg space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 pb-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#4A634E] dark:text-[#9CB89F]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Atelier Lookbook Folio</span>
                  </div>
                  <span className="font-mono-num text-[11px] text-[#6B675E] dark:text-[#A6A095]">
                    VOL. 01 · SPRING
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-[#FAF8F4] dark:bg-[#141613] border border-[#1C1C1A]/8 dark:border-[#F4F1EA]/8">
                    <span className="block w-4 h-4 rounded-full bg-[#6F8467] mx-auto mb-2" />
                    <span className="text-[11px] font-medium">Matcha</span>
                  </div>
                  <div className="p-3 bg-[#FAF8F4] dark:bg-[#141613] border border-[#1C1C1A]/8 dark:border-[#F4F1EA]/8">
                    <span className="block w-4 h-4 rounded-full bg-[#DDD1BD] mx-auto mb-2 border border-[#1C1C1A]/15" />
                    <span className="text-[11px] font-medium">Washi</span>
                  </div>
                  <div className="p-3 bg-[#FAF8F4] dark:bg-[#141613] border border-[#1C1C1A]/8 dark:border-[#F4F1EA]/8">
                    <span className="block w-4 h-4 rounded-full bg-[#A62C2B] mx-auto mb-2" />
                    <span className="text-[11px] font-medium">Crimson</span>
                  </div>
                </div>

                <p className="font-display italic text-lg text-[#1C1C1A] dark:text-[#F4F1EA] text-center">
                  &ldquo;Era Is Yours — wear your calm in motion.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* SECTION 4: EDITORIAL FOOTER */}
      <footer className="relative z-10 border-t border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 bg-[#FAF8F4]/96 dark:bg-[#131512]/96">
        <div className="max-w-[1380px] mx-auto px-5 md:px-10 py-12 md:py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <p className="font-display text-3xl font-semibold text-[#1C1C1A] dark:text-[#F4F1EA]">
              Era &amp; Ever
            </p>
            <p className="text-xs tracking-widest uppercase text-[#A62C2B] dark:text-[#D95554] font-medium">
              Era Is Yours · By Rohit Rana
            </p>
            <p className="text-sm text-[#6B675E] dark:text-[#A6A095] max-w-sm leading-relaxed">
              Tokyo-inspired men &amp; women luxury streetwear crafted with
              organic French terry, botanical graphics, and timeless silhouette
              proportions.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1C1C1A] dark:text-[#F4F1EA]">
              Collections
            </h3>
            <ul className="space-y-2 text-xs text-[#6B675E] dark:text-[#A6A095]">
              {COLLECTION_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => handleSelectCollection(cat)}
                    className="hover:text-[#1C1C1A] dark:hover:text-[#F4F1EA] transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1C1C1A] dark:text-[#F4F1EA]">
              Atelier Contact Desk
            </h3>
            <div className="space-y-2.5 text-sm text-[#434039] dark:text-[#CFC9BE]">
              <p className="font-mono-num text-xs text-[#4A634E] dark:text-[#9CB89F]">
                era&amp;ever.com
              </p>
              <a
                href="tel:6280070237"
                className="flex items-center gap-2 hover:text-[#4A634E] dark:hover:text-[#9CB89F] transition-colors font-mono-num text-xs"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>6280070237</span>
              </a>
              <a
                href="mailto:rohit6280070237@gmail.com"
                className="flex items-center gap-2 hover:text-[#4A634E] dark:hover:text-[#9CB89F] transition-colors text-xs"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>rohit6280070237@gmail.com</span>
              </a>
            </div>
            <div className="pt-3 flex flex-wrap gap-3 text-xs">
              <button
                type="button"
                onClick={() => setAccountModal({ open: true, tab: 'login' })}
                className="underline underline-offset-4 hover:text-[#A62C2B] cursor-pointer"
              >
                Login Desk
              </button>
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                className="underline underline-offset-4 hover:text-[#A62C2B] cursor-pointer"
              >
                Wishlist
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="underline underline-offset-4 hover:text-[#A62C2B] cursor-pointer"
              >
                Shopping Bag
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 px-5 md:px-10 py-4 max-w-[1380px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B675E] dark:text-[#A6A095]">
          <span>&copy; {new Date().getFullYear()} Era &amp; Ever by Rohit Rana.</span>
          <span>Era Is Yours</span>
        </div>
      </footer>

      {/* Bottom-Right Atmosphere Dock: Dark/Light Theme, Ambient Audio, Sakura Breeze */}
      <StudioControlBar
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
        audioPlaying={audioPlaying}
        onToggleAudio={handleToggleAudio}
        breezeMultiplier={breezeMultiplier}
        onToggleBreeze={() =>
          setBreezeMultiplier((prev) => (prev > 1.2 ? 1.0 : 1.85))
        }
      />

      {/* Interactive Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 right-4 z-50 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210] shadow-lg"
        >
          <Check className="w-3.5 h-3.5 text-[#7D9B80]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Product Detail / Quick-View Modal */}
      <ProductDetailModal
        article={detailTarget?.article ?? null}
        initialColor={detailTarget?.color ?? null}
        isWishlisted={
          detailTarget ? wishlist.includes(detailTarget.article.id) : false
        }
        onClose={() => setDetailTarget(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Shopping Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        user={user}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Slide-Over Wishlist Drawer */}
      <WishlistDrawer
        open={wishlistOpen}
        wishlistIds={wishlist}
        onClose={() => setWishlistOpen(false)}
        onRemove={handleToggleWishlist}
        onMoveToCart={(article, color) => {
          handleAddToCart(
            article,
            article.sizes.includes('L') ? 'L' : article.sizes[0],
            color
          );
          setWishlist((prev) => prev.filter((id) => id !== article.id));
        }}
        onOpenDetail={(article) =>
          setDetailTarget({ article, color: article.colors[0] })
        }
      />

      {/* Login Desk & Member Profile Modal */}
      <AccountModal
        open={accountModal.open}
        initialTab={accountModal.tab}
        user={user}
        orders={orders}
        onClose={() => setAccountModal((prev) => ({ ...prev, open: false }))}
        onLogin={(profile) => {
          setUser(profile);
          showToast(`Welcome, ${profile.name}`);
        }}
        onUpdateProfile={(updated) => {
          setUser(updated);
          showToast('Profile preferences saved');
        }}
        onLogout={() => {
          setUser(null);
          showToast('Signed out of Era & Ever');
        }}
      />
    </div>
  );
}
