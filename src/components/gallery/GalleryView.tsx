"use client";

import { gallery } from "@/resources";
import { MasonryGrid, Media } from "@once-ui-system/core";

export default function GalleryView() {
  return (
    <MasonryGrid columns={2} s={{ columns: 1 }}>
      {gallery.images.map((image, index) => (
        <div key={image.src} data-swarm-piece="drag" style={{ width: "100%" }}>
          <Media
            enlarge
            priority={index < 10}
            sizes="(max-width: 560px) 100vw, 50vw"
            radius="m"
            aspectRatio={
              image.aspectRatio || (image.orientation === "horizontal" ? "16 / 9" : "3 / 4")
            }
            src={image.src}
            alt={image.alt}
          />
        </div>
      ))}
    </MasonryGrid>
  );
}
