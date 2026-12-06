import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { emotionVisual, type Mood } from "../game/logic";
type V3 = [number, number, number];
interface ForestProps {
  feelings: Mood[];
  action: string;
  onPet: () => void;
  accessory: string;
  lowQuality: boolean;
  still: boolean;
  flowers: { id: string; color: string; grown: boolean }[];
  fallback?: boolean;
}
function Orb({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  color = "#325b59",
}: {
  position?: V3;
  scale?: V3;
  color?: string;
}) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <sphereGeometry args={[1, 20, 16]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}
function Glow({
  position,
  scale = 1,
  color = "#73dcca",
}: {
  position: V3;
  scale?: number;
  color?: string;
}) {
  const texture = useMemo(() => {
    const size = 32,
      data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const d = Math.hypot((x - 15.5) / 15.5, (y - 15.5) / 15.5),
          i = (y * size + x) * 4;
        data[i] = data[i + 1] = data[i + 2] = 255;
        data[i + 3] = Math.max(0, Math.pow(1 - Math.min(1, d), 2) * 200);
      }
    const t = new THREE.DataTexture(data, size, size);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        map={texture}
        color={color}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </sprite>
  );
}
function Pine({
  position,
  scale = 1,
  color = "#1b514b",
}: {
  position: V3;
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.18, 3, 7]} />
        <meshStandardMaterial color="#30454b" />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 1.2 + i * 0.7, 0]} castShadow>
          <coneGeometry args={[1.12 - i * 0.21, 1.7, 9]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
function Tree({
  position,
  scale = 1,
  color = "#245b53",
}: {
  position: V3;
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.24, 3, 9]} />
        <meshStandardMaterial color="#354c4b" />
      </mesh>
      {[-1, 1].map((n) => (
        <mesh key={n} position={[n * 0.25, 2, 0]} rotation={[0, 0, n * 0.48]}>
          <cylinderGeometry args={[0.05, 0.09, 1.4, 7]} />
          <meshStandardMaterial color="#354c4b" />
        </mesh>
      ))}
      <Orb position={[0, 3, 0]} scale={[1.05, 1.2, 0.9]} color={color} />
      <Orb position={[-0.65, 2.6, 0]} scale={[0.75, 0.88, 0.7]} color={color} />
      <Orb position={[0.6, 3.3, 0]} scale={[0.69, 0.93, 0.73]} color={color} />
      <Orb
        position={[-0.25, 3.85, 0]}
        scale={[0.68, 0.78, 0.7]}
        color={color}
      />
    </group>
  );
}
function Fern({ position, scale = 1 }: { position: V3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh
          key={i}
          position={[Math.sin(i) * 0.15, 0.22, Math.cos(i) * 0.15]}
          rotation={[Math.sin(i) * 0.9, i, Math.cos(i) * 0.8]}
          scale={[0.08, 0.45, 0.05]}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial color={i % 2 ? "#3a7970" : "#2b6654"} />
        </mesh>
      ))}
    </group>
  );
}
function Mushroom({
  position,
  scale = 1,
  color = "#6be0c0",
}: {
  position: V3;
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.04, 0.07, 0.4, 9]} />
        <meshStandardMaterial color="#9aa992" />
      </mesh>
      <mesh position={[0, 0.39, 0]}>
        <sphereGeometry args={[0.26, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          roughness={0.6}
        />
      </mesh>
      <Glow position={[0, 0.4, 0]} scale={1.1} color={color} />
      {[0, 1, 2].map((i) => (
        <Orb
          key={i}
          position={[Math.sin(i * 2) * 0.13, 0.57, Math.cos(i * 2) * 0.1]}
          scale={[0.026, 0.014, 0.026]}
          color="#e2e8c9"
        />
      ))}
    </group>
  );
}
function Flower({
  position,
  color,
  scale = 1,
}: {
  position: V3;
  color: string;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.012, 0.02, 0.4, 5]} />
        <meshStandardMaterial color="#47765b" />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[
            Math.sin(i * 1.256) * 0.09,
            0.42,
            Math.cos(i * 1.256) * 0.09,
          ]}
          scale={[0.075, 0.035, 0.075]}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.4}
          />
        </mesh>
      ))}
      <Glow position={[0, 0.45, 0]} color={color} scale={0.4} />
    </group>
  );
}
function Pond({ still }: { still: boolean }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-7, 0);
    s.bezierCurveTo(-4, -2, -3, 0, -1, 0);
    s.bezierCurveTo(1, 0, 2, -2, 7, -1);
    s.lineTo(9, 1);
    s.bezierCurveTo(3, 0, 3, 1, 0, 1);
    s.bezierCurveTo(-4, 1, -3, -0.3, -7, 1);
    return s;
  }, []);
  const rings = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (rings.current && !still)
      rings.current.children.forEach((m, i) =>
        m.scale.setScalar(0.8 + ((clock.elapsedTime * 0.15 + i * 0.3) % 1)),
      );
  });
  return (
    <group position={[0, 0.025, 3.5]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <shapeGeometry args={[shape, 32]} />
        <meshStandardMaterial
          color="#1e6472"
          metalness={0.65}
          roughness={0.23}
        />
      </mesh>
      <group ref={rings}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[-2 + i * 2, 0.012, 0.15 + i * 0.13]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.3, 0.307, 50]} />
            <meshBasicMaterial color="#80d9d0" transparent opacity={0.35} />
          </mesh>
        ))}
      </group>
      <Glow position={[-2, 0.03, 0.2]} scale={2} color="#49aeb6" />
    </group>
  );
}
function TearRain({ still }: { still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current || still) return;
    ref.current.children.forEach((m, i) => {
      m.position.y =
        -0.04 - ((clock.elapsedTime * 0.8 + (i % 5) * 0.19) % 1.25);
      m.position.x =
        (i < 5 ? -0.3 : 0.3) + Math.sin(clock.elapsedTime * 2 + i) * 0.018;
    });
  });
  return (
    <group ref={ref}>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh
          key={i}
          position={[i < 5 ? -0.3 : 0.3, -0.12 - (i % 5) * 0.2, 0.7]}
          scale={[0.023, 0.065, 0.023]}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial
            color="#8bddff"
            emissive="#5fb5e6"
            emissiveIntensity={0.65}
            transparent
            opacity={0.86}
          />
        </mesh>
      ))}
    </group>
  );
}
function Lightning({ still }: { still: boolean }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.07, 0.3);
    s.lineTo(-0.14, 0.02);
    s.lineTo(-0.01, 0.02);
    s.lineTo(-0.09, -0.3);
    s.lineTo(0.18, 0.08);
    s.lineTo(0.035, 0.08);
    s.closePath();
    return s;
  }, []);
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current && !still)
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.9) * 0.08;
  });
  return (
    <group ref={ref} position={[0, 1.16, 0.12]}>
      {[-1, 1].map((n) => (
        <mesh
          key={n}
          position={[n * 0.28, n === 1 ? 0.13 : 0, 0.1]}
          rotation={[0, 0, n * 0.22]}
        >
          <shapeGeometry args={[shape]} />
          <meshBasicMaterial color="#ffe1a2" side={THREE.DoubleSide} />
        </mesh>
      ))}
      <Glow position={[0, 0.02, 0.2]} scale={1.5} color="#e6b558" />
    </group>
  );
}
export function CouvCharacter({
  feelings,
  action,
  onPet,
  accessory,
  still,
}: Pick<ForestProps, "feelings" | "action" | "onPet" | "accessory" | "still">) {
  const v = emotionVisual(feelings),
    ref = useRef<THREE.Group>(null),
    eyes = useRef<THREE.Group>(null),
    satellites = useRef<THREE.Group>(null);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#eef5f0", roughness: 0.72 }),
    [],
  );
  const target = useMemo(() => new THREE.Color(v.color), [v.color]);
  const timing = useRef({ action: "", start: 0 });
  useEffect(() => () => material.dispose(), [material]);
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (timing.current.action !== action) timing.current = { action, start: t };
    const age = t - timing.current.start,
      pet = action.startsWith("pet") && age < 1.3;
    material.color.lerp(target, still ? 1 : Math.min(1, delta * 3));
    if (ref.current) {
      const hug = action.startsWith("hug") || v.close;
      const s = hug ? 1.06 : 1;
      ref.current.scale.setScalar(
        THREE.MathUtils.lerp(ref.current.scale.x, s, 0.05),
      );
      ref.current.position.z = THREE.MathUtils.lerp(
        ref.current.position.z,
        hug ? 0.9 : 0.5,
        0.04,
      );
      if (!still) {
        ref.current.position.y =
          1.5 +
          Math.sin(t * (v.excited ? 3 : 1.2)) * (v.excited ? 0.18 : 0.07) +
          (pet ? Math.sin(age * 7) * 0.08 : 0);
        ref.current.rotation.z =
          Math.sin(t * 1.1) * (v.curious ? 0.1 : v.nervous ? 0.035 : 0.02);
        ref.current.rotation.y = v.excited
          ? Math.sin(t * 1.3) * 0.25
          : v.curious
            ? Math.sin(t * 0.6) * 0.15
            : 0;
      }
    }
    if (eyes.current) {
      eyes.current.scale.y =
        v.sleepy || v.calm
          ? 0.18
          : !still && Math.sin(t * 0.9) > 0.99
            ? 0.12
            : 1;
    }
    if (satellites.current && !still) satellites.current.rotation.y = t * 0.55;
  });
  const face = v.dark ? "#d5e5df" : "#283f48";
  const puffs: { p: V3; s: V3 }[] = [
    { p: [0, 0, 0], s: [0.91, 0.68, 0.65] },
    { p: [-0.69, -0.07, 0], s: [0.47, 0.45, 0.48] },
    { p: [0.69, -0.07, 0], s: [0.47, 0.45, 0.48] },
    { p: [-0.4, 0.36, 0], s: [0.48, 0.5, 0.5] },
    { p: [0.16, 0.5, -0.04], s: [0.52, 0.48, 0.51] },
    { p: [0.62, 0.26, -0.04], s: [0.43, 0.44, 0.46] },
    { p: [-0.36, -0.49, 0.08], s: [0.23, 0.16, 0.25] },
    { p: [0.37, -0.49, 0.08], s: [0.23, 0.16, 0.25] },
  ];
  return (
    <group ref={ref} position={[0, 1.5, 0.5]}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          onPet();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "auto")}
      >
        {puffs.map((p, i) => (
          <mesh
            key={i}
            position={p.p}
            scale={p.s}
            material={material}
            castShadow
          >
            <sphereGeometry args={[1, 28, 22]} />
          </mesh>
        ))}
      </group>
      <group ref={eyes} position={[0, 0.04, 0.635]}>
        {[-1, 1].map((n) => (
          <group key={n} position={[n * 0.3, 0, 0]}>
            <mesh scale={[0.043, 0.057, 0.025]}>
              <sphereGeometry args={[1, 12, 12]} />
              <meshBasicMaterial color={face} />
            </mesh>
            {(v.lightning || v.shy) && (
              <mesh
                position={[0, 0.12, 0.01]}
                rotation={[0, 0, n * (v.lightning ? -0.3 : 0.28)]}
              >
                <capsuleGeometry args={[0.01, 0.11, 3, 6]} />
                <meshBasicMaterial color={face} />
              </mesh>
            )}
          </group>
        ))}
      </group>
      {v.sleepy ? (
        <mesh position={[0, -0.12, 0.67]} scale={[1, 1.2, 1]}>
          <circleGeometry args={[0.05, 20]} />
          <meshBasicMaterial color={face} />
        </mesh>
      ) : (
        <mesh
          position={[0, v.tears ? -0.19 : -0.08, 0.67]}
          rotation={[0, 0, v.tears ? 0 : Math.PI]}
        >
          <torusGeometry args={[0.065, 0.011, 8, 20, Math.PI]} />
          <meshBasicMaterial color={face} />
        </mesh>
      )}
      {v.tears && <TearRain still={still} />}
      {v.lightning && <Lightning still={still} />}
      {v.nervous && (
        <group ref={satellites} position={[0, 0.1, 0]}>
          {Array.from({ length: 7 }, (_, i) => (
            <Glow
              key={i}
              position={[
                Math.sin(i * 0.898) * 1.35,
                Math.cos(i * 1.3) * 0.4,
                Math.cos(i * 0.898) * 0.9,
              ]}
              color="#9ac4ed"
              scale={0.24}
            />
          ))}
        </group>
      )}
      {v.bright && <Glow position={[0, 0, -0.4]} color="#d9cb85" scale={3} />}
      {accessory === "Star pin" && (
        <mesh position={[0.78, 0.38, 0.4]}>
          <octahedronGeometry args={[0.12]} />
          <meshStandardMaterial
            color="#f0d18c"
            emissive="#c4a151"
            emissiveIntensity={0.4}
          />
        </mesh>
      )}
      {accessory === "Little sprout" && (
        <Fern position={[0.1, 0.8, 0]} scale={0.55} />
      )}
      {accessory === "Flower crown" &&
        [-1, 0, 1].map((n) => (
          <Flower
            key={n}
            position={[n * 0.25, 0.74, 0.06]}
            scale={0.65}
            color="#d8cf89"
          />
        ))}
      {action.startsWith("feed") && (
        <group position={[-0.9, -0.1, 0.6]}>
          <Orb scale={[0.14, 0.14, 0.14]} color="#e2c57f" />
          <Glow position={[0, 0, 0]} color="#e2c57f" scale={0.7} />
        </group>
      )}
    </group>
  );
}
function Camera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const c = camera as THREE.OrthographicCamera;
    c.zoom = Math.min(
      size.width / (size.width < 650 ? 8.7 : 15),
      size.height / 9.5,
      105,
    );
    c.lookAt(0, 1.1, 0);
    c.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}
