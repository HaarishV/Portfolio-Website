import { useEffect, useRef } from "react";
import * as THREE from "three";
import setCharacter from "./utils/character";
import setLighting from "./utils/lighting";
import { useLoading } from "../../context/LoadingProvider";
import handleResize from "./utils/resizeUtils";
import {
  handleMouseMove,
  handleTouchEnd,
  handleHeadRotation,
  handleTouchMove,
} from "./utils/mouseUtils";
import setAnimations from "./utils/animationUtils";
import { setProgress } from "../Loading";

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const { setLoading } = useLoading();

  useEffect(() => {
    const containerEl = canvasDiv.current;
    if (!containerEl) return;

    let cancelled = false;
    let animationFrameId = 0;
    let debounce: number | undefined;
    let introTimeoutId: number | undefined;
    let hoverCleanup: (() => void) | undefined;
    let loadedCharacter: THREE.Object3D | null = null;
    let headBone: THREE.Object3D | null = null;
    let screenLight: any | null = null;
    let mixer: THREE.AnimationMixer | undefined;

    // Remove any leftover canvas elements before creating a new renderer
    containerEl.querySelectorAll("canvas").forEach((canvas) => canvas.remove());

    const rect = containerEl.getBoundingClientRect();
    const container = {
      width: rect.width || window.innerWidth,
      height: rect.height || window.innerHeight,
    };
    const aspect = container.width / container.height;
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });
    renderer.setSize(container.width, container.height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    containerEl.appendChild(renderer.domElement);

    const isMobile = window.innerWidth < 768;
    const camera = new THREE.PerspectiveCamera(
      14.5,
      aspect,
      isMobile ? 3 : 0.1,
      isMobile ? 200 : 1000
    );
    camera.position.z = 10;
    camera.position.set(0, isMobile ? 13.2 : 13.1, isMobile ? 25.2 : 24.7);
    camera.zoom = isMobile ? 0.98 : 1.1;
    camera.updateProjectionMatrix();

    const clock = new THREE.Clock();
    const light = setLighting(scene);
    const progress = setProgress((value) => setLoading(value));
    const { loadCharacter } = setCharacter(renderer, scene, camera);

    const onResize = () => {
      if (!cancelled && loadedCharacter) {
        handleResize(renderer, camera, canvasDiv, loadedCharacter);
      }
    };

    loadCharacter().then((gltf) => {
      if (cancelled || !gltf) return;

      const animations = setAnimations(gltf);
      if (hoverDivRef.current) {
        hoverCleanup = animations.hover(gltf, hoverDivRef.current);
      }
      mixer = animations.mixer;
      loadedCharacter = gltf.scene;
      if (!scene.children.includes(loadedCharacter)) {
        scene.add(loadedCharacter);
      }
      headBone = loadedCharacter.getObjectByName("spine006") || null;
      screenLight = loadedCharacter.getObjectByName("screenlight") || null;

      progress.loaded().then(() => {
        if (cancelled) return;
        introTimeoutId = window.setTimeout(() => {
          if (cancelled) return;
          light.turnOnLights();
          animations.startIntro();
        }, 2500);
      });

      window.addEventListener("resize", onResize);
    });

    let mouse = { x: 0, y: 0 };
    let interpolation = { x: 0.1, y: 0.2 };

    const onMouseMove = (event: MouseEvent) => {
      handleMouseMove(event, (x, y) => (mouse = { x, y }));
    };
    const onTouchMove = (e: TouchEvent) => {
      handleTouchMove(e, (x, y) => (mouse = { x, y }));
    };

    let touchElement: HTMLElement | null = null;
    const onTouchStart = (event: TouchEvent) => {
      touchElement = event.target as HTMLElement;
      clearTimeout(debounce);
      debounce = window.setTimeout(() => {
        if (!cancelled) {
          touchElement?.addEventListener("touchmove", onTouchMove);
        }
      }, 200);
    };

    const onTouchEnd = () => {
      touchElement?.removeEventListener("touchmove", onTouchMove);
      handleTouchEnd((x, y, interpolationX, interpolationY) => {
        mouse = { x, y };
        interpolation = { x: interpolationX, y: interpolationY };
      });
    };

    document.addEventListener("mousemove", onMouseMove);
    const landingDiv = document.getElementById("landingDiv");
    if (landingDiv) {
      landingDiv.addEventListener("touchstart", onTouchStart);
      landingDiv.addEventListener("touchend", onTouchEnd);
    }

    const animate = () => {
      if (cancelled) return;
      animationFrameId = requestAnimationFrame(animate);
      if (headBone) {
        handleHeadRotation(
          headBone,
          mouse.x,
          mouse.y,
          interpolation.x,
          interpolation.y,
          THREE.MathUtils.lerp
        );
        light.setPointLight(screenLight);
      }
      const delta = clock.getDelta();
      if (mixer) {
        mixer.update(delta);
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationFrameId);
      clearTimeout(debounce);
      clearTimeout(introTimeoutId);
      hoverCleanup?.();
      mixer?.stopAllAction();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("mousemove", onMouseMove);
      touchElement?.removeEventListener("touchmove", onTouchMove);
      if (landingDiv) {
        landingDiv.removeEventListener("touchstart", onTouchStart);
        landingDiv.removeEventListener("touchend", onTouchEnd);
      }
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((mat) => mat.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      scene.clear();
      sceneRef.current = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === containerEl) {
        containerEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      <div className="character-container">
        <div className="character-model" ref={canvasDiv}>
          <div className="character-rim"></div>
          <div className="character-hover" ref={hoverDivRef}></div>
        </div>
      </div>
    </>
  );
};

export default Scene;
