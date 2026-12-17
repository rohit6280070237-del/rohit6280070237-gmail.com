import { useState, FormEvent } from 'react';
import { X, User, LogOut, Package, Check } from 'lucide-react';
import { OrderRecord, UserProfile } from '../types';

interface AccountModalProps {
  open: boolean;
  initialTab: 'login' | 'profile';
  user: UserProfile | null;
  orders: OrderRecord[];
  onClose: () => void;
  onLogin: (profile: UserProfile) => void;
  onUpdateProfile: (profile: UserProfile) => void;
  onLogout: () => void;
}

export function AccountModal({
  open,
  user,
  orders,
  onClose,
  onLogin,
  onUpdateProfile,
  onLogout,
}: AccountModalProps) {
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [editAddress, setEditAddress] = useState(user?.address ?? '');
  const [editCity, setEditCity] = useState(user?.city ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open) return null;

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim() || 'guest@eraandever.com';
    const cleanName = nameInput.trim() || cleanEmail.split('@')[0];
    onLogin({
      name: cleanName,
      email: cleanEmail,
      phone: phoneInput.trim() || '6280070237',
      address: 'Shibuya-ku Jingumae Atelier District',
      city: 'Tokyo / Chandigarh',
      memberSince: 'Spring 2026',
      tier: 'Era Atelier Member',
    });
  };

  const handleFounderQuickPass = () => {
    onLogin({
      name: 'Rohit Rana',
      email: 'rohit6280070237@gmail.com',
      phone: '6280070237',
      address: 'Aoyama Streetwear Studio, Sector 17',
      city: 'Tokyo · India',
      memberSince: 'Founding Season',
      tier: 'Founder Circle',
    });
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    onUpdateProfile({
      ...user,
      address: editAddress || user.address,
      city: editCity || user.city,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111210]/70"
      role="dialog"
      aria-modal="true"
      aria-label={user ? 'Member Profile' : 'Login Desk'}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl max-h-[88vh] overflow-y-auto bg-[#FAF8F4] dark:bg-[#171916] border border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close account modal"
          className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center border border-[#1C1C1A]/12 dark:border-[#F4F1EA]/15 text-[#1C1C1A] dark:text-[#F4F1EA] hover:text-[#A62C2B] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!user ? (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs tracking-widest uppercase text-[#A62C2B] dark:text-[#D95554] font-medium">
                Era &amp; Ever Atelier Desk
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1C1C1A] dark:text-[#F4F1EA]">
                Login Desk
              </h2>
              <p className="text-sm text-[#6B675E] dark:text-[#A6A095]">
                Access your saved wishlist, dispatch orders, and Era &amp; Ever profile.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 text-sm bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@eraandever.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Phone</label>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="6280070237"
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Passkey</label>
                  <input
                    type="password"
                    required
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 text-sm bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210] hover:bg-[#4A634E] dark:hover:bg-[#7D9B80] transition-colors text-sm font-medium cursor-pointer"
              >
                Sign In to Atelier Profile
              </button>
            </form>

            <div className="pt-4 border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-[#6B675E] dark:text-[#A6A095]">
                Preview instant member experience:
              </span>
              <button
                type="button"
                onClick={handleFounderQuickPass}
                className="px-4 py-2 text-xs font-medium border border-[#4A634E] text-[#4A634E] dark:border-[#7D9B80] dark:text-[#9CB89F] hover:bg-[#4A634E] hover:text-[#FAF8F4] dark:hover:bg-[#7D9B80] dark:hover:text-[#111210] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Enter as Rohit Rana
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Profile Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 pb-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#4A634E] text-[#FAF8F4] dark:bg-[#7D9B80] dark:text-[#111210] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1C1C1A] dark:text-[#F4F1EA]">
                    {user.name}
                  </h2>
                  <p className="text-xs text-[#6B675E] dark:text-[#A6A095]">
                    {user.tier} · {user.email} · {user.phone}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 text-xs text-[#A62C2B] dark:text-[#E57373] hover:underline mt-1 mr-10 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Shipping Preferences */}
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B675E] dark:text-[#A6A095]">
                Dispatch Address
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editAddress || user.address}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="Street address"
                  className="px-3 py-2 text-sm bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                />
                <input
                  type="text"
                  value={editCity || user.city}
                  onChange={(e) => setEditCity(e.target.value)}
                  placeholder="City"
                  className="px-3 py-2 text-sm bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                />
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210] cursor-pointer"
                >
                  Save Profile Preferences
                </button>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#4A634E] dark:text-[#9CB89F]">
                    <Check className="w-3.5 h-3.5" />
                    Updated
                  </span>
                )}
              </div>
            </form>

            {/* Orders History */}
            <div className="space-y-3 pt-3 border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B675E] dark:text-[#A6A095]">
                  Order History
                </h3>
                <span className="font-mono-num text-xs text-[#6B675E] dark:text-[#A6A095]">
                  {orders.length} orders
                </span>
              </div>

              {orders.length === 0 ? (
                <p className="text-xs text-[#6B675E] dark:text-[#A6A095] py-4">
                  No orders dispatched yet. Items checked out from your bag will appear here.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="p-3.5 bg-[#EFEAE0] dark:bg-[#1F221D] border border-[#1C1C1A]/8 dark:border-[#F4F1EA]/8 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <Package className="w-4 h-4 text-[#4A634E] dark:text-[#9CB89F] shrink-0" />
                        <div>
                          <p className="text-xs font-mono-num font-medium text-[#1C1C1A] dark:text-[#F4F1EA]">
                            #{order.id} · {order.createdAt}
                          </p>
                          <p className="text-xs text-[#6B675E] dark:text-[#A6A095]">
                            {order.status}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-num text-sm font-semibold">
                        ${order.total}.00
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
