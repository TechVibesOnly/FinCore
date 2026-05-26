import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as THREE from 'three';
import { 
  Coins, 
  Activity, 
  TrendingUp, 
  Sliders, 
  Globe, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  Database, 
  Cpu, 
  AlertTriangle, 
  Workflow, 
  PieChart, 
  Layers, 
  ChevronRight, 
  Terminal, 
  BookOpen, 
  Info,
  RefreshCw,
  Copy,
  FolderOpen
} from 'lucide-react';

// Definitions of the 15 visualization types
export type VisType =
  | 'wallet'
  | 'tx_particles'
  | 'credit_gauge'
  | 'cash_timeline'
  | 'scenario_branches'
  | 'loan_waterfall'
  | 'industry_radar'
  | 'partner_network'
  | 'invoice_aging'
  | 'payroll_runway'
  | 'compliance_matrix'
  | 'lending_bubbles'
  | 'payment_gantt'
  | 'expense_donut'
  | 'org_tree';

interface VisMetadata {
  id: VisType;
  name: string;
  category: 'Asset' | 'Flow' | 'Risk' | 'Strategy' | 'Audit';
  description: string;
  icon: any;
}

const visMetadataList: VisMetadata[] = [
  { id: 'wallet', name: '3D Wallet Balance', category: 'Asset', description: 'Interactive hovering coin-stack representing live ledger levels. Triggers rotational float & ripple effects.', icon: Coins },
  { id: 'tx_particles', name: 'Transaction Flow Particles', category: 'Flow', description: 'Real-time particle streaming system color-coded by type (deposits, outflows, transfers).', icon: Activity },
  { id: 'credit_gauge', name: 'Radial Credit Gauge', category: 'Risk', description: 'Curved 3D speedometer dialing CreditIQ score with pulsing milestone warning signals.', icon: ShieldCheck },
  { id: 'cash_timeline', name: '90-Day Cash Timeline Ribbon', category: 'Asset', description: 'Continuous undulating ribbon plotting expected cash balance forecast peaks & risk zones.', icon: TrendingUp },
  { id: 'scenario_branches', name: 'Scenario Planning Branches', category: 'Strategy', description: '3-way splitting pipeline of best/base/stressed vectors responding dynamic stress factors.', icon: Workflow },
  { id: 'loan_waterfall', name: 'Amortization Waterfall Block', category: 'Strategy', description: 'Stacked principal vs interest amortization block chart with active raycast elevation hooks.', icon: Layers },
  { id: 'industry_radar', name: 'Industry Benchmark Radar', category: 'Audit', description: '3D double-layered polygon netting partner performance against localized averages.', icon: Sparkles },
  { id: 'partner_network', name: 'Embedded Partner Network Mesh', category: 'Flow', description: 'FinCore center node linked to client subtenants. Sizes represent platform cash weight.', icon: Globe },
  { id: 'invoice_aging', name: 'Real-Time Invoice Buckets', category: 'Risk', description: 'Visual aging reservoirs transferring live invoice assets with physical jumping arcs.', icon: FolderOpen },
  { id: 'payroll_runway', name: 'Payroll Runway Countdown', category: 'Risk', description: 'Matrix of alert beacons and days countdown ticking from relaxed teal to high danger scarlet.', icon: Clock },
  { id: 'compliance_matrix', name: 'Regulatory Compliance Grid', category: 'Audit', description: 'A 3D grid layout showing compliance checks under a sweep laser beacon detector.', icon: Cpu },
  { id: 'lending_bubbles', name: 'Lending Book Composition', category: 'Strategy', description: '3D gas bubble swarm plotted by default risk coefficients, maturities, and loan sizes.', icon: Database },
  { id: 'payment_gantt', name: 'Payment Chrono Timeline', category: 'Flow', description: 'Horizontal bar gantt chart of active invoicing with sweeping laser transit effects.', icon: Terminal },
  { id: 'expense_donut', name: '3D Expense Category Donut', category: 'Asset', description: 'Multi-part offset segmented donut ring with orbital floating micro-indicators.', icon: PieChart },
  { id: 'org_tree', name: 'Recursive SWEEP Organization Tree', category: 'Audit', description: 'Sweeping tree layout charting cash flow consolidation paths in dynamic double-links.', icon: AlertTriangle }
];

