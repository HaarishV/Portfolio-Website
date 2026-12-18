import * as THREE from "three";
import { useRef, useMemo, useState, useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import {
  BallCollider,
  Physics,
  RigidBody,
  CylinderCollider,
  RapierRigidBody,
} from "@react-three/rapier";

type SkillBadge = {
  label: string;
  accent: string;
};

const skillBadges: SkillBadge[] = [
  { label: "Python", accent: "#c2a4ff" },
  { label: "Java", accent: "#f89820" },
  { label: "JavaScript", accent: "#f7df1e" },
  { label: "SQL", accent: "#a78bfa" },
  { label: "C", accent: "#659ad2" },
  { label: "React.js", accent: "#61dafb" },
  { label: "Node.js", accent: "#68a063" },
  { label: "PyTorch", accent: "#ee4c2c" },
  { label: "OpenCV", accent: "#7bff9e" },
  { label: "MongoDB", accent: "#47a248" },
  { label: "MySQL", accent: "#4479a1" },
  { label: "Firebase", accent: "#ffca28" },
  { label: "CUDA", accent: "#76b900" },
  { label: "Git", accent: "#f05032" },
  { label: "UiPath", accent: "#fa4616" },
];

const skillCategories = [
  {
    title: "Programming",
    items: ["Python", "Java", "SQL", "C", "JavaScript"],
  },
  {
    title: "AI, Data & Cloud",
    items: [
      "Artificial Intelligence",
      "Machine Learning",
      "Deep Learning",
      "Data Analytics",
      "Computer Vision",
      "Generative AI",
      "Oracle Cloud (OCI)",
      "Google Cloud Vertex AI",
    ],
  },
  {
    title: "Libraries & Frameworks",
    items: [
      "PyTorch",
      "OpenCV",
      "React.js",
      "Node.js",
      "Express.js",
      "HTML/CSS",
    ],
  },
  {
    title: "Databases",
    items: ["MongoDB", "MySQL", "Firebase Firestore"],
  },
  {
    title: "Core CS",
    items: ["Data Structures & Algorithms", "UML Modeling", "CUDA"],
  },
  {
    title: "Tools & Workflow",
    items: [
      "Git",
      "GitHub",
      "VS Code",
      "Jupyter Notebook",
      "Google Colab",
      "Conda",
      "UiPath",
    ],
  },
];

function createSkillTexture({ label, accent }: SkillBadge): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#140f1d";
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 170);
    ctx.lineTo(512, 170);
    ctx.moveTo(0, 342);
    ctx.lineTo(512, 342);
    ctx.stroke();

    ctx.fillStyle = "#eae5ec";
    ctx.font = "bold 46px Geist, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Draw on both hemispheres for equirectangular sphere UV wrapping
    ctx.fillText(label, 128, 256);
    ctx.fillText(label, 384, 256);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

const sphereGeometry = new THREE.SphereGeometry(1, 28, 28);

const spheres = [...Array(30)].map(() => ({
  scale: [0.7, 1, 0.8, 1, 1][Math.floor(Math.random() * 5)],
}));

type SphereProps = {
  vec?: THREE.Vector3;
  scale: number;
  r?: typeof THREE.MathUtils.randFloatSpread;
  material: THREE.MeshPhysicalMaterial;
  isActive: boolean;
};

function SphereGeo({
  vec = new THREE.Vector3(),
  scale,
  r = THREE.MathUtils.randFloatSpread,
  material,
  isActive,
}: SphereProps) {
  const api = useRef<RapierRigidBody | null>(null);

  useFrame((_state, delta) => {
    if (!isActive || !api.current) return;
    delta = Math.min(0.1, delta);
    const impulse = vec
      .copy(api.current.translation())
      .normalize()
      .multiply(
        new THREE.Vector3(
          -50 * delta * scale,
          -150 * delta * scale,
          -50 * delta * scale
        )
      );

    api.current?.applyImpulse(impulse, true);
  });

  return (
    <RigidBody
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={[r(20), r(20) - 25, r(20) - 10]}
      ref={api}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <CylinderCollider
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, 1.2 * scale]}
        args={[0.15 * scale, 0.275 * scale]}
      />
      <mesh
        castShadow
        receiveShadow
        scale={scale}
        geometry={sphereGeometry}
        material={material}
        rotation={[0.3, 1, 1]}
      />
    </RigidBody>
  );
}

