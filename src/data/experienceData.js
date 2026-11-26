export const EXPERIENCE_SECTIONS = [
  {
    id: "hero",
    name: "Hero",
    number: "01",
    telemetry: "// 01.05 // GENESIS NEXUS",
    headlineLine1: "CINEMATIC VISION",
    headlineLine2: "SPATIAL REALITY",
    headline: "Cinematic Vision Meets Spatial Reality.",
    align: "left",
    description: "The Velora Studios fuses high-production brand storytelling, procedural VFX, and cutting-edge AI creative pipelines. Journey through our interactive visual dimension.",
    metrics: [
      { label: "VFX RESOLUTION", value: "8K SPATIAL" },
      { label: "PIPELINE", value: "AI + CINEMA" }
    ],
    primaryAction: { label: "EXPLORE DIMENSION →", target: "topology" },
    secondaryAction: { label: "BOOK STUDIO SESSION", modal: true }
  },
  {
    id: "topology",
    name: "Topology",
    number: "02",
    telemetry: "// 02.05 // VOXEL TOPOLOGY",
    headlineLine1: "PROCEDURAL",
    headlineLine2: "FORMATIONS",
    headline: "Procedural Formations Engineered for Impact.",
    align: "right",
    description: "Every frame is sculpted from mathematical harmony. We build instanced volumetric scenes, bespoke motion identities, and dynamic CGI environments that command audience attention.",
    metrics: [
      { label: "INSTANCED ASSETS", value: "1,200+ NODES" },
      { label: "FRAME CADENCE", value: "60 FPS SMOOTH" }
    ],
    primaryAction: { label: "TRAVERSE PIPELINES →", target: "technology" },
    secondaryAction: { label: "EXPLORE CAPABILITIES", modal: true }
  },
  {
    id: "technology",
    name: "Technology",
    number: "03",
    telemetry: "// 03.05 // NEURAL SYNTHESIS",
    headlineLine1: "NEURAL VIDEO",
    headlineLine2: "GENERATION",
    headline: "Neural Video Generation & High-Speed Synthesis.",
    align: "left",
    description: "Accelerate campaign cycles from weeks to days. Our hybrid AI generation engine bridges photorealistic footage, complex 3D simulations, and dynamic soundscapes seamlessly.",
    metrics: [
      { label: "SYNTHESIS LATENCY", value: "SUB-SECOND" },
      { label: "COLOR FIDELITY", value: "ACES FILMIC" }
    ],
    primaryAction: { label: "INSPECT ARCHITECTURE →", target: "utility" },
    secondaryAction: { label: "REQUEST TECHNICAL BRIEF", modal: true }
  },
  {
    id: "utility",
    name: "Utility",
    number: "04",
    telemetry: "// 04.05 // BROADCAST COMPUTE",
    headlineLine1: "GLOBAL SCALE",
    headlineLine2: "DISTRIBUTION",
    headline: "Global Broadcast Scale & Campaign Distribution.",
    align: "right",
    description: "From luxury brand films and tech product reveals to viral social media franchises, our content scales across international streaming platforms, social ecosystems, and stadium screens.",
    metrics: [
      { label: "AUDIENCE REACH", value: "25M+ VIEWS" },
      { label: "CLIENT RETENTION", value: "98.4%" }
    ],
    primaryAction: { label: "LAUNCH PORTAL →", target: "launch" },
    secondaryAction: { label: "REVIEW CASE STUDIES", modal: true }
  },
  {
    id: "launch",
    name: "Launch",
    number: "05",
    telemetry: "> TRANSMISSION READY // 05 · PRODUCTION LAUNCH",
    headlineLine1: "Your Vision. Our",
    headlineLine2: "Dimension. Ready to Film?",
    headlineAccent: "Ready to Film?",
    headline: "Your Vision. Our Dimension. Ready to Film?",
    align: "left",
    description: "Partner with our directors, VFX artists, and AI engineers to craft your brand's next definitive visual masterpiece. Step through the portal.",
    metrics: [
      { label: "STUDIO STATUS", value: "BRIEFS OPEN" },
      { label: "LOCATION", value: "GLOBAL HYBRID" },
      { label: "TURNAROUND", value: "RAPID DEPLOY" }
    ],
    primaryAction: { label: "✦ Start a Project", modal: true },
    secondaryAction: { label: "Schedule Studio Call →", modal: true }
  }
];

export const CAMERA_SPLINE_CONFIG = {
  // 5 key waypoint nodes along the flight path coordinating with alternating card placements
  positions: [
    [8, 12, 42],      // Sec 01 Hero: High vantage framing portal and voxels to the right (Card Left)
    [16, 7, 20],      // Sec 02 Topology: Camera on the right looking left at voxel cluster (Card Right)
    [-14, 5, 2],      // Sec 03 Technology: Camera on the left entering conduit ribbon tunnel (Card Left)
    [14, 8, -20],     // Sec 04 Utility: Camera on the right looking at central crystalline neural lattice (Card Right)
    [-1.6, 3.8, -32]  // Sec 05 Launch: Framed corridor framing concentric arches and vanishing core into right field
  ],
  lookAts: [
    [-2, 3, 10],      // Sec 01: Looking slightly down and left towards central nexus
    [-10, 6, 16],     // Sec 02: Looking across at voxel formations
    [6, 4, -14],      // Sec 03: Looking along the conduit curve into the tunnel
    [-4, 7, -28],     // Sec 04: Looking up at crystalline neural lattice
    [2.2, 3.8, -90]   // Sec 05: Looking through the concentric portal arches into the core
  ]
};
