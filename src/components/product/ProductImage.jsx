import { imageUrl } from "../../lib/images";

export default function ProductImage({ src, alt, width, className = "", eager = false }) {
  return (
    <img
      src={imageUrl(src, width)}
      srcSet={src?.startsWith("https://images.unsplash.com/") ? `${imageUrl(src, width)} 1x, ${imageUrl(src, width * 2)} 2x` : undefined}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`object-cover ${className}`}
      onError={(event) => {
        if (event.currentTarget.src.endsWith("/placeholder.svg")) return;
        event.currentTarget.srcset = "";
        event.currentTarget.src = "/placeholder.svg";
      }}
    />
  );
}
