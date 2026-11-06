import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

interface Vehicle3DViewerProps {
  modelUrl?: string;
}

/**
 * Genuine GLB rendering. The bundled model is ORIGINAL GENERIC demo geometry,
 * not a Honda vehicle, manufacturer rendering or licensed asset.
 */
export function Vehicle3DViewer({ modelUrl = '/models/generic-concept-car.glb' }: Vehicle3DViewerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('Loading 3D model...');

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!('WebGLRenderingContext' in window)) {
      setStatus('WebGL unavailable in this browser.');
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c1422);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(6.8, 4.1, 6.4);
    const ambient = new THREE.HemisphereLight(0xf7fbff, 0x20263a, 2.1);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(4, 8, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x93c5fd, 1.8);
    rim.position.set(-4, 5, -6);
    scene.add(rim);
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(5.8, 64),
      new THREE.MeshStandardMaterial({ color: 0x182335, roughness: 0.84 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.025;
    scene.add(ground);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setStatus('Unable to initialize WebGL viewer.');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    root.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-label', 'Interactive generic concept car 3D model');

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.65;
    controls.minDistance = 3.5;
    controls.maxDistance = 17;
    controls.target.set(0, 0.9, 0);

    let stopped = false;
    let frame = 0;
    let model: THREE.Object3D | null = null;
    const loader = new GLTFLoader();
    loader.load(modelUrl, (gltf) => {
      if (stopped) return;
      model = gltf.scene;
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      scene.add(model);
      setStatus('3D model loaded — drag to rotate, scroll to zoom.');
    }, undefined, () => {
      if (!stopped) setStatus('3D model failed to load. Check the .glb asset URL.');
    });

    function resize() {
      if (!root || stopped) return;
      const width = Math.max(320, root.clientWidth);
      const height = Math.max(240, root.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(root);
    resize();
    function animate() {
      if (stopped) return;
      controls.update();
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(animate);
    }
    animate();

    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      controls.dispose();
      if (model) model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      });
      ground.geometry.dispose();
      (ground.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [modelUrl]);

  return (
    <section className="rounded-xl border border-blue-700/60 bg-slate-900 p-3 space-y-2" aria-label="3D concept showroom">
      <div className="flex justify-between gap-3 items-center">
        <h3 className="font-semibold text-white text-sm">Real GLB 3D Viewer</h3>
        <span className="text-xs text-blue-300">Generic demo asset</span>
      </div>
      <div ref={rootRef} className="w-full h-[350px] sm:h-[460px] rounded-lg overflow-hidden bg-slate-950" />
      <p role="status" className="text-xs text-slate-300">{status}</p>
      <p className="text-xs text-amber-300">Generic concept model — not an official Honda asset.</p>
    </section>
  );
}
