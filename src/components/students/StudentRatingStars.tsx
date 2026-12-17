import { Star } from "lucide-react";

export function StudentRatingStars({
  rating,
  size = "sm",
}: {
  rating: number | null | undefined;
  size?: "sm" | "md" | "lg";
}) {
  const hasRating = typeof rating === "number" && Number.isFinite(rating);
  const safeRating = hasRating ? Math.max(0, Math.min(5, rating)) : 0;
  const iconSize = size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  const label = hasRating ? `${safeRating.toFixed(1)} out of 5 stars` : "Not rated";

  return (
    <span role="img" className="inline-flex items-center gap-1.5" aria-label={label}>
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => {
          const fill = Math.max(0, Math.min(1, safeRating - index));
          return (
            <span key={index} className={`relative block ${iconSize}`}>
              <Star className={`absolute inset-0 ${iconSize} text-slate-300 dark:text-slate-600`} />
              {fill > 0 && (
                <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                  <Star className={`block ${iconSize} fill-gold-500 text-gold-500`} />
                </span>
              )}
            </span>
          );
        })}
      </span>
      <span className="whitespace-nowrap text-xs font-medium text-slate-600 dark:text-slate-300">
        {hasRating ? `${safeRating.toFixed(1)} / 5` : "Not rated"}
      </span>
    </span>
  );
}
