// Everything personal on the profile lives here. Edit this file, push, and the
// workflow rebuilds every SVG in /profile.

export default {
  login: "MohamedSaber55",
  // Big pixel name in the header (A-Z, 0-9, space, dash, dot).
  pixelName: "SABER",
  tagline: "Software developer · Co-founder & CEO, Apex Software",
  location: "Cairo, Egypt",
  // Part of the avatar to pixelate (fractions of its width). Delete to use the whole photo.
  portraitCrop: { x: 0.14, y: 0.0, size: 0.72 },

  // `git log --graph` section, newest first.
  about: [
    { date: "Now", message: "building Engosoft's new headless website with Next.js", head: true },
    { date: "Jul 2025", message: "co-founded Apex Software and lead it as CEO" },
    { date: "May 2025", message: "software developer at Engosoft, custom Odoo modules" },
    { date: "", message: "inherit and extend Odoo modules for what the company needs" },
    { date: "Aug 2024", message: "front-end developer at Nasser Pharmacy" },
    { date: "Jan 2024", message: "first front-end role at AITech" },
    { date: "Jul 2023", message: "finished the ITI front-end development diploma" },
    { date: "Aug 2022", message: "started the Route Academy full-stack diploma" },
    { date: "", message: "init: B.Sc., Beni-Suef University" },
  ],

  // Selected projects, each drawn as its own clickable row.
  projects: [
    {
      slug: "cycle",
      name: "cycle",
      description: "Real-time encrypted chat with stories, mobile app and admin",
      stack: "React · Node.js · Socket.IO",
      url: "https://www.mohamed-saber.com/en/projects/cycle-realtime-chat-platform",
    },
    {
      slug: "afia",
      name: "afia",
      description: "Arabic medical publishing site with an editorial studio",
      stack: "Next.js · NestJS · GraphQL",
      url: "https://www.mohamed-saber.com/en/projects/afia-medical-publishing-platform",
    },
    {
      slug: "kidentials",
      name: "kidentials",
      description: "Multi-vendor kids' marketplace with vendor dashboards",
      stack: "Next.js · TypeScript · Paymob",
      url: "https://www.mohamed-saber.com/en/projects/kidentials-multi-vendor-marketplace",
    },
    {
      slug: "vision-roya",
      name: "vision-roya",
      description: "Scroll-driven 3D website on a custom WordPress theme",
      stack: "WordPress · Three.js · WebGL",
      url: "https://www.mohamed-saber.com/en/projects/vision-roya-fire-safety-3d-wordpress-theme",
    },
  ],
};
