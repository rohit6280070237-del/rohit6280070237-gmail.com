import { useState, FormEvent } from 'react';
import { X, Minus, Plus, Trash2, CheckCircle2, ArrowRight } from 'lucide-react';
import { CartItem, OrderRecord, UserProfile } from '../types';
import { ARTICLES } from '../data/catalog';
import { GarmentVisual } from './GarmentVisual';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  user: UserProfile | null;
  onClose: () => void;
  onUpdateQty: (articleId: string, size: string, colorName: string, delta: number) => void;
  onRemoveItem: (articleId: string, size: string, colorName: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

export function CartDrawer({
  open,
  items,
  user,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Card'>('COD');
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [postalCode, setPostalCode] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 200 ? 0 : 15;
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, 200 - subtotal);

  const handleOpenCheckout = () => {
    setName((prev) => prev || user?.name || '');
    setPhone((prev) => prev || user?.phone || '');
    setAddress((prev) => prev || user?.address || '');
    setErrorMsg('');
    setStep('checkout');
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim() || !postalCode.trim()) {
      setErrorMsg('Please complete all delivery verification fields.');
      return;
    }

    const order: OrderRecord = {
      id: `EE-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      items: [...items],
      subtotal,
      shipping,
      total,
      paymentMethod,
      customerName: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      status: 'Confirmed — Preparing Shipment',
    };

    onPlaceOrder(order);
    setConfirmedOrder(order);
    setStep('confirmed');
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111210]/65"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={handleClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FAF8F4] dark:bg-[#171916] border-l border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 flex flex-col justify-between overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1C1C1A] dark:text-[#F4F1EA]">
              {step === 'bag'
                ? 'Shopping Bag'
                : step === 'checkout'
                ? 'Order Dispatch'
                : 'Order Confirmed'}
            </h2>
            <p className="text-xs text-[#6B675E] dark:text-[#A6A095] font-mono-num">
              {items.reduce((acc, i) => acc + i.quantity, 0)} articles
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="w-10 h-10 flex items-center justify-center border border-[#1C1C1A]/12 dark:border-[#F4F1EA]/15 text-[#1C1C1A] dark:text-[#F4F1EA] hover:text-[#A62C2B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-5 py-4">
              <div className="flex items-start gap-3 p-4 bg-[#EFEAE0] dark:bg-[#1F221D] border border-[#4A634E]/30">
                <CheckCircle2 className="w-5 h-5 text-[#4A634E] dark:text-[#9CB89F] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#1C1C1A] dark:text-[#F4F1EA]">
                    Order #{confirmedOrder.id} Confirmed
                  </p>
                  <p className="text-xs text-[#6B675E] dark:text-[#A6A095]">
                    {confirmedOrder.status} · {confirmedOrder.paymentMethod}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#434039] dark:text-[#CFC9BE] border-b border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 pb-4">
                <p>
                  <span className="text-[#6B675E] dark:text-[#A6A095]">Recipient:</span>{' '}
                  {confirmedOrder.customerName}
                </p>
                <p>
                  <span className="text-[#6B675E] dark:text-[#A6A095]">Phone:</span>{' '}
                  <span className="font-mono-num">{confirmedOrder.phone}</span>
                </p>
                <p>
                  <span className="text-[#6B675E] dark:text-[#A6A095]">Destination:</span>{' '}
                  {confirmedOrder.address}, {confirmedOrder.postalCode}
                </p>
              </div>

              <div className="space-y-2">
                {confirmedOrder.items.map((item) => (
                  <div
                    key={`${item.articleId}-${item.size}-${item.color.name}`}
                    className="flex items-center justify-between text-xs py-1"
                  >
                    <span className="text-[#1C1C1A] dark:text-[#F4F1EA]">
                      {item.quantity}x {item.name} ({item.size})
                    </span>
                    <span className="font-mono-num text-[#1C1C1A] dark:text-[#F4F1EA]">
                      ${item.price * item.quantity}
                    </span>
                  </div>
                ))}
                <div className="pt-3 border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 flex items-center justify-between text-sm font-semibold">
                  <span>Total Paid ({confirmedOrder.paymentMethod})</span>
                  <span className="font-mono-num">${confirmedOrder.total}.00</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210] text-sm font-medium cursor-pointer"
              >
                Continue Exploring Era &amp; Ever
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="text-xs text-[#6B675E] dark:text-[#A6A095] hover:text-[#1C1C1A] dark:hover:text-[#F4F1EA] underline cursor-pointer"
              >
                Back to bag review
              </button>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#1C1C1A] dark:text-[#F4F1EA]">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['COD', 'Card'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-[#4A634E] text-[#FAF8F4] border-[#4A634E] dark:bg-[#7D9B80] dark:text-[#111210] dark:border-[#7D9B80]'
                          : 'border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 text-[#1C1C1A] dark:text-[#F4F1EA]'
                      }`}
                    >
                      {method === 'COD' ? 'Cash on Delivery (COD)' : 'Pay by Card'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rohit Rana"
                    className="w-full px-3 py-2.5 text-sm bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="6280070237"
                    className="w-full px-3 py-2.5 text-sm font-mono-num bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Shipping Address</label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, District, City"
                    className="w-full px-3 py-2 text-sm bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Postal Code</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="150-0001"
                    className="w-full px-3 py-2.5 text-sm font-mono-num bg-transparent border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 focus:outline-none focus:border-[#4A634E]"
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs text-[#A62C2B] dark:text-[#E57373] font-medium">
                  {errorMsg}
                </p>
              )}
            </form>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-2xl text-[#1C1C1A] dark:text-[#F4F1EA]">
                Your Era &amp; Ever bag is empty
              </p>
              <p className="text-xs text-[#6B675E] dark:text-[#A6A095] max-w-xs mx-auto">
                Explore oversized hoodies, washi tees, and wide bottoms crafted for everyday permanence.
              </p>
            </div>
          ) : (
            <>
              {/* Free Delivery Meter */}
              <div className="p-3.5 bg-[#EFEAE0] dark:bg-[#1F221D] border border-[#1C1C1A]/8 dark:border-[#F4F1EA]/8 text-xs">
                {remainingForFree === 0 ? (
                  <span className="text-[#4A634E] dark:text-[#9CB89F] font-medium">
                    Complimentary Express Atelier Delivery unlocked.
                  </span>
                ) : (
                  <span className="text-[#434039] dark:text-[#CFC9BE]">
                    Add <strong className="font-mono-num">${remainingForFree}</strong> more for complimentary delivery.
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#1C1C1A]/10 dark:divide-[#F4F1EA]/10">
                {items.map((item) => {
                  const fullArticle = ARTICLES.find((a) => a.id === item.articleId);
                  return (
                    <div
                      key={`${item.articleId}-${item.size}-${item.color.name}`}
                      className="py-4 flex gap-4"
                    >
                      <div className="w-20 h-20 shrink-0 bg-[#EFEAE0] dark:bg-[#1B1D19] border border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 overflow-hidden">
                        {fullArticle && (
                          <GarmentVisual
                            article={fullArticle}
                            activeColorHex={item.color.hex}
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-medium text-[#1C1C1A] dark:text-[#F4F1EA] truncate">
                              {item.name}
                            </h3>
                            <p className="text-xs text-[#6B675E] dark:text-[#A6A095]">
                              Size {item.size} · {item.color.name}
                            </p>
                          </div>
                          <span className="font-mono-num text-sm font-medium">
                            ${item.price * item.quantity}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="inline-flex items-center border border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                onUpdateQty(item.articleId, item.size, item.color.name, -1)
                              }
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#EFEAE0] dark:hover:bg-[#232621] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-mono-num">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                onUpdateQty(item.articleId, item.size, item.color.name, 1)
                              }
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#EFEAE0] dark:hover:bg-[#232621] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onRemoveItem(item.articleId, item.size, item.color.name)
                            }
                            aria-label="Remove item"
                            className="text-xs text-[#6B675E] dark:text-[#A6A095] hover:text-[#A62C2B] transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Footer Totals */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 bg-[#F3EFE6] dark:bg-[#141613] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6B675E] dark:text-[#A6A095]">
                <span>Subtotal</span>
                <span className="font-mono-num">${subtotal}.00</span>
              </div>
              <div className="flex justify-between text-[#6B675E] dark:text-[#A6A095]">
                <span>Atelier Shipping</span>
                <span className="font-mono-num">
                  {shipping === 0 ? 'Complimentary' : `$${shipping}.00`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#1C1C1A] dark:text-[#F4F1EA] pt-1.5 border-t border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10">
                <span>Total</span>
                <span className="font-mono-num">${total}.00</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={handleOpenCheckout}
                className="w-full py-3.5 px-5 bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210] hover:bg-[#4A634E] dark:hover:bg-[#7D9B80] transition-colors text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Dispatch</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-3.5 px-5 bg-[#A62C2B] text-[#FAF8F4] hover:bg-[#8E2423] transition-colors text-sm font-medium cursor-pointer"
              >
                Confirm Order — ${total}.00
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
