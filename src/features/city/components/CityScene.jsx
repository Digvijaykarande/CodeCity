import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Building from "./Building.jsx";
import Label from "./Label.jsx";
import Roads from "./Roads.jsx";
import FlyTo from "./FlyTo.jsx";
import Scenery, { Effects } from "./Scenery.jsx";
import { THEMES } from "../themes/index.js";
import { DISTRICTS } from "../../../shared/constants/districts.js";

export default function CityScene({ city, themeName, quality, showAll, selected, focus, onSelect, onHover }) {
  const theme = THEMES[themeName];
  const s = city.scale;
  return (
    <Canvas gl={{ preserveDrawingBuffer: true }} shadows="soft" dpr={quality ? [1, 1.75] : 1} camera={{ position: [30, 24, 30], fov: 45 }} onPointerMissed={() => onSelect(null)}>
      <Scenery theme={theme} />
      <group scale={s}>
        {city.districts.map((d) => (
          <mesh key={d.id} position={[d.x, 0.05, d.z]} receiveShadow>
            <boxGeometry args={[d.width, 0.1, d.depth]} />
            <meshStandardMaterial color={DISTRICTS[d.id].color} transparent opacity={0.35} />
          </mesh>
        ))}
        {city.buildings.map((b) => (
          <Building key={b.path} data={b} glow={theme.glow} selected={selected?.path === b.path} onSelect={onSelect} onHover={onHover} />
        ))}
        <Roads buildings={city.buildings} selected={selected} showAll={showAll} />
      </group>
      {city.districts.map((d) => (
        <Label key={d.id} text={DISTRICTS[d.id].label} position={[d.x * s, 1, (d.z + d.depth / 2) * s]} />
      ))}
      <FlyTo focus={focus} scale={s} />
      <OrbitControls makeDefault enableDamping maxPolarAngle={Math.PI / 2.15} minDistance={6} maxDistance={80} />
      {quality && <Effects />}
    </Canvas>
  );
}
