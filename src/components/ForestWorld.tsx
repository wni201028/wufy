import {
  Suspense,
  Component,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import type { Mood } from "../game/logic";

type V3 = [number, number, number];
const mat = { roughness: 0.86 };
function Ball({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  color = "#fff",
  ...rest
}: {
  position?: V3;
  scale?: V3;
  color?: string;
  [key: string]: unknown;
}) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow {...rest}>
      <sphereGeometry args={[1, 24, 20]} />
      <meshStandardMaterial color={color} {...mat} />
    </mesh>
  );
}
function Leaf({
  position,
  rotation = [0, 0, 0],
  scale = 0.5,
  color = "#86b5a2",
}: {
  position: V3;
  rotation?: V3;
  scale?: number;
  color?: string;
}) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      scale={[scale * 0.38, scale, scale * 0.14]}
      castShadow
    >
      <sphereGeometry args={[1, 12, 12]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}
function Plant({
  position,
  scale = 1,
  color = "#8cbaa6",
}: {
  position: V3;
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      {[0, 1, 2, 3, 4].map((n) => (
        <Leaf
          key={n}
          position={[Math.sin(n * 1.5) * 0.16, 0.2, Math.cos(n * 1.5) * 0.16]}
          rotation={[Math.sin(n) * 0.65, 0, Math.cos(n) * 0.7]}
          scale={0.38 + (n % 2) * 0.1}
          color={color}
        />
      ))}
    </group>
  );
}
function Tree({
  position,
  scale = 1,
  color = "#aab5c9",
  shape = "round",
}: {
  position: V3;
  scale?: number;
  color?: string;
  shape?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.18, 2.1, 9]} />
        <meshStandardMaterial color="#a99ba6" />
      </mesh>
      <mesh position={[0.15, 1.35, 0]} rotation={[0, 0, -0.6]}>
        <cylinderGeometry args={[0.035, 0.07, 0.8, 7]} />
        <meshStandardMaterial color="#a99ba6" />
      </mesh>
      {shape === "round" ? (
        <>
          <Ball position={[0, 2, 0]} scale={[0.78, 1.02, 0.69]} color={color} />
          <Ball
            position={[-0.43, 1.8, 0.04]}
            scale={[0.52, 0.65, 0.52]}
            color={color}
          />
          <Ball
            position={[0.42, 2.17, 0]}
            scale={[0.48, 0.72, 0.51]}
            color={color}
          />
          <Ball
            position={[-0.17, 2.7, 0]}
            scale={[0.48, 0.59, 0.45]}
            color={color}
          />
        </>
      ) : (
        <>
          {[0, 1, 2].map((n) => (
            <mesh key={n} position={[0, 1.4 + n * 0.58, 0]} castShadow>
              <coneGeometry args={[0.84 - n * 0.17, 1.35, 9]} />
              <meshStandardMaterial color={color} flatShading={false} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
}
function Mushroom({
  position,
  scale = 1,
  color = "#e5a7b8",
}: {
  position: V3;
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.17, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.08, 0.34, 12]} />
        <meshStandardMaterial color="#faf0dc" />
      </mesh>
      <mesh position={[0, 0.35, 0]} castShadow>
        <sphereGeometry args={[0.26, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      {[0, 1, 2].map((n) => (
        <Ball
          key={n}
          position={[Math.cos(n * 2) * 0.15, 0.5, Math.sin(n * 2) * 0.13]}
          scale={[0.033, 0.014, 0.033]}
          color="#fff2de"
        />
      ))}
    </group>
  );
}
function Flower({
  position,
  color = "#e8c887",
  scale = 1,
}: {
  position: V3;
  color?: string;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.014, 0.02, 0.38, 5]} />
        <meshStandardMaterial color="#7da18e" />
      </mesh>
      {[0, 1, 2, 3, 4].map((n) => (
        <Ball
          key={n}
          position={[
            Math.cos(n * Math.PI * 0.4) * 0.095,
            0.4,
            Math.sin(n * Math.PI * 0.4) * 0.095,
          ]}
          scale={[0.085, 0.032, 0.072]}
          color={color}
        />
      ))}
      <Ball
        position={[0, 0.425, 0]}
        scale={[0.047, 0.025, 0.047]}
        color="#e5b560"
      />
    </group>
  );
}
function Island() {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-4, -0.1);
    s.bezierCurveTo(-4.5, -2.8, -2.2, -3.6, 0.4, -3.3);
    s.bezierCurveTo(2.7, -3.5, 4.5, -2, 4.1, 0.2);
    s.bezierCurveTo(4.5, 2.4, 2.6, 3.35, 0.2, 3.1);
    s.bezierCurveTo(-2.2, 3.5, -4.4, 2, -4, -0.1);
    return s;
  }, []);
  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.5, 0]}
        receiveShadow
        castShadow
      >
        <extrudeGeometry
          args={[
            shape,
            {
              depth: 0.4,
              bevelEnabled: true,
              bevelSegments: 5,
              steps: 1,
              bevelSize: 0.18,
              bevelThickness: 0.15,
            },
          ]}
        />
        <meshStandardMaterial color="#b7c6ad" roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.06, 0]}
        receiveShadow
      >
        <shapeGeometry args={[shape, 40]} />
        <meshStandardMaterial color="#c8d6b8" roughness={1} />
      </mesh>
    </>
  );
}
function Pond() {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.2, 0);
    s.bezierCurveTo(-1.8, -0.7, -0.5, -1.2, 0.5, -1);
    s.bezierCurveTo(1.6, -0.9, 1.7, 0.1, 1.1, 0.65);
    s.bezierCurveTo(0.3, 1.1, -1.4, 1, -1.2, 0);
    return s;
  }, []);
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current)
      ref.current.scale.setScalar(
        1 + Math.sin(clock.elapsedTime * 1.1) * 0.025,
      );
  });
  return (
    <group position={[1.9, 0.105, 1.4]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1.08, 1.1, 1]}>
        <shapeGeometry args={[shape]} />
        <meshStandardMaterial color="#a8c1af" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <shapeGeometry args={[shape]} />
        <meshStandardMaterial
          color="#9fd3cf"
          roughness={0.22}
          metalness={0.15}
        />
      </mesh>
      <mesh
        ref={ref}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0.15, 0.025, 0.15]}
      >
        <ringGeometry args={[0.44, 0.455, 50]} />
        <meshBasicMaterial color="#def0df" transparent opacity={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.3, 0.027, 0.05]}>
        <ringGeometry args={[0.72, 0.728, 50]} />
        <meshBasicMaterial color="#def0df" transparent opacity={0.5} />
      </mesh>
      <Ball
        position={[0.6, 0.055, -0.35]}
        scale={[0.25, 0.027, 0.2]}
        color="#88b79c"
      />
      <Flower position={[0.6, 0.08, -0.35]} color="#f0c1d0" scale={0.5} />
      <Ball
        position={[-1.12, 0.02, 0.35]}
        scale={[0.22, 0.12, 0.2]}
        color="#b2b8b1"
      />
    </group>
  );
}
function Waterfall({ still = false }: { still?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current && !still)
      ref.current.children.forEach((m, i) => {
        m.position.y = 1.2 - ((clock.elapsedTime * 0.65 + i * 0.21) % 1) * 0.95;
      });
  });
  return (
    <group position={[-2.65, 0.12, -0.7]}>
      <Ball position={[0, 0.48, 0]} scale={[0.73, 0.69, 0.6]} color="#a0aaa6" />
      <Ball
        position={[-0.46, 0.2, 0.3]}
        scale={[0.36, 0.35, 0.39]}
        color="#b2b9b0"
      />
      <Ball
        position={[0.42, 0.12, 0.38]}
        scale={[0.42, 0.3, 0.36]}
        color="#b4bcae"
      />
      <mesh position={[0.04, 0.63, 0.48]}>
        <boxGeometry args={[0.49, 1.05, 0.06]} />
        <meshStandardMaterial color="#b9e3dc" transparent opacity={0.85} />
      </mesh>
      <group ref={ref}>
        {[0, 1, 2, 3, 4].map((n) => (
          <Ball
            key={n}
            position={[(n % 3) * 0.13 - 0.1, 0.3 + n * 0.2, 0.53]}
            scale={[0.027, 0.14, 0.024]}
            color="#e9fbef"
          />
        ))}
      </group>
      <Ball
        position={[0.06, 0.04, 0.62]}
        scale={[0.64, 0.03, 0.48]}
        color="#add5ca"
      />
      <Ball
        position={[0.05, 1.06, 0.07]}
        scale={[0.44, 0.05, 0.37]}
        color="#9eb99b"
      />
    </group>
  );
}
export function CouvCharacter({
  mood,
  action,
  onPet,
  accessory,
  still = false,
}: {
  mood: Mood;
  action: string;
  onPet: () => void;
  accessory: string;
  still?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const excited = mood === "Excited" || mood === "Happy";
  const sleepy = mood === "Tired" || action === "rest";
  const sad = mood === "Sad";
  const angry = mood === "Angry";
  const color = angry ? "#9e9ba9" : "#fffcf8";
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (group.current && !still) {
      group.current.position.y =
        1.25 +
        Math.sin(t * (excited ? 2.8 : 1.5)) * (excited ? 0.14 : 0.07) +
        (action === "hug" ? 0.23 : 0);
      group.current.rotation.z =
        Math.sin(t * 1.25) * (mood === "Confused" ? 0.12 : 0.035);
      group.current.rotation.y =
        mood === "Excited" && t % 9 > 8
          ? ((t % 9) - 8) * Math.PI * 2
          : mood === "Confused"
            ? Math.sin(t * 0.7) * 0.18
            : 0;
      group.current.position.z = THREE.MathUtils.lerp(
        group.current.position.z,
        0.6 + (action === "hug" || mood === "Lonely" ? 0.45 : 0),
        0.035,
      );
      group.current.scale.setScalar(
        THREE.MathUtils.lerp(
          group.current.scale.x,
          action === "hug" ? 1.12 : 1,
          0.035,
        ),
      );
    }
    if (eyes.current) {
      eyes.current.scale.y =
        sleepy || mood === "Calm" ? 0.18 : Math.sin(t * 0.7) > 0.995 ? 0.1 : 1;
    }
  });
  return (
    <group
      ref={group}
      position={[0, 1.25, 0.6]}
      onClick={(e) => {
        e.stopPropagation();
        onPet();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "auto")}
    >
      <Ball scale={[0.89, 0.69, 0.62]} color={color} />
      <Ball
        position={[-0.66, -0.08, 0]}
        scale={[0.49, 0.46, 0.48]}
        color={color}
      />
      <Ball
        position={[0.66, -0.07, 0]}
        scale={[0.49, 0.46, 0.48]}
        color={color}
      />
      <Ball
        position={[-0.42, 0.38, 0]}
        scale={[0.49, 0.5, 0.49]}
        color={color}
      />
      <Ball
        position={[0.17, 0.52, -0.04]}
        scale={[0.52, 0.48, 0.49]}
        color={color}
      />
      <Ball
        position={[0.62, 0.27, -0.04]}
        scale={[0.42, 0.43, 0.45]}
        color={color}
      />
      <Ball
        position={[-0.36, -0.5, 0.07]}
        scale={[0.25, 0.17, 0.28]}
        color={color}
      />
      <Ball
        position={[0.38, -0.5, 0.07]}
        scale={[0.25, 0.17, 0.28]}
        color={color}
      />
      <group ref={eyes} position={[0, 0.05, 0.59]}>
        {[-1, 1].map((n) => (
          <group key={n} position={[n * 0.29, 0, 0]}>
            <Ball scale={[0.049, sad ? 0.068 : 0.061, 0.034]} color="#514651" />
            {angry && (
              <mesh position={[0, 0.12, 0.015]} rotation={[0, 0, n * -0.3]}>
                <boxGeometry args={[0.14, 0.019, 0.018]} />
                <meshStandardMaterial color="#665362" />
              </mesh>
            )}
            <Ball
              position={[-0.012, 0.02, 0.026]}
              scale={[0.012, 0.015, 0.007]}
              color="#fff"
            />
            {sad && (
              <Ball
                position={[0, -0.12, 0]}
                scale={[0.027, 0.064, 0.02]}
                color="#a9d5e0"
              />
            )}
          </group>
        ))}
      </group>
      <Ball
        position={[-0.49, -0.075, 0.55]}
        scale={[0.115, 0.051, 0.018]}
        color={angry ? "#bb97a6" : "#f3c9cc"}
      />
      <Ball
        position={[0.49, -0.075, 0.55]}
        scale={[0.115, 0.051, 0.018]}
        color={angry ? "#bb97a6" : "#f3c9cc"}
      />
      <mesh position={[0, -0.075, 0.635]} rotation={[0, 0, sad ? 0 : Math.PI]}>
        <torusGeometry args={[0.069, 0.012, 8, 18, Math.PI]} />
        <meshStandardMaterial color="#75616e" />
      </mesh>
      {accessory === "Flower crown" && (
        <group position={[0, 0.8, 0]}>
          {[-1, 0, 1].map((n) => (
            <Flower
              key={n}
              position={[n * 0.24, 0, 0.08]}
              scale={0.9}
              color="#e8b5cf"
            />
          ))}
        </group>
      )}
      {accessory === "Little sprout" && (
        <Plant position={[0.1, 0.8, 0]} scale={0.7} />
      )}
      {accessory === "Star pin" && (
        <mesh position={[0.78, 0.4, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
          <octahedronGeometry args={[0.14]} />
          <meshStandardMaterial color="#ebcd7e" />
        </mesh>
      )}
      {angry && (
        <mesh position={[1.15, 0.2, 0]} rotation={[0, 0, 0.4]}>
          <coneGeometry args={[0.1, 0.4, 3]} />
          <meshStandardMaterial
            color="#f3de8b"
            emissive="#d9ad61"
            emissiveIntensity={0.3}
          />
        </mesh>
      )}
    </group>
  );
}
function WeatherSystem({ mood, still }: { mood: Mood; still: boolean }) {
  const rain = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (rain.current && !still)
      rain.current.children.forEach((m, i) => {
        m.position.y = 3.8 - ((clock.elapsedTime * 0.9 + i * 0.173) % 3.5);
      });
  });
  return (
    <>
      {!still && (
        <Sparkles
          count={mood === "Excited" ? 60 : 28}
          scale={[8, 4, 6]}
          size={2.6}
          speed={0.22}
          opacity={0.65}
          color="#ffefb6"
          position={[0, 1.6, 0]}
        />
      )}
      {mood === "Sad" && (
        <group ref={rain}>
          {Array.from({ length: 40 }, (_, i) => (
            <mesh
              key={i}
              position={[
                Math.sin(i * 12.9) * 3.8,
                i * 0.1,
                Math.cos(i * 7.1) * 2.7,
              ]}
            >
              <capsuleGeometry args={[0.009, 0.08, 2, 4]} />
              <meshBasicMaterial color="#b2c6db" transparent opacity={0.5} />
            </mesh>
          ))}
        </group>
      )}
    </>
  );
}
function ResponsiveCamera() {
  const { size, camera } = useThree();
  useEffect(() => {
    const c = camera as THREE.OrthographicCamera;
    c.zoom =
      size.width < 600
        ? Math.min(size.width / 11.5, size.height / 7.5, 77)
        : Math.min(size.width / 10.4, size.height / 7.8, 77);
    c.lookAt(0, size.width < 600 ? 0.8 : 0, 0);
    c.updateProjectionMatrix();
  }, [size, camera]);
  return null;
}
function World(props: ForestProps) {
  const night = props.mood === "Tired" || props.theme === "Moonlight";
  return (
    <>
      <ambientLight
        intensity={night ? 0.9 : 1.5}
        color={night ? "#bbb6ec" : "#fff4e8"}
      />
      <directionalLight
        position={[-4, 9, 6]}
        intensity={2.8}
        color={night ? "#ded7ff" : "#fff2df"}
        castShadow
        shadow-mapSize-width={props.lowQuality ? 512 : 2048}
        shadow-mapSize-height={props.lowQuality ? 512 : 2048}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-normalBias={0.04}
      />
      <hemisphereLight args={["#f0e5ff", "#bbc9a8", 1]} />
      <group position={[0, -0.2, 0]}>
        <Island />
        <Pond />
        <Waterfall still={props.still} />
        <Tree position={[-3.1, 0.03, -1.8]} scale={1.05} color="#a5bfae" />
        <Tree position={[-1.75, 0.03, -2.25]} scale={1.22} color="#bbc1d2" />
        <Tree position={[0.2, 0.03, -2.65]} scale={1.02} color="#c7b6cd" />
        <Tree position={[2, 0.03, -2.1]} scale={1.3} color="#b4b6cc" />
        <Tree position={[3.25, 0.03, -1.25]} scale={0.95} color="#a6c1b4" />
        <Tree
          position={[-3.7, 0.03, -0.6]}
          scale={0.59}
          color="#c4b7cf"
          shape="pine"
        />
        <Tree
          position={[3.55, 0.03, -0.1]}
          scale={0.6}
          color="#bdcbbb"
          shape="pine"
        />
        {[
          [-2.9, 0, 1.4],
          [-2, 0, 2.2],
          [-3.5, 0, 0.45],
          [3.5, 0, 0.8],
          [2.6, 0, -0.75],
          [-1.1, 0, -1.2],
        ].map((p, i) => (
          <group key={i} position={p as V3}>
            <Ball
              position={[0, 0.2, 0]}
              scale={[0.45, 0.38, 0.45]}
              color={i % 2 ? "#a8bba9" : "#b2b5c9"}
            />
            <Ball
              position={[0.35, 0.14, 0.03]}
              scale={[0.3, 0.28, 0.3]}
              color={i % 2 ? "#a8bba9" : "#b2b5c9"}
            />
          </group>
        ))}
        {Array.from({ length: 22 }, (_, i) => {
          const a = i * 2.4,
            r = 2 + (i % 3) * 0.65;
          return (
            <Plant
              key={i}
              position={[Math.sin(a) * r, 0.08, Math.cos(a) * r * 0.78]}
              color={["#8eafa0", "#9ab5a8", "#b2a9bc"][i % 3]}
              scale={0.65 + (i % 3) * 0.2}
            />
          );
        })}
        <CouvCharacter
          mood={props.mood}
          action={props.action}
          onPet={props.onPet}
          accessory={props.accessory}
          still={props.still}
        />
        <group position={[-1.5, 0.1, 1.3]}>
          <Mushroom position={[0, 0, 0]} color="#d6a9ba" scale={1.35} />
          <Mushroom position={[0.4, 0, 0.2]} scale={0.8} />
          <Mushroom position={[-0.22, 0, 0.31]} scale={0.6} />
        </group>
        <Mushroom position={[2.8, 0.1, -0.1]} scale={1.5} color="#c1accd" />
        <Mushroom position={[3.1, 0.1, 0.2]} scale={0.8} color="#d1bdd6" />
        {Array.from({ length: 19 }, (_, i) => (
          <Flower
            key={i}
            position={[Math.sin(i * 9.3) * 3.25, 0.1, Math.cos(i * 6.9) * 2.35]}
            color={["#f4ddad", "#e3b7d1", "#eee7d1"][i % 3]}
            scale={0.55 + (i % 3) * 0.18}
          />
        ))}
        {props.flowers.map((f, i) => (
          <Flower
            key={f.id}
            position={[
              -1.8 + (i % 5) * 0.45,
              0.1,
              1.8 + Math.floor(i / 5) * 0.35,
            ]}
            color={f.color}
            scale={f.grown ? 1.4 : 0.6}
          />
        ))}
        <group position={[-0.9, 0.12, -0.6]}>
          <mesh rotation={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.38, 0.26, 18]} />
            <meshStandardMaterial color="#bbab9b" />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.35, 0.35, 0.04, 18]} />
            <meshStandardMaterial color="#d5c7b4" />
          </mesh>
        </group>
        <WeatherSystem mood={props.mood} still={props.still} />
        {!props.lowQuality && (
          <ContactShadows
            position={[0, -0.77, 0]}
            opacity={0.23}
            scale={17}
            blur={2.8}
            far={5}
            color="#9582ad"
            resolution={256}
          />
        )}
      </group>
      {!props.still && (
        <Float speed={1} rotationIntensity={0.15} floatIntensity={0.3}>
          <mesh position={[4.8, 2.2, -1]} rotation={[0.3, 0.2, 0.3]}>
            <octahedronGeometry args={[0.09]} />
            <meshStandardMaterial
              color="#ffe9af"
              emissive="#dfc487"
              emissiveIntensity={0.3}
            />
          </mesh>
        </Float>
      )}
    </>
  );
}
interface ForestProps {
  mood: Mood;
  action: string;
  onPet: () => void;
  accessory: string;
  theme: string;
  lowQuality: boolean;
  still: boolean;
  flowers: { id: string; color: string; grown: boolean }[];
  fallback?: boolean;
}
class SceneBoundary extends Component<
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
function Fallback({ onPet, mood }: ForestProps) {
  return (
    <div className={`forest-fallback mood-${mood}`}>
      <div className="fallback-tree tree-one">♠</div>
      <div className="fallback-tree tree-two">♠</div>
      <div className="fallback-tree tree-three">♠</div>
      <div className="fallback-island" />
      <button className="cloud-creature" onClick={onPet} aria-label="Pet Couv">
        <i />
        <i />
        <i />
        <span>• ᴗ •</span>
      </button>
      <div className="fallback-flowers">✿　✧　❀　✧　✿</div>
    </div>
  );
}
export default function ForestWorld(props: ForestProps) {
  const fallback = <Fallback {...props} />;
  if (props.fallback) return fallback;
  return (
    <SceneBoundary fallback={fallback}>
      <Canvas
        shadows={!props.lowQuality}
        dpr={props.lowQuality ? 1 : [1, 1.6]}
        orthographic
        camera={{ position: [0, 7.8, 14], zoom: 66, near: 0.1, far: 100 }}
        gl={{
          antialias: !props.lowQuality,
          alpha: true,
          powerPreference: "low-power",
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#000000", 0);
        }}
      >
        <Suspense fallback={null}>
          <ResponsiveCamera />
          <World {...props} />
        </Suspense>
      </Canvas>
    </SceneBoundary>
  );
}
