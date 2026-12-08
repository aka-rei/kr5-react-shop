import { imageUrl } from "../utils/productUtils";
export default function ProductImage({ product, hero = false, ...props }) {
  return (
    <img
      src={imageUrl(product.image)}
      srcSet={`${imageUrl(product.image, "-480")} 480w, ${imageUrl(product.image, "-960")} 960w, ${imageUrl(product.image)} 1536w`}
      sizes={
        hero
          ? "(min-width: 768px) 520px, calc(100vw - 32px)"
          : "(min-width: 1024px) 330px, (min-width: 768px) 45vw, calc(100vw - 32px)"
      }
      alt={`Настольный светильник «${product.title}»`}
      width="1536"
      height="1024"
      loading={hero ? "eager" : "lazy"}
      decoding="async"
      {...props}
    />
  );
}