export default function FinCore3DSpace() {
  const [selectedVis, setSelectedVis] = useState<VisType>('wallet');
  
  // Real-time parameter controls
  const [balanceVal, setBalanceVal] = useState(145000);
  const [tpsVal, setTpsVal] = useState(450);
  const [creditVal, setCreditVal] = useState(720);
  const [stressVal, setStressVal] = useState(15); // Percentage
  const [partnerCount, setPartnerCount] = useState(12);
  const [invoiceAgeDistribution, setInvoiceAgeDistribution] = useState(30); // 30% aged 90+ days
  const [payrollDaysRunway, setPayrollDaysRunway] = useState(42);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  // WebGL Performance states
  const [fps, setFps] = useState(60);
  const [drawCalls, setDrawCalls] = useState(12);
  const [trianglesCount, setTrianglesCount] = useState(2400);

  // Simulation Logs state
  const [logs, setLogs] = useState<string[]>([
    '[SYSTEM] Initializing high-performance WebGL pipeline...',
    '[SYSTEM] Ocular camera positioned at perspective range.',
    '[SYSTEM] FinCore 3D Engine ready. Target FPS: 60.'
  ]);

  const addLog = useCallback((text: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${text}`, ...prev.slice(0, 18)]);
  }, []);

  const containerRef = useRef<HTMLDivElement>(null);
  
  // ThreeJS state references to allow clean animations
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Keep interactive variables in refs so render loop always has latest values
  const refsState = useRef({
    balance: balanceVal,
    tps: tpsVal,
    credit: creditVal,
    stress: stressVal,
    partners: partnerCount,
    invoiceAge: invoiceAgeDistribution,
    payrollDays: payrollDaysRunway,
    selectedVis: selectedVis
  });

  // Sync state into refs
  useEffect(() => {
    refsState.current = {
      balance: balanceVal,
      tps: tpsVal,
      credit: creditVal,
      stress: stressVal,
      partners: partnerCount,
      invoiceAge: invoiceAgeDistribution,
      payrollDays: payrollDaysRunway,
      selectedVis: selectedVis
    };
  }, [balanceVal, tpsVal, creditVal, stressVal, partnerCount, invoiceAgeDistribution, payrollDaysRunway, selectedVis]);

  // Main Three.js instantiator & lifecycle loop
  useEffect(() => {
    if (!containerRef.current) return;

    addLog(`Loading 3D visualization: ${selectedVis.toUpperCase()}`);

    // --- SETUP SCENE, PERSPECTIVE CAMERA & RENDERER ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a); // Slate-900 matching page depth
    sceneRef.current = scene;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight || 450;
    
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 4, 10);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // --- SETUP LIGHTS ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Subtle colored point lights for cyberpunk futuristic highlight glows
    const bluePointLight = new THREE.PointLight(0x4f46e5, 1.2, 15);
    bluePointLight.position.set(-4, 2, 2);
    scene.add(bluePointLight);

    const pinkPointLight = new THREE.PointLight(0xec4899, 1.0, 15);
    pinkPointLight.position.set(4, -2, -2);
    scene.add(pinkPointLight);

    // --- OBJECT INSTANCES CONTAINER (Disposed together on unmount or tab swap) ---
    const visGroup = new THREE.Group();
    scene.add(visGroup);

    // --- INITIALIZE THE SELECTED 3D ANIMATION ENGINE ---
    const type = refsState.current.selectedVis;
    let customAnimationTick: (time: number) => void = () => {};

    // 1. Vis: Wallet Hover Coin Stack
    if (type === 'wallet') {
      const coinGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.18, 32);
      const coinMat = new THREE.MeshStandardMaterial({
        color: 0xeab308, // Gold-500
        metalness: 0.8,
        roughness: 0.2,
        emissive: 0xca8a04,
        emissiveIntensity: 0.15
      });

      // Render 15 stacking coins
      const coins: THREE.Mesh[] = [];
      const stackCount = 15;
      for (let i = 0; i < stackCount; i++) {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        coin.position.y = i * 0.25 - (stackCount * 0.12);
        coin.rotation.y = i * 0.2;
        visGroup.add(coin);
        coins.push(coin);
      }

      customAnimationTick = (time) => {
        // Coin Stack reacts to Balance Val parameters
        const scaleFactor = refsState.current.balance / 145000;
        visGroup.scale.set(scaleFactor, scaleFactor, scaleFactor);

        coins.forEach((coin, idx) => {
          // Floating wave staggered by index
          coin.position.y = (idx * 0.25 - (stackCount * 0.12)) + Math.sin(time * 0.002 + idx * 0.4) * 0.08;
          // Rotation speed based dynamic TPS value
          coin.rotation.y += 0.008 + (refsState.current.tps * 0.00002);
        });
        visGroup.rotation.y = Math.cos(time * 0.0005) * 0.25;
      };
    }

    // 2. Vis: Transaction Particles
    else if (type === 'tx_particles') {
      // Stream parameters
      const maxCount = 250;
      const particleGeo = new THREE.SphereGeometry(0.12, 8, 8);
      const greenMat = new THREE.MeshBasicMaterial({ color: 0x10b981 }); // Deposit Green
      const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });   // Withdrawal Red
      const blueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });  // Transfer Blue

      const particlePool: Array<{ mesh: THREE.Mesh; speed: number; lane: number; phase: number; colorType: number }> = [];

      for (let i = 0; i < maxCount; i++) {
        const colVal = i % 3;
        const mat = colVal === 0 ? greenMat : colVal === 1 ? redMat : blueMat;
        const mesh = new THREE.Mesh(particleGeo, mat);
        
        // Distribute nicely along width
        mesh.position.set(
          (Math.random() * 12) - 6,
          (Math.random() * 4) - 2,
          (Math.random() * 3) - 1.5
        );
        visGroup.add(mesh);
        
        particlePool.push({
          mesh,
          speed: 0.02 + Math.random() * 0.04,
          lane: (Math.random() * 4) - 2,
          phase: Math.random() * 100,
          colorType: colVal
        });
      }

      customAnimationTick = () => {
        // Scale processing volume dynamically based on current TPS
        const activeTpsFactor = refsState.current.tps / 450;
        
        particlePool.forEach((p, idx) => {
          // Check limits based on state
          const shouldShow = idx < maxCount * activeTpsFactor;
          p.mesh.visible = shouldShow;

          if (shouldShow) {
            // Speed accelerates proportional to TPS frequency
            p.mesh.position.x += p.speed * (1 + (refsState.current.tps / 300));
            // Slight weave float
            p.mesh.position.y = p.lane + Math.sin(p.mesh.position.x * 0.8 + p.phase) * 0.25;

            // Loop back on overflow bounds
            if (p.mesh.position.x > 6) {
              p.mesh.position.x = -6;
            }
          }
        });
        visGroup.rotation.z = 0.05;
      };
    }

    // 3. Vis: Credit Score Gauge Dial
    else if (type === 'credit_gauge') {
      const gaugeGroup = new THREE.Group();
      visGroup.add(gaugeGroup);

      // Create a gorgeous radial ribbon segmented gauge
      const segmentCount = 20;
      const innerRadius = 3.2;
      const outerRadius = 3.6;

      for (let i = 0; i <= segmentCount; i++) {
        const ratio = i / segmentCount;
        const angle = Math.PI - (ratio * Math.PI); // Half ring from pi (left) to 0 (right)

        // Select exact dynamic material color indicator
        let color = 0xef4444; // Poor - Red
        if (ratio > 0.45) color = 0xf59e0b; // Fair - Orange
        if (ratio > 0.7) color = 0x10b981; // Excellent - Green

        const mat = new THREE.MeshStandardMaterial({
          color,
          roughness: 0.3,
          metalness: 0.1,
          emissive: color,
          emissiveIntensity: 0.2
        });

        const segmentGeo = new THREE.BoxGeometry(0.35, 0.12, 0.25);
        const segmentMesh = new THREE.Mesh(segmentGeo, mat);
        
        segmentMesh.position.set(Math.cos(angle) * 3.4, Math.sin(angle) * 3.4 - 1.0, 0);
        segmentMesh.rotation.z = angle - Math.PI / 2;
        gaugeGroup.add(segmentMesh);
      }

      // Build dial pointer
      const pointerGeo = new THREE.ConeGeometry(0.2, 2.5, 4);
      pointerGeo.translate(0, 1.25, 0); // Position pivot point on bottom instead
      const pointerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 });
      const pointerMesh = new THREE.Mesh(pointerGeo, pointerMat);
      pointerMesh.position.set(0, -1.0, 0.2);
      gaugeGroup.add(pointerMesh);

      // Rotating torus highlighting active range milestone
      const ringGeo = new THREE.TorusGeometry(0.4, 0.06, 8, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.8 });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(0, -1.0, 0.1);
      gaugeGroup.add(ringMesh);

      customAnimationTick = (time) => {
        // Target dial rotation matches dynamic Credit score slider
        const targetRatio = (refsState.current.credit - 300) / 550; // bounds: credit score ranges roughly 300 to 850
        const clampedRatio = Math.max(0, Math.min(1, targetRatio));
        const targetAngle = Math.PI - (clampedRatio * Math.PI) - Math.PI / 2;

        // Smoothly rotate pointing needle towards the value
        pointerMesh.rotation.z += (targetAngle - pointerMesh.rotation.z) * 0.1;

        // Ring pulses on excellent milestone achievement (750+)
        if (refsState.current.credit >= 750) {
          const pulse = 1.0 + Math.sin(time * 0.01) * 0.25;
          ringMesh.scale.set(pulse, pulse, 1);
          ringMesh.visible = true;
        } else {
          ringMesh.visible = false;
        }
      };
    }

    // 4. Vis: 90-Day Cash Flow Timeline
    else if (type === 'cash_timeline') {
      // Undulating ribbon of nodes
      const nodeCount = 30;
      const points: THREE.Vector3[] = [];
      const meshes: THREE.Mesh[] = [];

      const nodeGeo = new THREE.SphereGeometry(0.18, 16, 16);
      
      for (let i = 0; i < nodeCount; i++) {
        const x = (i / nodeCount) * 12 - 6;
        // Construct natural sine wave path with risk regions
        const y = Math.sin(i * 0.3) * 1.5;
        const z = Math.cos(i * 0.1) * 1.0;
        const vec = new THREE.Vector3(x, y, z);
        points.push(vec);

        // Map status colors corresponding directly to risk positions
        let color = 0x10b981; // Safe Green
        if (y < -0.8) color = 0xef4444; // Warning Danger
        else if (y < 0.0) color = 0xf59e0b; // Yellow precautionary buffer

        const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.5 });
        const mesh = new THREE.Mesh(nodeGeo, mat);
        mesh.position.copy(vec);
        visGroup.add(mesh);
        meshes.push(mesh);
      }

      // Draw Ribbon Spline connecting the nodes
      const curve = new THREE.CatmullRomCurve3(points);
      const pipeGeo = new THREE.TubeGeometry(curve, 64, 0.06, 8, false);
      const pipeMat = new THREE.MeshStandardMaterial({ color: 0x818cf8, transparent: true, opacity: 0.6 });
      const ribbonMesh = new THREE.Mesh(pipeGeo, pipeMat);
      visGroup.add(ribbonMesh);

      customAnimationTick = (time) => {
        // Moving undulations across timeline nodes
        meshes.forEach((mesh, idx) => {
          const x = (idx / nodeCount) * 12 - 6;
          // React to credit factor and budget values
          const valMod = refsState.current.balance / 100000;
          const targetY = Math.sin(idx * 0.3 + time * 0.002) * 1.5 * valMod;
          
          mesh.position.y += (targetY - mesh.position.y) * 0.14;

          // Dynamically adjust materials colors
          const currentY = mesh.position.y;
          if (currentY < -0.6) {
            (mesh.material as THREE.MeshStandardMaterial).color.setHex(0xef4444);
          } else if (currentY < 0.2) {
            (mesh.material as THREE.MeshStandardMaterial).color.setHex(0xf59e0b);
          } else {
            (mesh.material as THREE.MeshStandardMaterial).color.setHex(0x10b981);
          }
        });
      };
    }

    // 5. Vis: Scenario Planning Branches
    else if (type === 'scenario_branches') {
      // 3 paths branching out
      const forkGroup = new THREE.Group();
      visGroup.add(forkGroup);

      const pathCount = 3;
      const pathColors = [0xca8a04, 0x4f46e5, 0xdc2626]; // Best (Gold), Base (Indigo), Stressed (Crimson)
      
      const curves: THREE.CatmullRomCurve3[] = [];
      const tubMeshes: THREE.Mesh[] = [];

      for (let p = 0; p < pathCount; p++) {
        const nodes: THREE.Vector3[] = [];
        const factor = p === 0 ? 1.0 : p === 1 ? 0.0 : -1.0; // Branch offsets

        for (let i = 0; i < 11; i++) {
          const x = (i / 10) * 10 - 5;
          // Branch out y values dramatically
          const y = (i > 3 ? (i - 3) * 0.45 * factor : 0);
          const z = (i > 3 ? (i - 3) * 0.25 * factor : 0);
          nodes.push(new THREE.Vector3(x, y, z));
        }

        const crv = new THREE.CatmullRomCurve3(nodes);
        curves.push(crv);

        const tubeGeo = new THREE.TubeGeometry(crv, 32, 0.15, 8, false);
        const tubeMat = new THREE.MeshStandardMaterial({
          color: pathColors[p],
          roughness: 0.3,
          metalness: 0.6,
          transparent: true,
          opacity: 0.8
        });
        const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
        forkGroup.add(tubeMesh);
        tubMeshes.push(tubeMesh);
      }

      // Add floating active balls on branches representing transactions flowing
      const trackerGeo = new THREE.SphereGeometry(0.24, 16, 16);
      const trackerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const trackers: THREE.Mesh[] = [];

      for (let p = 0; p < pathCount; p++) {
        const tracker = new THREE.Mesh(trackerGeo, trackerMat);
        forkGroup.add(tracker);
        trackers.push(tracker);
      }

      customAnimationTick = (time) => {
        // Adjust Stress scenario bending factor based on the stress slider parameter
        const stressFactor = refsState.current.stress / 50; // max factor influence

        trackers.forEach((tracker, idx) => {
          // Dynamic velocity
          const progress = ((time * (0.001 + idx * 0.0005)) % 1.0);
          const point = curves[idx].getPointAt(progress);
          
          // Modify stressing trajectory geometry coordinates directly
          if (idx === 2) { // Stressed branch curves lower under stressVal force
            point.y -= stressFactor * 0.6;
          }
          tracker.position.copy(point);
        });

        // Highlight stressed path line in brighter red is stress slider gets higher
        const stressMat = tubMeshes[2].material as THREE.MeshStandardMaterial;
        stressMat.emissive.setHex(0xdc2626);
        stressMat.emissiveIntensity = stressFactor * 1.5;
      };
    }

    // 6. Vis: Amortization Waterfall Columns
    else if (type === 'loan_waterfall') {
      const barGroup = new THREE.Group();
      visGroup.add(barGroup);

      const columnsCount = 18;
      const principalBars: THREE.Mesh[] = [];
      const interestBars: THREE.Mesh[] = [];

      const boxGeo = new THREE.BoxGeometry(0.35, 1.0, 0.35);

      for (let i = 0; i < columnsCount; i++) {
        // Principal Mesh (Jade)
        const pMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
        const pMesh = new THREE.Mesh(boxGeo, pMat);
        pMesh.position.set(i * 0.55 - 4.5, -1.0, 0); // Spaced nicely across visual frame
        pMesh.castShadow = true;
        barGroup.add(pMesh);
        principalBars.push(pMesh);

        // Interest Mesh (Indigo)
        const iMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.4 });
        const iMesh = new THREE.Mesh(boxGeo, iMat);
        iMesh.position.set(i * 0.55 - 4.5, -1.0, 0.5); // Placed directly offset in depth
        iMesh.castShadow = true;
        barGroup.add(iMesh);
        interestBars.push(iMesh);
      }

      customAnimationTick = (time) => {
        const balanceScalar = refsState.current.balance / 145000;
        
        principalBars.forEach((bar, idx) => {
          // Decaying interest but rising principal representation model
          const ratio = idx / columnsCount;
          const targetPrincipalHeight = (0.5 + ratio * 2.8) * balanceScalar;
          const targetInterestHeight = (2.2 - ratio * 1.8) * (1 + refsState.current.stress * 0.015);

          // Add a sweeping loading staggered reveal wave action on launch
          const wave = Math.sin(time * 0.003 - idx * 0.3) * 0.08;

          // Amortize heights smoothly
          bar.scale.y += (targetPrincipalHeight - bar.scale.y) * 0.12;
          bar.position.y = (bar.scale.y / 2) - 1.5 + wave;

          const intBar = interestBars[idx];
          intBar.scale.y += (targetInterestHeight - intBar.scale.y) * 0.12;
          intBar.position.y = (intBar.scale.y / 2) - 1.5 + wave;
        });

        // Rotate group slightly to appreciate depth columns
        barGroup.rotation.y = 0.25 + Math.sin(time * 0.0004) * 0.15;
      };
    }

    // 7. Vis: Industry Benchmark Radar Spider
    else if (type === 'industry_radar') {
      const radarGroup = new THREE.Group();
      visGroup.add(radarGroup);

      const axesCount = 8;
      const radarRadius = 3.5;
      
      // Draw grid radial spokes
      const spokeGeo = new THREE.BufferGeometry();
      const spokePoints: THREE.Vector3[] = [];
      for (let i = 0; i < axesCount; i++) {
        const rot = (i / axesCount) * Math.PI * 2;
        spokePoints.push(new THREE.Vector3(0, 0, 0));
        spokePoints.push(new THREE.Vector3(Math.cos(rot) * radarRadius, Math.sin(rot) * radarRadius, 0));
      }
      spokeGeo.setFromPoints(spokePoints);
      const spokeLine = new THREE.LineSegments(spokeGeo, new THREE.LineBasicMaterial({ color: 0x475569 }));
      radarGroup.add(spokeLine);

      // Web polygon meshes
      const peerVertices: THREE.Vector3[] = [];
      const averageVertices: THREE.Vector3[] = [];

      for (let i = 0; i < axesCount; i++) {
        const rot = (i / axesCount) * Math.PI * 2;
        // Peer values
        const dScale = 1.5 + Math.sin(i * 1.5) * 0.8;
        peerVertices.push(new THREE.Vector3(Math.cos(rot) * dScale, Math.sin(rot) * dScale, 0.15));

        // Baseline benchmark values
        averageVertices.push(new THREE.Vector3(Math.cos(rot) * 2.2, Math.sin(rot) * 2.2, 0.0));
      }
      // Wrap complete close loops
      peerVertices.push(peerVertices[0].clone());
      averageVertices.push(averageVertices[0].clone());

      const peerLoopGeo = new THREE.BufferGeometry().setFromPoints(peerVertices);
      const averageLoopGeo = new THREE.BufferGeometry().setFromPoints(averageVertices);

      const peerLine = new THREE.Line(peerLoopGeo, new THREE.LineBasicMaterial({ color: 0x4f46e5, linewidth: 2 }));
      const avgLine = new THREE.Line(averageLoopGeo, new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 1 }));
      
      radarGroup.add(peerLine);
      radarGroup.add(avgLine);

      // Pulsing indicators on radar vertices
      const pointerGeo = new THREE.SphereGeometry(0.12, 12, 12);
      const pointers: THREE.Mesh[] = [];
      for (let i = 0; i < axesCount; i++) {
        const m = new THREE.Mesh(pointerGeo, new THREE.MeshBasicMaterial({ color: 0xec4899 }));
        m.position.copy(peerVertices[i]);
        radarGroup.add(m);
        pointers.push(m);
      }

      customAnimationTick = (time) => {
        radarGroup.rotation.z += 0.002;
        const scaleFactor = 0.8 + (refsState.current.balance / 200000) * 0.4;

        pointers.forEach((pt, i) => {
          const scale = scaleFactor + Math.sin(time * 0.005 + i) * 0.1;
          pt.scale.set(scale, scale, scale);
        });
      };
    }

    // 8. Vis: Embedded Partner Network
    else if (type === 'partner_network') {
      const netGroup = new THREE.Group();
      visGroup.add(netGroup);

      // Center FinCore Engine Sphere
      const hubGeo = new THREE.SphereGeometry(1.0, 32, 32);
      const hubMat = new THREE.MeshStandardMaterial({
        color: 0x4f46e5,
        metalness: 0.9,
        roughness: 0.1,
        emissive: 0x312e81,
        emissiveIntensity: 0.3
      });
      const hubMesh = new THREE.Mesh(hubGeo, hubMat);
      netGroup.add(hubMesh);

      // Subtenant nodes representing partner adapters
      const nodeCount = 8;
      const subNodesProps: Array<{ mesh: THREE.Mesh; line: THREE.Line; angle: number; radius: number }> = [];
      const nodeGeo = new THREE.SphereGeometry(0.4, 16, 16);
      const nodeMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.3 });

      for (let i = 0; i < nodeCount; i++) {
        const mesh = new THREE.Mesh(nodeGeo, nodeMat);
        const angle = (i / nodeCount) * Math.PI * 2;
        const radius = 3.8;
        mesh.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
        netGroup.add(mesh);

        // Radial connections
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          mesh.position.clone()
        ]);
        const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x334155 }));
        netGroup.add(line);

        subNodesProps.push({ mesh, line, angle, radius });
      }

      customAnimationTick = (time) => {
        const activePartners = Math.min(nodeCount, refsState.current.partners);
        
        subNodesProps.forEach((prop, i) => {
          const visible = i < activePartners;
          prop.mesh.visible = visible;
          prop.line.visible = visible;

          if (visible) {
            // Orbital sweep rotation floating
            const offset = time * 0.0003 + prop.angle;
            prop.mesh.position.set(
              Math.cos(offset) * prop.radius,
              Math.sin(time * 0.001 + i) * 0.3,
              Math.sin(offset) * prop.radius
            );

            // Re-update vector coordinates
            const positions = new Float32Array([
              0, 0, 0,
              prop.mesh.position.x, prop.mesh.position.y, prop.mesh.position.z
            ]);
            prop.line.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            prop.line.geometry.computeBoundingSphere();
          }
        });

        netGroup.rotation.y = time * 0.0001;
      };
    }

    // 9. Vis: Invoice Aging Buckets
    else if (type === 'invoice_aging') {
      const buckGroup = new THREE.Group();
      visGroup.add(buckGroup);

      // Draw 4 category aging tubs (crates)
      const bucketCount = 4;
      const bucketGeo = new THREE.BoxGeometry(1.6, 0.4, 1.2);
      const bucketMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8, metalness: 0.2 });
      const buckets: THREE.Mesh[] = [];

      for (let b = 0; b < bucketCount; b++) {
        const m = new THREE.Mesh(bucketGeo, bucketMat);
        m.position.set(b * 2.2 - 3.3, -1.6, 0);
        buckGroup.add(m);
        buckets.push(m);
      }

      // Populate floating document boxes inside representing invoice quantities
      const invoiceCount = 60;
      const invGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
      const invColors = [0x10b981, 0xef4444, 0xf59e0b, 0x8b5cf6];

      const invoices: Array<{ mesh: THREE.Mesh; targetBucket: number; currentPos: THREE.Vector3; randOffset: THREE.Vector3; spin: number }> = [];

      for (let i = 0; i < invoiceCount; i++) {
        // Choose bucket based on i
        const bucket = Math.floor(i / 15);
        const col = invColors[bucket];
        const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 });
        const mesh = new THREE.Mesh(invGeo, mat);
        
        const rand = new THREE.Vector3((Math.random() * 0.8 - 0.4), Math.random() * 0.8, (Math.random() * 0.6 - 0.3));
        mesh.position.set(bucket * 2.2 - 3.3, -1.4, 0).add(rand);
        buckGroup.add(mesh);

        invoices.push({
          mesh,
          targetBucket: bucket,
          currentPos: mesh.position.clone(),
          randOffset: rand,
          spin: Math.random() * 0.05
        });
      }

      customAnimationTick = (time) => {
        // Invoice distribution maps to input Aging slider parameter
        const sliderRatio = refsState.current.invoiceAge / 100; // bounds: 0 to 1

        invoices.forEach((inv, idx) => {
          // Dynamic redistribution weighting
          let assignedBucket = inv.targetBucket;
          if (idx < invoiceCount * sliderRatio) {
            assignedBucket = 3; // Shift to 90+ Days compartment
          }

          const bMesh = buckets[assignedBucket];
          const targetX = bMesh.position.x + inv.randOffset.x;
          const targetY = bMesh.position.y + 0.4 + inv.randOffset.y + Math.abs(Math.sin(time * 0.001 + idx)) * 0.15;
          const targetZ = bMesh.position.z + inv.randOffset.z;

          // Interpolate box coordinate positions towards recalculated targets
          inv.mesh.position.x += (targetX - inv.mesh.position.x) * 0.08;
          inv.mesh.position.y += (targetY - inv.mesh.position.y) * 0.08;
          inv.mesh.position.z += (targetZ - inv.mesh.position.z) * 0.08;

          inv.mesh.rotation.y += inv.spin;
        });

        buckGroup.rotation.y = Math.sin(time * 0.0003) * 0.3;
      };
    }

    // 10. Vis: Payroll Runway Visual Beacons
    else if (type === 'payroll_runway') {
      const beaconGroup = new THREE.Group();
      visGroup.add(beaconGroup);

      // Create a prominent pulsing center indicator and subgrid spikes
      const torusGeo = new THREE.TorusGeometry(1.6, 0.1, 16, 64);
      const torusMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.5 });
      const torusMesh = new THREE.Mesh(torusGeo, torusMat);
      torusMesh.rotation.x = Math.PI / 2;
      beaconGroup.add(torusMesh);

      // Add a countdown matrix columns
      const colsCount = 10;
      const needles: THREE.Mesh[] = [];
      const needleGeo = new THREE.CylinderGeometry(0.04, 0.28, 1.8, 8);

      for (let i = 0; i < colsCount; i++) {
        const rMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.1 });
        const mesh = new THREE.Mesh(needleGeo, rMat);
        const radius = 2.4;
        const angle = (i / colsCount) * Math.PI * 2;
        mesh.position.set(Math.cos(angle) * radius, -0.6, Math.sin(angle) * radius);
        beaconGroup.add(mesh);
        needles.push(mesh);
      }

      customAnimationTick = (time) => {
        // Countdown remaining determines color intensity & pulse frequency
        const runwayDays = refsState.current.payrollDays;
        
        let targetColor = 0x10b981; // Safe runway (>30 days) - Green
        if (runwayDays < 15) targetColor = 0xef4444;       // Critical - Scarlet Red
        else if (runwayDays < 30) targetColor = 0xf59e0b;  // Medium Risk warning - Orange

        // Pulse velocity correlates with risk levels represent
        const pulseRate = runwayDays < 15 ? 0.015 : runwayDays < 30 ? 0.008 : 0.004;
        const scaleFactor = 1.0 + Math.sin(time * pulseRate * 100) * 0.3;

        torusMesh.scale.set(scaleFactor, scaleFactor, 1.0);
        torusMat.color.setHex(targetColor);

        needles.forEach((needle, idx) => {
          const shiftY = (Math.sin(time * 0.004 + idx * 0.6) * 0.35) * (31 / Math.max(1, runwayDays));
          needle.position.y = -0.6 + shiftY;
          (needle.material as THREE.MeshStandardMaterial).color.setHex(targetColor);
        });

        beaconGroup.rotation.y += 0.005;
      };
    }

    // 11. Vis: Compliance Matrix Tracker Grid
    else if (type === 'compliance_matrix') {
      const gridGroup = new THREE.Group();
      visGroup.add(gridGroup);

      const rowsCount = 5;
      const columnsCount = 5;
      const nodeGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const meshesList: THREE.Mesh[][] = [];

      for (let r = 0; r < rowsCount; r++) {
        const row: THREE.Mesh[] = [];
        for (let c = 0; c < columnsCount; c++) {
          const color = Math.random() > 0.12 ? 0x10b981 : 0xef4444; // Green: Compliant, Red: Exception
          const mat = new THREE.MeshStandardMaterial({
            color,
            roughness: 0.2,
            metalness: 0.6
          });
          const mesh = new THREE.Mesh(nodeGeo, mat);
          mesh.position.set(c * 1.6 - 3.2, 0.0, r * 1.6 - 3.2);
          gridGroup.add(mesh);
          row.push(mesh);
        }
        meshesList.push(row);
      }

      // Cylinders framing grid edges
      const frameGeo = new THREE.BoxGeometry(7.2, 0.1, 7.2);
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.5 });
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);
      frameMesh.position.y = -0.2;
      gridGroup.add(frameMesh);

      // Sweeping spot highlighting core exceptions
      const searchLightGeo = new THREE.CylinderGeometry(0.01, 1.2, 8.0, 16, 1, true);
      searchLightGeo.translate(0, -4, 0);
      const searchLightMat = new THREE.MeshBasicMaterial({
        color: 0x818cf8,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide
      });
      const lightMesh = new THREE.Mesh(searchLightGeo, searchLightMat);
      lightMesh.position.set(0, 6.0, 0);
      gridGroup.add(lightMesh);

      customAnimationTick = (time) => {
        // Laser sweeping scanning mechanics
        const scanX = Math.sin(time * 0.0014) * 3.0;
        const scanZ = Math.cos(time * 0.0011) * 3.0;
        lightMesh.position.x = scanX;
        lightMesh.position.z = scanZ;

        meshesList.forEach((row, ri) => {
          row.forEach((mesh, ci) => {
            // Distance checking
            const dist = Math.sqrt(Math.pow(mesh.position.x - scanX, 2) + Math.pow(mesh.position.z - scanZ, 2));
            if (dist < 1.4) {
              mesh.scale.set(1.4, 1.4, 1.4);
              (mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0xffffff);
              (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.45;
            } else {
              mesh.scale.set(1.0, 1.0, 1.0);
              (mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
            }
          });
        });

        gridGroup.rotation.y = 0.25;
        gridGroup.rotation.x = 0.55; // Angle perspectives
      };
    }

    // 12. Vis: Lending Book Swarm Chart
    else if (type === 'lending_bubbles') {
      const bubbleGroup = new THREE.Group();
      visGroup.add(bubbleGroup);

      const bubblesCount = 45;
      const bubbleGeo = new THREE.SphereGeometry(0.3, 16, 16);
      const itemProps: Array<{ mesh: THREE.Mesh; baseSize: number; defaultX: number; maturityY: number; phase: number }> = [];

      for (let i = 0; i < bubblesCount; i++) {
        // High variation in size, default probabilities, maturities
        const size = 0.3 + Math.random() * 0.75;
        const color = i % 3 === 0 ? 0x06b6d4 : i % 3 === 1 ? 0x3b82f6 : 0x8b5cf6;

        const mat = new THREE.MeshStandardMaterial({
          color,
          roughness: 0.1,
          metalness: 0.8,
          transparent: true,
          opacity: 0.85
        });
        const mesh = new THREE.Mesh(bubbleGeo, mat);
        
        const defX = (Math.random() * 10) - 5;
        const matY = (Math.random() * 4) - 2;
        mesh.position.set(defX, matY, (Math.random() * 3) - 1.5);
        mesh.scale.set(size, size, size);
        bubbleGroup.add(mesh);

        itemProps.push({
          mesh,
          baseSize: size,
          defaultX: defX,
          maturityY: matY,
          phase: Math.random() * 100
        });
      }

      customAnimationTick = (time) => {
        // Stress variable slider alters positions
        const stressRate = refsState.current.stress * 0.055;

        itemProps.forEach((prop, i) => {
          // Push bubbles further right mapping higher default risks mapping economic stress levels parameter
          const targetX = prop.defaultX + stressRate;
          const shiftY = prop.maturityY + Math.sin(time * 0.002 + prop.phase) * 0.22;

          prop.mesh.position.x += (targetX - prop.mesh.position.x) * 0.09;
          prop.mesh.position.y += (shiftY - prop.mesh.position.y) * 0.09;

          // Color shifts deep purple is defaults grow extreme
          if (prop.mesh.position.x > 2.5) {
            (prop.mesh.material as THREE.MeshStandardMaterial).color.setHex(0xf43f5e); // Hot bubble risk danger
          } else {
            const originalCol = i % 3 === 0 ? 0x06b6d4 : i % 3 === 1 ? 0x3b82f6 : 0x8b5cf6;
            (prop.mesh.material as THREE.MeshStandardMaterial).color.setHex(originalCol);
          }
        });
      };
    }

    // 13. Vis: Gantt Chrono Timeline
    else if (type === 'payment_gantt') {
      const ganttGroup = new THREE.Group();
      visGroup.add(ganttGroup);

      const itemsCount = 12;
      const barGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.0, 8);
      barGeo.rotateZ(Math.PI / 2); // Make horizontal cylinders representing durations

      const ganttBars: Array<{ mesh: THREE.Mesh; startX: number; len: number; y: number; originalCol: number }> = [];

      for (let i = 0; i < itemsCount; i++) {
        const widthLen = 1.0 + Math.random() * 2.5;
        const startX = (Math.random() * 4) - 3.5;
        const yPos = i * 0.45 - (itemsCount * 0.22);
        const col = i % 3 === 0 ? 0x10b981 : i % 3 === 1 ? 0xf59e0b : 0xef4444;

        const mat = new THREE.MeshStandardMaterial({ color: col, metalness: 0.1, roughness: 0.2 });
        const mesh = new THREE.Mesh(barGeo, mat);
        
        mesh.scale.set(widthLen, 1.0, 1.0);
        mesh.position.set(startX + (widthLen / 2), yPos, 0);
        ganttGroup.add(mesh);

        ganttBars.push({ mesh, startX, len: widthLen, y: yPos, originalCol: col });
      }

      customAnimationTick = (time) => {
        const invRatio = refsState.current.invoiceAge / 100;
        
        ganttBars.forEach((bar, idx) => {
          // As invoice ages grow severe, shift gantt elements color states
          let targetY = bar.y + Math.sin(time * 0.003 + idx) * 0.06;
          bar.mesh.position.y = targetY;

          if (idx < itemsCount * invRatio) {
            (bar.mesh.material as THREE.MeshStandardMaterial).color.setHex(0xef4444); // Red overdue alert
          } else {
            (bar.mesh.material as THREE.MeshStandardMaterial).color.setHex(bar.originalCol);
          }
        });

        ganttGroup.rotation.y = 0.35;
      };
    }

    // 14. Vis: Expense Category Segmented Donut
    else if (type === 'expense_donut') {
      const donutGroup = new THREE.Group();
      visGroup.add(donutGroup);

      // Create beautiful multi-segment torus clusters
      const segmentColors = [0x4f46e5, 0x06b6d4, 0x10b981, 0xca8a04, 0xec4899];
      const items: THREE.Mesh[] = [];

      segmentColors.forEach((color, idx) => {
        // Torus arcs represent expense shares
        const geo = new THREE.TorusGeometry(2.4, 0.4, 16, 32, Math.PI / 2.5); // Pie segments
        const mat = new THREE.MeshStandardMaterial({
          color,
          roughness: 0.2,
          metalness: 0.8,
          emissive: color,
          emissiveIntensity: 0.1
        });
        const mesh = new THREE.Mesh(geo, mat);
        
        const rotationAngle = (idx * Math.PI) / 2.5;
        mesh.rotation.z = rotationAngle;
        donutGroup.add(mesh);
        items.push(mesh);
      });

      customAnimationTick = (time) => {
        donutGroup.rotation.z = time * 0.0003;

        items.forEach((mesh, index) => {
          // Segments slightly push out radially representing dynamic active parameter selection
          const offsetDist = 0.0 + (index === (Math.floor(time * 0.001) % 5) ? 0.35 : 0.0);
          
          const angle = (index * Math.PI) / 2.5 + Math.PI / 5;
          const targetX = Math.cos(angle) * offsetDist;
          const targetY = Math.sin(angle) * offsetDist;

          mesh.position.x += (targetX - mesh.position.x) * 0.1;
          mesh.position.y += (targetY - mesh.position.y) * 0.1;
        });

        donutGroup.rotation.x = 0.55; // Tilt axis
      };
    }

    // 15. Vis: SWEEP Multi Entity Organization Tree
    else if (type === 'org_tree') {
      const treeGroup = new THREE.Group();
      visGroup.add(treeGroup);

      // Recursive creation models
      const nodes: THREE.Mesh[] = [];
      const linksGeo = new THREE.BufferGeometry();
      const linksPoints: THREE.Vector3[] = [];

      const nodeGeo = new THREE.SphereGeometry(0.32, 16, 16);
      const hostColor = 0x4f46e5;
      const childColor = 0x06b6d4;

      const buildHierarchyNode = (pos: THREE.Vector3, depth: number) => {
        const mat = new THREE.MeshStandardMaterial({
          color: depth === 0 ? hostColor : childColor,
          roughness: 0.3,
          metalness: 0.7
        });
        const mesh = new THREE.Mesh(nodeGeo, mat);
        mesh.position.copy(pos);
        treeGroup.add(mesh);
        nodes.push(mesh);

        if (depth < 2) {
          const branches = 2;
          for (let b = 0; b < branches; b++) {
            const rangeX = 3.5 / (depth + 1);
            const childX = pos.x + (b === 0 ? -rangeX : rangeX);
            const childY = pos.y - 1.8;
            const childZ = pos.z + (Math.random() * 1.0 - 0.5);
            const childPos = new THREE.Vector3(childX, childY, childZ);

            // Connect parents to child vectors
            linksPoints.push(pos);
            linksPoints.push(childPos);

            buildHierarchyNode(childPos, depth + 1);
          }
        }
      };

      // Build hierarchical setup originating at center
      buildHierarchyNode(new THREE.Vector3(0, 2.0, 0), 0);

      linksGeo.setFromPoints(linksPoints);
      const linksLine = new THREE.LineSegments(linksGeo, new THREE.LineBasicMaterial({ color: 0x475569 }));
      treeGroup.add(linksLine);

      customAnimationTick = (time) => {
        // Adjust sweep sweeps frequency based on dynamic partner counts
        const sweepsSpeed = 0.001 + (refsState.current.partners * 0.0001);

        nodes.forEach((node, idx) => {
          // Bouncing animations
          node.position.y += Math.sin(time * sweepsSpeed + idx * 0.5) * 0.005;
        });

        treeGroup.rotation.y = Math.sin(time * 0.0004) * 0.25;
      };
    }

    // --- SETUP GENERAL ROTATIONAL SWING ANIMATION TICK ---
    let statsLastTick = timeMilli();
    let frameCounter = 0;

    function renderLoop(milli: number) {
      frameCounter++;
      const duration = milli - statsLastTick;
      if (duration >= 1000) {
        setFps(Math.round((frameCounter * 1000) / duration));
        frameCounter = 0;
        statsLastTick = milli;

        // Extract raw WebGL stats
        if (rendererRef.current) {
          setDrawCalls(rendererRef.current.info.render.calls || 12);
          setTrianglesCount(rendererRef.current.info.render.triangles || 2400);
        }
      }

      // Tick our custom visualization animations
      customAnimationTick(milli);

      // Spin overall scene camera orbit slightly to appreciate depth
      visGroup.rotation.x = Math.sin(milli * 0.0001) * 0.05;

      renderer.render(scene, camera);
      animationFrameRef.current = requestAnimationFrame(renderLoop);
    }

    // Kick-off render loop
    animationFrameRef.current = requestAnimationFrame(renderLoop);

    // --- RESIZE OBSERVER ENGINE ---
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight || 450;
      rendererRef.current.setSize(w, h);
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
    };

    window.addEventListener('resize', handleResize);

    // --- CLEANUP ---
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
         cancelAnimationFrame(animationFrameRef.current);
      }
      
      // Complete memory disposal to guarantee no context leak
      visGroup.clear();
      scene.remove(visGroup);
      scene.clear();
      renderer.dispose();
      addLog(`Unmounted 3D visualization: ${selectedVis.toUpperCase()}`);
    };
  }, [selectedVis, addLog]);

  function timeMilli() {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
  }

  // Handle swapping viz targets
  const handleSelectViz = (viz: VisType) => {
    setSelectedVis(viz);
    addLog(`Requested visualization lock down: ${viz.toUpperCase()}`);
  };

  const handleCopySchema = () => {
    const rawSql = `CREATE TABLE partner_integrations (
  id UUID PRIMARY KEY,
  partner_name VARCHAR,
  api_key_id VARCHAR UNIQUE,
  webhook_url VARCHAR,
  revenue_share_percentage DECIMAL(4,2),
  status VARCHAR, -- active, suspended, inactive
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE api_calls (
  id UUID PRIMARY KEY,
  partner_id UUID REFERENCES partner_integrations,
  endpoint VARCHAR,
  method VARCHAR,
  status_code INT,
  latency_ms INT,
  created_at TIMESTAMP
);

CREATE TABLE partner_revenue (
  id UUID PRIMARY KEY,
  partner_id UUID REFERENCES partner_integrations,
  billing_period DATE,
  total_revenue DECIMAL(18,2),
  partner_share DECIMAL(18,2),
  transaction_count INT,
  created_at TIMESTAMP
);`;
    navigator.clipboard.writeText(rawSql);
    addLog('Copied PostgreSQL relational DDL schema definitions to clipboard');
  };

  const currentMetadata = visMetadataList.find(v => v.id === selectedVis)!;

  return (
    <div className="space-y-6" id="fincore-3d-operations-wrapper">
      
      {/* 3D Dashboard Header Ribbon */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 text-white overflow-hidden shadow-2xl relative">
        <div className="absolute right-0 top-0 w-[450px] opacity-10 blur-3xl pointer-events-none bg-gradient-to-l from-indigo-500 via-pink-400 to-transparent h-full"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 bg-indigo-600 rounded-lg text-white animate-pulse">
                <Sparkles className="w-4 h-4" />
              </span>
              <h2 className="text-xl font-bold tracking-tight font-sans text-white">FinCore 3D WebGL Operations Center</h2>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-400 font-mono px-2 py-0.5 rounded border border-indigo-500/20">THREE.JS r128 COMPLY</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Interact with real-time hardware-accelerated 3D components connected directly to platform transaction registers. Keep track of telemetry stats and scale thresholds on the fly.
            </p>
          </div>

          {/* Core Hardware Metrics Indicator */}
          <div className="grid grid-cols-3 gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center select-none font-mono min-w-[280px]">
            <div>
              <span className="text-[9px] uppercase text-slate-500 block">Render Pace</span>
              <span className={`text-base font-black ${fps >= 55 ? 'text-emerald-400' : 'text-amber-400'}`}>{fps} FPS</span>
            </div>
            <div className="border-l border-slate-800 border-r">
              <span className="text-[9px] uppercase text-slate-500 block">Draw Calls</span>
              <span className="text-base font-black text-indigo-400">{drawCalls} Calls</span>
            </div>
            <div>
              <span className="text-[9px] uppercase text-slate-500 block">Triangles</span>
              <span className="text-base font-black text-sky-400">{trianglesCount}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Sliders & Active Parameter Hub */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 flex flex-col justify-between space-y-6" id="viz-parameters-panel">
          <div className="space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-slate-500" />
                <span>Simulation Parameter Console</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Adjust sliders to stress-test geometries and particles dynamics in real time</p>
            </div>

            {/* Slider 1: Wallet Balance */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-sans">
                <span className="font-bold text-slate-500 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-500" />
                  <span>Interactive Balance Ledger</span>
                </span>
                <span className="font-mono font-bold text-slate-800 bg-slate-150 px-2 py-0.5 rounded text-[11px]">
                  ${balanceVal.toLocaleString()}
                </span>
              </div>
              <input 
                type="range" 
                min="10000" 
                max="250000" 
                step="5000"
                value={balanceVal}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setBalanceVal(val);
                  addLog(`Modified wallet simulation balance parameter to: $${val.toLocaleString()}`);
                }}
                className="w-full bg-slate-100 h-1 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-[9px] text-slate-400 font-mono block">Controls: Stack elevation scale in Wallet Balance model.</span>
            </div>

            {/* Slider 2: Transaction Volume TPS */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-sans">
                <span className="font-bold text-slate-500 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-emerald-500" />
                  <span>System TPS Throughput</span>
                </span>
                <span className="font-mono font-bold text-slate-800 bg-slate-150 px-2 py-0.5 rounded text-[11px]">
                  {tpsVal} TPS
                </span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="1000" 
                step="10"
                value={tpsVal}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setTpsVal(val);
                  addLog(`System active operational TPS rate updated: ${val} TPS`);
                }}
                className="w-full bg-slate-100 h-1 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-[9px] text-slate-400 font-mono block">Controls: Particle flow frequency and coin stack rotation speeds.</span>
            </div>

            {/* Slider 3: Credit IQ Score */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-sans">
                <span className="font-bold text-slate-500 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Stated CreditIQ Index</span>
                </span>
                <span className="font-mono font-bold text-slate-800 bg-slate-150 px-2 py-0.5 rounded text-[11px]">
                  {creditVal} Index
                </span>
              </div>
              <input 
                type="range" 
                min="300" 
                max="850" 
                step="5"
                value={creditVal}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setCreditVal(val);
                  addLog(`CreditIQ underwritten risk valuation recalculated: ${val} points`);
                }}
                className="w-full bg-slate-100 h-1 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-[9px] text-slate-400 font-mono block">Controls: Direct needle dial angles and milestone halo pulsing.</span>
            </div>

            {/* Slider 4: Economic Stress Test */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-sans">
                <span className="font-bold text-slate-500 flex items-center gap-1">
                  <Workflow className="w-3.5 h-3.5 text-pink-500" />
                  <span>Stress Test Bending coefficient</span>
                </span>
                <span className="font-mono font-bold text-pink-650 bg-pink-50 border border-pink-100 px-2 py-0.5 rounded text-[11px]">
                  {stressVal}% Stress Level
                </span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                step="5"
                value={stressVal}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setStressVal(val);
                  addLog(`Simulated stressed macroeconomic force applied: ${val}%`);
                }}
                className="w-full bg-slate-100 h-1 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-[9px] text-slate-400 font-mono block">Controls: High stress bends vectors & colors bubble charts.</span>
            </div>

            {/* Slider 5: Partners Count */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-sans">
                <span className="font-bold text-slate-500 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-sky-500" />
                  <span>Connected Subtenant Partners</span>
                </span>
                <span className="font-mono font-bold text-slate-800 bg-slate-150 px-2 py-0.5 rounded text-[11px]">
                  {partnerCount} Nodes
                </span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="24" 
                step="1"
                value={partnerCount}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setPartnerCount(val);
                  addLog(`Integrated partner network array allocated: ${val} active nodes`);
                }}
                className="w-full bg-slate-100 h-1 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-[9px] text-slate-400 font-mono block">Controls: Grid nodes count and hierarchical organization paths.</span>
            </div>

            {/* Slider 6: Invoices Aging Indicator */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-sans">
                <span className="font-bold text-slate-500 flex items-center gap-1">
                  <FolderOpen className="w-3.5 h-3.5 text-violet-500" />
                  <span>Avg Invoice Age Overdue</span>
                </span>
                <span className="font-mono font-bold text-slate-800 bg-slate-150 px-2 py-0.5 rounded text-[11px]">
                  {invoiceAgeDistribution}% over 90 Days
                </span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                step="5"
                value={invoiceAgeDistribution}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setInvoiceAgeDistribution(val);
                  addLog(`Adjusted invoice aging over 90 Days coefficient to: ${val}%`);
                }}
                className="w-full bg-slate-100 h-1 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-[9px] text-slate-400 font-mono block">Controls: Shift visual cubes among age containers in real-time.</span>
            </div>

            {/* Slider 7: Payroll Days Runway */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-sans">
                <span className="font-bold text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-teal-500" />
                  <span>Stated Payroll Runway (Days)</span>
                </span>
                <span className="font-mono font-bold text-slate-800 bg-slate-150 px-2 py-0.5 rounded text-[11px]">
                  {payrollDaysRunway} Days Limit
                </span>
              </div>
              <input 
                type="range" 
                min="3" 
                max="90" 
                step="1"
                value={payrollDaysRunway}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setPayrollDaysRunway(val);
                  addLog(`Cash ledger payroll availability runway updated: ${val} Days`);
                }}
                className="w-full bg-slate-100 h-1 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-[9px] text-slate-400 font-mono block">Controls: Transitions warning beacons color spectrum.</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/85 text-[10.5px] p-3.5 bg-slate-50 border border-slate-150 rounded-xl font-sans text-slate-500 leading-normal space-y-1">
            <span className="font-bold text-indigo-750 block flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>Integration Blueprint Schema DDL</span>
            </span>
            <p>
              Hardware-accelerated rendering models map directly to downstream custom schema specifications inside the postgres tables.
            </p>
            <button 
              onClick={handleCopySchema}
              className="text-[10px] font-black text-indigo-600 hover:text-indigo-850 cursor-pointer pt-1 hover:underline inline-flex items-center gap-1 uppercase"
            >
              <Copy className="w-3 h-3" />
              <span>Copy Relational Schema Specs</span>
            </button>
          </div>
        </div>

        {/* Right Section: The Main Interative WebGL Viewport Container */}
        <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden relative shadow-inner flex-1 flex flex-col min-h-[460px]">
            {/* Viewport Top HUD Overlay Info Panel */}
            <div className="absolute left-4 top-4 z-20 pointer-events-none select-none font-mono">
              <div className="bg-slate-950/80 backdrop-blur-md border border-slate-800 p-3 rounded-xl max-w-sm space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-white tracking-tight uppercase">RENDER DETECTOR: ACTIVE</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider block">Currently Rendering System</span>
                  <span className="text-xs font-semibold text-indigo-400">{currentMetadata.name}</span>
                </div>
                <p className="text-[9.5px] text-slate-400 leading-normal">
                  {currentMetadata.description}
                </p>
              </div>
            </div>

            {/* Viewport Floating Coordinates System Context */}
            <div className="absolute right-4 top-4 z-20 pointer-events-none select-none font-mono text-[9px] text-slate-500 text-right bg-slate-950/50 backdrop-blur-sm px-2.5 py-1.5 rounded-lg border border-slate-800/40">
              <div>GL_DEPTH_TEST: OK</div>
              <div>FRUSTUM_CULL: TRUE</div>
              <div>MATRIX_UNIFORMS: ACTIVE</div>
            </div>

            {/* Three.js Host Canvas */}
            <div ref={containerRef} className="w-full flex-1 min-h-[400px] h-full" id="threejs-rendering-target">
              <div className="w-full h-full flex items-center justify-center text-slate-500 font-mono text-xs">
                Spinning up WebGL contexts...
              </div>
            </div>

            {/* Bottom Telemetry System Log Console */}
            <div className="bg-slate-950 border-t border-slate-800 p-4 font-mono text-[10px] text-slate-400 flex items-start gap-3 h-28 overflow-hidden select-none">
              <div className="text-indigo-400 shrink-0 font-bold flex items-center gap-1 select-none">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                <span>TELEMETRY LOGS:</span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-1 leading-normal max-h-20 select-text" id="viewport-logs-cli">
                {logs.map((log, lIdx) => (
                  <div key={lIdx} className={`${lIdx === 0 ? 'text-teal-400 font-bold' : 'text-slate-400'}`}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Grid selector representing 15 separate system modules animations */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-4">
        <div className="border-b border-slate-100 pb-3 flex justify-between items-center text-xs">
          <div>
            <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest font-mono">Interactive WebGL Modules Library</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Select a module to hot-reload the underlying math engine and display geometries</p>
          </div>
          <span className="font-mono text-[10px] text-slate-400">15 Systems Available</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5" id="threjs-viz-items-grid">
          {visMetadataList.map((vis) => {
            const IconComponent = vis.icon;
            const isSelected = selectedVis === vis.id;

            return (
              <button
                key={vis.id}
                id={`vis-btn-${vis.id}`}
                onClick={() => handleSelectViz(vis.id)}
                className={`p-4 rounded-xl text-left border font-sans cursor-pointer transition-all duration-150 space-y-3 relative group flex flex-col justify-between h-[115px] ${
                  isSelected 
                    ? 'bg-slate-900 border-slate-900 text-white shadow-lg shadow-indigo-950/25 ring-2 ring-indigo-500/50' 
                    : 'bg-slate-50/50 hover:bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className={`p-1.5 rounded-lg shrink-0 ${isSelected ? 'bg-indigo-650 text-white' : 'bg-white border border-slate-200 text-slate-655'}`}>
                    <IconComponent className="w-3.5 h-3.5" />
                  </span>
                  <span className={`text-[8.5px] font-mono tracking-widest uppercase font-bold px-1.5 py-0.5 rounded ${
                    isSelected ? 'bg-white/10 text-indigo-200' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {vis.category}
                  </span>
                </div>

                <div>
                  <span className={`block text-[11px] font-bold leading-tight font-sans truncate ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                    {vis.name}
                  </span>
                  <span className="text-[9px] block text-slate-400 truncate font-mono">
                    click to render
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}

// Simple internal interface replacement to avoid missing imports
function ShieldUpIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z" />
      <path d="m14 12-2-2-2 2" />
      <path d="M12 14v-4" />
    </svg>
  );
}
