"use client";

import { useState } from "react";
import Image from "next/image";
import { IconImage } from "./icons";

interface Props {
  images: { src: string; alt: string }[];
  productName: string;
}

/** Ürün görselleri: büyük görüntü + küçük önizlemeler (etkileşimli). */
export default function ProductGallery({ images, productName }: Props) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="gallery">
        <div className="gallery-main" role="img" aria-label={`${productName} için görsel bulunamadı`}>
          <IconImage size={64} />
        </div>
        <p className="tiny muted center">Bu ürün için henüz görsel yüklenmedi.</p>
      </div>
    );
  }

  const current = images[Math.min(active, images.length - 1)];

  return (
    <div className="gallery">
      <div className="gallery-main">
        <Image
          src={current.src}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 920px) 100vw, 55vw"
          style={{ objectFit: "cover" }}
        />
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs" role="tablist" aria-label="Ürün görselleri">
          {images.map((image, index) => (
            <button
              key={image.src + index}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`${index + 1}. görsel`}
              className={`gallery-thumb${index === active ? " active" : ""}`}
              onClick={() => setActive(index)}
            >
              <Image src={image.src} alt="" width={72} height={72} style={{ objectFit: "cover" }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
