import { ImageWithFallback } from "./ImageWithFallback";

export function Card(project: {
  imageUrl: string;
  title: string;
  categories: string[];
  galleryImages?: string[];
  year: string;
  imageSizes?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageQuality?: number | string;
  handleOnClick?: () => void;
}) {
  const useFill = project.imageWidth == null || project.imageHeight == null;

  return (
    <div onClick={project.handleOnClick} className="group relative aspect-4/5 bg-muted overflow-hidden mb-0 rounded-xs cursor-crosshair">
      <ImageWithFallback
        src={project.imageUrl}
        alt={project.title}
        sizes={project.imageSizes}
        fill={useFill}
        width={!useFill ? project.imageWidth : undefined}
        height={!useFill ? project.imageHeight : undefined}
        quality={project.imageQuality ?? 85}
        // Grid thumbnails are resized by Next/Vercel to the size they're shown at, instead of
        // downloading the 2048px original. The full-size view elsewhere stays unoptimized.
        unoptimized={false}
        className={`w-full h-full object-cover transition-all duration-500 scale-110 group-hover:scale-115`}
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
    </div>
  );
}
