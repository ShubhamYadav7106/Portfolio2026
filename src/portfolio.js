// --- 🎨 Site Styling ---

const colors = {
    buttonColor: "#4305ba",
    LinkHighlightColor: "#4305ba"
}

// Transitions
const transitions = {
    active: true, // activate scroll reveals in the sections after the hero
    showOnce: true, // transition only once
    thresholdOption: 0.2 // indicates at what percentage of the sections visibility the transition should start
}

// Splash Screen
const splashScreen = true // animate the navbar monogram on startup

export const heroClasses = {
    section: 'min-h-[60vh] w-full flex justify-center mb-6 md:mb-10 lg:mb-20',
    layout: 'flex items-center space-x-0 space-y-7 md:space-y-0 md:space-x-7 flex-col md:flex-row m-auto',
    portrait: 'w-64 h-64 md:w-72 md:h-72 lg:w-96 lg:h-96 object-cover rounded-tl-[100px] rounded-tr-[30px] rounded-br-[100px] rounded-bl-[30px] shadow-md',
    copy: 'flex min-w-0 flex-col gap-2',
    intro: 'text-lg lg:text-xl',
    name: 'text-3xl lg:text-5xl font-bold leading-tight',
    role: 'text-lg lg:text-xl font-semibold text-button-color dark:text-violet-400',
    message: 'mt-1 text-sm lg:text-base leading-relaxed text-slate-600 dark:text-slate-300',
    experience: 'mt-2 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300',
    actions: 'mt-3 flex flex-wrap gap-3',
    primaryAction: 'inline-flex min-h-[44px] items-center rounded-lg border border-button-color bg-button-color px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800',
    secondaryAction: 'inline-flex min-h-[44px] items-center rounded-lg border border-button-color px-4 py-2 text-sm font-semibold text-button-color hover:bg-violet-50 dark:border-violet-400 dark:text-violet-300 dark:hover:bg-violet-950',
}

// --- 👋 Greeting Section ---
const education = {
    field: "Computer Science Engineering"
}

const greeting = {
    intro: "Hello 👋, my name is",
    name: "Shubham Yadav",
    role: "Full Stack Developer",
    message: "I build modern web applications and intelligent digital experiences with a focus on performance, security, and user experience.",
    experience: "6 months of industry experience",
    basedLocation: "India",
    resumeLink: "https://drive.google.com/file/d/1OTSH-yEkgKndaQtknpWKdsMSabMlAo4y/view?usp=sharing", // recommended: google drive file share link (change to "anyone on the internet can view")
    logo: {
        link: "images/initials.png", // use relative path from  parent directory -> ex: images/image.ext
        custom: true // takes precedence over image logo and allows for custom HTML logo (./components/Navbar.vue)
    },
    portraitLink: 'images/recentportrait.jpeg'
}

const socialMediaLinks = {
    github: "https://github.com/ShubhamYadav7106",
    linkedin: "https://www.linkedin.com/in/shubham-yadav-55452028b",
    medium: "",
    stackoverflow: "",
    xtwitter: ""
} // to add any additional social media links check out the README.md or src/icons.js file

// --- 😎 About Section ---
export const skillGroups = {
    'AI & GenAI': ['Generative AI', 'LLM Integration', 'Prompt Engineering', 'AI Guardrails', 'Response Streaming', 'Knowledge Grounding'],
    'Languages & Frontend': ['JavaScript', 'TypeScript', 'Python', 'React', 'Tailwind CSS', 'Redux Toolkit'],
    'Backend & Database': ['Node.js', 'REST APIs', 'MongoDB'],
}

const about = {
    autobiography: [
        "I'm a developer who enjoys turning ideas into practical digital solutions. My interests include full-stack development, artificial intelligence, and exploring emerging technologies. I enjoy experimenting with new tools, building meaningful projects, and continuously improving my technical skills through hands-on experience."
    ], // Separated items are paragraphs
    techStack: [
        "JavaScript",
        "TypeScript",
        "React",
        "Node.js",
        "Tailwind",
        "REST APIs",
        "GitHub",
        "Codex",
        "Express.js",
        "MongoDB"
    ],
    photo1Link: "images/portrait1.jpeg",
    photo2Link: "images/portrait2.jpeg",
    photo3Link: "images/portrait3.jpeg"
}

// --- 🛡️ Experience Section ---

