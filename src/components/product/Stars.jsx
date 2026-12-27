import { StarIcon } from "@heroicons/react/24/solid";

export default function Stars({ value, className = "size-4" }) {
  return (
    <span role="img" aria-label={`5 üzerinden ${value.toFixed(1)}`} className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          className={`${className} ${star <= Math.round(value) ? "text-amber-400" : "text-gray-200 dark:text-gray-700"}`}
        />
      ))}
    </span>
  );
}
