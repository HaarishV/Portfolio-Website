import * as THREE from "three";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setCharTimeline, setAllTimeline } from "../../utils/GsapScroll";

export default function handleResize(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  canvasDiv: React.RefObject<HTMLDivElement>,
  character: THREE.Object3D
) {
  if (!canvasDiv.current) return;
  let canvas3d = canvasDiv.current.getBoundingClientRect();
  const width = canvas3d.width;
  const height = canvas3d.height;
  const isMobile = window.innerWidth < 768;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.near = isMobile ? 3 : 0.1;
  camera.far = isMobile ? 200 : 1000;
  camera.zoom = isMobile ? 0.98 : 1.1;
  if (isMobile) {
    camera.position.set(0, 13.2, 25.2);
  } else if (window.innerWidth <= 1024) {
    camera.position.set(0, 13.1, 24.7);
  }
  camera.updateProjectionMatrix();
  const workTrigger = ScrollTrigger.getById("work");
  ScrollTrigger.getAll().forEach((trigger) => {
    if (trigger != workTrigger) {
      trigger.kill();
    }
  });
  setCharTimeline(character, camera);
  setAllTimeline();
}
