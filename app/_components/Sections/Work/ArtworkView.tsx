"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PhotoModal } from "./PhotoModal";
import type { Project } from "../../../_data/projects";

/** The artwork page: the same full-screen view as the gallery popup. */
export function ArtworkView({ project }: { project: Project }) {
  const router = useRouter();
  const images = [project.imageUrl, ...(project.galleryImages ?? [])];
  const [index, setIndex] = useState(0);
  const [stock, setStock] = useState(project.stock_level);

  // Same live stock check as the gallery, so a piece in someone's checkout shows as unavailable
  useEffect(() => {
    const priceId = project.stripe_price_id;
    if (!priceId) return;
    const controller = new AbortController();
    async function poll() {
      try {
        const res = await fetch(`/api/stock?ids=${encodeURIComponent(priceId!)}`, { signal: controller.signal });
        if (!res.ok) return;
        const { stock: live } = (await res.json()) as { stock: Record<string, number> };
        if (priceId! in live) setStock(live[priceId!]);
      } catch { /* ignore */ }
    }
    poll();
    const id = setInterval(poll, 30_000);
    return () => { controller.abort(); clearInterval(id); };
  }, [project.stripe_price_id]);

  const handleClose = () => {
    // Came from another page on the site: go back to it. Opened directly: go to the gallery.
    let fromSite = false;
    try {
      fromSite = !!document.referrer && new URL(document.referrer).origin === window.location.origin;
    } catch { /* ignore */ }
    if (fromSite && window.history.length > 1) router.back();
    else router.push("/work");
  };

  return (
    <PhotoModal
      isOpen
      image={images[index] || ""}
      images={images}
      index={index}
      onClose={handleClose}
      onPrev={() => setIndex((i) => (i > 0 ? i - 1 : i))}
      onNext={() => setIndex((i) => (i < images.length - 1 ? i + 1 : i))}
      hasPrev={index > 0}
      hasNext={index < images.length - 1}
      isProject
      name={project.title}
      year={project.year}
      text={project.text}
      medium={project.medium}
      dimensions={project.dimensions}
      changePhotoId={setIndex}
      stripePriceId={project.stripe_price_id}
      stockLevel={stock}
      priceHw={project.price_hw}
      productType={project.type}
    />
  );
}