const experiences = [
  {
    position: "Full Stack Developer",
    company: {
      name: "Indux Technology",
      link: "https://induxtechnology.com/"
    },
    duration: "Jan 2026 - Apr 2026",
    content: [
      {
        sectionHeader: "",
        bulletPoints: [
          "Developed and enhanced a role-based CRM platform using React.js and TypeScript for managing customers, employees, inventory, quotations, invoices, and sales.",
          "Built responsive UI components, dashboards, KPI cards, and customer workflows while improving overall application usability.",
          "Implemented quotation and invoice features including discounts, GST calculations, PDF generation, and resend functionality.",
          "Integrated APIs and contributed to backend workflows using Node.js, Express.js, MongoDB, and GraphQL."
        ]
      }
    ],
    hashtags: [
      "React.js",
      "TypeScript",
      "JavaScript",
      "Node.js",
      "Express.js",
      "MongoDB",
      "GraphQL",
      "Tailwind CSS",
      "Codex",
      "Cursor AI",
      "Claude AI",
      "Git/Github"
    ]
  },

  {
    position: "React.js Developer",
    company: {
      name: "The Entrepreneurship Network",
      link: "https://www.entrepreneurshipnetwork.net/#home"
    },
    duration: "July 2025 - October 2025",
    content: [
      {
        sectionHeader: "",
        bulletPoints: [
          "Developed responsive web applications and reusable UI components using React.js and TypeScript.",
          "Worked on both frontend and basic backend tasks, integrating APIs and implementing application features.",
          "Collaborated with the development team to debug issues, improve existing features, and optimize application performance."
        ]
      }, 
    ],
    hashtags: [
      "React.js",
      "TypeScript",
      "JavaScript",
      "HTML",
      "CSS",
      "Tailwind CSS",
      "Codex",
      "Cursor AI",
      "Claude AI"
    ]
  }
];

// --- 💻 Work Section ---
const works = [
    {
        projectName: "Customer Relationship Management (CRM)",
  yearCompleted: "2026",
  description:
    "Developed a role-based CRM platform with customer, employee, inventory, quotation, invoice, sales, and dashboard modules. Built responsive UI, integrated APIs, and implemented features like GST calculations, discounts, PDF generation, and role-based access.",
  techStack:
    "React.js, TypeScript, Node.js, Express.js, MongoDB, GraphQL, Tailwind CSS",
        // links: [
        //     {
        //         label: "",
        //         type: "git",
        //         url: ""
        //     },
        // ],
        imageLinks: [
          "images/las_dashboard_pic.png",
          "images/crm-rep.png"
        ],
        alignLeft: false
    },
    {
        projectName: "S.Y. AI — Beyond the Portfolio",
        yearCompleted: "2026",
        description:
            "Developed a dual-mode AI portfolio assistant that provides contextual, knowledge-grounded responses about my skills, projects, and professional experience. Implemented LLM integration, verified knowledge retrieval, response streaming, conversation context management, automatic account fallback, and API rate limiting.",
        techStack:
            "Vue.js, JavaScript, Tailwind CSS, Groq API, Node.js, Cloudflare Workers, Cloudflare KV, LLM Integration.",
        imageLinks: [
            "images/sy-ai-brand.svg",
            "images/sy-ai-showcase.webp"
        ],
        alignLeft: true
    },
    {
       projectName: "Neuro TEN",
  yearCompleted: "2025",
  description:
    "Contributed to the frontend development of an AI-powered business operations platform. Built responsive landing page sections, interactive UI components, and smooth animations using Framer Motion.",
  techStack:
    "React.js, JavaScript, Tailwind CSS, Framer Motion",
        // links: [
        //     {
        //         label: "",
        //         type: "external",
        //         url: ""
        //     }
        // ],
        imageLinks: [
          "images/eduvaultai_dash_pic.png",
         "images/tenImg.png"
        ],
        alignLeft: false
    },
    {
   projectName: "React.js & Firebase E-Commerce Platform",
  yearCompleted: "2025",
  description:
    "Developed a responsive e-commerce web application with product listings, search, cart management, and secure user authentication. Built an interactive UI with Tailwind CSS, with AI-assisted workflows for debugging, testing, and feature development.",
  techStack:
    "React.js, Redux, Context API, Firebase, Tailwind CSS",
        links: [
            {
                label: "",
                type: "git",
                url: "https://github.com/ShubhamYadav7106/E-Commerce-web"
            },
            {
                label: "",
                type: "external",
                url: "https://skyecommerceweb.netlify.app/"
            }
        ],
        imageLinks: [
          "images/webdevportfolio_pic.png",
          "images/admin-ecom.png"
        ],
        alignLeft: true
    },
   
]

const archiveLink = "https://github.com/ShubhamYadav7106?tab=repositories"

// --- 📭 Contact Section ---
// 2 Options available - Choose 1
const contact = {
    externalLink: {
        shortTitle: "Get in Touch",
        note: [
            "Reach out if you have any questions or want to collaborate on a project.",
        ], // paragraph breaks will be entered after each item,
        link: {
            email: "shubhamyadav98372@gmail.com", // email takes precedance
            // other: "https://forms"
        },
        responseTimeMessage: ""
    },
    formEmbedLink: "" // inclusion of this link will take precedance
}

export default {
    colors,
    transitions,
    splashScreen,
    greeting,
    socialMediaLinks,
    about,
    education,
    experiences,
    works,
    archiveLink,
    contact
}