function World(props: ForestProps) {
  const v = emotionVisual(props.feelings);
  return (
    <>
      <color attach="background" args={["#071c25"]} />
      <fog attach="fog" args={["#0a2530", 12, 33]} />
      <ambientLight intensity={0.65} color="#91bcc7" />
      <hemisphereLight args={["#a3c8db", "#152f2a", 1.1]} />
      <directionalLight
        position={[-5, 9, 3]}
        intensity={1.8}
        color="#a7cee2"
        castShadow
        shadow-mapSize-width={props.lowQuality ? 512 : 1024}
        shadow-mapSize-height={props.lowQuality ? 512 : 1024}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-normalBias={0.04}
      />
      <pointLight
        position={[0, 3, 4]}
        intensity={9}
        color="#dceadb"
        distance={8}
        decay={2}
      />
      <pointLight
        position={[-4, 1, 1]}
        intensity={8}
        color="#45b5b6"
        distance={7}
      />
      <pointLight
        position={[4, 1, -1]}
        intensity={7}
        color="#d5b573"
        distance={7}
      />
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[32, 64]} />
          <meshStandardMaterial color="#183b37" roughness={0.98} />
        </mesh>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.012, 0.5]}
          scale={[1, 0.75, 1]}
        >
          <circleGeometry args={[2.4, 64]} />
          <meshStandardMaterial color="#2c5147" roughness={1} />
        </mesh>
        <Pond still={props.still} />
        {Array.from({ length: 24 }, (_, i) => {
          const side = i % 2 ? -1 : 1,
            x = side * (3.6 + (i % 4) * 1.5),
            z = -1.8 - Math.floor(i / 4) * 2.3;
          return i % 3 ? (
            <Tree
              key={i}
              position={[x, 0, z]}
              scale={1.1 + (i % 3) * 0.23}
              color={["#1c4a46", "#205e51", "#244c51"][i % 3]}
            />
          ) : (
            <Pine
              key={i}
              position={[x, 0, z]}
              scale={1.25 + (i % 4) * 0.2}
              color="#18463f"
            />
          );
        })}
        <Tree position={[-7, 0, 2]} scale={1.8} color="#123f38" />
        <Tree position={[7.5, 0, 1]} scale={1.9} color="#133b37" />
        {Array.from({ length: 34 }, (_, i) => (
          <Fern
            key={i}
            position={[
              Math.sin(i * 12.9) * (3 + (i % 3)),
              0.03,
              Math.cos(i * 7.7) * (2 + (i % 4)),
            ]}
            scale={0.6 + (i % 3) * 0.4}
          />
        ))}
        {Array.from({ length: 16 }, (_, i) => (
          <Mushroom
            key={i}
            position={[
              Math.sin(i * 12.93 + 1.3) * (2.5 + (i % 3) * 0.8),
              0.02,
              Math.cos(i * 7.17) * 3,
            ]}
            scale={0.7 + (i % 3) * 0.3}
            color={i % 3 ? "#62c9ba" : "#d7b76a"}
          />
        ))}
        {Array.from({ length: 16 }, (_, i) => (
          <Orb
            key={i}
            position={[
              Math.sin(i * 2.4) * (3 + (i % 3)),
              0.08,
              Math.cos(i * 2.4) * 3,
            ]}
            scale={[0.24 + (i % 3) * 0.1, 0.15, 0.23]}
            color={i % 2 ? "#3c5d58" : "#36535b"}
          />
        ))}
        <group position={[-3.5, 0.02, -0.5]}>
          <Orb
            position={[0, 0.5, 0]}
            scale={[0.75, 0.7, 0.65]}
            color="#3a5358"
          />
          <mesh position={[0.05, 0.58, 0.54]}>
            <boxGeometry args={[0.35, 0.95, 0.035]} />
            <meshStandardMaterial
              color="#74b8c1"
              emissive="#326e7b"
              emissiveIntensity={0.3}
              transparent
              opacity={0.8}
            />
          </mesh>
          {!props.still && (
            <Sparkles
              count={12}
              position={[0.1, 0.6, 0.65]}
              scale={[0.5, 1.2, 0.5]}
              size={1.5}
              speed={0.9}
              color="#a9e3e1"
            />
          )}
          <Glow position={[0.1, 0.2, 0.6]} scale={1.7} />
        </group>
        <CouvCharacter {...props} />
        {props.flowers.map((f, i) => (
          <Flower
            key={f.id}
            position={[
              -2.1 + (i % 5) * 0.35,
              0.03,
              1.3 + Math.floor(i / 5) * 0.3,
            ]}
            color={f.color}
            scale={f.grown ? 1.2 : 0.55}
          />
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.5]}>
          <ringGeometry args={[1.5, 1.512, 80]} />
          <meshBasicMaterial color="#92bd9c" transparent opacity={0.17} />
        </mesh>
        <Glow position={[0, 0.06, 0.5]} scale={4.5} color="#75ae90" />
      </group>
      <mesh position={[1.8, 2.2, -6]}>
        <sphereGeometry args={[0.43, 32, 32]} />
        <meshBasicMaterial color="#d7e1c9" />
      </mesh>
      <Glow position={[1.8, 2.2, -5.9]} scale={3} color="#8daaa1" />
      {!props.still && (
        <>
          <Sparkles
            count={props.lowQuality ? 35 : 85}
            position={[0, 2, 0]}
            scale={[17, 5, 13]}
            size={2.5}
            speed={0.17}
            color={v.bright ? "#f4d893" : "#8dd9bd"}
            opacity={0.8}
          />
          <Sparkles
            count={40}
            position={[0, 8, -12]}
            scale={[24, 8, 2]}
            size={1.1}
            speed={0.02}
            color="#d5e6e2"
          />
        </>
      )}
    </>
  );
}
class Boundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
function Fallback(props: ForestProps) {
  const v = emotionVisual(props.feelings);
  return (
    <div
      className="forest-fallback"
      data-dark={v.dark}
      data-lightning={v.lightning}
      data-tears={v.tears}
    >
      <svg
        viewBox="0 0 1000 750"
        preserveAspectRatio="xMidYMid slice"
        aria-label="Hutan malam dan Couv"
      >
        <defs>
          <radialGradient id="nightglow">
            <stop stopColor="#466d5f" stopOpacity=".8" />
            <stop offset="1" stopColor="#0a202b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="water">
            <stop stopColor="#193e48" />
            <stop offset=".5" stopColor="#3a7e80" />
            <stop offset="1" stopColor="#153f44" />
          </linearGradient>
          <filter id="soft">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>
        <ellipse cx="500" cy="460" rx="420" ry="280" fill="url(#nightglow)" />
        <circle cx="240" cy="125" r="24" fill="#d3ddbc" />
        <circle
          cx="240"
          cy="125"
          r="38"
          fill="#96c5b4"
          opacity=".15"
          filter="url(#soft)"
        />
        {Array.from({ length: 16 }, (_, i) => (
          <g
            key={i}
            transform={`translate(${(i % 2 ? 850 : 70) + Math.sin(i * 9) * 100} ${100 + (i % 4) * 15}) scale(${0.8 + (i % 4) * 0.25})`}
          >
            <path
              d="M0 0-80 200H80ZM0 70-110 270H110ZM0 130-140 340H140Z"
              fill={i % 2 ? "#16453d" : "#1b5047"}
            />
            <path d="M-5 240H5V420H-5Z" fill="#283f3c" />
          </g>
        ))}
        <ellipse cx="500" cy="620" rx="550" ry="180" fill="#173b34" />
        <path
          d="M-40 570Q200 500 350 580T700 590 1060 570L1060 650Q850 600 680 640T300 630-40 650Z"
          fill="url(#water)"
        />
        {Array.from({ length: 25 }, (_, i) => (
          <circle
            key={i}
            cx={100 + ((i * 137) % 800)}
            cy={230 + ((i * 89) % 350)}
            r={(i % 3) + 1}
            fill={i % 2 ? "#94ceb1" : "#d5c17c"}
            className="forest-firefly"
            style={{ animationDelay: `${i % 5}s` }}
          />
        ))}
        <g className={props.still ? "" : "svg-couv-float"}>
          <ellipse
            cx="500"
            cy="510"
            rx="90"
            ry="15"
            fill="#081f23"
            opacity=".5"
          />
          <g
            role="button"
            tabIndex={0}
            aria-label="Usap Couv"
            onClick={props.onPet}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                props.onPet();
              }
            }}
            className="svg-couv"
          >
            <path
              d="M442 448a36 36 0 0 1-16-68 39 39 0 0 1 65-38 40 40 0 0 1 65 17 37 37 0 0 1 26 69 32 32 0 0 1-28 20Z"
              fill={v.color}
              stroke={v.dark ? "#6d8992" : "#c7dfd6"}
              strokeWidth="1.5"
            />
            <g fill={v.dark ? "#e3e9de" : "#29434c"}>
              <ellipse
                cx="476"
                cy="406"
                rx="3.5"
                ry={v.sleepy || v.calm ? 1.2 : 5}
              />
              <ellipse
                cx="526"
                cy="406"
                rx="3.5"
                ry={v.sleepy || v.calm ? 1.2 : 5}
              />
            </g>
            <path
              d={v.tears ? "M495 421q6-6 12 0" : "M495 417q6 7 12 0"}
              fill="none"
              stroke={v.dark ? "#e3e9de" : "#29434c"}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          {v.lightning && (
            <g className={props.still ? "" : "lightning-sway"} fill="#f5d084">
              <path d="m480 302-15 26h12l-6 24 28-33h-15l10-17Z" />
              <path d="m525 292-15 26h12l-6 24 28-33h-15l10-17Z" />
            </g>
          )}
          {v.tears &&
            [0, 1, 2, 3, 4, 5].map((i) => (
              <ellipse
                key={i}
                cx={i < 3 ? 476 : 526}
                cy={422 + (i % 3) * 16}
                rx="2.5"
                ry="6"
                fill="#8cd5eb"
                className={props.still ? "" : "svg-tear"}
                style={{ animationDelay: `${(i % 3) * 0.35}s` }}
              />
            ))}
          {v.nervous && (
            <ellipse
              cx="500"
              cy="397"
              rx="123"
              ry="33"
              fill="none"
              stroke="#9ebfce"
              strokeDasharray="3 30"
              opacity=".6"
            />
          )}
        </g>
      </svg>
    </div>
  );
}
export default function ForestWorld(props: ForestProps) {
  const fallback = <Fallback {...props} />;
  if (props.fallback) return fallback;
  return (
    <Boundary fallback={fallback}>
      <Canvas
        shadows={!props.lowQuality}
        dpr={props.lowQuality ? 1 : [1, 1.5]}
        orthographic
        camera={{ position: [0, 7.5, 15], zoom: 80, near: 0.1, far: 80 }}
        gl={{ antialias: !props.lowQuality, powerPreference: "low-power" }}
      >
        <Suspense fallback={null}>
          <Camera />
          <World {...props} />
        </Suspense>
      </Canvas>
    </Boundary>
  );
}
