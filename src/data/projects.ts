export interface Project {
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  status: string;
  summary: string;
  problem: string;
  decisions: string[];
  architecture: string;
  stack: string[];
  features: string[];
  challenges: string;
  result: string;
  image: string;
  imageAlt: string;
  repo: string;
  live?: string;
}

export const projects: Project[] = [
  {
    slug: "breach",
    title: "BREACH",
    subtitle: "APS LABS · Experiment 001",
    category: "Systems",
    status: "Experiment",
    summary:
      "Peer-to-peer file transfer built around a physical gesture: pick a file, pair two devices, and throw it across screens over WebRTC.",
    problem:
      "Moving a file between two nearby devices usually means sending it through someone else's cloud server, opening a messaging thread with yourself, or living inside one operating system.",
    decisions: [
      "Keep payloads out of permanent server storage. Files stay in browser memory and stream chunk-by-chunk over a direct WebRTC data channel once two devices confirm a six-character or QR pairing.",
      "Give the transfer state physical weight. A Three.js liquid-mercury entity reacts to pointer sculpting, device tilt, or optional MediaPipe webcam hand gestures while signaling status cleanly.",
    ],
    architecture:
      "A TypeScript client pairs Three.js sculpture physics and optional @mediapipe/tasks-vision hand tracking with a Node WebSocket signaling server, STUN/TURN NAT traversal, and chunked WebRTC transport verified with per-file SHA-256 digests and mid-stream resume.",
    stack: [
      "TypeScript",
      "WebRTC",
      "Three.js",
      "MediaPipe",
      "WebSockets",
      "SHA-256",
    ],
    features: [
      "6-character & QR peer pairing",
      "Chunked P2P transfer with SHA-256 verification",
      "Three.js mercury sculpture (Sculpt / Fragment / Suspend)",
      "Optional webcam hand-gesture throw & mobile tilt input",
    ],
    challenges:
      "Handling symmetric NAT and mobile-data relays without dropping multi-file batches meant pairing WebSocket signaling with authenticated TURN relay support and deterministic mid-stream resume.",
    result:
      "Automated Node protocol/integrity tests and Playwright dual-session HTTPS browser tests run in the repository; live cross-device camera gesture calibration depends on hardware.",
    image: "/work/breach.webp",
    imageAlt:
      "BREACH interface showing the liquid-mercury WebGL sculpture, surface activity telemetry, and Sculpt/Fragment/Suspend controls.",
    repo: "https://github.com/abhinayhoon/aps-breach",
    live: "https://breach.abhinayps.me/",
  },
  {
    slug: "radiohai",
    title: "Radiohai",
    category: "Web",
    status: "Live",
    summary:
      "Three stations for three moods. A browser radio tuned between a barbershop, a night highway, and a ghazal evening.",
    problem:
      "Endless playlists ask you to pick a song before you feel a mood. Radiohai lowers the threshold to a single dial turn: pick a room, tune in, and listen.",
    decisions: [
      "Tie audio, visual atmosphere, and station label to one physical dial state so switching frequencies changes the entire scene together.",
      "Respect explicit playback rules on modern browsers: audio activates on direct user intent while time and seek controls stay synced to the underlying audio element.",
    ],
    architecture:
      "A JavaScript station map connects dial stops to track metadata, illustrated scenes, and a single persistent HTML Audio element managing track progression and seeking.",
    stack: ["JavaScript", "HTML Audio", "Web Audio", "CSS"],
    features: [
      "Three distinct stations (90.4 Saloon · 98.6 Truck · 104.8 Ghazals)",
      "Keyboard frequency tuning",
      "Track progression & scrubber seeking",
    ],
    challenges:
      "Keeping audio state transitions gapless while shifting full-bleed scene illustrations and maintaining accessible keyboard control across dial stops.",
    result:
      "Deployed and live in the browser at radiohai.abhinayps.me.",
    image: "/work/radiohai.webp",
    imageAlt:
      "Radiohai’s illuminated highway truck-stop interior, three-frequency dial, and audio scrubber.",
    repo: "https://github.com/abhinayhoon/radiohai",
    live: "https://radiohai.abhinayps.me/",
  },
  {
    slug: "signalcheck",
    title: "SignalCheck",
    category: "Data",
    status: "Published",
    summary:
      "A zero-dependency Python CLI that checks candidate CSV files against a reference contract before bad data reaches a model.",
    problem:
      "An inference script rarely crashes loudly when upstream data silently changes: strings slip into numeric columns, categories appear unseen, or null rates spike.",
    decisions: [
      "Derive column contracts directly from a trusted reference CSV so validation needs no handwritten YAML boilerplate for quick checks.",
      "Emit plain-text findings for humans and structured JSON for automated pipelines using only the Python standard library.",
    ],
    architecture:
      "A schema and distribution analyzer profiles reference columns (types, bounds, means, category sets, null ratios) and evaluates candidate datasets through a separate CLI runner.",
    stack: ["Python", "CSV", "JSON", "pytest"],
    features: [
      "Schema & type mismatch detection",
      "Out-of-range & mean-shift warnings",
      "Unseen category & distribution checks",
      "Machine-readable JSON CI output",
    ],
    challenges:
      "Distinguishing harmless sample variance from meaningful column drift without requiring heavy external numerical dependencies.",
    result:
      "Included example benchmark catches 6 drift warnings across 3 columns; repository test suite passes with pytest.",
    image: "/work/signalcheck.webp",
    imageAlt:
      "SignalCheck terminal output catching six drift warnings across breaks, focus_mode, and session_minutes.",
    repo: "https://github.com/abhinayhoon/signalcheck",
  },
  {
    slug: "displaceos",
    title: "DisplaceOS",
    category: "Systems",
    status: "Team prototype",
    summary:
      "A multi-role relief coordination workspace connecting camp needs, inventory allocation, and field deliveries with offline queueing.",
    problem:
      "During relief operations, camp leaders, coordinators, and field delivery teams operate on stale spreadsheets while connectivity drops in the field.",
    decisions: [
      "Separate role-specific views over one shared relational database so every team acts on live state without clutter.",
      "Buffer field updates locally when offline and flush queued mutations safely once connectivity returns.",
    ],
    architecture:
      "Built with Next.js, Prisma, and PostgreSQL linking camp requests, warehouse stock, and dispatch logs across role-scoped routes.",
    stack: ["TypeScript", "Next.js", "Prisma", "PostgreSQL"],
    features: [
      "Role-specific camp, coordinator & field views",
      "End-to-end request to dispatch tracking",
      "Offline mutation queue & sync",
    ],
    challenges:
      "Reconciling optimistic local field dispatches against shared PostgreSQL inventory allocations when network links drop mid-route.",
    result:
      "Public prototype live with sample scenarios. Built by a four-person team led by Rohini Srivastava alongside Abhinay Pratap Singh, Yashika Joshi, and Vedika Gupta.",
    image: "/work/displaceos.webp",
    imageAlt:
      "DisplaceOS disaster-relief coordination prototype overview screen.",
    repo: "https://github.com/abhinayhoon/DisplaceOS-GheeKhatam",
    live: "https://displaceosgheekhatam.vercel.app/",
  },
  {
    slug: "bloodline",
    title: "BloodLine",
    category: "Systems",
    status: "Course prototype",
    summary:
      "A self-contained C++ HTTP server and multi-role browser interface modelling blood donation camps, stock, and donor workflows.",
    problem:
      "Modelling real domain invariants, from eligibility windows to camp capacity and role permissions, requires enforcing business rules cleanly beneath the interface.",
    decisions: [
      "Enforce all domain rules inside C++ classes rather than delegating validation to client scripts.",
      "Persist records via atomic CSV swaps behind serialized server writes so the project runs standalone with zero database setup.",
    ],
    architecture:
      "A custom C++ HTTP server exposes JSON endpoints for donors, camp organisers, and administrators, backed by domain entities and atomic CSV persistence.",
    stack: ["C++", "REST", "JavaScript", "CMake"],
    features: [
      "Donor, organiser & administrator workspaces",
      "Camp registration & slot tracking",
      "Atomic CSV storage & export",
    ],
    challenges:
      "Preventing partial writes and race conditions across concurrent browser requests in a lightweight local C++ server.",
    result:
      "Compiles cleanly via CMake with 22 passing domain and workflow verification tests.",
    image: "/work/bloodline.webp",
    imageAlt:
      "BloodLine landing view for coordinating blood donation camps and hospital requests.",
    repo: "https://github.com/abhinayhoon/bloodline",
  },
  {
    slug: "python-roadmap",
    title: "Python Roadmap",
    category: "Web",
    status: "Published",
    summary:
      "A 30-lesson interactive path from first print statement to hands-on projects, searchable, self-contained, and stored locally.",
    problem:
      "Beginners drown in disconnected tutorials without knowing what builds on what or where they stopped yesterday.",
    decisions: [
      "Structure 30 lessons as collapsible modules with instant keyword search so learners jump straight to concepts without losing sequence context.",
      "Persist progress and copyable examples in browser storage with zero login friction.",
    ],
    architecture:
      "Static semantic HTML paired with modular CSS and lightweight JavaScript handlers managing search filtering, code copying, and progress persistence.",
    stack: ["HTML", "CSS", "JavaScript", "Web Storage"],
    features: [
      "30 sequential guided lessons",
      "Instant topic search",
      "One-click code copy & local progress tracking",
    ],
    challenges:
      "Keeping 30 rich code-filled lessons fast to scan, accessible by keyboard, and crisp across mobile screens without framework overhead.",
    result:
      "Published live with 30 lessons; integrated directly at /PythonRoadmap/.",
    image: "/work/python-roadmap.webp",
    imageAlt:
      "Python Roadmap interactive curriculum interface with lesson progress and code view.",
    repo: "https://github.com/abhinayhoon/PythonRoadmap",
    live: "/PythonRoadmap/",
  },
  {
    slug: "campuseats",
    title: "CampusEats",
    category: "Web",
    status: "In progress",
    summary:
      "A campus-focused food ordering platform connecting students with nearby restaurants and local food vendors outside mainstream delivery zones.",
    problem:
      "Students around college campuses often lack dedicated delivery coverage from major platforms, making local vendor discovery and ordering fragmented.",
    decisions: [
      "Design a mobile-first catalog and vendor menu interface tailored to high-frequency campus orders.",
      "Keep search, category filtering, and vendor browsing fast and lightweight with zero framework overhead.",
    ],
    architecture:
      "Responsive semantic HTML, modular CSS, and client-side JavaScript managing vendor listings, digital menus, and real-time search filtering.",
    stack: ["HTML", "CSS", "JavaScript", "Responsive Design"],
    features: [
      "Nearby campus food vendor directory",
      "Digital menu management",
      "Instant search and filtering",
      "Mobile-responsive campus UX",
    ],
    challenges:
      "Structuring vendor menus and discovery flows so students can compare nearby options quickly on mobile screens.",
    result:
      "Core discovery, filtering, and menu views built as an active campus web prototype.",
    image: "/work/campuseats.svg",
    imageAlt:
      "CampusEats preview card showing vendor discovery, digital menus, and campus search filters.",
    repo: "https://github.com/abhinayhoon",
  },
];
