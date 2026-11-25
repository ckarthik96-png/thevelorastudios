export const EXPERIENCE_SECTIONS = [
  {
    id: "hero",
    number: "01",
    telemetry: "STUDIO PROTOCOL // 01 · DIMENSION NEXUS",
    headline: "Where Cinematic Vision Meets Spatial Intelligence.",
    description: "The Velora Studios fuses high-production brand storytelling, procedural VFX, and cutting-edge AI creative pipelines. Journey through our interactive visual dimension.",
    metrics: [
      { label: "VFX RESOLUTION", value: "8K SPATIAL" },
      { label: "PIPELINE", value: "AI + CINEMA" },
      { label: "GLOBAL MARKETS", value: "DUBAI · SAUDI · TORONTO · BLR" }
    ],
    primaryAction: { label: "Initialize Journey", target: "topology" },
    secondaryAction: { label: "Book Studio Session", modal: true }
  },
  {
    id: "topology",
    number: "02",
    telemetry: "SYSTEM ARCHITECTURE // 02 · MODULAR VFX FORMATIONS",
    headline: "Procedural Formations Engineered for Impact.",
    description: "Every frame is sculpted from mathematical harmony. We build instanced volumetric scenes, bespoke motion identities, and dynamic CGI environments that command audience attention.",
    metrics: [
      { label: "INSTANCED ASSETS", value: "1,200+ NODES" },
      { label: "RENDER ENGINE", value: "GPU ACCELERATED" },
      { label: "FRAME CADENCE", value: "60 FPS SMOOTH" }
    ],
    primaryAction: { label: "Traverse Pipelines", target: "technology" },
    secondaryAction: { label: "Explore Capabilities", modal: true }
  },
  {
    id: "technology",
    number: "03",
    telemetry: "NEURAL ENGINE // 03 · PULSATING DATA CONDUITS",
    headline: "Neural Video Generation & High-Speed Synthesis.",
    description: "Accelerate campaign cycles from weeks to days. Our hybrid AI generation engine bridges photorealistic footage, complex 3D simulations, and dynamic soundscapes seamlessly.",
    metrics: [
      { label: "SYNTHESIS LATENCY", value: "SUB-SECOND" },
      { label: "MODEL ARCHITECTURE", value: "MULTIMODAL" },
      { label: "COLOR FIDELITY", value: "ACES FILMIC" }
    ],
    primaryAction: { label: "Inspect Portals", target: "utility" },
    secondaryAction: { label: "Request Technical Brief", modal: true }
  },
  {
    id: "utility",
    number: "04",
    telemetry: "GLOBAL DELIVERY // 04 · ARCHITECTURAL MONOLITHS",
    headline: "Global Broadcast Scale & Campaign Distribution.",
    description: "From luxury brand films and tech product reveals to viral social media franchises, our content scales across international streaming platforms, social ecosystems, and stadium screens.",
    metrics: [
      { label: "AUDIENCE REACH", value: "25M+ VIEWS" },
      { label: "CLIENT RETENTION", value: "98.4%" },
      { label: "ON-TIME DELIVERY", value: "100%" }
    ],
    primaryAction: { label: "Launch Portal", target: "launch" },
    secondaryAction: { label: "Review Case Studies", modal: true }
  },
  {
    id: "launch",
    number: "05",
    telemetry: "TRANSMISSION READY // 05 · PRODUCTION LAUNCH",
    headline: "Your Vision. Our Dimension. Ready to Film?",
    description: "Partner with our directors, VFX artists, and AI engineers to craft your brand's next definitive visual masterpiece. Step through the portal.",
    metrics: [
      { label: "STUDIO STATUS", value: "BRIEFS OPEN" },
      { label: "LOCATION", value: "GLOBAL HYBRID" },
      { label: "TURNAROUND", value: "RAPID DEPLOY" }
    ],
    primaryAction: { label: "Start a Project", modal: true },
    secondaryAction: { label: "Schedule Studio Call", modal: true }
  }
];

export const CAMERA_SPLINE_CONFIG = {
  // 5 key waypoint nodes along the flight path
  positions: [
    [0, 14, 45],     // Hero: High vantage point overlooking the glowing nexus
    [-18, 9, 24],    // Topology: Angled close sweep past voxel formations
    [14, 5, -5],     // Technology: Inside the conduit ribbon tunnel
    [-6, 6, -18],    // Utility: Ascending past architectural monoliths
    [0, 3.8, -32]    // Launch: Ground-level cinematic view of portal arches and monolith corridor
  ],
  lookAts: [
    [0, 4, 15],      // Looking at the central nexus
    [-6, 6, 8],      // Looking at the voxel cluster
    [4, 4, -18],     // Looking along the conduit curve
    [0, 4, -45],     // Looking toward the glowing monolith arches
    [0, 3.8, -90]    // Looking straight through the concentric portal rings into the core
  ]
};
