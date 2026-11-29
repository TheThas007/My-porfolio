export const SERVICES_CONTACT_MAP: Record<string, string> = {
  "web-dev": "Web & App",
  "ai-automation": "AI & Automation",
  "graphic-design": "Branding & Design",
  "video-editing": "Video Editing",
  "social-media": "Social Media",
  "robotics-hardware": "Robotics & IoT",
  "pc-building": "PC Building",
  "robotic-projects": "Robotics & IoT",
};

export function getContactServiceOption(serviceIdOrTitle: string): string {
  if (SERVICES_CONTACT_MAP[serviceIdOrTitle]) {
    return SERVICES_CONTACT_MAP[serviceIdOrTitle];
  }
  const s = serviceIdOrTitle.toLowerCase();
  if (s.includes("pc") || s.includes("building") || s.includes("setup")) return "PC Building";
  if (s.includes("ai") || s.includes("automation")) return "AI & Automation";
  if (s.includes("graphic") || s.includes("brand") || s.includes("design")) return "Branding & Design";
  if (s.includes("video") || s.includes("motion") || s.includes("edit")) return "Video Editing";
  if (s.includes("social") || s.includes("marketing")) return "Social Media";
  if (s.includes("robot") || s.includes("hardware") || s.includes("smart") || s.includes("iot")) return "Robotics & IoT";
  if (s.includes("web") || s.includes("app")) return "Web & App";
  return "Other";
}

