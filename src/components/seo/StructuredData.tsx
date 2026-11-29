export default function StructuredData() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.thasz.dev/#website",
        "url": "https://www.thasz.dev",
        "name": "THASZ",
        "alternateName": "Selvananthan Thasmilan Portfolio",
        "description": "Portfolio of Selvananthan Thasmilan (THASZ) — Full-Stack Developer, AI Researcher & Hardware Specialist based in Sri Lanka.",
        "inLanguage": "en-US",
        "publisher": {
          "@id": "https://www.thasz.dev/#person",
        },
      },
      {
        "@type": "ProfilePage",
        "@id": "https://www.thasz.dev/#profilepage",
        "url": "https://www.thasz.dev",
        "name": "Selvananthan Thasmilan (THASZ) — Portfolio",
        "isPartOf": {
          "@id": "https://www.thasz.dev/#website",
        },
        "about": {
          "@id": "https://www.thasz.dev/#person",
        },
        "mainEntity": {
          "@id": "https://www.thasz.dev/#person",
        },
      },
      {
        "@type": "Person",
        "@id": "https://www.thasz.dev/#person",
        "name": "Selvananthan Thasmilan",
        "alternateName": ["Thasmilan", "THASZ", "TheThas", "TheThas007"],
        "url": "https://www.thasz.dev",
        "image": "https://www.thasz.dev/hero-person.png",
        "jobTitle": "Full-Stack Developer & AI Specialist",
        "description": "Full-Stack Developer, AI Automation Researcher, and Hardware Specialist creating high-performance web applications, intelligent systems, and bespoke digital experiences.",
        "email": "mailto:thasmilan0@gmail.com",
        "telephone": "+94764847081",
        "nationality": {
          "@type": "Country",
          "name": "Sri Lanka",
        },
        "address": {
          "@type": "PostalAddress",
          "addressCountry": "LK",
        },
        "sameAs": [
          "https://github.com/TheThas007",
          "https://www.linkedin.com/in/selvananthan-thasmilan-41455b352/",
          "https://www.instagram.com/the.thasz/",
          "https://wa.me/94764847081",
        ],
        "knowsAbout": [
          "Full-Stack Web Development",
          "Next.js",
          "React",
          "TypeScript",
          "Tailwind CSS",
          "Artificial Intelligence",
          "Robotics & Embedded C++",
          "IoT Systems",
          "Cybersecurity & Ethical Hacking",
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

