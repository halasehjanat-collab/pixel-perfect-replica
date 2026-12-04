import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  MeshStandardMaterial,
  SRGBColorSpace,
  type Group,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Building2 } from "lucide-react";
import type { Apartment, Building, Facility } from "./data";
export type SceneAction = { name: "reset" | "in" | "out" | "top" | "front"; serial: number };
interface Props {
  building: Building;
  floor: number | null;
  selected: string | null;
  isolated: boolean;
  expanded: boolean;
  statusMode: boolean;
  action: SceneAction;
  onSelect: (id: string) => void;
  onReady: () => void;
}
const paletteNames = [
  "scene-bg",
  "stone",
  "concrete",
  "glass",
  "metal",
  "landscape",
  "soil",
  "road",
  "line",
  "available",
  "occupied",
  "maintenance",
  "critical",
  "inactive",
  "primary",
] as const;
type Palette = Record<(typeof paletteNames)[number], string>;
function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  return Object.fromEntries(
    paletteNames.map((name) => {
      if (!ctx) return [name, new Color().getStyle()];
      ctx.fillStyle = styles.getPropertyValue(`--${name}`).trim();
      ctx.fillRect(0, 0, 1, 1);
      const pixel = ctx.getImageData(0, 0, 1, 1).data;
      return [name, `rgb(${pixel[0]},${pixel[1]},${pixel[2]})`];
    }),
  ) as Palette;
}
function boxes(parts: [number, number, number, number, number, number][]) {
  const geometries = parts.map(([w, h, d, x, y, z]) => new BoxGeometry(w, h, d).translate(x, y, z));
  const geometry = mergeGeometries(geometries);
  geometries.forEach((g) => g.dispose());
  return geometry;
}
function Unit({
  apartment: a,
  palette: p,
  dim,
  selected,
  statusMode,
  onSelect,
}: {
  apartment: Apartment;
  palette: Palette;
  dim: boolean;
  selected: boolean;
  statusMode: boolean;
  onSelect: (id: string) => void;
}) {
  const front = a.slot < 2 ? 1 : -1;
  const x = a.slot % 2 === 0 ? -2 : 2;
  const shell = useMemo(
    () =>
      boxes([
        [0.15, 2.7, 3.4, -1.92, 1.45, 0],
        [0.15, 2.7, 3.4, 1.92, 1.45, 0],
        [4, 0.28, 3.4, 0, 0.12, 0],
        [4, 0.35, 0.2, 0, 2.68, front * 1.7],
        [0.22, 2.5, 0.22, 0, 1.4, front * 1.7],
        [4, 0.18, 1.1, 0, 0.1, front * 2.15],
        [0.18, 0.85, 1.1, -1.92, 0.65, front * 2.15],
        [0.18, 0.85, 1.1, 1.92, 0.65, front * 2.15],
      ]),
    [front],
  );
  const glazing = useMemo(
    () =>
      boxes([
        [1.62, 1.88, 0.06, -0.92, 1.55, front * 1.71],
        [1.62, 1.88, 0.06, 0.92, 1.55, front * 1.71],
      ]),
    [front],
  );
  const rails = useMemo(
    () =>
      boxes([
        [4, 0.055, 0.055, 0, 0.95, front * 2.65],
        ...Array.from({ length: 9 }, (_, i): [number, number, number, number, number, number] => [
          0.03,
          0.7,
          0.03,
          -1.85 + i * 0.46,
          0.6,
          front * 2.65,
        ]),
      ]),
    [front],
  );
  useEffect(
    () => () => {
      shell?.dispose();
      glazing?.dispose();
      rails?.dispose();
    },
    [shell, glazing, rails],
  );
  const color = p[a.status] ?? p["stone"];
  const select = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(a.id);
  };
  return (
    <group
      position={[x, 0, front * 1.7]}
      onClick={select}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <mesh geometry={shell ?? undefined} castShadow receiveShadow>
        <meshStandardMaterial
          color={p["stone"]}
          roughness={0.82}
          transparent={dim}
          opacity={dim ? 0.25 : 1}
        />
      </mesh>
      <mesh geometry={glazing ?? undefined}>
        <meshStandardMaterial
          color={statusMode ? color : p["glass"]}
          metalness={0.35}
          roughness={0.2}
          transparent
          opacity={dim ? 0.12 : 0.85}
          emissive={selected ? p["primary"] : statusMode ? color : p["glass"]}
          emissiveIntensity={selected ? 0.45 : 0.1}
        />
      </mesh>
      <mesh position={[0, 0.56, front * 2.63]}>
        <boxGeometry args={[3.8, 0.7, 0.06]} />
        <meshStandardMaterial
          color={statusMode ? color : p["glass"]}
          transparent
          opacity={dim ? 0.12 : 0.65}
          metalness={0.2}
          roughness={0.25}
        />
      </mesh>
      <mesh geometry={rails ?? undefined}>
        <meshStandardMaterial
          color={selected ? p["primary"] : p["metal"]}
          metalness={0.7}
          roughness={0.4}
          transparent={dim}
          opacity={dim ? 0.2 : 1}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 2, 1.65, 0]}>
          <mesh>
            <boxGeometry args={[0.05, 1.5, 1.5]} />
            <meshStandardMaterial color={p["metal"]} transparent={dim} opacity={dim ? 0.2 : 1} />
          </mesh>
          <mesh position={[side * 0.03, 0, 0]}>
            <boxGeometry args={[0.04, 1.32, 1.32]} />
            <meshStandardMaterial
              color={statusMode ? color : p["glass"]}
              metalness={0.4}
              roughness={0.22}
              transparent
              opacity={dim ? 0.12 : 0.85}
            />
          </mesh>
          <mesh position={[side * 0.06, 0, 0]}>
            <boxGeometry args={[0.04, 1.4, 0.055]} />
            <meshStandardMaterial color={p["metal"]} transparent={dim} opacity={dim ? 0.2 : 1} />
          </mesh>
          <mesh position={[side * 0.07, -0.77, 0]}>
            <boxGeometry args={[0.23, 0.09, 1.65]} />
            <meshStandardMaterial color={p["stone"]} transparent={dim} opacity={dim ? 0.2 : 1} />
          </mesh>
        </group>
      ))}
      {selected && (
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[4.06, 0.05, 5.45]} />
          <meshStandardMaterial
            color={p["primary"]}
            emissive={p["primary"]}
            emissiveIntensity={0.45}
          />
        </mesh>
      )}
    </group>
  );
}
function FloorGeometry({ id, props, palette: p }: { id: number; props: Props; palette: Palette }) {
  const ref = useRef<Group>(null);
  const { invalidate } = useThree();
  const target = id * 3 + (props.expanded ? id * 1.1 : 0);
  useFrame((_, dt) => {
    if (ref.current && Math.abs(ref.current.position.y - target) > 0.005) {
      ref.current.position.y +=
        (target - ref.current.position.y) * (1 - Math.exp(-9 * Math.min(dt, 0.05)));
      invalidate();
    }
  });
  const dim = props.floor !== null && props.floor !== id;
  if (props.isolated && dim) return null;
  return (
    <group ref={ref} position={[0, id * 3, 0]}>
      <mesh position={[0, 2.93, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.3, 0.18, 7.25]} />
        <meshStandardMaterial
          color={props.floor === id ? p["primary"] : p["stone"]}
          transparent={dim}
          opacity={dim ? 0.22 : 1}
          roughness={0.9}
        />
      </mesh>
      {props.building.apartments
        .filter((a) => a.floor === id)
        .map((a) => (
          <Unit
            key={a.id}
            apartment={a}
            palette={p}
            dim={dim}
            selected={props.selected === a.id}
            statusMode={props.statusMode}
            onSelect={props.onSelect}
          />
        ))}
      <mesh
        position={[0, 1.5, 0]}
        onClick={(e) => {
          e.stopPropagation();
          props.onSelect("elevator");
        }}
      >
        <boxGeometry args={[1.3, 2.85, 1.2]} />
        <meshStandardMaterial color={p["concrete"]} transparent={dim} opacity={dim ? 0.2 : 1} />
      </mesh>
      <group
        position={[0, 0, -2.5]}
        onClick={(e) => {
          e.stopPropagation();
          props.onSelect("stairs");
        }}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <mesh key={i} position={[0, 0.16 + i * 0.27, -0.7 + i * 0.15]}>
            <boxGeometry args={[1.2, 0.12, 0.25]} />
            <meshStandardMaterial color={p["concrete"]} transparent={dim} opacity={dim ? 0.2 : 1} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
function Block({
  position,
  size,
  color,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}
function FacilityMarker({
  facility: f,
  palette: p,
  onSelect,
  selected,
}: {
  facility: Facility;
  palette: Palette;
  onSelect: (id: string) => void;
  selected: boolean;
}) {
  return (
    <group
      position={f.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(f.id);
      }}
    >
      <mesh>
        <sphereGeometry args={[selected ? 0.24 : 0.14, 12, 8]} />
        <meshStandardMaterial
          color={p["primary"]}
          emissive={p["primary"]}
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  );
}
function World({ props, palette: p }: { props: Props; palette: Palette }) {
  const { camera, invalidate } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const ready = useRef(false);
  useFrame(() => {
    if (!ready.current) {
      ready.current = true;
      props.onReady();
    }
  });
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    if (props.expanded) {
      camera.position.set(35, 30, 40);
      c.target.set(0, 11, 0);
    } else {
      camera.position.set(27, 24, 31);
      c.target.set(0, 8, 0);
    }
    c.update();
    invalidate();
  }, [props.expanded, camera, invalidate]);
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    switch (props.action.name) {
      case "reset":
        camera.position.set(27, 24, 31);
        c.target.set(0, 8, 0);
        break;
      case "in":
        camera.position.sub(c.target).multiplyScalar(0.82).add(c.target);
        break;
      case "out":
        camera.position.sub(c.target).multiplyScalar(1.22).add(c.target);
        break;
      case "top":
        camera.position.set(0, 40, 0.1);
        c.target.set(0, 7, 0);
        break;
      case "front":
        camera.position.set(0, 12, 40);
        c.target.set(0, 8, 0);
        break;
    }
    c.update();
    invalidate();
  }, [props.action, camera, invalidate]);
  const texture = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 128;
    cv.height = 128;
    const ctx = cv.getContext("2d");
    if (ctx) {
      ctx.fillStyle = p["concrete"] ?? "";
      ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 3000; i++) {
        ctx.globalAlpha = 0.08;
        ctx.fillStyle = i % 2 ? (p["stone"] ?? "") : (p["road"] ?? "");
        ctx.fillRect((i * 37) % 128, (i * 71) % 128, 1, 1);
      }
    }
    const t = new CanvasTexture(cv);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [p]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <>
      <color attach="background" args={[p["scene-bg"] ?? ""]} />
      <ambientLight intensity={0.65} />
      <hemisphereLight intensity={1.3} groundColor={p["concrete"]} />
      <directionalLight
        position={[10, 24, 15]}
        intensity={3.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={25}
        shadow-camera-bottom={-15}
        shadow-bias={-0.001}
      />
      <Environment resolution={64}>
        <Lightformer
          position={[0, 24, 0]}
          rotation-x={Math.PI / 2}
          scale={[25, 25, 1]}
          intensity={1.5}
        />
        <Lightformer
          position={[-15, 10, 0]}
          rotation-y={Math.PI / 2}
          scale={[20, 20, 1]}
          color={p["stone"]}
          intensity={2}
        />
      </Environment>
      <mesh position={[0, -0.48, 0]} receiveShadow>
        <boxGeometry args={[21, 0.65, 17]} />
        <meshStandardMaterial color={p["road"]} roughness={1} />
      </mesh>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[17, 0.2, 13]} />
        <meshStandardMaterial map={texture} roughness={0.95} />
      </mesh>
      <Block position={[0, 0.08, 0]} size={[9.2, 0.2, 8]} color={p["stone"]} />
      {props.building.floors.map((f) => (
        <FloorGeometry key={f.id} id={f.id} props={props} palette={p} />
      ))}
      {(!props.isolated || props.floor === null || props.floor === 5) && (
        <group
          position={[0, 18 + (props.expanded ? 5.5 : 0), 0]}
          onClick={(e) => {
            e.stopPropagation();
            props.onSelect("roof");
          }}
        >
          <Block position={[0, 0.15, 0]} size={[8.5, 0.28, 7.4]} color={p["concrete"]} />
          <Block position={[-4, 0.6, 0]} size={[0.16, 0.8, 7.3]} color={p["stone"]} />
          <Block position={[4, 0.6, 0]} size={[0.16, 0.8, 7.3]} color={p["stone"]} />
          <Block position={[0, 0.6, -3.6]} size={[8, 0.8, 0.15]} color={p["stone"]} />
          <Block position={[0, 0.6, 3.6]} size={[8, 0.8, 0.15]} color={p["stone"]} />
          <Block position={[0.5, 0.75, -0.4]} size={[2.1, 1.3, 2.5]} color={p["stone"]} />
          {[
            [-2.5, -1.5],
            [-2.5, 0.5],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x ?? 0, 0.65, z ?? 0]}>
              <cylinderGeometry args={[0.58, 0.58, 1, 20]} />
              <meshStandardMaterial color={p["metal"]} roughness={0.55} />
            </mesh>
          ))}
          <Block position={[2.8, 0.55, 0]} size={[1.5, 0.18, 2.6]} color={p["glass"]} />
        </group>
      )}
      <group
        onClick={(e) => {
          e.stopPropagation();
          props.onSelect("entrance");
        }}
      >
        <Block position={[0, 1.05, 4.12]} size={[1.1, 2.1, 0.1]} color={p["glass"]} />
        <Block position={[0, 2.35, 4.45]} size={[2.5, 0.18, 1.8]} color={p["metal"]} />
        {[0, 1, 2].map((i) => (
          <Block
            key={i}
            position={[0, 0.05 + i * 0.09, 5.1 - i * 0.3]}
            size={[2.4, 0.1, 0.6]}
            color={p["stone"]}
          />
        ))}
      </group>
      <group
        onClick={(e) => {
          e.stopPropagation();
          props.onSelect("garden");
        }}
      >
        {[-6.2, 6.2].map((x) => (
          <group key={x}>
            <Block position={[x, 0.1, -1]} size={[1.8, 0.24, 8.5]} color={p["soil"]} />
            {Array.from({ length: 8 }, (_, i) => (
              <mesh key={i} position={[x, 0.48, -4.5 + i]} scale={[0.8, 0.55, 0.75]}>
                <sphereGeometry args={[0.75, 12, 8]} />
                <meshStandardMaterial color={p["landscape"]} roughness={1} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <group
        onClick={(e) => {
          e.stopPropagation();
          props.onSelect("parking");
        }}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <group key={i}>
            <Block
              position={[8, 0.015, -5 + i * 2.2]}
              size={[0.055, 0.02, 1.7]}
              color={p["line"]}
            />
            <Block
              position={[9, 0.015, -5.85 + i * 2.2]}
              size={[2, 0.02, 0.045]}
              color={p["line"]}
            />
          </group>
        ))}
      </group>
      <group
        position={[3.95, 2.4, 3.5]}
        onClick={(e) => {
          e.stopPropagation();
          props.onSelect("cameras");
        }}
      >
        <Block position={[0, 0, 0]} size={[0.2, 0.15, 0.5]} color={p["metal"]} />
        <mesh position={[0, 0, 0.26]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.07, 0.07, 0.06, 12]} />
          <meshStandardMaterial color={p["glass"]} metalness={0.5} />
        </mesh>
      </group>
      {[-8.5, 8.5].flatMap((x) =>
        [-6.3, 6.3].map((z) => (
          <group key={`${x}${z}`}>
            <Block position={[x, 1.4, z]} size={[0.055, 2.8, 0.055]} color={p["metal"]} />
            <Block position={[x, 2.85, z]} size={[0.3, 0.12, 0.3]} color={p["line"]} />
          </group>
        )),
      )}
      {props.building.facilities
        .filter((f) => !props.isolated || f.id !== "roof")
        .map((f) => (
          <FacilityMarker
            key={f.id}
            facility={f}
            palette={p}
            selected={props.selected === f.id}
            onSelect={props.onSelect}
          />
        ))}
      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, 8, 0]}
        enableDamping
        dampingFactor={0.12}
        minDistance={16}
        maxDistance={75}
        maxPolarAngle={Math.PI / 2.05}
        zoomSpeed={0.7}
        panSpeed={0.7}
      />
    </>
  );
}
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <Fallback /> : this.props.children;
  }
}
function Fallback() {
  return (
    <div className="scene-fallback">
      <Building2 size={42} />
      <p>تعذّر تشغيل العرض ثلاثي الأبعاد</p>
      <span>يمكنك استعراض الشقق والمرافق من القوائم أدناه.</span>
    </div>
  );
}
export default function BuildingScene(props: Props) {
  const [palette, setPalette] = useState<Palette | null>(null);
  useEffect(() => {
    setPalette(readPalette());
  }, []);
  return (
    <SceneBoundary>
      {palette ? (
        <Canvas
          shadows
          frameloop="demand"
          dpr={[1, 1.5]}
          camera={{ position: [27, 24, 31], fov: 36, near: 0.1, far: 150 }}
          fallback={<Fallback />}
        >
          <World props={props} palette={palette} />
        </Canvas>
      ) : (
        <div className="scene-fallback">جارٍ تجهيز المبنى…</div>
      )}
    </SceneBoundary>
  );
}
