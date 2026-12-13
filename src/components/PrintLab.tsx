import { useEffect, useRef, useState } from "react";

export default function PrintLab({ onClose }: { onClose?: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(7);
  const [inverted, setInverted] = useState(false);
  const [orthogonal, setOrthogonal] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const samples = useRef<Uint8ClampedArray | null>(null);
  const width = 640;
  const height = 432;

  useEffect(() => {
    canvas.current?.focus({ preventScroll: true });
    let mounted = true;
    const img = new Image();
    const sampleImage = () => {
      if (!mounted || !img.naturalWidth || !img.naturalHeight) return;
      const buffer = document.createElement("canvas");
      buffer.width = width;
      buffer.height = height;
      const context = buffer.getContext("2d");
      if (!context) { setFailed(true); return; }
      const crop = img.height * 0.78;
      context.drawImage(
        img,
        0,
        img.height * 0.08,
        img.width,
        crop,
        0,
        0,
        width,
        height,
      );
      samples.current = context.getImageData(0, 0, width, height).data;
      setReady(true);
    };
    img.onload = sampleImage;
    img.onerror = () => {
      if (mounted) setFailed(true);
    };
    img.src = "/media/portrait-840.webp";
    return () => {
      mounted = false;
      img.onload = img.onerror = null;
    };
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = inverted ? "#1a1b17" : "#dbd7c9";
    ctx.fillRect(0, 0, width, height);
    const pixels = samples.current;
    if (!pixels) return;
    ctx.fillStyle = inverted ? "#eae8e0" : "#242420";
    ctx.beginPath();
    for (let y = 0; y < height; y += size) {
      const sy = Math.min(height - 1, y);
      const offset = !orthogonal && y % (2 * size) ? size / 2 : 0;
      for (let x = offset; x < width; x += size) {
        const sx = Math.min(width - 1, Math.floor(x));
        const index = (sx + sy * width) * 4;
        const luminance =
          (pixels[index] * 0.2126 +
            pixels[index + 1] * 0.7152 +
            pixels[index + 2] * 0.0722) /
          255;
        const density = inverted ? luminance : 1 - luminance;
        const radius = Math.sqrt(Math.max(0, density)) * size * 0.68;
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }, [ready, size, inverted, orthogonal]);

  return (
    <div className="lab-studio">
      <canvas
        ref={canvas}
        tabIndex={-1}
        width={width}
        height={height}
        role="img"
        aria-label={
          failed
            ? "Portrait image failed to load"
            : "Halftone portrait rendered with " +
              size +
              " pixel spacing" +
              (inverted ? ", negative tone" : ", warm paper tone")
        }
      />
      <label className="lab-control">
        Dot spacing{" "}
        <input
          type="range"
          min="3"
          max="15"
          step="1"
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
        />
        <output>{size} px</output>
      </label>
      <div className="lab-modes">
        <button
          type="button"
          className="station"
          aria-pressed={inverted}
          onClick={() => setInverted((v) => !v)}
        >
          {inverted ? "Negative plate" : "Archival paper"}
        </button>
        <button
          type="button"
          className="station"
          aria-pressed={orthogonal}
          onClick={() => setOrthogonal((v) => !v)}
        >
          {orthogonal ? "90° Grid" : "45° Screen"}
        </button>
        {onClose && (
          <button
            type="button"
            className="station"
            onClick={onClose}
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}
