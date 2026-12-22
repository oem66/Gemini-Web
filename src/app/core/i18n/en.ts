import { SiteContent } from './types';

export const en: SiteContent = {
  studio: {
    impact: 'Impact',
    descend: 'Explore the surface',
    back: 'Back to orbit',
    fiction: 'Imagined life',
    orbit: 'One orbit',
    days: 'Earth days',
    next: 'Next world',
    studio: {
      title: 'How we build with AI',
      first: 'We start with someone doing the work. Show us a recent order, support ticket or awkward spreadsheet. We trace the decisions, the time spent waiting and the places where a mistake costs money.',
      second: 'You work with the engineers who make the product decisions. AI helps them map the codebase, compare interface ideas, draft changes and generate tests. They review the changes and show you a working flow while it is still inexpensive to change direction.',
      life: 'Above the falls, translucent rays ride warm air rising between the islands.'
    },
    services: {
      title: 'Where a model earns its place',
      first: 'Consider a supplier invoice. A model can find a purchase order number even when each supplier uses a different layout. Ordinary code can check the currency, totals and duplicate records at much lower cost.',
      second: 'We separate these jobs. Unclear matches go to a reviewer with the source document beside the proposed entry. You can add suppliers without rebuilding the approval system or paying a model to do arithmetic.',
      life: 'Fan-crested grazers wade between crimson trees, following the last light.'
    },
    approach: {
      title: 'What we test before you invest',
      first: 'Bring a few representative examples, including one that went wrong. We turn them into acceptance tests together. For an invoice pilot, a duplicate must stop, a missing order must reach a person and a valid match must show its source.',
      second: 'We test a small working flow with sample data before connecting live systems. AI drafts adapters and variations of the tests in parallel. An engineer checks permissions, failure paths and rollback, and your team decides whether to expand the pilot.',
      life: 'Glass bells pulse through the reef, trailing threads of light through the current.'
    },
    difference: {
      title: 'Where the budget goes',
      first: 'We split the estimate into the first usable release, optional extensions and ongoing costs. Existing authentication, data and billing tools can often stay in place. Reusing them cuts integration work and avoids a second migration.',
      second: 'For an AI feature we compare small and large models on the same examples. We count model calls, retries, hosting and the time people spend fixing errors. A cheaper call can still cost more per completed task.',
      life: 'Copper sails catch the last of the sun as a runner crosses the volcanic ridge.'
    },
    shift: {
      title: 'How we measure the difference',
      first: 'Before the pilot, record how many invoices arrive, how long each takes and how many need correction. Separate time in the queue from hands-on work. A short task can still delay payment for days.',
      second: 'After launch, compare similar batches. Subtract review time, corrections and operating costs from the savings. If approvals still take too long, change the routing before spending more on extraction.',
      life: 'On the blue ice, a silver pup learns to recognise its parent by touch.'
    },
    faq: {
      title: 'What to bring to a first call',
      first: 'A description of the bottleneck, who owns it and one example with sensitive details removed are enough. Tell us which tools must stay, where data may be processed and what a useful first release would let someone do.',
      second: 'Ask us which assumption could change the price, what we would cut to ship earlier and what happens if the model fails. Those answers help you compare proposals and decide whether to proceed.',
      life: 'A jewel-winged moth carries golden pollen between night-blooming flowers.'
    }
  },
  ascent: {
    climbTitle: "The ascent",
    close: "Close",
    process: "Process",
    beyond: "Beyond Earth",
    studio: "Studio",
    route: "Route map",
    climb: "Scroll to climb",
    explore: "Scroll to explore",
    swipe: "Swipe up",
    soundOff: "Sound off",
    soundOn: "Sound on",
    noSound: "Audio unavailable",
    motion: "Reduce motion",
    read: "Read all chapters",
    about: "About the studio",
    small: "Small team.",
    big: "Big ideas",
    description: "We’re a software studio for people with an idea and a hard problem to solve. We design and build mobile apps, web products, and the services behind them.",
    people: "AI helps us try different designs, draft code, and automate repetitive tests. You work directly with the people who make the product decisions, check the code, and put the first release in your hands.",
    see: "See our process",
    copy: "Copy brief",
    copied: "Brief copied.",
    manual: "Select the text below to copy your brief.",
    restart: 'Back to base camp',
    skip: "Skip to content",
    chapters: [
      {
        name: "Base camp",
        tag: "AI-native software studio",
        first: "Build the",
        second: "impossible",
        copy: "We turn ambitious ideas into working software, using AI to cut the time and cost of building it.",
        action: "Begin the ascent"
      },
      {
        name: "Discovery",
        tag: "Discovery",
        first: "Find the right",
        second: "problem",
        copy: "Bring us the work that slows people down. We use AI to find patterns in interviews, then check the biggest assumption with real users.",
        out: "You get a one-page product brief.",
        action: "Explore prototyping"
      },
      {
        name: "Prototype",
        tag: "Prototyping",
        first: "Try it before",
        second: "you fund it",
        copy: "We turn a rough sketch into several working flows with AI. Watch someone try the most important task and choose what deserves a full build.",
        out: "You get a clickable, tested prototype.",
        action: "See how we build"
      },
      {
        name: "Engineering",
        tag: "Engineering",
        first: "Build the",
        second: "first release",
        copy: "AI agents draft routine code and automate setup. Our engineers design the architecture, review every change, and connect your app to the tools you use.",
        out: "You get working software on your own device.",
        action: "Explore testing"
      },
      {
        name: "Testing",
        tag: "Testing",
        first: "Catch what",
        second: "could break",
        copy: "AI helps us turn unusual scenarios into repeatable tests. We check the product on real devices, including slow networks, large text, and interrupted tasks.",
        out: "You get a release candidate and a test report.",
        action: "Reach the summit"
      },
      {
        name: "Launch",
        tag: "Launch",
        first: "Go live",
        copy: "We release to a small audience first. AI groups incoming feedback while we watch for errors and check whether people finish the task we set out to improve.",
        out: "You get a live product and priorities for the next release.",
        action: "Go beyond Earth"
      },
      {
        name: "Earth",
        topic: "Our vision",
        tag: "Beyond Earth",
        first: "The AI",
        second: "singularity",
        copy: "If machines could improve themselves faster than we can predict, what would change in a single day of your life? Explore six possible futures.",
        action: "Explore Mars"
      },
      {
        name: "Mars",
        topic: "Learning",
        tag: "Mars  /  Learning",
        first: "A tutor in",
        second: "your pocket",
        copy: "Imagine rehearsing a job interview in a new language. An AI tutor plays the interviewer, hears where you hesitate, and builds tomorrow’s lesson around that moment.",
        action: "Explore Jupiter"
      },
      {
        name: "Jupiter",
        topic: "Engineering",
        tag: "Jupiter  /  Engineering",
        first: "A factory",
        second: "you can test",
        copy: "Before a workshop buys a new machine, its owner could describe a production goal. A simulator would try thousands of layouts and show where the next bottleneck might be.",
        action: "Explore Saturn"
      },
      {
        name: "Saturn",
        topic: "Independent work",
        tag: "Saturn  /  Independent work",
        first: "A team",
        second: "of one",
        copy: "A furniture maker could turn a voice memo into a materials list, a quote, and a delivery plan. One review, then it’s back to the workbench.",
        action: "Explore Uranus"
      },
      {
        name: "Uranus",
        topic: "Accessibility",
        tag: "Uranus  /  Accessibility",
        first: "Software that",
        second: "adapts to you",
        copy: "Imagine an app that can rebuild its interface around your needs. Ask for larger targets, voice controls, or a simpler reading level and keep your place in the task.",
        action: "Explore Neptune"
      },
      {
        name: "Neptune",
        topic: "Our oceans",
        tag: "Neptune  /  Our oceans",
        first: "Listen to",
        second: "an ocean",
        copy: "A coastal research team could ask a question across years of underwater recordings. AI could find a shifting migration pattern and play the exact clips for a scientist to verify.",
        action: "Explore Pluto"
      },
      {
        name: "Pluto",
        topic: "Your idea",
        tag: "Pluto  /  Your idea",
        first: "What would",
        second: "you build",
        copy: "Imagine asking a family archive a question and hearing the answer in a grandparent’s own recording. What idea have you been saving for someday?",
        action: "Start a project"
      }
    ]
  },
  meta: {
    title: 'Gemini SWE — AI-native software and automation studio',
    description:
      'Gemini designs and builds web and mobile products, AI agents, and automation for existing systems. Follow the process from discovery to launch.'
  },
  header: {
    nav: [
      { label: 'Services', id: 'services' },
      { label: 'Approach', id: 'approach' },
      { label: 'Why us', id: 'difference' },
      { label: 'FAQ', id: 'faq' }
    ],
    cta: 'Start a project',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    languageLabel: 'Language',
    theme: { label: 'Appearance', auto: 'Auto', light: 'Light', dark: 'Dark' }
  },
  hero: {
    title: ['We make hard', 'problems disappear.'],
    lead:
      'Gemini is an AI-native engineering studio. We combine frontier AI, autonomous agents and automation to turn your problems and ideas into working systems — faster, leaner and at a fraction of the usual cost.',
    primaryCta: 'Start a project',
    secondaryCta: 'See how it works',
    legendLabel: 'How to read this page',
    legendFriction: 'Friction: manual work, scattered data, slow decisions',
    legendFlow: 'Flow: automated, connected, measurable',
    scrollHint: 'Scroll to resolve'
  },
  shift: {
    title: 'What disappears when we start',
    copy:
      'Most businesses do not need more software. They need less friction. This is what usually goes away first.',
    problemLabel: 'Before',
    outcomeLabel: 'After',
    rows: [
      { problem: 'Hours of copy-paste between tools', outcome: 'Workflows that run on their own' },
      { problem: 'Support queues that never shrink', outcome: 'AI agents that resolve requests around the clock' },
      { problem: 'Data nobody has time to read', outcome: 'Forecasts and answers on demand' },
      { problem: 'Months of specs before anything works', outcome: 'A working prototype within weeks' },
      { problem: 'Legacy systems nobody dares to touch', outcome: 'Modernized step by step, without downtime' },
      { problem: 'Large teams and larger budgets', outcome: 'A lean senior team, amplified by AI' }
    ]
  },
  services: {
    title: 'What we build',
    copy:
      'We are not tied to one vendor or one stack. For every problem we pick the best of what is available right now — and combine it into one system that fits how you work.',
    consoleLabel: 'Example run',
    consoleNote: 'Illustrative run of a system like the ones we build.',
    items: [
      {
        key: 'agents',
        name: 'AI agents and assistants',
        summary:
          'Digital teammates that answer customers, qualify leads and handle back-office work around the clock — with a human in the loop where it matters.',
        points: [
          'Customer service and sales agents',
          'Internal assistants that know your business',
          'Chat, email and voice channels'
        ],
        log: [
          'New request: “Where is my order #48213?”',
          'Order found in the fulfilment system',
          'Delay detected, new delivery date confirmed',
          'Personal reply written and sent'
        ],
        result: 'Resolved automatically, no one interrupted'
      },
      {
        key: 'automation',
        name: 'Process automation',
        summary:
          'We find the repetitive work hiding in your operations and turn it into flows that run on their own, end to end.',
        points: [
          'Approvals, invoicing and onboarding',
          'Document intake and data entry',
          'Reports that write themselves'
        ],
        log: [
          'Supplier invoice received as PDF',
          'Line items read and matched to the order',
          'Difference under threshold, approved',
          'Booked in accounting, team notified'
        ],
        result: 'Processed end to end, no manual entry'
      },
      {
        key: 'products',
        name: 'Intelligent products',
        summary:
          'Web platforms and mobile apps with intelligence built into the core, not bolted on — designed, engineered and launched end to end.',
        points: [
          'Web platforms and customer portals',
          'Mobile apps for every platform',
          'SaaS products and internal tools'
        ],
        log: [
          'Idea: a field-service app with an AI assistant',
          'Clickable prototype tested with real users',
          'Feedback applied, design finalised',
          'Released to the App Store and Google Play'
        ],
        result: 'From idea to launch in weeks, not quarters'
      },
      {
        key: 'data',
        name: 'Data and decision intelligence',
        summary:
          'Turn scattered data into forecasts, alerts and dashboards your team actually uses to decide faster.',
        points: [
          'Forecasting and anomaly detection',
          'Live dashboards and KPIs',
          'Recommendations at the moment of decision'
        ],
        log: [
          'Sales, stock and web data connected',
          'Unusual demand spike detected in one region',
          'Forecast updated, reorder suggested',
          'Weekly summary sent to leadership'
        ],
        result: 'Decisions made on live numbers, not gut feeling'
      },
      {
        key: 'documents',
        name: 'Document and knowledge AI',
        summary:
          'Make every contract, manual and email searchable, summarised and actionable in seconds instead of days.',
        points: [
          'Extraction from PDFs and scans',
          'Search across all company knowledge',
          'Summaries, drafts and translations'
        ],
        log: [
          'Full contract archive uploaded',
          'Parties, dates and key clauses extracted',
          'Contracts at risk of renewal flagged',
          'Everything searchable in plain language'
        ],
        result: 'Days of reading reduced to minutes'
      },
      {
        key: 'integration',
        name: 'Integration and modernisation',
        summary:
          'Connect the systems you already own and modernise legacy software step by step — without stopping the business.',
        points: [
          'APIs and system integration',
          'Cloud migration and modernisation',
          'Security, permissions and audit trails'
        ],
        log: [
          'Legacy ERP connected through a secure API',
          'CRM, helpdesk and billing kept in sync',
          'Duplicate data entry removed',
          'Monitoring and alerts switched on'
        ],
        result: 'One connected system, operations never paused'
      }
    ]
  },
  approach: {
    title: 'From first call to running system',
    copy:
      'AI accelerates every phase, so you see working software early and pay for progress, not paperwork.',
    deliverableLabel: 'You get',
    steps: [
      {
        name: 'Discover',
        description:
          'We map the problem, your data and the business case, and find where automation creates the most value first.',
        deliverable: 'A clear plan with scope, timeline and expected return'
      },
      {
        name: 'Prototype',
        description:
          'AI-accelerated design and engineering put a working prototype in your hands, tested with real users and real data.',
        deliverable: 'Something you can click, try and judge'
      },
      {
        name: 'Build and integrate',
        description:
          'We harden it for production: secure, scalable and connected to the systems you already run.',
        deliverable: 'A production system your team can rely on'
      },
      {
        name: 'Launch and improve',
        description:
          'We launch, measure and keep improving as your business grows and the technology moves forward.',
        deliverable: 'Results you can measure, every month'
      }
    ]
  },
  difference: {
    title: 'Faster and leaner, by design',
    copy:
      'Speed and lower cost are not shortcuts. They come from letting AI and automation do the work that used to need large teams.',
    aspectLabel: 'Aspect',
    traditionalLabel: 'Traditional delivery',
    geminiLabel: 'Gemini',
    rows: [
      {
        aspect: 'Team',
        traditional: 'Large teams with layers of coordination',
        gemini: 'A lean senior team, amplified by AI agents'
      },
      {
        aspect: 'First result',
        traditional: 'After months of specification',
        gemini: 'A working prototype within weeks'
      },
      {
        aspect: 'Technology',
        traditional: 'Whatever stack the agency already sells',
        gemini: 'The best tool for each job, chosen from the whole frontier'
      },
      {
        aspect: 'Repetitive work',
        traditional: 'Done by hand and billed by the hour',
        gemini: 'Automated: testing, documentation and reporting'
      },
      {
        aspect: 'Budget',
        traditional: 'A large share lost to overhead',
        gemini: 'Spent on outcomes you can measure'
      },
      {
        aspect: 'After launch',
        traditional: 'Handover, then silence',
        gemini: 'Monitored, measured and continuously improved'
      }
    ],
    cta: 'Get a plan for your project'
  },
  faq: {
    title: 'Questions, answered',
    copy: 'The things teams usually ask before we start.',
    items: [
      {
        question: 'We don’t know which AI technology we need. Is that a problem?',
        answer:
          'Not at all — choosing is our job. Bring the problem or the idea. We assess what is available right now across models, platforms and tools, and pick what fits your goals, data and budget. We are not tied to any vendor, so the recommendation is always about your outcome.'
      },
      {
        question: 'How can you be faster and cheaper than a traditional agency?',
        answer:
          'AI agents accelerate research, design, code, testing and documentation, while a lean senior team owns the decisions and the quality. That removes most of the coordination overhead, the handoffs and the hours spent on repetitive work.'
      },
      {
        question: 'How soon will we see results?',
        answer:
          'Early. You hold a working prototype within the first weeks, not after months of specification. We agree on what success looks like up front and measure it from day one.'
      },
      {
        question: 'Can you work with the systems we already have?',
        answer:
          'Yes. We connect to the tools, data and infrastructure you already use and modernise step by step, so day-to-day operations never stop.'
      },
      {
        question: 'Is our data safe?',
        answer:
          'Security is designed in from the first day: least-privilege access, encrypted data, audit trails and human review wherever decisions matter. We sign an NDA on request and can keep sensitive data inside your own infrastructure.'
      },
      {
        question: 'What happens after launch?',
        answer:
          'We stay on to monitor, measure and improve. AI moves fast, and your system keeps up: better models and new automations are rolled in whenever they create real value.'
      },
      {
        question: 'Does our app need an AI feature to benefit?',
        answer:
          'No. Take mobile order tracking. While one engineer checks the order API, AI can draft screens for a delayed shipment, a split delivery and a lost connection. You can test the wording and flow before the integration is ready. The finished app can run without a model or a fee per order.'
      },
      {
        question: 'What can we cut if the deadline is fixed?',
        answer:
          'Keep one complete task. For order tracking, ship a reliable status view for one carrier first. Add more carriers, push notifications and returns once customers can check an order. We keep access controls, error handling and tests in the first release.'
      },
      {
        question: 'Who checks the code an agent writes?',
        answer:
          'An engineer reviews the change against the agreed behaviour. For order tracking, we test that a customer cannot open another account’s order, that stale data is labelled and that a failed request can be retried. We keep those checks in the build so the next change runs them again.'
      }
    ]
  },
  contact: {
    title: 'Tell us what’s slowing you down',
    copy: 'Describe the problem or the idea. We come back with a clear plan: scope, timeline and cost.',
    nextLabel: 'What happens next',
    nextSteps: [
      'We reply within two business days.',
      'A short call to understand your goals.',
      'A concrete proposal with scope, timeline and cost.'
    ],
    note: 'NDA on request. No obligation.',
    form: {
      stepLabels: ['Your goal', 'The details', 'Your contact'],
      progress: 'Step {current} of {total}',
      servicesTitle: 'What can we help with?',
      servicesHint: 'Choose everything that applies.',
      services: [
        { value: 'agents', label: 'AI agents and assistants' },
        { value: 'automation', label: 'Process automation' },
        { value: 'products', label: 'A new product or app' },
        { value: 'data', label: 'Data and insights' },
        { value: 'integration', label: 'Connecting our systems' },
        { value: 'unsure', label: 'Not sure yet, advise me' }
      ],
      servicesError: 'Choose at least one option to continue.',
      budgetTitle: 'Budget',
      budgets: [
        { value: 'under-10k', label: 'Under €10k' },
        { value: '10k-25k', label: '€10k–25k' },
        { value: '25k-75k', label: '€25k–75k' },
        { value: 'over-75k', label: '€75k+' },
        { value: 'unsure', label: 'Not sure yet' }
      ],
      timelineTitle: 'Timeline',
      timelines: [
        { value: 'asap', label: 'As soon as possible' },
        { value: '3-months', label: 'Within 3 months' },
        { value: 'this-year', label: 'This year' },
        { value: 'exploring', label: 'Just exploring' }
      ],
      optional: 'optional',
      messageTitle: 'Tell us about it',
      messageLabel: 'Describe the problem or the idea',
      messagePlaceholder:
        'For example: our team spends hours every week copying order data into invoices. We want that to happen automatically.',
      messageError: 'Add a few more details so we can prepare a useful reply.',
      messageCount: '{count} characters',
      startersLabel: 'Start from an example',
      starters: [
        {
          label: 'Automate a manual process',
          text: 'We want to automate a manual process. Today it works like this: '
        },
        {
          label: 'Build an AI assistant',
          text: 'We want an AI assistant that helps our customers or team with: '
        },
        {
          label: 'Turn an idea into a product',
          text: 'We have an idea for a product. It should help people to: '
        }
      ],
      contactTitle: 'Where should we reply?',
      nameLabel: 'Your name',
      nameError: 'Enter your name.',
      emailLabel: 'Work email',
      emailPlaceholder: 'you@company.com',
      emailError: 'Enter a valid email address so we can reply.',
      companyLabel: 'Company',
      privacy: 'We only use your details to reply to this request.',
      continue: 'Continue',
      back: 'Back',
      submit: 'Send request',
      sending: 'Your request is being sent.',
      failed: 'We couldn’t confirm your request. Your details are still here if you’d like to try again.',
      retry: 'Try again',
      thankYouTitle: 'Thank you for your request',
      sentCopy: 'We’ll reply to {email} within two business days.',
      sentAgain: 'Send another request',
      summaryLabel: 'Your request'
    }
  },
  footer: {
    blurb: 'An AI-native engineering studio. We turn hard problems into systems that run themselves.',
    exploreLabel: 'Explore',
    settingsLabel: 'Preferences',
    startProject: 'Start a project',
    backToTop: 'Back to top',
    rights: 'Gemini Software Engineering'
  }
};