type PointerProps = {
  vec?: THREE.Vector3;
  isActive: boolean;
};

function Pointer({ vec = new THREE.Vector3(), isActive }: PointerProps) {
  const ref = useRef<RapierRigidBody>(null);

  useFrame(({ pointer, viewport }) => {
    if (!isActive) return;
    const targetVec = vec.lerp(
      new THREE.Vector3(
        (pointer.x * viewport.width) / 2,
        (pointer.y * viewport.height) / 2,
        0
      ),
      0.2
    );
    ref.current?.setNextKinematicTranslation(targetVec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]}
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

const TechStack = () => {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    ScrollTrigger.refresh();
    const handleScroll = () => {
      const techEl = document.getElementById("techstack");
      if (!techEl) return;
      const rect = techEl.getBoundingClientRect();
      setIsActive(rect.top < window.innerHeight * 1.2 && rect.bottom > -200);
    };
    handleScroll();
    const headerLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(".header a")
    );
    let clickInterval: number | undefined;
    let clickTimeout: number | undefined;
    const onHeaderLinkClick = () => {
      clearInterval(clickInterval);
      clearTimeout(clickTimeout);
      clickInterval = window.setInterval(() => {
        handleScroll();
      }, 10);
      clickTimeout = window.setTimeout(() => {
        clearInterval(clickInterval);
      }, 1000);
    };
    headerLinks.forEach((element) => {
      element.addEventListener("click", onHeaderLinkClick);
    });
    window.addEventListener("scroll", handleScroll);
    return () => {
      clearInterval(clickInterval);
      clearTimeout(clickTimeout);
      headerLinks.forEach((element) => {
        element.removeEventListener("click", onHeaderLinkClick);
      });
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  const materials = useMemo(() => {
    return skillBadges.map((badge) => {
      const texture = createSkillTexture(badge);
      return new THREE.MeshPhysicalMaterial({
        map: texture,
        emissive: "#ffffff",
        emissiveMap: texture,
        emissiveIntensity: 0.25,
        metalness: 0.4,
        roughness: 0.85,
        clearcoat: 0.2,
      });
    });
  }, []);

  return (
    <div className="techstack" id="techstack">
      <h2>My Techstack</h2>

      <div className="tech-canvas">
        <Canvas
          shadows
          gl={{ alpha: true, stencil: false, depth: false, antialias: false }}
          camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
          onCreated={(state) => (state.gl.toneMappingExposure = 1.5)}
          style={{ height: "100%", width: "100%", position: "relative" }}
        >
          <ambientLight intensity={1} />
          <spotLight
            position={[20, 20, 25]}
            penumbra={1}
            angle={0.2}
            color="white"
            castShadow
            shadow-mapSize={[512, 512]}
          />
          <directionalLight position={[0, 5, -4]} intensity={2} />
          <Physics gravity={[0, 0, 0]}>
            <Pointer isActive={isActive} />
            {spheres.map((props, i) => (
              <SphereGeo
                key={i}
                {...props}
                material={materials[i % materials.length]}
                isActive={isActive}
              />
            ))}
          </Physics>
          <Environment
            files="/models/char_enviorment.hdr"
            environmentIntensity={0.5}
            environmentRotation={[0, 4, 2]}
          />
          <EffectComposer enableNormalPass={false}>
            <N8AO color="#0f002c" aoRadius={2} intensity={1.15} />
          </EffectComposer>
        </Canvas>
      </div>

      <div className="techstack-skills">
        {skillCategories.map((category) => (
          <div className="techstack-category" key={category.title}>
            <h3>{category.title}</h3>
            <div className="techstack-badges">
              {category.items.map((item) => (
                <span className="techstack-badge" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TechStack;
