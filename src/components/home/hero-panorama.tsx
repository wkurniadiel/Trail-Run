"use client";

import { Move, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const START_LON = 28;
const START_LAT = -2;

export function HeroPanorama() {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef({ lon: START_LON, lat: START_LAT });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let frame = 0;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let startLon = 0;
    let startLat = 0;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 1100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.className =
      "h-full w-full cursor-grab touch-none active:cursor-grabbing";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    scene.add(new THREE.Mesh(geometry, material));

    new THREE.TextureLoader().load(
      "/images/trail-panorama-360.png",
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.RepeatWrapping;
        material.map = texture;
        material.needsUpdate = true;
        setReady(true);
      },
    );

    const resize = () => {
      const { clientWidth, clientHeight } = host;
      camera.aspect = clientWidth / Math.max(clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(clientWidth, clientHeight, false);
    };
    const render = () => {
      const lat = Math.max(-70, Math.min(70, viewRef.current.lat));
      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(viewRef.current.lon);
      camera.lookAt(
        500 * Math.sin(phi) * Math.cos(theta),
        500 * Math.cos(phi),
        500 * Math.sin(phi) * Math.sin(theta),
      );
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    const pointerDown = (event: PointerEvent) => {
      dragging = true;
      startX = event.clientX;
      startY = event.clientY;
      startLon = viewRef.current.lon;
      startLat = viewRef.current.lat;
      renderer.domElement.setPointerCapture(event.pointerId);
    };
    const pointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      viewRef.current.lon = startLon + (startX - event.clientX) * 0.12;
      viewRef.current.lat = startLat + (event.clientY - startY) * 0.1;
    };
    const pointerUp = () => {
      dragging = false;
    };
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      camera.fov = Math.max(45, Math.min(85, camera.fov + event.deltaY * 0.03));
      camera.updateProjectionMatrix();
    };

    resize();
    render();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointermove", pointerMove);
    renderer.domElement.addEventListener("pointerup", pointerUp);
    renderer.domElement.addEventListener("pointercancel", pointerUp);
    renderer.domElement.addEventListener("lostpointercapture", pointerUp);
    renderer.domElement.addEventListener("wheel", wheel, { passive: false });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointermove", pointerMove);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      renderer.domElement.removeEventListener("pointercancel", pointerUp);
      renderer.domElement.removeEventListener("lostpointercapture", pointerUp);
      renderer.domElement.removeEventListener("wheel", wheel);
      geometry.dispose();
      material.map?.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  const reset = () => {
    viewRef.current = { lon: START_LON, lat: START_LAT };
  };
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 5;
    if (event.key === "ArrowLeft") viewRef.current.lon -= step;
    else if (event.key === "ArrowRight") viewRef.current.lon += step;
    else if (event.key === "ArrowUp") viewRef.current.lat += step;
    else if (event.key === "ArrowDown") viewRef.current.lat -= step;
    else return;
    event.preventDefault();
  };

  return (
    <div
      aria-label="Panorama 360 derajat jalur pegunungan. Gunakan tombol panah atau geser untuk melihat sekeliling."
      className="absolute inset-0 z-0 overflow-hidden bg-[url('/images/trail-panorama-360.png')] bg-cover bg-center outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset"
      onKeyDown={handleKeyDown}
      role="application"
      tabIndex={0}
    >
      <div
        className={
          ready
            ? "h-full opacity-100 transition-opacity duration-700"
            : "h-full opacity-0"
        }
        ref={hostRef}
      />
      <div className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-2 sm:right-6 sm:bottom-6">
        <span className="hidden items-center gap-2 rounded-full bg-black/45 px-3 py-2 text-xs font-semibold text-white backdrop-blur sm:flex">
          <Move className="size-4" /> Geser untuk melihat 360°
        </span>
        <button
          aria-label="Kembalikan sudut pandang panorama"
          className="pointer-events-auto grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          onClick={reset}
          type="button"
        >
          <RotateCcw className="size-4" />
        </button>
      </div>
    </div>
  );
}
