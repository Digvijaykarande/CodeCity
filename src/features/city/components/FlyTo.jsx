import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";

export default function FlyTo({ focus, scale }) {
  const controls = useThree((s) => s.controls);
  const goal = useRef(null);

  useEffect(() => {
    if (!focus || !controls) return;
    const height = focus.height * scale;
    const target = new Vector3(focus.x * scale, height / 2, focus.z * scale);
    goal.current = { target, position: target.clone().add(new Vector3(8, height + 6, 8)) };

    const cancel = () => (goal.current = null); // the user takes over
    controls.addEventListener("start", cancel);
    return () => controls.removeEventListener("start", cancel);
  }, [focus, scale, controls]);

  useFrame(({ camera }, delta) => {
    if (!goal.current) return;
    const t = 1 - Math.exp(-4 * delta);
    camera.position.lerp(goal.current.position, t);
    controls.target.lerp(goal.current.target, t);
    controls.update();
    if (camera.position.distanceTo(goal.current.position) < 0.05) goal.current = null;
  });

  return null;
}
