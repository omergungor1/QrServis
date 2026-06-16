"use client";

import { useState } from "react";
import Image from "next/image";

function isOptimizableUrl(src) {
  if (!src) return false;
  try {
    const host = new URL(src).hostname;
    return (
      host === "images.unsplash.com" ||
      host === "plus.unsplash.com" ||
      host.endsWith(".supabase.co")
    );
  } catch {
    return false;
  }
}

export function MenuImage({
  src,
  alt,
  fill,
  width,
  height,
  className,
  sizes,
  priority,
  containerClassName,
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-header text-2xl ${containerClassName || ""} ${className || ""}`}
        style={fill ? { position: "absolute", inset: 0 } : { width, height }}
      >
        🍽️
      </div>
    );
  }

  const shared = {
    src,
    alt: alt || "",
    className,
    onError: () => setFailed(true),
    ...(priority ? { priority: true } : {}),
  };

  if (isOptimizableUrl(src)) {
    if (fill) {
      return (
        <Image
          {...shared}
          fill
          sizes={sizes || "96px"}
          className={className}
        />
      );
    }
    return (
      <Image
        {...shared}
        width={width}
        height={height}
        sizes={sizes}
      />
    );
  }

  if (fill) {
    return (
      <img
        {...shared}
        className={`absolute inset-0 h-full w-full object-cover ${className || ""}`}
      />
    );
  }

  return (
    <img
      {...shared}
      width={width}
      height={height}
      className={className}
    />
  );
}
