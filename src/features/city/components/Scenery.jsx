import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { EffectComposer, N8AO, Bloom, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { DoubleSide, Object3D } from "three";
import { textures, rand } from "../textures.js";

// Fake subsurface scattering: leaves glow when lit from behind.
const translucent = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
  #if NUM_DIR_LIGHTS > 0
    float back = pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.0), 2.0);
    totalEmissiveRadiance += diffuseColor.rgb * (0.08 + back * 0.7);
  #endif`);
};

const TREES = 90;

function Trees() {
  const ref = useRef();
  useLayoutEffect(() => {
    const o = new Object3D();
    for (let i = 0; i < TREES; i++) {
      const along = rand(i, 5) * 36 - 18, out = (i % 2 ? 1 : -1) * (16.5 + rand(i, 6) * 2);
      const size = 1.1 + rand(i, 7);
      for (let k = 0; k < 2; k++) {
        o.position.set(i % 4 < 2 ? along : out, size / 2 - 0.05, i % 4 < 2 ? out : along);
        o.rotation.y = (k * Math.PI) / 2;
        o.scale.setScalar(size);
        o.updateMatrix();
        ref.current.setMatrixAt(i * 2 + k, o.matrix);
      }
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[null, null, TREES * 2]} castShadow>
      <planeGeometry />
      <meshStandardMaterial map={textures().tree} alphaTest={0.5} side={DoubleSide} onBeforeCompile={translucent} />
    </instancedMesh>
  );
}

export default function Scenery({ theme }) {
  const t = textures();
  useFrame((_, delta) => {
    t.ripples.offset.x += delta * 0.03;
    t.ripples.offset.y += delta * 0.015;
    t.mist.offset.x += delta * 0.008;
  });
  t.ripples.repeat.set(14, 14);
  t.mist.repeat.set(3, 3);

  return (
    <>
      <color attach="background" args={[theme.sky]} />
      <fogExp2 attach="fog" args={[theme.sky, 0.009]} />
      {theme.stars && <Stars radius={90} count={1500} factor={4} fade />}
      <ambientLight intensity={theme.ambient} />
      <directionalLight position={[18, 26, 10]} intensity={theme.sun} color={theme.sunColor} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}>
        <orthographicCamera attach="shadow-camera" args={[-26, 26, 26, -26, 1, 80]} />
      </directionalLight>

      <mesh position={[0, -0.55, 0]} receiveShadow>
        <boxGeometry args={[40, 1, 40]} />
        <meshStandardMaterial map={t.ground} color={theme.ground} roughness={0.95} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.9}>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color={theme.water} roughness={0.2} metalness={0.25} normalMap={t.ripples} />
      </mesh>
      {[-0.65, -0.35].map((y) => (
        <mesh key={y} rotation-x={-Math.PI / 2} position-y={y}>
          <planeGeometry args={[110, 110]} />
          <meshBasicMaterial map={t.mist} color={theme.mist} transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}
      <Trees />
    </>
  );
}

export function Effects() {
  return (
    <EffectComposer>
      <N8AO aoRadius={1.2} intensity={2.5} halfRes />
      <Bloom mipmapBlur intensity={0.9} luminanceThreshold={1.05} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette darkness={0.45} />
    </EffectComposer>
  );
}
