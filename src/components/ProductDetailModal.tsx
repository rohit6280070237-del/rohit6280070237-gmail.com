import { useState, useEffect } from 'react';
import { X, Heart, Check, ShoppingBag } from 'lucide-react';
import { Article, ColorOption } from '../types';
import { GarmentVisual } from './GarmentVisual';

interface ProductDetailModalProps {
  article: Article | null;
  initialColor: ColorOption | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (articleId: string) => void;
  onAddToCart: (article: Article, size: string, color: ColorOption) => void;
}

export function ProductDetailModal({
  article,
  initialColor,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedColor, setSelectedColor] = useState<ColorOption>({
    name: 'Matcha',
    hex: '#7F9176',
  });
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (article) {
      setSelectedSize(article.sizes.includes('L') ? 'L' : article.sizes[0]);
      setSelectedColor(initialColor ?? article.colors[0]);
      setAddedFeedback(false);
    }
  }, [article, initialColor]);

  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  const handleAdd = () => {
    onAddToCart(article, selectedSize, selectedColor);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-[#111210]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF8F4] dark:bg-[#171916] border border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close article detail"
          className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-[#FAF8F4] dark:bg-[#171916] border border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 text-[#1C1C1A] dark:text-[#F4F1EA] hover:text-[#A62C2B] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Visual Column */}
        <div className="aspect-[4/3] md:aspect-auto md:min-h-[480px] bg-[#EFEAE0] dark:bg-[#1B1D19] border-b md:border-b-0 md:border-r border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10">
          <GarmentVisual
            article={article}
            activeColorHex={selectedColor.hex}
          />
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#6B675E] dark:text-[#A6A095] font-mono-num">
              <span>{article.sku}</span>
              <span aria-hidden="true">·</span>
              <span>{article.category}</span>
              <span aria-hidden="true">·</span>
              <span>{article.fit} Fit</span>
            </div>

            <div>
              <h2
                id="pdp-title"
                className="font-display text-3xl md:text-4xl font-semibold text-[#1C1C1A] dark:text-[#F4F1EA] leading-tight"
              >
                {article.name}
              </h2>
              <p className="text-xs tracking-widest text-[#6B675E] dark:text-[#A6A095] mt-1">
                {article.japaneseSub}
              </p>
            </div>

            <div className="flex items-baseline justify-between border-y border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 py-3">
              <span className="font-mono-num text-2xl font-medium text-[#1C1C1A] dark:text-[#F4F1EA]">
                ${article.price}.00
              </span>
              <span className="text-xs text-[#4A634E] dark:text-[#9CB89F] font-medium">
                In Stock · Ready to Ship
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[#434039] dark:text-[#CFC9BE]">
              {article.description}
            </p>

            {/* Colorway Selection */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#1C1C1A] dark:text-[#F4F1EA]">
                  Colorway
                </span>
                <span className="text-[#6B675E] dark:text-[#A6A095]">
                  {selectedColor.name}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {article.colors.map((color) => {
                  const active = color.name === selectedColor.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      aria-label={`Choose colorway ${color.name}`}
                      className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                        active
                          ? 'scale-110 ring-2 ring-offset-2 ring-[#1C1C1A] dark:ring-[#F4F1EA] ring-offset-[#FAF8F4] dark:ring-offset-[#171916] border-transparent'
                          : 'border-[#1C1C1A]/25 dark:border-[#F4F1EA]/25'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#1C1C1A] dark:text-[#F4F1EA]">
                  Select Size
                </span>
                <span className="text-[#6B675E] dark:text-[#A6A095]">
                  Relaxed Tokyo Drop
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {article.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`py-2.5 text-xs font-mono-num font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1C1C1A] text-[#FAF8F4] border-[#1C1C1A] dark:bg-[#F4F1EA] dark:text-[#111210] dark:border-[#F4F1EA]'
                          : 'border-[#1C1C1A]/15 dark:border-[#F4F1EA]/15 text-[#1C1C1A] dark:text-[#F4F1EA] hover:border-[#4A634E]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Craft & Print Details */}
            <div className="space-y-1.5 pt-2 text-xs text-[#6B675E] dark:text-[#A6A095]">
              <p>
                <strong className="text-[#1C1C1A] dark:text-[#F4F1EA] font-medium">
                  Fabric:
                </strong>{' '}
                {article.material} ({article.fabricWeight})
              </p>
              <p>
                <strong className="text-[#1C1C1A] dark:text-[#F4F1EA] font-medium">
                  Finishing:
                </strong>{' '}
                {article.printNote}
              </p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-medium bg-[#4A634E] text-[#FAF8F4] hover:bg-[#3B503F] dark:bg-[#7D9B80] dark:text-[#111210] dark:hover:bg-[#8FAE92] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart — ${article.price}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(article.id)}
              aria-label={
                isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'
              }
              className="w-12 h-12 flex items-center justify-center border border-[#1C1C1A]/20 dark:border-[#F4F1EA]/20 text-[#1C1C1A] dark:text-[#F4F1EA] hover:border-[#A62C2B] transition-colors shrink-0 cursor-pointer"
            >
              <Heart
                className="w-4 h-4"
                fill={isWishlisted ? '#A62C2B' : 'none'}
                stroke={isWishlisted ? '#A62C2B' : 'currentColor'}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
