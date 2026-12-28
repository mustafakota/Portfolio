export const featuredProjects = [
  {
    id: 'diamond-fibre',
    // Quilting stitches, in the brand's copper
    strand: { shape: 'quilt', tint: '#b57a5c', tab: '#d4532a' },
    title: 'Diamond Fibre',
    role: 'Brand Website Design & Development',
    image: '/shots/diamond-fibre-home.webp',
    image1: '/shots/diamond-fibre-products.webp',
    image2: '/shots/diamond-fibre-craft.webp',
    short: 'A website for a mattress and bedding maker, for families and bulk buyers.',
    desc: 'Brand website design and development for a bedding and mattress manufacturer, bridging retail discovery with direct B2B wholesale supply.',
    tags: ['Brand Website', 'UI/UX Design', 'Web Development', 'B2B & Retail'],
    intro: 'Diamond Fibre is a family-owned bedding and mattress manufacturer established in Ratlam, Madhya Pradesh, producing cotton gaddas, boxed-edge mattresses, fiber pillows, winter razais, and mink blankets. The website was designed and built to showcase the brand’s four core manufacturing categories and create a clear inquiry path for retail customers and bulk resellers.',
    goal: 'Design and build a responsive, brand-aligned web experience that presents authentic factory-made bedding products, highlights genuine craftsmanship details, and facilitates streamlined customer and wholesale communication.',
    conclusion: 'Delivered a structured digital storefront and product catalog with dedicated category overviews and direct inquiry flows, elevating the brand’s market presence and customer reach.',
    link: 'https://diamondfibre.shop',
    device: 'desktop',
    windowUrl: 'diamondfibre.shop',
    composition: {
      primary: {
        image: '/shots/diamond-fibre-home.webp',
        url: 'diamondfibre.shop',
        isSecure: true,
        alt: 'Diamond Fibre Homepage & Hero Interface'
      },
      secondary: {
        image: '/shots/diamond-fibre-craft.webp',
        url: 'About & Craft',
        isSecure: false,
        alt: 'Diamond Fibre Brand Story & Craftsmanship'
      }
    }
  },
  {
    id: 'aluxsystem',
    // An aluminium window frame
    strand: { shape: 'window', tint: '#a4abb3', tab: '#3fdc3a' },
    title: 'ALUXSYSTEM',
    role: 'Product Design & Architecture',
    image: '/shots/aluxsystem-dashboard.webp',
    image1: '/shots/aluxsystem-analytics.webp',
    image2: '/shots/aluxsystem-detail.webp',
    short: 'A live SaaS ERP for people who make aluminium windows and doors.',
    desc: 'An independent SaaS ERP platform designed and built for aluminium window and door fabricators to streamline workflow, site tracking, and quotations.',
    tags: ['SaaS ERP', 'UI/UX Design', 'Product Architecture', 'Web Application'],
    intro: 'ALUXSYSTEM was developed to solve real-world operational challenges in aluminium fabrication. Rather than stopping at UI mockups, the project encompassed end-to-end product thinking, user workflows, quote pipelines, and active site management.',
    goal: 'Demonstrate the ability to design an enterprise product and understand the real mechanics required to build it: Idea → Understand the workflow → Product structure → UX/UI → Development → Testing → Iteration → Working product.',
    conclusion: 'Built as a working software system solving genuine operational bottlenecks for fabricators, demonstrating complete product design lifecycle execution.',
    link: 'https://app.aluxsystem.in',
    device: 'desktop',
    windowUrl: 'app.aluxsystem.in',
    composition: {
      primary: {
        image: '/shots/aluxsystem-dashboard.webp',
        url: 'app.aluxsystem.in',
        isSecure: true,
        alt: 'ALUXSYSTEM Operational SaaS Dashboard'
      },
      secondary: {
        image: '/shots/aluxsystem-analytics.webp',
        url: 'Analytics & Pipeline',
        isSecure: false,
        alt: 'ALUXSYSTEM Analytics & Follow-up Pipelines'
      }
    }
  },
  {
    id: 'dayora',
    // The app changes its tone, so the page can too. Labels are the app's own.
    moods: [
      {
        id: 'evening',
        label: 'Evening',
        strand: { shape: 'evening', tint: '#3fa8a4', tab: '#e2c25c' },
        primary: { image: '/shots/dayora-tasks.webp', alt: 'Dayora task list in its calm evening mood' },
        secondary: {
          image: '/shots/dayora-evening-says.webp',
          url: 'What it tells you',
          alt: 'Dayora says: You’re doing well. Focus on the next item.'
        }
      },
      {
        id: 'panic',
        label: 'Late Night Panic',
        strand: { shape: 'panic', tint: '#e2413a', tab: '#ff8f1f' },
        primary: { image: '/shots/dayora-detail.webp', alt: 'Dayora task list in its Late Night Panic mood' },
        secondary: {
          image: '/shots/dayora-panic-says.webp',
          alt: 'Dayora says: It’s late. You’re pretending to be productive. Go to sleep.'
        }
      }
    ],
    title: 'Dayora',
    role: 'Productivity Web App',
    image: '/shots/dayora-tasks.webp',
    image1: '/shots/dayora-analytics.webp',
    image2: '/shots/dayora-detail.webp',
    short: 'A to-do app concept that is honest about how your day is really going.',
    desc: 'A behavior-driven productivity app concept in Figma, designed to improve daily focus and task execution through emotional accountability and adaptive feedback.',
    tags: ['Web App', 'Figma', 'User Research'],
    intro: 'Dayora is a behavior-driven productivity web app designed to address procrastination by focusing on emotional and visual accountability rather than traditional neutral to-do lists. The product adapts its tone, feedback, and UI states based on user behavior, productivity levels, and time of day, creating a more honest and responsive productivity experience.',
    goal: 'The goal of Dayora was to explore how behavioral UX and emotional design can influence task completion and self-discipline. Instead of reminding users what to do, the system aims to react to how users actually perform, encouraging realistic time estimation, reducing passive procrastination, and creating awareness through adaptive feedback and visual cues.',
    conclusion: 'Dayora demonstrates how design, psychology, and systems thinking can work together to influence real user behavior. Through adaptive feedback mechanisms and visual accountability, the project explores how interface tone and time perception can foster greater daily focus and self-discipline during testing. This case study reflects my approach to designing products that are not only usable, but behaviorally effective and emotionally intentional.',
    link: 'https://drive.google.com/file/d/1gZdq8Dm-iA4WViVPK25bKnsp2vM4wLqi/view?usp=sharing',
    device: 'desktop',
    windowUrl: 'Dayora Web App',
    composition: {
      primary: {
        image: '/shots/dayora-tasks.webp',
        url: 'Dayora Web App',
        isSecure: true,
        alt: 'Dayora Behavior-Driven Productivity Task Workspace'
      },
      secondary: {
        image: '/shots/dayora-analytics.webp',
        url: 'Analytics & Reports',
        isSecure: false,
        alt: 'Dayora Habit Analytics & Report Dashboard'
      }
    }
  }
]

