"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/style.css";
import albums from "./albums.json";
import styles from "./gallery.module.css";

export default function Gallery() {
  const gallery = useRef<HTMLDivElement>(null);

  const [album, setAlbum] = useState(albums[0]);

  useEffect(() => {
    const lightbox = new PhotoSwipeLightbox({
      gallery: gallery.current ?? undefined,
      children: "a",
      pswpModule: () => import("photoswipe"),
      loop: false,
    });
    lightbox.addFilter("domItemData", (data, element) => {
      data.alt = element.getAttribute("data-description") ?? "";
      return data;
    });
    lightbox.init();
    return () => lightbox.destroy();
  }, []);

  return (
    <div className={styles.gallery}>
      <header className={styles.header}>
        <h1 className="text-[clamp(2.5rem,6vw,3.5rem)] font-bold mb-4">A Place to Call Home</h1>
        <p className="font-display text-[clamp(1.25rem,3vw,2rem)] text-avocado-light">Picture Yourself at Metro Parc</p>
      </header>
      <h2 className={styles.sectionLabel}>Gallery</h2>
      <div className={styles.switcher} role="group" aria-label="Photo chapters">
        {albums.map((chapter) => (
          <button key={chapter.key} type="button" aria-pressed={album.key === chapter.key}
            aria-controls="gallery-photos" onClick={() => setAlbum(chapter)}>
            {chapter.title}
          </button>
        ))}
      </div>
      <section aria-label={album.title}>
        <div id="gallery-photos" ref={gallery} className={styles.spread} data-chapter={album.key}>
          {album.photos.map(({ src, width, height, alt }, index) => (
            <a key={src} href={src} data-description={alt} data-pswp-width={width} data-pswp-height={height}>
              <Image src={src} alt={alt} width={width} height={height}
                sizes={index === 0 && album.key === "community" ? "(max-width: 1138px) 90vw, 1024px" : "(max-width: 700px) 90vw, (max-width: 1138px) 60vw, 680px"}
                loading={index === 0 ? "eager" : "lazy"} />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
