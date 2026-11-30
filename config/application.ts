export const application = {
  demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  prototypeNotice: "Demonstration prototype — Not an official Bluethink verification service.",
  knownDemoId: "BT-DEMO-2026-8K4M-7X2P-9R5D",
  upload: { pdfMaxBytes: 10 * 1024 * 1024, qrImageMaxBytes: 5 * 1024 * 1024 },
  publicRateLimit: { requests: 12, windowSeconds: 60 },
} as const;
