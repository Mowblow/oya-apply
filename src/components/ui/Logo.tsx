import Image from "next/image";

export function Logo({ width = 104, priority = false }: { width?: number; priority?: boolean }) {
  return (
    <Image
      src="/brand/logo-transparent.png"
      alt="Oya Apply"
      width={width}
      height={Math.round((width * 267) / 900)}
      priority={priority}
      className="h-auto"
      style={{ width }}
    />
  );
}