export const archiveProjects = [
  {
    id: 'unroll',
    title: 'Unroll',
    role: 'Subscription Management',
    image: '/shots/unroll-1.webp',
    image1: '/shots/unroll-2.webp',
    image2: '/shots/unroll-3.webp',
    desc: 'Designed a subscription tracking app using user research (50+ users) and Figma based prototyping.',
    tags: ['Mobile UI', 'Prototyping', 'Usability Testing'],
    intro: 'With the rapid growth of digital services, users today manage multiple subscriptions across entertainment, productivity, fitness, and education platforms. While these services add convenience, they often lead to forgotten trials, unnoticed renewals, and recurring charges that users struggle to track. Unroll is a subscription-tracking app concept designed to help users gain clarity, reduce financial leaks, and feel more in control of their recurring expenses through a simple, mindful, and user-centric experience.',
    goal: 'The goal of Unroll was to create an intuitive and stress-free subscription management experience that helps users take control of their recurring expenses with clarity and confidence. The platform was designed to bring all subscriptions into one organized space, allowing users to easily track costs, billing cycles, and trial end dates without feeling overwhelmed. By providing timely renewal reminders and clear financial visibility, Unroll helps users avoid unexpected charges and make more informed decisions about the services they actually use and value. A key focus of the experience was maintaining user trust and privacy by eliminating the need to connect sensitive banking information, while reducing cognitive load through a clean, transparent, and user-friendly interface.',
    conclusion: 'Through user interviews, surveys, personas, and empathy mapping, this project highlighted how small recurring charges can create significant financial and mental stress over time. Unroll addresses this problem by prioritizing clarity over complexity and control over automation. This case study strengthened my understanding of user-centered problem solving, research-driven design decisions, and building digital experiences that are both functional and emotionally reassuring.',
    link: 'https://www.figma.com/proto/Gx43ZcFUbAbka9u5l60c6B/Unroll?node-id=1-12&p=f&viewport=555%2C4562%2C0.05&t=8MxToQUY9QR5OPIt-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=1%3A12&page-id=0%3A1',
    device: 'desktop'
  },
  {
    id: 'wanderease',
    title: 'WanderEase',
    role: 'Travel App Design',
    image: '/shots/wanderease-home.webp',
    image1: '/Bora Bora.png',
    image2: '/started.png',
    desc: 'WanderEase is a travel app concept that simplifies trip planning by keeping itineraries and bookings in one place.',
    tags: ['Mobile App', 'Figma', 'Animation'],
    intro: 'To design a clean, intuitive, and modern interface that helps users plan trips seamlessly from building itineraries to managing activities all within a single app.',
    conclusion: 'Through this project, I explored how thoughtful UX can simplify complex tasks. WanderEase reflects my ability to balance usability and aesthetics, and it strengthened my skills in designing user-centered digital products.',
    link: 'https://www.figma.com/proto/Esz9kpsSWsSqbytzpI0mmo/WanderEase?node-id=6-61&p=f&viewport=533%2C216%2C0.08&t=5N9HtGRcRvd0EIF7-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=3%3A14&page-id=0%3A1',
    device: 'mobile'
  },
  {
    id: 'shoewave',
    title: 'Shoewave',
    role: 'E-Commerce App',
    image: '/shots/shoewave-home.webp',
    image1: '/home layout.png',
    image2: '/Product Detail 16.png',
    desc: 'Shoewave is an e-commerce app concept for a modern shoe brand, designed to give users a stylish and seamless shopping experience.',
    tags: ['E-commerce App', 'Figma', 'UI Design'],
    intro: 'To design a clean, minimal, and user-friendly interface that makes browsing and buying shoes simple and engaging.',
    conclusion: 'This project highlights my ability to combine modern UI trends with usability, creating an online shopping experience that feels both classy and intuitive.',
    link: 'https://www.figma.com/proto/ITPbs0djHitXeLaJbBRe0L/Shoewave?node-id=36-6&page-id=0%3A1&starting-point-node-id=7%3A9&t=QWMsiVPFri6CaTgl-1',
    device: 'mobile'
  }
]
