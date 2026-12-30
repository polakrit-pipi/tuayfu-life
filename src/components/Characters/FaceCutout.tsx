interface FaceCutoutProps {
  imageUrl: string;
  alt: string;
  offsetY?: number;
  scale?: number;
  blush?: boolean;
}

export function FaceCutout({
  imageUrl,
  alt,
  offsetY = 5,
  scale = 1.08,
  blush = false,
}: FaceCutoutProps) {
  return (
    <div className="pointer-events-none relative flex h-full w-full items-center justify-center overflow-visible">
      <img
        src={imageUrl}
        alt={alt}
        draggable={false}
        style={{
          transform: `translate(0%, ${offsetY}%) scale(${scale})`,
          filter:
            'sepia(5%) saturate(103%) contrast(102%) drop-shadow(0 2px 3px rgba(44,38,35,0.14))',
        }}
        className="h-full w-full select-none object-contain will-change-transform"
      />
      {blush && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative h-[45%] w-[64%] translate-y-[16%]">
            <span className="absolute left-[4%] top-[44%] h-[22%] w-[26%] rounded-full bg-[#FF8FA3]/55 blur-[3px]" />
            <span className="absolute right-[4%] top-[44%] h-[22%] w-[26%] rounded-full bg-[#FF8FA3]/55 blur-[3px]" />
          </div>
        </div>
      )}
    </div>
  );
}
