import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { COLLECTION_CATEGORIES } from '../data/catalog';
import { CollectionCategory, UserProfile } from '../types';

interface HeaderNavProps {
  activeCategory: CollectionCategory;
  cartCount: number;
  wishlistCount: number;
  user: UserProfile | null;
  onNavigateSection: (sectionId: string) => void;
  onSelectCollection: (cat: CollectionCategory) => void;
  onSelectNewArrivals: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onOpenAccount: (tab: 'login' | 'profile') => void;
}

export function HeaderNav({
  activeCategory,
  cartCount,
  wishlistCount,
  user,
  onNavigateSection,
  onSelectCollection,
  onSelectNewArrivals,
  onOpenWishlist,
  onOpenCart,
  onOpenAccount,
}: HeaderNavProps) {
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setCollectionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleCategoryPick = (cat: CollectionCategory) => {
    onSelectCollection(cat);
    setCollectionsOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F4EE]/95 dark:bg-[#111210]/95 border-b border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 transition-colors duration-300">
      <div className="max-w-[1380px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-Element Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('home');
          }}
          className="font-display text-2xl font-semibold tracking-tight text-[#1C1C1A] dark:text-[#F4F1EA] whitespace-nowrap shrink-0"
        >
          Era &amp; Ever
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-[13px] font-medium text-[#434039] dark:text-[#CFC9BE]"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('home')}
            className="hover:text-[#1C1C1A] dark:hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Home
          </button>

          {/* Collections Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCollectionsOpen((prev) => !prev)}
              aria-expanded={collectionsOpen}
              className="inline-flex items-center gap-1 hover:text-[#1C1C1A] dark:hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Collections</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  collectionsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {collectionsOpen && (
              <div className="absolute left-0 top-full mt-3 w-52 bg-[#FAF8F4] dark:bg-[#171916] border border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 py-2 shadow-lg z-50">
                {COLLECTION_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryPick(cat)}
                    className={`w-full text-left px-4 py-2 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      activeCategory === cat
                        ? 'text-[#4A634E] dark:text-[#9CB89F] font-semibold bg-[#EFEAE0] dark:bg-[#1F221D]'
                        : 'text-[#434039] dark:text-[#CFC9BE] hover:bg-[#EFEAE0]/60 dark:hover:bg-[#1F221D]/60'
                    }`}
                  >
                    <span>{cat === 'All' ? 'All Collections' : cat}</span>
                    {activeCategory === cat && (
                      <span className="w-1.5 h-1.5 bg-[#A62C2B]" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onSelectNewArrivals}
            className="hover:text-[#1C1C1A] dark:hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Arrival
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('about')}
            className="hover:text-[#1C1C1A] dark:hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            About
          </button>

          <button
            type="button"
            onClick={() => onOpenAccount('profile')}
            className="hover:text-[#1C1C1A] dark:hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Profile
          </button>
        </nav>

        {/* Zone 3: Wishlist, Cart, & Login Desk Action */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label="Open wishlist"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1C1A] dark:text-[#F4F1EA] hover:text-[#A62C2B] dark:hover:text-[#D95554] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 px-1"
          >
            <Heart className="w-4 h-4" />
            <span className="hidden sm:inline">Wishlist</span>
            <span className="font-mono-num text-[11px] opacity-75">
              ({wishlistCount})
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open shopping bag"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1C1A] dark:text-[#F4F1EA] hover:text-[#4A634E] dark:hover:text-[#9CB89F] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 px-1"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="font-mono-num text-[11px] opacity-75">
              ({cartCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAccount(user ? 'profile' : 'login')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210] hover:bg-[#4A634E] dark:hover:bg-[#7D9B80] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? user.name.split(' ')[0] : 'Login Desk'}
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-10 h-10 flex items-center justify-center border border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 text-[#1C1C1A] dark:text-[#F4F1EA] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 bg-[#FAF8F4] dark:bg-[#171916] px-5 py-5 space-y-4">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                onNavigateSection('home');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectNewArrivals();
                setMobileMenuOpen(false);
              }}
              className="text-left py-1"
            >
              New Arrival
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateSection('about');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1"
            >
              About Era &amp; Ever
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenAccount('profile');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1"
            >
              Profile
            </button>
          </div>

          <div className="pt-3 border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10">
            <p className="text-xs text-[#6B675E] dark:text-[#A6A095] mb-2">
              Collections
            </p>
            <div className="flex flex-wrap gap-2">
              {COLLECTION_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryPick(cat)}
                  className={`px-3 py-1.5 text-xs border ${
                    activeCategory === cat
                      ? 'bg-[#4A634E] text-[#FAF8F4] border-[#4A634E]'
                      : 'border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenAccount(user ? 'profile' : 'login');
              setMobileMenuOpen(false);
            }}
            className="w-full py-3 text-xs font-medium bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210]"
          >
            {user ? `Profile (${user.name})` : 'Open Login Desk'}
          </button>
        </div>
      )}
    </header>
  );
}
