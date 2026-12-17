import { X, ShoppingBag, Trash2 } from 'lucide-react';
import { Article, ColorOption } from '../types';
import { ARTICLES } from '../data/catalog';
import { GarmentVisual } from './GarmentVisual';

interface WishlistDrawerProps {
  open: boolean;
  wishlistIds: string[];
  onClose: () => void;
  onRemove: (articleId: string) => void;
  onMoveToCart: (article: Article, color: ColorOption) => void;
  onOpenDetail: (article: Article) => void;
}

export function WishlistDrawer({
  open,
  wishlistIds,
  onClose,
  onRemove,
  onMoveToCart,
  onOpenDetail,
}: WishlistDrawerProps) {
  if (!open) return null;

  const savedArticles = ARTICLES.filter((a) => wishlistIds.includes(a.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111210]/65"
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FAF8F4] dark:bg-[#171916] border-l border-[#1C1C1A]/12 dark:border-[#F4F1EA]/12 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1C1C1A] dark:text-[#F4F1EA]">
              Saved Wishlist
            </h2>
            <p className="text-xs text-[#6B675E] dark:text-[#A6A095] font-mono-num">
              {savedArticles.length} curated pieces
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-10 h-10 flex items-center justify-center border border-[#1C1C1A]/12 dark:border-[#F4F1EA]/15 text-[#1C1C1A] dark:text-[#F4F1EA] hover:text-[#A62C2B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {savedArticles.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-2xl text-[#1C1C1A] dark:text-[#F4F1EA]">
                No saved articles yet
              </p>
              <p className="text-xs text-[#6B675E] dark:text-[#A6A095] max-w-xs mx-auto">
                Tap the heart icon on any Era &amp; Ever garment to curate your personal seasonal wardrobe.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#1C1C1A]/10 dark:divide-[#F4F1EA]/10">
              {savedArticles.map((article) => (
                <div key={article.id} className="py-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDetail(article);
                    }}
                    className="w-20 h-20 shrink-0 bg-[#EFEAE0] dark:bg-[#1B1D19] border border-[#1C1C1A]/10 dark:border-[#F4F1EA]/10 overflow-hidden cursor-pointer"
                  >
                    <GarmentVisual article={article} />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-medium text-[#1C1C1A] dark:text-[#F4F1EA] truncate">
                          {article.name}
                        </h3>
                        <p className="text-xs text-[#6B675E] dark:text-[#A6A095]">
                          {article.category} · {article.fabricWeight}
                        </p>
                      </div>
                      <span className="font-mono-num text-sm font-medium">
                        ${article.price}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => onMoveToCart(article, article.colors[0])}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#4A634E] text-[#FAF8F4] dark:bg-[#7D9B80] dark:text-[#111210] cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Move to Cart</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemove(article.id)}
                        className="text-xs text-[#6B675E] dark:text-[#A6A095] hover:text-[#A62C2B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
