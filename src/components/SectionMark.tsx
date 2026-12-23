import { ASSETS } from "@/config/assets";

interface SectionMarkProps {
  variant?: "bars" | "chevrons";
}

export function SectionMark({ variant = "bars" }: SectionMarkProps) {
  if (variant === "chevrons") {
    return (
      <span className="section-chevrons" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    );
  }

  return (
    <span className="section-mark" aria-hidden="true">
      {ASSETS.marks.sectionMarkSvgs.map((icon) => (
        <img
          key={icon.src}
          src={icon.src}
          alt=""
          width={icon.width}
          height={14}
          draggable={false}
        />
      ))}
    </span>
  );
}
