
import * as THREE from 'three';

export class ThreeScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private stars: THREE.Points | null = null;
  private clock = new THREE.Clock();
  private mouse = new THREE.Vector2();
  private homepageObjects: THREE.Group;
  private isSpeaking = false;
  private pulseTime = 0;
  private frameId: number = 0;
  private coreMerkaba: THREE.Group | null = null;
  private particles: THREE.Points | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
    });
    this.homepageObjects = new THREE.Group();
    this.init();
  }

  private init() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    // 432 DPI CALIBRATION: (432 / 96 standard = 4.5 pixel ratio)
    this.renderer.setPixelRatio(4.5);
    
    // Move camera further back (from 7 to 10) to make everything appear smaller
    this.camera.position.z = 10;

    // Zenith Starfield - High Density
    const starVertices = [];
    const starColors = [];
    const colors = [0x00ff80, 0x00a8ff, 0xff006e, 0xfbbf24];
    
    for (let i = 0; i < 20000; i++) {
        starVertices.push((Math.random() - 0.5) * 400, (Math.random() - 0.5) * 400, (Math.random() - 0.5) * 400);
        const c = new THREE.Color(colors[Math.floor(Math.random() * colors.length)]);
        starColors.push(c.r, c.g, c.b);
    }
    
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    starGeo.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
    
    this.stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
        size: 0.05, // Slightly smaller stars
        vertexColors: true,
        transparent: true,
        opacity: 0.4,
        sizeAttenuation: true
    }));
    this.scene.add(this.stars);

    this.createHeavenlyCore();
    this.scene.add(this.homepageObjects);
    this.homepageObjects.visible = false;

    window.addEventListener('resize', this.onWindowResize);
    window.addEventListener('mousemove', this.onMouseMove);
  }

  private createHeavenlyCore() {
    this.coreMerkaba = new THREE.Group();

    const octaMaterial = new THREE.MeshStandardMaterial({
        color: 0x00ff80,
        emissive: 0x00ff80,
        emissiveIntensity: 0.5,
        metalness: 1,
        roughness: 0,
        wireframe: true,
        transparent: true,
        opacity: 0.8
    });

    // Reduce core size significantly (from 1.8 to 0.7)
    const octa1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), octaMaterial);
    const octa2 = new THREE.Mesh(octa1.geometry.clone(), octaMaterial.clone());
    octa2.rotation.z = Math.PI;
    octa2.material.color.setHex(0x00a8ff);
    octa2.material.emissive.setHex(0x00a8ff);

    this.coreMerkaba.add(octa1);
    this.coreMerkaba.add(octa2);
    this.homepageObjects.add(this.coreMerkaba);

    // Dynamic Flow Particles
    const pCount = 1500; // Slightly fewer particles
    const pPos = new Float32Array(pCount * 3);
    for(let i=0; i<pCount * 3; i++) pPos[i] = (Math.random() - 0.5) * 8; // Concentrated around the core
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    this.particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
        size: 0.02, // Smaller particles
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.5
    }));
    this.homepageObjects.add(this.particles);

    const light = new THREE.PointLight(0x00ff80, 5, 20);
    light.position.set(0, 0, 2);
    this.scene.add(light);
  }

  public showHomepageObjects() { this.homepageObjects.visible = true; }
  public hideHomepageObjects() { this.homepageObjects.visible = false; }
  
  private onMouseMove = (e: MouseEvent) => {
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  private onWindowResize = () => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  public animate = () => {
    this.frameId = requestAnimationFrame(this.animate);
    const elapsed = this.clock.getElapsedTime();
    const delta = this.clock.getDelta();

    if(this.stars) this.stars.rotation.y += delta * 0.015;

    if (this.homepageObjects.visible) {
      if (this.coreMerkaba) {
          this.coreMerkaba.rotation.y += delta * 0.3;
          this.coreMerkaba.rotation.x += delta * 0.15;
          const s = 1 + Math.sin(elapsed * 1.2) * 0.04;
          this.coreMerkaba.scale.set(s, s, s);
      }
      if (this.particles) {
          this.particles.rotation.z -= delta * 0.08;
          const pos = this.particles.geometry.attributes.position.array as Float32Array;
          for(let i=0; i<pos.length; i+=3) {
              pos[i+1] += Math.sin(elapsed + pos[i]) * 0.003;
          }
          this.particles.geometry.attributes.position.needsUpdate = true;
      }
    }

    if (this.isSpeaking && this.coreMerkaba) {
      this.pulseTime += delta * 15;
      const p = (Math.sin(this.pulseTime) + 1) / 2;
      this.coreMerkaba.children.forEach(c => {
          ( (c as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = 1 + p * 3;
      });
      this.coreMerkaba.scale.multiplyScalar(1.005);
    }

    this.camera.position.x += (this.mouse.x * 0.5 - this.camera.position.x) * 0.05;
    this.camera.position.y += (this.mouse.y * 0.5 - this.camera.position.y) * 0.05;
    this.camera.lookAt(0,0,0);
    this.renderer.render(this.scene, this.camera);
  };
  
  public setSpeaking(v: boolean) { this.isSpeaking = v; }
  public updateThemeColors(c: any) {
    if (this.stars) {
      const colors = [
        new THREE.Color(c.primary),
        new THREE.Color(c.secondary),
        new THREE.Color(c.accent),
        new THREE.Color(c.textLight)
      ];
      const starColors = [];
      for (let i = 0; i < 20000; i++) {
        const col = colors[Math.floor(Math.random() * colors.length)];
        starColors.push(col.r, col.g, col.b);
      }
      this.stars.geometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
    }

    if (this.coreMerkaba) {
      const primaryCol = new THREE.Color(c.primary);
      const accentCol = new THREE.Color(c.accent);
      this.coreMerkaba.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.material instanceof THREE.MeshStandardMaterial) {
            child.material.color.copy(primaryCol);
            child.material.emissive.copy(accentCol);
          }
        }
      });
    }
  }
  public dispose() { cancelAnimationFrame(this.frameId); this.renderer.dispose(); }
}
