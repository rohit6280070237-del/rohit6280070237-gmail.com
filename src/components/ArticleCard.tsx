import { useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import { Article, ColorOption } from '../types';
import { GarmentVisual } from './GarmentVisual';

interface ArticleCardProps {
  article: Article;
  isWishlisted: boolean;
  onToggleWishlist: (articleId: string) => void;
  onOpenDetail: (article: Article, color: ColorOption) => void;
  onQuickAdd: (article: Article, color: ColorOption) => void;
}

export function ArticleCard({
  article,
  isWishlisted,
  onToggleWishlist,
  onOpenDetail,
  onQuickAdd,
}: ArticleCardProps) {
  const [selectedColor, setSelectedColor] = useState<ColorOption>(article.colors[0]);

  const highlightTag = article.tags.includes('New Arrival')
    ? 'New Arrival'
    : article.tags.includes('Best Seller')
    ? 'Best Seller'
    : article.tags.includes('Trendy Print')
    ? 'Printed Edition'
    : article.category;

  return (
    <article className="group flex flex-col bg-[#FAF8F4] dark:bg-[#171916] border border-[#1C1C1A]/10 dark:border-[#F4F1EA]/12 transition-transform duration-300 ease-out hover:-translate-y-0.5">
      {/* Media Region */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#1C1C1A]/8 dark:border-[#F4F1EA]/10">
        <button
          type="button"
          onClick={() => onOpenDetail(article, selectedColor)}
          className="w-full h-full block text-left focus-visible:outline-2 focus-visible:outline-[#4A634E]"
          aria-label={`View details for ${article.name}`}
        >
          <GarmentVisual
            article={article}
            activeColorHex={selectedColor.hex}
          />
        </button>

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={() => onToggleWishlist(article.id)}
          aria-label={
            isWishlisted
              ? `Remove ${article.name} from wishlist`
              : `Add ${article.name} to wishlist`
          }
          className="absolute top-3 right-3 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-[#FAF8F4]/92 dark:bg-[#171916]/92 border border-[#1C1C1A]/12 dark:border-[#F4F1EA]/15 text-[#1C1C1A] dark:text-[#F4F1EA] hover:text-[#A62C2B] dark:hover:text-[#D95554] transition-colors cursor-pointer"
        >
          <Heart
            className="w-4 h-4"
            fill={isWishlisted ? '#A62C2B' : 'none'}
            stroke={isWishlisted ? '#A62C2B' : 'currentColor'}
          />
        </button>

        {/* Subtle Quick Add CTA on Bottom Right of Media */}
        <button
          type="button"
          onClick={() => onQuickAdd(article, selectedColor)}
          className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#1C1C1A] text-[#FAF8F4] dark:bg-[#F4F1EA] dark:text-[#111210] hover:bg-[#4A634E] dark:hover:bg-[#7D9B80] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Quick Add</span>
        </button>
      </div>

      {/* Product Metadata & Title */}
      <div className="p-5 flex flex-col gap-2.5 flex-1 justify-between">
        <div className="space-y-1.5">
          {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
          <div className="flex items-center gap-2 text-xs text-[#6B675E] dark:text-[#A6A095]">
            <span>{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.fit}</span>
            <span aria-hidden="true">·</span>
            <span>{highlightTag}</span>
          </div>

          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-base font-semibold tracking-tight text-[#1C1C1A] dark:text-[#F4F1EA] leading-snug">
              <button
                type="button"
                onClick={() => onOpenDetail(article, selectedColor)}
                className="text-left hover:text-[#4A634E] dark:hover:text-[#9CB89F] transition-colors cursor-pointer"
              >
                {article.name}
              </button>
            </h3>
            <span className="font-mono-num text-[15px] font-medium text-[#1C1C1A] dark:text-[#F4F1EA] shrink-0">
              ${article.price}
            </span>
          </div>
        </div>

        {/* Colorway Swatches + Fabric Weight */}
        <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#1C1C1A]/8 dark:border-[#F4F1EA]/8">
          <div className="flex items-center gap-2" role="group" aria-label="Color options">
            {article.colors.map((color) => {
              const active = color.name === selectedColor.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  aria-pressed={active}
                  className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                    active
                      ? 'scale-115 ring-1 ring-offset-2 ring-[#1C1C1A] dark:ring-[#F4F1EA] ring-offset-[#FAF8F4] dark:ring-offset-[#171916] border-transparent'
                      : 'border-[#1C1C1A]/25 dark:border-[#F4F1EA]/25 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
            <span className="text-xs text-[#6B675E] dark:text-[#A6A095] ml-1 truncate max-w-[110px]">
              {selectedColor.name}
            </span>
          </div>
          <span className="font-mono-num text-[11px] text-[#6B675E] dark:text-[#A6A095] shrink-0">
            {article.fabricWeight}
          </span>
        </div>
      </div>
    </article>
  );
}
