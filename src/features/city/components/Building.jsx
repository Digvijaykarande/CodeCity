import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { BoxGeometry } from "three";
import { textures } from "../textures.js";

// Fresnel rim light on building edges
const rimLight = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
  float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
  totalEmissiveRadiance += diffuseColor.rgb * rim * 0.8;`);
};

// Scale UVs so windows keep the same size on every building; roofs stay plain.
function towerGeometry(w, h, d) {
  const geometry = new BoxGeometry(w, h, d);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i / 4);
    const roof = face === 2 || face === 3;
    uv.setXY(i, roof ? 0 : (uv.getX(i) * (face < 2 ? d : w)) / 2, roof ? 0 : (uv.getY(i) * h) / 2);
  }
  return geometry;
}

export default function Building({ data, glow, selected, onSelect, onHover }) {
  const [hovered, setHovered] = useState(false);
  const { height } = data;
  const w = data.width * 0.72, d = data.depth * 0.72;
  const geometry = useMemo(() => towerGeometry(w, height, d), [w, height, d]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const t = textures();
  const hover = (value) => { setHovered(value); onHover(value ? data : null); };

  // Buildings rise or sink when their height changes
  const group = useRef();
  const last = useRef(0);
  useFrame((_, delta) => {
    const scale = group.current.scale;
    if (last.current !== height) { scale.y = Math.max(0.01, last.current / height); last.current = height; }
    scale.y += (1 - scale.y) * Math.min(1, delta * 3);
  });

  return (
    <group ref={group} position={[data.x, 0, data.z]}>
      <mesh geometry={geometry} position-y={height / 2 + 0.1} castShadow receiveShadow
        onClick={(e) => { e.stopPropagation(); onSelect(data); }}
        onPointerOver={(e) => { e.stopPropagation(); hover(true); }}
        onPointerOut={() => hover(false)}>
        <meshStandardMaterial map={t.facade} color={selected ? "#ffffff" : data.color} emissiveMap={t.lights} emissive="#ffffff"
          emissiveIntensity={hovered || selected ? 3 : data.recent ? 2.6 : glow} roughnessMap={t.rough} metalness={0.15} onBeforeCompile={rimLight} />
      </mesh>
      <mesh position-y={height + 0.25} castShadow>
        <boxGeometry args={[w * 0.55, 0.3, d * 0.55]} />
        <meshStandardMaterial color={data.color} />
      </mesh>
      {data.hot && (
        <mesh position-y={height + 1.3} raycast={() => null}>
          <sphereGeometry args={[0.45, 16, 16]} />
          <meshBasicMaterial color={[8, 0.4, 0.3]} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}
