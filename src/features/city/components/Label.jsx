import { useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

export default function Label({ text, position }) {
  const texture = useMemo(() => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 512, height: 96 });
    const ctx = canvas.getContext("2d");
    ctx.font = "600 48px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(48, 12, 416, 72);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text, 256, 48);
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [text]);

  return (
    <sprite position={position} scale={[7, 1.3, 1]} raycast={() => null}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}
