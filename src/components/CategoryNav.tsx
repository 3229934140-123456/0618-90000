import {
  Tv,
  Shirt,
  BookOpen,
  Gamepad2,
  Smartphone,
  Sofa,
  Baby,
  Dumbbell,
} from 'lucide-react';
import type { Category } from '../../shared/types';

interface CategoryNavProps {
  categories: Category[];
  activeCategoryId?: number;
  onSelect?: (categoryId: number | undefined) => void;
}

const iconMap: Record<string, React.ElementType> = {
  'tv': Tv,
  'shirt': Shirt,
  'book-open': BookOpen,
  'gamepad-2': Gamepad2,
  'smartphone': Smartphone,
  'sofa': Sofa,
  'baby': Baby,
  'dumbbell': Dumbbell,
};

export default function CategoryNav({ categories, activeCategoryId, onSelect }: CategoryNavProps) {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 py-4">
      <button
        onClick={() => onSelect?.(undefined)}
        className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all ${
          activeCategoryId === undefined
            ? 'bg-primary-100 text-primary-600'
            : 'text-gray-600 hover:bg-warm-50'
        }`}
      >
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${
          activeCategoryId === undefined
            ? 'bg-white shadow-sm'
            : 'bg-warm-100'
        }`}>
          全部
        </div>
        <span className="text-xs font-medium">全部</span>
      </button>

      {categories.map((cat) => {
        const IconComponent = iconMap[cat.icon] || Tv;
        const isActive = activeCategoryId === cat.id;

        return (
          <button
            key={cat.id}
            onClick={() => onSelect?.(cat.id)}
            className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all ${
              isActive
                ? 'bg-primary-100 text-primary-600'
                : 'text-gray-600 hover:bg-warm-50'
            }`}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isActive
                ? 'bg-white shadow-sm'
                : 'bg-warm-100'
            }`}>
              <IconComponent className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium">{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
