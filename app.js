/**
 * ============================================================================
 * SOCIALPULSE - ENTERPRISE SOCIAL MEDIA MANAGEMENT APPLICATION
 * ============================================================================
 * Complete Single-Page Application Logic
 * Built in Vanilla JavaScript (No Frameworks, No Build Step)
 * Tech Startup: Auxano Support Limited
 * 
 * ARCHITECTURE OVERVIEW:
 * 1. Global Platform Configurations & Vocabulary / Word Banks
 * 2. Reactive State Management & Persistence (localStorage)
 * 3. Mathematics, Date & Formatting Utility Library
 * 4. Procedural Demo Data Generation Engine (2 Years Daily Metrics & 550+ Posts)
 * 5. Chart.js Global Theme & Instance Management
 * 6. Single Page Router & View Transition Orchestrator
 * 7. View: Dashboard (Executive KPIs, Platform Doughnut, Activity Stream)
 * 8. View: Composer & Modal Engine (Multi-platform, Char limits, Smart Scheduling)
 * 9. View: Interactive Calendar (42-Day Matrix, Post Popovers, Filter)
 * 10. View: Comprehensive Analytics (Presets, Comparisons, Area/Line/Doughnut, Top Posts Table)
 * 11. View: Best Times to Post Engine (7x24 Matrix, Exponential Decay, Heatmap)
 * 12. View: Content Intelligence Engine (Brand Tone Radar, Topic Cloud, AI Generator)
 * 13. View: Social Streams / Unified Inbox (Multi-column Deck, Interactions)
 * 14. Toast Notification Notification Subsystem
 * 15. Master Event Listeners & Keyboard Shortcuts
 * 16. Application Bootstrapper (DOMContentLoaded)
 * ============================================================================
 */

(function () {
  'use strict';

  /* ==========================================================================
     SECTION 1: CONSTANTS, PLATFORMS & CONTENT VOCABULARY
     ========================================================================== */

  const PLATFORMS = {
    twitter: {
      name: 'Twitter/X',
      handle: '@NovaTechHQ',
      color: '#1DA1F2',           // Twitter brand blue
      bgLight: 'rgba(29, 161, 242, 0.12)',
      charLimit: 280,
      icon: 'twitter',
      baseEngagement: { likes: 45, comments: 12, shares: 18, reach: 2000 },
      startFollowers: 5000
    },
    instagram: {
      name: 'Instagram',
      handle: '@novatech.io',
      color: '#E1306C',           // Instagram pink-red
      bgLight: 'rgba(225, 48, 108, 0.12)',
      charLimit: 2200,
      icon: 'instagram',
      baseEngagement: { likes: 150, comments: 35, shares: 20, reach: 5000 },
      startFollowers: 12000
    },
    facebook: {
      name: 'Facebook',
      handle: 'NovaTech Solutions',
      color: '#1877F2',           // Facebook blue
      bgLight: 'rgba(24, 119, 242, 0.12)',
      charLimit: 63206,
      icon: 'facebook',
      baseEngagement: { likes: 80, comments: 25, shares: 30, reach: 3500 },
      startFollowers: 8000
    },
    linkedin: {
      name: 'LinkedIn',
      handle: 'NovaTech Enterprise',
      color: '#0A66C2',           // LinkedIn official blue
      bgLight: 'rgba(10, 102, 194, 0.12)',
      charLimit: 3000,
      icon: 'linkedin',
      baseEngagement: { likes: 60, comments: 20, shares: 15, reach: 2500 },
      startFollowers: 4000
    },
    tiktok: {
      name: 'TikTok',
      handle: '@novatech_official',
      color: '#FF0050',           // TikTok red-pink (distinct from Instagram)
      bgLight: 'rgba(255, 0, 80, 0.10)',
      charLimit: 2200,
      icon: 'music', // Lucide icon substitute for TikTok
      baseEngagement: { likes: 200, comments: 50, shares: 40, reach: 8000 },
      startFollowers: 15000
    },
    threads: {
      name: 'Threads',
      handle: '@novatech.io',
      color: '#a855f7',
      bgLight: 'rgba(168, 85, 247, 0.12)',
      charLimit: 500,
      icon: 'at-sign',
      baseEngagement: { likes: 95, comments: 28, shares: 16, reach: 3200 },
      startFollowers: 6400
    },
    bluesky: {
      name: 'Bluesky',
      handle: '@novatech.bsky.social',
      color: '#0284c7',
      bgLight: 'rgba(2, 132, 199, 0.12)',
      charLimit: 300,
      icon: 'cloud',
      baseEngagement: { likes: 70, comments: 18, shares: 22, reach: 2400 },
      startFollowers: 3800
    },
    youtube: {
      name: 'YouTube',
      handle: 'NovaTech Official',
      color: '#ef4444',
      bgLight: 'rgba(239, 68, 68, 0.12)',
      charLimit: 5000,
      icon: 'youtube',
      baseEngagement: { likes: 180, comments: 42, shares: 26, reach: 6500 },
      startFollowers: 9500
    }
  };

  const TOPICS = [
    'product',
    'behindTheScenes',
    'tips',
    'announcement',
    'culture',
    'industry',
    'promotion',
    'milestone'
  ];

  // Rich vocabulary banks for realistic synthetic content generation
  const WORD_BANKS = {
    features: [
      'AI Smart Post Scheduler', 'Predictive Reach Forecasting', 'Sentiment Analysis Radar',
      'Unified Social Inbox', 'Real-Time Engagement Tracker', 'Automated Hashtag Generator',
      'Cross-Platform Content Repurposing', 'Competitor Benchmark Suite', 'Audience Cohort Matrix',
      'Dynamic Link In Bio', 'Interactive Video Subtitler', 'Team Approval Workflow',
      'Micro-Influencer Discovery Engine', 'Conversion Pixel Attribution', 'Brand Voice Guardian',
      'Custom Dark Mode Dashboard', 'Instant Trend Detector', 'Campaign ROI Calculator',
      'Automated Asset Library Sync', 'Multi-Account Permission Hub', 'Social Listening Feed',
      'High-Res Carousel Creator', 'Smart Media Compressor', 'Webhook Web-Socket Integrator',
      'Automated Engagement Auto-Responder', 'Global Timezone Optimizer', 'Customer Journey Visualizer',
      'Crisis Alert Notification System', 'Rich Media Analytics Studio', 'One-Click Audit Exporter'
    ],
    benefits: [
      'save up to 15 hours every week on content production',
      'boost organic engagement by an average of 42%',
      'unify your cross-platform strategy into one pane of glass',
      'eliminate guesswork from your daily posting schedule',
      'turn passive followers into loyal paying customers',
      'collaborate seamlessly with your entire creative team',
      'respond to customer inquiries 3x faster than ever',
      'unlock deep psychological insights into audience behavior',
      'automate tedious manual reporting in seconds',
      'scale multi-channel presence without increasing headcount'
    ],
    tips: [
      'posting during your target audience commute window boosts immediate reach by 35%',
      'using 3 to 5 hyper-targeted niche hashtags consistently outperforms 30 generic tags',
      'short-form videos under 24 seconds retain 78% more viewers to completion',
      'replying to comments within the first 60 minutes doubles algorithmic distribution',
      'carousel posts generate 3.1x more saves and shares on Instagram than single images',
      'asking a thought-provoking open question in your hook triples comment volume',
      'repurposing long-form webinars into 5 snackable vertical clips cuts production time in half',
      'adding high-contrast burned-in subtitles increases video watch time by 80%',
      'posting on LinkedIn between 8:00 AM and 10:00 AM on Tuesdays achieves peak B2B impressions',
      'sharing vulnerable behind-the-scenes hurdles drives 4x higher brand trust than polished PR',
      'A/B testing your content thumbnail can swing click-through rates by up to 45%',
      'tagging strategic industry partners unlocks organic reach into their second-degree networks',
      'keeping your visual aesthetic and typography cohesive lifts brand recall by 28%',
      'featuring real user-generated feedback builds community pride and organic brand advocacy',
      'placing your primary call-to-action midway through the caption converts 20% higher than at the bottom',
      'reviewing your weekly reach velocity lets you double down on breakout topics before trends fade'
    ],
    names: [
      'Elena Vance', 'Marcus Chen', 'Sarah Jenkins', 'Devon Patel', 'Aria Montgomery',
      'Lucas Sterling', 'Zoe Martinez', 'Kai Takahashi', 'Rachel Adams', 'Julian Thorne',
      'Maya Lin', 'Carlos Rivera', 'Amara Okafor', 'Liam O\'Connor', 'Sophia Novak'
    ],
    teams: [
      'Core Engineering', 'Product Design', 'Growth & Marketing', 'Customer Success',
      'Data Science & AI', 'Infrastructure', 'Community Experience', 'Security & Compliance'
    ],
    passions: [
      'distributed low-latency systems', 'generative user interfaces', 'organic community building',
      'high-throughput real-time streaming', 'clean code architecture', 'accessible design systems',
      'storytelling through data visualization', 'delightful micro-interactions'
    ],
    partners: [
      'CloudScale Global', 'Veloce AI', 'Apex Creative Studio', 'DataFlow Systems',
      'Nexis Cloud', 'Quantum Analytics', 'Horizon Media Labs', 'Starlight Venture Hub'
    ],
    achievements: [
      'Fastest Growing Social Tech Platform of 2026', 'Top Enterprise Product of the Year',
      'Leader in Winter G2 Grid for Social Media Suites', 'Winner of SaaS Excellence Award 2026',
      'Top 10 Most Innovative Marketing Tools by TechWorld'
    ],
    milestoneCounts: [
      '50,000 active creators', '1,000,000 scheduled posts', '10,000 enterprise brands',
      '500 million tracked impressions', '100 million audience interactions'
    ],
    promoCodes: ['PULSE2026', 'NOVAPRO50', 'GROWTH30', 'NEXTGEN20', 'SCALEUP'],
    industryTrends: [
      'the explosive transition from keyword search to algorithmic social discovery',
      'the rising demand for authentic, unpolished raw behind-the-scenes content',
      'how AI copilots are transforming social managers from creators into creative directors',
      'the resurgence of micro-communities and private messaging broadcasts',
      'why zero-click social posts that provide complete value upfront win the algorithms'
    ],
    industryTakes: [
      'The brands that win in 2026 are not the ones publishing the most, but the ones sparking the highest comment density',
      'Chasing vanity follower counts is dead; community retention and save rates are the new north star',
      'Social listening is no longer just a marketing function — it is the single best product development feedback loop',
      'Video without clear captions and early sensory hooks loses 60% of prospective viewers within 3 seconds'
    ],
    genericHashtags: [
      '#NovaTech', '#SocialPulse', '#TechInnovation', '#SaaS', '#GrowthHacking',
      '#SocialMediaMarketing', '#Productivity', '#StartupLife', '#DigitalMarketing',
      '#FutureOfWork', '#AI', '#TechNews', '#ContentStrategy', '#CreatorEconomy'
    ],
    usernames: [
      'sarah_codes', 'alex_marketing', 'growth_guru', 'data_dan', 'elena_ux',
      'tech_founder_sam', 'social_queen', 'dev_marcus', 'brand_master_jay', 'claire_digital',
      'startup_steve', 'marketing_maya', 'pixel_perfect', 'cloud_ninja', 'viral_victor'
    ]
  };

  // 30+ rich templates per topic (240+ templates total)
  const CONTENT_TEMPLATES = {
    product: [
      "Excited to officially launch our latest breakthrough: {feature}! 🚀 Engineered to help you {benefit}. Available today in NovaTech! #NovaTech #Innovation",
      "Say goodbye to manual chaos! Introducing {feature} ✨ Now you can {benefit} with a single click. #ProductUpdate #TechNews",
      "Big release day at NovaTech! 💥 We just rolled out {feature}. Designed from the ground up so teams can {benefit}. #SaaS #Growth",
      "Tired of tedious social management? Our brand-new {feature} is live! Experience how easy it is to {benefit}. #SocialPulse #NovaTech",
      "Meet your new secret weapon: {feature} ⚡ Built specifically to help growing startups {benefit}. Try it free today! #ProductLaunch",
      "We listened carefully to your feedback! {feature} has officially graduated from beta. Ready to {benefit}? Let us know your thoughts! 👇 #ProductUpdate",
      "Supercharge your weekly workflow with {feature}! 🛠️ Built for speed, precision, and helping you {benefit}. #TechStartup #NovaTech",
      "What if you could {benefit} without spending hours in spreadsheets? Introducing {feature}! 🌟 #Innovation #SocialPulse",
      "Today we are reimagining social publishing with {feature}. Discover how our enterprise users {benefit} every single day. #EnterpriseTech",
      "Say hello to {feature}! 👋 Designed to streamline operations and ensure your team can {benefit}. Update your app now! #NovaTech",
      "Automation meets elegance. 💡 {feature} is here to ensure you {benefit} without breaking a sweat. #ProductNews #SaaS",
      "Your social workflow just got an upgrade! 🚀 Discover {feature} and learn how to {benefit} faster than ever. #NovaTechHQ",
      "We built {feature} with one clear mission: to help creators and teams {benefit}. Read our launch blog post now! #TechNews",
      "Never miss a beat! 🎯 With {feature}, you can effortlessly {benefit}. Check out the live demo inside your dashboard! #SocialPulse",
      "Next-level analytics at your fingertips. Explore {feature} and find out how our users {benefit}. #DataDriven #NovaTech",
      "Game-changer alert! 🔔 {feature} is finally here. See why thousands of brands rely on it to {benefit}. #ProductLaunch #SaaS",
      "Work smarter, not harder. 🧠 {feature} empowers modern marketing teams to {benefit} consistently. #Productivity #NovaTech",
      "Unleash the full potential of your social channels with {feature}. Discover how easy it is to {benefit}! #SocialStrategy",
      "A sneak peek at our newest release: {feature}! 💫 Engineered to help your business {benefit}. What are you waiting for? #TechUpdate",
      "From user request to live production! 🛠️ Enjoy {feature} starting today and start to {benefit}. #BuiltInPublic #NovaTech",
      "Break through algorithmic boundaries with {feature}. Built for marketing leaders who want to {benefit}. #SocialPulse",
      "Precision, speed, and intelligence. That is {feature} in a nutshell. Ready to {benefit}? Click the link in bio! #NovaTech",
      "Stop wasting precious hours on manual tasks. Activate {feature} and watch your team {benefit} right away! #Workflows",
      "Your audience is waiting. Engage them smarter with {feature} and {benefit}. Available on all Pro tiers today! #ProductFeature",
      "Revolutionize your social publishing. 🚀 Try {feature} today and experience the easiest way to {benefit}. #NovaTechLaunch",
      "We are proud to unveil {feature}! 🌐 See how teams of all sizes {benefit} across all 5 major platforms. #Omnichannel",
      "Consistency is effortless when you have {feature}. Start exploring today to {benefit}! #ContentOperations",
      "Feature Spotlight: {feature} ✨ Built to eliminate friction and help you {benefit} from day one. #NovaTech",
      "The next generation of social tooling is here. Dive into {feature} and see how you can {benefit}! #TechInnovation",
      "Boost performance across every touchpoint with {feature}. Ready to {benefit}? Test-drive the new update now! #SocialPulse"
    ],
    behindTheScenes: [
      "Ever wondered how our engineering team ships so fast? Here is an inside look at our sprint planning ritual! 🛠️ #BehindTheScenes #NovaTech",
      "Late night deploy session powered by specialty cold brew and pure determination. ☕💻 Upgrading our core stream ingest engine! #DevLife",
      "From a rough napkin sketch to a production release in 14 days. Here is the design evolution of {feature}! #ProductDesign #Startup",
      "Coffee machines, whiteboards, and passionate debates on database schemas. Just another Tuesday at NovaTech! 🎯 #StartupCulture",
      "Peek behind the curtain! 👀 Here is how our customer experience team processes feedback to shape our roadmap. #UserFirst",
      "Our infrastructure architects running load tests simulating 10 million concurrent webhooks. All systems green! 🚀 #HighScale",
      "Behind every seamless feature is a wall of Figma wireframes and 50 user interview recordings. 🎨 #DesignSystems #NovaTech",
      "Friday code freeze? Not today! Shipping critical performance optimizations before the weekend kicks off. 💻 #DevLife #NovaTech",
      "A rare look inside our UX lab: testing micro-interactions for the new {feature} modal. Details matter! ✨ #UXDesign",
      "Celebrating 99.99% server uptime this quarter with team pizza and board games in the lounge! 🍕🎉 #EngineeringExcellence",
      "Whiteboarding session: how do we calculate real-time audience sentiment with zero latency? 🧠📝 #DataScience #NovaTech",
      "Behind the scenes at our all-hands meeting! Sharing Q3 milestones and aligning on our mission to empower creators. 🌍 #StartupLife",
      "What our QA test suite looks like when pushing a major build. Green checkmarks never looked so good! ✅ #SoftwareEngineering",
      "Inside our content studio: shooting our upcoming weekly video series. Lights, camera, social analytics! 🎥 #ContentStudio",
      "How we organize our GitHub pull requests to maintain clean, scalable codebases across 8 squads. 📁 #CleanCode #DevCommunity",
      "Snapshot from our weekly design review: debating button radiuses and color contrast ratios. Obsessed with perfection! 🔍 #ProductDesign",
      "When the database migration finishes without a single lost record or dropped query: pure engineer joy! 🙌 #DevHumor #NovaTech",
      "Step into our Tokyo satellite workspace! Remote-first, globally connected, building the future of social management. 🌐 #RemoteWork",
      "Early morning bug squash session. Fixing tiny edge cases so you enjoy butter-smooth publishing every day! 🐛🔨 #CodeQuality",
      "Our data science team tuning the sentiment classification model over 2 million test comments. Fascinating results! 📊 #MachineLearning",
      "Behind the scenes of our brand overhaul: why we chose our signature electric blue and vibrant teal palette. 🎨 #Branding",
      "How we plan our quarterly OKRs: transparent goals, bold targets, and relentless customer focus. 🎯 #StartupStrategy",
      "Sneak peek at our staging environment! Something massive is brewing for next week... can you guess what it is? 👀 #Teaser",
      "A quiet moment in the engineering pod before our massive keynote stream goes live. Deep breaths! 🎙️ #TechEvent",
      "The setup: 3 monitors, mechanical keyboard, dark theme IDE, and lo-fi beats on loop. Happy coding! 🎧 #DeveloperSetup",
      "Documenting our API endpoints so our developer partners have the smoothest integration experience possible. 📚 #APIFirst",
      "Brainstorming campaign hooks with our marketing crew. No bad ideas, only wild creative sparks! ⚡ #CreativeTeam",
      "Meet the unsung heroes of NovaTech: our DevOps team keeping hundreds of cloud containers humming 24/7! 🛡️ #DevOps",
      "Throwback to our very first office: 3 desks in a cramped garage. Grateful for how far this community has brought us! 🙏 #HumbleBeginnings",
      "Behind the lens at our annual team retreat: laughing, hiking, and recharging creative batteries. 🌲✨ #TeamNovaTech"
    ],
    tips: [
      "Pro Tip: {tip}. What is your #1 productivity routine this month? 💡 #TechTips #GrowthHacks",
      "Did you know? {tip}. Bookmark this post for your next campaign planning session! 📌 #SocialMediaTips #NovaTech",
      "Quick reminder for founders and social leaders: {tip}. Consistency always wins the long game! ⚡ #StartupWisdom",
      "Level up your engagement metrics today: {tip}. Have you tried this tactic yet? 📈 #MarketingTips",
      "Stop scrolling past your metrics! Remember: {tip}. Small tweaks compound into massive reach. 🚀 #DataDriven",
      "Social Media Strategy 101: {tip}. Drop a 🔥 in the comments if this resonates with your workflow! #ContentCreation",
      "The secret behind viral consistency? Simple: {tip}. Save this for your team brainstorm! 💡 #GrowthMindset",
      "A golden rule for content teams in 2026: {tip}. Which platform is your primary focus right now? 💬 #CreatorTips",
      "Struggling with declining reach? Try this: {tip}. Watch your algorithmic velocity rebound! 🌟 #SocialPulseTips",
      "Efficiency Hack of the Day: {tip}. Share this with a social media manager who needs to hear it! 🔁 #ProductivityHacks",
      "Stop overcomplicating your captions. Always keep in mind: {tip}. Simplicity drives conversion! ✨ #CopywritingTips",
      "Want to build a truly engaged community? Never forget: {tip}. Authenticity always converts! 🤝 #CommunityBuilding",
      "Before you schedule your next batch of posts, remember: {tip}. Test it out this week! 🗓️ #SocialStrategy",
      "Here is a low-effort, high-impact growth lever: {tip}. Let us know your results in 7 days! 📊 #NovaTechTips",
      "The biggest pitfall modern brands make on social: ignoring that {tip}. Optimize accordingly! ⚠️ #BrandStrategy",
      "Boost your audience retention in 3 simple steps: start by ensuring {tip}. Works like a charm! 🎯 #VideoStrategy",
      "Weekend Strategy Tip: {tip}. Take 20 minutes today to audit your top performing posts! 🔍 #AuditTips",
      "Data reveals clear patterns: {tip}. Check your SocialPulse analytics to see your own data! 📈 #SocialPulse",
      "Your audience is smart and perceptive: {tip}. Build genuine relationships first! ❤️ #RelationshipMarketing",
      "Don't let the algorithm dictate your peace of mind. Remember: {tip}. High quality always finds its audience. 🛡️ #Mindset",
      "Want higher comment density on your announcements? {tip}. Try it on your next post! 💬 #EngagementTricks",
      "Visual storytelling guideline: {tip}. Clean aesthetics build long-term brand equity! 🎨 #DesignTips",
      "How to save 5 hours every single Monday: {tip}. You will thank yourself by Friday afternoon! ⏰ #TimeManagement",
      "B2B marketers, take note: {tip}. The B2B playbook has officially evolved! 💼 #B2BMarketing",
      "Are you auditing your hashtag reach? Remember: {tip}. Quality beats quantity every time. 🏷️ #HashtagStrategy",
      "Customer retention begins with active social listening: {tip}. Turn followers into vocal advocates! 🗣️ #CustomerLove",
      "Content repurposing made easy: {tip}. Maximize the ROI of every single creative asset you produce! 🔄 #Repurposing",
      "Algorithm update alert: platforms are heavily favoring accounts where {tip}. Adjust your cadence! ⚡ #AlgorithmInsights",
      "Three words for social media success: Test, iterate, scale. And never forget: {tip}. 🚀 #NovaTech",
      "Wrap up your week with this actionable insight: {tip}. Wishing everyone a restful and productive weekend! 🌿 #FridayTips"
    ],
    announcement: [
      "We are beyond thrilled to announce: NovaTech has been recognized as {achievement}! Thank you to our remarkable community. 🎉 #Milestone #NovaTech",
      "Big company announcement! 📢 We have officially formed a strategic partnership with {partner} to revolutionize social tech! 🤝 #Partnership",
      "The wait is finally over! NovaTech v3.0 is officially rolling out worldwide. Experience the next era of social intelligence! 🚀 #LaunchDay",
      "We are expanding! NovaTech is officially opening our new European innovation headquarters in Berlin. 🌍🇩🇪 #GlobalGrowth",
      "Exciting news: Our annual virtual summit 'PulseCon 2026' is officially live for registration! Join 10,000+ top marketing pros. 🎟️ #PulseCon",
      "Proud moment: NovaTech has secured its SOC2 Type II and ISO 27001 certifications. Your social enterprise data is safer than ever! 🔒 #EnterpriseSecurity",
      "Announcing our Brand New Developer API! 💻 Now you can build custom integrations and automated webhooks directly into NovaTech. 🛠️ #DevPortal",
      "We have joined the Climate Pledge! Committed to 100% carbon-neutral cloud infrastructure across all data centers by 2027. 🌿 #Sustainability",
      "Attention creators: The NovaTech Creator Grant Program is now accepting applications! $100k in grants for innovative storytellers. 🎨✨ #CreatorGrant",
      "We just shipped our most requested integration: full 2-way sync with your favorite workspace tools! Connect in 3 clicks. 🔌 #Integrations",
      "Breaking news: NovaTech has acquired Starlight Analytics to supercharge our predictive AI capabilities! Welcome to the family! 🌟 #Acquisition",
      "Our Mobile App 2.0 is officially live on iOS and Android! Manage your social streams from anywhere in the world. 📱📲 #MobileFirst",
      "Announcing Dark Mode 2.0 and custom color themes across your entire SocialPulse workspace! Pure aesthetic delight. 🌙✨ #ProductUpdate",
      "Community Milestone: Our user community Discord just passed 25,000 active marketers and founders! Come say hello! 👋 #Community",
      "Excited to welcome tech visionary {name} to NovaTech as our new Chief Product Officer! Big things ahead. 🚀 #Leadership",
      "Announcing NovaTech Academy! 🎓 Free masterclasses on social analytics, storytelling, and algorithmic growth. Enroll today! #LifelongLearning",
      "We are proud to introduce our 24/7 Global Priority Support for all Enterprise organizations! We have your back around the clock. 🌐🛎️ #CustomerSuccess",
      "Announcing our integration with leading cloud storage providers! Effortlessly sync high-res video assets directly to your composer. 📂 #CloudSync",
      "PulseCon 2026 Keynote Speaker announcement! Welcoming industry pioneers to discuss the future of AI in marketing. 🎤 #PulseCon2026",
      "NovaTech has been certified as a Great Place to Work for the second consecutive year! Proud of our vibrant culture. 🏆 #CultureFirst",
      "We are rolling out native multi-language translation for cross-border community management in 32 languages! 🗣️🌎 #GlobalSocial",
      "Exciting milestone: Over 100,000,000 social posts have now been published through NovaTech! Thank you for trusting us. 💯 #HugeMilestone",
      "Introducing NovaTech Ventures: supporting early-stage founders building the future of media, communication, and creator tools! 💼 #Ventures",
      "We are officially launching our Student & Non-Profit Empowerment Plan: 80% discount for educators, students, and charity groups. 🎗️ #GivingBack",
      "Say hello to our newly redesigned analytics export engine: generate branded, presentation-ready executive PDF decks in 5 seconds! 📊 #Analytics",
      "Major infrastructure update: We have transitioned to ultra-fast edge caching, reducing dashboard latency by 68%! ⚡ #Performance",
      "Announcing our 2026 Benchmark Report on Social Media Trends: 50 pages of proprietary data and actionable takeaways. Download now! 📑 #Report",
      "We are partnering with university labs to study responsible and ethical AI in generative digital storytelling. 🔬 #EthicalAI",
      "Special Announcement: We just opened early access for our automated crisis detection radar! Keep your brand sentiment protected. 🛡️ #BrandSafety",
      "From all of us at NovaTech: Thank you for 2 incredible years of innovation, feedback, and community. Here is to the future! 🥂 #NovaTechHQ"
    ],
    culture: [
      "Meet {name} from our {team} team! They are deeply passionate about {passion}. What inspires your daily work? ✨ #TeamNovaTech #Culture",
      "Culture is not free snacks or ping pong tables; it is psychological safety, deep autonomy, and caring for each other. 💡 #WorkCulture",
      "Team Hackathon Showcase! 🏆 Over 48 sleepless hours, 12 squads built mind-blowing prototypes. Winner: automated video highlights! 🚀 #Hackathon",
      "Friday reflections: What we learned this week about building high-performing remote teams across 9 different time zones. 🌍 #RemoteWork",
      "Mental Health First: At NovaTech, every team member gets the first Friday of the month to unplug, recharge, and explore nature. 🌿 #Wellness",
      "Book Club Pick of the Month: 'Creativity, Inc.' by Ed Catmull. Discussing how candid feedback fuels iconic creative products! 📚 #BookClub",
      "Shoutout to {name} for organizing our cross-departmental mentorship circles! Investing in our people is our highest priority. 🌟 #Mentorship",
      "How we keep remote work personal: weekly virtual coffee chats where talking about work projects is strictly forbidden! ☕🍩 #TeamBonding",
      "Our core value: 'Default to Transparency'. From company financials to product roadmaps, open knowledge builds unstoppable trust. 🔓 #OpenStartups",
      "Celebrating 3 years of work anniversary for {name}! Thank you for your leadership and infectious positive energy! 🎂🎈 #WorkAnniversary",
      "Pet of NovaTech Spotlight! 🐾 Meet Luna, our official Chief Morale Officer and senior nap consultant. Drop your pet pics below! 👇 #DogsOfNovaTech",
      "Lunch & Learn session today: our Data Science squad walked the entire company through how LLM tokenization actually works! 🧠 #ContinuousLearning",
      "Why we encourage asynchronous communication: fewer pointless meetings means more uninterrupted deep creative flow state. 🧘‍♂️ #DeepWork",
      "Our team volunteer day! 🌳 NovaTech team members in 6 cities spent the morning planting urban trees and cleaning coastal parks. #CommunityService",
      "Empathy is an engineering discipline. Understanding user frustrations leads directly to simpler, more compassionate software. ❤️ #UXMindset",
      "A warm welcome to our 8 new summer engineering interns! Can't wait to see the impactful features you ship over the next 12 weeks. 💻 #Internship",
      "Behind our diverse team: 42% female leadership, 18 nationalities, and 1 shared passion for democratizing social media tools. 🌈 #DiversityInTech",
      "How we handle mistakes: No blame games, only blameless post-mortems and shared learning documentation. We fail fast and grow together! 📈 #GrowthMindset",
      "Happy Global Wellness Day! Taking time away from screens to stretch, hydrate, and take a peaceful walk around the neighborhood. 🚶‍♀️💧 #HealthFirst",
      "Throwback to our company-wide karaoke night in Austin! Some voices were heavenly, others were... enthusiastic! 🎤🎶 #TeamFun",
      "Autonomous teams do not need micromanagement; they need clear context, unyielding trust, and high standards. 🚀 #LeadershipPrinciples",
      "Shoutout to our Customer Support champions who maintained a 98.4% CSAT score this month while resolving 4,000+ tickets! 🏆 #CustomerLove",
      "Celebrating {name} on completing their first marathon this weekend! The discipline you bring to running reflects in your clean code! 🏅🏃‍♂️ #Marathon",
      "How we celebrate small wins: every time someone ships a major customer request, a virtual confetti gong sounds across Slack! 🎉🔔 #WinTogether",
      "We believe great ideas can come from anywhere in the organization. Junior interns and senior execs have equal voice in brainstorming. 💡 #FlatOrg",
      "Our quarterly game night tournament: Super Smash Bros championship match got intense! Winner takes the golden keyboard trophy. 🎮🏆 #GamerLife",
      "Designing our virtual workspace to spark spontaneous collisions of creative thought. Distance should never hinder collaboration! 🌐 #RemoteFirst",
      "What being on-call looks like when you have a supportive team: zero panic, clear runbooks, and teammates who jump in to assist. 🛡️ #DevOpsCulture",
      "Taking time on Friday afternoon to write peer appreciation notes. Gratitude changes the entire energy of a team! 💌 #Gratitude",
      "Work hard, be kind, stay curious, and build things people genuinely love. That is the NovaTech philosophy in a nutshell! ✨ #Mission"
    ],
    industry: [
      "The social media landscape is shifting at breakneck speed. Here is what is defining 2026: {industryTrend}. What is your take? 📊 #IndustryInsights",
      "Thought piece: {industryTake}. Do you agree or disagree? Let's debate in the comments! 💬 #SocialStrategy #MarketingDebate",
      "Data deep-dive: Why algorithmic feeds are phasing out traditional hashtags in favor of raw conversational semantics. 🤖 #AlgorithmShift",
      "Short-form video vs. Carousels: Which format actually yields higher bottom-line customer acquisition in 2026? Here is the data: 📑 #DataStudy",
      "The death of vanity metrics: Why savvy CMOs are trading follower counts for private share counts and save velocity. 📉📈 #MarketingAnalytics",
      "How creator-led social distribution is outperforming traditional corporate brand advertising across every B2B vertical. 🚀 #CreatorEconomy",
      "The impact of generative AI on creative workflows: Are teams producing 10x more content, or 10x better content? Let's discuss. 🎨 #GenerativeAI",
      "Why community-led growth is the ultimate economic moat for modern software brands in an era of saturated ad networks. 🏰 #CommunityGrowth",
      "Cross-platform audience fragmentation is at an all-time high. Why omnichannel orchestration is no longer optional. 🌐 #OmnichannelStrategy",
      "Social search behavior is disrupting Google among Gen Z and Millennials. Are your social profiles SEO optimized? 🔍 #SocialSEO",
      "The evolution of B2B social: Why humanizing your executive leadership on LinkedIn drives higher pipeline than paid ads. 👔 #B2BGrowth",
      "Privacy regulations and cookie deprecation: How first-party social listening provides the cleanest signal for market intent. 🛡️ #DataPrivacy",
      "Micro-influencers vs Mega-celebrities: The numbers reveal why 10 accounts with 15k followers beat 1 account with 500k followers every time. 🎯 #InfluencerROI",
      "Analyzing the rise of zero-click content: Why platforms reward posts that keep users inside the feed instead of sending them out. 🛑 #ContentTactics",
      "The psychological mechanics of high-converting social hooks: Breaking down 10 viral openings that hooked millions of viewers. 🧠🪝 #Copywriting",
      "Are stories and ephemeral content losing steam to permanent referenceable posts? Here is what our 500M post study discovered: 📊 #Research",
      "The convergence of social media and e-commerce: Social commerce checkout rates have surged 34% year-over-year. 🛍️ #SocialCommerce",
      "Why brand voice consistency across 5 platforms is 10x harder than it looks, and how automated brand guidelines solve it. 🗣️ #BrandIdentity",
      "The real reason organic reach fluctuates: It is rarely an algorithm penalty and almost always an audience saturation cycle. 🔄 #AlgorithmTruths",
      "How high-growth startups are using meme marketing to communicate complex enterprise value propositions without being boring. 😂💡 #MemeMarketing",
      "Social listening for crisis prevention: How analyzing sentiment velocity can detect PR flare-ups hours before they escalate. 🚨 #PRStrategy",
      "The ROI of employee advocacy: Why your team members' personal profiles get 8x more engagement than your brand page. 👥 #EmployeeAdvocacy",
      "Podcast snippets as the core engine of omnichannel social distribution: The exact repurposing framework top media brands use. 🎙️ #Podcasting",
      "The shifting economics of creator sponsorships: CPMs, performance commissions, and why affiliate equity deals are taking over. 💵 #CreatorDeals",
      "Why interactive polls, quizzes, and open stickers are the highest ROI algorithmic stimulants on Instagram and LinkedIn today. 📊 #InteractiveContent",
      "Dark social: Over 70% of digital sharing occurs via private DMs, Slack, and WhatsApp. How do you measure what you cannot see? 🕵️‍♂️ #DarkSocial",
      "The rise of asynchronous video customer service: Turning angry tweets into delighted brand evangelists with 30-second personalized clips. 📹 #CX",
      "How algorithmic fatigue is reshaping consumer screen time, and why quiet, mindful content is winning attention. 🌿 #DigitalWellbeing",
      "Predictive analytics vs Historical analytics: Why looking in the rearview mirror is costing brands millions in wasted ad spend. 🔮 #PredictiveAnalytics",
      "The future of social media suites: Why fragmented single-point tools are consolidating into unified intelligence ecosystems. 🪐 #SocialTech"
    ],
    promotion: [
      "Flash Announcement! ⚡ Upgrade to NovaTech Pro today and get 3 months at 50% off! Use code {promoCode} at checkout. 🚀 #SaaSDeal #NovaTech",
      "Ready to 10x your social workflow? Unlock unlimited scheduling, sentiment heatmaps, and team seats. Claim code {promoCode} today! 🔑 #LevelUp",
      "Stop wasting 15 hours a week manually copy-pasting posts across tabs. Try NovaTech Pro free for 14 days — no credit card needed! ⏱️ #WorkSmarter",
      "Exclusive Founder Special: The first 100 startups to use code {promoCode} get our Advanced Analytics add-on free for 1 full year! 💼 #StartupDeal",
      "Double your reach without doubling your effort! Join 50,000+ ambitious marketers scaling with NovaTech. Link in bio! 📈 #SocialGrowth",
      "End of Quarter Exclusive: Lock in our Enterprise Plan at our legacy annual rate before prices adjust next month! Code: {promoCode} 🛡️ #EnterpriseSaaS",
      "Tired of clunky, outdated social media tools? Switch to NovaTech today and we will import your entire historical archive in 1 click! 🔄 #SwitchToPulse",
      "Empower your marketing team with the #1 rated social suite of 2026. Request a 15-minute live demo and receive a free team seat! 🎁 #MarketingTech",
      "Spring Growth Kickoff: Use promo code {promoCode} to save $200 on our Annual Business Tier. Offer ends this Sunday at midnight! ⏰ #Promo",
      "Calling all digital agencies: Scale 50 client profiles effortlessly with our white-label agency portal. Book your guided walkthrough! 🏢 #AgencyLife",
      "Unlock the full power of predictive posting times and brand tone radars. Use code {promoCode} for instant access! ✨ #ContentIntelligence",
      "Don't let manual social scheduling hold back your brand. Upgrade to NovaTech and streamline your entire publication pipeline today! 🚀 #Productivity",
      "Special creator bundle: Get NovaTech Pro + Our Viral Hook Masterclass for only $29/mo! Use code {promoCode} at signup. 🎓 #CreatorEconomy",
      "Looking for a reliable Hootsuite or Sprout alternative that does not break the bank? See why 2,000+ brands switched this quarter! 💡 #SmartChoice",
      "Get complete visibility over your cross-platform performance. Start your free 14-day trial of NovaTech today! 📊 #DataDrivenMarketing",
      "Limited Time: Refer a fellow marketer to NovaTech and both of you will receive a $50 subscription credit automatically! 🤝 #ReferralBonus",
      "Supercharge your team's creative output: Seamless approval workflows, unified assets, and automated scheduling in one place. Try it now! 🛠️ #Teamwork",
      "Holiday Flash Sale: 40% off all quarterly and annual subscriptions when you checkout with code {promoCode}! Don't miss out! 🎁 #HolidaySpecial",
      "Say goodbye to missed posting deadlines and fragmented comment notifications. Experience SocialPulse for free today! 🌟 #SocialMediaSuite",
      "Ready to dominate your social niche in 2026? Equip your business with the ultimate social command center. Sign up now! 🏁 #GrowthHacks",
      "Special offer for non-profits and registered educational institutions: Apply code {promoCode} for 60% off lifetime access! 🎗️ #GivingBack",
      "Transform passive scrollers into passionate brand advocates. Start your NovaTech journey today — get started in under 2 minutes! ⚡ #QuickStart",
      "Experience why top social managers rate NovaTech 4.9/5 stars across all review platforms. Click the link to start free! ⭐⭐⭐⭐⭐ #TopRated",
      "Elevate your social game with deep AI insights, custom executive dashboards, and instant stream listening. Code: {promoCode} 🔮 #NextGenTech",
      "Work from anywhere with our award-winning desktop and mobile companion apps. Download free and take control of your feeds! 📱 #MobileProductivity",
      "Last chance to claim your 2026 Early Adopter tier pricing with code {promoCode}! Once it expires, it is gone forever. ⏳ #EarlyAdopter",
      "One dashboard to rule them all: Twitter, Instagram, LinkedIn, Facebook, and TikTok. Consolidate your stack today! 🌐 #OmnichannelSaaS",
      "Ready for real organic growth? NovaTech gives you the precise posting windows your audience actually responds to. Try it free! 🎯 #BestTimes",
      "Boost collaboration between your copywriters, designers, and executives. Test our automated approval pipeline today! 👥 #Workflows",
      "Join the social revolution. Over 1 million posts scheduled and counting. Start your free trial of NovaTech today! 🚀 #JoinTheCommunity"
    ],
    milestone: [
      "We just crossed {milestoneCount}! 🥳 We are completely speechless and immensely grateful to every single user on this journey. #Milestone #NovaTech",
      "2 years ago, NovaTech was an idea scribbled on a napkin. Today, our community just reached {milestoneCount}! Thank you all! 🥂 #Growth #StartupLife",
      "Huge milestone unlocked: Over 100,000 weekly active brands using SocialPulse to power their social presence! 🚀 #CelebrateWins",
      "We just recorded our 10,000th 5-star customer review! 🌟 Our engineering and support squads are celebrating with cake today! 🍰 #CustomerLove",
      "Milestone alert: 500 million social impressions tracked and analyzed through NovaTech servers this year alone! 📊 #BigData #Scale",
      "Happy 2nd Birthday to NovaTech! 🎉 From a team of 3 to 65 passionate builders across 14 countries. The journey has just begun! 🎂 #Anniversary",
      "Our team just reached zero open customer support tickets for the 5th week in a row! Fast, empathetic support is our superpower. 🛡️ #CSExcellence",
      "Milestone achieved: NovaTech has now helped creators and brands save an estimated 2,500,000 hours of manual posting time! ⏰ #TimeSaved",
      "Proud to share: Our mobile app just surpassed 250,000 downloads across the App Store and Google Play! 📱✨ #MobileGrowth",
      "We just hit 1,000 enterprise customers managing 50+ social accounts on our dedicated cloud infrastructure! 🏢 #EnterpriseSaaS",
      "Cheers to 100 releases shipped in 2026! Our engineering momentum is higher than ever, and we have zero plans to slow down. 💻💨 #ShippingVelocity",
      "We crossed 50,000 members in our official creator and marketer community! What an incredible hub of shared wisdom! 🌐 #CommunityMilestone",
      "Milestone: NovaTech has officially processed our 1-billionth webhook event with 99.999% reliability! Rock-solid infrastructure! 🔒 #HighScale",
      "Our blog and educational guides just crossed 1,000,000 organic monthly readers! Knowledge sharing is at our core. 📚 #ContentMarketing",
      "We just celebrated our 50th team hire! Welcome to our newest engineers, designers, and customer champions! 🎈 #TeamGrowth #Hiring",
      "Milestone: Over 10,000 brand campaigns planned and executed seamlessly inside our interactive calendar! 🗓️✨ #CampaignSuccess",
      "Excited to announce that NovaTech has officially achieved full carbon neutrality across all cloud compute nodes! 🌿🌍 #GreenTech",
      "We just surpassed $10M in Annual Recurring Revenue while maintaining profitability and customer independence! 📈 #BootstrappedSpirit",
      "Community Shoutout: Our open-source UI icon pack just passed 50,000 GitHub stars! Proud to give back to the dev ecosystem! ⭐ #OpenSource",
      "Milestone unlocked: Our Best Times To Post algorithm has optimized over 20,000,000 individual publication schedules! ⏰🎯 #SmartTech",
      "We just passed 10,000 attendees registered for our upcoming virtual summit! It is going to be unforgettable. 🎟️ #PulseCon",
      "Celebrating 500 consecutive days without an unscheduled system outage! Reliability is our promise to you. 🛡️ #UptimeGuaranteed",
      "Our interactive Brand Tone Analyzer has scanned over 10,000,000 historical posts to assist creators worldwide! 🧠 #ContentIntel",
      "We just partnered with our 100th marketing agency managing multi-brand social portfolios! Welcome to the family! 🤝 #AgencyPartners",
      "Milestone: Over 50,000 video reels and carousels subtitled and formatted automatically in our creative studio! 🎥 #VideoMarketing",
      "Our customer advocacy referral program has officially paid out over $250,000 to our incredible community ambassadors! 💸 #Ambassadors",
      "We just completed our 1,000th customer interview! Every product feature we build comes directly from your real stories. 🗣️ #UserDriven",
      "Proud moment: NovaTech was selected as the exclusive social management partner for 15 international tech conferences! 🎙️ #EventTech",
      "Milestone: 250,000 dynamic links generated and tracked through our high-converting Link In Bio suite! 🔗 #LinkInBio",
      "To every founder, creator, social media manager, and agency leader who opened NovaTech today: this milestone belongs to YOU! ❤️ #Grateful"
    ]
  };

  /* ==========================================================================
     SECTION 2: STATE MANAGEMENT & LOCAL PERSISTENCE
     ========================================================================== */

  const STORAGE_KEYS = {
    USER_POSTS: 'socialpulse_user_posts',
    USER_DRAFTS: 'socialpulse_user_drafts',
    SETTINGS: 'socialpulse_settings',
    BRAND_PROFILE: 'socialpulse_brand_profile',
    STREAMS_INTERACTIONS: 'socialpulse_streams_interactions',
    RSS_FEEDS: 'socialpulse_rss_feeds',
    RSS_AUTOPOST: 'socialpulse_rss_autopost_v1',
    CONNECTED_ACCOUNTS: 'socialpulse_connected_accounts_v1',
    SIDEBAR_SECTIONS: 'socialpulse_sidebar_sections_v1',
    CUSTOM_EVENTS: 'socialpulse_custom_events_v1',
    NOTIFICATIONS: 'socialpulse_notifications_v1',
    LISTENING_TOPICS: 'socialpulse_listening_topics_v1',
    BUZZ_SEEN: 'socialpulse_buzz_seen_v1',
    AD_CONNECTIONS: 'socialpulse_ad_connections_v1',
    AD_CAMPAIGNS: 'socialpulse_ad_campaigns_v1',
    INBOX_MESSAGES: 'socialpulse_inbox_messages_v1',
    APPROVAL_QUEUE: 'socialpulse_approval_queue_v1',
    CRM_LEADS: 'socialpulse_crm_leads_v1',
    EVERGREEN_LIBRARY: 'socialpulse_evergreen_library_v1',
    HASHTAG_GROUPS: 'socialpulse_hashtag_groups_v1',
    START_PAGE: 'socialpulse_start_page_v1'
  };

  const DEFAULT_CONNECTED_ACCOUNTS = [
    { platform: 'twitter', handle: '@NovaTechHQ', connectedAt: '2025-01-10T08:00:00Z', syncDepthDays: 730, active: true },
    { platform: 'instagram', handle: '@novatech.io', connectedAt: '2025-01-12T09:30:00Z', syncDepthDays: 730, active: true },
    { platform: 'facebook', handle: 'NovaTech Solutions', connectedAt: '2025-01-15T10:00:00Z', syncDepthDays: 730, active: true },
    { platform: 'linkedin', handle: 'NovaTech Enterprise', connectedAt: '2025-01-18T14:15:00Z', syncDepthDays: 730, active: true },
    { platform: 'tiktok', handle: '@novatech_official', connectedAt: '2025-02-01T11:00:00Z', syncDepthDays: 730, active: true }
  ];

  const state = {
    currentView: 'dashboard',
    connectedAccounts: [],   // Active connected social accounts
    dailyData: [],           // Generated 730-day historical time-series
    posts: [],               // Published, scheduled, and draft posts
    streams: {},             // Platform-keyed stream items
    rssFeeds: [],            // User & curated RSS feeds
    rssAutoPost: {
      enabled: false,
      platforms: ['twitter', 'linkedin'],
      mode: 'schedule',      // 'schedule' | 'publish'
      includeImage: true,
      includeSnippet: true,
      totalAutoPosted: 0
    },
    selectedPlatforms: ['twitter'], // For composer multi-select
    modalSelectedPlatforms: ['twitter'], // Independent selection for Quick Compose modal
    compose: {
      text: '',
      media: [],
      scheduledDate: '',
      scheduledTime: '',
      selectedPlatforms: ['twitter']
    },
    analytics: {
      startDate: null,
      endDate: null,
      compareStartDate: null,
      compareEndDate: null,
      comparisonEnabled: false,
      selectedPlatform: 'all',
      preset: '30d',
      comparePreset: 'wow',
      tableSort: { field: 'engagement', direction: 'desc' }
    },
    bestTimes: {
      selectedPlatform: 'twitter',
      goal: 'engagement',
      selectedSlot: null
    },
    streamsFilter: {
      searchQuery: '',
      filterType: 'all'
    },
    contentIntel: {
      scanned: false,
      scanning: false,
      brandProfile: null,
      suggestions: [],
      activeTab: 'script'
    },
    scriptStudio: {
      idea: '',
      platform: 'tiktok',
      duration: 'short',
      goal: 'retention',
      currentScript: null
    },
    captionsStudio: {
      topic: 'Scaling multi-channel social media without burning out',
      tone: 'authoritative',
      activePlatform: 'twitter',
      generatedCaptions: {}
    },
    calendar: {
      currentMonth: new Date().getMonth(),
      currentYear: new Date().getFullYear(),
      platformFilter: 'all',
      selectedPost: null,
      showNotableDates: true,
      notableDateCategories: ['holiday', 'awareness', 'social', 'ecommerce'],
      customEvents: []           // User-added special events / reminders
    },
    notifications: {
      items: [],                 // Dashboard notification cards
      unreadCount: 0
    },
    socialListening: {
      followedTopics: ['politics', 'technology', 'entertainment', 'education', 'people'],
      customTopics: [],
      selectedPlatform: 'all',
      searchQuery: '',
      seenIds: [],
      trends: []
    },
    ads: {
      selectedPlatform: 'all',
      statusFilter: 'all',
      connections: {},
      campaigns: []
    },
    inbox: {
      activeTab: 'messages',
      platformFilter: 'all',
      typeFilter: 'all',
      statusFilter: 'open',
      searchQuery: '',
      messages: [],
      approvals: [],
      leads: []
    },
    library: {
      activeTab: 'evergreen',
      autoRecycleEnabled: true,
      items: [],
      parsedBatch: []
    },
    settings: {
      darkMode: true,
      themeMode: 'dark',
      sidebarCollapsed: false,
      autoRefreshStreams: false
    }
  };

  /**
   * Safe localStorage helper with error resilience
   */
  const storage = {
    get(key, defaultValue) {
      try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
      } catch (err) {
        console.warn(`[SocialPulse] Could not read localStorage key "${key}":`, err);
        return defaultValue;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        console.warn(`[SocialPulse] Could not write localStorage key "${key}":`, err);
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (err) {
        console.warn(`[SocialPulse] Could not delete localStorage key "${key}":`, err);
      }
    }
  };

  /* ==========================================================================
     SECTION 3: UTILITY & HELPER FUNCTIONS
     ========================================================================== */

  /**
   * Generates a RFC4122 compliant UUID v4 string
   */
  function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Formats numbers into human-readable compact notation (e.g. 1.2K, 3.4M)
   */
  function formatNumber(num) {
    if (num === null || num === undefined || isNaN(num)) return '0';
    const n = Math.abs(Number(num));
    if (n >= 1_000_000_000) {
      return (n / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B';
    }
    if (n >= 1_000_000) {
      return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (n >= 1_000) {
      return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return n.toLocaleString();
  }

  /**
   * Formats a date object or timestamp into clean string (e.g. "Nov 23, 2026")
   */
  function formatDate(d, includeTime = false) {
    if (!d) return '';
    const date = d instanceof Date ? d : new Date(d);
    if (isNaN(date.getTime())) return '';
    const options = {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    };
    if (includeTime) {
      options.hour = 'numeric';
      options.minute = '2-digit';
      options.hour12 = true;
    }
    return date.toLocaleDateString('en-US', options);
  }

  /**
   * Returns human-readable relative time string (e.g. "2h ago", "yesterday", "3w ago")
   */
  function timeAgo(dateInput) {
    if (!dateInput) return '';
    const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 0) {
      // Future date
      const futureSecs = Math.abs(seconds);
      if (futureSecs < 60) return 'in moments';
      if (futureSecs < 3600) return `in ${Math.floor(futureSecs / 60)}m`;
      if (futureSecs < 86400) return `in ${Math.floor(futureSecs / 3600)}h`;
      if (futureSecs < 604800) return `in ${Math.floor(futureSecs / 86400)}d`;
      return `in ${Math.floor(futureSecs / 604800)}w`;
    }

    if (seconds < 45) return 'just now';
    if (seconds < 90) return '1m ago';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 7200) return '1h ago';
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 172800) return 'yesterday';
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`;
    if (seconds < 31536000) return `${Math.floor(seconds / 2592000)}mo ago`;
    return `${Math.floor(seconds / 31536000)}y ago`;
  }

  /**
   * Numeric clamp helper
   */
  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  /**
   * Standard debounce utility
   */
  function debounce(fn, ms = 250) {
    let timeoutId;
    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  /**
   * Escapes HTML strings to prevent XSS
   */
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Safe DOM selector that never throws
   */
  function $(selector, context = document) {
    try {
      return context.querySelector(selector);
    } catch (e) {
      return null;
    }
  }

  /**
   * Safe DOM selector all
   */
  function $$(selector, context = document) {
    try {
      return Array.from(context.querySelectorAll(selector));
    } catch (e) {
      return [];
    }
  }

  /**
   * Picks a random element from an array
   */
  function pickRandom(arr) {
    if (!arr || !arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /**
   * Replaces template tags with realistic random vocabulary
   */
  function fillTemplate(templateStr) {
    let text = templateStr;
    text = text.replace(/{feature}/g, () => pickRandom(WORD_BANKS.features));
    text = text.replace(/{benefit}/g, () => pickRandom(WORD_BANKS.benefits));
    text = text.replace(/{tip}/g, () => pickRandom(WORD_BANKS.tips));
    text = text.replace(/{name}/g, () => pickRandom(WORD_BANKS.names));
    text = text.replace(/{team}/g, () => pickRandom(WORD_BANKS.teams));
    text = text.replace(/{passion}/g, () => pickRandom(WORD_BANKS.passions));
    text = text.replace(/{partner}/g, () => pickRandom(WORD_BANKS.partners));
    text = text.replace(/{achievement}/g, () => pickRandom(WORD_BANKS.achievements));
    text = text.replace(/{milestoneCount}/g, () => pickRandom(WORD_BANKS.milestoneCounts));
    text = text.replace(/{promoCode}/g, () => pickRandom(WORD_BANKS.promoCodes));
    text = text.replace(/{industryTrend}/g, () => pickRandom(WORD_BANKS.industryTrends));
    text = text.replace(/{industryTake}/g, () => pickRandom(WORD_BANKS.industryTakes));
    return text;
  }

  /**
   * Formats a Date as local YYYY-MM-DD for <input type="date"> without UTC day-shift
   */
  function toLocalDateInputValue(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return '';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /**
   * Returns start and end Date objects for preset strings
   */
  function getDateRange(preset) {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setHours(0, 0, 0, 0);

    switch (preset) {
      case '7d':
        start.setDate(end.getDate() - 6);
        break;
      case '30d':
        start.setDate(end.getDate() - 29);
        break;
      case '90d':
        start.setDate(end.getDate() - 89);
        break;
      case 'this-month':
      case 'thisMonth':
        start.setDate(1);
        break;
      case 'last-month':
      case 'lastMonth': {
        const firstOfThisMonth = new Date(end.getFullYear(), end.getMonth(), 1);
        const lastOfLastMonth = new Date(firstOfThisMonth - 1);
        end.setTime(lastOfLastMonth.getTime());
        end.setHours(23, 59, 59, 999);
        start.setTime(new Date(end.getFullYear(), end.getMonth(), 1).getTime());
        start.setHours(0, 0, 0, 0);
        break;
      }
      case 'this-quarter':
      case 'thisQuarter': {
        const quarter = Math.floor(end.getMonth() / 3);
        start.setMonth(quarter * 3, 1);
        break;
      }
      case 'this-year':
      case 'thisYear':
        start.setMonth(0, 1);
        break;
      case 'last-year':
      case 'lastYear':
        end.setFullYear(end.getFullYear() - 1, 11, 31);
        end.setHours(23, 59, 59, 999);
        start.setFullYear(end.getFullYear(), 0, 1);
        start.setHours(0, 0, 0, 0);
        break;
      case 'all-time':
      case 'allTime':
        start.setDate(end.getDate() - 729); // 2 full years
        break;
      default:
        start.setDate(end.getDate() - 29);
    }
    return { start, end };
  }

  /**
   * Computes the comparison period range matching the duration of the current period
   */
  function getComparisonDateRange(startDate, endDate, comparePreset = 'wow') {
    const s = new Date(startDate);
    s.setHours(0, 0, 0, 0);
    const e = new Date(endDate);
    e.setHours(23, 59, 59, 999);
    const durationMs = Math.max(24 * 60 * 60 * 1000, e.getTime() - s.getTime());
    const durationDays = Math.max(1, Math.round(durationMs / (24 * 60 * 60 * 1000)));

    let compStart = new Date(s);
    let compEnd = new Date(e);

    switch (comparePreset) {
      case 'wow': { // Week over week: shifted 7 days prior
        compStart = new Date(s.getTime() - 7 * 24 * 60 * 60 * 1000);
        compEnd = new Date(e.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      }
      case 'mom': { // Month over month: immediately preceding period of equivalent duration
        compEnd = new Date(s.getTime() - 1);
        compStart = new Date(compEnd.getTime() - (durationDays * 24 * 60 * 60 * 1000) + 1);
        break;
      }
      case 'qoq': { // Quarter over quarter: shifted 90 days prior
        compStart = new Date(s.getTime() - 90 * 24 * 60 * 60 * 1000);
        compEnd = new Date(e.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      }
      case 'yoy': { // Year over year: shifted 365 days prior
        compStart = new Date(s.getTime() - 365 * 24 * 60 * 60 * 1000);
        compEnd = new Date(e.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      }
      default: {
        compEnd = new Date(s.getTime() - 1);
        compStart = new Date(compEnd.getTime() - (durationDays * 24 * 60 * 60 * 1000) + 1);
      }
    }

    compStart.setHours(0, 0, 0, 0);
    compEnd.setHours(23, 59, 59, 999);
    return { start: compStart, end: compEnd };
  }

  /* ==========================================================================
     SECTION 4: DEMO DATA GENERATION ENGINE
     ========================================================================== */

  /**
   * Generates realistic 730-day (2-year) time-series metrics for all 5 platforms
   * Follows weekly cycle, seasonal patterns, 50%+ gradual growth, and random noise
   */
  /**
   * Generates time-series daily metrics for a single platform over a specified number of days
   */
  function generatePlatformDailyData(platformKey, totalDays = 730, customHandle = '') {
    const dailyData = [];
    const now = new Date();
    const platform = PLATFORMS[platformKey] || PLATFORMS.twitter;
    const base = platform.baseEngagement;
    let followers = platform.startFollowers;

    for (let i = totalDays - 1; i >= 0; i--) {
      const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dayOfWeek = currentDate.getDay();
      const month = currentDate.getMonth();

      const timelineProgress = (totalDays - i) / Math.max(1, totalDays);
      const growthFactor = 1.0 + (timelineProgress * 0.55);

      let weeklyMultiplier = 1.0;
      if (dayOfWeek === 2 || dayOfWeek === 3 || dayOfWeek === 4) {
        weeklyMultiplier = 1.22;
      } else if (dayOfWeek === 1 || dayOfWeek === 5) {
        weeklyMultiplier = 1.02;
      } else {
        weeklyMultiplier = 0.82;
      }

      let seasonalMultiplier = 1.0;
      if (month === 9 || month === 10 || month === 11) {
        seasonalMultiplier = 1.28;
      } else if (month === 5 || month === 6 || month === 7) {
        seasonalMultiplier = 0.88;
      } else if (month === 2 || month === 3 || month === 4) {
        seasonalMultiplier = 1.05;
      }

      let pWeekly = weeklyMultiplier;
      if (platformKey === 'linkedin') {
        pWeekly = (dayOfWeek >= 1 && dayOfWeek <= 5) ? 1.35 : 0.45;
      } else if (platformKey === 'tiktok' || platformKey === 'instagram') {
        if (dayOfWeek === 0 || dayOfWeek === 6) pWeekly = 1.05;
      }

      const noise = 0.8 + (Math.random() * 0.4);
      const combinedFactor = growthFactor * pWeekly * seasonalMultiplier * noise;

      const likes = Math.max(5, Math.round(base.likes * combinedFactor));
      const comments = Math.max(1, Math.round(base.comments * combinedFactor));
      const shares = Math.max(1, Math.round(base.shares * combinedFactor));
      const reach = Math.max(100, Math.round(base.reach * combinedFactor));
      const impressions = Math.round(reach * (1.25 + (Math.random() * 0.35)));
      const clicks = Math.round((likes + comments) * (0.2 + (Math.random() * 0.25)));

      const dailyFollowerDrift = (platform.startFollowers / Math.max(1, totalDays)) * (0.8 + Math.random() * 0.45) * growthFactor;
      followers += Math.round(dailyFollowerDrift);

      dailyData.push({
        date: currentDate,
        platform: platformKey,
        likes,
        comments,
        shares,
        reach,
        impressions,
        clicks,
        followers
      });
    }

    return dailyData;
  }

  /**
   * Generates procedural time-series across all currently connected platforms
   */
  function generateDailyData() {
    const dailyData = [];
    const connected = (state.connectedAccounts && state.connectedAccounts.length)
      ? state.connectedAccounts
      : DEFAULT_CONNECTED_ACCOUNTS;

    connected.forEach(acc => {
      const days = acc.syncDepthDays || 730;
      dailyData.push(...generatePlatformDailyData(acc.platform, days, acc.handle));
    });

    return dailyData;
  }

  /**
   * Generates rich historical posts for a single platform
   */
  function generatePlatformHistoricalPosts(platformKey, totalPosts = 110, totalDays = 730, customHandle = '') {
    const posts = [];
    const now = new Date();
    const formats = ['text', 'image', 'video', 'carousel'];
    const pConfig = PLATFORMS[platformKey] || PLATFORMS.twitter;
    const handleTag = customHandle ? customHandle.replace(/^@/, '') : 'NovaTech';

    for (let i = 0; i < totalPosts; i++) {
      const dayOffset = Math.floor(Math.random() * Math.max(1, totalDays - 1));
      const postDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOffset);
      const postHour = Math.floor(Math.random() * 24);
      const postMinute = Math.floor(Math.random() * 60);
      postDate.setHours(postHour, postMinute, 0, 0);

      const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
      let format = pickRandom(formats);
      if (platformKey === 'tiktok') {
        format = 'video';
      } else if (platformKey === 'instagram' && format === 'text') {
        format = 'image';
      }

      const templateList = CONTENT_TEMPLATES[topic] || CONTENT_TEMPLATES.product;
      const rawText = pickRandom(templateList);
      const filledText = fillTemplate(rawText);

      const hashtags = [
        `#${handleTag}`,
        `#${topic.charAt(0).toUpperCase() + topic.slice(1)}`,
        pickRandom(WORD_BANKS.genericHashtags)
      ];

      const base = pConfig.baseEngagement;
      const ageRatio = (totalDays - dayOffset) / Math.max(1, totalDays);
      const viralMultiplier = Math.random() < 0.05 ? 3.5 : (0.7 + Math.random() * 0.6);

      const likes = Math.round(base.likes * (1 + ageRatio * 0.5) * viralMultiplier);
      const comments = Math.round(base.comments * (1 + ageRatio * 0.5) * viralMultiplier);
      const shares = Math.round(base.shares * (1 + ageRatio * 0.5) * viralMultiplier);
      const reach = Math.round(base.reach * (1 + ageRatio * 0.5) * viralMultiplier);

      posts.push({
        id: generateId(),
        platform: platformKey,
        text: filledText,
        date: postDate,
        status: 'published',
        format,
        topics: [topic],
        hashtags,
        engagement: {
          likes,
          comments,
          shares,
          reach
        }
      });
    }

    return posts;
  }

  /**
   * Generates 550+ rich historical posts spread across connected platforms
   */
  function generateHistoricalPosts() {
    const posts = [];
    const connected = (state.connectedAccounts && state.connectedAccounts.length)
      ? state.connectedAccounts
      : DEFAULT_CONNECTED_ACCOUNTS;

    const postsPerPlatform = Math.max(25, Math.round(560 / Math.max(1, connected.length)));

    connected.forEach(acc => {
      const days = acc.syncDepthDays || 730;
      posts.push(...generatePlatformHistoricalPosts(acc.platform, postsPerPlatform, days, acc.handle));
    });

    posts.sort((a, b) => b.date - a.date);
    return posts;
  }

  /**
   * Generates scheduled future posts and draft posts
   */
  function generateScheduledAndDraftPosts() {
    const scheduledPosts = [];
    const drafts = [];
    const now = new Date();
    const platformKeys = Object.keys(PLATFORMS);

    // 10 Scheduled posts over the upcoming 14 days
    for (let i = 1; i <= 10; i++) {
      const scheduledDate = new Date(now);
      scheduledDate.setDate(now.getDate() + Math.floor(i * 1.3));
      scheduledDate.setHours(9 + (i % 8), (i * 15) % 60, 0, 0);

      const platformKey = platformKeys[i % platformKeys.length];
      const topic = TOPICS[i % TOPICS.length];
      const template = pickRandom(CONTENT_TEMPLATES[topic]);
      const text = fillTemplate(template);

      scheduledPosts.push({
        id: generateId(),
        platform: platformKey,
        text,
        date: scheduledDate,
        status: 'scheduled',
        format: i % 2 === 0 ? 'image' : 'text',
        topics: [topic],
        hashtags: ['#NovaTech', '#SocialPulse', `#${topic}`],
        engagement: { likes: 0, comments: 0, shares: 0, reach: 0 }
      });
    }

    // 4 Draft posts
    const draftTemplates = [
      "Draft idea: We are testing a new hypothesis around {feature}. Should we make this a standalone module? What do you think?",
      "Upcoming announcement: Big partnership in the works with {partner}! Will announce full details on Tuesday. Stay tuned ✨",
      "Customer story: How one 5-person agency used NovaTech to scale from 2 clients to 30 without burning out. Draft outline...",
      "Quarterly recap bullet points: 1) Shipped {feature}, 2) Scaled community, 3) 99.99% uptime. Finalizing copy."
    ];

    draftTemplates.forEach((t, idx) => {
      drafts.push({
        id: generateId(),
        platform: platformKeys[idx % platformKeys.length],
        text: fillTemplate(t),
        date: new Date(now.getTime() - idx * 3600000 * 5),
        status: 'draft',
        format: 'text',
        topics: ['behindTheScenes'],
        hashtags: ['#Draft', '#NovaTech'],
        engagement: { likes: 0, comments: 0, shares: 0, reach: 0 }
      });
    });

    return { scheduledPosts, drafts };
  }

  /**
   * Generates realistic stream items for a single platform
   */
  function generateSinglePlatformStreamItems(pKey, customHandle = '') {
    const items = [];
    const now = new Date();
    const sampleStreamMessages = [
      "Just tried your new {feature} and it saved my team 3 hours today alone! Mind blown 🤯",
      "Is there an official API endpoint to query sentiment scores directly into Slack?",
      "Loving the new dark mode aesthetics on the analytics charts. So clean!",
      "Hey team, does NovaTech support automated carousel publishing for Instagram yet?",
      "Our agency just migrated 40 client accounts from our previous tool to NovaTech. Butter smooth!",
      "Super excited for PulseCon 2026! Will the keynote recordings be available for ticket holders?",
      "Quick question regarding billing: can we add custom purchase order numbers to monthly invoices?",
      "The latest speed optimizations are noticeable. Dashboard loads in the blink of an eye now! ⚡",
      "Can we request a webhook integration for Discord community moderation?",
      "Your weekly social media tips have completely transformed our team's B2B posting schedule.",
      "Any plans to introduce TikTok carousel post scheduling in the upcoming Q1 roadmap?",
      "The customer success team resolved my ticket in under 4 minutes on a Sunday. Incredible service! 🙌",
      "Can we export white-label PDF executive reports with our own custom agency logo?",
      "Checking out your open positions in Core Engineering! Where can I submit a direct referral?",
      "Plot twist: NovaTech is now our #1 highest ROI software subscription across the entire marketing stack.",
      "Just left a 5-star review on G2! Keep up the brilliant work team @NovaTechHQ!"
    ];

    for (let i = 0; i < 16; i++) {
      const itemDate = new Date(now.getTime() - (i * 3600000 * 2.8) - (Math.random() * 3600000));
      const username = pickRandom(WORD_BANKS.usernames) + (i > 8 ? Math.floor(Math.random() * 99) : '');
      const rawContent = sampleStreamMessages[(i + pKey.length) % sampleStreamMessages.length];
      const content = fillTemplate(rawContent);

      items.push({
        id: generateId(),
        platform: pKey,
        author: {
          username: `@${username}`,
          name: username.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          initials: username.substring(0, 2).toUpperCase()
        },
        content,
        date: itemDate,
        likesCount: Math.floor(Math.random() * 24),
        liked: false,
        replied: false,
        reposted: false,
        replies: []
      });
    }

    return items;
  }

  /**
   * Generates realistic streams/inbox items for connected platforms
   */
  function generateStreamItems() {
    const streams = {};
    const connected = (state.connectedAccounts && state.connectedAccounts.length)
      ? state.connectedAccounts
      : DEFAULT_CONNECTED_ACCOUNTS;

    connected.forEach(acc => {
      streams[acc.platform] = generateSinglePlatformStreamItems(acc.platform, acc.handle);
    });

    return streams;
  }

  /* ==========================================================================
     SECTION 5: CHART.JS THEME & INSTANCE REGISTRY
     ========================================================================== */

  // Global cache of initialized Chart.js instances to allow clean destruction
  const chartRegistry = {
    platformOverview: null,
    engagementTime: null,
    reachImpressions: null,
    platformBreakdown: null,
    followerGrowth: null,
    toneRadar: null,
    formatBar: null,
    adsPerformance: null
  };

  /**
   * Destroys existing chart instance before canvas re-use
   */
  function destroyChart(key) {
    if (chartRegistry[key]) {
      try {
        chartRegistry[key].destroy();
      } catch (err) {
        console.warn(`[SocialPulse] Error destroying chart "${key}":`, err);
      }
      chartRegistry[key] = null;
    }
  }

  /**
   * Applies global Chart.js aesthetic defaults based on current dark or light mode
   */
  function configureChartDefaults() {
    if (typeof Chart === 'undefined') {
      console.warn('[SocialPulse] Chart.js is not loaded globally.');
      return;
    }

    const isDark = state.settings.darkMode !== false;

    Chart.defaults.color = isDark ? '#94a3b8' : '#475569';
    Chart.defaults.borderColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.08)';
    Chart.defaults.font.family = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    Chart.defaults.font.size = 12;
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 8;
    Chart.defaults.plugins.legend.labels.boxHeight = 8;
    Chart.defaults.plugins.legend.labels.padding = 16;
    Chart.defaults.plugins.tooltip.backgroundColor = isDark ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.98)';
    Chart.defaults.plugins.tooltip.titleColor = isDark ? '#f8fafc' : '#0f172a';
    Chart.defaults.plugins.tooltip.bodyColor = isDark ? '#cbd5e1' : '#334155';
    Chart.defaults.plugins.tooltip.borderColor = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.12)';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.plugins.tooltip.displayColors = true;
  }

  /**
   * Activates Dark, Light, or Auto (system-synced) visual theme across body, DOM, meta tags, and re-renders active view
   */
  function applyTheme(modeOrBool) {
    let mode = 'dark';
    if (typeof modeOrBool === 'boolean') {
      mode = modeOrBool ? 'dark' : 'light';
    } else if (modeOrBool === 'light' || modeOrBool === 'dark' || modeOrBool === 'auto') {
      mode = modeOrBool;
    }

    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = mode === 'auto' ? prefersDark : mode === 'dark';

    state.settings.themeMode = mode;
    state.settings.darkMode = isDark;
    const body = document.body;
    const html = document.documentElement;

    if (isDark) {
      body.classList.remove('light-theme', 'theme-light');
      body.classList.add('theme-dark');
      html.classList.remove('light-theme', 'light');
      html.classList.add('dark');
    } else {
      body.classList.remove('theme-dark');
      body.classList.add('light-theme', 'theme-light');
      html.classList.remove('dark');
      html.classList.add('light-theme', 'light');
    }

    $$('#theme-mode-switcher .theme-mode-btn').forEach(btn => {
      const btnMode = btn.getAttribute('data-theme-mode');
      const isAct = btnMode === mode;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });

    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0a0e1a' : '#f8fafc');
    }

    configureChartDefaults();

    // Re-render charts for active view so colors immediately adapt
    if (state.currentView === 'analytics') {
      renderAnalytics();
    } else if (state.currentView === 'dashboard') {
      renderDashboard();
    } else if (state.currentView === 'bestTimes') {
      renderBestTimes();
    } else if (state.currentView === 'contentIntel') {
      renderContentIntel();
    } else if (state.currentView === 'ads') {
      renderAdsManager();
    }

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /* ==========================================================================
     SECTION 6: ROUTER & VIEW ORCHESTRATION (WITH COLLAPSIBLE SIDEBAR)
     ========================================================================== */

  /**
   * Initializes the collapsible sidebar sections from saved localStorage state
   */
  function initSidebarSections() {
    const savedState = storage.get(STORAGE_KEYS.SIDEBAR_SECTIONS, {
      workspace: false,
      growth: false,
      feeds: false,
      accounts: false
    });

    const toggleBtns = $$('[data-section-toggle]');
    toggleBtns.forEach(btn => {
      const sectionKey = btn.getAttribute('data-section-toggle');
      if (!sectionKey) return;
      const isCollapsed = Boolean(savedState[sectionKey]);
      setSidebarSectionState(sectionKey, isCollapsed);
    });
  }

  /**
   * Applies collapsed or expanded state to a specific sidebar section
   */
  function setSidebarSectionState(sectionKey, isCollapsed) {
    if (!sectionKey) return;
    const btn = $(`[data-section-toggle="${sectionKey}"]`);
    if (!btn) return;

    btn.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');

    const targetId = btn.getAttribute('aria-controls');
    let contentEl = targetId ? $(`#${targetId}`) : null;
    if (!contentEl) {
      const parentGroup = btn.closest('.sidebar-section-group, .connected-accounts-wrapper');
      contentEl = parentGroup ? parentGroup.querySelector('.sidebar-section-content') : null;
    }

    if (contentEl) {
      contentEl.classList.toggle('is-collapsed', isCollapsed);
    }
  }

  /**
   * Toggles the collapse/expand state of a sidebar section and persists to storage
   */
  function toggleSidebarSection(sectionKey) {
    if (!sectionKey) return;
    const btn = $(`[data-section-toggle="${sectionKey}"]`);
    if (!btn) return;

    const isCurrentlyExpanded = btn.getAttribute('aria-expanded') === 'true';
    const nextStateCollapsed = isCurrentlyExpanded; // If expanded, collapse it

    setSidebarSectionState(sectionKey, nextStateCollapsed);

    const savedState = storage.get(STORAGE_KEYS.SIDEBAR_SECTIONS, {});
    savedState[sectionKey] = nextStateCollapsed;
    storage.set(STORAGE_KEYS.SIDEBAR_SECTIONS, savedState);

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /**
   * Programmatic view navigation
   * @param {string} viewName - Target view identifier
   * @param {string|null} targetTab - Optional sub-tab (e.g. 'script', 'captions', 'ideas', 'brand')
   */
  function navigateTo(viewName, targetTab = null) {
    if (!viewName) return;

    let requestedTab = targetTab;
    // Normalize name (handle hyphenated, camelCase, and Studio aliases)
    let normalized = viewName.toLowerCase().replace(/view-|-view/g, '');

    if (normalized === 'scriptstudio' || normalized === 'script-studio' || normalized === 'videoscript' || normalized === 'script') {
      normalized = 'contentIntel';
      requestedTab = 'script';
    } else if (normalized === 'captionstudio' || normalized === 'caption-studio' || normalized === 'captions' || normalized === 'captionsstudio') {
      normalized = 'contentIntel';
      requestedTab = 'captions';
    } else if (normalized === 'besttimes' || normalized === 'best-times') {
      normalized = 'bestTimes';
    } else if (normalized === 'contentintel' || normalized === 'content-intel') {
      normalized = 'contentIntel';
      if (!requestedTab) requestedTab = 'script';
    } else if (normalized === 'rssfeed' || normalized === 'rss-feed' || normalized === 'rss') {
      normalized = 'rssFeed';
    } else if (normalized === 'sociallistening' || normalized === 'social-listening' || normalized === 'listening' || normalized === 'buzz') {
      normalized = 'socialListening';
    } else if (normalized === 'ads' || normalized === 'admanager' || normalized === 'ad-manager') {
      normalized = 'ads';
    } else if (normalized === 'inbox' || normalized === 'approvals' || normalized === 'crm') {
      normalized = 'inbox';
    } else if (normalized === 'library' || normalized === 'evergreen' || normalized === 'bulk') {
      normalized = 'library';
    }

    state.currentView = normalized;

    // Close mobile navigation drawer if open
    const sidebar = $('#sidebar');
    const backdrop = $('#sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (backdrop) backdrop.classList.remove('active');

    // 1. Update navigation items
    const navItems = $$('.nav-item, [data-view]');
    navItems.forEach(item => {
      const targetView = item.getAttribute('data-view');
      if (!targetView) return;
      const cleanTarget = targetView.replace(/view-|-view/g, '');
      const itemTab = item.getAttribute('data-ci-tab');

      let isMatch = false;
      if (normalized === 'contentIntel') {
        if (itemTab && requestedTab) {
          isMatch = (itemTab === requestedTab);
        } else if (!itemTab && (cleanTarget.toLowerCase() === 'contentintel' || cleanTarget.toLowerCase() === 'scriptstudio' || cleanTarget.toLowerCase() === 'captionstudio')) {
          isMatch = (requestedTab === 'ideas' || requestedTab === 'brand');
        }
      } else {
        isMatch = (cleanTarget.toLowerCase() === normalized.toLowerCase());
      }

      if (isMatch) {
        item.classList.add('active');
        item.setAttribute('aria-current', 'page');
        // Ensure its parent collapsible section is auto-expanded so active item is visible
        const parentSection = item.closest('.sidebar-section-group');
        if (parentSection) {
          const toggleBtn = parentSection.querySelector('[data-section-toggle]');
          if (toggleBtn && toggleBtn.getAttribute('aria-expanded') === 'false') {
            const sectionKey = toggleBtn.getAttribute('data-section-toggle');
            if (sectionKey) {
              setSidebarSectionState(sectionKey, false);
              const savedState = storage.get(STORAGE_KEYS.SIDEBAR_SECTIONS, {});
              savedState[sectionKey] = false;
              storage.set(STORAGE_KEYS.SIDEBAR_SECTIONS, savedState);
            }
          }
        }
      } else {
        item.classList.remove('active');
        item.removeAttribute('aria-current');
      }
    });

    // 2. Hide all view containers, activate targeted view
    const allViews = $$('.view, [data-view-container]');
    let viewFound = false;

    allViews.forEach(viewEl => {
      const viewId = viewEl.id || viewEl.getAttribute('data-view-container') || '';
      const cleanId = viewId.toLowerCase().replace(/view-|-view/g, '');

      if (cleanId === normalized.toLowerCase()) {
        viewEl.classList.add('active');
        viewEl.removeAttribute('hidden');
        viewEl.style.display = '';
        viewFound = true;
      } else {
        viewEl.classList.remove('active');
        viewEl.setAttribute('hidden', '');
        viewEl.style.display = 'none';
      }
    });

    // Fallback: If view elements use id pattern "#view-dashboard"
    if (!viewFound) {
      const specificEl = $(`#view-${normalized}`) || $(`#${normalized}-view`) || $(`#${normalized}`);
      if (specificEl) {
        allViews.forEach(v => {
          v.classList.remove('active');
          v.setAttribute('hidden', '');
          v.style.display = 'none';
        });
        specificEl.classList.add('active');
        specificEl.removeAttribute('hidden');
        specificEl.style.display = '';
      }
    }

    // 3. Dispatch render routine for current view
    switch (normalized) {
      case 'dashboard':
        renderDashboard();
        break;
      case 'composer':
        renderComposer();
        break;
      case 'calendar':
        renderCalendar();
        break;
      case 'analytics':
        renderAnalytics();
        break;
      case 'besttimes':
      case 'bestTimes':
        renderBestTimes();
        break;
      case 'contentintel':
      case 'contentIntel':
        renderContentIntel(requestedTab);
        break;
      case 'streams':
        renderStreams();
        break;
      case 'rssfeed':
      case 'rssFeed':
        renderRssFeed();
        break;
      case 'sociallistening':
      case 'socialListening':
        renderSocialListening();
        break;
      case 'ads':
        renderAdsManager();
        break;
      case 'inbox':
        renderInboxView();
        break;
      case 'library':
        renderLibraryView();
        break;
      case 'startpage':
      case 'startPage':
        if (typeof _renderStartPage === 'function') _renderStartPage();
        break;
      default:
        renderDashboard();
    }

    // Re-render icons for dynamically swapped markup
    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /* ==========================================================================
     SECTION 7: VIEW - DASHBOARD
     ========================================================================== */

  /**
   * Computes KPI statistics and renders the executive dashboard
   */
  function renderDashboard() {
    // 1. Current Date Header
    const dateEl = $('#dashboard-date') || $('[data-dashboard-date]');
    if (dateEl) {
      const now = new Date();
      dateEl.textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }

    // 1B. Compute Posting Streak (consecutive days with published posts)
    const streakEl = $('#dashboard-streak-badge');
    if (streakEl) {
      const pubDays = new Set(
        state.posts
          .filter(p => p.status === 'published' && p.date)
          .map(p => formatLocalDateInput(new Date(p.date)))
      );
      let streak = 0;
      const cursor = new Date();
      if (!pubDays.has(formatLocalDateInput(cursor))) {
        cursor.setDate(cursor.getDate() - 1);
      }
      while (pubDays.has(formatLocalDateInput(cursor))) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      }
      streakEl.textContent = `🔥 ${streak}-Day Streak`;
    }

    // 2. Compute 30-day KPI ranges filtered strictly by connected platforms
    const connectedKeys = (state.connectedAccounts || []).map(a => a.platform);
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Filter time-series records for current and previous 30-day periods
    const currentPeriodData = state.dailyData.filter(d =>
      connectedKeys.includes(d.platform) && d.date >= thirtyDaysAgo && d.date <= now
    );
    const prevPeriodData = state.dailyData.filter(d =>
      connectedKeys.includes(d.platform) && d.date >= sixtyDaysAgo && d.date < thirtyDaysAgo
    );

    // Published posts in last 30 days
    const publishedRecent = state.posts.filter(p =>
      connectedKeys.includes(p.platform) && p.status === 'published' && p.date >= thirtyDaysAgo && p.date <= now
    ).length;
    const publishedPrev = state.posts.filter(p =>
      connectedKeys.includes(p.platform) && p.status === 'published' && p.date >= sixtyDaysAgo && p.date < thirtyDaysAgo
    ).length;

    // Scheduled posts count
    const scheduledCount = state.posts.filter(p =>
      connectedKeys.includes(p.platform) && p.status === 'scheduled'
    ).length;

    // Total Engagement (likes + comments + shares)
    const currentEngagement = currentPeriodData.reduce((acc, row) => acc + row.likes + row.comments + row.shares, 0);
    const prevEngagement = prevPeriodData.reduce((acc, row) => acc + row.likes + row.comments + row.shares, 0);

    // Follower Growth (net follower change over 30 days across connected platforms)
    let followerGrowthCurrent = 0;
    let followerGrowthPrev = 0;

    connectedKeys.forEach(pKey => {
      const pCurrent = currentPeriodData.filter(d => d.platform === pKey);
      if (pCurrent.length >= 2) {
        followerGrowthCurrent += (pCurrent[pCurrent.length - 1].followers - pCurrent[0].followers);
      }
      const pPrev = prevPeriodData.filter(d => d.platform === pKey);
      if (pPrev.length >= 2) {
        followerGrowthPrev += (pPrev[pPrev.length - 1].followers - pPrev[0].followers);
      }
    });

    // Helper to calculate percentage delta
    function getDelta(curr, prev) {
      if (!prev || prev === 0) return { pct: '+0.0%', isPositive: true, raw: 0 };
      const diff = ((curr - prev) / prev) * 100;
      const isPositive = diff >= 0;
      const sign = isPositive ? '+' : '';
      return {
        pct: `${sign}${diff.toFixed(1)}%`,
        isPositive,
        raw: diff
      };
    }

    const engDelta = getDelta(currentEngagement, prevEngagement);
    const pubDelta = getDelta(publishedRecent, publishedPrev);
    const folDelta = getDelta(followerGrowthCurrent, followerGrowthPrev);

    // 2B. Render Dashboard KPI Cards with guaranteed Titles, Icons, Info Buttons, and Values
    const kpiCardsConfig = [
      {
        id: 'scheduled',
        title: 'Scheduled Posts',
        icon: 'calendar-clock',
        value: scheduledCount.toString(),
        delta: null,
        badgeText: 'Active Queue',
        badgeClass: 'delta-badge',
        description: 'Total approved posts queued across connected channels awaiting automatic publishing.'
      },
      {
        id: 'published',
        title: 'Published Posts',
        icon: 'send',
        value: publishedRecent.toString(),
        delta: pubDelta,
        badgeText: `${pubDelta.isPositive ? '▲' : '▼'} ${pubDelta.pct}`,
        badgeClass: `delta-badge ${pubDelta.isPositive ? 'positive' : 'negative'}`,
        description: 'All social media posts published successfully across connected platforms during the past 30 days.'
      },
      {
        id: 'engagement',
        title: 'Total Engagement',
        icon: 'heart',
        value: formatNumber(currentEngagement),
        delta: engDelta,
        badgeText: `${engDelta.isPositive ? '▲' : '▼'} ${engDelta.pct}`,
        badgeClass: `delta-badge ${engDelta.isPositive ? 'positive' : 'negative'}`,
        description: 'Combined audience interactions (likes, comments, and shares) across active social profiles over the last 30 days.'
      },
      {
        id: 'followers',
        title: 'Follower Growth',
        icon: 'users',
        value: (followerGrowthCurrent >= 0 ? '+' : '') + formatNumber(followerGrowthCurrent),
        delta: folDelta,
        badgeText: `${folDelta.isPositive ? '▲' : '▼'} ${folDelta.pct}`,
        badgeClass: `delta-badge ${folDelta.isPositive ? 'positive' : 'negative'}`,
        description: 'Net total new followers and subscribers gained across connected networks during the last 30-day period.'
      }
    ];

    kpiCardsConfig.forEach(kpi => {
      const cardEl = $(`#kpi-${kpi.id}`);
      if (cardEl) {
        cardEl.classList.add('interactive-kpi-card');
        cardEl.setAttribute('data-kpi-id', kpi.id);
        cardEl.setAttribute('tabindex', '0');
        cardEl.setAttribute('role', 'button');
        cardEl.setAttribute('title', `Click to view ${kpi.title} breakdown by platform`);
        cardEl.setAttribute('aria-label', `${kpi.title}: ${kpi.value}. Click to view platform breakdown.`);

        cardEl.innerHTML = `
          <div class="kpi-top">
            <div class="kpi-icon-badge" aria-hidden="true">
              <i data-lucide="${kpi.icon}"></i>
            </div>
            <div class="kpi-top-right">
              <span class="${kpi.badgeClass}" id="kpi-${kpi.id}-delta">${kpi.badgeText}</span>
              <button type="button" class="kpi-info-btn" data-kpi-info="${kpi.id}" title="${escapeHtml(kpi.description)}" aria-label="Learn more about ${kpi.title}">
                <i data-lucide="info"></i>
              </button>
            </div>
          </div>
          <div class="kpi-info">
            <div class="kpi-label-row">
              <span class="kpi-label">${kpi.title}</span>
              <span class="kpi-click-hint" title="View platform breakdown"><i data-lucide="chevron-right"></i></span>
            </div>
            <span class="kpi-value" id="kpi-${kpi.id}-value">${kpi.value}</span>
          </div>
        `;
      }
    });

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }

    // 3. Render Platform Overview Doughnut Chart
    renderDashboardOverviewChart(currentPeriodData);

    // 4. Render Activity Feed (Last 20 engagement events)
    renderDashboardActivityFeed();

    // 5. Render Upcoming Scheduled Posts preview list if present
    renderDashboardUpcomingPreview();

    // 6. Render Upcoming Events & Reminders Notifications Panel
    renderDashboardNotifications();

    // 7. Refresh Social Listening Buzz notification badge
    updateBuzzBadges();
  }

  /**
   * Renders the platform breakdown doughnut on the dashboard
   */
  function renderDashboardOverviewChart(periodData) {
    const canvas = $('#platform-overview-chart') || $('canvas[data-chart="platform-overview"]');
    if (!canvas) return;

    destroyChart('platformOverview');

    const connectedKeys = (state.connectedAccounts || []).map(a => a.platform);
    if (connectedKeys.length === 0) {
      // Empty state when all accounts are disconnected
      const ctx = canvas.getContext('2d');
      chartRegistry.platformOverview = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['No Accounts Connected'],
          datasets: [{
            data: [1],
            backgroundColor: ['rgba(148, 163, 184, 0.2)'],
            borderColor: 'rgba(15, 23, 42, 0.8)',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#64748b',
                font: { size: 12 }
              }
            },
            tooltip: {
              callbacks: {
                label: () => ' Connect social accounts to view performance breakdown'
              }
            }
          }
        }
      });
      return;
    }

    // Aggregate engagement by platform for connected accounts only
    const platformEngagement = {};
    connectedKeys.forEach(p => { platformEngagement[p] = 0; });

    periodData.forEach(row => {
      if (platformEngagement[row.platform] !== undefined) {
        platformEngagement[row.platform] += (row.likes + row.comments + row.shares);
      }
    });

    const labels = connectedKeys.map(k => (PLATFORMS[k] ? PLATFORMS[k].name : k));
    const dataValues = connectedKeys.map(k => platformEngagement[k]);
    const colors = connectedKeys.map(k => (PLATFORMS[k] ? PLATFORMS[k].color : '#3b82f6'));

    const ctx = canvas.getContext('2d');
    chartRegistry.platformOverview = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: dataValues,
          backgroundColor: colors,
          borderColor: 'rgba(15, 23, 42, 0.8)',
          borderWidth: 2,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              boxHeight: 8,
              padding: 16,
              color: '#94a3b8',
              font: {
                size: 12,
                weight: '600'
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const val = context.parsed;
                const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
                return ` ${context.label}: ${formatNumber(val)} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  /**
   * Populates the Activity Feed with realistic dynamic events
   */
  function renderDashboardActivityFeed() {
    const feedContainer = $('#activity-feed') || $('[data-activity-feed]');
    if (!feedContainer) return;

    // Generate 20 realistic simulated events
    const actions = [
      { type: 'like', icon: 'heart', verb: 'liked your post on', color: 'text-rose-400' },
      { type: 'comment', icon: 'message-circle', verb: 'commented on your post on', color: 'text-blue-400' },
      { type: 'share', icon: 'repeat', verb: 'reposted your update on', color: 'text-emerald-400' },
      { type: 'mention', icon: 'at-sign', verb: 'mentioned you in a post on', color: 'text-violet-400' },
      { type: 'follow', icon: 'user-plus', verb: 'started following you on', color: 'text-amber-400' }
    ];

    const platformKeys = Object.keys(PLATFORMS);
    const now = new Date();
    const feedHtml = [];

    for (let i = 0; i < 20; i++) {
      const action = actions[i % actions.length];
      const platformKey = platformKeys[(i * 2) % platformKeys.length];
      const platform = PLATFORMS[platformKey];
      const username = pickRandom(WORD_BANKS.usernames) + (i > 5 ? Math.floor(Math.random() * 50) : '');
      const eventTime = new Date(now.getTime() - (i * 1000 * 60 * 18) - (Math.random() * 60000 * 10));

      feedHtml.push(`
        <div class="activity-feed-item flex items-start gap-3 p-3 rounded-lg hover:bg-slate-800/40 transition-colors border-b border-slate-800/40 last:border-none">
          <div class="activity-icon-badge mt-0.5 p-2 rounded-full bg-slate-800/80 ${action.color}">
            <i data-lucide="${action.icon}" class="w-4 h-4"></i>
          </div>
          <div class="activity-content flex-1 min-w-0">
            <p class="text-sm text-slate-300">
              <span class="font-semibold text-slate-100">@${escapeHtml(username)}</span>
              ${action.verb}
              <span class="font-medium" style="color: ${platform.color}">${platform.name}</span>
            </p>
            <span class="text-xs text-slate-500 mt-0.5 block">${timeAgo(eventTime)}</span>
          </div>
        </div>
      `);
    }

    feedContainer.innerHTML = feedHtml.join('');
  }

  /**
   * Upcoming posts preview widget on the dashboard
   */
  function renderDashboardUpcomingPreview() {
    const container = $('#dashboard-upcoming') || $('#upcoming-posts-preview');
    if (!container) return;

    const scheduledPosts = state.posts
      .filter(p => p.status === 'scheduled')
      .sort((a, b) => a.date - b.date)
      .slice(0, 5);

    if (!scheduledPosts.length) {
      container.innerHTML = `
        <div class="p-6 text-center text-slate-500 text-sm">
          No upcoming scheduled posts. Click "New Post" to schedule one!
        </div>
      `;
      return;
    }

    const html = scheduledPosts.map(post => {
      const pConfig = PLATFORMS[post.platform] || PLATFORMS.twitter;
      return `
        <div class="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 hover:bg-slate-800/70 border border-slate-700/40 transition-all mb-2">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background-color: ${pConfig.color}"></span>
            <div class="truncate">
              <p class="text-xs font-medium text-slate-200 truncate">${escapeHtml(post.text)}</p>
              <span class="text-[11px] text-slate-400">${formatDate(post.date, true)}</span>
            </div>
          </div>
          <span class="text-xs px-2 py-0.5 rounded bg-slate-700/60 text-slate-300 flex-shrink-0 ml-2">
            ${pConfig.name}
          </span>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
  }

  /* ==========================================================================
     SECTION 8: VIEW - COMPOSER & COMPOSE MODAL
     ========================================================================== */

  /**
   * Calculates the most restrictive character limit among selected platforms
   */
  function getActiveCharLimit(isModal = false) {
    const plats = isModal ? (state.modalSelectedPlatforms || ['twitter']) : state.selectedPlatforms;
    if (!plats.length) return PLATFORMS.twitter.charLimit;
    const limits = plats.map(p => PLATFORMS[p] ? PLATFORMS[p].charLimit : 280);
    return Math.min(...limits);
  }

  /**
   * Initializes or updates character counter with warning/danger thresholds
   */
  function updateCharCounter(textValue, isModal = false) {
    const text = textValue || '';
    const maxLimit = getActiveCharLimit(isModal);
    const len = text.length;

    const counterEl = isModal
      ? ($('#modal-char-counter') || $('#char-counter'))
      : ($('#char-counter') || $('[data-char-counter]'));

    if (!counterEl) return;

    counterEl.textContent = `${len} / ${maxLimit}`;

    const ratio = len / maxLimit;
    counterEl.classList.remove('text-amber-400', 'text-rose-500', 'text-slate-400');

    if (ratio >= 1.0) {
      counterEl.classList.add('text-rose-500', 'font-bold');
    } else if (ratio >= 0.8) {
      counterEl.classList.add('text-amber-400');
    } else {
      counterEl.classList.add('text-slate-400');
    }
  }

  function renderModalPlatforms() {
    const modalPlats = state.modalSelectedPlatforms || ['twitter'];
    $$('#modal-platform-selector .platform-btn').forEach(btn => {
      const platformKey = btn.getAttribute('data-compose-platform') || btn.getAttribute('data-platform');
      const isSelected = modalPlats.includes(platformKey);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      if (isSelected) {
        btn.classList.add('active', 'border-primary', 'bg-slate-700/50');
      } else {
        btn.classList.remove('active', 'border-primary', 'bg-slate-700/50');
      }
    });
    const modalTextarea = $('#modal-compose-text');
    if (modalTextarea) updateCharCounter(modalTextarea.value, true);
  }

  /**
   * Renders the Composer View
   */
  function renderComposer() {
    // 1. Sync Platform selector buttons (main composer only)
    const platformButtons = $$('.composer-platform-btn, [data-compose-platform], #platform-selector .platform-btn');
    platformButtons.forEach(btn => {
      if (btn.closest('#modal-platform-selector')) return;
      const platformKey = btn.getAttribute('data-compose-platform') || btn.getAttribute('data-platform');
      const isSelected = state.selectedPlatforms.includes(platformKey);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      if (isSelected) {
        btn.classList.add('active', 'border-primary', 'bg-slate-700/50');
      } else {
        btn.classList.remove('active', 'border-primary', 'bg-slate-700/50');
      }
    });
    renderModalPlatforms();

    // 2. Sync Textarea & Character counter
    const textarea = $('#compose-text') || $('textarea[name="compose-text"]');
    if (textarea) {
      updateCharCounter(textarea.value, false);
    }

    // 2b. Sync Twitter / X Thread Builder visibility
    if (typeof _renderTwitterThread === 'function') {
      _renderTwitterThread();
    }

    // 3. Populate default scheduled date/time if empty
    const dateInput = $('#schedule-date');
    const timeInput = $('#schedule-time');
    if (dateInput && !dateInput.value) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateInput.value = tomorrow.toISOString().split('T')[0];
    }
    if (timeInput && !timeInput.value) {
      timeInput.value = '10:00';
    }

    // 4. Render Drafts, Scheduled, and Published tables below the composer
    renderDraftsList();
    renderScheduledList();
    renderPublishedList();
  }

  /**
   * Renders recently published posts in the composer
   */
  function renderPublishedList() {
    const container = $('#published-list');
    const countBadge = $('#published-count');
    if (!container) return;

    const published = state.posts
      .filter(p => p.status === 'published')
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (countBadge) countBadge.textContent = published.length;

    const recent = published.slice(0, 12);
    if (!recent.length) {
      container.innerHTML = `
        <div class="p-6 text-center text-slate-500 text-sm border border-dashed border-slate-700/60 rounded-xl">
          No published posts yet.
        </div>
      `;
      return;
    }

    container.innerHTML = recent.map(p => {
      const pConfig = PLATFORMS[p.platform] || PLATFORMS.twitter;
      const thumb = Array.isArray(p.media) && p.media[0]?.dataUrl && p.media[0].type !== 'video'
        ? `<img src="${p.media[0].dataUrl}" alt="Media" style="width:40px;height:40px;object-fit:cover;border-radius:6px;flex-shrink:0;">`
        : '';
      const threadBadge = p.format === 'thread' && Array.isArray(p.thread)
        ? `<span class="thread-count-pill" style="margin-left:6px;">Thread · ${p.thread.length} tweets</span>`
        : '';
      const firstCommentBadge = p.firstComment
        ? `<span class="thread-count-pill" style="margin-left:6px;background:rgba(16,185,129,0.14);color:#10b981;">1st Comment</span>`
        : '';
      const parsedDate = p.date instanceof Date ? p.date : new Date(p.date);
      const dateLabel = isNaN(parsedDate.getTime()) ? 'Just now' : formatDate(parsedDate, true);
      return `
        <div class="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 flex items-start justify-between gap-3">
          <div style="display:flex;align-items:flex-start;gap:10px;min-width:0;flex:1;">
            ${thumb}
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                <span class="badge" style="background:${pConfig.color}22;color:${pConfig.color};font-size:0.72rem;padding:2px 8px;border-radius:999px;">${escapeHtml(pConfig.name)}</span>
                <span style="font-size:0.75rem;color:var(--text-muted);">${dateLabel}</span>
                ${threadBadge}${firstCommentBadge}
                ${p.bsky && p.bsky.url && /^https:\/\/bsky\.app\//.test(p.bsky.url) ? `<a href="${escapeHtml(p.bsky.url)}" target="_blank" rel="noopener noreferrer" class="thread-count-pill" style="margin-left:6px;background:rgba(32,139,254,0.14);color:#208bfe;">● Live · View on Bluesky ↗</a>` : ''}
                ${p.meta && p.meta.url && /^https:\/\/(www\.)?(facebook|instagram)\.com\//.test(p.meta.url) ? `<a href="${escapeHtml(p.meta.url)}" target="_blank" rel="noopener noreferrer" class="thread-count-pill" style="margin-left:6px;background:${pConfig.color}22;color:${pConfig.color};">● Live · View on ${escapeHtml(pConfig.name)} ↗</a>` : ''}
                ${p.social && p.social.url && SOCIAL_URL_PATTERNS[p.platform] && SOCIAL_URL_PATTERNS[p.platform].test(p.social.url) ? `<a href="${escapeHtml(p.social.url)}" target="_blank" rel="noopener noreferrer" class="thread-count-pill" style="margin-left:6px;background:${pConfig.color}22;color:${pConfig.color};">● Live · View on ${escapeHtml(pConfig.name)} ↗</a>` : ''}
              </div>
              <div style="font-size:0.86rem;color:var(--text-primary);word-break:break-word;">${escapeHtml(p.text || '')}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * Renders the list of saved drafts in the composer
   */
  function renderDraftsList() {
    const container = $('#drafts-list') || $('[data-drafts-list]');
    if (!container) return;

    const drafts = state.posts.filter(p => p.status === 'draft').sort((a, b) => b.date - a.date);
    const draftBadge = $('#draft-count');
    if (draftBadge) draftBadge.textContent = drafts.length;

    if (!drafts.length) {
      container.innerHTML = `
        <div class="p-6 text-center text-slate-500 text-sm border border-dashed border-slate-700/60 rounded-xl">
          No saved drafts found.
        </div>
      `;
      return;
    }

    const html = drafts.map(draft => {
      const pConfig = PLATFORMS[draft.platform] || PLATFORMS.twitter;
      return `
        <div class="draft-card p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:border-slate-600 transition-all flex flex-col justify-between gap-3 mb-3">
          <div class="flex items-center justify-between">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium" style="background-color: ${pConfig.bgLight}; color: ${pConfig.color}">
              <i data-lucide="${pConfig.icon}" class="w-3.5 h-3.5"></i>
              ${pConfig.name}
            </span>
            <span class="text-xs text-slate-400">Saved ${timeAgo(draft.date)}</span>
          </div>
          <p class="text-sm text-slate-200 line-clamp-3 leading-relaxed">${escapeHtml(draft.text)}</p>
          <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
            <button class="btn-load-draft px-3 py-1.5 text-xs rounded-lg bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 transition-colors" data-draft-id="${draft.id}">
              Edit Draft
            </button>
            <button class="btn-delete-draft p-1.5 text-xs rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors" data-draft-id="${draft.id}" title="Delete Draft">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
  }

  /**
   * Renders the list of upcoming scheduled posts in the composer
   */
  function renderScheduledList() {
    const container = $('#scheduled-list') || $('[data-scheduled-list]');
    if (!container) return;

    const scheduled = state.posts.filter(p => p.status === 'scheduled').sort((a, b) => a.date - b.date);
    const scheduledBadge = $('#scheduled-count');
    if (scheduledBadge) scheduledBadge.textContent = scheduled.length;

    if (!scheduled.length) {
      container.innerHTML = `
        <div class="p-6 text-center text-slate-500 text-sm border border-dashed border-slate-700/60 rounded-xl">
          No scheduled posts in the queue.
        </div>
      `;
      return;
    }

    const html = scheduled.map(item => {
      const pConfig = PLATFORMS[item.platform] || PLATFORMS.twitter;
      return `
        <div class="scheduled-card p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:border-slate-600 transition-all flex flex-col justify-between gap-3 mb-3">
          <div class="flex items-center justify-between">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium" style="background-color: ${pConfig.bgLight}; color: ${pConfig.color}">
              <i data-lucide="${pConfig.icon}" class="w-3.5 h-3.5"></i>
              ${pConfig.name}
            </span>
            <span class="text-xs text-amber-400 font-medium">Scheduled for ${formatDate(item.date, true)}</span>
          </div>
          <p class="text-sm text-slate-200 line-clamp-3 leading-relaxed">${escapeHtml(item.text)}</p>
          <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
            <button class="btn-cancel-scheduled px-3 py-1.5 text-xs rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors" data-post-id="${item.id}">
              Cancel Post
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
  }

  /**
   * Modal Composer open handler
   */
  function openComposeModal(prefilledData = {}) {
    const modal = $('#compose-modal') || $('#modal-compose');
    const backdrop = $('#modal-backdrop') || $('.modal-backdrop');

    if (!modal) {
      // If modal does not exist in DOM, navigate directly to composer view
      navigateTo('composer');
      if (prefilledData.text) {
        const txt = $('#compose-text');
        if (txt) {
          txt.value = prefilledData.text;
          updateCharCounter(txt.value, false);
        }
      }
      return;
    }

    // Pre-fill text if supplied
    const modalTextarea = $('#modal-compose-text') || $('#compose-text') || $('textarea', modal);
    if (modalTextarea && prefilledData.text) {
      modalTextarea.value = prefilledData.text;
      updateCharCounter(modalTextarea.value, true);
    }

    // Pre-fill platform if supplied
    if (prefilledData.platform && PLATFORMS[prefilledData.platform]) {
      state.modalSelectedPlatforms = [prefilledData.platform];
    }
    renderModalPlatforms();

    // Pre-fill schedule date & time if supplied
    if (prefilledData.scheduledDate) {
      const dateInput = $('#modal-schedule-date') || $('#schedule-date');
      if (dateInput) dateInput.value = prefilledData.scheduledDate;
    }
    if (prefilledData.scheduledTime) {
      const timeInput = $('#modal-schedule-time') || $('#schedule-time');
      if (timeInput) timeInput.value = prefilledData.scheduledTime;
    }

    // Display modal and backdrop
    modal.classList.add('active', 'open');
    modal.style.display = 'block';
    if (backdrop) {
      backdrop.classList.add('active', 'open');
      backdrop.style.display = 'block';
    }

    if (modalTextarea) modalTextarea.focus();
    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /**
   * Modal Composer close handler
   */
  function closeComposeModal() {
    const modal = $('#compose-modal') || $('#modal-compose');
    const backdrop = $('#modal-backdrop') || $('.modal-backdrop');

    if (modal) {
      modal.classList.remove('active', 'open');
      modal.style.display = 'none';
    }
    if (backdrop) {
      backdrop.classList.remove('active', 'open');
      backdrop.style.display = 'none';
    }
  }

  /* ==========================================================================
     SECTION 9: VIEW - CALENDAR
     ========================================================================== */

  /* --------------------------------------------------------------------------
     NOTABLE DATES DATABASE  (MM-DD format for recurring, YYYY-MM-DD for fixed)
     Categories: holiday | awareness | social | ecommerce
     -------------------------------------------------------------------------- */
  const NOTABLE_DATES = [
    // ── GLOBAL HOLIDAYS ────────────────────────────────────────────────────
    { key: 'new-years', date: '01-01', name: "New Year's Day", emoji: '🎆', category: 'holiday', color: '#f59e0b', tip: 'Reflect & set bold goals — perfect for brand storytelling.' },
    { key: 'valentines', date: '02-14', name: "Valentine's Day", emoji: '❤️', category: 'holiday', color: '#ef4444', tip: 'Campaign around appreciation, loyalty & community love.' },
    { key: 'st-patricks', date: '03-17', name: "St. Patrick's Day", emoji: '🍀', category: 'holiday', color: '#22c55e', tip: 'Lucky-themed content drives fun engagement.' },
    { key: 'easter-2026', date: '2026-04-05', name: 'Easter Sunday', emoji: '🐣', category: 'holiday', color: '#a78bfa', tip: 'Family & renewal themes resonate widely this day.' },
    { key: 'easter-2027', date: '2027-03-28', name: 'Easter Sunday', emoji: '🐣', category: 'holiday', color: '#a78bfa', tip: 'Family & renewal themes resonate widely this day.' },
    { key: 'mothers-day', date: '05-12', name: "Mother's Day", emoji: '💐', category: 'holiday', color: '#f472b6', tip: 'Appreciation posts see 3× higher shares on this date.' },
    { key: 'fathers-day', date: '06-15', name: "Father's Day", emoji: '👔', category: 'holiday', color: '#60a5fa', tip: 'Celebrate dads with behind-the-scenes team spotlights.' },
    { key: 'independence-us', date: '07-04', name: 'Independence Day (US)', emoji: '🗽', category: 'holiday', color: '#3b82f6', tip: 'Freedom & bold brand values content works well.' },
    { key: 'halloween', date: '10-31', name: 'Halloween', emoji: '🎃', category: 'holiday', color: '#f97316', tip: 'Creative costumes & spooky brand content go viral.' },
    { key: 'thanksgiving-us', date: '11-27', name: 'Thanksgiving (US)', emoji: '🦃', category: 'holiday', color: '#d97706', tip: 'Gratitude posts perform 2× better today.' },
    { key: 'christmas-eve', date: '12-24', name: 'Christmas Eve', emoji: '🎄', category: 'holiday', color: '#16a34a', tip: 'Last-minute gift guide & warm brand messages today.' },
    { key: 'christmas', date: '12-25', name: 'Christmas Day', emoji: '🎁', category: 'holiday', color: '#ef4444', tip: 'Celebrate the community with heartfelt content.' },
    { key: 'new-years-eve', date: '12-31', name: "New Year's Eve", emoji: '🥂', category: 'holiday', color: '#f59e0b', tip: 'Year-in-review & teaser content drives huge reach.' },
    // ── SOCIAL MEDIA DAYS ──────────────────────────────────────────────────
    { key: 'smm-day', date: '06-30', name: 'Social Media Day', emoji: '📱', category: 'social', color: '#6366f1', tip: 'Celebrate your community — shout-outs & giveaways rock.' },
    { key: 'twitter-day', date: '03-21', name: 'Twitter / X Day', emoji: '🐦', category: 'social', color: '#1d9bf0', tip: 'Thread storms & X polls see sky-high engagement today.' },
    { key: 'instagram-day', date: '07-16', name: 'Instagram Day', emoji: '📸', category: 'social', color: '#e1306c', tip: 'Behind-the-scenes Reels & carousels perform best.' },
    { key: 'linkedin-day', date: '05-05', name: 'LinkedIn Day', emoji: '💼', category: 'social', color: '#0077b5', tip: 'B2B thought-leadership gets 4× more views today.' },
    { key: 'tiktok-day', date: '09-24', name: 'TikTok Day', emoji: '🎵', category: 'social', color: '#ff0050', tip: 'Trending sound + duet challenge campaigns win big.' },
    { key: 'youtube-day', date: '02-14', name: 'YouTube Day', emoji: '▶️', category: 'social', color: '#ff0000', tip: 'Premiere a behind-the-scenes or best-of video.' },
    // ── AWARENESS DAYS ─────────────────────────────────────────────────────
    { key: 'intl-womens-day', date: '03-08', name: "International Women's Day", emoji: '♀️', category: 'awareness', color: '#a855f7', tip: 'Amplify women-led stories and equity initiatives.' },
    { key: 'earth-day', date: '04-22', name: 'Earth Day', emoji: '🌍', category: 'awareness', color: '#22c55e', tip: 'Sustainability story gets 60% higher organic reach.' },
    { key: 'mental-health', date: '10-10', name: 'World Mental Health Day', emoji: '🧠', category: 'awareness', color: '#8b5cf6', tip: 'Authentic, supportive content builds trust & loyalty.' },
    { key: 'intl-peace', date: '09-21', name: 'International Day of Peace', emoji: '🕊️', category: 'awareness', color: '#6ee7b7', tip: 'Community-building content shines on this day.' },
    { key: 'world-kindness', date: '11-13', name: 'World Kindness Day', emoji: '💛', category: 'awareness', color: '#fde68a', tip: 'Acts of kindness campaigns see massive share rates.' },
    { key: 'intl-friendship', date: '07-30', name: "International Friendship Day", emoji: '🤝', category: 'awareness', color: '#34d399', tip: 'Tag-a-friend campaigns drive exponential reach.' },
    { key: 'world-creativity', date: '04-21', name: 'World Creativity Day', emoji: '🎨', category: 'awareness', color: '#f472b6', tip: 'Behind-your-process content inspires and converts.' },
    { key: 'pi-day', date: '03-14', name: 'Pi Day (Tech)', emoji: '🔢', category: 'awareness', color: '#60a5fa', tip: 'Math/data-driven brands love this quirky moment.' },
    // ── E-COMMERCE / MARKETING ─────────────────────────────────────────────
    { key: 'black-friday', date: '11-28', name: 'Black Friday', emoji: '🛍️', category: 'ecommerce', color: '#1e293b', tip: 'Start teasing 72 h before — urgency posts convert 5×.' },
    { key: 'cyber-monday', date: '12-01', name: 'Cyber Monday', emoji: '💻', category: 'ecommerce', color: '#3b82f6', tip: 'SaaS & digital products peak — limited-time deals win.' },
    { key: 'amazon-prime-day', date: '07-15', name: 'Prime Day (Sales Season)', emoji: '📦', category: 'ecommerce', color: '#f59e0b', tip: 'Comparison & deal content goes viral alongside Prime Day.' },
    { key: 'singles-day', date: '11-11', name: "Singles' Day / 11.11", emoji: '💝', category: 'ecommerce', color: '#ec4899', tip: 'Self-gifting narrative sees huge conversion in Nov.' },
    { key: 'small-biz-sat', date: '11-29', name: 'Small Business Saturday', emoji: '🏪', category: 'ecommerce', color: '#f97316', tip: 'Community-built brands shine — amplify your story.' },
    { key: 'giving-tuesday', date: '12-02', name: 'Giving Tuesday', emoji: '🎗️', category: 'ecommerce', color: '#10b981', tip: 'Cause-marketing posts drive emotional brand equity.' },
    { key: 'back-to-school', date: '09-01', name: 'Back-to-School Season', emoji: '📚', category: 'ecommerce', color: '#6366f1', tip: 'Productivity & learning content boosts in Sept.' },
  ];

  /**
   * Returns notable dates that fall within a given year/month
   * Handles both MM-DD (recurring) and YYYY-MM-DD (fixed) entries
   */
  function getNotableDatesForMonth(year, month) {
    const enabledCats = (state.calendar && state.calendar.notableDateCategories) || ['holiday', 'awareness', 'social', 'ecommerce'];
    return NOTABLE_DATES.filter(nd => {
      if (!enabledCats.includes(nd.category)) return false;
      if (nd.date.length === 5) {
        // MM-DD recurring
        const [m, d] = nd.date.split('-').map(Number);
        return (m - 1) === month;
      } else {
        // YYYY-MM-DD fixed
        const [y, m, d] = nd.date.split('-').map(Number);
        return y === year && (m - 1) === month;
      }
    }).map(nd => {
      let dayNum;
      if (nd.date.length === 5) {
        const [, d] = nd.date.split('-').map(Number);
        dayNum = d;
      } else {
        const [, , d] = nd.date.split('-').map(Number);
        dayNum = d;
      }
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      return { ...nd, dayNum, dateKey };
    });
  }

  /**
   * Returns custom events (user-added reminders) for a given year/month
   */
  function getCustomEventsForMonth(year, month) {
    return (state.calendar.customEvents || []).filter(ev => {
      const d = new Date(ev.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  }

  /**
   * Opens the Add Event modal, optionally pre-filled with a date
   */
  function openAddEventModal(prefillDate = '') {
    let modal = $('#add-event-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'add-event-modal';
      modal.className = 'modal-overlay event-modal-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'add-event-heading');
      modal.innerHTML = `
        <div class="modal-panel event-modal-panel">
          <div class="modal-header">
            <div>
              <h2 id="add-event-heading" class="modal-title">
                <i data-lucide="calendar-plus"></i> Add Special Event / Reminder
              </h2>
              <p class="modal-subtitle">Create reminders that appear on the calendar & notify you on the dashboard</p>
            </div>
            <button type="button" id="close-add-event-modal" class="btn-icon" aria-label="Close">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="ev-title">Event / Reminder Title <span class="required-star">*</span></label>
                <input type="text" id="ev-title" class="form-control" placeholder="e.g. Brand Launch, Campaign Kickoff..." maxlength="80" autocomplete="off">
              </div>
            </div>
            <div class="form-row two-col">
              <div class="form-group">
                <label class="form-label" for="ev-date">Date <span class="required-star">*</span></label>
                <input type="date" id="ev-date" class="form-control" value="${prefillDate}">
              </div>
              <div class="form-group">
                <label class="form-label" for="ev-time">Time (optional)</label>
                <input type="time" id="ev-time" class="form-control" value="09:00">
              </div>
            </div>
            <div class="form-row two-col">
              <div class="form-group">
                <label class="form-label" for="ev-category">Category</label>
                <select id="ev-category" class="form-select">
                  <option value="reminder">⏰ Reminder</option>
                  <option value="campaign">📣 Campaign</option>
                  <option value="launch">🚀 Product Launch</option>
                  <option value="event">🎉 Event</option>
                  <option value="deadline">⚠️ Deadline</option>
                  <option value="meeting">📅 Meeting</option>
                  <option value="promotion">💰 Promotion</option>
                  <option value="holiday">🎊 Holiday / Celebration</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="ev-color">Color Tag</label>
                <div class="color-tag-row" id="ev-color-row">
                  <button type="button" class="color-tag-btn active" data-color="#6366f1" style="background:#6366f1" title="Indigo"></button>
                  <button type="button" class="color-tag-btn" data-color="#ef4444" style="background:#ef4444" title="Red"></button>
                  <button type="button" class="color-tag-btn" data-color="#f59e0b" style="background:#f59e0b" title="Amber"></button>
                  <button type="button" class="color-tag-btn" data-color="#22c55e" style="background:#22c55e" title="Green"></button>
                  <button type="button" class="color-tag-btn" data-color="#3b82f6" style="background:#3b82f6" title="Blue"></button>
                  <button type="button" class="color-tag-btn" data-color="#ec4899" style="background:#ec4899" title="Pink"></button>
                  <button type="button" class="color-tag-btn" data-color="#f97316" style="background:#f97316" title="Orange"></button>
                  <button type="button" class="color-tag-btn" data-color="#8b5cf6" style="background:#8b5cf6" title="Violet"></button>
                </div>
                <input type="hidden" id="ev-color" value="#6366f1">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="ev-notes">Notes / Description</label>
              <textarea id="ev-notes" class="form-control" rows="2" placeholder="Optional notes or action items for this event..." maxlength="300"></textarea>
            </div>
            <div class="form-row two-col">
              <div class="form-group">
                <label class="form-label" for="ev-notify">Notify on Dashboard</label>
                <select id="ev-notify" class="form-select">
                  <option value="day-of">On the day</option>
                  <option value="1-day" selected>1 day before</option>
                  <option value="3-days">3 days before</option>
                  <option value="1-week">1 week before</option>
                  <option value="none">No notification</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="ev-repeat">Repeat</label>
                <select id="ev-repeat" class="form-select">
                  <option value="none">No repeat</option>
                  <option value="yearly">Yearly</option>
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" id="btn-cancel-event" class="btn-secondary">Cancel</button>
            <button type="button" id="btn-save-event" class="btn-primary">
              <i data-lucide="check"></i> Save Event
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      // Color tag picker
      modal.querySelectorAll('.color-tag-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          modal.querySelectorAll('.color-tag-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const colorInput = $('#ev-color');
          if (colorInput) colorInput.value = btn.getAttribute('data-color');
        });
      });

      // Close buttons
      $('#close-add-event-modal', modal).addEventListener('click', closeAddEventModal);
      $('#btn-cancel-event', modal).addEventListener('click', closeAddEventModal);
      modal.addEventListener('click', e => { if (e.target === modal) closeAddEventModal(); });

      // Save button
      $('#btn-save-event', modal).addEventListener('click', saveCustomEvent);

      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
    }

    // Show modal
    modal.removeAttribute('hidden');
    modal.style.display = 'flex';
    if (prefillDate) {
      const evDate = $('#ev-date', modal);
      if (evDate) evDate.value = prefillDate;
    }
    const evTitle = $('#ev-title', modal);
    if (evTitle) setTimeout(() => evTitle.focus(), 80);
  }

  function closeAddEventModal() {
    const modal = $('#add-event-modal');
    if (modal) { modal.setAttribute('hidden', ''); modal.style.display = 'none'; }
  }

  function saveCustomEvent() {
    const title = ($('#ev-title') || {}).value?.trim();
    const date = ($('#ev-date') || {}).value;
    const time = ($('#ev-time') || {}).value || '09:00';
    const cat = ($('#ev-category') || {}).value || 'reminder';
    const color = ($('#ev-color') || {}).value || '#6366f1';
    const notes = ($('#ev-notes') || {}).value?.trim() || '';
    const notify = ($('#ev-notify') || {}).value || '1-day';
    const repeat = ($('#ev-repeat') || {}).value || 'none';

    if (!title) { showToast('Please enter an event title', 'warning'); return; }
    if (!date) { showToast('Please choose a date', 'warning'); return; }

    const CATEGORY_EMOJIS = { reminder: '⏰', campaign: '📣', launch: '🚀', event: '🎉', deadline: '⚠️', meeting: '📅', promotion: '💰', holiday: '🎊' };
    const ev = {
      id: generateId(),
      title,
      date: `${date}T${time}:00`,
      category: cat,
      color,
      notes,
      notify,
      repeat,
      emoji: CATEGORY_EMOJIS[cat] || '📌',
      createdAt: new Date().toISOString(),
      dismissed: false
    };

    if (!Array.isArray(state.calendar.customEvents)) state.calendar.customEvents = [];
    state.calendar.customEvents.push(ev);
    storage.set(STORAGE_KEYS.CUSTOM_EVENTS, state.calendar.customEvents);

    // Auto-create a dashboard notification for it
    addEventNotification(ev);

    closeAddEventModal();
    renderCalendar();
    renderDashboardNotifications();
    showToast(`Event "${title}" added to calendar!`, 'success');
  }

  /**
   * Pushes a notification card into state.notifications
   */
  function addEventNotification(ev, type = 'event') {
    if (!Array.isArray(state.notifications.items)) state.notifications.items = [];
    state.notifications.items.unshift({
      id: generateId(),
      type,
      eventId: ev.id || null,
      title: ev.title || ev.name,
      emoji: ev.emoji || '📌',
      color: ev.color || '#6366f1',
      date: ev.date,
      notes: ev.notes || ev.tip || '',
      read: false,
      createdAt: new Date().toISOString()
    });
    state.notifications.unreadCount = state.notifications.items.filter(n => !n.read).length;
    storage.set(STORAGE_KEYS.NOTIFICATIONS, state.notifications.items);
    // Update badge in nav
    updateNotificationBadge();
  }

  function updateNotificationBadge() {
    const badge = $('#notif-badge');
    const count = state.notifications.unreadCount || 0;
    if (badge) {
      badge.textContent = count > 9 ? '9+' : String(count);
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  }

  /**
   * Renders dashboard notification cards
   */
  function renderDashboardNotifications() {
    const panel = $('#dashboard-notifications');
    if (!panel) return;

    // Auto-generate upcoming-event notifications (within 7 days)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const in7 = new Date(today.getTime() + 7 * 86400000);

    // Check custom events for upcoming reminders
    (state.calendar.customEvents || []).forEach(ev => {
      const evDate = new Date(ev.date);
      evDate.setHours(0, 0, 0, 0);
      if (evDate >= today && evDate <= in7 && !ev.dismissed) {
        const alreadyQueued = (state.notifications.items || []).some(n => n.eventId === ev.id);
        if (!alreadyQueued) addEventNotification(ev);
      }
    });

    // Check notable dates for upcoming notifications
    getNotableDatesForMonth(today.getFullYear(), today.getMonth()).forEach(nd => {
      const ndDate = new Date(`${nd.dateKey}T00:00:00`);
      ndDate.setHours(0, 0, 0, 0);
      if (ndDate >= today && ndDate <= in7) {
        const alreadyQueued = (state.notifications.items || []).some(n => n.eventId === nd.key);
        if (!alreadyQueued) {
          state.notifications.items.unshift({
            id: generateId(),
            type: 'notable',
            eventId: nd.key,
            title: nd.name,
            emoji: nd.emoji,
            color: nd.color,
            date: nd.dateKey,
            notes: nd.tip || '',
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    });

    state.notifications.unreadCount = (state.notifications.items || []).filter(n => !n.read).length;
    updateNotificationBadge();

    const items = (state.notifications.items || []).slice(0, 20);

    if (items.length === 0) {
      panel.innerHTML = `
        <div class="notif-empty">
          <i data-lucide="bell-off"></i>
          <p>No upcoming reminders</p>
        </div>
      `;
      if (window.lucide) lucide.createIcons();
      return;
    }

    panel.innerHTML = items.map(n => {
      const dStr = n.date ? new Date(n.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
      const isToday = n.date && new Date(n.date).toDateString() === new Date().toDateString();
      return `
        <div class="notif-card ${n.read ? 'read' : 'unread'} notif-type-${n.type}" data-notif-id="${n.id}">
          <div class="notif-emoji" style="background:${n.color}22; color:${n.color};">${n.emoji}</div>
          <div class="notif-body">
            <div class="notif-title">${escapeHtml(n.title)}${isToday ? ' <span class="notif-today-badge">TODAY</span>' : ''}</div>
            ${dStr ? `<div class="notif-date"><i data-lucide="calendar" style="width:11px;height:11px;"></i> ${dStr}</div>` : ''}
            ${n.notes ? `<div class="notif-notes">${escapeHtml(n.notes)}</div>` : ''}
          </div>
          <div class="notif-actions">
            ${!n.read ? `<button type="button" class="btn-notif-mark-read" data-notif-id="${n.id}" title="Mark as read"><i data-lucide="check"></i></button>` : ''}
            <button type="button" class="btn-notif-dismiss" data-notif-id="${n.id}" title="Dismiss"><i data-lucide="x"></i></button>
          </div>
        </div>
      `;
    }).join('');

    // Wire events
    $$('.btn-notif-mark-read', panel).forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const nid = btn.getAttribute('data-notif-id');
        const notif = state.notifications.items.find(n => n.id === nid);
        if (notif) { notif.read = true; }
        state.notifications.unreadCount = state.notifications.items.filter(n => !n.read).length;
        renderDashboardNotifications();
      });
    });

    $$('.btn-notif-dismiss', panel).forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const nid = btn.getAttribute('data-notif-id');
        state.notifications.items = state.notifications.items.filter(n => n.id !== nid);
        state.notifications.unreadCount = state.notifications.items.filter(n => !n.read).length;
        storage.set(STORAGE_KEYS.NOTIFICATIONS, state.notifications.items);
        renderDashboardNotifications();
      });
    });

    // Clicking a notif card jumps to the date on the calendar
    $$('.notif-card', panel).forEach(card => {
      card.addEventListener('click', e => {
        if (e.target.closest('button')) return;
        const nid = card.getAttribute('data-notif-id');
        const notif = state.notifications.items.find(n => n.id === nid);
        if (notif) {
          notif.read = true;
          storage.set(STORAGE_KEYS.NOTIFICATIONS, state.notifications.items);
          if (notif.date) {
            const d = new Date(notif.date);
            state.calendar.currentMonth = d.getMonth();
            state.calendar.currentYear = d.getFullYear();
            navigateTo('calendar');
            setTimeout(() => renderCalendar(), 150);
          }
          renderDashboardNotifications();
        }
      });
    });

    if (window.lucide) lucide.createIcons();
  }

  /**
   * Synchronizes contents from each platform to the content calendar
   */
  function syncCalendarContents(showNotification = false) {
    const connected = (state.connectedAccounts && state.connectedAccounts.length)
      ? state.connectedAccounts
      : DEFAULT_CONNECTED_ACCOUNTS;
    const now = new Date();
    const currentYear = state.calendar.currentYear || now.getFullYear();
    const currentMonth = state.calendar.currentMonth !== undefined ? state.calendar.currentMonth : now.getMonth();

    // 1. Ensure scheduled and published posts across all connected platforms in this month view
    const existingInMonth = state.posts.filter(p => {
      const d = new Date(p.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    });

    if (existingInMonth.length < 16) {
      connected.forEach((acc, accIdx) => {
        const pKey = acc.platform;
        const pConfig = PLATFORMS[pKey] || PLATFORMS.twitter;
        // Seed 4-5 well-spaced posts across the month
        for (let dayOffset = 2; dayOffset <= 28; dayOffset += 5) {
          const postDate = new Date(currentYear, currentMonth, dayOffset);
          postDate.setHours(9 + (dayOffset % 9), (dayOffset * 17) % 60, 0, 0);

          const isFuture = postDate > now;
          const topic = TOPICS[(dayOffset + accIdx) % TOPICS.length];
          const templateList = CONTENT_TEMPLATES[topic] || CONTENT_TEMPLATES.product;
          const text = fillTemplate(pickRandom(templateList));

          state.posts.push({
            id: generateId(),
            platform: pKey,
            text,
            date: postDate,
            status: isFuture ? 'scheduled' : 'published',
            format: pKey === 'tiktok' ? 'video' : (dayOffset % 3 === 0 ? 'video' : dayOffset % 2 === 0 ? 'image' : 'text'),
            topics: [topic],
            hashtags: [`#${pConfig.handle.replace(/^@/, '')}`, `#${topic}`],
            engagement: isFuture ? { likes: 0, comments: 0, shares: 0, reach: 0 } : {
              likes: Math.round(pConfig.baseEngagement.likes * (0.8 + Math.random() * 0.5)),
              comments: Math.round(pConfig.baseEngagement.comments * (0.8 + Math.random() * 0.5)),
              shares: Math.round(pConfig.baseEngagement.shares * (0.8 + Math.random() * 0.5)),
              reach: Math.round(pConfig.baseEngagement.reach * (0.8 + Math.random() * 0.5))
            }
          });
        }
      });
    }

    // 2. Synchronize recent stream posts from each platform
    Object.keys(state.streams || {}).forEach(pKey => {
      const streamItems = state.streams[pKey] || [];
      streamItems.slice(0, 3).forEach(sItem => {
        const alreadyExists = state.posts.some(p => p.id === sItem.id || p.text === sItem.content);
        if (!alreadyExists && sItem.content) {
          state.posts.push({
            id: sItem.id || generateId(),
            platform: pKey,
            text: sItem.content,
            date: new Date(sItem.timestamp || now),
            status: 'published',
            format: pKey === 'tiktok' ? 'video' : 'text',
            topics: ['social'],
            hashtags: ['#SyncedContent'],
            engagement: {
              likes: sItem.likes || 12,
              comments: sItem.comments || 4,
              shares: sItem.reposts || 3,
              reach: (sItem.likes || 12) * 20
            }
          });
        }
      });
    });

    // 3. Update Calendar Sync Badge
    const syncBadgeText = $('#cal-sync-badge-text');
    if (syncBadgeText) {
      syncBadgeText.textContent = `${connected.length} Platforms Synced (${state.posts.length} Posts)`;
    }

    // 4. Re-render calendar
    renderCalendar();

    if (showNotification) {
      showToast(`Synced ${connected.length} platforms (${state.posts.length} posts) to Content Calendar!`, 'success');
    }
  }

  /**
   * Renders the 42-cell interactive monthly calendar grid with rich platform post chips
   */
  function renderCalendar() {
    const grid = $('#calendar-grid') || $('[data-calendar-grid]');
    const monthYearTitle = $('#cal-month-year') || $('[data-cal-month-year]');

    const year = state.calendar.currentYear;
    const month = state.calendar.currentMonth;

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    // Update title (e.g. "November 2026")
    if (monthYearTitle) {
      monthYearTitle.textContent = firstDayOfMonth.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
      });
    }

    // Keep platform filter selector synchronized
    const calFilterSelect = $('#cal-platform-filter');
    if (calFilterSelect) {
      calFilterSelect.value = state.calendar.platformFilter || 'all';
    }

    if (!grid) return;

    const startDayIndex = firstDayOfMonth.getDay();
    const daysInMonth = lastDayOfMonth.getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const today = new Date();
    const todayDateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Filter posts for this month view based on platformFilter
    const filter = state.calendar.platformFilter || 'all';
    const filteredPosts = state.posts.filter(p => {
      if (filter !== 'all' && p.platform !== filter) return false;
      return true;
    });

    // Group posts by YYYY-MM-DD
    const postsByDate = {};
    filteredPosts.forEach(post => {
      const d = new Date(post.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!postsByDate[key]) postsByDate[key] = [];
      postsByDate[key].push(post);
    });

    // Group notable dates by dateKey for fast lookup
    const notableDatesByKey = {};
    getNotableDatesForMonth(year, month).forEach(nd => {
      if (!notableDatesByKey[nd.dateKey]) notableDatesByKey[nd.dateKey] = [];
      notableDatesByKey[nd.dateKey].push(nd);
    });

    // Group custom events by dateKey
    const customEventsByKey = {};
    getCustomEventsForMonth(year, month).forEach(ev => {
      const d = new Date(ev.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!customEventsByKey[key]) customEventsByKey[key] = [];
      customEventsByKey[key].push(ev);
    });

    const cellsHtml = [];

    for (let cellIndex = 0; cellIndex < 42; cellIndex++) {
      let cellDayNumber;
      let cellMonth = month;
      let cellYear = year;
      let isCurrentMonth = true;

      if (cellIndex < startDayIndex) {
        // Previous month days
        isCurrentMonth = false;
        cellDayNumber = daysInPrevMonth - startDayIndex + cellIndex + 1;
        cellMonth = month - 1;
        if (cellMonth < 0) {
          cellMonth = 11;
          cellYear = year - 1;
        }
      } else if (cellIndex >= startDayIndex + daysInMonth) {
        // Next month days
        isCurrentMonth = false;
        cellDayNumber = cellIndex - (startDayIndex + daysInMonth) + 1;
        cellMonth = month + 1;
        if (cellMonth > 11) {
          cellMonth = 0;
          cellYear = year + 1;
        }
      } else {
        // Current month
        cellDayNumber = cellIndex - startDayIndex + 1;
      }

      const dateKey = `${cellYear}-${String(cellMonth + 1).padStart(2, '0')}-${String(cellDayNumber).padStart(2, '0')}`;
      const isToday = (dateKey === todayDateKey);
      const dayPosts = postsByDate[dateKey] || [];

      // Render platform indicator chips (rich pill format)
      let chipsHtml = '';
      if (dayPosts.length > 0) {
        const displayLimit = 2;
        const visibleChips = dayPosts.slice(0, displayLimit).map(p => {
          const pConfig = PLATFORMS[p.platform] || PLATFORMS.twitter;
          const statusIcon = p.status === 'scheduled' ? '🕒' : p.status === 'published' ? '✅' : '📝';
          const formatIcon = p.format === 'video' ? '🎬' : p.format === 'image' ? '🖼️' : '💬';
          return `
            <div class="calendar-post-chip" 
                 data-post-id="${p.id}" 
                 title="${escapeHtml(pConfig.name)}: ${escapeHtml(p.text.substring(0, 60))}">
              <span class="cal-chip-dot" style="background-color: ${pConfig.color}; box-shadow: 0 0 6px ${pConfig.color}66;"></span>
              <span class="cal-chip-text">${formatIcon} ${escapeHtml(p.text.substring(0, 22))}...</span>
              <span class="cal-chip-status">${statusIcon}</span>
            </div>
          `;
        }).join('');

        const extraCount = dayPosts.length - displayLimit;
        const extraChip = extraCount > 0
          ? `<div class="cal-extra-chip" data-date="${dateKey}" title="View all ${dayPosts.length} posts for this day">+${extraCount} more</div>`
          : '';

        chipsHtml = `
          <div class="cal-day-events">
            ${visibleChips}
            ${extraChip}
          </div>
        `;
      }

      // ── Notable Dates Banner ──────────────────────────────────────────────
      const showNd = state.calendar.showNotableDates !== false;
      const notableDatesForDay = showNd ? (notableDatesByKey[dateKey] || []) : [];
      const notableDateBanners = notableDatesForDay.map(nd => `
        <div class="cal-notable-banner" 
             style="border-left-color: ${nd.color}; background: ${nd.color}18;"
             data-notable-key="${nd.key}"
             title="${escapeHtml(nd.name)}: ${escapeHtml(nd.tip || '')}">
          <span class="cal-notable-emoji">${nd.emoji}</span>
          <span class="cal-notable-name">${escapeHtml(nd.name)}</span>
        </div>
      `).join('');

      // ── Custom Events / Reminders ─────────────────────────────────────────
      const customEventsForDay = (customEventsByKey[dateKey] || []);
      const customEventChips = customEventsForDay.map(ev => `
        <div class="cal-event-chip"
             style="border-left-color: ${ev.color}; background: ${ev.color}22;"
             data-event-id="${ev.id}"
             title="${escapeHtml(ev.title)}${ev.notes ? ' — ' + escapeHtml(ev.notes) : ''}">
          <span class="cal-event-emoji">${ev.emoji}</span>
          <span class="cal-event-title">${escapeHtml(ev.title)}</span>
          <button type="button" class="btn-cal-event-delete" data-event-id="${ev.id}" title="Remove event" aria-label="Delete event">×</button>
        </div>
      `).join('');

      cellsHtml.push(`
        <div class="cal-day ${isCurrentMonth ? '' : 'other-month'} ${isToday ? 'today' : ''} ${notableDatesForDay.length > 0 ? 'has-notable' : ''}" data-date="${dateKey}">
          <div class="cal-day-num">
            <span>${cellDayNumber}</span>
            ${isToday ? '<span style="font-size: 8px; padding: 1px 4px; border-radius: 4px; background: rgba(59,130,246,0.2); color: #60a5fa; font-weight: 700;">TODAY</span>' : ''}
          </div>
          ${notableDateBanners}
          ${customEventChips}
          ${chipsHtml}
        </div>
      `);
    }

    grid.innerHTML = cellsHtml.join('');

    // Attach click listener to post chips
    $$('.calendar-post-chip', grid).forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const postId = chip.getAttribute('data-post-id');
        if (postId) showCalendarPostPreview(postId);
      });
    });

    // Attach click listener to extra count chip to open composer or preview
    $$('.cal-extra-chip', grid).forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const dKey = chip.getAttribute('data-date');
        const dayList = postsByDate[dKey] || [];
        if (dayList.length > 0) {
          showCalendarPostPreview(dayList[0].id);
        }
      });
    });

    // Clicking a notable date banner shows a tip toast
    $$('.cal-notable-banner', grid).forEach(banner => {
      banner.addEventListener('click', (e) => {
        e.stopPropagation();
        const ndKey = banner.getAttribute('data-notable-key');
        const nd = NOTABLE_DATES.find(n => n.key === ndKey);
        if (nd) showToast(`${nd.emoji} ${nd.name} — ${nd.tip}`, 'info');
      });
    });

    // Clicking a custom event chip shows details
    $$('.cal-event-chip', grid).forEach(chip => {
      chip.addEventListener('click', (e) => {
        if (e.target.closest('.btn-cal-event-delete')) return;
        e.stopPropagation();
        const evId = chip.getAttribute('data-event-id');
        const ev = (state.calendar.customEvents || []).find(e => e.id === evId);
        if (ev) {
          const dStr = new Date(ev.date).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
          showToast(`${ev.emoji} ${ev.title} — ${dStr}${ev.notes ? ' · ' + ev.notes : ''}`, 'info');
        }
      });
    });

    // Delete custom event from calendar cell
    $$('.btn-cal-event-delete', grid).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const evId = btn.getAttribute('data-event-id');
        state.calendar.customEvents = (state.calendar.customEvents || []).filter(ev => ev.id !== evId);
        state.notifications.items = (state.notifications.items || []).filter(n => n.eventId !== evId);
        storage.set(STORAGE_KEYS.CUSTOM_EVENTS, state.calendar.customEvents);
        storage.set(STORAGE_KEYS.NOTIFICATIONS, state.notifications.items);
        renderCalendar();
        renderDashboardNotifications();
        showToast('Event removed', 'info');
      });
    });

    // Clicking a day cell: show context menu (Add Event or Compose)
    $$('.cal-day', grid).forEach(cell => {
      cell.addEventListener('click', (e) => {
        if (e.target.closest('.calendar-post-chip, .cal-extra-chip, .cal-notable-banner, .cal-event-chip, .btn-cal-event-delete')) return;
        const dKey = cell.getAttribute('data-date');
        if (dKey) {
          // Right-click for event, left-click opens compose but shift+click adds event
          if (e.shiftKey) {
            openAddEventModal(dKey);
          } else {
            openComposeModal({ scheduledDate: dKey, scheduledTime: '10:00' });
          }
        }
      });
      cell.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const dKey = cell.getAttribute('data-date');
        if (dKey) openAddEventModal(dKey);
      });
    });
  }

  /**
   * Shows a post preview popup/drawer
   */
  function showCalendarPostPreview(postId) {
    const post = state.posts.find(p => p.id === postId);
    if (!post) return;

    const popup = $('#cal-post-preview') || $('#post-preview-modal');
    const pConfig = PLATFORMS[post.platform] || PLATFORMS.twitter;

    if (!popup) {
      showToast(`${pConfig.name}: "${post.text.substring(0, 70)}..."`, 'info');
      return;
    }

    popup.innerHTML = `
      <div class="modal-card" style="max-width: 440px; width: 90%;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="platform-badge" style="background-color: ${pConfig.bgLight}; color: ${pConfig.color}; border: 1px solid ${pConfig.color}44;">
              <i data-lucide="${pConfig.icon}"></i> ${escapeHtml(pConfig.name)}
            </span>
            <span style="font-size: 0.72rem; padding: 2px 7px; border-radius: 999px; text-transform: capitalize; background: ${post.status === 'published' ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)'}; color: ${post.status === 'published' ? '#10b981' : '#f59e0b'}; font-weight: 700;">
              ${post.status}
            </span>
          </div>
          <button type="button" class="btn-icon cal-preview-close" aria-label="Close preview popup">
            <i data-lucide="x"></i>
          </button>
        </div>

        <p style="font-size: 0.92rem; line-height: 1.6; color: var(--text-primary); margin-bottom: 16px; white-space: pre-wrap;">${escapeHtml(post.text)}</p>

        <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 14px; display: flex; align-items: center; gap: 6px;">
          <i data-lucide="clock" style="width: 13px; height: 13px;"></i>
          <span>${formatDate(post.date, true)}</span>
        </div>

        ${post.status === 'published' && post.engagement ? `
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 16px; text-align: center;">
            <div style="background: var(--bg-glass-subtle); padding: 8px 4px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">Likes</span>
              <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-primary);">${formatNumber(post.engagement.likes || 0)}</span>
            </div>
            <div style="background: var(--bg-glass-subtle); padding: 8px 4px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">Comments</span>
              <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-primary);">${formatNumber(post.engagement.comments || 0)}</span>
            </div>
            <div style="background: var(--bg-glass-subtle); padding: 8px 4px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">Shares</span>
              <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-primary);">${formatNumber(post.engagement.shares || 0)}</span>
            </div>
            <div style="background: var(--bg-glass-subtle); padding: 8px 4px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">Reach</span>
              <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-primary);">${formatNumber(post.engagement.reach || 0)}</span>
            </div>
          </div>
        ` : ''}

        <div style="display: flex; justify-content: flex-end; gap: 8px; padding-top: 10px; border-top: 1px solid var(--border-subtle);">
          <button type="button" class="btn-primary btn-sm" id="btn-edit-cal-post">
            <i data-lucide="edit-3"></i> Open in Composer
          </button>
        </div>
      </div>
    `;

    popup.classList.add('active', 'open');
    popup.removeAttribute('hidden');
    popup.style.display = 'flex';

    const closeBtn = $('.cal-preview-close', popup);
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        popup.classList.remove('active', 'open');
        popup.setAttribute('hidden', '');
        popup.style.display = 'none';
      });
    }

    const btnEdit = $('#btn-edit-cal-post', popup);
    if (btnEdit) {
      btnEdit.addEventListener('click', () => {
        popup.classList.remove('active', 'open');
        popup.setAttribute('hidden', '');
        popup.style.display = 'none';

        const pDate = new Date(post.date);
        openComposeModal({
          text: post.text,
          platform: post.platform,
          scheduledDate: pDate.toISOString().split('T')[0],
          scheduledTime: `${String(pDate.getHours()).padStart(2, '0')}:${String(pDate.getMinutes()).padStart(2, '0')}`
        });
      });
    }

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /* ==========================================================================
     SECTION 10: VIEW - COMPREHENSIVE ANALYTICS ENGINE
     ========================================================================== */

  /**
   * Filters daily time-series records by date range and selected platform
   */
  function getFilteredData(startDate, endDate, platform = 'all') {
    const s = new Date(startDate);
    s.setHours(0, 0, 0, 0);
    const e = new Date(endDate);
    e.setHours(23, 59, 59, 999);

    const filtered = state.dailyData.filter(d => {
      if (d.date < s || d.date > e) return false;
      if (platform !== 'all' && d.platform !== platform) return false;
      return true;
    });

    // If platform is 'all', aggregate multiple platform rows per date into a single unified point
    if (platform === 'all') {
      const byDate = new Map();

      filtered.forEach(row => {
        const dateKey = row.date.toISOString().split('T')[0];
        if (!byDate.has(dateKey)) {
          byDate.set(dateKey, {
            date: new Date(row.date),
            likes: 0,
            comments: 0,
            shares: 0,
            reach: 0,
            impressions: 0,
            clicks: 0,
            followers: 0,
            count: 0
          });
        }
        const acc = byDate.get(dateKey);
        acc.likes += row.likes;
        acc.comments += row.comments;
        acc.shares += row.shares;
        acc.reach += row.reach;
        acc.impressions += row.impressions;
        acc.clicks += row.clicks;
        acc.followers += row.followers;
        acc.count++;
      });

      return Array.from(byDate.values()).sort((a, b) => a.date - b.date);
    }

    return filtered.sort((a, b) => a.date - b.date);
  }

  /**
   * Computes high-level KPI aggregations from daily data
   */
  function calculateKPIs(data) {
    if (!data || !data.length) {
      return {
        totalEngagement: 0,
        avgEngagementRate: 0,
        totalReach: 0,
        followerChange: 0,
        totalImpressions: 0
      };
    }

    let totalLikes = 0;
    let totalComments = 0;
    let totalShares = 0;
    let totalReach = 0;
    let totalImpressions = 0;
    let rateSum = 0;

    data.forEach(d => {
      const eng = d.likes + d.comments + d.shares;
      totalLikes += d.likes;
      totalComments += d.comments;
      totalShares += d.shares;
      totalReach += d.reach;
      totalImpressions += d.impressions;
      const dailyRate = d.reach > 0 ? (eng / d.reach) * 100 : 0;
      rateSum += dailyRate;
    });

    const totalEngagement = totalLikes + totalComments + totalShares;
    const avgEngagementRate = data.length > 0 ? (rateSum / data.length) : 0;
    const followerChange = data[data.length - 1].followers - data[0].followers;

    return {
      totalEngagement,
      avgEngagementRate,
      totalReach,
      totalImpressions,
      followerChange
    };
  }

  /**
   * Renders the Analytics View including all 4 charts, KPIs and sortable top posts table
   */
  function renderAnalytics() {
    // 1. Resolve date ranges
    if (!state.analytics.startDate || !state.analytics.endDate) {
      const defRange = getDateRange(state.analytics.preset || '30d');
      state.analytics.startDate = defRange.start;
      state.analytics.endDate = defRange.end;
    }

    const start = state.analytics.startDate;
    const end = state.analytics.endDate;
    const platform = state.analytics.selectedPlatform || 'all';

    // 2. Fetch filtered primary dataset
    const primaryData = getFilteredData(start, end, platform);

    // 3. Resolve comparison dataset if enabled
    let compData = null;
    if (state.analytics.comparisonEnabled) {
      if (!state.analytics.compareStartDate || !state.analytics.compareEndDate) {
        const compRange = getComparisonDateRange(start, end, state.analytics.comparePreset || 'wow');
        state.analytics.compareStartDate = compRange.start;
        state.analytics.compareEndDate = compRange.end;
      }
      compData = getFilteredData(state.analytics.compareStartDate, state.analytics.compareEndDate, platform);
    }

    // 4. Update date inputs and presets UI
    updateAnalyticsControlsUI(start, end);

    // 5. Calculate and render KPI cards
    const primaryKPIs = calculateKPIs(primaryData);
    let compKPIs = null;
    if (compData && compData.length) {
      compKPIs = calculateKPIs(compData);
    }
    renderAnalyticsKPICards(primaryKPIs, compKPIs, primaryData.length, compData ? compData.length : 0);

    // 6. Render the 4 analytical charts
    renderEngagementTimeChart(primaryData, compData);
    renderReachChart(primaryData, compData);
    renderPlatformBreakdownChart(start, end, state.analytics.compareStartDate, state.analytics.compareEndDate);
    renderFollowerGrowthChart(primaryData, compData);

    // 7. Render Top Posts Table
    renderTopPostsTable(start, end, platform);
  }

  /**
   * Syncs active classes on date preset buttons, platform dropdown, and comparison controls
   */
  function updateAnalyticsControlsUI(start, end) {
    // Preset buttons
    $$('.analytics-preset-btn, [data-preset]').forEach(btn => {
      const p = btn.getAttribute('data-preset');
      const isActive = (p === state.analytics.preset);
      btn.classList.toggle('active', isActive);
      if (isActive) {
        btn.classList.add('bg-blue-600', 'text-white');
      } else {
        btn.classList.remove('bg-blue-600', 'text-white');
      }
    });

    // Custom date inputs
    const startInput = $('#analytics-date-start') || $('#analytics-start-date');
    const endInput = $('#analytics-date-end') || $('#analytics-end-date');
    if (startInput && start instanceof Date) {
      startInput.value = toLocalDateInputValue(start);
    }
    if (endInput && end instanceof Date) {
      endInput.value = toLocalDateInputValue(end);
    }

    // Platform selector dropdown
    const platformSelect = $('#analytics-platform-filter') || $('#analytics-platform-select');
    if (platformSelect) {
      platformSelect.value = state.analytics.selectedPlatform || 'all';
    }

    // Comparison Controls
    const compToggle = $('#comparison-toggle');
    const compPresets = $('#comparison-presets');
    const compCustom = $('#comparison-custom-dates');
    const compBadge = $('#comparison-range-badge');

    const isComp = !!state.analytics.comparisonEnabled;

    if (compToggle) {
      compToggle.checked = isComp;
    }

    if (compPresets) {
      if (isComp) {
        compPresets.removeAttribute('hidden');
        compPresets.style.display = 'flex';
      } else {
        compPresets.setAttribute('hidden', '');
        compPresets.style.display = 'none';
      }
    }

    const currentPreset = state.analytics.comparePreset || 'wow';

    $$('.compare-btn[data-compare]').forEach(btn => {
      const p = btn.getAttribute('data-compare');
      const isActive = (p === currentPreset);
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    if (compCustom) {
      if (isComp && currentPreset === 'custom') {
        compCustom.removeAttribute('hidden');
        compCustom.style.display = 'flex';

        const sInput = $('#compare-date-start');
        const eInput = $('#compare-date-end');
        if (sInput && state.analytics.compareStartDate instanceof Date) {
          sInput.value = toLocalDateInputValue(state.analytics.compareStartDate);
        }
        if (eInput && state.analytics.compareEndDate instanceof Date) {
          eInput.value = toLocalDateInputValue(state.analytics.compareEndDate);
        }
      } else {
        compCustom.setAttribute('hidden', '');
        compCustom.style.display = 'none';
      }
    }

    if (compBadge) {
      if (isComp && state.analytics.compareStartDate && state.analytics.compareEndDate) {
        compBadge.removeAttribute('hidden');
        compBadge.style.display = 'inline-flex';
        compBadge.textContent = `Comparing vs ${formatDate(state.analytics.compareStartDate)} – ${formatDate(state.analytics.compareEndDate)}`;
      } else {
        compBadge.setAttribute('hidden', '');
        compBadge.style.display = 'none';
      }
    }
  }

  /**
   * Updates KPI stat cards with normalized delta badges
   */
  function renderAnalyticsKPICards(current, comparison, currDays, compDays) {
    function formatDeltaBadge(currVal, compVal, element) {
      if (!element) return;
      if (!state.analytics.comparisonEnabled || !comparison || compVal === undefined || compVal === null) {
        element.style.display = 'none';
        element.innerHTML = '';
        return;
      }

      element.style.display = 'inline-flex';

      // Normalize to daily averages if periods have differing durations
      const cDaily = currDays > 0 ? (currVal / currDays) : currVal;
      const pDaily = compDays > 0 ? (compVal / compDays) : compVal;

      let diff = 0;
      if (Math.abs(pDaily) > 0.0001) {
        diff = ((cDaily - pDaily) / Math.abs(pDaily)) * 100;
      } else if (cDaily > 0) {
        diff = 100;
      }

      const isPositive = diff >= 0;
      const arrow = isPositive ? '▲' : '▼';
      element.className = `delta-badge ${isPositive ? 'positive' : 'negative'}`;
      element.innerHTML = `${arrow} ${isPositive ? '+' : ''}${diff.toFixed(1)}%`;
    }

    // 1. Total Engagement
    const engVal = $('#akpi-engagement-val') || $('#analytics-kpi-engagement');
    const engDelta = $('#akpi-engagement-delta') || $('#analytics-kpi-engagement-delta');
    if (engVal) engVal.textContent = formatNumber(current.totalEngagement);
    formatDeltaBadge(current.totalEngagement, comparison ? comparison.totalEngagement : null, engDelta);

    // 2. Avg Engagement Rate
    const rateVal = $('#akpi-rate-val') || $('#analytics-kpi-rate');
    const rateDelta = $('#akpi-rate-delta') || $('#analytics-kpi-rate-delta');
    if (rateVal) rateVal.textContent = `${current.avgEngagementRate.toFixed(2)}%`;
    formatDeltaBadge(current.avgEngagementRate, comparison ? comparison.avgEngagementRate : null, rateDelta);

    // 3. Total Reach
    const reachVal = $('#akpi-reach-val') || $('#analytics-kpi-reach');
    const reachDelta = $('#akpi-reach-delta') || $('#analytics-kpi-reach-delta');
    if (reachVal) reachVal.textContent = formatNumber(current.totalReach);
    formatDeltaBadge(current.totalReach, comparison ? comparison.totalReach : null, reachDelta);

    // 4. Net Follower Change
    const folVal = $('#akpi-followers-val') || $('#analytics-kpi-followers');
    const folDelta = $('#akpi-followers-delta') || $('#analytics-kpi-followers-delta');
    if (folVal) folVal.textContent = (current.followerChange >= 0 ? '+' : '') + formatNumber(current.followerChange);
    formatDeltaBadge(current.followerChange, comparison ? comparison.followerChange : null, folDelta);
  }

  /**
   * Chart 1: Engagement Over Time (Line, Multi-dataset, Smooth curves)
   */
  function renderEngagementTimeChart(primaryData, compData) {
    const canvas = $('#chart-engagement-time') || $('canvas[data-chart="engagement-time"]');
    if (!canvas) return;

    destroyChart('engagementTime');

    const labels = primaryData.map(d => formatDate(d.date));
    const likesData = primaryData.map(d => d.likes);
    const commentsData = primaryData.map(d => d.comments);
    const sharesData = primaryData.map(d => d.shares);

    const datasets = [
      {
        label: 'Likes',
        data: likesData,
        borderColor: '#3b82f6', // Accent Blue
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: primaryData.length > 40 ? 0 : 3
      },
      {
        label: 'Comments',
        data: commentsData,
        borderColor: '#8b5cf6', // Accent Violet
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: primaryData.length > 40 ? 0 : 3
      },
      {
        label: 'Shares',
        data: sharesData,
        borderColor: '#14b8a6', // Accent Teal
        backgroundColor: 'rgba(20, 184, 166, 0.1)',
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: primaryData.length > 40 ? 0 : 3
      }
    ];

    // If period comparison is active, add dashed overlay datasets
    if (compData && compData.length) {
      const compLikes = compData.map(d => d.likes);
      const compTotalEng = compData.map(d => d.likes + d.comments + d.shares);

      datasets.push({
        label: 'Prior Period Total Eng.',
        data: compTotalEng,
        borderColor: 'rgba(148, 163, 184, 0.65)',
        borderDash: [5, 5],
        borderWidth: 2,
        tension: 0.4,
        fill: false,
        pointRadius: 0
      });
    }

    const ctx = canvas.getContext('2d');
    chartRegistry.engagementTime = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        scales: {
          x: {
            grid: { display: false }
          },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              callback: value => formatNumber(value)
            }
          }
        }
      }
    });
  }

  /**
   * Chart 2: Reach & Impressions Area Chart (Line with fill)
   */
  function renderReachChart(primaryData, compData) {
    const canvas = $('#chart-reach') || $('canvas[data-chart="reach"]');
    if (!canvas) return;

    destroyChart('reachImpressions');

    const labels = primaryData.map(d => formatDate(d.date));
    const reachData = primaryData.map(d => d.reach);
    const impressionsData = primaryData.map(d => d.impressions);

    const datasets = [
      {
        label: 'Reach',
        data: reachData,
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.25)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: primaryData.length > 40 ? 0 : 2
      },
      {
        label: 'Impressions',
        data: impressionsData,
        borderColor: '#a855f7',
        backgroundColor: 'rgba(168, 85, 247, 0.12)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: primaryData.length > 40 ? 0 : 2
      }
    ];

    if (compData && compData.length) {
      datasets.push({
        label: 'Prior Period Reach',
        data: compData.map(d => d.reach),
        borderColor: 'rgba(203, 213, 225, 0.6)',
        borderDash: [6, 4],
        borderWidth: 2,
        tension: 0.4,
        fill: false,
        pointRadius: 0
      });
    }

    const ctx = canvas.getContext('2d');
    chartRegistry.reachImpressions = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { callback: v => formatNumber(v) }
          }
        }
      }
    });
  }

  /**
   * Chart 3: Platform Breakdown Doughnut Chart (Dynamic: Multi-platform or Single-platform Interaction mix)
   */
  function renderPlatformBreakdownChart(startDate, endDate, compStartDate, compEndDate) {
    const canvas = $('#chart-platform-breakdown') || $('canvas[data-chart="platform-breakdown"]');
    if (!canvas) return;

    destroyChart('platformBreakdown');

    const selectedPlatform = state.analytics.selectedPlatform || 'all';
    const headingEl = $('#heading-chart-platform');
    const isDark = state.settings.darkMode !== false;
    const ringBorder = isDark ? 'rgba(15, 23, 42, 0.9)' : '#ffffff';

    let labels = [];
    let datasets = [];

    if (selectedPlatform === 'all') {
      if (headingEl) headingEl.textContent = 'Platform Breakdown';

      // Aggregate engagement by platform for primary period
      const primaryPData = {};
      Object.keys(PLATFORMS).forEach(p => { primaryPData[p] = 0; });

      state.dailyData.forEach(d => {
        if (d.date >= startDate && d.date <= endDate) {
          primaryPData[d.platform] += (d.likes + d.comments + d.shares);
        }
      });

      labels = Object.keys(PLATFORMS).map(k => PLATFORMS[k].name);
      const primaryValues = Object.keys(PLATFORMS).map(k => primaryPData[k]);
      const platformColors = Object.keys(PLATFORMS).map(k => PLATFORMS[k].color);

      datasets.push({
        label: 'Current Period',
        data: primaryValues,
        backgroundColor: platformColors,
        borderColor: ringBorder,
        borderWidth: 2
      });

      // If comparison enabled: add nested inner ring
      if (state.analytics.comparisonEnabled && compStartDate && compEndDate) {
        const compPData = {};
        Object.keys(PLATFORMS).forEach(p => { compPData[p] = 0; });

        state.dailyData.forEach(d => {
          if (d.date >= compStartDate && d.date <= compEndDate) {
            compPData[d.platform] += (d.likes + d.comments + d.shares);
          }
        });

        const compValues = Object.keys(PLATFORMS).map(k => compPData[k]);
        datasets.push({
          label: 'Prior Period',
          data: compValues,
          backgroundColor: platformColors.map(c => `${c}88`),
          borderColor: ringBorder,
          borderWidth: 2,
          weight: 0.7
        });
      }
    } else {
      // Selected specific platform: break down by interaction mix
      const pConfig = PLATFORMS[selectedPlatform] || { name: selectedPlatform, color: '#3b82f6' };
      if (headingEl) headingEl.textContent = `${pConfig.name} Interaction Breakdown`;

      let totalLikes = 0;
      let totalComments = 0;
      let totalShares = 0;
      let totalClicks = 0;

      state.dailyData.forEach(d => {
        if (d.platform === selectedPlatform && d.date >= startDate && d.date <= endDate) {
          totalLikes += d.likes;
          totalComments += d.comments;
          totalShares += d.shares;
          totalClicks += (d.clicks || 0);
        }
      });

      labels = ['Likes', 'Comments', 'Shares', 'Clicks & Traffic'];
      const interactionColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b'];

      datasets.push({
        label: `${pConfig.name} Interactions`,
        data: [totalLikes, totalComments, totalShares, totalClicks],
        backgroundColor: interactionColors,
        borderColor: ringBorder,
        borderWidth: 2
      });

      if (state.analytics.comparisonEnabled && compStartDate && compEndDate) {
        let compLikes = 0;
        let compComments = 0;
        let compShares = 0;
        let compClicks = 0;

        state.dailyData.forEach(d => {
          if (d.platform === selectedPlatform && d.date >= compStartDate && d.date <= compEndDate) {
            compLikes += d.likes;
            compComments += d.comments;
            compShares += d.shares;
            compClicks += (d.clicks || 0);
          }
        });

        datasets.push({
          label: 'Prior Period',
          data: [compLikes, compComments, compShares, compClicks],
          backgroundColor: interactionColors.map(c => `${c}88`),
          borderColor: ringBorder,
          borderWidth: 2,
          weight: 0.7
        });
      }
    }

    const ctx = canvas.getContext('2d');
    chartRegistry.platformBreakdown = new Chart(ctx, {
      type: 'doughnut',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 8,
              boxHeight: 8,
              padding: 16,
              font: {
                size: 12,
                weight: '600'
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const pct = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
                return ` ${context.dataset.label} (${context.label}): ${formatNumber(context.parsed)} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  /**
   * Chart 4: Follower Growth Chart (Single line with teal fill)
   */
  function renderFollowerGrowthChart(primaryData, compData) {
    const canvas = $('#chart-follower-growth') || $('canvas[data-chart="follower-growth"]');
    if (!canvas) return;

    destroyChart('followerGrowth');

    const labels = primaryData.map(d => formatDate(d.date));
    const followerData = primaryData.map(d => d.followers);

    const datasets = [
      {
        label: 'Total Followers',
        data: followerData,
        borderColor: '#14b8a6', // Accent Teal
        backgroundColor: 'rgba(20, 184, 166, 0.15)',
        fill: true,
        tension: 0.35,
        borderWidth: 2.5,
        pointRadius: primaryData.length > 40 ? 0 : 2
      }
    ];

    if (compData && compData.length) {
      datasets.push({
        label: 'Prior Period Followers',
        data: compData.map(d => d.followers),
        borderColor: 'rgba(148, 163, 184, 0.6)',
        borderDash: [5, 5],
        borderWidth: 2,
        fill: false,
        tension: 0.35,
        pointRadius: 0
      });
    }

    const ctx = canvas.getContext('2d');
    chartRegistry.followerGrowth = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { display: false } },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { callback: v => formatNumber(v) }
          }
        }
      }
    });
  }

  /**
   * Renders the interactive, sortable Top Posts Table
   */
  function renderTopPostsTable(startDate, endDate, platform = 'all') {
    const tableBody = $('#top-posts-body') || $('#top-posts-table tbody');
    if (!tableBody) return;

    // Filter published posts
    let filteredPosts = state.posts.filter(p => {
      if (p.status !== 'published') return false;
      if (p.date < startDate || p.date > endDate) return false;
      if (platform !== 'all' && p.platform !== platform) return false;
      return true;
    });

    // Apply sorting
    const sortField = state.analytics.tableSort.field || 'engagement';
    const sortDir = state.analytics.tableSort.direction || 'desc';

    filteredPosts.sort((a, b) => {
      let valA, valB;
      switch (sortField) {
        case 'likes':
          valA = a.engagement.likes;
          valB = b.engagement.likes;
          break;
        case 'comments':
          valA = a.engagement.comments;
          valB = b.engagement.comments;
          break;
        case 'shares':
          valA = a.engagement.shares;
          valB = b.engagement.shares;
          break;
        case 'reach':
          valA = a.engagement.reach;
          valB = b.engagement.reach;
          break;
        case 'date':
          valA = a.date.getTime();
          valB = b.date.getTime();
          break;
        case 'engagement':
        default:
          valA = a.engagement.likes + a.engagement.comments + a.engagement.shares;
          valB = b.engagement.likes + b.engagement.comments + b.engagement.shares;
          break;
      }
      return sortDir === 'asc' ? (valA - valB) : (valB - valA);
    });

    const top20 = filteredPosts.slice(0, 20);

    if (!top20.length) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-8 text-slate-500 text-sm">
            No published posts found within this selected period.
          </td>
        </tr>
      `;
      return;
    }

    const rowsHtml = top20.map(post => {
      const pConfig = PLATFORMS[post.platform] || PLATFORMS.twitter;
      const totalEng = post.engagement.likes + post.engagement.comments + post.engagement.shares;
      const truncatedText = post.text.length > 60 ? `${post.text.substring(0, 58)}...` : post.text;

      return `
        <tr class="hover:bg-slate-800/40 border-b border-slate-800/60 transition-colors">
          <td class="py-3 px-4">
            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium" style="background-color: ${pConfig.bgLight}; color: ${pConfig.color}">
              <i data-lucide="${pConfig.icon}" class="w-3.5 h-3.5"></i>
              ${pConfig.name}
            </span>
          </td>
          <td class="py-3 px-4 max-w-xs">
            <span class="text-xs text-slate-200" title="${escapeHtml(post.text)}">${escapeHtml(truncatedText)}</span>
          </td>
          <td class="py-3 px-4 text-xs text-slate-400 whitespace-nowrap">
            ${formatDate(post.date)}
          </td>
          <td class="py-3 px-4 text-xs text-slate-300 font-medium text-right">
            ${formatNumber(post.engagement.likes)}
          </td>
          <td class="py-3 px-4 text-xs text-slate-300 font-medium text-right">
            ${formatNumber(post.engagement.comments)}
          </td>
          <td class="py-3 px-4 text-xs text-slate-300 font-medium text-right">
            ${formatNumber(post.engagement.shares)}
          </td>
          <td class="py-3 px-4 text-xs text-slate-300 font-medium text-right">
            ${formatNumber(post.engagement.reach)}
          </td>
        </tr>
      `;
    }).join('');

    tableBody.innerHTML = rowsHtml;

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /* ==========================================================================
     SECTION 11: VIEW - BEST TIMES TO POST ENGINE
     ========================================================================== */

  /**
   * Helper: formats hour into 12-hour clock (e.g. 14 -> "2:00 PM")
   */
  function formatHour(hr) {
    const ampm = hr >= 12 ? 'PM' : 'AM';
    const displayHour = hr % 12 === 0 ? 12 : hr % 12;
    return `${displayHour}:00 ${ampm}`;
  }

  /**
   * Helper: returns strategic format recommendation based on hour, tier, and score
   */
  function getSlotTip(hr, tier = 'peak', score = 1.0) {
    if (tier === 'peak') {
      if (hr >= 18 && hr <= 22) {
        return '🔥 Peak evening velocity — Optimal for high-impact Carousels, Video Reels, or Major Announcements.';
      } else if (hr >= 7 && hr <= 10) {
        return '🔥 Morning prime rush — Great for Industry Insights, Interactive Polls, or Breaking News.';
      } else if (hr >= 11 && hr <= 14) {
        return '🔥 Midday peak browsing — Best for Product Highlights, Community Spotlight, or Visuals.';
      } else {
        return '🔥 Prime engagement window — High audience responsiveness. Ideal for top-priority content.';
      }
    } else if (tier === 'high') {
      if (hr >= 12 && hr <= 17) {
        return '⚡ Strong interaction slot — Recommended for Case Studies, Infographics, or Community Q&A.';
      } else if (hr >= 7 && hr <= 11) {
        return '⚡ Active morning slot — Ideal for Educational Threads, Quick Takeaways, and Tips.';
      } else {
        return '⚡ Elevated engagement window — Strong audience interaction expected.';
      }
    } else if (tier === 'med') {
      return '✨ Steady visibility window — Great for Behind-The-Scenes, General Updates, or Question Posts.';
    } else {
      return '🌙 Off-peak window — Lower competition. Best for Evergreen content, Thread expansions, or Reposts.';
    }
  }

  /**
   * Computes a 7x24 engagement probability heatmap matrix with 90-day half-life decay
   * and goal-specific objective weighting (reach, clicks, engagement)
   */
  function calculateBestTimes(platformKey = 'twitter', goal = 'engagement') {
    const posts = state.posts.filter(p => p.status === 'published' && p.platform === platformKey);
    const now = new Date();
    const halfLifeDays = 90;
    const decayLambda = Math.LN2 / halfLifeDays; // Exponential decay constant

    // 7 rows (0=Mon, 1=Tue, ..., 6=Sun) x 24 columns (0-23h)
    const scoreMatrix = Array.from({ length: 7 }, () => Array(24).fill(0));
    const weightMatrix = Array.from({ length: 7 }, () => Array(24).fill(0));

    // Platform-specific natural audience behavioral priors
    for (let day = 0; day < 7; day++) {
      for (let hr = 0; hr < 24; hr++) {
        let baseline = 0.12;

        if (platformKey === 'twitter') {
          // Twitter: Peaks 8-10 AM, 12-2 PM, 6-8 PM. Tue-Thu strongest.
          if ((hr >= 8 && hr <= 10) || (hr >= 12 && hr <= 14) || (hr >= 18 && hr <= 20)) baseline += 0.55;
          else if (hr >= 7 && hr <= 22) baseline += 0.3;
          if (day >= 1 && day <= 3) baseline *= 1.35;
        } else if (platformKey === 'linkedin') {
          // LinkedIn: Peaks 7-9 AM, 12-1 PM, 5-6 PM. Tue-Thu strongest, weekends very low.
          if ((hr >= 7 && hr <= 9) || (hr >= 12 && hr <= 13) || (hr >= 17 && hr <= 18)) baseline += 0.65;
          else if (hr >= 8 && hr <= 19) baseline += 0.25;
          if (day >= 1 && day <= 3) baseline *= 1.4;
          if (day >= 5) baseline *= 0.35; // Weekend drop
        } else if (platformKey === 'instagram') {
          // Instagram: Peaks 11 AM - 1 PM, 7-9 PM. Mon, Wed, Fri strong.
          if ((hr >= 11 && hr <= 13) || (hr >= 19 && hr <= 21)) baseline += 0.6;
          else if (hr >= 9 && hr <= 23) baseline += 0.35;
          if (day === 0 || day === 2 || day === 4) baseline *= 1.3;
        } else if (platformKey === 'facebook') {
          // Facebook: Peaks 1-4 PM. Thu-Sun strong.
          if (hr >= 13 && hr <= 16) baseline += 0.55;
          else if (hr >= 9 && hr <= 21) baseline += 0.3;
          if (day >= 3) baseline *= 1.25;
        } else if (platformKey === 'tiktok') {
          // TikTok: Peaks 2-5 PM, 7-10 PM. Tue, Thu, Fri, Sat strong.
          if ((hr >= 14 && hr <= 17) || (hr >= 19 && hr <= 22)) baseline += 0.65;
          else if (hr >= 11 && hr <= 23) baseline += 0.35;
          if (day === 1 || day === 3 || day === 4 || day === 5) baseline *= 1.3;
        } else {
          if (hr >= 9 && hr <= 20) baseline += 0.4;
        }

        // Apply Goal Modifications
        if (goal === 'reach') {
          // Broad viral awareness favors lunch & evening leisure
          if (hr >= 11 && hr <= 21) baseline *= 1.2;
        } else if (goal === 'clicks') {
          // High intent clicks favor morning research & afternoon desktop sessions
          if ((hr >= 8 && hr <= 11) || (hr >= 14 && hr <= 16)) baseline *= 1.25;
        } else {
          // General conversation / engagement favors evening peaks
          if (hr >= 18 && hr <= 21) baseline *= 1.3;
        }

        scoreMatrix[day][hr] = baseline;
        weightMatrix[day][hr] = 1;
      }
    }

    // Incorporate historical post performance.
    // The audience priors above are on a 0–~1.5 scale while raw metrics (reach/100, weighted
    // shares, engagement %) are on arbitrary, much larger scales. Adding them directly let a single
    // post at an odd hour (e.g. 1 AM) outweigh every prior. Instead, each slot's history becomes a
    // *relative performance multiplier* vs. this platform's average post, shrunk toward 1 until the
    // slot has enough (recency-weighted) evidence.
    const metricFor = (post) => {
      const e = post.engagement || {};
      if (goal === 'reach') return e.reach || 0;
      if (goal === 'clicks') return ((e.shares || 0) * 2.5) + ((e.comments || 0) * 1.5);
      const totalEng = (e.likes || 0) + ((e.comments || 0) * 2) + ((e.shares || 0) * 3);
      return (totalEng / (e.reach || 1000)) * 100;
    };
    const histSum = Array.from({ length: 7 }, () => Array(24).fill(0));
    const histWeight = Array.from({ length: 7 }, () => Array(24).fill(0));
    let overallSum = 0;
    let overallWeight = 0;

    posts.forEach(post => {
      const pDate = new Date(post.date);
      if (isNaN(pDate.getTime())) return;
      const rawDay = pDate.getDay();
      const dayIndex = rawDay === 0 ? 6 : rawDay - 1; // 0=Mon ... 6=Sun
      const hourIndex = pDate.getHours();

      const ageInDays = Math.max(0, (now - pDate) / (1000 * 60 * 60 * 24));
      const recencyWeight = Math.exp(-decayLambda * ageInDays);
      const metricVal = metricFor(post);
      if (!Number.isFinite(metricVal)) return;

      histSum[dayIndex][hourIndex] += metricVal * recencyWeight;
      histWeight[dayIndex][hourIndex] += recencyWeight;
      overallSum += metricVal * recencyWeight;
      overallWeight += recencyWeight;
    });

    const overallMean = overallWeight > 0 ? overallSum / overallWeight : 0;
    const SHRINK_K = 4;         // ~4 recent posts in a slot = half the influence of the data
    const MAX_LIFT = 2.0;       // a slot can at most double (or halve) its prior
    const MIN_LIFT = 0.5;

    for (let day = 0; day < 7; day++) {
      for (let hr = 0; hr < 24; hr++) {
        const w = histWeight[day][hr];
        if (w > 0 && overallMean > 0) {
          const relative = clamp((histSum[day][hr] / w) / overallMean, MIN_LIFT, MAX_LIFT);
          const confidence = w / (w + SHRINK_K);
          scoreMatrix[day][hr] *= 1 + confidence * (relative - 1);
        }
      }
    }

    // Find min/max for normalization
    let minScore = Infinity;
    let maxScore = -Infinity;
    const normalizedMatrix = Array.from({ length: 7 }, () => Array(24).fill(0));

    for (let day = 0; day < 7; day++) {
      for (let hr = 0; hr < 24; hr++) {
        const weightedScore = scoreMatrix[day][hr] / weightMatrix[day][hr];
        normalizedMatrix[day][hr] = weightedScore;
        if (weightedScore < minScore) minScore = weightedScore;
        if (weightedScore > maxScore) maxScore = weightedScore;
      }
    }

    // Normalize to 0.05 - 1.00 range
    const range = (maxScore - minScore) || 1;
    const slots = [];

    for (let day = 0; day < 7; day++) {
      for (let hr = 0; hr < 24; hr++) {
        const norm = clamp((normalizedMatrix[day][hr] - minScore) / range, 0, 1);
        const finalScore = parseFloat((0.08 + (norm * 0.92)).toFixed(2));
        normalizedMatrix[day][hr] = finalScore;

        let tier = 'low';
        if (finalScore >= 0.82) tier = 'peak';
        else if (finalScore >= 0.55) tier = 'high';
        else if (finalScore >= 0.25) tier = 'med';

        slots.push({
          dayIndex: day,
          hour: hr,
          score: finalScore,
          tier: tier,
          tip: getSlotTip(hr)
        });
      }
    }

    // Sort descending to obtain the top 3 recommended slots
    slots.sort((a, b) => b.score - a.score);
    const topSlots = slots.slice(0, 3);

    return {
      matrix: normalizedMatrix,
      topSlots,
      topSlot: topSlots[0] || slots[0]
    };
  }

  /**
   * Applies target time slot to the Composer date/time inputs and routes to composer view
   */
  function formatLocalDateInput(d) {
    const dt = d instanceof Date ? d : new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function setComposePublishMode(mode = 'now', isModal = false) {
    const isSchedule = mode === 'schedule';
    const switchEl = $(isModal ? '#modal-compose-publish-mode' : '#compose-publish-mode');
    const fieldsEl = $(isModal ? '#modal-schedule-fields' : '#compose-schedule-fields');
    const hintEl = $(isModal ? '#modal-compose-now-hint' : '#compose-now-hint');
    const btnNow = $(isModal ? '#modal-btn-post-now' : '#btn-post-now');
    const btnSched = $(isModal ? '#modal-btn-schedule-post' : '#btn-schedule-post');

    if (switchEl) {
      $$('.publish-mode-btn', switchEl).forEach(b => {
        const active = b.getAttribute('data-publish-mode') === (isSchedule ? 'schedule' : 'now');
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
    if (fieldsEl) fieldsEl.hidden = !isSchedule;
    if (hintEl) hintEl.hidden = isSchedule;
    if (btnNow) btnNow.hidden = isSchedule;
    if (btnSched) btnSched.hidden = !isSchedule;

    if (isSchedule) {
      const dateInput = $(isModal ? '#modal-schedule-date' : '#schedule-date');
      const timeInput = $(isModal ? '#modal-schedule-time' : '#schedule-time');
      // Stop the date picker offering past days (the save handler also rejects past times).
      if (dateInput) dateInput.min = formatLocalDateInput(new Date());
      if (dateInput && !dateInput.value) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = formatLocalDateInput(tomorrow);
      }
      if (timeInput && !timeInput.value) {
        timeInput.value = '10:00';
      }
    }
  }

  function applySlotToComposer(dayIdx, hr) {
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const now = new Date();
    const targetDay = dayIdx === 6 ? 0 : dayIdx + 1; // Map back to JS Sunday=0
    const currentDay = now.getDay();
    let daysAhead = (targetDay - currentDay + 7) % 7;
    if (daysAhead === 0) daysAhead = 7; // Pick next week

    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() + daysAhead);

    const dateStr = formatLocalDateInput(targetDate);
    const timeStr = `${String(hr).padStart(2, '0')}:00`;

    navigateTo('composer');
    setComposePublishMode('schedule', false);
    const dateInput = $('#schedule-date');
    const timeInput = $('#schedule-time');
    if (dateInput) dateInput.value = dateStr;
    if (timeInput) timeInput.value = timeStr;

    showToast(`Optimal time slot set: ${dayNames[dayIdx]} at ${formatHour(hr)}`, 'success');
  }

  /**
   * Renders the redesigned Best Times heatmap, interactive slot inspector, and rank cards
   */
  function renderBestTimes() {
    const platform = state.bestTimes.selectedPlatform || 'twitter';
    const goal = state.bestTimes.goal || 'engagement';

    // 1. Update Platform Selector Buttons
    $$('#bt-platform-selector .platform-btn, .bt-platform-btn').forEach(btn => {
      const p = btn.getAttribute('data-platform') || btn.getAttribute('data-bt-platform');
      const isActive = (p === platform);
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    // 2. Update Goal Filter Buttons
    $$('.bt-goal-btn').forEach(btn => {
      const g = btn.getAttribute('data-goal');
      const isActive = (g === goal);
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    const result = calculateBestTimes(platform, goal);
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const topSlot = result.topSlot;

    // 3. Update AI Peak Opportunity Hero Banner
    const heroHeadline = $('#bt-hero-headline');
    const heroSubtext = $('#bt-hero-subtext');
    const btnHeroSchedule = $('#btn-hero-schedule');

    if (heroHeadline && topSlot) {
      heroHeadline.textContent = `${dayNames[topSlot.dayIndex]} at ${formatHour(topSlot.hour)} is your #1 peak audience window`;
    }
    if (heroSubtext && topSlot) {
      const boostImpressions = Math.round(topSlot.score * 75 + 25);
      const multComments = ((topSlot.score * 2.4) + 1.2).toFixed(1);
      heroSubtext.textContent = `Posts published in this window achieve an estimated +${boostImpressions}% higher impressions and ${multComments}x more audience interaction.`;
    }
    if (btnHeroSchedule && topSlot) {
      btnHeroSchedule.onclick = () => applySlotToComposer(topSlot.dayIndex, topSlot.hour);
    }

    // 4. Render 7x24 Heatmap Grid
    const grid = $('#heatmap-grid') || $('[data-heatmap-grid]');
    if (grid) {
      const gridHtml = [];

      for (let day = 0; day < 7; day++) {
        gridHtml.push(`<div class="heatmap-row-v2">`);
        gridHtml.push(`<span class="day-header-label">${dayNames[day].substring(0, 3)}</span>`);
        gridHtml.push(`<div class="heatmap-row-cells">`);

        for (let hr = 0; hr < 24; hr++) {
          const score = result.matrix[day][hr];
          let tier = 'low';
          let styleBg = 'background: rgba(100, 116, 139, 0.2);';

          if (score >= 0.82) {
            tier = 'peak';
            styleBg = 'background: linear-gradient(135deg, rgba(244,63,94,0.9) 0%, rgba(225,29,72,0.98) 100%); box-shadow: 0 0 8px rgba(244,63,94,0.4);';
          } else if (score >= 0.55) {
            tier = 'high';
            styleBg = `background: rgba(20, 184, 166, ${(0.45 + score * 0.45).toFixed(2)});`;
          } else if (score >= 0.25) {
            tier = 'med';
            styleBg = `background: rgba(99, 102, 241, ${(0.35 + score * 0.4).toFixed(2)});`;
          }

          const isSelected = state.bestTimes.selectedSlot &&
            state.bestTimes.selectedSlot.day === day &&
            state.bestTimes.selectedSlot.hr === hr;

          const tooltip = `${dayNames[day]} ${formatHour(hr)} • ${Math.round(score * 100)}% Intensity (${tier.toUpperCase()})`;

          gridHtml.push(`
            <div class="cell-v2 ${isSelected ? 'selected' : ''}"
                 style="${styleBg}"
                 data-day="${day}"
                 data-hour="${hr}"
                 data-score="${score}"
                 data-tier="${tier}"
                 title="${tooltip}">
            </div>
          `);
        }
        gridHtml.push(`</div></div>`);
      }

      grid.innerHTML = gridHtml.join('');

      // Attach cell click inspection
      $$('.cell-v2', grid).forEach(cell => {
        cell.addEventListener('click', () => {
          const d = parseInt(cell.getAttribute('data-day'), 10);
          const h = parseInt(cell.getAttribute('data-hour'), 10);
          const s = parseFloat(cell.getAttribute('data-score'));
          const t = cell.getAttribute('data-tier') || 'low';

          state.bestTimes.selectedSlot = { day: d, hr: h, score: s, tier: t };

          $$('.cell-v2', grid).forEach(c => c.classList.remove('selected'));
          cell.classList.add('selected');

          updateSlotInspector(d, h, s, t);
        });
      });
    }

    // 5. Update Slot Inspector Bar
    function updateSlotInspector(day, hr, score, tier) {
      const slotInspector = $('#slot-inspector');
      const inspectorTitle = $('#inspector-title');
      const inspectorBadge = $('#inspector-badge');
      const inspectorTip = $('#inspector-tip');
      const btnInspector = $('#btn-inspector-schedule');

      if (slotInspector) {
        slotInspector.setAttribute('data-tier', tier);
      }
      if (inspectorTitle) {
        inspectorTitle.textContent = `${dayNames[day]} at ${formatHour(hr)}`;
      }
      if (inspectorBadge) {
        inspectorBadge.className = `inspector-score-pill ${tier}`;
        const tierIcon = tier === 'peak' ? '🔥' : (tier === 'high' ? '⚡' : (tier === 'med' ? '✨' : '🌙'));
        inspectorBadge.innerHTML = `<span class="pill-icon">${tierIcon}</span><span class="pill-text">${tier.toUpperCase()} • ${Math.round(score * 100)}% Score</span>`;
      }
      if (inspectorTip) {
        inspectorTip.textContent = getSlotTip(hr, tier, score);
      }
      if (btnInspector) {
        btnInspector.onclick = () => applySlotToComposer(day, hr);
      }
    }

    const currentSel = state.bestTimes.selectedSlot || {
      day: topSlot.dayIndex,
      hr: topSlot.hour,
      score: topSlot.score,
      tier: topSlot.tier || 'peak'
    };
    updateSlotInspector(currentSel.day, currentSel.hr, currentSel.score, currentSel.tier);

    // 6. Render Top 3 Slots Cards
    const topSlotsContainer = $('#top-slots') || $('[data-top-slots]');
    if (topSlotsContainer) {
      const rankData = [
        { rank: 1, chipClass: 'gold', medal: '🥇 Best Window' },
        { rank: 2, chipClass: 'silver', medal: '🥈 Runner-Up' },
        { rank: 3, chipClass: 'bronze', medal: '🥉 Strong Option' }
      ];

      const topHtml = result.topSlots.map((slot, index) => {
        const meta = rankData[index] || { rank: index + 1, chipClass: 'bronze', medal: `#${index + 1}` };
        const dayName = dayNames[slot.dayIndex];
        const timeFormatted = formatHour(slot.hour);
        const boostVal = Math.round(slot.score * 88);

        return `
          <div class="slot-card-v2" data-rank="${meta.rank}">
            <div class="slot-card-top">
              <span class="slot-rank-chip ${meta.chipClass}">${meta.medal}</span>
              <span class="slot-efficiency-badge">+${boostVal}% Expected Boost</span>
            </div>
            <div class="slot-card-body-time">
              <div class="slot-day-bold">${dayName}</div>
              <div class="slot-hour-time">
                <i data-lucide="clock"></i>
                <span>${timeFormatted}</span>
              </div>
            </div>
            <p class="slot-tip-text">${slot.tip}</p>
            <button type="button"
                    class="btn-primary btn-use-slot-v2"
                    data-day="${slot.dayIndex}"
                    data-hour="${slot.hour}">
              <i data-lucide="calendar"></i>
              <span>Use This Time</span>
            </button>
          </div>
        `;
      }).join('');

      topSlotsContainer.innerHTML = topHtml;

      // Attach Use This Time handlers
      $$('.btn-use-slot-v2', topSlotsContainer).forEach(btn => {
        btn.addEventListener('click', () => {
          const d = parseInt(btn.getAttribute('data-day'), 10);
          const h = parseInt(btn.getAttribute('data-hour'), 10);
          applySlotToComposer(d, h);
        });
      });
    }

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /* ==========================================================================
     SECTION 12: VIEW - CONTENT INTELLIGENCE ENGINE
     ========================================================================== */

  /**
   * Scans all historical posts to compute tone scores, top topics, hashtags, and format performance
   */
  function analyzeBrandProfile() {
    const posts = state.posts.filter(p => p.status === 'published');
    const totalPosts = posts.length || 1;

    // 1. Tone keyword dictionaries
    const toneKeywords = {
      formal: ['pleased', 'announcing', 'professional', 'enterprise', 'seamless', 'comprehensive', 'solutions', 'standards', 'efficiency', 'strategic'],
      casual: ['hey', 'awesome', 'love', 'cool', 'super', 'fun', 'check this out', 'epic', 'vibes', 'sweet', 'chat'],
      witty: ['plot twist', 'spoiler', 'wait for it', 'pro tip', 'unpopular opinion', 'send help', 'coffee', 'bug', 'debugging'],
      inspirational: ['dream', 'journey', 'believe', 'mission', 'passion', 'empower', 'future', 'transform', 'vision', 'inspire'],
      educational: ['tip', 'how to', 'learn', 'guide', 'tutorial', 'strategy', 'framework', 'insights', 'breakdown', 'best practices']
    };

    const toneCounts = { formal: 0, casual: 0, witty: 0, inspirational: 0, educational: 0 };

    // 2. Topic and Hashtag accumulators
    const topicCounts = {};
    const hashtagEngagement = {};
    const formatEngagement = {
      text: { count: 0, totalEng: 0 },
      image: { count: 0, totalEng: 0 },
      video: { count: 0, totalEng: 0 },
      carousel: { count: 0, totalEng: 0 }
    };
    const platformPostCounts = {};

    posts.forEach(post => {
      const lowerText = post.text.toLowerCase();
      const eng = post.engagement.likes + post.engagement.comments + post.engagement.shares;

      // Count tone hits
      Object.keys(toneKeywords).forEach(tone => {
        toneKeywords[tone].forEach(word => {
          if (lowerText.includes(word)) {
            toneCounts[tone]++;
          }
        });
      });

      // Count topics
      (post.topics || []).forEach(top => {
        topicCounts[top] = (topicCounts[top] || 0) + 1;
      });

      // Track hashtags engagement
      (post.hashtags || []).forEach(tag => {
        if (!hashtagEngagement[tag]) {
          hashtagEngagement[tag] = { count: 0, totalEng: 0 };
        }
        hashtagEngagement[tag].count++;
        hashtagEngagement[tag].totalEng += eng;
      });

      // Track format performance
      const fmt = post.format || 'text';
      if (formatEngagement[fmt]) {
        formatEngagement[fmt].count++;
        formatEngagement[fmt].totalEng += eng;
      }

      // Track platform cadence
      platformPostCounts[post.platform] = (platformPostCounts[post.platform] || 0) + 1;
    });

    // Normalize tone scores (0 - 100)
    const maxTone = Math.max(...Object.values(toneCounts), 1);
    const toneScores = {};
    Object.keys(toneCounts).forEach(t => {
      toneScores[t] = Math.min(100, Math.round((toneCounts[t] / maxTone) * 85) + 15);
    });

    // Top 8 Topics
    const topTopics = Object.keys(topicCounts)
      .map(k => ({ topic: k, count: topicCounts[k] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Top 10 Hashtags by average engagement
    const topHashtags = Object.keys(hashtagEngagement)
      .map(tag => ({
        tag,
        avgEng: Math.round(hashtagEngagement[tag].totalEng / hashtagEngagement[tag].count),
        count: hashtagEngagement[tag].count
      }))
      .sort((a, b) => b.avgEng - a.avgEng)
      .slice(0, 10);

    // Format Performance (average engagement per format)
    const formatStats = Object.keys(formatEngagement).map(fmt => ({
      format: fmt,
      avgEng: formatEngagement[fmt].count > 0 ? Math.round(formatEngagement[fmt].totalEng / formatEngagement[fmt].count) : 0
    }));

    // Posting Cadence (average posts per week per platform over 2 years = 104 weeks)
    const cadence = {};
    Object.keys(PLATFORMS).forEach(pKey => {
      const pCount = platformPostCounts[pKey] || 0;
      cadence[pKey] = (pCount / 104).toFixed(1);
    });

    return {
      toneScores,
      topTopics,
      topHashtags,
      formatStats,
      cadence
    };
  }

  /**
   * Generates AI-assisted content suggestions based on high-performing brand patterns
   */
  function generateSuggestions(count = 6) {
    const profile = state.contentIntel.brandProfile || analyzeBrandProfile();
    const suggestions = [];
    const topicsList = profile.topTopics.map(t => t.topic);
    const platformKeys = Object.keys(PLATFORMS);

    // Compute top 20% engagement benchmark
    const published = state.posts.filter(p => p.status === 'published');
    const sortedEng = published.map(p => p.engagement.likes + p.engagement.comments + p.engagement.shares).sort((a, b) => b - a);
    const top20Threshold = sortedEng[Math.floor(sortedEng.length * 0.2)] || 150;

    for (let i = 0; i < count; i++) {
      const topic = pickRandom(topicsList.length ? topicsList : TOPICS);
      const template = pickRandom(CONTENT_TEMPLATES[topic] || CONTENT_TEMPLATES.product);
      const text = fillTemplate(template);
      const platform = pickRandom(platformKeys);
      const format = pickRandom(['carousel', 'image', 'video', 'text']);

      // Predicted engagement: top 20% benchmark * (0.85 - 1.25 random factor)
      const predictedEng = Math.round(top20Threshold * (0.85 + Math.random() * 0.4));

      suggestions.push({
        id: generateId(),
        topic,
        platform,
        format,
        text,
        predictedEngagement: predictedEng
      });
    }

    return suggestions;
  }

  /**
   * Renders the Content Intelligence View
   */
  function renderContentIntel(preferredTab = null) {
    // 1. Initialize Content Intelligence studio tabs & navigation
    initContentIntelTabs();

    const scannerContainer = $('#ci-scanner') || $('#intel-scanner-container') || $('#scanner-ui');
    const resultsContainer = $('#ci-brand-profile') || $('#intel-results-container') || $('#intel-results');

    // 2. Setup Brand Resonance tab state (scanner or results)
    if (!state.contentIntel.scanned) {
      if (scannerContainer) scannerContainer.style.display = 'block';
      if (resultsContainer) resultsContainer.style.display = 'none';

      const scanBtn = $('#btn-scan-profiles');
      if (scanBtn) {
        scanBtn.onclick = runBrandProfileScan;
      }
    } else {
      if (scannerContainer) scannerContainer.style.display = 'none';
      if (resultsContainer) resultsContainer.style.display = 'block';

      const profile = state.contentIntel.brandProfile || analyzeBrandProfile();
      state.contentIntel.brandProfile = profile;

      renderToneRadarChart(profile.toneScores);
      renderTopicCloud(profile.topTopics);
      renderHashtagStrategy(profile.topHashtags);
      renderFormatPerformanceChart(profile.formatStats);
      renderPostingCadence(profile.cadence);
    }

    // 3. Render Suggestions List for AI Ideas tab
    if (!state.contentIntel.suggestions.length) {
      state.contentIntel.suggestions = generateSuggestions(6);
    }
    renderSuggestionsList();

    // 4. Activate preferred studio tab (or default to current/script tab)
    if (preferredTab) {
      switchContentIntelTab(preferredTab);
    } else {
      const activeTabBtn = $('.ci-tab-btn.active');
      const currentTabKey = activeTabBtn ? activeTabBtn.getAttribute('data-ci-tab') : 'script';
      switchContentIntelTab(currentTabKey);
    }
  }

  /**
   * Simulates animated 3-second profile scanning
   */
  function runBrandProfileScan() {
    if (state.contentIntel.scanning) return;
    state.contentIntel.scanning = true;

    const progressBar = $('#scan-progress-bar') || $('[data-scan-progress]');
    const progressText = $('#scan-progress-text') || $('[data-scan-text]');
    const scanBtn = $('#btn-scan-profiles');

    if (scanBtn) {
      scanBtn.disabled = true;
      scanBtn.classList.add('opacity-50', 'cursor-not-allowed');
    }

    let progress = 0;
    const intervalTime = 50;
    const step = 100 / (3000 / intervalTime);

    const statusMessages = [
      'Scanning 550+ historical publications...',
      'Evaluating cross-platform engagement curves...',
      'Extracting brand voice tone markers...',
      'Synthesizing AI content recommendations...'
    ];

    const timer = setInterval(() => {
      progress += step;
      const currentPct = Math.min(100, Math.round(progress));

      if (progressBar) {
        progressBar.style.width = `${currentPct}%`;
      }
      if (progressText) {
        const msgIdx = Math.min(statusMessages.length - 1, Math.floor((currentPct / 100) * statusMessages.length));
        progressText.textContent = `${statusMessages[msgIdx]} (${currentPct}%)`;
      }

      if (progress >= 100) {
        clearInterval(timer);
        state.contentIntel.scanning = false;
        state.contentIntel.scanned = true;
        state.contentIntel.brandProfile = analyzeBrandProfile();
        state.contentIntel.suggestions = generateSuggestions(6);
        storage.set(STORAGE_KEYS.BRAND_PROFILE, state.contentIntel.brandProfile);
        showToast('Brand intelligence analysis completed successfully!', 'success');
        renderContentIntel();
      }
    }, intervalTime);
  }

  /**
   * Chart: Tone Radar Chart (5 Axes: Formal, Casual, Witty, Inspirational, Educational)
   */
  function renderToneRadarChart(toneScores) {
    const canvas = $('#chart-tone') || $('canvas[data-chart="tone"]');
    if (!canvas) return;

    destroyChart('toneRadar');

    const labels = ['Formal', 'Casual', 'Witty', 'Inspirational', 'Educational'];
    const dataValues = [
      toneScores.formal || 50,
      toneScores.casual || 60,
      toneScores.witty || 45,
      toneScores.inspirational || 70,
      toneScores.educational || 80
    ];

    const ctx = canvas.getContext('2d');
    chartRegistry.toneRadar = new Chart(ctx, {
      type: 'radar',
      data: {
        labels,
        datasets: [{
          label: 'Brand Tone Voice',
          data: dataValues,
          backgroundColor: 'rgba(59, 130, 246, 0.25)',
          borderColor: '#3b82f6',
          borderWidth: 2,
          pointBackgroundColor: '#3b82f6',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#3b82f6'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            angleLines: { color: 'rgba(255, 255, 255, 0.08)' },
            grid: { color: 'rgba(255, 255, 255, 0.08)' },
            pointLabels: {
              color: '#cbd5e1',
              font: { size: 12, weight: '500' }
            },
            ticks: {
              display: false,
              min: 0,
              max: 100
            }
          }
        }
      }
    });
  }

  /**
   * Interactive Topic Cloud
   */
  function renderTopicCloud(topTopics) {
    const container = $('#topic-cloud') || $('[data-topic-cloud]');
    if (!container) return;

    const maxCount = Math.max(...topTopics.map(t => t.count), 1);

    const html = topTopics.map(item => {
      // Scale font size dynamically between 0.75rem and 1.25rem
      const sizeRem = 0.75 + ((item.count / maxCount) * 0.55);
      return `
        <span class="topic-tag inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all cursor-pointer m-1 border border-slate-700/60"
              style="font-size: ${sizeRem.toFixed(2)}rem"
              title="${item.count} publications">
          #${item.topic}
          <span class="text-[10px] text-slate-400 bg-slate-900/60 px-1.5 py-0.2 rounded-full font-mono">${item.count}</span>
        </span>
      `;
    }).join('');

    container.innerHTML = html;
  }

  /**
   * Hashtag Strategy Progress Bars
   */
  function renderHashtagStrategy(topHashtags) {
    const container = $('#hashtag-strategy') || $('#hashtags-list') || $('[data-hashtag-strategy]');
    if (!container) return;

    const maxEng = Math.max(...topHashtags.map(h => h.avgEng), 1);

    const html = topHashtags.map(h => {
      const pct = Math.round((h.avgEng / maxEng) * 100);
      return `
        <div class="hashtag-row mb-3">
          <div class="flex items-center justify-between text-xs mb-1">
            <span class="font-medium text-slate-200">${escapeHtml(h.tag)}</span>
            <span class="text-slate-400">${formatNumber(h.avgEng)} avg eng</span>
          </div>
          <div class="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div class="h-full rounded-full bg-gradient-to-r from-blue-500 to-teal-400 transition-all duration-500" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
  }

  /**
   * Format Performance Horizontal Bar Chart
   */
  function renderFormatPerformanceChart(formatStats) {
    const canvas = $('#chart-formats') || $('canvas[data-chart="formats"]');
    if (!canvas) return;

    destroyChart('formatBar');

    const labels = formatStats.map(f => f.format.toUpperCase());
    const dataValues = formatStats.map(f => f.avgEng);

    const ctx = canvas.getContext('2d');
    chartRegistry.formatBar = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Avg Engagement',
          data: dataValues,
          backgroundColor: ['#3b82f6', '#8b5cf6', '#14b8a6', '#f59e0b'],
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { callback: v => formatNumber(v) }
          },
          y: { grid: { display: false } }
        }
      }
    });
  }

  /**
   * Posting Cadence indicators
   */
  function renderPostingCadence(cadence) {
    const container = $('#posting-cadence') || $('[data-posting-cadence]');
    if (!container) return;

    const html = Object.keys(PLATFORMS).map(pKey => {
      const pConfig = PLATFORMS[pKey];
      const val = cadence[pKey] || '0.0';
      return `
        <div class="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${pConfig.color}"></span>
            <span class="text-xs font-medium text-slate-300">${pConfig.name}</span>
          </div>
          <span class="text-sm font-bold text-white font-mono">${val} <span class="text-[11px] font-normal text-slate-400">posts/wk</span></span>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
  }

  /**
   * Renders Content Suggestions cards with "Use This Post" and "Regenerate" actions
   */
  function renderSuggestionsList() {
    const container = $('#suggestions-list') || $('[data-suggestions-list]');
    if (!container) return;

    const suggestions = state.contentIntel.suggestions;

    const html = suggestions.map((sug, index) => {
      const pConfig = PLATFORMS[sug.platform] || PLATFORMS.twitter;
      return `
        <div class="suggestion-card p-5 rounded-2xl bg-slate-900 border border-slate-700/80 hover:border-blue-500/50 transition-all flex flex-col justify-between mb-4">
          <div>
            <div class="flex items-center justify-between mb-3">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium" style="background-color: ${pConfig.bgLight}; color: ${pConfig.color}">
                <i data-lucide="${pConfig.icon}" class="w-3.5 h-3.5"></i>
                ${pConfig.name}
              </span>
              <span class="text-xs px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-semibold flex items-center gap-1">
                <i data-lucide="trending-up" class="w-3 h-3"></i>
                ~${formatNumber(sug.predictedEngagement)} reach
              </span>
            </div>
            <div class="flex items-center gap-2 mb-2">
              <span class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">#${sug.topic}</span>
              <span class="text-[11px] text-slate-500">•</span>
              <span class="text-[11px] text-slate-400 capitalize">${sug.format} format</span>
            </div>
            <p class="text-sm text-slate-200 leading-relaxed">${escapeHtml(sug.text)}</p>
          </div>
          <div class="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-slate-800">
            <button class="btn-regen-single text-xs text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1"
                    data-sug-index="${index}">
              <i data-lucide="refresh-cw" class="w-3 h-3"></i>
              Regenerate
            </button>
            <button class="btn-use-suggestion text-xs bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                    data-sug-index="${index}">
              <i data-lucide="send" class="w-3 h-3"></i>
              Use This Post
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;

    // Attach button listeners
    $$('.btn-use-suggestion', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-sug-index'), 10);
        const suggestion = state.contentIntel.suggestions[idx];
        if (!suggestion) return;

        navigateTo('composer');
        const txt = $('#compose-text');
        if (txt) {
          txt.value = suggestion.text;
          updateCharCounter(txt.value, false);
        }
        if (suggestion.platform) {
          state.selectedPlatforms = [suggestion.platform];
          renderComposer();
        }
        showToast('Suggestion loaded into Composer!', 'success');
      });
    });

    $$('.btn-regen-single', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-sug-index'), 10);
        const [freshOne] = generateSuggestions(1);
        if (freshOne) {
          state.contentIntel.suggestions[idx] = freshOne;
          renderSuggestionsList();
          showToast('Regenerated post suggestion!', 'info');
        }
      });
    });

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /* ==========================================================================
     SECTION 12B: CONTENT INTELLIGENCE STUDIOS
     — Video Script Generator, Algorithmic Captions, Tab Navigation
     ========================================================================== */

  /**
   * Generates a structured scene-by-scene video script from an idea
   * @param {string} idea      - The raw content idea / topic
   * @param {string} platform  - Target platform key (tiktok | instagram | youtube | linkedin | twitter)
   * @param {string} duration  - Target duration bucket ('15-30s' | '30-60s' | '60-90s')
   * @param {string} goal      - Algorithmic optimisation goal (watch_time | comments | shares | clicks)
   * @returns {object}         - { scenes[], audioGuidance, platform, duration, goal }
   */
  // The studio's <select> values are short/medium/long and retention; older callers pass
  // '15-30s' / '30-60s' and 'watch_time'. Normalise both so the options actually take effect.
  const SCRIPT_DURATIONS = {
    short: '15-30s', '15-30s': '15-30s',
    medium: '30-60s', '30-60s': '30-60s',
    long: '60-90s', '60-90s': '60-90s'
  };
  const SCRIPT_TARGET_SECONDS = { '15-30s': [15, 30], '30-60s': [30, 60], '60-90s': [60, 90] };
  const SCRIPT_GOALS = { retention: 'watch_time', watch_time: 'watch_time', comments: 'comments', shares: 'shares', clicks: 'clicks' };

  function generateVideoScript(idea, platform, durationInput, goalInput) {
    const duration = SCRIPT_DURATIONS[durationInput] || '30-60s';
    const goal = SCRIPT_GOALS[goalInput] || 'watch_time';
    const cleanIdea = (idea || '').trim() || 'Your topic here';

    const platformHooks = {
      tiktok: { hook: 'Start mid-action — no intro allowed', pacing: 'Cut every 1–2 s, trending sound, on-screen text', cta: 'Comment your answer below 👇 & follow for Part 2' },
      instagram: { hook: 'Bold visual or text overlay in first 1 s', pacing: 'B-roll montage, caption-first storytelling', cta: 'Save this for later 🔖 and tag someone who needs this' },
      youtube: { hook: 'State the payoff in first 5 s', pacing: 'Value-dense, pattern interrupt every 30 s', cta: 'Subscribe + ring the bell so you don\'t miss Part 2' },
      linkedin: { hook: 'Controversial statement or bold claim', pacing: 'Talking head, dwell-time pauses, data overlays', cta: 'Drop your take in the comments ↓ — repost if valuable' },
      twitter: { hook: 'Hard stat or polarising question on screen', pacing: 'Text-driven, quick cuts, loopable end', cta: 'RT to share the signal 🔁 — reply with your experience' }
    };

    const goalModifiers = {
      watch_time: 'Open loop early, deliver core value at 70%, save a "secret" for the final 10%.',
      comments: 'Ask a direct question mid-video AND at the end. Use "Comment X if you agree."',
      shares: 'Lead with a universal pain point, end with a shareable stat or graphic slide.',
      clicks: 'Name your offer/resource in scene 1 and repeat CTA in scene 3 and scene 5.'
    };

    const pInfo = platformHooks[platform] || platformHooks.tiktok;
    const goalNote = goalModifiers[goal] || goalModifiers.watch_time;

    // Duration → scene count (short skips the proof scene; long adds an objection/FAQ scene)
    const sceneCount = duration === '15-30s' ? 4 : duration === '30-60s' ? 5 : 6;

    const ideaUC = cleanIdea.charAt(0).toUpperCase() + cleanIdea.slice(1);

    const scenes = [
      {
        id: '01',
        title: '3-Second Pattern Interrupt Hook',
        visual: `Bold on-screen text: "${ideaUC}" — contrasting background, zoom-in`,
        dialogue: `"${ideaUC}... most people get this completely wrong."`,
        ost: `"${ideaUC.toUpperCase()}" • Flash-cut to presenter face`,
        note: pInfo.hook
      },
      {
        id: '02',
        title: 'Agitate Problem & Algorithm Friction',
        visual: 'Quick B-roll: frustrated person, error screen, or pain-point visual',
        dialogue: `"Here's what happens when you ignore ${cleanIdea}... [insert relatable consequence]"`,
        ost: 'Stats / misconception text overlay • Rising tension music',
        note: goalNote
      },
      {
        id: '03',
        title: 'Core Framework & Secret Weapon',
        visual: 'Split-screen: wrong way vs your way • Animated bullet points',
        dialogue: `"The fix is a 3-step system: [Step 1 around ${cleanIdea}] → [Step 2] → [Step 3]"`,
        ost: 'Bold numbered list overlay (1, 2, 3) • Upbeat shift in music',
        note: 'Deliver the core value here — this is the most rewatchable segment.'
      }
    ];

    if (sceneCount >= 5) {
      scenes.push({
        id: '04',
        title: 'Actionable Proof / Example',
        visual: 'Screen recording, before/after, or real example clip',
        dialogue: `"Here's a real example — [specific use of ${cleanIdea}] got us [result]. Here's exactly how:"`,
        ost: 'Result numbers animated on screen • Confident, conversational tone',
        note: 'Concrete evidence raises watch-time and credibility simultaneously.'
      });
    }

    if (sceneCount >= 6) {
      scenes.push({
        id: '05',
        title: 'Objection Handling / Quick FAQ',
        visual: 'Presenter to camera • On-screen "But what about…?" question cards',
        dialogue: `"You might be thinking: does ${cleanIdea} really work for smaller teams? Here's the honest answer: [address the #1 objection]."`,
        ost: 'Objection text card → answer reveal • Calm, confident tone',
        note: 'Answering the top objection keeps sceptical viewers watching through the deep dive.'
      });
    }

    scenes.push({
      id: String(sceneCount).padStart(2, '0'),
      title: 'Algorithmic CTA & Loop Ending',
      visual: 'Loop back to opening visual (creates re-watch loop on TikTok / Reels)',
      dialogue: pInfo.cta,
      ost: 'Text CTA pinned on screen for final 2 s • Hook sound fades out',
      note: `Platform CTA for ${(PLATFORMS[platform] || { name: platform }).name}: ${pInfo.cta}`
    });

    // Audio & pacing guidance
    const bpm = duration === '15-30s' ? '128–140 BPM' : duration === '30-60s' ? '110–128 BPM' : '100–115 BPM';
    const cutFreq = duration === '15-30s' ? 'Cut every 1–2 s' : duration === '30-60s' ? 'Cut every 2–4 s' : 'Cut every 3–5 s';
    const sfx = platform === 'tiktok' || platform === 'instagram'
      ? 'Use trending audio from platform library for discoverability boost.'
      : 'Use royalty-free background track; spoken dialogue must be clear at 0 dB.';

    return {
      idea: cleanIdea,
      platform,
      duration,
      goal,
      targetSeconds: SCRIPT_TARGET_SECONDS[duration],
      scenes,
      audioGuidance: { bpm, cutFreq, sfx, goalNote }
    };
  }

  /**
   * Switches active Content Intelligence studio tab and synchronizes UI & sidebar states
   */
  function switchContentIntelTab(tabKey) {
    if (!tabKey) return;

    $$('.ci-tab-btn[data-ci-tab]').forEach(btn => {
      const match = (btn.getAttribute('data-ci-tab') === tabKey);
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });

    $$('.ci-tab-panel').forEach(panel => {
      const panelKey = panel.getAttribute('data-ci-panel') || panel.id.replace('ci-tab-panel-', '');
      const match = (panelKey === tabKey);
      panel.classList.toggle('active', match);
      if (match) {
        panel.removeAttribute('hidden');
        panel.style.display = 'block';
      } else {
        panel.setAttribute('hidden', '');
        panel.style.display = 'none';
      }
    });

    // Synchronize sidebar active nav item highlight
    $$('.nav-item').forEach(nav => {
      const navTab = nav.getAttribute('data-ci-tab');
      if (navTab) {
        nav.classList.toggle('active', navTab === tabKey);
      } else if (nav.getAttribute('data-view') === 'contentIntel') {
        nav.classList.toggle('active', tabKey === 'ideas' || tabKey === 'brand');
      }
    });

    if (tabKey === 'script') renderScriptStudio();
    if (tabKey === 'captions') renderAlgorithmicCaptions();

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /**
   * Renders the Video Script Studio panel (called when Content Intel tab is active)
   */
  function renderScriptStudio() {
    const scenesList = $('#script-scenes-list');
    const audioBox = $('#script-audio-guidance') || $('[data-script-audio]');

    // Wire up Generate button
    const btnGenerate = $('#btn-generate-video-script');
    if (btnGenerate && !btnGenerate._spWired) {
      btnGenerate._spWired = true;
      btnGenerate.addEventListener('click', () => {
        const idea = ($('#script-input-idea') || $('#script-idea-input') || { value: '' }).value;
        const activeChip = $('.platform-chip-btn[data-script-platform].active');
        const platform = activeChip ? activeChip.getAttribute('data-script-platform') : (($('#script-platform-select') || { value: 'tiktok' }).value);
        const duration = ($('#script-target-duration') || $('#script-duration-select') || { value: '30-60s' }).value;
        const goal = ($('#script-algo-goal') || $('#script-goal-select') || { value: 'watch_time' }).value;

        if (!idea.trim()) {
          showToast('Please enter a content idea first.', 'warning');
          return;
        }

        const result = generateVideoScript(idea, platform, duration, goal);
        state.scriptStudio = state.scriptStudio || {};
        state.scriptStudio.lastResult = result;
        _paintScriptOutput(result, scenesList, audioBox);
        showToast('Script generated!', 'success');
      });
    }

    // Wire quick-prompt chips
    $$('.quick-prompt-chip').forEach(chip => {
      if (chip._spWired) return;
      chip._spWired = true;
      chip.addEventListener('click', () => {
        const inp = $('#script-input-idea') || $('#script-idea-input');
        const promptText = chip.getAttribute('data-prompt') || chip.textContent.trim();
        if (inp) { inp.value = promptText; inp.focus(); }
      });
    });

    // Wire platform chip buttons in script studio
    $$('.platform-chip-btn[data-script-platform]').forEach(btn => {
      if (btn._spWired) return;
      btn._spWired = true;
      btn.addEventListener('click', () => {
        $$('.platform-chip-btn[data-script-platform]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const sel = $('#script-platform-select');
        if (sel) sel.value = btn.getAttribute('data-script-platform');
      });
    });

    // Wire Copy Script button
    const btnCopyScript = $('#btn-copy-script');
    if (btnCopyScript && !btnCopyScript._spWired) {
      btnCopyScript._spWired = true;
      btnCopyScript.addEventListener('click', () => {
        const result = state.scriptStudio && state.scriptStudio.lastResult;
        if (!result) { showToast('Generate a script first.', 'warning'); return; }
        const text = result.scenes.map(s =>
          `[Scene ${s.id}] ${s.title}\nVisual: ${s.visual}\nDialogue: ${s.dialogue}\nOST: ${s.ost}`
        ).join('\n\n');
        navigator.clipboard && navigator.clipboard.writeText(text).then(() => showToast('Script copied!', 'success'));
      });
    }

    // Wire Send to Composer button
    const btnSendComposer = $('#btn-send-script-composer') || $('#btn-script-to-composer');
    if (btnSendComposer && !btnSendComposer._spWired) {
      btnSendComposer._spWired = true;
      btnSendComposer.addEventListener('click', () => {
        const result = state.scriptStudio && state.scriptStudio.lastResult;
        if (!result) { showToast('Generate a script first.', 'warning'); return; }
        const hookText = result.scenes && result.scenes[0] ? result.scenes[0].dialogue : '';
        openComposeModal({
          text: hookText,
          platform: result.platform
        });
        showToast('Script hook loaded into Composer!', 'success');
      });
    }

    // Wire Schedule on Calendar button
    const btnSchedule = $('#btn-schedule-script');
    if (btnSchedule && !btnSchedule._spWired) {
      btnSchedule._spWired = true;
      btnSchedule.addEventListener('click', () => {
        const result = state.scriptStudio && state.scriptStudio.lastResult;
        if (!result) { showToast('Generate a script first.', 'warning'); return; }
        navigateTo('calendar');
        showToast('Video script ready to place on Calendar!', 'info');
      });
    }

    // Pre-populate with default script if none yet generated so user sees full experience immediately
    if (!state.scriptStudio || !state.scriptStudio.lastResult) {
      const defaultIdea = ($('#script-input-idea') || $('#script-idea-input') || { value: 'How our 4-person team scaled system uptime to 99.99%' }).value || 'How our 4-person team scaled system uptime to 99.99%';
      const defaultResult = generateVideoScript(defaultIdea, 'tiktok', '30-60s', 'watch_time');
      state.scriptStudio = { lastResult: defaultResult };
    }

    // Paint current script
    if (scenesList && state.scriptStudio && state.scriptStudio.lastResult) {
      _paintScriptOutput(state.scriptStudio.lastResult, scenesList, audioBox);
    }
  }

  /**
   * Internal helper: paints generated script into the DOM
   */
  // Stats computed from the generated script (these badges used to be fixed text in the HTML).
  // Spoken length is estimated at ~150 words per minute (2.5 words/s), a typical on-camera pace.
  function _paintScriptStats(result) {
    const spoken = (result.scenes || []).map(s => String(s.dialogue || '').replace(/[“”"]/g, '')).join(' ');
    const words = (spoken.match(/[\p{L}\p{N}'’-]+/gu) || []).length;
    const seconds = Math.max(1, Math.round(words / 2.5));
    const [minS, maxS] = result.targetSeconds || [30, 60];
    const durEl = $('#script-est-duration');
    const wordsEl = $('#script-word-count');
    const fitEl = $('#script-retention-score');
    if (durEl) durEl.textContent = `~${seconds}s spoken`;
    if (wordsEl) wordsEl.textContent = `${words} words`;
    if (fitEl) {
      fitEl.textContent = seconds > maxS
        ? `⚠ Over the ${minS}–${maxS}s target. Trim dialogue`
        : seconds < minS
          ? `ℹ Under ${minS}s. Room to expand the [placeholders]`
          : `✓ Fits the ${minS}–${maxS}s target`;
    }
  }

  function _paintScriptOutput(result, scenesList, audioBox) {
    if (!scenesList) return;
    _paintScriptStats(result);

    scenesList.innerHTML = result.scenes.map(scene => `
      <div class="script-scene-card">
        <div class="scene-header">
          <span class="scene-num">Scene ${scene.id}</span>
          <span class="scene-title-text">${escapeHtml(scene.title)}</span>
        </div>
        <div class="scene-visual-text"><strong>🎬 Visual:</strong> ${escapeHtml(scene.visual)}</div>
        <div class="scene-dialogue-text"><strong>🎙 Dialogue:</strong> ${escapeHtml(scene.dialogue)}</div>
        <div class="scene-ost-text"><strong>📝 OST / Text:</strong> ${escapeHtml(scene.ost)}</div>
        ${scene.note ? `<div class="scene-algo-note">💡 ${escapeHtml(scene.note)}</div>` : ''}
      </div>
    `).join('');

    if (audioBox) {
      audioBox.innerHTML = `
        <div class="audio-guidance-row"><span class="audio-label">🎵 Target BPM</span><span class="audio-val">${escapeHtml(result.audioGuidance.bpm)}</span></div>
        <div class="audio-guidance-row"><span class="audio-label">✂️ Cut Frequency</span><span class="audio-val">${escapeHtml(result.audioGuidance.cutFreq)}</span></div>
        <div class="audio-guidance-row"><span class="audio-label">🔊 Sound / SFX</span><span class="audio-val">${escapeHtml(result.audioGuidance.sfx)}</span></div>
        <div class="audio-guidance-row"><span class="audio-label">🎯 Goal Note</span><span class="audio-val">${escapeHtml(result.audioGuidance.goalNote)}</span></div>
      `;
    }

    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  /**
   * Generates 5 algorithmic captions per platform, grounded in state.posts benchmarks
   * @param {string} topic  - Caption topic / post idea
   * @param {string} tone   - Tone hint ('inspiring' | 'educational' | 'bold' | 'conversational')
   * @returns {object}  { captionsByPlatform: { [platformKey]: CaptionCard[] }, benchmarks }
   */
  // ---- Caption helpers ------------------------------------------------------
  // Character limits per platform (the full copied post: caption + hashtags).
  const CAPTION_LIMITS = { twitter: 280, threads: 500, bluesky: 300, instagram: 2200, tiktok: 2200, linkedin: 3000, facebook: 5000, youtube: 5000 };

  // X counts emoji (and most non-Latin symbols) as 2 characters; approximate that conservatively.
  function captionLength(text, platform) {
    const chars = Array.from(String(text));
    if (platform !== 'twitter') return chars.length;
    return chars.reduce((n, ch) => n + (/\p{Extended_Pictographic}/u.test(ch) ? 2 : 1), 0);
  }

  // Valid hashtag from free text: letters/digits only, CamelCase words, max 30 chars.
  // "AI & ML: what's next?" -> "#AiMlWhatsNext". Returns '' if nothing usable is left.
  function topicHashtag(topic, lower = false) {
    const words = String(topic || '').normalize('NFKD').replace(/['’]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    let tag = words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('').slice(0, 30);
    if (lower) tag = tag.toLowerCase();
    return tag && !/^\d+$/.test(tag) ? `#${tag}` : '';
  }

  // Tone styles. The base templates are written conversationally; other tones reshape them.
  const stripEmoji = (s) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/[ \t]+\n/g, '\n').replace(/[ \t]{2,}/g, ' ').trim();
  function applyCaptionTone(text, tone, topic) {
    const paragraphs = text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
    switch (tone) {
      case 'authoritative': {
        const body = stripEmoji(text).replace(/!+/g, '.').replace(/\.{2,}/g, '.');
        return `${topic}: what the evidence shows.\n\n${body}`;
      }
      case 'punchy': {
        // Hook + call to action only: short, fast, skimmable.
        if (paragraphs.length <= 2) return paragraphs.join('\n\n');
        return `${paragraphs[0]}\n\n${paragraphs[paragraphs.length - 1]}`;
      }
      case 'educational':
        return `📚 Quick lesson on ${topic}:\n\n${text}\n\nKey takeaway: build a repeatable process, measure it, and improve one step at a time. Save this as a reference.`;
      case 'conversational':
      default:
        return text;
    }
  }

  // Keep the full copied post (caption + hashtags) within the platform limit:
  // drop hashtags first, then shorten the caption at a word boundary.
  function fitCaptionToLimit(cap, platform) {
    const limit = CAPTION_LIMITS[platform];
    if (!limit) return cap;
    const full = () => cap.text + (cap.hashtags.length ? '\n\n' + cap.hashtags.join(' ') : '');
    while (cap.hashtags.length && captionLength(full(), platform) > limit) cap.hashtags.pop();
    if (captionLength(full(), platform) > limit) {
      let t = cap.text;
      while (t.length && captionLength(t + '…', platform) > limit) t = t.slice(0, t.lastIndexOf(' ') > 0 ? t.lastIndexOf(' ') : t.length - 1);
      cap.text = t.replace(/[\s,;:.-]+$/, '') + '…';
    }
    cap.charCount = captionLength(full(), platform);
    cap.charLimit = limit;
    return cap;
  }

  function generateAlgorithmicCaptions(topic, tone) {
    // Long topics are trimmed at a word boundary so captions stay readable and within limits.
    let cleanTopic = (topic || '').replace(/\s+/g, ' ').trim() || 'your brand story';
    if (cleanTopic.length > 80) cleanTopic = cleanTopic.slice(0, 80).replace(/\s+\S*$/, '');
    const year = new Date().getFullYear();
    const topicTag = topicHashtag(cleanTopic);
    const topicTagLower = topicHashtag(cleanTopic, true);

    // Derive benchmark data from state.posts
    const published = state.posts.filter(p => p.status === 'published');
    const topPost = published.reduce((best, p) => {
      const eng = (p.engagement || {}).likes + (p.engagement || {}).comments + (p.engagement || {}).shares;
      return eng > ((best.engagement || {}).likes + (best.engagement || {}).comments + (best.engagement || {}).shares) ? p : best;
    }, published[0] || { engagement: { likes: 0, comments: 0, shares: 0 } });
    const topEng = topPost ? ((topPost.engagement.likes || 0) + (topPost.engagement.comments || 0) + (topPost.engagement.shares || 0)) : 500;

    const captionsByPlatform = {};

    // ---- Twitter/X ----
    captionsByPlatform.twitter = [
      {
        text: `Most people sleep on ${cleanTopic}.\n\nHere's what actually moves the needle:\n\n1. Focus on the signal, not the noise\n2. Ship your insight, not your doubt\n3. Consistency compounds\n\nWhat's your take? 👇`,
        algoMatch: 94,
        algoNote: 'Hook ≤80 chars, numbered list, closing question → maximises thread replies',
        hashtags: ['#GrowthMindset', topicTag]
      },
      {
        text: `Unpopular opinion about ${cleanTopic}:\n\nThe barrier isn't strategy.\nIt's your willingness to start.\n\nThread 🧵👇`,
        algoMatch: 89,
        algoNote: 'Thread starter + opinion hook drives quote-tweet & reply velocity',
        hashtags: ['#Thread', '#Mindset']
      },
      {
        text: `${cleanTopic} in ${year}:\n\n❌ What doesn't work anymore\n✅ What actually does\n\nSave this. You'll thank me later. 🔖`,
        algoMatch: 86,
        algoNote: 'Save prompt lifts bookmark rate; bookmark signals boost impressions',
        hashtags: [topicTag, '#Tips']
      }
    ];

    // ---- Instagram ----
    captionsByPlatform.instagram = [
      {
        text: `Stop scrolling. This is for you. 🛑\n\n${cleanTopic} changed how I see everything.\n\nHere's the truth nobody tells you:\n\n📌 It's simpler than you think.\n📌 Consistency beats talent.\n📌 Community is your unfair advantage.\n\nSave this for the days you need a reminder. 💾\n\n👇 Drop a 🔥 if this resonates.`,
        algoMatch: 97,
        algoNote: 'Pattern-interrupt opener before fold, carousel save prompt, emoji engagement trigger → Saves + Comments',
        hashtags: ['#Motivation', topicTag, '#ContentCreator', '#Growth']
      },
      {
        text: `The day I understood ${cleanTopic} was the day everything shifted.\n\nI used to think it was luck.\n\nTurns out it was a system.\n\nSwipe → to see the full framework. ➡️`,
        algoMatch: 91,
        algoNote: 'Carousel swipe prompt keeps dwell time high, boosting Reel/Carousel reach',
        hashtags: [topicTag, '#Reels', '#Learn']
      }
    ];

    // ---- TikTok ----
    captionsByPlatform.tiktok = [
      {
        text: `The secret about ${cleanTopic} that nobody talks about 👀 #fyp`,
        algoMatch: 98,
        algoNote: 'Short keyword-dense caption with #fyp → TikTok SEO & For You feed discoverability',
        hashtags: ['#fyp', '#foryou', topicTagLower, '#viral']
      },
      {
        text: `POV: you finally understand ${cleanTopic} 💡 comment "YES" if you needed this`,
        algoMatch: 95,
        algoNote: 'POV format + comment prompt → skyrockets comment velocity (key TikTok signal)',
        hashtags: ['#pov', '#learnontiktok', '#tiktoklearning']
      },
      {
        text: `Things I wish someone told me about ${cleanTopic} sooner 😭 save this`,
        algoMatch: 90,
        algoNote: 'Relatable regret hook + save prompt → watch-time & saves signal',
        hashtags: ['#fyp', '#tips', topicTagLower]
      }
    ];

    // ---- LinkedIn ----
    captionsByPlatform.linkedin = [
      {
        text: `I spent 90 days studying ${cleanTopic}.\n\nHere's what the data actually showed:\n\n.\n.\n.\n\nMost people focus on the wrong metric entirely.\n\nThe real signal is consistency of iteration — not volume.\n\nHere's the 3-part framework that changed my approach:\n\n1️⃣ Measure what matters (not what's easy)\n2️⃣ Iterate on the 20% that drives 80% of results\n3️⃣ Document everything — your biggest asset is your learning log\n\nWhat's your experience? Agree or disagree? ↓`,
        algoMatch: 96,
        algoNote: 'Dwell-time line breaks, B2B data framing, debate question → comment velocity & shares',
        hashtags: ['#Leadership', topicTag, '#B2B', '#Growth']
      },
      {
        text: `Controversial take on ${cleanTopic}:\n\nThe companies winning in ${year} aren't the ones with the best tools.\n\nThey're the ones with the clearest thinking.\n\nAgree?\n\n♻️ Repost if this adds value to your network.`,
        algoMatch: 88,
        algoNote: 'Thought-leadership debate structure drives comments + reposts (LinkedIn\'s top signals)',
        hashtags: ['#Strategy', '#Innovation', topicTag]
      }
    ];

    // ---- Facebook ----
    captionsByPlatform.facebook = [
      {
        text: `Let's talk about ${cleanTopic} — because I think most of us have been thinking about it backwards.\n\nI've seen this pattern over and over in our community:\n\n✅ People who succeed don't start with more resources.\nThey start with a clearer intention.\n\nWhat's one thing about ${cleanTopic} you wish you'd learned earlier? Share below 👇\n\nP.S. If this helped, share it with someone who needs it today! 🙌`,
        algoMatch: 93,
        algoNote: 'Community-first framing, shareable takeaway, share CTA → Facebook distribution signal',
        hashtags: [topicTag, '#Community', '#FacebookTips']
      },
      {
        text: `Quick question for the community:\n\nWhen it comes to ${cleanTopic}, what's your biggest challenge right now?\n\n🔴 Getting started\n🟡 Staying consistent\n🟢 Measuring results\n\nComment your colour below! 🎨`,
        algoMatch: 87,
        algoNote: 'Poll-style question → maximises comments, which are Facebook\'s highest-weight signal',
        hashtags: [topicTag, '#Poll', '#Engagement']
      }
    ];

    // Apply the selected tone, drop empty/duplicate hashtags, and enforce platform limits.
    for (const [platform, caps] of Object.entries(captionsByPlatform)) {
      captionsByPlatform[platform] = caps.map(cap => fitCaptionToLimit({
        ...cap,
        text: applyCaptionTone(cap.text, tone, cleanTopic),
        hashtags: Array.from(new Set((cap.hashtags || []).filter(Boolean)))
      }, platform));
    }

    return {
      captionsByPlatform,
      benchmarks: {
        topEngagement: topEng,
        postsAnalysed: published.length
      }
    };
  }

  /**
   * Renders the Algorithmic Captions Studio panel
   */
  function renderAlgorithmicCaptions() {
    // Wire benchmark banner
    const published = state.posts.filter(p => p.status === 'published');
    const bannerEl = $('#benchmark-caption-summary');
    if (bannerEl) {
      bannerEl.textContent = `Based on ${published.length} published posts across your connected accounts.`;
    }

    // Wire platform pill tabs
    $$('.caption-pill[data-caption-platform]').forEach(pill => {
      if (pill._spWired) return;
      pill._spWired = true;
      pill.addEventListener('click', () => {
        $$('.caption-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const pKey = pill.getAttribute('data-caption-platform');
        _paintCaptionCards(state.captionsStudio && state.captionsStudio.lastResult, pKey);
      });
    });

    // Wire Generate button
    const btnGen = $('#btn-generate-captions');
    if (btnGen && !btnGen._spWired) {
      btnGen._spWired = true;
      btnGen.addEventListener('click', () => {
        const topic = ($('#caption-input-topic') || $('#caption-topic-input') || { value: '' }).value;
        const tone = ($('#caption-input-tone') || $('#caption-tone-select') || { value: 'conversational' }).value;

        if (!topic.trim()) {
          showToast('Please enter a topic or idea first.', 'warning');
          return;
        }

        const result = generateAlgorithmicCaptions(topic, tone);
        state.captionsStudio = state.captionsStudio || {};
        state.captionsStudio.lastResult = result;

        const activePill = $('.caption-pill.active');
        const pKey = activePill ? activePill.getAttribute('data-caption-platform') : 'twitter';
        _paintCaptionCards(result, pKey);
        showToast('Captions generated!', 'success');
      });
    }

    // Pre-populate with high-engagement initial captions if none yet generated
    if (!state.captionsStudio || !state.captionsStudio.lastResult) {
      const defaultTopic = ($('#caption-input-topic') || $('#caption-topic-input') || { value: 'Scaling multi-channel social media without burning out' }).value || 'Scaling multi-channel social media without burning out';
      const defaultTone = ($('#caption-input-tone') || $('#caption-tone-select') || { value: 'authoritative' }).value || 'authoritative';
      const defaultResult = generateAlgorithmicCaptions(defaultTopic, defaultTone);
      state.captionsStudio = { lastResult: defaultResult };
    }

    // Repaint with current active platform pill
    const activePill = $('.caption-pill.active');
    const pKey = activePill ? activePill.getAttribute('data-caption-platform') : 'twitter';
    _paintCaptionCards(state.captionsStudio.lastResult, pKey);
  }

  /**
   * Internal helper: paints caption cards for a specific platform
   */
  function _paintCaptionCards(result, platformKey) {
    const container = $('#caption-platform-cards');
    if (!container) return;

    if (!result) {
      container.innerHTML = '<p class="caption-empty-state">Generate captions above to see results here.</p>';
      return;
    }

    const pConfig = PLATFORMS[platformKey] || { name: platformKey, color: '#3b82f6', bgLight: 'rgba(59,130,246,0.1)' };
    const captions = (result.captionsByPlatform || {})[platformKey] || [];

    if (!captions.length) {
      container.innerHTML = '<p class="caption-empty-state">No captions available for this platform.</p>';
      return;
    }

    container.innerHTML = captions.map((cap, i) => `
      <div class="caption-card-item">
        <div class="caption-algo-match" style="color: ${pConfig.color}">
          <span>🎯 ${cap.algoMatch}% Algorithm Fit</span>
        </div>
        <p class="caption-text-area">${escapeHtml(cap.text)}</p>
        <p class="caption-algo-note">💡 ${escapeHtml(cap.algoNote)}</p>
        ${cap.charLimit ? `<p class="caption-algo-note">📏 ${cap.charCount} / ${cap.charLimit} characters (incl. hashtags)</p>` : ''}
        ${cap.hashtags && cap.hashtags.length ? `<div class="caption-hashtags">${cap.hashtags.map(h => `<span class="caption-hashtag-chip">${escapeHtml(h)}</span>`).join(' ')}</div>` : ''}
        <div class="caption-card-actions">
          <button class="btn-copy-caption btn-sm" data-cap-index="${i}" data-cap-platform="${platformKey}">
            <i data-lucide="copy"></i> Copy Caption
          </button>
          <button class="btn-load-caption btn-sm btn-primary-sm" data-cap-index="${i}" data-cap-platform="${platformKey}">
            <i data-lucide="edit-3"></i> Load into Composer
          </button>
        </div>
      </div>
    `).join('');

    // Wire caption action buttons
    $$('.btn-copy-caption', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-cap-index'), 10);
        const pk = btn.getAttribute('data-cap-platform');
        const cap = (result.captionsByPlatform[pk] || [])[idx];
        if (!cap) return;
        const fullText = cap.text + (cap.hashtags ? '\n\n' + cap.hashtags.join(' ') : '');
        navigator.clipboard && navigator.clipboard.writeText(fullText).then(() => showToast('Caption copied!', 'success'));
      });
    });

    $$('.btn-load-caption', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-cap-index'), 10);
        const pk = btn.getAttribute('data-cap-platform');
        const cap = (result.captionsByPlatform[pk] || [])[idx];
        if (!cap) return;
        navigateTo('composer');
        const txt = $('#compose-text');
        if (txt) {
          txt.value = cap.text + (cap.hashtags ? '\n\n' + cap.hashtags.join(' ') : '');
          updateCharCounter(txt.value, false);
        }
        if (pk && PLATFORMS[pk]) {
          state.selectedPlatforms = [pk];
          renderComposer();
        }
        showToast('Caption loaded into Composer!', 'success');
      });
    });

    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  /**
   * Initialises Content Intelligence tab switching & sub-studio rendering
   */
  function initContentIntelTabs() {
    // Tab switcher
    $$('.ci-tab-btn[data-ci-tab]').forEach(btn => {
      if (btn._spWired) return;
      btn._spWired = true;
      btn.addEventListener('click', () => {
        const tabKey = btn.getAttribute('data-ci-tab');
        switchContentIntelTab(tabKey);
      });
    });

    // Render active tab on load
    const activeTab = $('.ci-tab-btn.active');
    const tabKey = activeTab ? activeTab.getAttribute('data-ci-tab') : 'script';
    switchContentIntelTab(tabKey);
  }

  /* ==========================================================================
     SECTION 13: VIEW - STREAMS & SOCIAL INBOX
     ========================================================================== */

  /**
   * Renders the multi-column social streams deck (Hootsuite style)
   */
  /**
   * Helper: formats mentions (@user) and hashtags (#tag) in social stream messages
   */
  function formatStreamText(content) {
    if (!content) return '';
    const escaped = escapeHtml(content);
    return escaped
      .replace(/(@[a-zA-Z0-9_]+)/g, '<span class="highlight-mention">$1</span>')
      .replace(/(#[a-zA-Z0-9_]+)/g, '<span class="highlight-hashtag">$1</span>');
  }

  /**
   * Helper to find a stream item by ID across all platform decks
   */
  function findStreamItem(itemId) {
    for (const pKey of Object.keys(state.streams)) {
      const match = state.streams[pKey].find(item => item.id === itemId);
      if (match) return match;
    }
    return null;
  }

  /**
   * Quotes a stream item directly into the Composer
   */
  function quoteStreamItemToComposer(itemId) {
    let found = null;
    let foundPlatform = 'twitter';

    Object.keys(state.streams).forEach(pKey => {
      const match = state.streams[pKey].find(item => item.id === itemId);
      if (match) {
        found = match;
        foundPlatform = pKey;
      }
    });

    if (!found) return;

    navigateTo('composer');

    const composerTextarea = $('#compose-text') || $('textarea.compose-textarea');
    if (composerTextarea) {
      const quoteText = `RT @${found.author?.username || 'user'}: "${found.content}"\n\n`;
      composerTextarea.value = quoteText;
      composerTextarea.focus();
      composerTextarea.dispatchEvent(new Event('input', { bubbles: true }));
    }

    state.selectedPlatforms = [foundPlatform];
    $$('.composer-platform-btn, [data-compose-platform], #platform-selector .platform-btn, #modal-platform-selector .platform-btn').forEach(btn => {
      const p = btn.getAttribute('data-compose-platform') || btn.getAttribute('data-platform');
      const active = p === foundPlatform;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    showToast(`Quoted @${found.author?.username || 'user'}'s post in Composer!`, 'success');
  }

  /**
   * Renders the redesigned multi-column social streams deck (Hootsuite style)
   * with live filtering, inline reply drawers, quote-to-composer, and sleek glassmorphic cards
   */
  function renderStreams() {
    const container = $('#streams-container') || $('[data-streams-container]');
    if (!container) return;

    state.streamsFilter = state.streamsFilter || { searchQuery: '', filterType: 'all' };
    const query = (state.streamsFilter.searchQuery || '').trim().toLowerCase();
    const filterType = state.streamsFilter.filterType || 'all';

    // Update filter chips active states
    $$('.stream-filter-chip').forEach(chip => {
      const f = chip.getAttribute('data-stream-filter');
      const isActive = (f === filterType);
      chip.classList.toggle('active', isActive);
      chip.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    const platformKeys = Object.keys(PLATFORMS);
    const connectedKeys = (state.connectedAccounts || []).map(a => a.platform);

    const columnsHtml = platformKeys.map(pKey => {
      const pConfig = PLATFORMS[pKey];
      const isConnected = connectedKeys.includes(pKey);
      const acc = (state.connectedAccounts || []).find(a => a.platform === pKey);
      const displayHandle = acc ? acc.handle : pConfig.handle;

      if (!isConnected) {
        return `
          <div class="stream-column-card stream-column-disconnected">
            <div class="stream-col-header" data-platform="${pKey}">
              <div class="stream-col-title-group">
                <div class="stream-col-icon-wrap" style="background-color: rgba(148, 163, 184, 0.1); color: #94a3b8">
                  <i data-lucide="${pConfig.icon}"></i>
                </div>
                <div>
                  <div class="stream-col-name">${pConfig.name}</div>
                  <div class="stream-col-handle" style="color: #64748b;">Disconnected</div>
                </div>
              </div>
              <button type="button" class="btn-icon-xs btn-reconnect-stream" data-platform="${pKey}" title="Connect ${pConfig.name}">
                <i data-lucide="plus"></i>
              </button>
            </div>
            <div class="stream-cards-scroll custom-scrollbar">
              <div class="stream-disconnected-wrap">
                <div class="stream-disconnected-icon" style="color: ${pConfig.color};">
                  <i data-lucide="${pConfig.icon}"></i>
                </div>
                <h4>${pConfig.name} Disconnected</h4>
                <p>Connect your account to stream live interactions, reply to audience comments, and sync historical activity.</p>
                <button type="button" class="btn-primary btn-sm btn-reconnect-stream" data-platform="${pKey}">
                  <i data-lucide="link-2"></i> Connect ${pConfig.name}
                </button>
              </div>
            </div>
          </div>
        `;
      }

      const rawItems = state.streams[pKey] || [];

      // Filter items according to search and type
      const filteredItems = rawItems.filter(item => {
        // Search filter
        if (query) {
          const authorName = (item.author?.name || '').toLowerCase();
          const authorUser = (item.author?.username || '').toLowerCase();
          const content = (item.content || '').toLowerCase();
          if (!authorName.includes(query) && !authorUser.includes(query) && !content.includes(query)) {
            return false;
          }
        }

        // Category / Type filter
        if (filterType === 'mention') {
          return (item.content || '').includes('@') || item.type === 'mention';
        }
        if (filterType === 'comment') {
          return item.replied || (item.likesCount > 0) || item.type === 'comment';
        }

        return true;
      });

      const cardsHtml = filteredItems.map(item => {
        const isLiked = !!item.liked;
        const isReplied = !!item.replied;
        const isReposted = !!item.reposted;
        const formattedBody = formatStreamText(item.content);
        const showReply = !!item._showReplyBox;
        const replyDraft = item._replyDraft !== undefined ? item._replyDraft : `@${item.author?.username || 'user'} `;
        const replies = Array.isArray(item.replies) ? item.replies : [];
        const replyCount = replies.length;

        // Build reply thread HTML
        const replyThreadHtml = replyCount > 0 ? `
          <div class="reply-thread" role="list" aria-label="Replies">
            ${replies.map((r, idx) => `
              <div class="reply-thread-item" role="listitem" data-reply-idx="${idx}">
                <div class="reply-thread-line"></div>
                <div class="reply-thread-content">
                  <div class="reply-thread-header">
                    <div class="reply-author-avatar" title="You">${r.authorInitials || 'YO'}</div>
                    <div class="reply-author-meta">
                      <span class="reply-author-name">${escapeHtml(r.authorName || 'You')}</span>
                      <time class="reply-timestamp">${timeAgo(new Date(r.date))}</time>
                    </div>
                    <button type="button"
                            class="btn-delete-reply"
                            data-item-id="${item.id}"
                            data-reply-idx="${idx}"
                            title="Delete reply"
                            aria-label="Delete this reply">
                      <i data-lucide="x"></i>
                    </button>
                  </div>
                  <div class="reply-thread-body">${formatStreamText(r.text)}</div>
                  <div class="reply-thread-meta-row">
                    <button type="button"
                            class="reply-reaction-btn btn-reply-like ${r.liked ? 'active' : ''}"
                            data-item-id="${item.id}"
                            data-reply-idx="${idx}"
                            title="Like this reply">
                      <i data-lucide="heart"></i>
                      <span>${r.likes || 0}</span>
                    </button>
                    <button type="button"
                            class="reply-reaction-btn btn-nested-reply"
                            data-item-id="${item.id}"
                            data-reply-idx="${idx}"
                            title="Reply to this reply">
                      <i data-lucide="corner-down-right"></i>
                      <span>Reply</span>
                    </button>
                    ${r.platform ? `<span class="reply-platform-badge">${escapeHtml(r.platform)}</span>` : ''}
                  </div>
                  ${r._showNested ? `
                    <div class="nested-reply-box" id="nested-reply-${item.id}-${idx}">
                      <textarea class="inline-reply-input nested-reply-input"
                                placeholder="Reply to ${escapeHtml(r.authorName || 'this reply')}..."
                                data-item-id="${item.id}"
                                data-reply-idx="${idx}"
                                rows="2">${escapeHtml(r._nestedDraft || '')}</textarea>
                      <div class="inline-reply-actions">
                        <button type="button" class="btn-secondary btn-xs btn-cancel-nested" data-item-id="${item.id}" data-reply-idx="${idx}">Cancel</button>
                        <button type="button" class="btn-primary btn-xs btn-send-nested" data-item-id="${item.id}" data-reply-idx="${idx}">
                          <i data-lucide="send"></i> Send
                        </button>
                      </div>
                    </div>
                  ` : ''}
                  ${Array.isArray(r.nested) && r.nested.length > 0 ? `
                    <div class="nested-replies-list">
                      ${r.nested.map((nr, nrIdx) => `
                        <div class="nested-reply-item">
                          <div class="reply-author-avatar sm" title="You">${nr.authorInitials || 'YO'}</div>
                          <div class="nested-reply-bubble">
                            <span class="reply-author-name">${escapeHtml(nr.authorName || 'You')}</span>
                            <span class="reply-thread-body">${formatStreamText(nr.text)}</span>
                            <time class="reply-timestamp">${timeAgo(new Date(nr.date))}</time>
                          </div>
                          <button type="button"
                                  class="btn-delete-nested"
                                  data-item-id="${item.id}"
                                  data-reply-idx="${idx}"
                                  data-nested-idx="${nrIdx}"
                                  title="Delete">
                            <i data-lucide="x"></i>
                          </button>
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        ` : '';

        // Reply count badge on the reply button
        const replyBtnLabel = replyCount > 0 ? `${replyCount} ${replyCount === 1 ? 'Reply' : 'Replies'}` : (isReplied ? 'Replied' : 'Reply');

        return `
          <article class="stream-card-modern" data-item-id="${item.id}">
            <!-- Card Header: Author Info & Timestamp -->
            <div class="stream-card-header">
              <div class="author-block">
                <div class="author-avatar" title="${escapeHtml(item.author?.name || '')}">
                  ${item.author?.initials || 'U'}
                </div>
                <div class="author-details">
                  <div class="author-name-row">
                    <span class="author-fullname">${escapeHtml(item.author?.name || 'User')}</span>
                    <i data-lucide="check-circle-2" class="verified-badge" aria-label="Verified creator"></i>
                  </div>
                  <span class="author-screenname">@${escapeHtml(item.author?.username || 'user')}</span>
                </div>
              </div>
              <time class="stream-timestamp">${timeAgo(item.date)}</time>
            </div>

            <!-- Message Body -->
            <div class="stream-message-body">
              ${formattedBody}
            </div>

            <!-- Reply Thread (shows sent replies inline) -->
            ${replyThreadHtml}

            <!-- Card Actions Bar -->
            <div class="stream-card-actions">
              <button type="button"
                      class="action-btn-pill btn-stream-like ${isLiked ? 'liked' : ''}"
                      data-item-id="${item.id}"
                      aria-label="Like post">
                <i data-lucide="heart"></i>
                <span>${item.likesCount || 0}</span>
              </button>

              <button type="button"
                      class="action-btn-pill btn-stream-reply ${(isReplied || replyCount > 0) ? 'replied' : ''}"
                      data-item-id="${item.id}"
                      aria-label="Toggle inline reply">
                <i data-lucide="message-circle"></i>
                <span>${replyBtnLabel}</span>
              </button>

              <button type="button"
                      class="action-btn-pill btn-stream-repost ${isReposted ? 'reposted' : ''}"
                      data-item-id="${item.id}"
                      aria-label="Repost update">
                <i data-lucide="repeat"></i>
                <span>${isReposted ? 'Reposted' : 'Repost'}</span>
              </button>

              <button type="button"
                      class="action-btn-pill btn-stream-quote"
                      data-item-id="${item.id}"
                      data-platform="${pKey}"
                      title="Quote in Composer"
                      aria-label="Quote to composer">
                <i data-lucide="share-2"></i>
                <span>Quote</span>
              </button>
            </div>

            <!-- Inline Quick Reply Composer -->
            <div class="inline-reply-box ${showReply ? '' : 'hidden'}" id="reply-drawer-${item.id}">
              <div class="reply-composer-header">
                <div class="reply-author-avatar you-avatar" title="You">YO</div>
                <span class="reply-to-label">Replying to <strong>@${escapeHtml(item.author?.username || 'user')}</strong></span>
              </div>
              <textarea class="inline-reply-input"
                        placeholder="Write your reply..."
                        data-item-id="${item.id}">${escapeHtml(replyDraft)}</textarea>
              <div class="inline-reply-actions">
                <div class="reply-char-counter">
                  <span class="char-count" data-item-id="${item.id}">0</span> / 280
                </div>
                <div class="reply-action-btns">
                  <button type="button" class="btn-secondary btn-xs btn-cancel-reply" data-item-id="${item.id}">Cancel</button>
                  <button type="button" class="btn-primary btn-xs btn-send-reply" data-item-id="${item.id}">
                    <i data-lucide="send"></i>
                    <span>Send Reply</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join('');

      const emptyHtml = `
        <div style="padding: 32px 16px; text-align: center; color: var(--text-muted); font-size: 0.82rem;">
          <i data-lucide="inbox" style="width: 28px; height: 28px; margin: 0 auto 8px auto; opacity: 0.5;"></i>
          <p>No messages match your active filter</p>
        </div>
      `;

      return `
        <div class="stream-column-card">
          <!-- Column Header with Brand Accent -->
          <div class="stream-col-header" data-platform="${pKey}">
            <div class="stream-col-title-group">
              <div class="stream-col-icon-wrap" style="background-color: ${pConfig.bgLight}; color: ${pConfig.color}">
                <i data-lucide="${pConfig.icon}"></i>
              </div>
              <div>
                <div class="stream-col-name">${pConfig.name}</div>
                <div class="stream-col-handle">${escapeHtml(displayHandle)}</div>
              </div>
            </div>
            <span class="stream-col-counter">${filteredItems.length}</span>
          </div>

          <!-- Stream Cards Scroll View -->
          <div class="stream-cards-scroll custom-scrollbar">
            ${filteredItems.length > 0 ? cardsHtml : emptyHtml}
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = columnsHtml;

    // 1. Like Action
    $$('.btn-stream-like', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        toggleStreamAction(itemId, 'like');
      });
    });

    // 2. Reply Toggle Action
    $$('.btn-stream-reply', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        toggleStreamAction(itemId, 'reply');
      });
    });

    // 3. Repost Action
    $$('.btn-stream-repost', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        toggleStreamAction(itemId, 'repost');
      });
    });

    // 4. Quote to Composer Action
    $$('.btn-stream-quote', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        quoteStreamItemToComposer(itemId);
      });
    });

    // 5. Cancel Inline Reply
    $$('.btn-cancel-reply', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        const item = findStreamItem(itemId);
        if (item) {
          item._showReplyBox = false;
          renderStreams();
        }
      });
    });

    // 6. Send Inline Reply — pushes reply into item.replies array and renders thread
    $$('.btn-send-reply', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        const item = findStreamItem(itemId);
        // Find the main reply textarea (not the nested one) for this item
        const textarea = container.querySelector(`.inline-reply-box[id="reply-drawer-${itemId}"] textarea.inline-reply-input`);
        if (item && textarea) {
          const text = textarea.value.trim();
          if (!text) {
            showToast('Please type a reply message', 'warning');
            return;
          }
          if (!Array.isArray(item.replies)) item.replies = [];
          item.replies.push({
            id: generateId(),
            text,
            authorName: 'You (NovaTechHQ)',
            authorInitials: 'YO',
            platform: (item.platform || '').charAt(0).toUpperCase() + (item.platform || '').slice(1),
            date: new Date().toISOString(),
            likes: 0,
            liked: false,
            nested: [],
            _showNested: false,
            _nestedDraft: ''
          });
          item.replied = true;
          item._showReplyBox = false;
          item._replyDraft = '';
          showToast(`Reply sent to @${item.author?.username || 'user'}!`, 'success');
          renderStreams();
        }
      });
    });

    // 7. Track Reply Draft Text (character counter too)
    $$('.inline-reply-input:not(.nested-reply-input)', container).forEach(ta => {
      ta.addEventListener('input', () => {
        const itemId = ta.getAttribute('data-item-id');
        const item = findStreamItem(itemId);
        if (item) item._replyDraft = ta.value;
        // Update char counter
        const counter = container.querySelector(`.char-count[data-item-id="${itemId}"]`);
        if (counter) {
          const len = ta.value.length;
          counter.textContent = len;
          counter.style.color = len > 260 ? 'var(--danger)' : len > 220 ? 'var(--warning)' : '';
        }
      });
    });

    // 8. Like a reply
    $$('.btn-reply-like', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        const replyIdx = parseInt(btn.getAttribute('data-reply-idx'), 10);
        const item = findStreamItem(itemId);
        if (item && Array.isArray(item.replies) && item.replies[replyIdx]) {
          const r = item.replies[replyIdx];
          r.liked = !r.liked;
          r.likes = (r.likes || 0) + (r.liked ? 1 : -1);
          renderStreams();
        }
      });
    });

    // 9. Toggle nested reply box inside a reply
    $$('.btn-nested-reply', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        const replyIdx = parseInt(btn.getAttribute('data-reply-idx'), 10);
        const item = findStreamItem(itemId);
        if (item && Array.isArray(item.replies) && item.replies[replyIdx]) {
          item.replies[replyIdx]._showNested = !item.replies[replyIdx]._showNested;
          renderStreams();
        }
      });
    });

    // 10. Cancel nested reply
    $$('.btn-cancel-nested', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        const replyIdx = parseInt(btn.getAttribute('data-reply-idx'), 10);
        const item = findStreamItem(itemId);
        if (item && Array.isArray(item.replies) && item.replies[replyIdx]) {
          item.replies[replyIdx]._showNested = false;
          renderStreams();
        }
      });
    });

    // 11. Send nested reply
    $$('.btn-send-nested', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        const replyIdx = parseInt(btn.getAttribute('data-reply-idx'), 10);
        const item = findStreamItem(itemId);
        if (item && Array.isArray(item.replies) && item.replies[replyIdx]) {
          const r = item.replies[replyIdx];
          const nestedTA = container.querySelector(`.nested-reply-input[data-item-id="${itemId}"][data-reply-idx="${replyIdx}"]`);
          const text = nestedTA ? nestedTA.value.trim() : '';
          if (!text) {
            showToast('Please type a reply', 'warning');
            return;
          }
          if (!Array.isArray(r.nested)) r.nested = [];
          r.nested.push({
            text,
            authorName: 'You (NovaTechHQ)',
            authorInitials: 'YO',
            date: new Date().toISOString()
          });
          r._showNested = false;
          r._nestedDraft = '';
          showToast('Nested reply sent!', 'success');
          renderStreams();
        }
      });
    });

    // 12. Track nested reply draft
    $$('.nested-reply-input', container).forEach(ta => {
      ta.addEventListener('input', () => {
        const itemId = ta.getAttribute('data-item-id');
        const replyIdx = parseInt(ta.getAttribute('data-reply-idx'), 10);
        const item = findStreamItem(itemId);
        if (item && Array.isArray(item.replies) && item.replies[replyIdx]) {
          item.replies[replyIdx]._nestedDraft = ta.value;
        }
      });
    });

    // 13. Delete a reply
    $$('.btn-delete-reply', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        const replyIdx = parseInt(btn.getAttribute('data-reply-idx'), 10);
        const item = findStreamItem(itemId);
        if (item && Array.isArray(item.replies)) {
          item.replies.splice(replyIdx, 1);
          if (item.replies.length === 0) item.replied = false;
          showToast('Reply deleted', 'info');
          renderStreams();
        }
      });
    });

    // 14. Delete a nested reply
    $$('.btn-delete-nested', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        const replyIdx = parseInt(btn.getAttribute('data-reply-idx'), 10);
        const nestedIdx = parseInt(btn.getAttribute('data-nested-idx'), 10);
        const item = findStreamItem(itemId);
        if (item && Array.isArray(item.replies) && item.replies[replyIdx] && Array.isArray(item.replies[replyIdx].nested)) {
          item.replies[replyIdx].nested.splice(nestedIdx, 1);
          showToast('Reply deleted', 'info');
          renderStreams();
        }
      });
    });

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /**
   * Toggles stream item like, reply drawer, or repost
   */
  function toggleStreamAction(itemId, actionType) {
    let found = null;
    let foundPlatform = null;

    Object.keys(state.streams).forEach(pKey => {
      const match = state.streams[pKey].find(item => item.id === itemId);
      if (match) {
        found = match;
        foundPlatform = pKey;
      }
    });

    if (!found) return;

    if (actionType === 'like') {
      found.liked = !found.liked;
      found.likesCount += found.liked ? 1 : -1;
      showToast(found.liked ? `Liked @${found.author.username}'s message` : 'Unliked message', 'info');
      renderStreams();
    } else if (actionType === 'reply') {
      found._showReplyBox = !found._showReplyBox;
      renderStreams();
      if (found._showReplyBox) {
        const ta = $(`textarea[data-item-id="${itemId}"]`);
        if (ta) ta.focus();
      }
    } else if (actionType === 'repost') {
      found.reposted = !found.reposted;
      showToast(found.reposted ? `Reposted @${found.author.username}'s update` : 'Undo repost', 'success');
      renderStreams();
    }
  }

  /* ==========================================================================
     SECTION 13B: VIEW - RSS FEEDS & WEBSITE MONITORING
     ========================================================================== */

  /**
   * Generates a clean SVG cover image data URI as fallback when an RSS article image is unavailable or offline
   */
  function createRssFallbackImage(title = 'Article', source = 'RSS Feed') {
    const safeSource = String(source).replace(/[<>&"']/g, '').slice(0, 24);
    const safeTitle = String(title).replace(/[<>&"']/g, '').slice(0, 42);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="260" viewBox="0 0 480 260">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="50%" stop-color="#312e81"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill="url(#g)"/>
      <circle cx="420" cy="48" r="70" fill="#6366f1" fill-opacity="0.18"/>
      <circle cx="60" cy="220" r="90" fill="#3b82f6" fill-opacity="0.14"/>
      <rect x="28" y="34" width="120" height="24" rx="12" fill="#6366f1" fill-opacity="0.35"/>
      <text x="42" y="50" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700" fill="#c7d2fe">${safeSource}</text>
      <text x="28" y="135" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="700" fill="#f8fafc">${safeTitle}</text>
      <text x="28" y="228" font-family="Inter,Arial,sans-serif" font-size="12" fill="#94a3b8">SocialPulse RSS Auto-Post</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const DEFAULT_RSS_FEEDS = [
    {
      id: 'feed_techcrunch',
      name: 'TechCrunch',
      url: 'https://techcrunch.com/feed/',
      category: 'Tech & Startups',
      autoPost: true,
      items: [
        {
          title: 'AI Startups Secure Record $24B in Q4 Venture Deals',
          link: 'https://techcrunch.com/2026/11/ai-startups-funding-milestones',
          date: '2 hours ago',
          author: 'Alex Wilhelm',
          image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=640&q=80',
          snippet: 'Generative AI infrastructure and developer platforms dominate latest global venture capital rounds with enterprise adoption soaring.',
          source: 'TechCrunch',
          autoPosted: false
        },
        {
          title: 'Social Media Algorithms Face New Global Transparency Mandates',
          link: 'https://techcrunch.com/2026/11/social-algorithms-transparency',
          date: '5 hours ago',
          author: 'Natasha Lomas',
          image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=640&q=80',
          snippet: 'International regulators unveil frameworks requiring platforms to provide clear explanation and user controls for ranking algorithms.',
          source: 'TechCrunch',
          autoPosted: false
        },
        {
          title: 'Open Source Vision Models Achieve New Benchmarks on Edge Devices',
          link: 'https://techcrunch.com/2026/11/open-source-vision-edge',
          date: 'Yesterday',
          author: 'Frederic Lardinois',
          image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=640&q=80',
          snippet: 'Sub-10ms inference speeds now possible on consumer hardware, transforming local image understanding and automated moderation.',
          source: 'TechCrunch',
          autoPosted: false
        }
      ]
    },
    {
      id: 'feed_verge',
      name: 'The Verge',
      url: 'https://www.theverge.com/rss/index.xml',
      category: 'Tech & Culture',
      autoPost: true,
      items: [
        {
          title: 'The Next Wave of Creator Economy Tools Focuses on Multi-Platform Scheduling',
          link: 'https://www.theverge.com/2026/11/creator-economy-multi-platform-tools',
          date: '4 hours ago',
          author: 'Nilay Patel',
          image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=640&q=80',
          snippet: 'How content creators and brand teams are consolidating workflows into unified dashboards spanning TikTok, LinkedIn, and X.',
          source: 'The Verge',
          autoPosted: false
        },
        {
          title: 'How Web Standards and Modern CSS Are Eliminating Heavy JavaScript Bundles',
          link: 'https://www.theverge.com/2026/11/modern-web-standards-native-css',
          date: 'Yesterday',
          author: 'David Pierce',
          image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=640&q=80',
          snippet: 'A deep dive into subgrid, container queries, and native popovers revolutionizing modern web application architecture.',
          source: 'The Verge',
          autoPosted: false
        }
      ]
    },
    {
      id: 'feed_socialtoday',
      name: 'Social Media Today',
      url: 'https://www.socialmediatoday.com/rss.xml',
      category: 'Marketing Trends',
      autoPost: true,
      items: [
        {
          title: 'New Study Details Optimal Posting Times Across B2B and B2C Audiences',
          link: 'https://www.socialmediatoday.com/news/optimal-posting-times-study-2026',
          date: '1 day ago',
          author: 'Andrew Hutchinson',
          image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=640&q=80',
          snippet: 'Analysis of 10M published posts highlights significant shifts in mid-week afternoon engagement for video formats.',
          source: 'Social Media Today',
          autoPosted: false
        },
        {
          title: 'Short-Form Video Engagement Benchmarks: What Creators Need to Know',
          link: 'https://www.socialmediatoday.com/news/short-form-video-benchmarks-2026',
          date: '2 days ago',
          author: 'Matt G. Southern',
          image: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=640&q=80',
          snippet: 'Retention rates in the first 3 seconds now account for over 70% of viral reach potential across modern platforms.',
          source: 'Social Media Today',
          autoPosted: false
        }
      ]
    }
  ];

  /**
   * Synchronizes the RSS Auto-Post toolbar controls with state.rssAutoPost
   */
  function updateRssAutoPostUI() {
    const cfg = state.rssAutoPost || {};
    const toggle = $('#rss-autopost-toggle');
    const statusBadge = $('#rss-autopost-status-badge');
    const statusText = $('#rss-autopost-status-text');
    const countBadge = $('#rss-autopost-count-badge');
    const modeSelect = $('#rss-autopost-mode');
    const chkImage = $('#rss-include-image');
    const chkSnippet = $('#rss-include-snippet');

    const isOn = !!cfg.enabled;
    if (toggle) toggle.checked = isOn;
    if (statusBadge) {
      statusBadge.classList.toggle('on', isOn);
      statusBadge.classList.toggle('off', !isOn);
    }
    if (statusText) {
      statusText.textContent = isOn ? 'Auto-Post: ON' : 'Auto-Post: OFF';
    }
    if (countBadge) {
      const total = cfg.totalAutoPosted || 0;
      countBadge.textContent = `${total} Auto-Posted`;
    }
    if (modeSelect && cfg.mode) modeSelect.value = cfg.mode;
    if (chkImage) chkImage.checked = cfg.includeImage !== false;
    if (chkSnippet) chkSnippet.checked = cfg.includeSnippet !== false;

    const selectedPlatforms = Array.isArray(cfg.platforms) && cfg.platforms.length ? cfg.platforms : ['twitter', 'linkedin'];
    $$('#rss-autopost-platforms .rss-platform-chip').forEach(btn => {
      const p = btn.getAttribute('data-platform');
      const active = selectedPlatforms.includes(p);
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  /**
   * Auto-posts unposted RSS items (with images & snippets) to selected social platforms
   */
  function runRssAutoPost(manualTrigger = false) {
    const cfg = state.rssAutoPost || {};
    if (!cfg.enabled && !manualTrigger) return 0;

    const targetPlatforms = (Array.isArray(cfg.platforms) && cfg.platforms.length)
      ? cfg.platforms
      : ['twitter', 'linkedin'];

    const isPublish = cfg.mode === 'publish';
    const includeImage = cfg.includeImage !== false;
    const includeSnippet = cfg.includeSnippet !== false;

    let postedCount = 0;
    const now = new Date();
    let scheduleOffsetHours = 2;

    (state.rssFeeds || []).forEach(feed => {
      if (feed.autoPost === false) return;
      const items = feed.items || [];
      // Pick the latest unposted item from each enabled feed
      const candidate = items.find(it => !it.autoPosted);
      if (!candidate) return;

      const articleImage = includeImage
        ? (candidate.image || createRssFallbackImage(candidate.title, feed.name))
        : null;

      const snippetBlock = (includeSnippet && candidate.snippet)
        ? `\n\n${candidate.snippet}`
        : '';

      const sourceTag = `#${(feed.name || 'News').replace(/[^a-zA-Z0-9]/g, '')}`;
      const postText = `📰 ${candidate.title}${snippetBlock}\n\n🔗 ${candidate.link || feed.url}\n${sourceTag} #Curated #AutoPost`;

      const postDate = isPublish
        ? new Date(now)
        : new Date(now.getTime() + scheduleOffsetHours * 3600000);
      scheduleOffsetHours += 4;

      targetPlatforms.forEach(pKey => {
        const pConfig = PLATFORMS[pKey] || PLATFORMS.twitter;
        state.posts.unshift({
          id: generateId(),
          platform: pKey,
          text: postText,
          date: postDate,
          status: isPublish ? 'published' : 'scheduled',
          format: articleImage ? 'image' : 'text',
          mediaUrl: articleImage || undefined,
          source: 'rss-autopost',
          rssTitle: candidate.title,
          topics: ['industry'],
          hashtags: [sourceTag, '#AutoPost'],
          engagement: isPublish
            ? {
              likes: Math.round(pConfig.baseEngagement.likes * 0.4),
              comments: Math.round(pConfig.baseEngagement.comments * 0.3),
              shares: Math.round(pConfig.baseEngagement.shares * 0.35),
              reach: Math.round(pConfig.baseEngagement.reach * 0.45)
            }
            : { likes: 0, comments: 0, shares: 0, reach: 0 }
        });
      });

      candidate.autoPosted = true;
      candidate.autoPostedAt = now.toISOString();
      postedCount++;
    });

    if (postedCount > 0) {
      cfg.totalAutoPosted = (cfg.totalAutoPosted || 0) + postedCount;
      storage.set(STORAGE_KEYS.RSS_AUTOPOST, cfg);
      storage.set(STORAGE_KEYS.RSS_FEEDS, state.rssFeeds);
      storage.set(STORAGE_KEYS.USER_POSTS, state.posts.filter(p => p.id.length === 36));
      renderRssFeed();
      renderCalendar();
      renderDashboard();
      const actionVerb = isPublish ? 'Published' : 'Scheduled';
      showToast(`RSS Auto-Post: ${actionVerb} ${postedCount} article${postedCount > 1 ? 's' : ''} (with image & snippet) to ${targetPlatforms.length} platform${targetPlatforms.length > 1 ? 's' : ''}!`, 'success');
    } else if (manualTrigger) {
      showToast('All articles from auto-post enabled feeds have already been posted!', 'info');
    }

    updateRssAutoPostUI();
    return postedCount;
  }

  /**
   * Renders the RSS Feeds view
   */
  function renderRssFeed() {
    updateRssAutoPostUI();
    const container = $('#rss-feeds-container');
    if (!container) return;

    if (!state.rssFeeds || !state.rssFeeds.length) {
      container.innerHTML = `
        <div id="rss-empty-state" class="rss-empty-state card" style="grid-column: 1 / -1;">
          <i data-lucide="rss" class="w-12 h-12 mx-auto mb-4 text-slate-500 opacity-60"></i>
          <h3 class="text-base font-bold text-slate-200 mb-2">No RSS Feeds Added</h3>
          <p class="text-xs text-slate-400 max-w-md mx-auto">Add an RSS or website feed URL using the form above to monitor live updates and curate new posts.</p>
        </div>
      `;
      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
      return;
    }

    const feedsHtml = state.rssFeeds.map(feed => {
      const feedAutoPostOn = feed.autoPost !== false;
      const itemsHtml = (feed.items || []).map((item, idx) => {
        const fallbackImg = createRssFallbackImage(item.title, feed.name);
        const imgSrc = item.image || fallbackImg;
        return `
        <article class="rss-item">
          <div class="rss-item-media-row">
            <div class="rss-item-thumb-wrap">
              <img class="rss-item-thumb"
                   src="${escapeHtml(imgSrc)}"
                   alt="${escapeHtml(item.title)}"
                   loading="lazy"
                   data-fallback-src="${escapeHtml(fallbackImg)}">
            </div>
            <div class="rss-item-body">
              <div class="rss-item-title-row">
                <h4 class="rss-item-title">
                  <a href="${escapeHtml(/^https?:\/\//i.test(String(item.link || '')) ? item.link : '#')}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>
                </h4>
                ${item.autoPosted ? '<span class="rss-autoposted-badge" title="Auto-posted with image & snippet"><i data-lucide="check-circle-2"></i> Auto-Posted</span>' : ''}
              </div>
              <div class="rss-item-meta">
                <span class="meta-item"><i data-lucide="clock"></i> ${escapeHtml(item.date || 'Recent')}</span>
                <span class="meta-item"><i data-lucide="user"></i> ${escapeHtml(item.author || feed.name)}</span>
              </div>
              ${item.snippet ? `<p class="rss-item-desc">${escapeHtml(item.snippet)}</p>` : ''}
            </div>
          </div>
          <div class="rss-item-actions">
            <button type="button" class="btn-secondary btn-sm rss-share-btn" data-feed-id="${feed.id}" data-item-idx="${idx}">
              <i data-lucide="edit-3"></i>
              <span>Share to Composer</span>
            </button>
            <a href="${escapeHtml(item.link || '#')}" target="_blank" rel="noopener noreferrer" class="btn-icon btn-sm" title="Open article in new tab">
              <i data-lucide="external-link"></i>
            </a>
          </div>
        </article>
      `;
      }).join('');

      return `
        <section class="card rss-feed-card" data-feed-id="${feed.id}">
          <header class="rss-feed-header">
            <div>
              <div class="rss-feed-title">
                <i data-lucide="rss"></i>
                <span>${escapeHtml(feed.name)}</span>
              </div>
              <span class="rss-feed-url">${escapeHtml(feed.url)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <label class="rss-feed-toggle-label" title="Enable or disable auto-posting for ${escapeHtml(feed.name)}">
                <span class="rss-feed-toggle-text">Auto</span>
                <input type="checkbox"
                       class="rss-feed-autopost-toggle"
                       data-feed-id="${feed.id}"
                       ${feedAutoPostOn ? 'checked' : ''}
                       aria-label="Toggle auto-post for ${escapeHtml(feed.name)}">
              </label>
              <span class="counter-badge">${(feed.items || []).length}</span>
              <button type="button" class="btn-icon btn-delete-rss" data-feed-id="${feed.id}" aria-label="Delete ${escapeHtml(feed.name)} feed" title="Delete Feed">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </header>
          <div class="rss-items-list">
            ${itemsHtml || '<div class="p-4 text-xs text-slate-500">No articles available in this feed.</div>'}
          </div>
        </section>
      `;
    }).join('');

    container.innerHTML = feedsHtml;

    // Broken feed thumbnails fall back to a generated cover. (Listener instead of an inline
    // onerror= attribute, which the Content-Security-Policy blocks. Error events don't bubble,
    // so listen in the capture phase; attach once per container.)
    if (!container.dataset.fallbackBound) {
      container.dataset.fallbackBound = '1';
      container.addEventListener('error', (e) => {
        const img = e.target;
        if (!(img instanceof HTMLImageElement) || !img.dataset.fallbackSrc) return;
        const fallback = img.dataset.fallbackSrc;
        delete img.dataset.fallbackSrc; // only once, so a broken fallback can't loop
        img.src = fallback;
      }, true);
    }

    // Attach "Share to Composer" click listeners
    $$('.rss-share-btn', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const feedId = btn.getAttribute('data-feed-id');
        const itemIdx = parseInt(btn.getAttribute('data-item-idx'), 10);
        shareRssItemToComposer(feedId, itemIdx);
      });
    });

    // Attach per-feed auto-post toggle listeners
    $$('.rss-feed-autopost-toggle', container).forEach(chk => {
      chk.addEventListener('change', () => {
        const feedId = chk.getAttribute('data-feed-id');
        const feed = (state.rssFeeds || []).find(f => f.id === feedId);
        if (feed) {
          feed.autoPost = chk.checked;
          storage.set(STORAGE_KEYS.RSS_FEEDS, state.rssFeeds);
          showToast(`Auto-post ${chk.checked ? 'enabled' : 'disabled'} for ${feed.name}`, 'info');
          if (chk.checked && state.rssAutoPost && state.rssAutoPost.enabled) {
            runRssAutoPost(false);
          }
        }
      });
    });

    // Attach "Delete Feed" click listeners
    $$('.btn-delete-rss', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const feedId = btn.getAttribute('data-feed-id');
        deleteRssFeed(feedId);
      });
    });

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /**
   * Pre-fills Composer with an RSS article and redirects to Composer
   */
  function shareRssItemToComposer(feedId, itemIdx) {
    const feed = (state.rssFeeds || []).find(f => f.id === feedId);
    if (!feed || !feed.items || !feed.items[itemIdx]) return;

    const item = feed.items[itemIdx];
    const postText = `📰 ${item.title}\n\n${item.snippet || ''}\n\nRead more: ${item.link || ''}\n#TechNews #Innovation #Trends`;

    // 1. Update composer textarea
    const composeInput = $('#compose-text');
    if (composeInput) {
      composeInput.value = postText;
      composeInput.dispatchEvent(new Event('input', { bubbles: true }));
    }

    const modalComposeInput = $('#modal-compose-text');
    if (modalComposeInput) {
      modalComposeInput.value = postText;
      modalComposeInput.dispatchEvent(new Event('input', { bubbles: true }));
    }

    // 2. Select default multi-channel platforms (Twitter & LinkedIn)
    state.selectedPlatforms = ['twitter', 'linkedin'];
    $$('.composer-platform-btn, [data-compose-platform], #platform-selector .platform-btn').forEach(btn => {
      const p = btn.getAttribute('data-compose-platform') || btn.getAttribute('data-platform');
      if (state.selectedPlatforms.includes(p)) {
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
      }
    });

    // 3. Attach article image to Composer media if available
    const imgUrl = item.image || createRssFallbackImage(item.title, feed.name);
    if (imgUrl && state.compose) {
      state.compose.media = [{ name: `${feed.name || 'article'}.jpg`, url: imgUrl, type: 'image' }];
      const mediaPreview = $('#compose-media-preview') || $('#media-preview-container');
      if (mediaPreview) {
        mediaPreview.innerHTML = `<div class="media-preview-item"><img src="${escapeHtml(imgUrl)}" alt="RSS Article Cover" style="max-height:110px;border-radius:8px;object-fit:cover;"></div>`;
        mediaPreview.style.display = 'flex';
      }
    }

    // 4. Navigate to composer view
    navigateTo('composer');
    showToast('Article loaded into Composer with image & snippet!', 'success');
  }

  /**
   * Adds a new RSS feed from the form inputs
   */
  async function handleAddRssFeed() {
    const urlInput = $('#rss-url-input');
    const nameInput = $('#rss-name-input');
    if (!urlInput) return;

    const rawUrl = urlInput.value.trim();
    let name = nameInput ? nameInput.value.trim() : '';

    if (!rawUrl) {
      showToast('Please enter an RSS or website feed URL', 'warning');
      urlInput.focus();
      return;
    }

    // Format URL
    let formattedUrl = rawUrl;
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = 'https://' + formattedUrl;
    }

    // Derive name if empty
    if (!name) {
      try {
        const parsed = new URL(formattedUrl);
        name = parsed.hostname.replace(/^www\./, '').split('.')[0];
        name = name.charAt(0).toUpperCase() + name.slice(1);
      } catch (e) {
        name = 'Web Feed';
      }
    }

    const feedId = 'feed_' + Date.now();
    const btnAdd = $('#btn-add-rss');
    if (btnAdd) {
      btnAdd.disabled = true;
      btnAdd.innerHTML = '<i data-lucide="loader" class="animate-spin"></i><span>Adding...</span>';
      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
    }

    let fetchedItems = [];

    // Try fetching via public RSS to JSON bridge
    try {
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(formattedUrl)}`, {
        cache: 'no-cache'
      });
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'ok' && Array.isArray(data.items) && data.items.length) {
          if (data.feed && data.feed.title && (!nameInput || !nameInput.value.trim())) {
            name = data.feed.title;
          }
          fetchedItems = data.items.slice(0, 5).map(it => {
            // Feed HTML is untrusted third-party content. Parse it in an inert document
            // (DOMParser never runs scripts or loads images/handlers), unlike innerHTML on an
            // element of this page, where e.g. <img src=x onerror=...> would execute.
            const parsedDoc = new DOMParser().parseFromString(String(it.description || it.content || ''), 'text/html');
            const cleanSnippet = (parsedDoc.body ? parsedDoc.body.textContent || '' : '').replace(/\s+/g, ' ').trim();
            const imgMatch = (it.description || it.content || '').match(/<img[^>]+src=["']([^"']+)["']/i);
            const extractedImg = it.thumbnail || (it.enclosure && it.enclosure.link) || (imgMatch ? imgMatch[1] : '') || createRssFallbackImage(it.title || 'Article', name);
            return {
              title: it.title || 'Untitled Article',
              link: it.link || formattedUrl,
              date: it.pubDate ? new Date(it.pubDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recent',
              author: it.author || name,
              image: extractedImg,
              snippet: cleanSnippet.slice(0, 140) + (cleanSnippet.length > 140 ? '...' : ''),
              source: name,
              autoPosted: false
            };
          });
        }
      }
    } catch (err) {
      console.info('[SocialPulse] RSS remote fetch fallback engaged:', err);
    }

    // Fallback simulated parsed items if offline or CORS-blocked
    if (!fetchedItems.length) {
      fetchedItems = [
        {
          title: `Latest Updates and Strategic Analysis from ${name}`,
          link: formattedUrl,
          date: 'Just now',
          author: `${name} Editorial Team`,
          image: createRssFallbackImage(`Latest Updates from ${name}`, name),
          snippet: `Recent comprehensive industry developments and insights published directly to the ${name} content network.`,
          source: name,
          autoPosted: false
        },
        {
          title: `Feature Highlights: Industry Shifts & Practical Key Takeaways`,
          link: formattedUrl,
          date: 'Today',
          author: `${name} Research`,
          image: createRssFallbackImage(`Feature Highlights — ${name}`, name),
          snippet: `In-depth exploration of market dynamics, emerging technologies, and proven operational strategies.`,
          source: name,
          autoPosted: false
        },
        {
          title: `Weekly Retrospective: Digital Landscape & Future Outlook`,
          link: formattedUrl,
          date: 'Yesterday',
          author: `${name} Contributors`,
          image: createRssFallbackImage(`Weekly Retrospective — ${name}`, name),
          snippet: `A curated look back at the week's most critical stories, data-driven milestones, and upcoming trends.`,
          source: name,
          autoPosted: false
        }
      ];
    }

    const newFeed = {
      id: feedId,
      name,
      url: formattedUrl,
      autoPost: true,
      items: fetchedItems
    };

    if (!Array.isArray(state.rssFeeds)) state.rssFeeds = [];
    state.rssFeeds.unshift(newFeed);
    storage.set(STORAGE_KEYS.RSS_FEEDS, state.rssFeeds);

    urlInput.value = '';
    if (nameInput) nameInput.value = '';

    if (btnAdd) {
      btnAdd.disabled = false;
      btnAdd.innerHTML = '<i data-lucide="plus"></i><span>Add Feed</span>';
    }

    renderRssFeed();
    showToast(`Added RSS feed "${name}" with ${fetchedItems.length} articles!`, 'success');
    if (state.rssAutoPost && state.rssAutoPost.enabled) {
      runRssAutoPost(false);
    }
  }

  /**
   * Deletes an RSS feed
   */
  function deleteRssFeed(feedId) {
    const feed = (state.rssFeeds || []).find(f => f.id === feedId);
    const feedName = feed ? feed.name : 'Feed';

    state.rssFeeds = (state.rssFeeds || []).filter(f => f.id !== feedId);
    storage.set(STORAGE_KEYS.RSS_FEEDS, state.rssFeeds);
    renderRssFeed();
    showToast(`Removed "${feedName}" RSS feed.`, 'info');
  }

  /* ==========================================================================
     SECTION 13C: CONNECTED SOCIAL ACCOUNTS & HISTORICAL SYNC ENGINE
     ========================================================================== */

  /**
   * Tracks transient state for active connection authorization flow
   */
  let activeConnectingPlatform = null;

  /**
   * Renders the sidebar connected accounts list
   */
  function renderConnectedAccountsList() {
    const container = $('#connected-accounts');
    if (!container) return;

    const accounts = state.connectedAccounts || [];

    // Keep the collapsible header badge synchronized
    const countBadge = $('#sidebar-accounts-count');
    if (countBadge) {
      countBadge.textContent = accounts.length.toString();
    }

    if (accounts.length === 0) {
      container.innerHTML = `
        <div class="no-accounts-msg">
          <p>No social accounts connected</p>
          <button type="button" class="btn-sidebar-add-account" id="btn-sidebar-connect">
            <i data-lucide="plus"></i> Connect Account
          </button>
        </div>
      `;
      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
      return;
    }

    const html = accounts.map(acc => {
      const pConfig = PLATFORMS[acc.platform] || { name: acc.platform, color: '#3b82f6', icon: 'globe' };
      return `
        <div class="connected-account-item" data-platform="${acc.platform}" title="Connected as ${escapeHtml(acc.handle)}">
          <span class="account-platform-dot" style="background-color: ${pConfig.color}; box-shadow: 0 0 8px ${pConfig.color}66;"></span>
          <div class="account-item-meta">
            <span class="account-item-name">${escapeHtml(pConfig.name)}</span>
            <span class="account-item-handle">${escapeHtml(acc.handle)}</span>
            ${acc.platform === 'bluesky' ? blueskyStatusLine() : ''}
            ${acc.platform === 'facebook' || acc.platform === 'instagram' ? metaStatusLine(acc.platform) : ''}
            ${SOCIAL_PLATFORMS.includes(acc.platform) ? socialStatusLine(acc.platform) : ''}
          </div>
          <button type="button" class="btn-disconnect-account" data-platform="${acc.platform}" title="Sign out / Disconnect ${escapeHtml(pConfig.name)}" aria-label="Disconnect ${escapeHtml(pConfig.name)}">
            <i data-lucide="log-out"></i>
          </button>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  /* --------------------------------------------------------------------------
     BLUESKY: real integration via the SocialPulse server (/api/bluesky/*).
     The server holds the (encrypted) Bluesky session; the browser never sees tokens.
     -------------------------------------------------------------------------- */
  state.bluesky = { account: null, analytics: null, jobs: [], notified: {} };

  async function bskyApi(path, options = {}) {
    const res = await fetch(`/api/bluesky${path}`, {
      credentials: 'same-origin',
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      const err = new Error(data.error || `Bluesky request failed (${res.status})`);
      err.status = res.status;
      err.code = data.code;
      throw err;
    }
    return data;
  }

  function isBlueskyLive() {
    const a = state.bluesky.account;
    return !!(a && a.connected && !a.needsReconnect);
  }

  function blueskyStatusLine() {
    const a = state.bluesky.account;
    if (!a || !a.connected) return '<span class="account-item-handle" style="opacity:.75;">Demo only (not connected)</span>';
    if (a.needsReconnect) return '<span class="account-item-handle" style="color:var(--warning, #f59e0b);">⚠ Reconnect needed</span>';
    const an = state.bluesky.analytics;
    return `<span class="account-item-handle" style="color:var(--success, #22c55e);">● Live${an ? ` · ${escapeHtml(formatNumber(an.followers))} followers` : ''}</span>`;
  }

  function persistConnectedAccounts() {
    storage.set(STORAGE_KEYS.CONNECTED_ACCOUNTS, state.connectedAccounts);
    const sess = window.SocialPulseAuth && window.SocialPulseAuth.getCustomerSession();
    if (sess && sess.email) {
      storage.set(`${STORAGE_KEYS.CONNECTED_ACCOUNTS}_${sess.email.toLowerCase()}`, state.connectedAccounts);
      window.SocialPulseAuth.syncUserSocialAccounts(sess.email, state.connectedAccounts);
    }
  }

  // Replace generated Bluesky history with the account's real recent posts and engagement.
  function ingestBlueskyAnalytics(an) {
    state.posts = state.posts.filter(p => !(p.platform === 'bluesky' && (p.status === 'published' && !p.bsky)));
    state.dailyData = state.dailyData.filter(d => d.platform !== 'bluesky');
    const known = new Set(state.posts.filter(p => p.bsky && p.bsky.uri).map(p => p.bsky.uri));
    (an.recentPosts || []).forEach(rp => {
      if (known.has(rp.uri)) {
        const local = state.posts.find(p => p.bsky && p.bsky.uri === rp.uri);
        if (local) local.engagement = { likes: rp.likes, comments: rp.replies, shares: rp.reposts + rp.quotes, reach: 0 };
        return;
      }
      state.posts.push({
        id: 'bsky-' + rp.uri.split('/').pop(),
        platform: 'bluesky',
        text: rp.text || '[Bluesky post]',
        date: new Date(rp.createdAt || Date.now()),
        status: 'published',
        format: 'text',
        media: [],
        topics: [],
        hashtags: [],
        bsky: { uri: rp.uri, url: rp.url, live: true },
        engagement: { likes: rp.likes, comments: rp.replies, shares: rp.reposts + rp.quotes, reach: 0 }
      });
    });
  }

  // Pull account, scheduled-post status and stats from the server and reconcile local state.
  async function syncBluesky({ withAnalytics = true, quiet = true } = {}) {
    let accountRes;
    try {
      accountRes = await bskyApi('/account');
    } catch (err) {
      state.bluesky.account = null; // not signed in (e.g. demo mode) or server unavailable
      return;
    }
    const account = accountRes.account;
    state.bluesky.account = account;
    const existing = (state.connectedAccounts || []).find(a => a.platform === 'bluesky');
    if (account.connected) {
      const handle = '@' + account.handle;
      if (!existing || existing.handle !== handle) {
        state.connectedAccounts = (state.connectedAccounts || []).filter(a => a.platform !== 'bluesky');
        state.connectedAccounts.push({ platform: 'bluesky', handle, username: account.handle, hasCredentials: true, connectedAt: account.connectedAt, syncDepthDays: 0, active: true });
        persistConnectedAccounts();
      }
    }

    // Scheduled / published post status
    try {
      const { posts } = await bskyApi('/posts');
      state.bluesky.jobs = posts;
      posts.forEach(job => {
        const local = state.posts.find(p => p.bsky && p.bsky.jobId === job.id);
        if (!local) return;
        if (job.status === 'published' && local.status !== 'published') {
          local.status = 'published';
          local.date = new Date(job.publishedAt || Date.now());
          local.bsky = { ...local.bsky, uri: job.uri, url: job.url };
          if (!state.bluesky.notified[job.id]) { state.bluesky.notified[job.id] = true; showToast('Scheduled Bluesky post published.', 'success'); }
        } else if ((job.status === 'failed' || job.status === 'cancelled') && local.status === 'scheduled') {
          local.status = 'draft';
          local.bsky = { ...local.bsky, error: job.error || job.status };
          if (!state.bluesky.notified[job.id]) { state.bluesky.notified[job.id] = true; showToast(`Bluesky post ${job.status}: ${job.error || 'moved to drafts'}`, 'error'); }
        }
      });
      storage.set(STORAGE_KEYS.USER_POSTS, state.posts.filter(p => p.id.length === 36));
    } catch { /* keep previous status */ }

    if (withAnalytics && isBlueskyLive()) {
      try {
        const { analytics } = await bskyApi('/analytics');
        state.bluesky.analytics = analytics;
        ingestBlueskyAnalytics(analytics);
      } catch (err) {
        if (!quiet) showToast(err.message, 'warning');
      }
    }
    renderConnectedAccountsList();
    if (state.currentView === 'composer') renderComposer();
    if (state.currentView === 'dashboard') renderDashboard();
  }

  // Connect form handler for Bluesky (replaces the simulated flow for this platform).
  async function connectBlueskyFromForm() {
    const handle = ($('#auth-input-username') || {}).value || '';
    const appPassword = ($('#auth-input-password') || {}).value || '';
    const btn = $('#btn-confirm-connect');
    if (btn) btn.disabled = true;
    try {
      const { account } = await bskyApi('/connect', { method: 'POST', body: JSON.stringify({ identifier: handle, appPassword }) });
      const pwd = $('#auth-input-password');
      if (pwd) pwd.value = ''; // don't leave the app password in the DOM
      state.bluesky.account = account;
      // Drop any generated demo history for Bluesky; real data replaces it.
      state.posts = state.posts.filter(p => !(p.platform === 'bluesky' && !p.bsky));
      state.dailyData = state.dailyData.filter(d => d.platform !== 'bluesky');
      state.connectedAccounts = (state.connectedAccounts || []).filter(a => a.platform !== 'bluesky');
      state.connectedAccounts.push({ platform: 'bluesky', handle: '@' + account.handle, username: account.handle, hasCredentials: true, connectedAt: account.connectedAt, syncDepthDays: 0, active: true });
      persistConnectedAccounts();
      const authFlow = $('#connect-auth-flow');
      if (authFlow) authFlow.classList.add('hidden');
      activeConnectingPlatform = null;
      closeConnectAccountModal();
      renderConnectPlatformsList();
      showToast(`Connected Bluesky as @${account.handle}. Posts to Bluesky are now published for real.`, 'success');
      await syncBluesky({ quiet: false });
    } catch (err) {
      if (err.status === 401 && /sign in/i.test(err.message)) {
        showToast('Sign in to your SocialPulse account to connect Bluesky (not available in demo mode).', 'warning');
      } else {
        showToast(err.message, 'error');
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  // The connect form is shared by all platforms. For Bluesky it asks for a handle and an *app
  // password* (with a link to create one) and hides fields Bluesky doesn't use.
  function configureAuthFormForPlatform(platformKey) {
    const isBsky = platformKey === 'bluesky';
    const userLabel = document.querySelector('label[for="auth-input-username"]');
    const pwdLabel = document.querySelector('label[for="auth-input-password"]');
    const userInput = $('#auth-input-username');
    const pwdInput = $('#auth-input-password');
    [userLabel, pwdLabel, userInput, pwdInput].forEach(el => {
      if (el && el.dataset.defaultText === undefined) {
        el.dataset.defaultText = el.tagName === 'LABEL' ? el.textContent : (el.placeholder || '');
      }
    });
    if (userLabel) userLabel.textContent = isBsky ? 'Bluesky handle' : userLabel.dataset.defaultText;
    if (pwdLabel) pwdLabel.textContent = isBsky ? 'App password (not your main password)' : pwdLabel.dataset.defaultText;
    if (userInput) userInput.placeholder = isBsky ? 'yourname.bsky.social' : userInput.dataset.defaultText;
    if (pwdInput) {
      pwdInput.placeholder = isBsky ? 'xxxx-xxxx-xxxx-xxxx' : pwdInput.dataset.defaultText;
      pwdInput.autocomplete = isBsky ? 'off' : 'current-password';
    }
    ['#auth-input-handle', '#auth-select-history'].forEach(sel => {
      const group = $(sel) && $(sel).closest('.form-group');
      if (group) group.style.display = isBsky ? 'none' : '';
    });
    let help = $('#auth-bsky-help');
    if (isBsky && !help && pwdInput) {
      help = document.createElement('p');
      help.id = 'auth-bsky-help';
      help.className = 'form-hint';
      help.style.cssText = 'font-size:0.78rem;color:var(--text-muted);margin-top:6px;';
      help.innerHTML = 'Create one in Bluesky under <strong>Settings → Privacy and security → App passwords</strong> ' +
        '(<a href="https://bsky.app/settings/app-passwords" target="_blank" rel="noopener noreferrer">open</a>). ' +
        'SocialPulse uses it once to sign in and never stores it; you can revoke it in Bluesky at any time.';
      const group = pwdInput.closest('.form-group') || pwdInput.parentElement;
      group.appendChild(help);
    }
    if (help) help.style.display = isBsky ? '' : 'none';
  }

  // Sends a composer post to Bluesky (now or scheduled). Returns the bsky metadata for the local post.
  async function sendPostToBluesky(text, media, statusType, postDate) {
    const images = (media || []).filter(m => m.type !== 'video' && /^data:image\//.test(m.dataUrl || '')).slice(0, 4)
      .map(m => ({ dataUrl: m.dataUrl, alt: m.name || '' }));
    const body = { text, images, scheduledAt: statusType === 'scheduled' ? postDate.toISOString() : null };
    const res = await bskyApi('/posts', { method: 'POST', body: JSON.stringify(body) });
    return res.status === 'published' ? { uri: res.uri, url: res.url, live: true } : { jobId: res.id, live: true };
  }

  /* --------------------------------------------------------------------------
     META (Facebook Pages + Instagram): real integration via /api/meta/*.
     One Meta connection covers both platforms. Tokens stay on the server.
     -------------------------------------------------------------------------- */
  state.meta = { account: null, configured: false, analytics: null, notified: {} };
  const META_PLATFORMS = ['facebook', 'instagram'];

  async function metaApi(path, options = {}) {
    const res = await fetch(`/api/meta${path}`, {
      credentials: 'same-origin',
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      const err = new Error(data.error || `Meta request failed (${res.status})`);
      err.status = res.status;
      err.code = data.code;
      err.configured = data.configured;
      throw err;
    }
    return data;
  }

  function isMetaLive(platform) {
    const a = state.meta.account;
    if (!a || !a.connected || a.needsReconnect) return false;
    return platform === 'instagram' ? !!a.instagram : !!a.facebookPage;
  }

  function metaStatusLine(platform) {
    const a = state.meta.account;
    if (!a || !a.connected) return '<span class="account-item-handle" style="opacity:.75;">Demo only (not connected)</span>';
    if (a.needsReconnect) return '<span class="account-item-handle" style="color:var(--warning, #f59e0b);">⚠ Reconnect needed</span>';
    const an = state.meta.analytics && state.meta.analytics[platform];
    const followers = an ? ` · ${escapeHtml(formatNumber(an.followers))} followers` : '';
    let picker = '';
    if (platform === 'facebook' && a.pages.length > 1) {
      picker = `<select class="meta-target-select" data-meta-target="page" aria-label="Facebook Page to post to" style="max-width:150px;font-size:0.72rem;margin-top:2px;">
        ${a.pages.map(p => `<option value="${escapeHtml(p.id)}" ${a.facebookPage && a.facebookPage.id === p.id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
      </select>`;
    }
    const igPages = a.pages.filter(p => p.instagram);
    if (platform === 'instagram' && igPages.length > 1) {
      picker = `<select class="meta-target-select" data-meta-target="ig" aria-label="Instagram account to post to" style="max-width:150px;font-size:0.72rem;margin-top:2px;">
        ${igPages.map(p => `<option value="${escapeHtml(p.id)}" ${a.instagram && a.instagram.pageId === p.id ? 'selected' : ''}>@${escapeHtml(p.instagram.username)}</option>`).join('')}
      </select>`;
    }
    return `<span class="account-item-handle" style="color:var(--success, #22c55e);">● Live${followers}</span>${picker}`;
  }

  function ingestMetaAnalytics(an) {
    for (const platform of META_PLATFORMS) {
      const data = an[platform];
      if (!data) continue;
      state.posts = state.posts.filter(p => !(p.platform === platform && p.status === 'published' && !p.meta));
      state.dailyData = state.dailyData.filter(d => d.platform !== platform);
      const known = new Set(state.posts.filter(p => p.meta && p.meta.remoteId).map(p => p.meta.remoteId));
      (data.recentPosts || []).forEach(rp => {
        const engagement = platform === 'facebook'
          ? { likes: rp.reactions, comments: rp.comments, shares: rp.shares, reach: 0 }
          : { likes: rp.likes, comments: rp.comments, shares: 0, reach: 0 };
        if (known.has(rp.id)) {
          const local = state.posts.find(p => p.meta && p.meta.remoteId === rp.id);
          if (local) local.engagement = engagement;
          return;
        }
        state.posts.push({
          id: `${platform}-${rp.id}`,
          platform,
          text: rp.text || (platform === 'instagram' ? '[Instagram post]' : '[Facebook post]'),
          date: new Date(rp.createdAt || Date.now()),
          status: 'published',
          format: platform === 'instagram' ? 'image' : 'text',
          media: [], topics: [], hashtags: [],
          meta: { remoteId: rp.id, url: rp.url, live: true },
          engagement
        });
      });
    }
  }

  async function syncMeta({ withAnalytics = true, quiet = true } = {}) {
    let account;
    try {
      account = (await metaApi('/account')).account;
    } catch (err) {
      state.meta.account = null;
      state.meta.configured = !!err.configured;
      return;
    }
    state.meta.account = account;
    state.meta.configured = !!account.configured;
    if (account.connected) {
      let changed = false;
      const upsert = (platform, handle) => {
        const existing = (state.connectedAccounts || []).find(a => a.platform === platform);
        if (existing && existing.handle === handle) return;
        state.connectedAccounts = (state.connectedAccounts || []).filter(a => a.platform !== platform);
        state.connectedAccounts.push({ platform, handle, username: handle, hasCredentials: true, connectedAt: account.connectedAt, syncDepthDays: 0, active: true });
        changed = true;
      };
      if (account.facebookPage) upsert('facebook', account.facebookPage.name);
      if (account.instagram) upsert('instagram', '@' + account.instagram.username);
      if (changed) persistConnectedAccounts();
    }
    try {
      const { posts } = await metaApi('/posts');
      posts.forEach(job => {
        const local = state.posts.find(p => p.meta && p.meta.jobId === job.id);
        if (!local) return;
        const name = job.platform === 'instagram' ? 'Instagram' : 'Facebook';
        if (job.status === 'published' && local.status !== 'published') {
          local.status = 'published';
          local.date = new Date(job.publishedAt || Date.now());
          local.meta = { ...local.meta, remoteId: job.remoteId, url: job.url };
          if (!state.meta.notified[job.id]) { state.meta.notified[job.id] = true; showToast(`Scheduled ${name} post published.`, 'success'); }
        } else if ((job.status === 'failed' || job.status === 'cancelled') && local.status === 'scheduled') {
          local.status = 'draft';
          local.meta = { ...local.meta, error: job.error || job.status };
          if (!state.meta.notified[job.id]) { state.meta.notified[job.id] = true; showToast(`${name} post ${job.status}: ${job.error || 'moved to drafts'}`, 'error'); }
        }
      });
      storage.set(STORAGE_KEYS.USER_POSTS, state.posts.filter(p => p.id.length === 36));
    } catch { /* keep previous */ }
    if (withAnalytics && account.connected && !account.needsReconnect) {
      try {
        state.meta.analytics = (await metaApi('/analytics')).analytics;
        ingestMetaAnalytics(state.meta.analytics);
      } catch (err) {
        if (!quiet) showToast(err.message, 'warning');
      }
    }
    renderConnectedAccountsList();
    if (state.currentView === 'composer') renderComposer();
    if (state.currentView === 'dashboard') renderDashboard();
  }

  // Facebook/Instagram connect = redirect to Facebook Login (the server handles the OAuth callback).
  function startMetaConnect() {
    window.location.href = '/api/meta/connect/start';
  }

  const META_ERROR_MESSAGES = {
    cancelled: 'Facebook connection was cancelled.',
    invalid_state: 'The Facebook connection expired. Please try again.',
    no_pages: 'No Facebook Pages were shared. Choose at least one Page (and its Instagram account) when connecting.',
    permissions: 'Facebook did not grant the permissions needed to post. Reconnect and allow all requested permissions.',
    not_configured: 'Facebook/Instagram is not configured on this server yet (META_APP_ID / META_APP_SECRET).',
    provider_error: 'Facebook connection failed. Please try again.'
  };

  function handleMetaReturnParams() {
    const params = new URLSearchParams(window.location.search);
    const ok = params.get('meta') === 'connected';
    const errCode = params.get('meta_error');
    if (!ok && !errCode) return;
    params.delete('meta');
    params.delete('meta_error');
    const qs = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash);
    if (ok) {
      // Generated demo history for these platforms is replaced by real data.
      state.posts = state.posts.filter(p => !(META_PLATFORMS.includes(p.platform) && !p.meta));
      state.dailyData = state.dailyData.filter(d => !META_PLATFORMS.includes(d.platform));
      showToast('Facebook/Instagram connected. Posts to these platforms are now published for real.', 'success');
      syncMeta({ quiet: false });
    } else {
      showToast(META_ERROR_MESSAGES[errCode] || META_ERROR_MESSAGES.provider_error, 'error');
    }
  }

  async function sendPostToMeta(platform, text, media, statusType, postDate) {
    const images = (media || []).filter(m => m.type !== 'video' && /^data:image\//.test(m.dataUrl || '')).slice(0, 10)
      .map(m => ({ dataUrl: m.dataUrl, alt: m.name || '' }));
    const body = { platform, text, images, scheduledAt: statusType === 'scheduled' ? postDate.toISOString() : null };
    const res = await metaApi('/posts', { method: 'POST', body: JSON.stringify(body) });
    return res.status === 'published' ? { remoteId: res.id, url: res.url, live: true } : { jobId: res.id, live: true };
  }

  /* --------------------------------------------------------------------------
     LINKEDIN, X, TIKTOK, YOUTUBE: real integrations via /api/social/* (OAuth 2.0).
     Tokens stay on the server; the browser only sees connection status and results.
     -------------------------------------------------------------------------- */
  state.social = { accounts: {}, analytics: {}, notified: {} };
  const SOCIAL_PLATFORMS = ['linkedin', 'twitter', 'tiktok', 'youtube'];
  const SOCIAL_VIDEO_ONLY = ['tiktok', 'youtube'];
  const SOCIAL_URL_PATTERNS = {
    linkedin: /^https:\/\/www\.linkedin\.com\//,
    twitter: /^https:\/\/(x|twitter)\.com\//,
    tiktok: /^https:\/\/(www\.)?tiktok\.com\//,
    youtube: /^https:\/\/(www\.)?youtube\.com\//
  };
  const SOCIAL_PRIVACY_LABELS = {
    SELF_ONLY: 'Only me', MUTUAL_FOLLOW_FRIENDS: 'Friends', FOLLOWER_OF_CREATOR: 'Followers', PUBLIC_TO_EVERYONE: 'Everyone',
    public: 'Public', unlisted: 'Unlisted', private: 'Private'
  };
  const socialName = (p) => (PLATFORMS[p] ? PLATFORMS[p].name : p);

  async function socialApi(path, options = {}) {
    const res = await fetch(`/api/social${path}`, {
      credentials: 'same-origin',
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.code = data.code;
      throw err;
    }
    return data;
  }

  function isSocialLive(platform) {
    const a = state.social.accounts[platform];
    return !!(a && a.connected && !a.needsReconnect);
  }

  function socialStatusLine(platform) {
    const a = state.social.accounts[platform];
    if (!a || !a.connected) return '<span class="account-item-handle" style="opacity:.75;">Demo only (not connected)</span>';
    if (a.needsReconnect) return '<span class="account-item-handle" style="color:var(--warning, #f59e0b);">⚠ Reconnect needed</span>';
    const an = state.social.analytics[platform];
    const followers = an && an.followers != null ? ` · ${escapeHtml(formatNumber(an.followers))} ${platform === 'youtube' ? 'subscribers' : 'followers'}` : '';
    let picker = '';
    if (Array.isArray(a.privacyOptions)) {
      const current = (a.settings && a.settings.privacy) || a.privacyOptions[0];
      picker = `<select class="social-privacy-select" data-social-platform="${platform}" aria-label="${escapeHtml(socialName(platform))} post visibility" style="max-width:150px;font-size:0.72rem;margin-top:2px;">
        ${a.privacyOptions.map(o => `<option value="${escapeHtml(o)}" ${o === current ? 'selected' : ''}>Visibility: ${escapeHtml(SOCIAL_PRIVACY_LABELS[o] || o)}</option>`).join('')}
      </select>`;
    }
    return `<span class="account-item-handle" style="color:var(--success, #22c55e);">● Live${followers}</span>${picker}`;
  }

  function ingestSocialAnalytics(platform, data) {
    if (!data || !Array.isArray(data.recentPosts) || !data.recentPosts.length) return;
    state.posts = state.posts.filter(p => !(p.platform === platform && p.status === 'published' && !p.social));
    state.dailyData = state.dailyData.filter(d => d.platform !== platform);
    const known = new Set(state.posts.filter(p => p.social && p.social.remoteId).map(p => p.social.remoteId));
    data.recentPosts.forEach(rp => {
      const engagement = { likes: rp.likes || 0, comments: rp.comments || 0, shares: rp.shares || 0, reach: rp.views || 0 };
      if (known.has(rp.id)) {
        const local = state.posts.find(p => p.social && p.social.remoteId === rp.id);
        if (local) local.engagement = engagement;
        return;
      }
      state.posts.push({
        id: `${platform}-${rp.id}`,
        platform,
        text: rp.text || `[${socialName(platform)} post]`,
        date: new Date(rp.createdAt || Date.now()),
        status: 'published',
        format: SOCIAL_VIDEO_ONLY.includes(platform) ? 'video' : 'text',
        media: [], topics: [], hashtags: [],
        social: { remoteId: rp.id, url: rp.url, live: true },
        engagement
      });
    });
  }

  async function syncSocial({ withAnalytics = true, quiet = true } = {}) {
    let accounts;
    try {
      accounts = (await socialApi('/accounts')).accounts;
    } catch {
      state.social.accounts = {};
      return;
    }
    state.social.accounts = accounts;
    let changed = false;
    for (const platform of SOCIAL_PLATFORMS) {
      const a = accounts[platform];
      if (!a || !a.connected) continue;
      const handle = a.handle || a.name || socialName(platform);
      const existing = (state.connectedAccounts || []).find(c => c.platform === platform);
      if (existing && existing.handle === handle) continue;
      state.connectedAccounts = (state.connectedAccounts || []).filter(c => c.platform !== platform);
      state.connectedAccounts.push({ platform, handle, username: handle, hasCredentials: true, connectedAt: a.connectedAt, syncDepthDays: 0, active: true });
      changed = true;
    }
    if (changed) persistConnectedAccounts();
    try {
      const { posts } = await socialApi('/posts');
      posts.forEach(job => {
        const local = state.posts.find(p => p.social && p.social.jobId === job.id);
        if (!local) return;
        const name = socialName(job.platform);
        if (job.status === 'published' && local.status !== 'published') {
          local.status = 'published';
          local.date = new Date(job.publishedAt || Date.now());
          local.social = { ...local.social, remoteId: job.remoteId, url: job.url };
          if (!state.social.notified[job.id]) { state.social.notified[job.id] = true; showToast(`Scheduled ${name} post published.${job.warning ? ` ${job.warning}` : ''}`, 'success'); }
        } else if ((job.status === 'failed' || job.status === 'cancelled') && local.status === 'scheduled') {
          local.status = 'draft';
          local.social = { ...local.social, error: job.error || job.status };
          if (!state.social.notified[job.id]) { state.social.notified[job.id] = true; showToast(`${name} post ${job.status}: ${job.error || 'moved to drafts'}`, 'error'); }
        }
      });
      storage.set(STORAGE_KEYS.USER_POSTS, state.posts.filter(p => p.id.length === 36));
    } catch { /* keep previous */ }
    if (withAnalytics) {
      for (const platform of SOCIAL_PLATFORMS.filter(isSocialLive)) {
        try {
          state.social.analytics[platform] = (await socialApi(`/${platform}/analytics`)).analytics;
          ingestSocialAnalytics(platform, state.social.analytics[platform]);
        } catch (err) {
          if (err.code === 'reconnect') state.social.accounts[platform] = { ...state.social.accounts[platform], needsReconnect: true };
          if (!quiet) showToast(err.message, 'warning');
        }
      }
    }
    renderConnectedAccountsList();
    if (state.currentView === 'composer') renderComposer();
    if (state.currentView === 'dashboard') renderDashboard();
  }

  function startSocialConnect(platform) {
    window.location.href = `/api/social/${encodeURIComponent(platform)}/connect/start`;
  }

  function socialErrorMessage(platform, code) {
    const name = socialName(platform);
    return ({
      cancelled: `${name} connection was cancelled.`,
      invalid_state: `The ${name} connection expired. Please try again.`,
      permissions: `${name} did not grant posting permission. Reconnect and allow all requested permissions.`,
      no_channel: 'This Google account has no YouTube channel. Create one on YouTube, then connect again.',
      not_configured: `${name} is not configured on this server yet (see server/.env.example).`
    })[code] || `${name} connection failed. Please try again.`;
  }

  function handleSocialReturnParams() {
    const params = new URLSearchParams(window.location.search);
    const platform = params.get('platform');
    const ok = params.get('social') === 'connected';
    const errCode = params.get('social_error');
    if (!SOCIAL_PLATFORMS.includes(platform) || (!ok && !errCode)) return;
    ['platform', 'social', 'social_error'].forEach(k => params.delete(k));
    const qs = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash);
    if (ok) {
      // Generated demo history for this platform is replaced by real data.
      state.posts = state.posts.filter(p => !(p.platform === platform && !p.social));
      state.dailyData = state.dailyData.filter(d => d.platform !== platform);
      showToast(`${socialName(platform)} connected. Posts to ${socialName(platform)} are now published for real.`, 'success');
      syncSocial({ quiet: false });
    } else {
      showToast(socialErrorMessage(platform, errCode), 'error');
    }
  }

  async function sendPostToSocial(platform, text, media, statusType, postDate, thread) {
    const files = (media || []).filter(m => /^data:(image|video)\//.test(m.dataUrl || '')).map(m => ({ dataUrl: m.dataUrl }));
    const body = { platform, text, media: files, thread: platform === 'twitter' ? (thread || []) : [], scheduledAt: statusType === 'scheduled' ? postDate.toISOString() : null };
    const res = await socialApi('/posts', { method: 'POST', body: JSON.stringify(body) });
    if (res.warning) showToast(`${socialName(platform)}: ${res.warning}`, 'warning');
    return res.status === 'published' ? { remoteId: res.id, url: res.url, live: true } : { jobId: res.id, live: true };
  }

  /**
   * Opens the Connect Accounts modal, optionally pre-selecting a platform
   */
  function openConnectAccountModal(preselectPlatform = null) {
    const modal = $('#connect-account-modal');
    if (!modal) return;

    modal.removeAttribute('hidden');
    modal.classList.add('active');

    // Hide any previous in-progress auth flow
    const authFlow = $('#connect-auth-flow');
    if (authFlow) authFlow.classList.add('hidden');

    renderConnectPlatformsList();

    if (preselectPlatform && PLATFORMS[preselectPlatform]) {
      startConnectPlatformAuthFlow(preselectPlatform);
    }

    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  /**
   * Closes the Connect Accounts modal
   */
  function closeConnectAccountModal() {
    const modal = $('#connect-account-modal');
    if (!modal) return;

    modal.setAttribute('hidden', '');
    modal.classList.remove('active');

    const authFlow = $('#connect-auth-flow');
    if (authFlow) authFlow.classList.add('hidden');
    activeConnectingPlatform = null;
  }

  /**
   * Renders the platform cards list inside the Connect Account modal
   */
  function renderConnectPlatformsList() {
    const container = $('#connect-platforms-list');
    if (!container) return;

    const connectedKeys = (state.connectedAccounts || []).map(a => a.platform);
    const platformKeys = Object.keys(PLATFORMS);

    const html = platformKeys.map(pKey => {
      const pConfig = PLATFORMS[pKey];
      const isConnected = connectedKeys.includes(pKey);
      const acc = (state.connectedAccounts || []).find(a => a.platform === pKey);

      return `
        <div class="platform-connect-row ${isConnected ? 'is-connected' : ''}" data-platform="${pKey}">
          <div class="platform-connect-info">
            <div class="platform-connect-icon-wrap" style="background-color: ${pConfig.bgLight}; color: ${pConfig.color};">
              <i data-lucide="${pConfig.icon}"></i>
            </div>
            <div class="platform-connect-text">
              <div class="platform-connect-name-row">
                <span class="platform-connect-title">${escapeHtml(pConfig.name)}</span>
                <span class="status-indicator-dot ${isConnected ? 'status-dot-active' : 'status-dot-inactive'}" title="${isConnected ? 'Connected' : 'Disconnected'}"></span>
              </div>
              <div class="platform-connect-subtitle">
                ${isConnected
          ? `<span class="connected-handle">${escapeHtml(acc.handle)}</span> <span class="sync-depth-badge">• Synced ${acc.syncDepthDays || 730}d</span>`
          : '<span class="disconnected-label">Not connected</span>'}
              </div>
            </div>
          </div>
          <div class="platform-connect-action">
            ${isConnected ? `
              <button type="button" class="btn-disconnect-modal btn-modal-disconnect" data-platform="${pKey}">
                <i data-lucide="log-out"></i>
                <span>Sign Out</span>
              </button>
            ` : `
              <button type="button" class="btn-connect-modal btn-modal-connect" data-platform="${pKey}">
                <i data-lucide="plus"></i>
                <span>Connect</span>
              </button>
            `}
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  /**
   * Starts the authorization flow drawer for a specific platform
   */
  function startConnectPlatformAuthFlow(platformKey) {
    const pConfig = PLATFORMS[platformKey];
    if (!pConfig) return;

    // Facebook/Instagram are real when the server has a Meta app configured: go to Facebook Login.
    if (META_PLATFORMS.includes(platformKey) && state.meta.configured) {
      startMetaConnect();
      return;
    }
    // LinkedIn / X / TikTok / YouTube: real OAuth sign-in when the server has that app configured.
    if (SOCIAL_PLATFORMS.includes(platformKey) && state.social.accounts[platformKey] && state.social.accounts[platformKey].configured) {
      startSocialConnect(platformKey);
      return;
    }

    activeConnectingPlatform = platformKey;
    const authFlow = $('#connect-auth-flow');
    if (!authFlow) return;

    authFlow.classList.remove('hidden');

    // Update Platform badge
    const badgeName = $('#auth-flow-platform-name');
    if (badgeName) badgeName.textContent = pConfig.name;

    const badgeIcon = $('#auth-flow-badge');
    if (badgeIcon) {
      badgeIcon.style.backgroundColor = pConfig.bgLight;
      badgeIcon.style.color = pConfig.color;
      badgeIcon.style.border = `1px solid ${pConfig.color}44`;
    }

    // Set default handle & username
    const usernameInput = $('#auth-input-username');
    if (usernameInput) {
      usernameInput.value = '';
      usernameInput.placeholder = `alex@novatech.io or @${pConfig.handle.replace(/^@/, '')}`;
    }

    const passwordInput = $('#auth-input-password');
    if (passwordInput) {
      passwordInput.value = '';
      passwordInput.type = 'password';
    }

    const pwdIcon = $('#icon-toggle-password');
    if (pwdIcon) {
      pwdIcon.setAttribute('data-lucide', 'eye');
    }

    const handleInput = $('#auth-input-handle');
    if (handleInput) {
      handleInput.value = pConfig.handle.replace(/^@/, '');
      handleInput.placeholder = pConfig.name.toLowerCase().replace(/[^a-z]/g, '') + '_user';
      handleInput.focus();
    }

    // Reset progress & actions
    const progressEl = $('#auth-sync-progress');
    if (progressEl) progressEl.classList.add('hidden');

    const actionsRow = $('#auth-actions-row');
    if (actionsRow) actionsRow.classList.remove('hidden');

    configureAuthFormForPlatform(platformKey);
    if (platformKey === 'bluesky' && usernameInput) usernameInput.focus();

    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  /**
   * Executes multi-step authorization and historical data sync animation with credentials support
   */
  function executeConnectAccountWithHistoricalSync() {
    if (!activeConnectingPlatform) return;
    // Bluesky is a real integration: sign in through the server instead of the simulated sync.
    if (activeConnectingPlatform === 'bluesky') {
      connectBlueskyFromForm();
      return;
    }
    const pKey = activeConnectingPlatform;
    const pConfig = PLATFORMS[pKey];

    const usernameInput = $('#auth-input-username');
    const passwordInput = $('#auth-input-password');
    const handleInput = $('#auth-input-handle');

    const enteredUsername = usernameInput ? usernameInput.value.trim() : '';
    const enteredPassword = passwordInput ? passwordInput.value : '';

    let customHandle = handleInput ? handleInput.value.trim() : '';
    if (!customHandle && enteredUsername) {
      customHandle = enteredUsername.startsWith('@') ? enteredUsername : '@' + enteredUsername;
    }
    if (!customHandle) customHandle = pConfig.handle;
    if (!customHandle.startsWith('@') && pKey !== 'facebook') customHandle = '@' + customHandle;

    const historySelect = $('#auth-select-history');
    const syncDays = historySelect ? parseInt(historySelect.value, 10) || 730 : 730;

    const progressEl = $('#auth-sync-progress');
    const actionsRow = $('#auth-actions-row');
    const statusText = $('#sync-step-status');
    const progressBar = $('#sync-progress-bar');

    if (actionsRow) actionsRow.classList.add('hidden');
    if (progressEl) progressEl.classList.remove('hidden');

    const authTypeDesc = (enteredUsername || enteredPassword)
      ? 'Verifying account credentials & 256-bit SSL token...'
      : `Authorizing OAuth 2.0 handshake with ${pConfig.name}...`;

    const steps = [
      { pct: 25, text: authTypeDesc },
      { pct: 55, text: `Authenticated as ${customHandle}! Requesting ${syncDays}-day metrics...` },
      { pct: 85, text: `Ingesting historical posts & audience activity...` },
      { pct: 100, text: `Sync Complete! Populating SocialPulse Dashboard...` }
    ];

    let currentStepIdx = 0;

    function runStep() {
      if (currentStepIdx < steps.length) {
        const step = steps[currentStepIdx];
        if (progressBar) progressBar.style.width = `${step.pct}%`;
        if (statusText) statusText.textContent = step.text;
        currentStepIdx++;
        setTimeout(runStep, 380);
      } else {
        finalizeConnectAccount(pKey, customHandle, syncDays, enteredUsername);
      }
    }

    runStep();
  }

  /**
   * Finalizes account connection, persists state, generates historical data, and updates UI
   */
  function finalizeConnectAccount(platformKey, handle, syncDepthDays, username = '') {
    const pConfig = PLATFORMS[platformKey];
    if (!pConfig) return;

    // 1. Remove any previous account for this platform and add new record
    state.connectedAccounts = (state.connectedAccounts || []).filter(a => a.platform !== platformKey);
    state.connectedAccounts.push({
      platform: platformKey,
      handle,
      username: username || handle,
      hasCredentials: Boolean(username),
      connectedAt: new Date().toISOString(),
      syncDepthDays,
      active: true
    });
    storage.set(STORAGE_KEYS.CONNECTED_ACCOUNTS, state.connectedAccounts);
    const activeSess = window.SocialPulseAuth && window.SocialPulseAuth.getCustomerSession();
    if (activeSess && activeSess.email) {
      storage.set(`${STORAGE_KEYS.CONNECTED_ACCOUNTS}_${activeSess.email.toLowerCase()}`, state.connectedAccounts);
      window.SocialPulseAuth.syncUserSocialAccounts(activeSess.email, state.connectedAccounts);
    }

    // 2. Remove existing dailyData and posts for this platform before ingesting fresh data
    state.dailyData = state.dailyData.filter(d => d.platform !== platformKey);
    state.posts = state.posts.filter(p => p.platform !== platformKey);

    // 3. Generate and ingest historical dailyData & posts for the selected timeframe
    const freshDaily = generatePlatformDailyData(platformKey, syncDepthDays, handle);
    state.dailyData.push(...freshDaily);

    const postCount = Math.min(140, Math.max(30, Math.round(syncDepthDays * 0.8)));
    const freshPosts = generatePlatformHistoricalPosts(platformKey, postCount, syncDepthDays, handle);
    state.posts.push(...freshPosts);
    state.posts.sort((a, b) => b.date - a.date);

    // 4. Generate stream items for the platform
    state.streams[platformKey] = generateSinglePlatformStreamItems(platformKey, handle);

    // 5. Hide auth flow drawer and refresh modal list
    const authFlow = $('#connect-auth-flow');
    if (authFlow) authFlow.classList.add('hidden');
    activeConnectingPlatform = null;

    renderConnectPlatformsList();
    renderConnectedAccountsList();

    // 6. Refresh current view
    if (state.currentView === 'dashboard') {
      renderDashboard();
    } else if (state.currentView === 'analytics') {
      renderAnalytics();
    } else if (state.currentView === 'streams') {
      renderStreams();
    } else if (state.currentView === 'calendar') {
      renderCalendar();
    }

    showToast(`Successfully connected ${pConfig.name} (${handle}) and ingested ${syncDepthDays} days of analytics!`, 'success', 4000);
  }

  /**
   * Disconnects / signs out of a social media account and purges its historical data
   */
  function disconnectSocialAccount(platformKey) {
    const pConfig = PLATFORMS[platformKey];
    const pName = pConfig ? pConfig.name : platformKey;

    // Facebook/Instagram share one Meta connection: disconnecting either ends both.
    if (META_PLATFORMS.includes(platformKey) && state.meta.account && state.meta.account.connected) {
      metaApi('/disconnect', { method: 'POST' })
        .then(() => { state.meta.account = { connected: false, configured: state.meta.configured }; state.meta.analytics = null; renderConnectedAccountsList(); })
        .catch(err => showToast(`Couldn't disconnect Facebook/Instagram on the server: ${err.message}`, 'error'));
      const other = platformKey === 'facebook' ? 'instagram' : 'facebook';
      state.connectedAccounts = (state.connectedAccounts || []).filter(a => a.platform !== other);
      state.posts = state.posts.filter(p => p.platform !== other);
      state.dailyData = state.dailyData.filter(d => d.platform !== other);
      showToast('Facebook and Instagram share one Meta connection, so both were disconnected.', 'info');
    }

    // LinkedIn / X / TikTok / YouTube: end the real connection (revokes access, cancels pending posts).
    if (SOCIAL_PLATFORMS.includes(platformKey) && state.social.accounts[platformKey] && state.social.accounts[platformKey].connected) {
      socialApi(`/${platformKey}/disconnect`, { method: 'POST' })
        .then(() => {
          state.social.accounts[platformKey] = { connected: false, configured: state.social.accounts[platformKey].configured };
          delete state.social.analytics[platformKey];
          renderConnectedAccountsList();
        })
        .catch(err => showToast(`Couldn't disconnect ${pName} on the server: ${err.message}`, 'error'));
    }

    // Bluesky: also end the real connection on the server (cancels its pending scheduled posts).
    if (platformKey === 'bluesky' && state.bluesky.account && state.bluesky.account.connected) {
      bskyApi('/disconnect', { method: 'POST' })
        .then(() => { state.bluesky.account = { connected: false }; state.bluesky.analytics = null; renderConnectedAccountsList(); })
        .catch(err => showToast(`Couldn't disconnect Bluesky on the server: ${err.message}`, 'error'));
    }

    // 1. Remove from state.connectedAccounts
    state.connectedAccounts = (state.connectedAccounts || []).filter(a => a.platform !== platformKey);
    storage.set(STORAGE_KEYS.CONNECTED_ACCOUNTS, state.connectedAccounts);
    const activeSess = window.SocialPulseAuth && window.SocialPulseAuth.getCustomerSession();
    if (activeSess && activeSess.email) {
      storage.set(`${STORAGE_KEYS.CONNECTED_ACCOUNTS}_${activeSess.email.toLowerCase()}`, state.connectedAccounts);
      window.SocialPulseAuth.syncUserSocialAccounts(activeSess.email, state.connectedAccounts);
    }

    // 2. Purge this platform's metrics from state.dailyData and posts
    state.dailyData = state.dailyData.filter(d => d.platform !== platformKey);
    state.posts = state.posts.filter(p => p.platform !== platformKey);
    delete state.streams[platformKey];

    // 3. Update modal and sidebar lists
    renderConnectPlatformsList();
    renderConnectedAccountsList();

    // 4. If the active auth drawer was open for this platform, close it
    if (activeConnectingPlatform === platformKey) {
      const authFlow = $('#connect-auth-flow');
      if (authFlow) authFlow.classList.add('hidden');
      activeConnectingPlatform = null;
    }

    // 5. Refresh current view
    if (state.currentView === 'dashboard') {
      renderDashboard();
    } else if (state.currentView === 'analytics') {
      renderAnalytics();
    } else if (state.currentView === 'streams') {
      renderStreams();
    } else if (state.currentView === 'calendar') {
      renderCalendar();
    }

    showToast(`Signed out of ${pName}. Historical data removed from SocialPulse.`, 'info');
  }

  /**
   * Opens the KPI Platform Breakdown modal for a specific metric
   */
  function openKpiBreakdownModal(kpiId) {
    const modal = $('#kpi-breakdown-modal');
    if (!modal) return;

    const connected = (state.connectedAccounts && state.connectedAccounts.length)
      ? state.connectedAccounts
      : [];

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const currentPeriodData = state.dailyData.filter(d =>
      connected.some(a => a.platform === d.platform) && d.date >= thirtyDaysAgo && d.date <= now
    );

    let modalTitle = 'Platform Breakdown';
    let modalDesc = 'Performance breakdown across all your connected social channels.';
    let modalBadge = 'Metric Breakdown';
    let bannerValue = '0';
    let bannerLabel = 'Total';
    let platformsHtml = '';
    let footerActionText = 'Explore in Full Analytics';
    let footerTargetView = 'analytics';

    if (kpiId === 'scheduled') {
      const scheduledPosts = state.posts.filter(p =>
        connected.some(a => a.platform === p.platform) && p.status === 'scheduled'
      );
      modalTitle = 'Scheduled Posts Queue';
      modalDesc = 'Upcoming scheduled posts queued across connected channels awaiting automatic publishing.';
      modalBadge = 'Content Pipeline';
      bannerValue = `${scheduledPosts.length}`;
      bannerLabel = 'Total Queued Posts';
      footerActionText = 'Open Content Calendar';
      footerTargetView = 'calendar';

      if (connected.length === 0) {
        platformsHtml = `
          <div style="text-align: center; padding: 32px; color: var(--text-muted);">
            <p>No social media accounts connected. Connect accounts to queue scheduled content.</p>
          </div>
        `;
      } else {
        platformsHtml = connected.map(acc => {
          const pKey = acc.platform;
          const pConfig = PLATFORMS[pKey] || { name: pKey, color: '#3b82f6', icon: 'globe' };
          const pPosts = scheduledPosts.filter(p => p.platform === pKey).sort((a, b) => a.date - b.date);
          const count = pPosts.length;
          const pct = scheduledPosts.length > 0 ? Math.round((count / scheduledPosts.length) * 100) : 0;
          const nextPost = pPosts[0];

          return `
            <div class="kpi-platform-row">
              <div class="kpi-platform-header">
                <div class="kpi-platform-brand">
                  <div class="kpi-platform-badge-sm" style="background-color: ${pConfig.bgLight || 'rgba(74,144,255,0.1)'}; color: ${pConfig.color};">
                    <i data-lucide="${pConfig.icon}"></i>
                  </div>
                  <div>
                    <div class="kpi-platform-name-title">${escapeHtml(pConfig.name)}</div>
                    <div class="kpi-platform-handle-sub">${escapeHtml(acc.handle)}</div>
                  </div>
                </div>
                <div style="text-align: right;">
                  <span class="kpi-platform-metric-value">${count}</span>
                  <span class="kpi-platform-share-tag">(${pct}%)</span>
                </div>
              </div>

              <div class="kpi-platform-progress-bg">
                <div class="kpi-platform-progress-fill" style="width: ${pct}%; background-color: ${pConfig.color};"></div>
              </div>

              <div class="kpi-platform-footer-row">
                <span>${nextPost ? `Next: "${escapeHtml(nextPost.text.substring(0, 42))}..."` : 'No upcoming queue'}</span>
                <button type="button" class="btn-view-platform-analytics" data-breakdown-target="calendar" data-platform="${pKey}">
                  <span>View in Calendar</span>
                  <i data-lucide="calendar"></i>
                </button>
              </div>
            </div>
          `;
        }).join('');
      }

    } else if (kpiId === 'published') {
      const publishedRecent = state.posts.filter(p =>
        connected.some(a => a.platform === p.platform) && p.status === 'published' && p.date >= thirtyDaysAgo && p.date <= now
      );
      modalTitle = 'Published Posts (Last 30 Days)';
      modalDesc = 'Distribution of successfully published social posts across your active networks.';
      modalBadge = 'Publishing Volume';
      bannerValue = `${publishedRecent.length}`;
      bannerLabel = 'Total Posts Published';
      footerActionText = 'Explore Top Performing Posts';
      footerTargetView = 'analytics';

      if (connected.length === 0) {
        platformsHtml = `
          <div style="text-align: center; padding: 32px; color: var(--text-muted);">
            <p>No social media accounts connected. Connect accounts to view published metrics.</p>
          </div>
        `;
      } else {
        platformsHtml = connected.map(acc => {
          const pKey = acc.platform;
          const pConfig = PLATFORMS[pKey] || { name: pKey, color: '#3b82f6', icon: 'globe' };
          const pPosts = publishedRecent.filter(p => p.platform === pKey).sort((a, b) => b.date - a.date);
          const count = pPosts.length;
          const pct = publishedRecent.length > 0 ? Math.round((count / publishedRecent.length) * 100) : 0;
          const latestPost = pPosts[0];

          return `
            <div class="kpi-platform-row">
              <div class="kpi-platform-header">
                <div class="kpi-platform-brand">
                  <div class="kpi-platform-badge-sm" style="background-color: ${pConfig.bgLight || 'rgba(74,144,255,0.1)'}; color: ${pConfig.color};">
                    <i data-lucide="${pConfig.icon}"></i>
                  </div>
                  <div>
                    <div class="kpi-platform-name-title">${escapeHtml(pConfig.name)}</div>
                    <div class="kpi-platform-handle-sub">${escapeHtml(acc.handle)}</div>
                  </div>
                </div>
                <div style="text-align: right;">
                  <span class="kpi-platform-metric-value">${count}</span>
                  <span class="kpi-platform-share-tag">(${pct}%)</span>
                </div>
              </div>

              <div class="kpi-platform-progress-bg">
                <div class="kpi-platform-progress-fill" style="width: ${pct}%; background-color: ${pConfig.color};"></div>
              </div>

              <div class="kpi-platform-footer-row">
                <span>${latestPost ? `Latest: "${escapeHtml(latestPost.text.substring(0, 42))}..."` : 'No recent posts'}</span>
                <button type="button" class="btn-view-platform-analytics" data-breakdown-target="analytics" data-platform="${pKey}">
                  <span>View ${escapeHtml(pConfig.name)} Analytics</span>
                  <i data-lucide="arrow-right"></i>
                </button>
              </div>
            </div>
          `;
        }).join('');
      }

    } else if (kpiId === 'engagement') {
      const totalEngagement = currentPeriodData.reduce((acc, row) => acc + row.likes + row.comments + row.shares, 0);
      modalTitle = 'Total Engagement Breakdown';
      modalDesc = 'Combined audience interactions (likes, comments, and shares) across active profiles over the last 30 days.';
      modalBadge = 'Audience Interaction';
      bannerValue = formatNumber(totalEngagement);
      bannerLabel = 'Total Interactions (30 Days)';
      footerActionText = 'Open Detailed Engagement Charts';
      footerTargetView = 'analytics';

      if (connected.length === 0) {
        platformsHtml = `
          <div style="text-align: center; padding: 32px; color: var(--text-muted);">
            <p>No social media accounts connected. Connect accounts to view engagement analytics.</p>
          </div>
        `;
      } else {
        platformsHtml = connected.map(acc => {
          const pKey = acc.platform;
          const pConfig = PLATFORMS[pKey] || { name: pKey, color: '#3b82f6', icon: 'globe' };
          const pRows = currentPeriodData.filter(d => d.platform === pKey);
          const pLikes = pRows.reduce((a, b) => a + b.likes, 0);
          const pComments = pRows.reduce((a, b) => a + b.comments, 0);
          const pShares = pRows.reduce((a, b) => a + b.shares, 0);
          const pTotal = pLikes + pComments + pShares;
          const pct = totalEngagement > 0 ? ((pTotal / totalEngagement) * 100).toFixed(1) : '0.0';

          return `
            <div class="kpi-platform-row">
              <div class="kpi-platform-header">
                <div class="kpi-platform-brand">
                  <div class="kpi-platform-badge-sm" style="background-color: ${pConfig.bgLight || 'rgba(74,144,255,0.1)'}; color: ${pConfig.color};">
                    <i data-lucide="${pConfig.icon}"></i>
                  </div>
                  <div>
                    <div class="kpi-platform-name-title">${escapeHtml(pConfig.name)}</div>
                    <div class="kpi-platform-handle-sub">${escapeHtml(acc.handle)}</div>
                  </div>
                </div>
                <div style="text-align: right;">
                  <span class="kpi-platform-metric-value">${formatNumber(pTotal)}</span>
                  <span class="kpi-platform-share-tag">(${pct}%)</span>
                </div>
              </div>

              <div class="kpi-platform-progress-bg">
                <div class="kpi-platform-progress-fill" style="width: ${pct}%; background-color: ${pConfig.color};"></div>
              </div>

              <div class="kpi-platform-footer-row">
                <span>❤️ ${formatNumber(pLikes)} &nbsp;•&nbsp; 💬 ${formatNumber(pComments)} &nbsp;•&nbsp; 🔁 ${formatNumber(pShares)}</span>
                <button type="button" class="btn-view-platform-analytics" data-breakdown-target="analytics" data-platform="${pKey}">
                  <span>View ${escapeHtml(pConfig.name)} Analytics</span>
                  <i data-lucide="arrow-right"></i>
                </button>
              </div>
            </div>
          `;
        }).join('');
      }

    } else if (kpiId === 'followers') {
      let followerGrowthCurrent = 0;
      connected.forEach(acc => {
        const pRows = currentPeriodData.filter(d => d.platform === acc.platform);
        if (pRows.length >= 2) {
          followerGrowthCurrent += (pRows[pRows.length - 1].followers - pRows[0].followers);
        }
      });

      modalTitle = 'Follower Growth Breakdown';
      modalDesc = 'Net follower increases and total audience sizes across connected social channels over the past 30 days.';
      modalBadge = 'Audience Growth';
      bannerValue = (followerGrowthCurrent >= 0 ? '+' : '') + formatNumber(followerGrowthCurrent);
      bannerLabel = 'Net Follower Gain (30 Days)';
      footerActionText = 'Explore Audience Growth Curves';
      footerTargetView = 'analytics';

      if (connected.length === 0) {
        platformsHtml = `
          <div style="text-align: center; padding: 32px; color: var(--text-muted);">
            <p>No social media accounts connected. Connect accounts to track follower growth.</p>
          </div>
        `;
      } else {
        platformsHtml = connected.map(acc => {
          const pKey = acc.platform;
          const pConfig = PLATFORMS[pKey] || { name: pKey, color: '#3b82f6', icon: 'globe' };
          const pRows = currentPeriodData.filter(d => d.platform === pKey);
          let pGrowth = 0;
          let currentF = pConfig.startFollowers;
          if (pRows.length >= 2) {
            pGrowth = pRows[pRows.length - 1].followers - pRows[0].followers;
            currentF = pRows[pRows.length - 1].followers;
          }
          const pct = followerGrowthCurrent > 0 ? Math.max(0, ((pGrowth / followerGrowthCurrent) * 100)).toFixed(1) : '0.0';

          return `
            <div class="kpi-platform-row">
              <div class="kpi-platform-header">
                <div class="kpi-platform-brand">
                  <div class="kpi-platform-badge-sm" style="background-color: ${pConfig.bgLight || 'rgba(74,144,255,0.1)'}; color: ${pConfig.color};">
                    <i data-lucide="${pConfig.icon}"></i>
                  </div>
                  <div>
                    <div class="kpi-platform-name-title">${escapeHtml(pConfig.name)}</div>
                    <div class="kpi-platform-handle-sub">${escapeHtml(acc.handle)}</div>
                  </div>
                </div>
                <div style="text-align: right;">
                  <span class="kpi-platform-metric-value" style="color: ${pGrowth >= 0 ? 'var(--success)' : 'var(--danger)'};">
                    ${pGrowth >= 0 ? '+' : ''}${formatNumber(pGrowth)}
                  </span>
                  <span class="kpi-platform-share-tag">(${pct}%)</span>
                </div>
              </div>

              <div class="kpi-platform-progress-bg">
                <div class="kpi-platform-progress-fill" style="width: ${pct}%; background-color: ${pConfig.color};"></div>
              </div>

              <div class="kpi-platform-footer-row">
                <span>Total Audience: ${formatNumber(currentF)} followers</span>
                <button type="button" class="btn-view-platform-analytics" data-breakdown-target="analytics" data-platform="${pKey}">
                  <span>View ${escapeHtml(pConfig.name)} Analytics</span>
                  <i data-lucide="arrow-right"></i>
                </button>
              </div>
            </div>
          `;
        }).join('');
      }
    }

    // Populate modal elements
    const titleEl = $('#modal-kpi-title');
    if (titleEl) titleEl.textContent = modalTitle;

    const descEl = $('#modal-kpi-desc');
    if (descEl) descEl.textContent = modalDesc;

    const subtitleEl = $('#modal-kpi-subtitle');
    if (subtitleEl) subtitleEl.textContent = modalBadge;

    const bannerEl = $('#kpi-modal-summary-banner');
    if (bannerEl) {
      bannerEl.innerHTML = `
        <div>
          <div class="kpi-summary-stat-val">${bannerValue}</div>
          <div class="kpi-summary-stat-label">${bannerLabel}</div>
        </div>
        <div style="font-size: 0.8rem; color: var(--text-muted); text-align: right;">
          <span>${connected.length} Connected ${connected.length === 1 ? 'Platform' : 'Platforms'}</span>
        </div>
      `;
    }

    const listEl = $('#kpi-platforms-breakdown-list');
    if (listEl) listEl.innerHTML = platformsHtml;

    const actionBtn = $('#btn-kpi-modal-action');
    if (actionBtn) {
      actionBtn.innerHTML = `<span>${footerActionText}</span><i data-lucide="arrow-right"></i>`;
      actionBtn.onclick = () => {
        closeKpiBreakdownModal();
        navigateTo(footerTargetView);
      };
    }

    modal.removeAttribute('hidden');
    modal.classList.add('active');

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /**
   * Closes the KPI Platform Breakdown modal
   */
  function closeKpiBreakdownModal() {
    const modal = $('#kpi-breakdown-modal');
    if (!modal) return;
    modal.setAttribute('hidden', '');
    modal.classList.remove('active');
  }

  /* ==========================================================================
     SECTION 13D: SOCIAL LISTENING & BUZZ NOTIFICATIONS
     ========================================================================== */

  const LISTENING_TOPICS_CATALOG = [
    { id: 'politics', label: 'Politics', emoji: '🏛️', color: '#ef4444' },
    { id: 'technology', label: 'Technology', emoji: '💻', color: '#3b82f6' },
    { id: 'entertainment', label: 'Entertainment', emoji: '🎬', color: '#ec4899' },
    { id: 'education', label: 'Education', emoji: '🎓', color: '#10b981' },
    { id: 'people', label: 'People & Culture', emoji: '🧑‍🤝‍🧑', color: '#f59e0b' },
    { id: 'business', label: 'Business & Finance', emoji: '💼', color: '#6366f1' },
    { id: 'ai', label: 'AI & Startups', emoji: '🤖', color: '#8b5cf6' },
    { id: 'sports', label: 'Sports', emoji: '⚽', color: '#22c55e' },
    { id: 'health', label: 'Health & Science', emoji: '🧬', color: '#14b8a6' },
    { id: 'lifestyle', label: 'Lifestyle & Fashion', emoji: '✨', color: '#f97316' }
  ];

  const DEFAULT_BUZZ_TRENDS = [
    {
      id: 'buzz_tech_ai_agents',
      topic: 'technology',
      platform: 'all',
      platforms: ['twitter', 'linkedin', 'tiktok'],
      rank: 1,
      velocity: 'breaking',
      headline: '#AutonomousAgents & Real-Time Workflow AI',
      summary: 'Developers and enterprise teams are debating agentic AI orchestration benchmarks and local edge inference breakthroughs across X and LinkedIn.',
      mentions: 148200,
      growthPct: 385,
      sentiment: { positive: 68, neutral: 22, negative: 10 },
      hashtags: ['#AIAgents', '#TechTrends', '#Automation'],
      updatedAt: '12m ago'
    },
    {
      id: 'buzz_politics_digital_bill',
      topic: 'politics',
      platform: 'twitter',
      platforms: ['twitter', 'facebook'],
      rank: 2,
      velocity: 'breaking',
      headline: 'Global Digital Transparency & Platform Governance Summit',
      summary: 'Lawmakers and policy analysts are reacting to newly proposed algorithmic disclosure rules and election-year misinformation safeguards.',
      mentions: 112400,
      growthPct: 290,
      sentiment: { positive: 34, neutral: 38, negative: 28 },
      hashtags: ['#DigitalPolicy', '#Governance', '#Politics'],
      updatedAt: '18m ago'
    },
    {
      id: 'buzz_entertainment_awards',
      topic: 'entertainment',
      platform: 'tiktok',
      platforms: ['tiktok', 'instagram'],
      rank: 3,
      velocity: 'viral',
      headline: 'Surprise Live Medley & Backstage Creator Collabs Go Viral',
      summary: 'Short-form reaction clips and duet remixes from last night’s music & cinema showcase crossed 45M views in under 6 hours.',
      mentions: 234900,
      growthPct: 440,
      sentiment: { positive: 81, neutral: 14, negative: 5 },
      hashtags: ['#ViralClip', '#Entertainment', '#CreatorCollab'],
      updatedAt: '25m ago'
    },
    {
      id: 'buzz_education_microcreds',
      topic: 'education',
      platform: 'linkedin',
      platforms: ['linkedin', 'twitter'],
      rank: 4,
      velocity: 'rising',
      headline: 'AI-Assisted Micro-Credentials & Skills-First Hiring',
      summary: 'Universities and EdTech leaders share surging completion rates for 4-week applied AI and data literacy bootcamps.',
      mentions: 58300,
      growthPct: 165,
      sentiment: { positive: 76, neutral: 19, negative: 5 },
      hashtags: ['#EdTech', '#FutureOfWork', '#Learning'],
      updatedAt: '40m ago'
    },
    {
      id: 'buzz_people_creator_burnout',
      topic: 'people',
      platform: 'instagram',
      platforms: ['instagram', 'tiktok'],
      rank: 5,
      velocity: 'viral',
      headline: 'Slow Living & Digital Sabbatical Stories Resonate',
      summary: 'Creators sharing candid behind-the-scenes reflections on boundary-setting and community-first storytelling are seeing 3× save rates.',
      mentions: 89400,
      growthPct: 215,
      sentiment: { positive: 79, neutral: 16, negative: 5 },
      hashtags: ['#PeopleFirst', '#DigitalWellness', '#Community'],
      updatedAt: '52m ago'
    },
    {
      id: 'buzz_business_q4_saas',
      topic: 'business',
      platform: 'linkedin',
      platforms: ['linkedin', 'twitter'],
      rank: 6,
      velocity: 'rising',
      headline: 'Q4 B2B SaaS Retention & Creator-Led Distribution',
      summary: 'Founders and CMOs break down why founder-led video and authentic employee advocacy are outperforming paid search CAC.',
      mentions: 44700,
      growthPct: 142,
      sentiment: { positive: 71, neutral: 23, negative: 6 },
      hashtags: ['#B2BGrowth', '#FounderLed', '#SaaS'],
      updatedAt: '1h ago'
    },
    {
      id: 'buzz_ai_open_weights',
      topic: 'ai',
      platform: 'twitter',
      platforms: ['twitter', 'linkedin'],
      rank: 7,
      velocity: 'breaking',
      headline: 'New Open-Weight Multimodal Model Benchmarks Leak',
      summary: 'Side-by-side latency and reasoning comparisons are trending across tech Twitter and developer communities.',
      mentions: 96100,
      growthPct: 310,
      sentiment: { positive: 74, neutral: 20, negative: 6 },
      hashtags: ['#OpenSourceAI', '#MachineLearning', '#DevCommunity'],
      updatedAt: '1h ago'
    },
    {
      id: 'buzz_sports_derby_recap',
      topic: 'sports',
      platform: 'facebook',
      platforms: ['facebook', 'twitter', 'instagram'],
      rank: 8,
      velocity: 'viral',
      headline: 'Stoppage-Time Comeback Sparks Global Fan Reactions',
      summary: 'Match highlights, tactical breakdowns, and fan watch-party clips dominate Facebook Groups and X Sports feeds.',
      mentions: 175600,
      growthPct: 360,
      sentiment: { positive: 64, neutral: 21, negative: 15 },
      hashtags: ['#MatchDay', '#SportsBuzz', '#Highlights'],
      updatedAt: '1h ago'
    },
    {
      id: 'buzz_health_sleep_science',
      topic: 'health',
      platform: 'instagram',
      platforms: ['instagram', 'facebook'],
      rank: 9,
      velocity: 'rising',
      headline: 'Circadian Rhythm & Wearable Recovery Metrics Study',
      summary: 'Carousel infographics translating peer-reviewed sleep research into actionable 5-minute habits are trending on Instagram.',
      mentions: 41200,
      growthPct: 128,
      sentiment: { positive: 84, neutral: 13, negative: 3 },
      hashtags: ['#HealthScience', '#Wellness', '#Longevity'],
      updatedAt: '2h ago'
    },
    {
      id: 'buzz_lifestyle_sustainable',
      topic: 'lifestyle',
      platform: 'tiktok',
      platforms: ['tiktok', 'instagram'],
      rank: 10,
      velocity: 'rising',
      headline: 'Capsule Wardrobe & Thrift-Flip Challenges Take Over',
      summary: 'Gen-Z fashion creators showcase 30-day minimalist styling challenges with high comment-to-view ratios.',
      mentions: 67800,
      growthPct: 190,
      sentiment: { positive: 86, neutral: 11, negative: 3 },
      hashtags: ['#SustainableStyle', '#ThriftFlip', '#Lifestyle'],
      updatedAt: '2h ago'
    },
    {
      id: 'buzz_politics_local_youth',
      topic: 'politics',
      platform: 'facebook',
      platforms: ['facebook', 'instagram'],
      rank: 11,
      velocity: 'rising',
      headline: 'Civic Engagement & Youth Voter Town Halls Gain Traction',
      summary: 'Community organizers livestream Q&As with local representatives, sparking thousands of civic participation shares.',
      mentions: 39500,
      growthPct: 118,
      sentiment: { positive: 58, neutral: 29, negative: 13 },
      hashtags: ['#CivicEngagement', '#TownHall', '#CommunityVoice'],
      updatedAt: '3h ago'
    },
    {
      id: 'buzz_tech_webgpu',
      topic: 'technology',
      platform: 'all',
      platforms: ['twitter', 'linkedin', 'facebook'],
      rank: 12,
      velocity: 'rising',
      headline: 'Browser-Native AI Video Editing Powered by WebGPU',
      summary: 'Zero-upload in-browser rendering demos are drawing huge engagement from creators and web engineers alike.',
      mentions: 53900,
      growthPct: 175,
      sentiment: { positive: 82, neutral: 15, negative: 3 },
      hashtags: ['#WebGPU', '#CreatorTech', '#Frontend'],
      updatedAt: '3h ago'
    }
  ];

  /**
   * Ensures social listening trends include entries for any custom user-followed topics
   */
  function getSocialListeningTrends() {
    if (!state.socialListening.trends || !state.socialListening.trends.length) {
      state.socialListening.trends = [...DEFAULT_BUZZ_TRENDS];
    }
    const customTopics = state.socialListening.customTopics || [];
    const existingCustomIds = new Set(state.socialListening.trends.map(t => t.topic));
    customTopics.forEach((ct, idx) => {
      if (!existingCustomIds.has(ct.id)) {
        state.socialListening.trends.unshift({
          id: `buzz_custom_${ct.id}`,
          topic: ct.id,
          platform: 'all',
          platforms: ['twitter', 'instagram', 'linkedin', 'tiktok'],
          rank: idx + 1,
          velocity: 'breaking',
          headline: `#${ct.label.replace(/\s+/g, '')} Conversations Spiking`,
          summary: `Live social listening detected a surge in discussions, creator threads, and audience questions around ${ct.label}.`,
          mentions: 28400 + idx * 4100,
          growthPct: 195 + idx * 20,
          sentiment: { positive: 72, neutral: 20, negative: 8 },
          hashtags: [`#${ct.label.replace(/[^a-zA-Z0-9]/g, '')}`, '#TrendingNow', '#Buzz'],
          updatedAt: 'Just now'
        });
      }
    });
    return state.socialListening.trends;
  }

  /**
   * Returns active buzz alerts matching the user's followed topics
   */
  function getBuzzNotifications() {
    const followed = state.socialListening.followedTopics || [];
    const seen = new Set(state.socialListening.seenIds || []);
    const allTrends = getSocialListeningTrends();
    const matching = allTrends.filter(t => followed.length === 0 || followed.includes(t.topic));
    const unseen = matching.filter(t => !seen.has(t.id));
    return { matching, unseen };
  }

  /**
   * Updates buzz notification badges on both Dashboard bell and Sidebar tab
   */
  function updateBuzzBadges() {
    const { unseen } = getBuzzNotifications();
    const count = unseen.length;
    const dashBadge = $('#dashboard-buzz-badge');
    const sideBadge = $('#sidebar-buzz-badge');

    [dashBadge, sideBadge].forEach(el => {
      if (!el) return;
      el.textContent = count > 9 ? '9+' : String(count);
      el.style.display = count > 0 ? 'inline-flex' : 'none';
    });
  }

  /**
   * Renders the Dashboard Buzz & Trending Notification Popover
   */
  function renderBuzzPopover() {
    const listEl = $('#buzz-popover-list');
    if (!listEl) return;

    const { matching } = getBuzzNotifications();
    const seen = new Set(state.socialListening.seenIds || []);
    const allCatalog = [...LISTENING_TOPICS_CATALOG, ...(state.socialListening.customTopics || [])];

    if (!matching.length) {
      listEl.innerHTML = `<div class="buzz-popover-empty">Follow topics in Social Listening to see trending buzz alerts here.</div>`;
      return;
    }

    listEl.innerHTML = matching.slice(0, 6).map(t => {
      const topicMeta = allCatalog.find(c => c.id === t.topic) || { label: t.topic, emoji: '🔥', color: '#f97316' };
      const isUnseen = !seen.has(t.id);
      const pLabel = t.platform === 'all' ? 'All Platforms' : (PLATFORMS[t.platform]?.name || t.platform);
      return `
        <div class="buzz-popover-item ${isUnseen ? 'unseen' : ''}" data-trend-id="${t.id}">
          <div class="buzz-popover-emoji" style="background:${topicMeta.color}22;color:${topicMeta.color};">${topicMeta.emoji}</div>
          <div class="buzz-popover-content">
            <div class="buzz-popover-item-title">${escapeHtml(t.headline)}</div>
            <div class="buzz-popover-item-meta">
              <span>${escapeHtml(topicMeta.label)}</span>
              <span>•</span>
              <span>${escapeHtml(pLabel)}</span>
              <span>•</span>
              <span class="buzz-growth">+${t.growthPct}%</span>
            </div>
          </div>
          ${isUnseen ? '<span class="buzz-unseen-dot" title="New buzz"></span>' : ''}
        </div>
      `;
    }).join('');

    $$('.buzz-popover-item', listEl).forEach(item => {
      item.addEventListener('click', () => {
        const tid = item.getAttribute('data-trend-id');
        if (tid && !state.socialListening.seenIds.includes(tid)) {
          state.socialListening.seenIds.push(tid);
          storage.set(STORAGE_KEYS.BUZZ_SEEN, state.socialListening.seenIds);
          updateBuzzBadges();
        }
        const pop = $('#buzz-notif-popover');
        if (pop) pop.setAttribute('hidden', '');
        navigateTo('socialListening');
      });
    });
  }

  /**
   * Renders the full Social Listening & Buzz view
   */
  function renderSocialListening() {
    updateBuzzBadges();

    const allTopics = [...LISTENING_TOPICS_CATALOG, ...(state.socialListening.customTopics || [])];
    const followed = state.socialListening.followedTopics || [];
    const selectedPlatform = state.socialListening.selectedPlatform || 'all';
    const query = (state.socialListening.searchQuery || '').trim().toLowerCase();

    // 1. Render Topics to Follow pills
    const topicsBar = $('#listening-topics-bar');
    if (topicsBar) {
      topicsBar.innerHTML = allTopics.map(tp => {
        const isFollowed = followed.includes(tp.id);
        return `
          <button type="button"
                  class="listening-topic-pill ${isFollowed ? 'active' : ''}"
                  data-topic-id="${escapeHtml(tp.id)}"
                  aria-pressed="${isFollowed ? 'true' : 'false'}"
                  style="--topic-color: ${tp.color || '#6366f1'};">
            <span class="topic-emoji">${tp.emoji || '🏷️'}</span>
            <span>${escapeHtml(tp.label)}</span>
            ${isFollowed ? '<i data-lucide="check" class="topic-check-icon"></i>' : '<i data-lucide="plus" class="topic-plus-icon"></i>'}
          </button>
        `;
      }).join('');

      $$('.listening-topic-pill', topicsBar).forEach(btn => {
        btn.addEventListener('click', () => {
          const tid = btn.getAttribute('data-topic-id');
          const idx = state.socialListening.followedTopics.indexOf(tid);
          if (idx >= 0) {
            state.socialListening.followedTopics.splice(idx, 1);
          } else {
            state.socialListening.followedTopics.push(tid);
          }
          storage.set(STORAGE_KEYS.LISTENING_TOPICS, {
            followedTopics: state.socialListening.followedTopics,
            customTopics: state.socialListening.customTopics
          });
          renderSocialListening();
        });
      });
    }

    // 2. Sync Platform Tabs
    $$('#listening-platform-tabs .listening-platform-tab').forEach(tab => {
      const p = tab.getAttribute('data-platform');
      const isActive = p === selectedPlatform;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    const feedHeading = $('#listening-feed-heading');
    if (feedHeading) {
      feedHeading.textContent = selectedPlatform === 'all'
        ? 'Trending Across All Platforms'
        : `Trending on ${PLATFORMS[selectedPlatform]?.name || selectedPlatform}`;
    }

    // 3. Filter Trends by followed topics, platform, and search
    const allTrends = getSocialListeningTrends();
    const filteredTrends = allTrends.filter(t => {
      if (followed.length > 0 && !followed.includes(t.topic)) return false;
      if (selectedPlatform !== 'all') {
        const matchesPlatform = t.platform === selectedPlatform || (Array.isArray(t.platforms) && t.platforms.includes(selectedPlatform));
        if (!matchesPlatform) return false;
      }
      if (query) {
        const hay = `${t.headline} ${t.summary} ${t.topic} ${(t.hashtags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const countBadge = $('#listening-results-count');
    if (countBadge) {
      countBadge.textContent = `${filteredTrends.length} Trend${filteredTrends.length === 1 ? '' : 's'}`;
    }

    // 4. Render Buzz KPIs
    const kpiContainer = $('#listening-kpis');
    if (kpiContainer) {
      const totalMentions = filteredTrends.reduce((sum, t) => sum + (t.mentions || 0), 0);
      const avgPos = filteredTrends.length
        ? Math.round(filteredTrends.reduce((sum, t) => sum + (t.sentiment?.positive || 65), 0) / filteredTrends.length)
        : 0;
      const topGrowth = filteredTrends.length
        ? Math.max(...filteredTrends.map(t => t.growthPct || 0))
        : 0;

      kpiContainer.innerHTML = `
        <article class="kpi-card">
          <div class="kpi-top">
            <div class="kpi-icon-badge"><i data-lucide="hash"></i></div>
            <span class="delta-badge positive">${followed.length} Active</span>
          </div>
          <div class="kpi-info">
            <span class="kpi-label">Followed Topics</span>
            <span class="kpi-value">${followed.length}</span>
          </div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top">
            <div class="kpi-icon-badge"><i data-lucide="flame"></i></div>
            <span class="delta-badge positive">Live</span>
          </div>
          <div class="kpi-info">
            <span class="kpi-label">Trending Conversations</span>
            <span class="kpi-value">${filteredTrends.length}</span>
          </div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top">
            <div class="kpi-icon-badge"><i data-lucide="message-square"></i></div>
            <span class="delta-badge positive">24h</span>
          </div>
          <div class="kpi-info">
            <span class="kpi-label">Buzz Mentions</span>
            <span class="kpi-value">${formatNumber(totalMentions)}</span>
          </div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top">
            <div class="kpi-icon-badge"><i data-lucide="trending-up"></i></div>
            <span class="delta-badge positive">${avgPos}% Pos</span>
          </div>
          <div class="kpi-info">
            <span class="kpi-label">Peak Viral Velocity</span>
            <span class="kpi-value">+${topGrowth}%</span>
          </div>
        </article>
      `;
    }

    // 5. Render Per-Platform Top Trend Spotlight
    const spotlightEl = $('#listening-platform-spotlight');
    if (spotlightEl) {
      if (selectedPlatform === 'all') {
        const pKeys = Object.keys(PLATFORMS);
        spotlightEl.style.display = 'grid';
        spotlightEl.innerHTML = pKeys.map(pKey => {
          const pCfg = PLATFORMS[pKey];
          const topForP = allTrends.find(t =>
            (followed.length === 0 || followed.includes(t.topic)) &&
            (t.platform === pKey || (Array.isArray(t.platforms) && t.platforms.includes(pKey)))
          ) || allTrends.find(t => t.platform === pKey || (t.platforms && t.platforms.includes(pKey)));

          return `
            <div class="listening-spotlight-card" data-platform="${pKey}">
              <div class="spotlight-header">
                <span class="spotlight-platform" style="color:${pCfg.color};">
                  <i data-lucide="${pCfg.icon}"></i> ${escapeHtml(pCfg.name)}
                </span>
                <span class="spotlight-tag">#1 Buzz</span>
              </div>
              <div class="spotlight-headline">${topForP ? escapeHtml(topForP.headline) : 'No active buzz'}</div>
              ${topForP ? `<div class="spotlight-meta">${formatNumber(topForP.mentions)} mentions · <span class="buzz-growth">+${topForP.growthPct}%</span></div>` : ''}
            </div>
          `;
        }).join('');

        $$('.listening-spotlight-card', spotlightEl).forEach(card => {
          card.addEventListener('click', () => {
            state.socialListening.selectedPlatform = card.getAttribute('data-platform') || 'all';
            renderSocialListening();
          });
        });
      } else {
        spotlightEl.style.display = 'none';
      }
    }

    // 6. Render Trending Buzz Cards
    const gridEl = $('#listening-trends-grid');
    if (gridEl) {
      if (!filteredTrends.length) {
        gridEl.innerHTML = `
          <div class="listening-empty">
            <i data-lucide="radio"></i>
            <p>No trending conversations match your current topic or platform filters.</p>
          </div>
        `;
      } else {
        gridEl.innerHTML = filteredTrends.map((t, idx) => {
          const topicMeta = allTopics.find(c => c.id === t.topic) || { label: t.topic, emoji: '🏷️', color: '#6366f1' };
          const velocityLabel = t.velocity === 'breaking' ? '🔥 Breaking' : t.velocity === 'viral' ? '⚡ Viral' : '📈 Rising';
          const platformBadges = (t.platforms || [t.platform]).filter(p => PLATFORMS[p]).map(p => {
            const pc = PLATFORMS[p];
            return `<span class="buzz-platform-pill" style="background:${pc.bgLight};color:${pc.color};">${escapeHtml(pc.name)}</span>`;
          }).join('');
          const pos = t.sentiment?.positive || 65;
          const neu = t.sentiment?.neutral || 25;
          const neg = t.sentiment?.negative || 10;

          return `
            <article class="buzz-trend-card" data-trend-id="${t.id}">
              <div class="buzz-card-top">
                <div class="buzz-rank-topic">
                  <span class="buzz-rank">#${idx + 1}</span>
                  <span class="buzz-topic-badge" style="background:${topicMeta.color}22;color:${topicMeta.color};border-color:${topicMeta.color}44;">
                    ${topicMeta.emoji} ${escapeHtml(topicMeta.label)}
                  </span>
                </div>
                <span class="buzz-velocity-badge velocity-${t.velocity}">${velocityLabel}</span>
              </div>

              <h3 class="buzz-headline">${escapeHtml(t.headline)}</h3>
              <p class="buzz-summary">${escapeHtml(t.summary)}</p>

              <div class="buzz-platforms-row">${platformBadges}</div>

              <div class="buzz-metrics-row">
                <span><strong>${formatNumber(t.mentions)}</strong> mentions</span>
                <span class="buzz-growth">+${t.growthPct}% velocity</span>
                <span class="buzz-time">${escapeHtml(t.updatedAt)}</span>
              </div>

              <div class="buzz-sentiment-bar" title="Sentiment: ${pos}% Positive, ${neu}% Neutral, ${neg}% Negative">
                <div class="sent-pos" style="width:${pos}%"></div>
                <div class="sent-neu" style="width:${neu}%"></div>
                <div class="sent-neg" style="width:${neg}%"></div>
              </div>

              <div class="buzz-card-footer">
                <div class="buzz-hashtags">${(t.hashtags || []).map(h => `<span>${escapeHtml(h)}</span>`).join(' ')}</div>
                <button type="button" class="btn-primary btn-xs btn-compose-from-buzz" data-trend-id="${t.id}">
                  <i data-lucide="edit-3"></i> Post on Trend
                </button>
              </div>
            </article>
          `;
        }).join('');

        $$('.btn-compose-from-buzz', gridEl).forEach(btn => {
          btn.addEventListener('click', () => {
            const tid = btn.getAttribute('data-trend-id');
            const trend = allTrends.find(x => x.id === tid);
            if (!trend) return;
            const postDraft = `🔥 Trending Now: ${trend.headline}\n\n${trend.summary}\n\nWhat's your take? ${(trend.hashtags || []).join(' ')}`;
            const composeInput = $('#compose-text');
            if (composeInput) {
              composeInput.value = postDraft;
              composeInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
            const targetPlats = (trend.platforms && trend.platforms.length) ? trend.platforms : ['twitter', 'linkedin'];
            state.selectedPlatforms = [...targetPlats];
            $$('.composer-platform-btn, [data-compose-platform], #platform-selector .platform-btn').forEach(pb => {
              const p = pb.getAttribute('data-compose-platform') || pb.getAttribute('data-platform');
              pb.classList.toggle('active', state.selectedPlatforms.includes(p));
            });
            navigateTo('composer');
            showToast('Trending topic loaded into Composer!', 'success');
          });
        });
      }
    }

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /* ==========================================================================
     SECTION 13E: AD MANAGER & AD PLATFORM CONNECTIONS
     ========================================================================== */

  const AD_PLATFORMS_CATALOG = [
    // Facebook
    { id: 'meta_ads_fb', platform: 'facebook', name: 'Meta Ads Manager (FB)', badge: 'Core Network', desc: 'Full-funnel Facebook Feed, Marketplace & Audience Network campaigns', defaultAccount: 'act_884120931' },
    { id: 'fb_boost', platform: 'facebook', name: 'Facebook Boosted Posts', badge: 'Quick Boost', desc: 'Promote top-performing organic posts directly from your Page', defaultAccount: 'boost_442910' },
    { id: 'meta_capi_fb', platform: 'facebook', name: 'Meta Pixel & CAPI', badge: 'Attribution', desc: 'Server-side conversion tracking and lookalike retargeting', defaultAccount: 'px_991827364' },
    // Instagram
    { id: 'meta_ads_ig', platform: 'instagram', name: 'Meta Ads Manager (IG)', badge: 'Core Network', desc: 'Instagram Feed, Stories & Explore sponsored placements', defaultAccount: 'ig_act_551209' },
    { id: 'ig_reels_ads', platform: 'instagram', name: 'Instagram Reels Ads', badge: 'Short Video', desc: 'Full-screen vertical 9:16 video ads between organic Reels', defaultAccount: 'ig_reels_7712' },
    { id: 'ig_shop_ads', platform: 'instagram', name: 'IG Shopping & Catalog Ads', badge: 'Commerce', desc: 'Product-tagged carousel ads synced to your commerce catalog', defaultAccount: 'ig_shop_3301' },
    // Twitter / X
    { id: 'x_ads_manager', platform: 'twitter', name: 'X Ads Manager', badge: 'Core Network', desc: 'Promoted Posts, Follower Campaigns & Website Cards on X', defaultAccount: 'x_ad_109283' },
    { id: 'x_amplify', platform: 'twitter', name: 'X Amplify Pre-Roll', badge: 'Video', desc: 'In-stream video sponsorships paired with premium publishers', defaultAccount: 'x_amp_66201' },
    // LinkedIn
    { id: 'li_campaign_mgr', platform: 'linkedin', name: 'LinkedIn Campaign Manager', badge: 'Core Network', desc: 'Sponsored Content, Message Ads & B2B account-based targeting', defaultAccount: 'li_50928174' },
    { id: 'li_lead_gen', platform: 'linkedin', name: 'LinkedIn Lead Gen Forms', badge: 'Lead Capture', desc: 'One-click pre-filled B2B lead capture forms inside feed ads', defaultAccount: 'li_lgf_88310' },
    // TikTok
    { id: 'tt_ads_manager', platform: 'tiktok', name: 'TikTok Ads Manager', badge: 'Core Network', desc: 'In-Feed Video Ads, TopView & Conversion Pixel optimization', defaultAccount: 'tt_719283746' },
    { id: 'tt_spark_ads', platform: 'tiktok', name: 'TikTok Spark Ads', badge: 'Creator Boost', desc: 'Boost organic TikToks & creator posts while keeping native likes', defaultAccount: 'tt_spark_5519' }
  ];

  const DEFAULT_AD_CONNECTIONS = {
    meta_ads_fb: { connected: true, accountId: 'act_884120931', pixelId: 'PX-44901', spendCap: 5000 },
    fb_boost: { connected: false, accountId: '', pixelId: '', spendCap: 1500 },
    meta_capi_fb: { connected: false, accountId: '', pixelId: '', spendCap: 2000 },
    meta_ads_ig: { connected: true, accountId: 'ig_act_551209', pixelId: 'PX-44901', spendCap: 4500 },
    ig_reels_ads: { connected: true, accountId: 'ig_reels_7712', pixelId: 'PX-88120', spendCap: 3000 },
    ig_shop_ads: { connected: false, accountId: '', pixelId: '', spendCap: 2500 },
    x_ads_manager: { connected: true, accountId: 'x_ad_109283', pixelId: 'TW-10293', spendCap: 2500 },
    x_amplify: { connected: false, accountId: '', pixelId: '', spendCap: 2000 },
    li_campaign_mgr: { connected: true, accountId: 'li_50928174', pixelId: 'LI-99201', spendCap: 6000 },
    li_lead_gen: { connected: false, accountId: '', pixelId: '', spendCap: 3500 },
    tt_ads_manager: { connected: true, accountId: 'tt_719283746', pixelId: 'TT-77412', spendCap: 4000 },
    tt_spark_ads: { connected: true, accountId: 'tt_spark_5519', pixelId: 'TT-77412', spendCap: 2500 }
  };

  const DEFAULT_AD_CAMPAIGNS = [
    {
      id: 'ad_camp_1',
      name: 'Q4 AI Suite Launch — Conversion Push',
      platform: 'facebook',
      adPlatformId: 'meta_ads_fb',
      objective: 'Conversions',
      format: 'Carousel',
      status: 'active',
      headline: 'Automate 10 Hours of Social Reporting Every Week',
      cta: 'Start Free Trial',
      audience: 'Marketing Directors · US, UK, CA · 25-54',
      dailyBudget: 120,
      durationDays: 14,
      totalBudget: 1680,
      spent: 1140,
      impressions: 184500,
      clicks: 4980,
      conversions: 214,
      revenue: 5136,
      startDate: '2026-11-16'
    },
    {
      id: 'ad_camp_2',
      name: 'Reels Creator Workflow Showcase',
      platform: 'instagram',
      adPlatformId: 'ig_reels_ads',
      objective: 'Traffic',
      format: 'Video / Reel',
      status: 'active',
      headline: 'Schedule 30 Days of Reels in 15 Minutes',
      cta: 'Learn More',
      audience: 'Creators & Social Managers · Global · 20-40',
      dailyBudget: 95,
      durationDays: 14,
      totalBudget: 1330,
      spent: 855,
      impressions: 242000,
      clicks: 6290,
      conversions: 168,
      revenue: 3528,
      startDate: '2026-11-17'
    },
    {
      id: 'ad_camp_3',
      name: 'Enterprise Social Listening ABM',
      platform: 'linkedin',
      adPlatformId: 'li_campaign_mgr',
      objective: 'Lead Gen',
      format: 'Sponsored Post',
      status: 'active',
      headline: 'Real-Time Brand Sentiment for Enterprise Teams',
      cta: 'Book Demo',
      audience: 'VP Marketing & CMOs · SaaS 200+ Employees',
      dailyBudget: 180,
      durationDays: 20,
      totalBudget: 3600,
      spent: 2160,
      impressions: 78400,
      clicks: 1880,
      conversions: 94,
      revenue: 9400,
      startDate: '2026-11-14'
    },
    {
      id: 'ad_camp_4',
      name: 'TikTok Spark — Viral Hook Breakdown',
      platform: 'tiktok',
      adPlatformId: 'tt_spark_ads',
      objective: 'Engagement',
      format: 'Video / Reel',
      status: 'active',
      headline: 'Why the First 1.8 Seconds Decide Your Reach',
      cta: 'Try Script Studio',
      audience: 'Gen-Z & Millennial Creators · 18-34',
      dailyBudget: 75,
      durationDays: 10,
      totalBudget: 750,
      spent: 525,
      impressions: 318000,
      clicks: 8900,
      conversions: 142,
      revenue: 2272,
      startDate: '2026-11-19'
    },
    {
      id: 'ad_camp_5',
      name: 'X Real-Time Analytics Thread Boost',
      platform: 'twitter',
      adPlatformId: 'x_ads_manager',
      objective: 'Traffic',
      format: 'Sponsored Post',
      status: 'paused',
      headline: 'Benchmark Your Engagement Against 50K Brands',
      cta: 'View Report',
      audience: 'Tech Founders & Growth Leads · English',
      dailyBudget: 60,
      durationDays: 12,
      totalBudget: 720,
      spent: 360,
      impressions: 94200,
      clicks: 2070,
      conversions: 58,
      revenue: 1160,
      startDate: '2026-11-12'
    }
  ];

  function saveAdsState() {
    storage.set(STORAGE_KEYS.AD_CONNECTIONS, state.ads.connections);
    storage.set(STORAGE_KEYS.AD_CAMPAIGNS, state.ads.campaigns);
  }

  /**
   * Returns official inline SVG brand icon for OAuth & platform login buttons
   */
  function getBrandSvgIcon(brand, size = 18) {
    const key = String(brand || '').toLowerCase();
    if (key === 'google') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/>
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/>
        <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/>
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/>
      </svg>`;
    }
    if (key === 'microsoft') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1" y="1" width="10" height="10" fill="#F25022"/>
        <rect x="13" y="1" width="10" height="10" fill="#7FBA00"/>
        <rect x="1" y="13" width="10" height="10" fill="#00A4EF"/>
        <rect x="13" y="13" width="10" height="10" fill="#FFB900"/>
      </svg>`;
    }
    if (key === 'facebook') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill="#1877F2"/>
        <path fill="#FFFFFF" d="M16.671 15.469l.531-3.469h-3.328V9.75c0-.949.465-1.875 1.957-1.875h1.515V4.922s-1.375-.234-2.688-.234c-2.742 0-4.535 1.662-4.535 4.672v2.64H7.078v3.469h3.047v8.387a12.1 12.1 0 0 0 3.75 0v-8.387h2.796Z"/>
      </svg>`;
    }
    if (key === 'instagram') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#f09433"/>
            <stop offset="25%" stop-color="#e6683c"/>
            <stop offset="50%" stop-color="#dc2743"/>
            <stop offset="75%" stop-color="#cc2366"/>
            <stop offset="100%" stop-color="#bc1888"/>
          </linearGradient>
        </defs>
        <rect width="24" height="24" rx="6" fill="url(#igGrad)"/>
        <rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/>
        <circle cx="12" cy="12" r="3.4" fill="none" stroke="#fff" stroke-width="1.8"/>
        <circle cx="16.5" cy="7.5" r="1.1" fill="#fff"/>
      </svg>`;
    }
    if (key === 'twitter' || key === 'x') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <rect width="24" height="24" rx="5" fill="#0f172a"/>
        <path fill="#FFFFFF" d="M17.244 4h2.507l-5.477 6.26L20.72 20h-5.047l-3.953-5.168L7.197 20H4.688l5.859-6.696L4.36 4h5.175l3.573 4.724L17.244 4Zm-.88 14.375h1.389L8.778 5.54H7.287l9.077 12.835Z"/>
      </svg>`;
    }
    if (key === 'linkedin') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <rect width="24" height="24" rx="4" fill="#0A66C2"/>
        <path fill="#FFFFFF" d="M6.94 8.5a1.56 1.56 0 1 1 0-3.12 1.56 1.56 0 0 1 0 3.12ZM5.6 9.8h2.68v8.6H5.6V9.8Zm4.34 0h2.57v1.18h.04c.36-.68 1.23-1.4 2.54-1.4 2.71 0 3.21 1.79 3.21 4.11v4.71h-2.68v-4.18c0-1-.02-2.28-1.39-2.28-1.39 0-1.6 1.09-1.6 2.21v4.25H9.94V9.8Z"/>
      </svg>`;
    }
    if (key === 'tiktok') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <rect width="24" height="24" rx="6" fill="#010101"/>
        <path fill="#25F4EE" d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" transform="translate(-0.5,-0.5)"/>
        <path fill="#FE2C55" d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" transform="translate(0.5,0.5)"/>
        <path fill="#FFFFFF" d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"/>
      </svg>`;
    }
    return '';
  }

  /**
   * Opens modal to connect or configure an Ad Platform inside a social channel
   */
  function openConnectAdPlatformModal(adPlatformId) {
    const adDef = AD_PLATFORMS_CATALOG.find(a => a.id === adPlatformId);
    if (!adDef) return;
    const pCfg = PLATFORMS[adDef.platform] || PLATFORMS.facebook;
    const conn = state.ads.connections[adPlatformId] || { connected: false, accountId: adDef.defaultAccount, pixelId: '', spendCap: 3000, authMethod: '', authEmail: '' };

    let modal = $('#connect-ad-platform-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'connect-ad-platform-modal';
      modal.className = 'modal-overlay event-modal-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }

    const completeAdConnection = (method, emailVal) => {
      const accountId = ($('#ad-conn-account-id', modal) || {}).value?.trim() || adDef.defaultAccount;
      const pixelId = ($('#ad-conn-pixel-id', modal) || {}).value?.trim() || ('PX-' + Math.floor(10000 + Math.random() * 89999));
      const spendCap = parseFloat(($('#ad-conn-spend-cap', modal) || {}).value) || 3000;
      state.ads.connections[adPlatformId] = {
        connected: true,
        accountId,
        pixelId,
        spendCap,
        authMethod: method,
        authEmail: emailVal
      };
      saveAdsState();
      closeIt();
      renderAdsManager();
      showToast(`Connected ${adDef.name} via ${method} (${emailVal})!`, 'success');
    };

    modal.innerHTML = `
      <div class="modal-panel event-modal-panel" style="max-width:500px;">
        <div class="modal-header">
          <div>
            <h2 class="modal-title">
              <i data-lucide="${pCfg.icon}" style="color:${pCfg.color};"></i>
              ${escapeHtml(adDef.name)}
            </h2>
            <p class="modal-subtitle">Sign in to connect ${escapeHtml(adDef.name)} on ${escapeHtml(pCfg.name)}</p>
          </div>
          <button type="button" id="close-ad-conn-modal" class="btn-icon" aria-label="Close"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body" style="max-height:74vh;overflow-y:auto;">
          <!-- Social / OAuth Login Options -->
          <div id="ad-auth-main-view">
            <div class="ad-oauth-section">
              <span class="form-label">Quick Social Sign-In</span>
              <div class="ad-oauth-buttons">
                <button type="button" class="btn-ad-oauth btn-oauth-google" data-provider-key="google" data-provider="Google">
                  ${getBrandSvgIcon('google', 18)}
                  <span>Continue with Google</span>
                </button>
                <button type="button" class="btn-ad-oauth btn-oauth-microsoft" data-provider-key="microsoft" data-provider="Microsoft">
                  ${getBrandSvgIcon('microsoft', 18)}
                  <span>Continue with Microsoft</span>
                </button>
                <button type="button" class="btn-ad-oauth btn-oauth-native" data-provider-key="${escapeHtml(adDef.platform)}" data-provider="${escapeHtml(pCfg.name)} Business" style="--plat-color:${pCfg.color};">
                  ${getBrandSvgIcon(adDef.platform, 18)}
                  <span>Continue with ${escapeHtml(pCfg.name)} Business</span>
                </button>
              </div>
            </div>

            <div class="ad-auth-divider"><span>or sign in with email &amp; password</span></div>

            <!-- Email & Password Form -->
            <div class="form-group">
              <label class="form-label" for="ad-conn-email">Ads Account Email <span class="required-star">*</span></label>
              <input type="email" id="ad-conn-email" class="form-control" value="${escapeHtml(conn.authEmail || '')}" placeholder="ads@novatech.io" autocomplete="email">
            </div>

            <div class="form-group" style="margin-top:10px;">
              <label class="form-label" for="ad-conn-password">Password <span class="required-star">*</span></label>
              <div class="ad-pwd-wrap">
                <input type="password" id="ad-conn-password" class="form-control" placeholder="Enter your ads account password" autocomplete="current-password">
                <button type="button" id="btn-toggle-ad-pwd" class="btn-icon btn-xs ad-pwd-toggle" aria-label="Toggle password visibility">
                  <i data-lucide="eye"></i>
                </button>
              </div>
            </div>

            <!-- Optional Budget & Account Preferences -->
            <details class="ad-advanced-details" style="margin-top:12px;" ${conn.connected ? 'open' : ''}>
              <summary>Optional: Spend Cap &amp; Tracking Settings</summary>
              <div class="form-row two-col" style="margin-top:10px;">
                <div class="form-group">
                  <label class="form-label" for="ad-conn-spend-cap">Monthly Spend Cap ($)</label>
                  <input type="number" id="ad-conn-spend-cap" class="form-control" min="50" step="50" value="${conn.spendCap || 3000}">
                </div>
                <div class="form-group">
                  <label class="form-label" for="ad-conn-pixel-id">Pixel / Tag ID (Optional)</label>
                  <input type="text" id="ad-conn-pixel-id" class="form-control" value="${escapeHtml(conn.pixelId || '')}" placeholder="Auto-detected">
                </div>
              </div>
              <div class="form-group" style="margin-top:8px;">
                <label class="form-label" for="ad-conn-account-id">Ad Account ID (Auto-detected)</label>
                <input type="text" id="ad-conn-account-id" class="form-control" value="${escapeHtml(conn.accountId || adDef.defaultAccount)}" placeholder="${escapeHtml(adDef.defaultAccount)}">
              </div>
            </details>
          </div>

          <!-- Interactive OAuth Redirect & Consent View -->
          <div id="ad-oauth-redirect-view" class="ad-oauth-redirect-view" hidden></div>
        </div>
        <div class="modal-footer" id="ad-conn-modal-footer" style="justify-content: space-between;">
          ${conn.connected
        ? `<button type="button" id="btn-disconnect-ad-plat" class="btn-secondary" style="color:var(--danger);border-color:rgba(239,68,68,0.35);">Disconnect</button>`
        : `<span></span>`}
          <div style="display:flex;gap:8px;">
            <button type="button" id="btn-cancel-ad-conn" class="btn-secondary">Cancel</button>
            <button type="button" id="btn-save-ad-conn" class="btn-primary">
              <i data-lucide="log-in"></i> ${conn.connected ? 'Update &amp; Reconnect' : 'Sign In &amp; Connect'}
            </button>
          </div>
        </div>
      </div>
    `;

    modal.removeAttribute('hidden');
    modal.style.display = 'flex';
    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();

    const closeIt = () => { modal.setAttribute('hidden', ''); modal.style.display = 'none'; };
    $('#close-ad-conn-modal', modal).addEventListener('click', closeIt);
    $('#btn-cancel-ad-conn', modal).addEventListener('click', closeIt);
    modal.onclick = (e) => { if (e.target === modal) closeIt(); };

    // Toggle password visibility
    const btnTogglePwd = $('#btn-toggle-ad-pwd', modal);
    const pwdInput = $('#ad-conn-password', modal);
    if (btnTogglePwd && pwdInput) {
      btnTogglePwd.addEventListener('click', () => {
        const isPwd = pwdInput.type === 'password';
        pwdInput.type = isPwd ? 'text' : 'password';
        const ic = btnTogglePwd.querySelector('svg, i');
        if (ic) ic.setAttribute('data-lucide', isPwd ? 'eye-off' : 'eye');
        if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
      });
    }

    // Social OAuth Redirect Flow (Google, Microsoft, Native Platform Business SSO)
    const OAUTH_ENDPOINTS = {
      google: 'https://accounts.google.com/o/oauth2/v2/auth?scope=adwords+userinfo.email',
      microsoft: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize?scope=ads.manage',
      facebook: 'https://www.facebook.com/v19.0/dialog/oauth?scope=ads_management,ads_read',
      instagram: 'https://www.facebook.com/v19.0/dialog/oauth?scope=instagram_basic,ads_management',
      twitter: 'https://twitter.com/i/oauth2/authorize?scope=tweet.read+ads.manage',
      linkedin: 'https://www.linkedin.com/oauth/v2/authorization?scope=rw_ads,r_ads_reporting',
      tiktok: 'https://business-api.tiktok.com/portal/auth?scope=ad.manage,report.read'
    };

    const startAdOAuthRedirect = (providerKey, providerName) => {
      const mainView = $('#ad-auth-main-view', modal);
      const redirView = $('#ad-oauth-redirect-view', modal);
      const footer = $('#ad-conn-modal-footer', modal);
      if (!mainView || !redirView) return;

      mainView.setAttribute('hidden', '');
      if (footer) footer.style.display = 'none';
      redirView.removeAttribute('hidden');

      const oauthUrl = OAUTH_ENDPOINTS[providerKey] || OAUTH_ENDPOINTS.google;
      const defaultEmail = providerKey === 'microsoft'
        ? 'marketing@novatech.onmicrosoft.com'
        : providerKey === 'google'
          ? 'ads@novatech.io'
          : `business@${adDef.platform}.novatech.io`;

      // Step 1: Redirecting screen
      redirView.innerHTML = `
        <div class="oauth-redirect-stage">
          <div class="oauth-redirect-brand">${getBrandSvgIcon(providerKey, 36)}</div>
          <div class="oauth-redirect-title">Redirecting to ${escapeHtml(providerName)}...</div>
          <div class="oauth-url-bar">
            <i data-lucide="lock" style="width:12px;height:12px;color:#10b981;flex-shrink:0;"></i>
            <span>${escapeHtml(oauthUrl)}</span>
          </div>
          <div class="oauth-progress-track"><div class="oauth-progress-bar"></div></div>
          <p class="oauth-redirect-hint">Establishing secure OAuth 2.0 PKCE session...</p>
          <button type="button" id="btn-oauth-cancel-redir" class="btn-secondary btn-xs" style="margin-top:8px;">Cancel Redirect</button>
        </div>
      `;
      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();

      let cancelled = false;
      const cancelBtn = $('#btn-oauth-cancel-redir', redirView);
      const goBackToForm = () => {
        cancelled = true;
        redirView.setAttribute('hidden', '');
        mainView.removeAttribute('hidden');
        if (footer) footer.style.display = 'flex';
      };
      if (cancelBtn) cancelBtn.addEventListener('click', goBackToForm);

      // Step 2: Account Picker & Consent Screen after 700ms redirect
      setTimeout(() => {
        if (cancelled || modal.hasAttribute('hidden')) return;
        const altEmail = providerKey === 'microsoft' ? 'finance@novatech.onmicrosoft.com' : 'growth@novatech.io';

        redirView.innerHTML = `
          <div class="oauth-consent-stage">
            <div class="oauth-url-bar" style="margin-bottom:12px;">
              <i data-lucide="lock" style="width:12px;height:12px;color:#10b981;flex-shrink:0;"></i>
              <span>${escapeHtml(oauthUrl)}</span>
            </div>
            <div class="oauth-consent-header">
              ${getBrandSvgIcon(providerKey, 28)}
              <div>
                <div class="oauth-consent-title">Sign in with ${escapeHtml(providerName)}</div>
                <div class="oauth-consent-sub">to authorize <strong>SocialPulse</strong> for ${escapeHtml(adDef.name)}</div>
              </div>
            </div>

            <div class="oauth-account-list">
              <label class="oauth-account-option active">
                <input type="radio" name="oauth-acct" value="${escapeHtml(defaultEmail)}" checked>
                <div class="oauth-acct-avatar">${defaultEmail.slice(0, 2).toUpperCase()}</div>
                <div class="oauth-acct-info">
                  <span class="oauth-acct-name">NovaTech Ads Admin</span>
                  <span class="oauth-acct-email">${escapeHtml(defaultEmail)}</span>
                </div>
              </label>
              <label class="oauth-account-option">
                <input type="radio" name="oauth-acct" value="${escapeHtml(altEmail)}">
                <div class="oauth-acct-avatar" style="background:linear-gradient(135deg,#0ea5e9,#6366f1);">${altEmail.slice(0, 2).toUpperCase()}</div>
                <div class="oauth-acct-info">
                  <span class="oauth-acct-name">NovaTech Growth Team</span>
                  <span class="oauth-acct-email">${escapeHtml(altEmail)}</span>
                </div>
              </label>
            </div>

            <div class="oauth-custom-email-row">
              <input type="email" id="oauth-custom-email" class="form-control" placeholder="Or enter another ${escapeHtml(providerName)} email...">
            </div>

            <div class="oauth-scopes-box">
              <div class="oauth-scopes-title">SocialPulse will be allowed to:</div>
              <ul>
                <li><i data-lucide="check"></i> Create, pause &amp; manage ad campaigns on ${escapeHtml(adDef.name)}</li>
                <li><i data-lucide="check"></i> Read live spend, impressions, clicks &amp; conversion metrics</li>
              </ul>
            </div>

            <div class="oauth-consent-actions">
              <button type="button" id="btn-oauth-back" class="btn-secondary btn-sm">Back</button>
              <button type="button" id="btn-oauth-authorize" class="btn-primary btn-sm">
                <i data-lucide="shield-check"></i> Allow &amp; Return to SocialPulse
              </button>
            </div>
          </div>
        `;
        if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();

        $$('.oauth-account-option', redirView).forEach(opt => {
          opt.addEventListener('click', () => {
            $$('.oauth-account-option', redirView).forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
          });
        });

        $('#btn-oauth-back', redirView).addEventListener('click', goBackToForm);
        $('#btn-oauth-authorize', redirView).addEventListener('click', () => {
          const customEmail = ($('#oauth-custom-email', redirView) || {}).value?.trim();
          const selectedRadio = redirView.querySelector('input[name="oauth-acct"]:checked');
          const chosenEmail = (customEmail && customEmail.includes('@'))
            ? customEmail
            : (selectedRadio ? selectedRadio.value : defaultEmail);

          // Step 3: Callback redirect back to SocialPulse
          redirView.innerHTML = `
            <div class="oauth-redirect-stage">
              <div class="oauth-redirect-brand">${getBrandSvgIcon(providerKey, 36)}</div>
              <div class="oauth-redirect-title" style="color:#10b981;">Authorized! Returning to SocialPulse...</div>
              <div class="oauth-url-bar">
                <i data-lucide="check-circle-2" style="width:12px;height:12px;color:#10b981;flex-shrink:0;"></i>
                <span>https://app.socialpulse.io/oauth/callback?code=sp_auth_ok&amp;account=${escapeHtml(chosenEmail)}</span>
              </div>
            </div>
          `;
          if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();

          setTimeout(() => {
            completeAdConnection(providerName, chosenEmail);
          }, 550);
        });
      }, 700);
    };

    $$('.btn-ad-oauth', modal).forEach(btn => {
      btn.addEventListener('click', () => {
        const providerKey = btn.getAttribute('data-provider-key') || 'google';
        const providerName = btn.getAttribute('data-provider') || 'Google';
        startAdOAuthRedirect(providerKey, providerName);
      });
    });

    const btnDisconn = $('#btn-disconnect-ad-plat', modal);
    if (btnDisconn) {
      btnDisconn.addEventListener('click', () => {
        state.ads.connections[adPlatformId] = { connected: false, accountId: '', pixelId: '', spendCap: 3000, authMethod: '', authEmail: '' };
        saveAdsState();
        closeIt();
        renderAdsManager();
        showToast(`Disconnected ${adDef.name}`, 'info');
      });
    }

    $('#btn-save-ad-conn', modal).addEventListener('click', () => {
      const email = ($('#ad-conn-email', modal) || {}).value?.trim();
      const pwd = ($('#ad-conn-password', modal) || {}).value || '';
      if (!email || !email.includes('@')) {
        showToast('Please enter a valid Ads Account Email (or use Google / Microsoft sign-in above)', 'warning');
        return;
      }
      if (!conn.connected && pwd.length < 4) {
        showToast('Please enter your ads account password (at least 4 characters)', 'warning');
        return;
      }
      completeAdConnection('Email & Password', email);
    });
  }

  /**
   * Opens modal to create and run a new ad directly on an individual platform
   */
  function openRunAdModal(prefillPlatform = null) {
    const initialPlatform = (prefillPlatform && prefillPlatform !== 'all')
      ? prefillPlatform
      : (state.ads.selectedPlatform !== 'all' ? state.ads.selectedPlatform : 'facebook');

    let modal = $('#run-ad-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'run-ad-modal';
      modal.className = 'modal-overlay event-modal-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }

    const todayStr = toLocalDateInputValue(new Date());
    modal.innerHTML = `
      <div class="modal-panel event-modal-panel" style="max-width:580px;">
        <div class="modal-header">
          <div>
            <h2 class="modal-title"><i data-lucide="megaphone"></i> Launch New Ad Campaign</h2>
            <p class="modal-subtitle">Run &amp; monitor a targeted ad directly on an individual social platform</p>
          </div>
          <button type="button" id="close-run-ad-modal" class="btn-icon" aria-label="Close"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body" style="max-height:72vh;overflow-y:auto;">
          <div class="form-row two-col">
            <div class="form-group">
              <label class="form-label" for="run-ad-platform">Social Platform <span class="required-star">*</span></label>
              <select id="run-ad-platform" class="form-select">
                <option value="facebook" ${initialPlatform === 'facebook' ? 'selected' : ''}>Facebook</option>
                <option value="instagram" ${initialPlatform === 'instagram' ? 'selected' : ''}>Instagram</option>
                <option value="twitter" ${initialPlatform === 'twitter' ? 'selected' : ''}>Twitter / X</option>
                <option value="linkedin" ${initialPlatform === 'linkedin' ? 'selected' : ''}>LinkedIn</option>
                <option value="tiktok" ${initialPlatform === 'tiktok' ? 'selected' : ''}>TikTok</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="run-ad-network">Connected Ad Platform <span class="required-star">*</span></label>
              <select id="run-ad-network" class="form-select"></select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="run-ad-name">Campaign Name <span class="required-star">*</span></label>
            <input type="text" id="run-ad-name" class="form-control" placeholder="e.g. Holiday Product Promo — Conversions" maxlength="80">
          </div>

          <div class="form-row two-col">
            <div class="form-group">
              <label class="form-label" for="run-ad-objective">Objective</label>
              <select id="run-ad-objective" class="form-select">
                <option value="Conversions">Conversions</option>
                <option value="Traffic">Website Traffic</option>
                <option value="Lead Gen">Lead Generation</option>
                <option value="Engagement">Engagement &amp; Boost</option>
                <option value="Brand Awareness">Brand Awareness</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="run-ad-format">Ad Format</label>
              <select id="run-ad-format" class="form-select">
                <option value="Single Image">Single Image</option>
                <option value="Video / Reel">Video / Reel</option>
                <option value="Carousel">Carousel</option>
                <option value="Sponsored Post">Sponsored Post</option>
                <option value="Lead Form">Lead Form</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="run-ad-headline">Ad Headline / Hook <span class="required-star">*</span></label>
            <input type="text" id="run-ad-headline" class="form-control" placeholder="e.g. Scale Your Social ROI 3× Faster" maxlength="110">
          </div>

          <div class="form-row two-col">
            <div class="form-group">
              <label class="form-label" for="run-ad-cta">Call to Action</label>
              <select id="run-ad-cta" class="form-select">
                <option value="Learn More">Learn More</option>
                <option value="Shop Now">Shop Now</option>
                <option value="Sign Up">Sign Up</option>
                <option value="Book Demo">Book Demo</option>
                <option value="Download">Download</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="run-ad-audience">Target Audience</label>
              <input type="text" id="run-ad-audience" class="form-control" value="Marketing &amp; Growth · US/UK · 24-45">
            </div>
          </div>

          <div class="form-row two-col">
            <div class="form-group">
              <label class="form-label" for="run-ad-budget">Daily Budget ($)</label>
              <input type="number" id="run-ad-budget" class="form-control" min="5" step="5" value="75">
            </div>
            <div class="form-group">
              <label class="form-label" for="run-ad-days">Duration (Days)</label>
              <input type="number" id="run-ad-days" class="form-control" min="1" max="90" value="14">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="run-ad-start">Start Date</label>
            <input type="date" id="run-ad-start" class="form-control" value="${todayStr}">
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" id="btn-cancel-run-ad" class="btn-secondary">Cancel</button>
          <button type="button" id="btn-launch-ad" class="btn-primary">
            <i data-lucide="rocket"></i> Launch Ad Campaign
          </button>
        </div>
      </div>
    `;

    const populateAdNetworks = (platKey) => {
      const netSelect = $('#run-ad-network', modal);
      if (!netSelect) return;
      const available = AD_PLATFORMS_CATALOG.filter(a => a.platform === platKey);
      const connectedOnly = available.filter(a => state.ads.connections[a.id]?.connected);
      const list = connectedOnly.length ? connectedOnly : available;
      netSelect.innerHTML = list.map(a => {
        const isConn = !!state.ads.connections[a.id]?.connected;
        return `<option value="${a.id}">${escapeHtml(a.name)}${isConn ? ' (Connected)' : ' (Auto-Connect on Launch)'}</option>`;
      }).join('');
    };

    populateAdNetworks(initialPlatform);
    $('#run-ad-platform', modal).addEventListener('change', (e) => populateAdNetworks(e.target.value));

    modal.removeAttribute('hidden');
    modal.style.display = 'flex';
    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();

    const closeIt = () => { modal.setAttribute('hidden', ''); modal.style.display = 'none'; };
    $('#close-run-ad-modal', modal).addEventListener('click', closeIt);
    $('#btn-cancel-run-ad', modal).addEventListener('click', closeIt);
    modal.onclick = (e) => { if (e.target === modal) closeIt(); };

    $('#btn-launch-ad', modal).addEventListener('click', () => {
      const platform = ($('#run-ad-platform', modal) || {}).value || 'facebook';
      const adPlatformId = ($('#run-ad-network', modal) || {}).value;
      const name = ($('#run-ad-name', modal) || {}).value?.trim();
      const objective = ($('#run-ad-objective', modal) || {}).value || 'Conversions';
      const format = ($('#run-ad-format', modal) || {}).value || 'Single Image';
      const headline = ($('#run-ad-headline', modal) || {}).value?.trim();
      const cta = ($('#run-ad-cta', modal) || {}).value || 'Learn More';
      const audience = ($('#run-ad-audience', modal) || {}).value?.trim() || 'Broad Audience';
      const dailyBudget = Math.max(5, parseFloat(($('#run-ad-budget', modal) || {}).value) || 50);
      const durationDays = Math.max(1, parseInt(($('#run-ad-days', modal) || {}).value, 10) || 7);
      const startDate = ($('#run-ad-start', modal) || {}).value || todayStr;

      if (!name) { showToast('Please enter a Campaign Name', 'warning'); return; }
      if (!headline) { showToast('Please enter an Ad Headline', 'warning'); return; }

      // Auto-connect the selected ad platform if it wasn't connected yet
      const adDef = AD_PLATFORMS_CATALOG.find(a => a.id === adPlatformId);
      if (adDef && !state.ads.connections[adPlatformId]?.connected) {
        state.ads.connections[adPlatformId] = {
          connected: true,
          accountId: adDef.defaultAccount,
          pixelId: 'PX-' + Math.floor(10000 + Math.random() * 89999),
          spendCap: 3000
        };
      }

      const isFuture = startDate > todayStr;
      const totalBudget = dailyBudget * durationDays;
      const initialSpent = isFuture ? 0 : Math.round(dailyBudget * 0.65);
      const initialImpr = isFuture ? 0 : Math.round(initialSpent * (110 + Math.random() * 60));
      const initialClicks = isFuture ? 0 : Math.max(1, Math.round(initialImpr * (0.022 + Math.random() * 0.014)));
      const initialConv = isFuture ? 0 : Math.max(0, Math.round(initialClicks * 0.045));

      state.ads.campaigns.unshift({
        id: generateId(),
        name,
        platform,
        adPlatformId,
        objective,
        format,
        status: isFuture ? 'scheduled' : 'active',
        headline,
        cta,
        audience,
        dailyBudget,
        durationDays,
        totalBudget,
        spent: initialSpent,
        impressions: initialImpr,
        clicks: initialClicks,
        conversions: initialConv,
        revenue: initialConv * 28,
        startDate
      });

      saveAdsState();
      closeIt();
      renderAdsManager();
      showToast(`Ad campaign "${name}" launched on ${PLATFORMS[platform]?.name || platform}!`, 'success');
    });
  }

  /**
   * Renders the Ad Spend vs Conversions Chart
   */
  function renderAdsChart(campaigns) {
    const canvas = $('#chart-ads-performance');
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart('adsPerformance');

    const topCamps = (campaigns || []).slice(0, 7);
    const labels = topCamps.map(c => c.name.length > 20 ? c.name.slice(0, 18) + '…' : c.name);
    const spendData = topCamps.map(c => c.spent || 0);
    const convData = topCamps.map(c => c.conversions || 0);

    chartRegistry.adsPerformance = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: labels.length ? labels : ['No Campaigns'],
        datasets: [
          {
            label: 'Ad Spend ($)',
            data: spendData.length ? spendData : [0],
            backgroundColor: 'rgba(99, 102, 241, 0.72)',
            borderColor: '#6366f1',
            borderWidth: 1,
            borderRadius: 6,
            yAxisID: 'y'
          },
          {
            label: 'Conversions',
            data: convData.length ? convData : [0],
            backgroundColor: 'rgba(16, 185, 129, 0.72)',
            borderColor: '#10b981',
            borderWidth: 1,
            borderRadius: 6,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { type: 'linear', position: 'left', beginAtZero: true, title: { display: true, text: 'Spend ($)' } },
          y1: { type: 'linear', position: 'right', beginAtZero: true, grid: { drawOnChartArea: false }, title: { display: true, text: 'Conversions' } }
        }
      }
    });
  }

  /**
   * Renders the full Ad Manager view
   */
  function renderAdsManager() {
    const selectedPlatform = state.ads.selectedPlatform || 'all';
    const statusFilter = state.ads.statusFilter || 'all';

    // 1. Sync platform tabs & status dropdown
    $$('#ads-platform-tabs .ads-platform-tab').forEach(tab => {
      const p = tab.getAttribute('data-platform');
      const isActive = p === selectedPlatform;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    const statusSelect = $('#ads-status-filter');
    if (statusSelect) statusSelect.value = statusFilter;

    // 2. Render Connected Ad Platforms Grid (filtered by selected social platform)
    const connGrid = $('#ads-connections-grid');
    const connHeading = $('#ads-connections-heading');
    const connCountBadge = $('#ads-connected-count');

    const visibleAdPlatforms = AD_PLATFORMS_CATALOG.filter(a => selectedPlatform === 'all' || a.platform === selectedPlatform);
    const connectedCount = visibleAdPlatforms.filter(a => state.ads.connections[a.id]?.connected).length;

    if (connHeading) {
      connHeading.textContent = selectedPlatform === 'all'
        ? 'Connected Ad Platforms Across Channels'
        : `${PLATFORMS[selectedPlatform]?.name || selectedPlatform} Ad Platforms`;
    }
    if (connCountBadge) {
      connCountBadge.textContent = `${connectedCount} / ${visibleAdPlatforms.length} Connected`;
    }

    if (connGrid) {
      connGrid.innerHTML = visibleAdPlatforms.map(ad => {
        const pCfg = PLATFORMS[ad.platform] || PLATFORMS.facebook;
        const conn = state.ads.connections[ad.id] || { connected: false };
        const isConn = !!conn.connected;
        return `
          <div class="ad-platform-conn-card ${isConn ? 'connected' : ''}" data-ad-platform-id="${ad.id}">
            <div class="ad-conn-top">
              <div class="ad-conn-plat-tag" style="background:${pCfg.bgLight};color:${pCfg.color};">
                <i data-lucide="${pCfg.icon}"></i>
                <span>${escapeHtml(pCfg.name)}</span>
              </div>
              <span class="ad-conn-status-pill ${isConn ? 'on' : 'off'}">${isConn ? 'Connected' : 'Not Connected'}</span>
            </div>
            <div class="ad-conn-name">${escapeHtml(ad.name)}</div>
            <div class="ad-conn-desc">${escapeHtml(ad.desc)}</div>
            <div class="ad-conn-footer">
              <span class="ad-conn-acct">${isConn ? escapeHtml(conn.authEmail || `ID: ${conn.accountId}`) : escapeHtml(ad.badge)}</span>
              <button type="button" class="${isConn ? 'btn-secondary' : 'btn-primary'} btn-xs btn-manage-ad-conn" data-ad-platform-id="${ad.id}">
                <i data-lucide="${isConn ? 'settings-2' : 'plug'}"></i>
                <span>${isConn ? 'Configure' : 'Connect'}</span>
              </button>
            </div>
          </div>
        `;
      }).join('');

      $$('.btn-manage-ad-conn', connGrid).forEach(btn => {
        btn.addEventListener('click', () => openConnectAdPlatformModal(btn.getAttribute('data-ad-platform-id')));
      });
    }

    // 3. Filter campaigns
    const filteredCampaigns = (state.ads.campaigns || []).filter(c => {
      if (selectedPlatform !== 'all' && c.platform !== selectedPlatform) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      return true;
    });

    // 4. Render Ad KPIs
    const kpisGrid = $('#ads-kpis-grid');
    if (kpisGrid) {
      const totalSpent = filteredCampaigns.reduce((s, c) => s + (c.spent || 0), 0);
      const totalImpr = filteredCampaigns.reduce((s, c) => s + (c.impressions || 0), 0);
      const totalClicks = filteredCampaigns.reduce((s, c) => s + (c.clicks || 0), 0);
      const totalConv = filteredCampaigns.reduce((s, c) => s + (c.conversions || 0), 0);
      const totalRev = filteredCampaigns.reduce((s, c) => s + (c.revenue || 0), 0);
      const avgCtr = totalImpr > 0 ? ((totalClicks / totalImpr) * 100).toFixed(2) : '0.00';
      const roas = totalSpent > 0 ? (totalRev / totalSpent).toFixed(2) : '0.00';

      kpisGrid.innerHTML = `
        <article class="kpi-card">
          <div class="kpi-top"><div class="kpi-icon-badge"><i data-lucide="dollar-sign"></i></div><span class="delta-badge positive">${filteredCampaigns.filter(c => c.status === 'active').length} Active</span></div>
          <div class="kpi-info"><span class="kpi-label">Total Ad Spend</span><span class="kpi-value">$${formatNumber(totalSpent)}</span></div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top"><div class="kpi-icon-badge"><i data-lucide="eye"></i></div><span class="delta-badge positive">${avgCtr}% CTR</span></div>
          <div class="kpi-info"><span class="kpi-label">Impressions</span><span class="kpi-value">${formatNumber(totalImpr)}</span></div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top"><div class="kpi-icon-badge"><i data-lucide="mouse-pointer-click"></i></div><span class="delta-badge positive">${totalSpent > 0 ? '$' + (totalSpent / Math.max(1, totalClicks)).toFixed(2) + ' CPC' : '—'}</span></div>
          <div class="kpi-info"><span class="kpi-label">Total Clicks</span><span class="kpi-value">${formatNumber(totalClicks)}</span></div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top"><div class="kpi-icon-badge"><i data-lucide="trending-up"></i></div><span class="delta-badge positive">${roas}× ROAS</span></div>
          <div class="kpi-info"><span class="kpi-label">Conversions</span><span class="kpi-value">${formatNumber(totalConv)}</span></div>
        </article>
      `;
    }

    // 5. Render Chart
    renderAdsChart(filteredCampaigns);

    // 6. Render Campaigns Monitor List
    const campList = $('#ads-campaigns-list');
    const campCount = $('#ads-campaigns-count');
    const campHeading = $('#ads-campaigns-heading');
    if (campCount) campCount.textContent = `${filteredCampaigns.length} Campaign${filteredCampaigns.length === 1 ? '' : 's'}`;
    if (campHeading) {
      campHeading.textContent = selectedPlatform === 'all'
        ? 'Active & Monitored Ad Campaigns'
        : `${PLATFORMS[selectedPlatform]?.name || selectedPlatform} Ad Campaigns`;
    }

    if (campList) {
      if (!filteredCampaigns.length) {
        campList.innerHTML = `
          <div class="ads-empty-state">
            <i data-lucide="megaphone"></i>
            <p>No ad campaigns match the current filter. Click <strong>Run New Ad</strong> to launch one!</p>
          </div>
        `;
      } else {
        campList.innerHTML = filteredCampaigns.map(c => {
          const pCfg = PLATFORMS[c.platform] || PLATFORMS.facebook;
          const adDef = AD_PLATFORMS_CATALOG.find(a => a.id === c.adPlatformId);
          const ctr = c.impressions > 0 ? ((c.clicks / c.impressions) * 100).toFixed(2) : '0.00';
          const cpc = c.clicks > 0 ? (c.spent / c.clicks).toFixed(2) : '0.00';
          const roas = c.spent > 0 ? (c.revenue / c.spent).toFixed(2) : '0.00';
          const budgetPct = c.totalBudget > 0 ? Math.min(100, Math.round((c.spent / c.totalBudget) * 100)) : 0;

          return `
            <article class="ad-campaign-card" data-campaign-id="${c.id}">
              <div class="ad-camp-header">
                <div class="ad-camp-title-group">
                  <span class="platform-badge" style="background:${pCfg.bgLight};color:${pCfg.color};">
                    <i data-lucide="${pCfg.icon}"></i> ${escapeHtml(pCfg.name)}
                  </span>
                  <span class="ad-network-tag">${escapeHtml(adDef ? adDef.name : 'Native Ads')}</span>
                  <span class="ad-status-badge status-${c.status}">${escapeHtml(c.status)}</span>
                </div>
                <div class="ad-camp-actions">
                  ${c.status !== 'completed' ? `
                    <button type="button" class="btn-secondary btn-xs btn-toggle-ad-status" data-campaign-id="${c.id}">
                      <i data-lucide="${c.status === 'active' ? 'pause' : 'play'}"></i>
                      <span>${c.status === 'active' ? 'Pause' : 'Resume'}</span>
                    </button>
                  ` : ''}
                  <button type="button" class="btn-secondary btn-xs btn-boost-ad-budget" data-campaign-id="${c.id}" title="Increase daily budget by 25%">
                    <i data-lucide="trending-up"></i>
                    <span>+25% Budget</span>
                  </button>
                  <button type="button" class="btn-icon btn-xs btn-delete-ad" data-campaign-id="${c.id}" title="Delete campaign" aria-label="Delete campaign">
                    <i data-lucide="trash-2"></i>
                  </button>
                </div>
              </div>

              <h3 class="ad-camp-name">${escapeHtml(c.name)}</h3>
              <div class="ad-camp-copy">"${escapeHtml(c.headline)}" · <strong>${escapeHtml(c.cta)}</strong> · ${escapeHtml(c.objective)} (${escapeHtml(c.format)})</div>
              <div class="ad-camp-audience"><i data-lucide="users" style="width:12px;height:12px;"></i> ${escapeHtml(c.audience)} · Started ${escapeHtml(c.startDate)}</div>

              <div class="ad-camp-metrics-grid">
                <div><span class="ad-m-label">Spend / Budget</span><span class="ad-m-val">$${formatNumber(c.spent)} / $${formatNumber(c.totalBudget)}</span></div>
                <div><span class="ad-m-label">Impressions</span><span class="ad-m-val">${formatNumber(c.impressions)}</span></div>
                <div><span class="ad-m-label">Clicks (CTR)</span><span class="ad-m-val">${formatNumber(c.clicks)} (${ctr}%)</span></div>
                <div><span class="ad-m-label">CPC</span><span class="ad-m-val">$${cpc}</span></div>
                <div><span class="ad-m-label">Conversions</span><span class="ad-m-val">${formatNumber(c.conversions)}</span></div>
                <div><span class="ad-m-label">ROAS</span><span class="ad-m-val ad-roas">${roas}×</span></div>
              </div>

              <div class="ad-budget-bar-wrap" title="${budgetPct}% of total budget spent">
                <div class="ad-budget-bar-fill" style="width:${budgetPct}%;background:${pCfg.color};"></div>
              </div>
            </article>
          `;
        }).join('');

        $$('.btn-toggle-ad-status', campList).forEach(btn => {
          btn.addEventListener('click', () => {
            const cid = btn.getAttribute('data-campaign-id');
            const camp = state.ads.campaigns.find(x => x.id === cid);
            if (!camp) return;
            camp.status = camp.status === 'active' ? 'paused' : 'active';
            saveAdsState();
            renderAdsManager();
            showToast(`Campaign "${camp.name}" ${camp.status === 'active' ? 'resumed' : 'paused'}.`, 'info');
          });
        });

        $$('.btn-boost-ad-budget', campList).forEach(btn => {
          btn.addEventListener('click', () => {
            const cid = btn.getAttribute('data-campaign-id');
            const camp = state.ads.campaigns.find(x => x.id === cid);
            if (!camp) return;
            camp.dailyBudget = Math.round(camp.dailyBudget * 1.25);
            camp.totalBudget = camp.dailyBudget * (camp.durationDays || 14);
            saveAdsState();
            renderAdsManager();
            showToast(`Increased daily budget to $${camp.dailyBudget}/day!`, 'success');
          });
        });

        $$('.btn-delete-ad', campList).forEach(btn => {
          btn.addEventListener('click', () => {
            const cid = btn.getAttribute('data-campaign-id');
            state.ads.campaigns = state.ads.campaigns.filter(x => x.id !== cid);
            saveAdsState();
            renderAdsManager();
            showToast('Ad campaign removed', 'info');
          });
        });
      }
    }

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  /* ==========================================================================
     SECTION 13F: UNIFIED INBOX, APPROVALS, CRM LEADS, EVERGREEN LIBRARY & EXEC REPORT
     ========================================================================== */

  const DEFAULT_INBOX_MESSAGES = [
    {
      id: 'msg-101',
      platform: 'linkedin',
      type: 'comment',
      sender: 'Elena Vance',
      handle: 'VP Marketing @ CloudScale',
      text: 'This ROI breakdown is super clear. Does SocialPulse support multi-brand approval workflows for 15+ team seats?',
      sentiment: 'question',
      status: 'open',
      assignee: 'Alex M.',
      time: '12m ago',
      replyText: '',
      isLead: false
    },
    {
      id: 'msg-102',
      platform: 'twitter',
      type: 'dm',
      sender: 'Marcus Chen',
      handle: '@marcuschen_dev',
      text: 'Hey team! Love the new RSS auto-posting feature. Can we get a quick demo for our agency?',
      sentiment: 'positive',
      status: 'open',
      assignee: 'Sarah K.',
      time: '28m ago',
      replyText: '',
      isLead: true
    },
    {
      id: 'msg-103',
      platform: 'instagram',
      type: 'mention',
      sender: 'Studio Pixel',
      handle: '@studiopixel.co',
      text: 'Switched from legacy schedulers to @novatech.io SocialPulse — saved 6 hours/week on client reports!',
      sentiment: 'positive',
      status: 'open',
      assignee: 'Growth Team',
      time: '1h ago',
      replyText: '',
      isLead: false
    },
    {
      id: 'msg-104',
      platform: 'facebook',
      type: 'comment',
      sender: 'David Miller',
      handle: 'David Miller',
      text: 'Having trouble connecting our backup Business Manager pixel — where is the support doc?',
      sentiment: 'urgent',
      status: 'open',
      assignee: 'Alex M.',
      time: '2h ago',
      replyText: '',
      isLead: false
    },
    {
      id: 'msg-105',
      platform: 'tiktok',
      type: 'comment',
      sender: 'Aria Brooks',
      handle: '@ariabrooks',
      text: 'Wait this script studio actually writes good hooks?? Dropping a follow.',
      sentiment: 'positive',
      status: 'resolved',
      assignee: 'Sarah K.',
      time: '5h ago',
      replyText: 'Thanks Aria! Glad the Video Script Studio is helping your workflow.',
      isLead: false
    }
  ];

  const DEFAULT_APPROVAL_QUEUE = [
    {
      id: 'appr-201',
      author: 'Sarah K.',
      platforms: ['linkedin', 'twitter'],
      scheduledDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
      scheduledTime: '10:00',
      text: 'Q4 Social Benchmark Report is live: teams using unified approval queues + evergreen recycling cut manual scheduling by 64%. Grab the full breakdown via link below. #MarketingOps #SocialROI',
      status: 'pending',
      reviewerNote: '',
      createdAt: new Date().toISOString()
    },
    {
      id: 'appr-202',
      author: 'Marcus D.',
      platforms: ['instagram', 'tiktok'],
      scheduledDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      scheduledTime: '17:30',
      text: 'Behind the scenes: How we turn 1 blog post into 5 platform-native videos & carousels in under 10 minutes.',
      status: 'pending',
      reviewerNote: '',
      createdAt: new Date().toISOString()
    }
  ];

  const DEFAULT_CRM_LEADS = [
    {
      id: 'lead-301',
      name: 'Marcus Chen',
      handle: '@marcuschen_dev',
      platform: 'twitter',
      campaign: 'RSS-AutoPost-Launch',
      stage: 'Qualified',
      value: 4800,
      capturedAt: 'Today'
    },
    {
      id: 'lead-302',
      name: 'Priya Nair',
      handle: 'Head of Growth @ FinFlow',
      platform: 'linkedin',
      campaign: 'Q4-ROI-Benchmark',
      stage: 'Proposal',
      value: 12500,
      capturedAt: 'Yesterday'
    },
    {
      id: 'lead-303',
      name: 'Liam O\'Connor',
      handle: '@liam_ecom',
      platform: 'instagram',
      campaign: 'Creator-Bundle-Ad',
      stage: 'Closed Won',
      value: 3200,
      capturedAt: '3 days ago'
    }
  ];

  const DEFAULT_EVERGREEN_LIBRARY = [
    {
      id: 'evg-401',
      title: 'Why Evergreen Queues Beat One-Off Posting',
      category: 'Thought Leadership',
      platform: 'linkedin',
      intervalDays: 14,
      recycleEnabled: true,
      timesRecycled: 6,
      avgEngagement: '4.8%',
      content: 'Your best insights shouldn\'t disappear after 24 hours. Re-queue top-performing educational posts every 14–21 days to reach new followers without rewriting from scratch. #ContentStrategy #B2BMarketing'
    },
    {
      id: 'evg-402',
      title: 'Weekly 3-Step Hook Formula',
      category: 'Evergreen Tip',
      platform: 'twitter',
      intervalDays: 10,
      recycleEnabled: true,
      timesRecycled: 9,
      avgEngagement: '6.1%',
      content: 'The 3-part hook that doubles scroll-stop rate:\n1. Call out a costly mistake\n2. Share the exact metric shift\n3. Give a 15-second takeaway\n\nSave this for your next thread.'
    },
    {
      id: 'evg-403',
      title: 'SocialPulse 1-Click Board Reporting',
      category: 'Product Highlight',
      platform: 'instagram',
      intervalDays: 21,
      recycleEnabled: false,
      timesRecycled: 3,
      avgEngagement: '5.3%',
      content: 'Stop screenshotting spreadsheets before Monday standup. Export clean, client-ready PDF & CSV performance reports in one click inside SocialPulse. #AgencyLife #SocialMediaTools'
    }
  ];

  function saveInboxState() {
    storage.set(STORAGE_KEYS.INBOX_MESSAGES, state.inbox.messages);
    storage.set(STORAGE_KEYS.APPROVAL_QUEUE, state.inbox.approvals);
    storage.set(STORAGE_KEYS.CRM_LEADS, state.inbox.leads);
    updateInboxSidebarBadge();
  }

  function saveLibraryState() {
    storage.set(STORAGE_KEYS.EVERGREEN_LIBRARY, state.library.items);
  }

  function updateInboxSidebarBadge() {
    const openMsgs = (state.inbox.messages || []).filter(m => m.status === 'open').length;
    const pendingAppr = (state.inbox.approvals || []).filter(a => a.status === 'pending').length;
    const total = openMsgs + pendingAppr;
    const badge = $('#sidebar-inbox-badge');
    if (badge) {
      badge.textContent = total;
      badge.style.display = total > 0 ? 'inline-flex' : 'none';
    }
  }

  function submitComposerForApproval() {
    const txtEl = $('#compose-text');
    const text = txtEl ? txtEl.value.trim() : '';
    if (!text) {
      showToast('Please write post content before submitting for approval', 'warning');
      return;
    }
    const selectedPlatforms = $$('input[name="compose-platform"]:checked').map(cb => cb.value);
    const platforms = selectedPlatforms.length ? selectedPlatforms : ['linkedin'];
    const dateVal = ($('#compose-date') || {}).value || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const timeVal = ($('#compose-time') || {}).value || '10:00';

    state.inbox.approvals.unshift({
      id: 'appr-' + Date.now(),
      author: 'You (Draft)',
      platforms,
      scheduledDate: dateVal,
      scheduledTime: timeVal,
      text,
      status: 'pending',
      reviewerNote: '',
      createdAt: new Date().toISOString()
    });
    saveInboxState();
    if (txtEl) {
      txtEl.value = '';
      updateCharCounter('', false);
    }
    showToast('Post submitted to Team Approval Queue!', 'success');
  }

  function renderInboxView() {
    const openMsgs = state.inbox.messages.filter(m => m.status === 'open').length;
    const pendingAppr = state.inbox.approvals.filter(a => a.status === 'pending').length;
    const leads = state.inbox.leads || [];
    const pipelineVal = leads.reduce((s, l) => s + (Number(l.value) || 0), 0);

    const cMsg = $('#inbox-tab-count-messages');
    const cAppr = $('#inbox-tab-count-approvals');
    const cLead = $('#inbox-tab-count-leads');
    if (cMsg) cMsg.textContent = openMsgs;
    if (cAppr) cAppr.textContent = pendingAppr;
    if (cLead) cLead.textContent = leads.length;

    const kpiStrip = $('#inbox-kpi-strip');
    if (kpiStrip) {
      kpiStrip.innerHTML = `
        <div class="card inbox-kpi-card"><span class="kpi-label">Open Inbox Items</span><strong class="kpi-val">${openMsgs}</strong></div>
        <div class="card inbox-kpi-card"><span class="kpi-label">Pending Approvals</span><strong class="kpi-val" style="color:#f59e0b;">${pendingAppr}</strong></div>
        <div class="card inbox-kpi-card"><span class="kpi-label">Tracked Social Leads</span><strong class="kpi-val" style="color:#38bdf8;">${leads.length}</strong></div>
        <div class="card inbox-kpi-card"><span class="kpi-label">Attributed Pipeline</span><strong class="kpi-val" style="color:#10b981;">$${pipelineVal.toLocaleString()}</strong></div>
      `;
    }

    // Toggle panels
    $$('.inbox-tab-btn').forEach(btn => {
      const t = btn.getAttribute('data-inbox-tab');
      const isAct = t === state.inbox.activeTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    ['messages', 'approvals', 'leads'].forEach(t => {
      const panel = $(`#inbox-panel-${t}`);
      if (panel) panel.hidden = state.inbox.activeTab !== t;
    });

    if (state.inbox.activeTab === 'messages') renderInboxMessagesList();
    if (state.inbox.activeTab === 'approvals') renderApprovalQueueList();
    if (state.inbox.activeTab === 'leads') renderCrmLeadsList();
    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  function renderInboxMessagesList() {
    const container = $('#inbox-messages-list');
    if (!container) return;
    const pFilt = state.inbox.platformFilter;
    const tFilt = state.inbox.typeFilter;
    const sFilt = state.inbox.statusFilter;
    const q = (state.inbox.searchQuery || '').toLowerCase().trim();

    const filtered = state.inbox.messages.filter(m => {
      if (pFilt !== 'all' && m.platform !== pFilt) return false;
      if (tFilt !== 'all' && m.type !== tFilt) return false;
      if (sFilt !== 'all' && m.status !== sFilt) return false;
      if (q && !(m.sender + ' ' + m.handle + ' ' + m.text).toLowerCase().includes(q)) return false;
      return true;
    });

    if (!filtered.length) {
      container.innerHTML = `<div class="card empty-state-card"><p>No inbox items match the current filters. You're all caught up!</p></div>`;
      return;
    }

    const sentimentColors = { positive: '#10b981', question: '#38bdf8', urgent: '#ef4444', neutral: '#94a3b8' };
    container.innerHTML = filtered.map(m => {
      const pCfg = PLATFORMS[m.platform] || PLATFORMS.twitter;
      const sCol = sentimentColors[m.sentiment] || '#94a3b8';
      return `
        <div class="card inbox-msg-card ${m.status === 'resolved' ? 'is-resolved' : ''}" data-msg-id="${m.id}">
          <div class="inbox-msg-top">
            <div class="inbox-sender-row">
              <div class="inbox-brand-icon">${getBrandSvgIcon(m.platform, 20)}</div>
              <div>
                <div class="inbox-sender-name">${escapeHtml(m.sender)} <span class="inbox-handle">${escapeHtml(m.handle)}</span></div>
                <div class="inbox-meta-row">
                  <span class="inbox-pill">${escapeHtml(m.type.toUpperCase())}</span>
                  <span class="inbox-pill" style="color:${sCol};border-color:${sCol}44;">${escapeHtml(m.sentiment)}</span>
                  <span class="inbox-time">${escapeHtml(m.time)} · ${escapeHtml(pCfg.name)}</span>
                </div>
              </div>
            </div>
            <div class="inbox-msg-controls">
              <select class="form-select inbox-assign-select" data-msg-id="${m.id}" aria-label="Assign owner">
                ${['Alex M.', 'Sarah K.', 'Growth Team'].map(o => `<option value="${o}" ${m.assignee === o ? 'selected' : ''}>${o}</option>`).join('')}
              </select>
              <button type="button" class="btn-secondary btn-xs btn-toggle-lead" data-msg-id="${m.id}" title="Tag as CRM Lead">
                <i data-lucide="briefcase"></i> ${m.isLead ? 'CRM Lead ✓' : 'Tag Lead'}
              </button>
              <button type="button" class="btn-secondary btn-xs btn-toggle-resolve" data-msg-id="${m.id}">
                <i data-lucide="${m.status === 'open' ? 'check' : 'rotate-ccw'}"></i> ${m.status === 'open' ? 'Resolve' : 'Reopen'}
              </button>
            </div>
          </div>
          <p class="inbox-msg-body">${escapeHtml(m.text)}</p>
          ${m.replyText ? `<div class="inbox-replied-note"><strong>Replied:</strong> ${escapeHtml(m.replyText)}</div>` : ''}
          <div class="inbox-reply-row">
            <input type="text" class="form-control inbox-reply-input" data-msg-id="${m.id}" placeholder="Write a quick reply &amp; resolve...">
            <button type="button" class="btn-primary btn-sm btn-send-inbox-reply" data-msg-id="${m.id}">
              <i data-lucide="send"></i> Reply
            </button>
          </div>
        </div>
      `;
    }).join('');

    $$('.inbox-assign-select', container).forEach(sel => {
      sel.addEventListener('change', () => {
        const msg = state.inbox.messages.find(x => x.id === sel.getAttribute('data-msg-id'));
        if (msg) { msg.assignee = sel.value; saveInboxState(); showToast(`Assigned to ${sel.value}`, 'info'); }
      });
    });

    $$('.btn-toggle-resolve', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const msg = state.inbox.messages.find(x => x.id === btn.getAttribute('data-msg-id'));
        if (msg) {
          msg.status = msg.status === 'open' ? 'resolved' : 'open';
          saveInboxState();
          renderInboxView();
        }
      });
    });

    $$('.btn-toggle-lead', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const msg = state.inbox.messages.find(x => x.id === btn.getAttribute('data-msg-id'));
        if (!msg) return;
        if (!msg.isLead) {
          msg.isLead = true;
          state.inbox.leads.unshift({
            id: 'lead-' + Date.now(),
            name: msg.sender,
            handle: msg.handle,
            platform: msg.platform,
            campaign: 'Organic-Inbox',
            stage: 'New Lead',
            value: 3500,
            capturedAt: 'Just now'
          });
          showToast(`${msg.sender} added to CRM Lead Attribution!`, 'success');
        } else {
          showToast(`${msg.sender} is already tracked in CRM Leads`, 'info');
        }
        saveInboxState();
        renderInboxView();
      });
    });

    $$('.btn-send-inbox-reply', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-msg-id');
        const msg = state.inbox.messages.find(x => x.id === id);
        const inp = container.querySelector(`.inbox-reply-input[data-msg-id="${id}"]`);
        const val = inp ? inp.value.trim() : '';
        if (!val) { showToast('Enter a reply first', 'warning'); return; }
        if (msg) {
          msg.replyText = val;
          msg.status = 'resolved';
          saveInboxState();
          renderInboxView();
          showToast(`Reply sent to ${msg.sender} & marked resolved`, 'success');
        }
      });
    });
  }

  function renderApprovalQueueList() {
    const container = $('#approvals-list');
    if (!container) return;
    const items = state.inbox.approvals || [];
    if (!items.length) {
      container.innerHTML = `<div class="card empty-state-card"><p>No posts in the Approval Queue. Submit a draft from Compose to review it here.</p></div>`;
      return;
    }

    container.innerHTML = items.map(item => {
      const statusBadge = item.status === 'approved'
        ? '<span class="appr-status-badge is-approved">Approved &amp; Scheduled</span>'
        : item.status === 'changes_requested'
          ? '<span class="appr-status-badge is-changes">Changes Requested</span>'
          : '<span class="appr-status-badge is-pending">Pending Sign-Off</span>';
      return `
        <div class="card approval-card" data-appr-id="${item.id}">
          <div class="approval-card-top">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>${escapeHtml(item.author)}</strong>
              <span class="inbox-time">Scheduled: ${escapeHtml(item.scheduledDate)} at ${escapeHtml(item.scheduledTime)}</span>
              <div style="display:inline-flex;gap:4px;align-items:center;">${(item.platforms || []).map(p => getBrandSvgIcon(p, 16)).join('')}</div>
            </div>
            ${statusBadge}
          </div>
          <p class="approval-post-text">${escapeHtml(item.text)}</p>
          ${item.reviewerNote ? `<div class="inbox-replied-note"><strong>Reviewer Note:</strong> ${escapeHtml(item.reviewerNote)}</div>` : ''}
          ${item.status !== 'approved' ? `
            <div class="approval-actions-row">
              <input type="text" class="form-control appr-note-input" data-appr-id="${item.id}" placeholder="Optional reviewer feedback...">
              <button type="button" class="btn-secondary btn-sm btn-appr-changes" data-appr-id="${item.id}">Request Changes</button>
              <button type="button" class="btn-primary btn-sm btn-appr-approve" data-appr-id="${item.id}">
                <i data-lucide="check"></i> Approve &amp; Schedule
              </button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    $$('.btn-appr-approve', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-appr-id');
        const item = state.inbox.approvals.find(a => a.id === id);
        if (!item) return;
        item.status = 'approved';
        const noteInp = container.querySelector(`.appr-note-input[data-appr-id="${id}"]`);
        if (noteInp && noteInp.value.trim()) item.reviewerNote = noteInp.value.trim();

        // Schedule into main posts array
        const primaryPlat = (item.platforms && item.platforms[0]) || 'linkedin';
        const newPost = {
          id: crypto.randomUUID ? crypto.randomUUID() : 'post-' + Date.now(),
          platform: primaryPlat,
          platforms: item.platforms,
          text: item.text,
          status: 'scheduled',
          scheduledFor: `${item.scheduledDate}T${item.scheduledTime}:00`,
          date: item.scheduledDate,
          time: item.scheduledTime,
          likes: 0, comments: 0, shares: 0, impressions: 0,
          createdAt: new Date().toISOString()
        };
        state.posts.unshift(newPost);
        storage.set(STORAGE_KEYS.USER_POSTS, state.posts.filter(p => p.id.length === 36));
        saveInboxState();
        renderInboxView();
        showToast('Post approved and added to Calendar!', 'success');
      });
    });

    $$('.btn-appr-changes', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-appr-id');
        const item = state.inbox.approvals.find(a => a.id === id);
        if (!item) return;
        const noteInp = container.querySelector(`.appr-note-input[data-appr-id="${id}"]`);
        item.status = 'changes_requested';
        item.reviewerNote = (noteInp && noteInp.value.trim()) || 'Please refine hook & CTA before scheduling.';
        saveInboxState();
        renderInboxView();
        showToast('Requested changes from author', 'info');
      });
    });
  }

  function renderCrmLeadsList() {
    const container = $('#crm-leads-list');
    if (!container) return;
    const leads = state.inbox.leads || [];
    if (!leads.length) {
      container.innerHTML = `<div class="card empty-state-card"><p>No CRM leads captured yet. Click "Tag Lead" on any Social Inbox message.</p></div>`;
      return;
    }

    container.innerHTML = `
      <div class="card" style="overflow-x:auto;">
        <table class="crm-leads-table">
          <thead>
            <tr>
              <th>Contact</th>
              <th>Source Platform</th>
              <th>Campaign / UTM</th>
              <th>Pipeline Stage</th>
              <th>Est. Value</th>
              <th>Captured</th>
            </tr>
          </thead>
          <tbody>
            ${leads.map(l => `
              <tr>
                <td><strong>${escapeHtml(l.name)}</strong><br><span class="inbox-handle">${escapeHtml(l.handle)}</span></td>
                <td><span style="display:inline-flex;align-items:center;gap:6px;">${getBrandSvgIcon(l.platform, 16)} ${escapeHtml((PLATFORMS[l.platform] || {}).name || l.platform)}</span></td>
                <td><code>${escapeHtml(l.campaign)}</code></td>
                <td>
                  <select class="form-select crm-stage-select" data-lead-id="${l.id}">
                    ${['New Lead', 'Qualified', 'Proposal', 'Closed Won'].map(st => `<option value="${st}" ${l.stage === st ? 'selected' : ''}>${st}</option>`).join('')}
                  </select>
                </td>
                <td style="font-weight:600;color:#10b981;">$${Number(l.value || 0).toLocaleString()}</td>
                <td>${escapeHtml(l.capturedAt)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    $$('.crm-stage-select', container).forEach(sel => {
      sel.addEventListener('change', () => {
        const lead = state.inbox.leads.find(x => x.id === sel.getAttribute('data-lead-id'));
        if (lead) { lead.stage = sel.value; saveInboxState(); showToast(`Updated ${lead.name} to ${sel.value}`, 'success'); }
      });
    });
  }

  function renderLibraryView() {
    const countEvg = $('#library-count-evergreen');
    if (countEvg) countEvg.textContent = (state.library.items || []).length;

    const autoToggle = $('#evergreen-auto-recycle-toggle');
    if (autoToggle) autoToggle.checked = !!state.library.autoRecycleEnabled;

    $$('.library-tab-btn').forEach(btn => {
      const t = btn.getAttribute('data-library-tab');
      const isAct = t === state.library.activeTab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    const pEvg = $('#library-panel-evergreen');
    const pBulk = $('#library-panel-bulk');
    if (pEvg) pEvg.hidden = state.library.activeTab !== 'evergreen';
    if (pBulk) pBulk.hidden = state.library.activeTab !== 'bulk';

    const grid = $('#evergreen-library-grid');
    if (grid && state.library.activeTab === 'evergreen') {
      grid.innerHTML = (state.library.items || []).map(item => `
        <div class="card evergreen-card" data-lib-id="${item.id}">
          <div class="evergreen-card-top">
            <div style="display:flex;align-items:center;gap:8px;">
              ${getBrandSvgIcon(item.platform, 18)}
              <span class="inbox-pill">${escapeHtml(item.category)}</span>
            </div>
            <label class="evergreen-item-toggle" title="Auto-recycle every ${item.intervalDays} days">
              <input type="checkbox" class="lib-recycle-toggle" data-lib-id="${item.id}" ${item.recycleEnabled ? 'checked' : ''}>
              <span>Every ${item.intervalDays}d</span>
            </label>
          </div>
          <h3 class="evergreen-title">${escapeHtml(item.title)}</h3>
          <p class="evergreen-body">${escapeHtml(item.content)}</p>
          <div class="evergreen-stats-row">
            <span>Recycled ${item.timesRecycled || 0}×</span>
            <span>Avg Eng: ${escapeHtml(item.avgEngagement || '4.2%')}</span>
          </div>
          <div class="evergreen-actions-row">
            <button type="button" class="btn-secondary btn-xs btn-lib-to-composer" data-lib-id="${item.id}">Load in Compose</button>
            <button type="button" class="btn-primary btn-xs btn-lib-queue-now" data-lib-id="${item.id}">
              <i data-lucide="calendar-plus"></i> Queue Next Slot
            </button>
          </div>
        </div>
      `).join('');

      $$('.lib-recycle-toggle', grid).forEach(cb => {
        cb.addEventListener('change', () => {
          const item = state.library.items.find(x => x.id === cb.getAttribute('data-lib-id'));
          if (item) {
            item.recycleEnabled = cb.checked;
            saveLibraryState();
            showToast(`Evergreen recycling ${cb.checked ? 'enabled' : 'paused'} for "${item.title}"`, 'info');
          }
        });
      });

      $$('.btn-lib-to-composer', grid).forEach(btn => {
        btn.addEventListener('click', () => {
          const item = state.library.items.find(x => x.id === btn.getAttribute('data-lib-id'));
          if (!item) return;
          navigateTo('composer');
          const txt = $('#compose-text');
          if (txt) { txt.value = item.content; updateCharCounter(txt.value, false); }
          showToast('Loaded evergreen template into Composer', 'success');
        });
      });

      $$('.btn-lib-queue-now', grid).forEach(btn => {
        btn.addEventListener('click', () => {
          const item = state.library.items.find(x => x.id === btn.getAttribute('data-lib-id'));
          if (!item) return;
          const nextDate = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
          const newPost = {
            id: crypto.randomUUID ? crypto.randomUUID() : 'post-' + Date.now(),
            platform: item.platform,
            platforms: [item.platform],
            text: item.content,
            status: 'scheduled',
            scheduledFor: `${nextDate}T11:00:00`,
            date: nextDate,
            time: '11:00',
            likes: 0, comments: 0, shares: 0, impressions: 0,
            createdAt: new Date().toISOString()
          };
          item.timesRecycled = (item.timesRecycled || 0) + 1;
          state.posts.unshift(newPost);
          storage.set(STORAGE_KEYS.USER_POSTS, state.posts.filter(p => p.id.length === 36));
          saveLibraryState();
          renderLibraryView();
          showToast(`Queued "${item.title}" for ${nextDate} at 11:00!`, 'success');
        });
      });
    }

    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  function parseBulkCsvText(rawText) {
    const lines = (rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const validPlatforms = ['twitter', 'instagram', 'facebook', 'linkedin', 'tiktok'];
    const parsed = [];
    lines.forEach((line, idx) => {
      if (idx === 0 && line.toLowerCase().startsWith('date,')) return; // skip header
      const parts = line.split(',');
      const date = (parts[0] || '').trim();
      const time = (parts[1] || '10:00').trim();
      const platform = (parts[2] || 'linkedin').trim().toLowerCase();
      const campaign = parts.length >= 5 ? parts[parts.length - 1].trim() : 'Bulk-Batch';
      const content = parts.length >= 5
        ? parts.slice(3, parts.length - 1).join(',').trim()
        : (parts.slice(3).join(',') || '').trim();
      const when = new Date(`${date}T${/^\d{1,2}:\d{2}$/.test(time) ? time.padStart(5, '0') : '10:00'}:00`);
      let reason = '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(when.getTime())) reason = 'invalid date (use YYYY-MM-DD)';
      else if (when.getTime() < Date.now() - 60_000) reason = 'date/time is in the past';
      else if (!validPlatforms.includes(platform)) reason = `unknown platform "${platform}"`;
      else if (!content.length) reason = 'empty content';
      const isValid = !reason;
      parsed.push({ date, time, platform, content, campaign, isValid, reason });
    });
    state.library.parsedBatch = parsed;
    const preview = $('#bulk-csv-preview');
    const schedBtn = $('#btn-schedule-bulk-csv');
    const validCount = parsed.filter(r => r.isValid).length;
    if (schedBtn) schedBtn.disabled = validCount === 0;
    if (preview) {
      if (!parsed.length) {
        preview.innerHTML = '<p style="color:var(--text-muted);">No rows detected.</p>';
      } else {
        preview.innerHTML = `
          <div style="margin-bottom:8px;font-size:13px;"><strong>${validCount}</strong> valid posts ready to schedule (${parsed.length - validCount} invalid)</div>
          <div class="bulk-preview-list">
            ${parsed.map(r => `
              <div class="bulk-preview-row ${r.isValid ? 'is-valid' : 'is-invalid'}">
                <span>${r.isValid ? '✓' : '⚠'}</span>
                <span>${escapeHtml(r.date)} ${escapeHtml(r.time)}</span>
                <span>${escapeHtml(r.platform)}</span>
                <span class="bulk-preview-text">${escapeHtml(r.content)}${r.reason ? ` <em style="color:var(--text-muted);">(${escapeHtml(r.reason)})</em>` : ''}</span>
              </div>
            `).join('')}
          </div>
        `;
      }
    }
  }

  function openExecutiveReportModal() {
    const modal = $('#exec-report-modal');
    const body = $('#exec-report-body');
    if (!modal || !body) return;

    const leads = state.inbox.leads || [];
    const pipeline = leads.reduce((s, l) => s + (Number(l.value) || 0), 0);
    const adSpend = (state.ads.campaigns || []).reduce((s, c) => s + (Number(c.spent) || 0), 0);
    const adConv = (state.ads.campaigns || []).reduce((s, c) => s + (Number(c.conversions) || 0), 0);
    const publishedCount = (state.posts || []).filter(p => p.status === 'published').length;
    const scheduledCount = (state.posts || []).filter(p => p.status === 'scheduled').length;

    body.innerHTML = `
      <div class="exec-report-sheet" id="exec-report-printable">
        <div class="exec-report-banner">
          <div>
            <h3 style="margin:0;font-size:18px;">SocialPulse Executive Performance Brief</h3>
            <p style="margin:4px 0 0;font-size:12px;opacity:0.8;">Generated ${new Date().toLocaleDateString()} · All Connected Channels</p>
          </div>
          <span class="inbox-pill" style="background:rgba(16,185,129,0.15);color:#10b981;">Board-Ready</span>
        </div>
        <div class="exec-kpi-grid">
          <div class="exec-kpi-box"><span>Published Posts</span><strong>${publishedCount}</strong></div>
          <div class="exec-kpi-box"><span>Scheduled Queue</span><strong>${scheduledCount}</strong></div>
          <div class="exec-kpi-box"><span>Attributed Pipeline</span><strong style="color:#10b981;">$${pipeline.toLocaleString()}</strong></div>
          <div class="exec-kpi-box"><span>Paid Ad Conversions</span><strong>${adConv.toLocaleString()} ($${adSpend.toLocaleString()} spend)</strong></div>
        </div>
        <h4 style="margin:16px 0 8px;">CRM &amp; Channel Attribution Summary</h4>
        <table class="crm-leads-table">
          <thead><tr><th>Channel</th><th>Tracked Leads</th><th>Pipeline Value</th><th>Status</th></tr></thead>
          <tbody>
            ${['linkedin', 'twitter', 'instagram', 'facebook', 'tiktok'].map(p => {
      const pLeads = leads.filter(l => l.platform === p);
      const pVal = pLeads.reduce((s, l) => s + (Number(l.value) || 0), 0);
      return `<tr>
                <td>${escapeHtml((PLATFORMS[p] || {}).name || p)}</td>
                <td>${pLeads.length}</td>
                <td style="color:#10b981;font-weight:600;">$${pVal.toLocaleString()}</td>
                <td>Active</td>
              </tr>`;
    }).join('')}
          </tbody>
        </table>
      </div>
    `;

    modal.removeAttribute('hidden');
    modal.style.display = 'flex';
    if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
  }

  /* ==========================================================================
     SECTION 14: TOAST NOTIFICATION SYSTEM
     ========================================================================== */

  /**
   * Dispatches floating toast notification
   * @param {string} message - Content
   * @param {'success'|'error'|'info'|'warning'} type - Tone
   * @param {number} duration - Auto-dismiss timeout (ms)
   */
  // Errors and warnings stay up long enough to read; returns a function that dismisses the toast early.
  const TOAST_DURATIONS = { error: 12000, warning: 8000, success: 5000, info: 3000 };
  function showToast(message, type = 'info', duration) {
    if (!duration) duration = TOAST_DURATIONS[type] || 3000;
    let container = $('#toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const icons = { success: 'check-circle', error: 'alert-circle', warning: 'alert-triangle', info: 'info' };
    const kind = icons[type] ? type : 'info';

    const toast = document.createElement('div');
    toast.className = `toast toast-item ${kind}`;
    toast.innerHTML = `
      <i data-lucide="${icons[kind]}" class="toast-icon" aria-hidden="true"></i>
      <p class="toast-message">${escapeHtml(message)}</p>
      <button type="button" class="toast-close" aria-label="Dismiss notification">
        <i data-lucide="x" aria-hidden="true"></i>
      </button>
    `;

    container.appendChild(toast);

    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }

    let gone = false;
    const dismiss = () => {
      if (gone) return;
      gone = true;
      toast.classList.add('is-leaving');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 250);
    };

    const closeBtn = toast.querySelector('.toast-close');
    if (closeBtn) closeBtn.addEventListener('click', dismiss);

    setTimeout(dismiss, duration);
    return dismiss;
  }

  /* ==========================================================================
     SECTION 15: MASTER EVENT LISTENERS INITIALIZATION
     ========================================================================== */

  // Module-level reference to renderTwitterThread, assigned once DOMContentLoaded
  // runs and the function is defined. Allows renderComposer() to call it safely
  // even if it fires before the composer section of initEventListeners executes.
  let _renderTwitterThread = null;
  let _renderStartPage = null;

  /**
   * Configures all global application event listeners
   */
  function initEventListeners() {
    // ------------------------------------------------------------------------
    // 1. Navigation / Router
    // ------------------------------------------------------------------------
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('.nav-item, [data-view]');
      if (navBtn) {
        e.preventDefault();
        const targetView = navBtn.getAttribute('data-view');
        const targetCiTab = navBtn.getAttribute('data-ci-tab');
        if (targetView) navigateTo(targetView, targetCiTab);
      }
    });

    // ------------------------------------------------------------------------
    // 2. Composer: Platform Selector Buttons
    // ------------------------------------------------------------------------
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.composer-platform-btn, [data-compose-platform], #platform-selector .platform-btn, #modal-platform-selector .platform-btn');
      if (btn) {
        e.preventDefault();
        const pKey = btn.getAttribute('data-compose-platform') || btn.getAttribute('data-platform');
        if (!pKey || !PLATFORMS[pKey]) return;

        const isModalBtn = !!btn.closest('#modal-platform-selector');
        const targetList = isModalBtn ? (state.modalSelectedPlatforms = state.modalSelectedPlatforms || ['twitter']) : state.selectedPlatforms;
        const idx = targetList.indexOf(pKey);
        if (idx > -1) {
          // Keep at least one platform selected
          if (targetList.length > 1) {
            targetList.splice(idx, 1);
          }
        } else {
          targetList.push(pKey);
        }

        if (isModalBtn) renderModalPlatforms();
        else renderComposer();
      }
    });

    // ------------------------------------------------------------------------
    // 3. Composer: Live Character Counter
    // ------------------------------------------------------------------------
    const composeText = $('#compose-text');
    if (composeText) {
      composeText.addEventListener('input', () => {
        updateCharCounter(composeText.value, false);
      });
    }

    const modalComposeText = $('#modal-compose-text');
    if (modalComposeText) {
      modalComposeText.addEventListener('input', () => {
        updateCharCounter(modalComposeText.value, true);
      });
    }

    // ------------------------------------------------------------------------
    // 4. Composer & Quick Compose: Publish Timing Mode & Best Time Suggestion
    // ------------------------------------------------------------------------
    function applyBestTimeToInputs(isModal = false) {
      const targetList = isModal ? (state.modalSelectedPlatforms || ['twitter']) : state.selectedPlatforms;
      const platform = targetList[0] || 'twitter';
      const bestResult = calculateBestTimes(platform);
      const top = bestResult.topSlot || (bestResult.topSlots && bestResult.topSlots[0]);
      if (!top) {
        showToast('No optimal time data available yet.', 'warning');
        return;
      }

      const now = new Date();
      const targetDay = top.dayIndex === 6 ? 0 : top.dayIndex + 1;
      let daysAhead = (targetDay - now.getDay() + 7) % 7;
      // Today's slot only counts if it is still at least 15 minutes away; otherwise use next week's.
      if (daysAhead === 0) {
        const slotToday = new Date(now);
        slotToday.setHours(top.hour, 0, 0, 0);
        if (slotToday.getTime() - now.getTime() < 15 * 60_000) daysAhead = 7;
      }

      const recDate = new Date(now);
      recDate.setDate(now.getDate() + daysAhead);

      const dateStr = formatLocalDateInput(recDate);
      const timeStr = `${String(top.hour).padStart(2, '0')}:00`;

      setComposePublishMode('schedule', isModal);

      const dateInput = $(isModal ? '#modal-schedule-date' : '#schedule-date');
      const timeInput = $(isModal ? '#modal-schedule-time' : '#schedule-time');
      if (dateInput) {
        dateInput.value = dateStr;
        dateInput.classList.add('schedule-highlight');
        setTimeout(() => dateInput.classList.remove('schedule-highlight'), 900);
      }
      if (timeInput) {
        timeInput.value = timeStr;
        timeInput.classList.add('schedule-highlight');
        setTimeout(() => timeInput.classList.remove('schedule-highlight'), 900);
      }

      const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      showToast(`Best Time for ${PLATFORMS[platform].name}: ${dayNames[top.dayIndex]} ${dateStr} at ${formatHour(top.hour)}`, 'success');
    }

    const btnSuggestTime = $('#btn-suggest-time');
    if (btnSuggestTime) btnSuggestTime.addEventListener('click', () => applyBestTimeToInputs(false));

    const modalBtnSuggestTime = $('#modal-btn-suggest-time');
    if (modalBtnSuggestTime) modalBtnSuggestTime.addEventListener('click', () => applyBestTimeToInputs(true));

    $$('#compose-publish-mode .publish-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => setComposePublishMode(btn.getAttribute('data-publish-mode'), false));
    });
    $$('#modal-compose-publish-mode .publish-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => setComposePublishMode(btn.getAttribute('data-publish-mode'), true));
    });
    setComposePublishMode('now', false);
    setComposePublishMode('now', true);

    // ------------------------------------------------------------------------
    // 5. Composer: Real Image & Video File Upload / Attach
    // ------------------------------------------------------------------------
    state.composeMedia = state.composeMedia || [];
    state.modalComposeMedia = state.modalComposeMedia || [];

    function renderMediaPreviews(previewSelector, targetKey) {
      const container = $(previewSelector);
      if (!container) return;
      const items = state[targetKey] || [];
      if (!items.length) {
        container.innerHTML = '';
        return;
      }
      container.innerHTML = items.map(item => `
        <div class="media-preview-item" title="${escapeHtml(item.name)}">
          ${item.type === 'video'
          ? `<video src="${item.dataUrl}" class="media-preview-thumb" muted playsinline></video>`
          : `<img src="${item.dataUrl}" alt="${escapeHtml(item.name)}" class="media-preview-thumb">`}
          <button type="button" class="media-remove-btn" data-media-id="${item.id}" aria-label="Remove ${escapeHtml(item.name)}">
            <i data-lucide="x" style="width:13px;height:13px;"></i>
          </button>
        </div>
      `).join('');
      $$('.media-remove-btn', container).forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-media-id');
          state[targetKey] = (state[targetKey] || []).filter(m => m.id !== id);
          renderMediaPreviews(previewSelector, targetKey);
        });
      });
      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    function bindMediaUploader(btnSelector, previewSelector, targetKey) {
      const btn = $(btnSelector);
      if (!btn) return;
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*,video/*';
      input.multiple = true;
      input.style.display = 'none';
      btn.parentElement?.appendChild(input);

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        input.click();
      });

      input.addEventListener('change', () => {
        const files = Array.from(input.files || []);
        if (!files.length) return;
        let loaded = 0;
        files.forEach(file => {
          const isVideo = file.type.startsWith('video/');
          const isImage = file.type.startsWith('image/');
          if (!isImage && !isVideo) {
            showToast(`Unsupported file type: ${file.name}`, 'warning');
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            state[targetKey] = state[targetKey] || [];
            state[targetKey].push({
              id: 'med-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
              name: file.name,
              type: isVideo ? 'video' : 'image',
              size: file.size,
              dataUrl: reader.result
            });
            loaded++;
            renderMediaPreviews(previewSelector, targetKey);
            if (loaded === files.length) {
              showToast(`Attached ${files.length} media file${files.length > 1 ? 's' : ''}`, 'success');
            }
          };
          reader.readAsDataURL(file);
        });
        input.value = '';
      });
    }

    bindMediaUploader('#btn-attach-media', '#media-preview', 'composeMedia');
    bindMediaUploader('#modal-btn-attach-media', '#modal-media-preview', 'modalComposeMedia');

    // ------------------------------------------------------------------------
    // 5b. Composer: Twitter / X Thread Builder
    // ------------------------------------------------------------------------
    state.twitterThread = state.twitterThread || [];

    function renderTwitterThread() {
      const section = $('#twitter-thread-section');
      const list = $('#twitter-thread-list');
      const countPill = $('#twitter-thread-count');
      if (!section || !list) return;

      const hasTwitter = state.selectedPlatforms.includes('twitter');
      section.style.display = hasTwitter ? '' : 'none';
      if (!hasTwitter) return;

      const totalTweets = 1 + state.twitterThread.length;
      if (countPill) {
        countPill.textContent = totalTweets === 1 ? '1 tweet (single)' : `${totalTweets} tweets in thread`;
      }

      if (!state.twitterThread.length) {
        list.innerHTML = '';
        return;
      }

      list.innerHTML = state.twitterThread.map((val, idx) => {
        const len = (val || '').length;
        const over = len > 280;
        return `
          <div class="thread-tweet-card">
            <div class="thread-tweet-head">
              <span>Tweet ${idx + 2} / ${totalTweets}</span>
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="thread-tweet-counter" style="color:${over ? '#ef4444' : 'inherit'};font-weight:${over ? '700' : '500'};">${len} / 280</span>
                <button type="button" class="btn-remove-thread-tweet" data-thread-idx="${idx}" style="background:none;border:none;color:var(--text-muted);cursor:pointer;padding:2px;" title="Remove tweet">
                  <i data-lucide="trash-2" style="width:14px;height:14px;"></i>
                </button>
              </div>
            </div>
            <textarea class="thread-tweet-textarea" data-thread-idx="${idx}" maxlength="320" placeholder="Add follow-up tweet ${idx + 2} in your thread...">${escapeHtml(val || '')}</textarea>
          </div>
        `;
      }).join('');

      $$('.thread-tweet-textarea', list).forEach(ta => {
        ta.addEventListener('input', () => {
          const i = Number(ta.getAttribute('data-thread-idx'));
          state.twitterThread[i] = ta.value;
          const counter = ta.closest('.thread-tweet-card')?.querySelector('.thread-tweet-counter');
          if (counter) {
            const l = ta.value.length;
            counter.textContent = `${l} / 280`;
            counter.style.color = l > 280 ? '#ef4444' : 'inherit';
            counter.style.fontWeight = l > 280 ? '700' : '500';
          }
        });
      });

      $$('.btn-remove-thread-tweet', list).forEach(rm => {
        rm.addEventListener('click', () => {
          const i = Number(rm.getAttribute('data-thread-idx'));
          state.twitterThread.splice(i, 1);
          renderTwitterThread();
        });
      });

      if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    // Expose to module scope so renderComposer() can call it before this section runs
    _renderTwitterThread = renderTwitterThread;

    const btnAddThreadTweet = $('#btn-add-thread-tweet');
    if (btnAddThreadTweet) {
      btnAddThreadTweet.addEventListener('click', () => {
        state.twitterThread = state.twitterThread || [];
        state.twitterThread.push('');
        renderTwitterThread();
        const textareas = $$('.thread-tweet-textarea');
        if (textareas.length) textareas[textareas.length - 1].focus();
      });
    }
    renderTwitterThread();

    // ------------------------------------------------------------------------
    // 6. Composer & Quick Compose Modal: Post Now, Schedule, and Draft Actions
    // ------------------------------------------------------------------------
    // Full-screen spinner shown while a post is actually being sent to a network.
    function showPublishingOverlay(title, hint = '') {
      let el = $('#publish-overlay');
      if (!el) {
        el = document.createElement('div');
        el.id = 'publish-overlay';
        el.className = 'publish-overlay';
        el.setAttribute('role', 'alertdialog');
        el.setAttribute('aria-modal', 'true');
        el.setAttribute('aria-labelledby', 'publish-overlay-title');
        el.innerHTML = `
          <div class="publish-overlay-card">
            <div class="publish-spinner" aria-hidden="true"></div>
            <p id="publish-overlay-title" class="publish-overlay-title"></p>
            <p class="publish-overlay-hint"></p>
          </div>`;
        document.body.appendChild(el);
        requestAnimationFrame(() => el.classList.add('is-visible'));
      }
      el.querySelector('.publish-overlay-title').textContent = title;
      const h = el.querySelector('.publish-overlay-hint');
      h.textContent = hint;
      h.hidden = !hint;
      el.tabIndex = -1;
      el.focus({ preventScroll: true });
    }
    function hidePublishingOverlay() {
      const el = $('#publish-overlay');
      if (el) el.remove();
    }

    // While a post is being sent, lock that composer's action buttons and show progress on the one clicked,
    // so a slow video upload can't be mistaken for "nothing happened" or be sent twice.
    const COMPOSER_ACTIONS = { published: 'post-now', scheduled: 'schedule-post', draft: 'save-draft' };
    const BUSY_LABELS = { published: 'Publishing…', scheduled: 'Scheduling…', draft: 'Saving…' };
    async function handleSavePost(statusType, isModal = false) {
      if (state._composerBusy) return;
      const prefix = isModal ? '#modal-btn-' : '#btn-';
      const buttons = [...Object.values(COMPOSER_ACTIONS).map(a => $(prefix + a)), isModal ? null : $('#btn-submit-approval')].filter(Boolean);
      const clicked = $(prefix + COMPOSER_ACTIONS[statusType]);
      const original = clicked ? clicked.innerHTML : '';
      state._composerBusy = true;
      buttons.forEach(b => { b.disabled = true; b.setAttribute('aria-busy', 'true'); });
      if (clicked && statusType !== 'draft') {
        clicked.innerHTML = `<i data-lucide="loader" class="animate-spin" aria-hidden="true"></i><span>${BUSY_LABELS[statusType]}</span>`;
        if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
      }
      try {
        await savePost(statusType, isModal);
      } catch (err) {
        console.error(err);
        showToast(`Something went wrong: ${err.message || err}. Your post is still in the composer.`, 'error');
      } finally {
        hidePublishingOverlay();
        state._composerBusy = false;
        buttons.forEach(b => { b.disabled = false; b.removeAttribute('aria-busy'); });
        if (clicked) clicked.innerHTML = original;
      }
    }

    async function savePost(statusType, isModal = false) {
      if (state._savingPost) return; // a Bluesky publish is in flight; ignore double clicks
      const textarea = isModal
        ? $('#modal-compose-text')
        : ($('#compose-text') || $('textarea[name="compose-text"]'));
      const text = textarea ? textarea.value.trim() : '';
      const mediaKey = isModal ? 'modalComposeMedia' : 'composeMedia';
      const attachedMedia = state[mediaKey] || [];

      if (!text && !attachedMedia.length && statusType !== 'draft') {
        showToast('Please enter post copy or attach media before publishing!', 'warning');
        return;
      }

      const targetPlatforms = isModal
        ? (state.modalSelectedPlatforms && state.modalSelectedPlatforms.length ? state.modalSelectedPlatforms : ['twitter'])
        : (state.selectedPlatforms && state.selectedPlatforms.length ? state.selectedPlatforms : ['twitter']);

      const threadReplies = !isModal
        ? (state.twitterThread || []).map(t => t.trim()).filter(Boolean)
        : [];

      if (statusType !== 'draft' && targetPlatforms.includes('twitter')) {
        if (text.length > 280) {
          showToast('Twitter/X copy exceeds the 280-character limit. Please shorten it.', 'error');
          return;
        }
        const overIdx = threadReplies.findIndex(t => t.length > 280);
        if (overIdx > -1) {
          showToast(`Thread Tweet ${overIdx + 2} exceeds the 280-character limit.`, 'error');
          return;
        }
      }

      if (statusType !== 'draft' && targetPlatforms.includes('bluesky')) {
        const graphemes = Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)).length;
        if (graphemes > 300) {
          showToast(`Bluesky posts are limited to 300 characters (this one is ${graphemes}).`, 'error');
          return;
        }
      }

      if (statusType === 'published') {
        const names = targetPlatforms.map(p => PLATFORMS[p]?.name || p).join(', ');
        if (!window.confirm(`Publish this post immediately to ${names}?`)) {
          return;
        }
      }

      let postDate = new Date();
      if (statusType === 'scheduled') {
        const dVal = ($(isModal ? '#modal-schedule-date' : '#schedule-date') || {}).value;
        const tVal = ($(isModal ? '#modal-schedule-time' : '#schedule-time') || {}).value || '12:00';
        if (!dVal) {
          showToast('Please specify a date to schedule this publication.', 'warning');
          return;
        }
        postDate = new Date(`${dVal}T${tVal}:00`);
        if (isNaN(postDate.getTime())) {
          showToast('Invalid schedule date or time format.', 'error');
          return;
        }
        // A scheduled post must be in the future (1-minute grace for clock drift / slow clicks).
        if (postDate.getTime() < Date.now() - 60_000) {
          showToast('That time has already passed. Pick a future date and time, or use "Post Now".', 'warning');
          return;
        }
      }

      // Bluesky: publish / schedule for real when the account is connected via the server.
      let bskyMeta = null;
      if (statusType !== 'draft' && targetPlatforms.includes('bluesky')) {
        if (isBlueskyLive()) {
          state._savingPost = true;
          try {
            showPublishingOverlay(statusType === 'scheduled' ? 'Scheduling on Bluesky…' : 'Publishing to Bluesky…');
            bskyMeta = await sendPostToBluesky(text, attachedMedia, statusType, postDate);
          } catch (err) {
            showToast(`Bluesky: ${err.message}`, 'error');
            return; // nothing saved, so the user can fix the problem and retry
          } finally {
            state._savingPost = false;
          }
        } else if (state.bluesky.account && state.bluesky.account.needsReconnect) {
          showToast('Your Bluesky connection expired. Reconnect it (Connected Accounts) to post for real.', 'warning');
          return;
        } else {
          showToast('Bluesky isn\'t connected for real yet, so the Bluesky copy is saved in the demo only.', 'warning');
        }
      }

      // Facebook / Instagram (Meta) and LinkedIn / X / TikTok / YouTube: publish or schedule for real
      // on every platform that is connected through the server.
      const metaMeta = {};      // results per platform (field name kept for Meta)
      const socialMeta = {};
      const metaFailed = new Set(); // live platforms that failed or weren't attempted: not saved locally
      const serverPlatforms = [...META_PLATFORMS, ...SOCIAL_PLATFORMS];
      const liveTargets = statusType === 'draft' ? [] : targetPlatforms.filter(p => serverPlatforms.includes(p));
      if (liveTargets.length) {
        const isLive = (p) => (META_PLATFORMS.includes(p) ? isMetaLive(p) : isSocialLive(p));
        const live = liveTargets.filter(isLive);
        const hasImage = attachedMedia.some(m => m.type !== 'video' && /^data:image\//.test(m.dataUrl || ''));
        const videoCount = attachedMedia.filter(m => m.type === 'video' && /^data:video\//.test(m.dataUrl || '')).length;
        if (live.includes('instagram') && !hasImage) {
          showToast('Instagram posts need at least one image (JPEG). Attach one or deselect Instagram.', 'warning');
          return;
        }
        const needsVideo = live.filter(p => SOCIAL_VIDEO_ONLY.includes(p));
        if (needsVideo.length && (videoCount !== 1 || hasImage)) {
          showToast(`${needsVideo.map(socialName).join(' and ')} ${needsVideo.length > 1 ? 'need' : 'needs'} exactly one video and no images. Attach one video or deselect ${needsVideo.length > 1 ? 'them' : 'it'}.`, 'warning');
          return;
        }
        if (live.includes('youtube') && !text) {
          showToast('Write a title for the YouTube video (the first line becomes the title).', 'warning');
          return;
        }
        if (state.meta.account && state.meta.account.needsReconnect && liveTargets.some(p => META_PLATFORMS.includes(p))) {
          showToast('Your Facebook/Instagram connection expired. Reconnect it to post for real.', 'warning');
          return;
        }
        const expired = liveTargets.filter(p => SOCIAL_PLATFORMS.includes(p) && state.social.accounts[p] && state.social.accounts[p].needsReconnect);
        if (expired.length) {
          showToast(`Your ${expired.map(socialName).join(' and ')} connection expired. Reconnect it to post for real.`, 'warning');
          return;
        }
        state._savingPost = true;
        try {
          for (const platform of live) {
            const name = socialName(platform);
            const slow = statusType !== 'scheduled' && videoCount > 0;
            showPublishingOverlay(`${statusType === 'scheduled' ? 'Scheduling on' : 'Publishing to'} ${name}…`, slow ? 'Uploading a video can take a minute or two. Keep this page open.' : '');
            try {
              if (META_PLATFORMS.includes(platform)) metaMeta[platform] = await sendPostToMeta(platform, text, attachedMedia, statusType, postDate);
              else socialMeta[platform] = await sendPostToSocial(platform, text, attachedMedia, statusType, postDate, threadReplies);
            } catch (err) {
              hidePublishingOverlay();
              const done = [...Object.keys(metaMeta), ...Object.keys(socialMeta)].map(socialName);
              showToast(`${name}: ${err.message}${done.length ? ` (already ${statusType === 'scheduled' ? 'scheduled' : 'posted'} on ${done.join(', ')})` : ''}`, 'error');
              if (!done.length && !bskyMeta) return; // nothing sent anywhere: let the user fix and retry
              live.slice(live.indexOf(platform)).forEach(pf => metaFailed.add(pf));
              break;
            }
          }
        } finally {
          state._savingPost = false;
        }
        const demoOnly = liveTargets.filter(p => !live.includes(p));
        if (demoOnly.length) showToast(`${demoOnly.map(socialName).join(' and ')} ${demoOnly.length > 1 ? 'aren\'t' : 'isn\'t'} connected for real yet, so ${demoOnly.length > 1 ? 'those copies are' : 'that copy is'} saved in the demo only.`, 'warning');
      }

      const firstCommentEl = !isModal ? $('#compose-first-comment') : null;
      const firstComment = firstCommentEl ? firstCommentEl.value.trim() : '';

      // Save a post record for each selected platform
      targetPlatforms.forEach(pKey => {
        if (metaFailed.has(pKey)) return; // failed to post there for real; don't pretend it was
        const isThread = pKey === 'twitter' && threadReplies.length > 0;
        const supportsFirstComment = ['instagram', 'linkedin', 'facebook', 'threads'].includes(pKey);
        const newPost = {
          id: generateId(),
          platform: pKey,
          text: isThread ? `${text || ''} (+${threadReplies.length} thread tweets)`.trim() : (text || (attachedMedia.length ? '[Media Post]' : 'Untitled Draft')),
          date: postDate,
          status: statusType,
          format: isThread ? 'thread' : (attachedMedia.length ? (attachedMedia[0].type === 'video' ? 'video' : 'image') : 'text'),
          thread: isThread ? [text || '', ...threadReplies] : undefined,
          firstComment: (supportsFirstComment && firstComment) ? firstComment : '',
          media: attachedMedia.map(m => ({ name: m.name, type: m.type, dataUrl: m.dataUrl })),
          topics: ['product'],
          hashtags: ['#NovaTech'],
          engagement: { likes: 0, comments: 0, shares: 0, reach: 0 },
          ...(pKey === 'bluesky' && bskyMeta ? { bsky: bskyMeta } : {}),
          ...(metaMeta[pKey] ? { meta: metaMeta[pKey] } : {}),
          ...(socialMeta[pKey] ? { social: socialMeta[pKey] } : {})
        };
        state.posts.unshift(newPost);

        if (statusType === 'published' && Array.isArray(state.streams)) {
          state.streams.unshift({
            id: 'stream-' + newPost.id,
            platform: pKey,
            author: { name: 'You', username: '@socialpulse', avatar: 'SP' },
            text: newPost.text,
            timestamp: 'Just now',
            likes: 0,
            comments: 0,
            shares: 0,
            liked: false
          });
        }
      });

      // Persist user-created posts to localStorage
      storage.set(STORAGE_KEYS.USER_POSTS, state.posts.filter(p => p.id.length === 36));

      // Reset form
      if (textarea) textarea.value = '';
      updateCharCounter('', isModal);
      state[mediaKey] = [];
      renderMediaPreviews(isModal ? '#modal-media-preview' : '#media-preview', mediaKey);
      if (!isModal) {
        state.twitterThread = [];
        renderTwitterThread();
        if (firstCommentEl) firstCommentEl.value = '';
      } else {
        closeComposeModal();
      }

      const savedNames = targetPlatforms.filter(p => !metaFailed.has(p)).map(socialName).join(', ');
      const failedNames = [...metaFailed].map(socialName).join(', ');
      if (statusType === 'published') {
        if (failedNames) showToast(`Published to ${savedNames}. Not posted to ${failedNames}; see the error above.`, 'warning');
        else showToast(`Published to ${savedNames}.`, 'success');
      } else if (statusType === 'scheduled') {
        if (failedNames) showToast(`Scheduled on ${savedNames} for ${formatDate(postDate, true)}. Not scheduled on ${failedNames}; see the error above.`, 'warning');
        else showToast(`Scheduled on ${savedNames} for ${formatDate(postDate, true)}.`, 'success');
      } else {
        showToast('Draft successfully saved.', 'info');
      }

      renderComposer();
      renderCalendar();
      renderStreams();
      renderDashboard();
    }

    const btnPostNow = $('#btn-post-now');
    if (btnPostNow) btnPostNow.addEventListener('click', () => handleSavePost('published', false));

    const btnSchedulePost = $('#btn-schedule-post');
    if (btnSchedulePost) btnSchedulePost.addEventListener('click', () => handleSavePost('scheduled', false));

    const btnSaveDraft = $('#btn-save-draft');
    if (btnSaveDraft) btnSaveDraft.addEventListener('click', () => handleSavePost('draft', false));

    const modalBtnPostNow = $('#modal-btn-post-now');
    if (modalBtnPostNow) modalBtnPostNow.addEventListener('click', () => handleSavePost('published', true));

    const modalBtnSchedulePost = $('#modal-btn-schedule-post');
    if (modalBtnSchedulePost) modalBtnSchedulePost.addEventListener('click', () => handleSavePost('scheduled', true));

    const modalBtnSaveDraft = $('#modal-btn-save-draft');
    if (modalBtnSaveDraft) modalBtnSaveDraft.addEventListener('click', () => handleSavePost('draft', true));

    const btnSubmitApproval = $('#btn-submit-approval');
    if (btnSubmitApproval) btnSubmitApproval.addEventListener('click', submitComposerForApproval);

    // ------------------------------------------------------------------------
    // 6b. Composer: Saved Hashtag Manager
    // ------------------------------------------------------------------------
    const DEFAULT_HASHTAG_GROUPS = [
      { id: 'hg-1', name: 'SaaS Launch', tags: '#ProductLaunch #SaaS #BuildInPublic #TechStartup' },
      { id: 'hg-2', name: 'Growth & Tips', tags: '#SocialMediaTips #ContentStrategy #GrowthMarketing #CreatorEconomy' },
      { id: 'hg-3', name: 'B2B Thought Leadership', tags: '#Leadership #FutureOfWork #B2BMarketing #Innovation' }
    ];
    let hashtagGroups = storage.get(STORAGE_KEYS.HASHTAG_GROUPS, DEFAULT_HASHTAG_GROUPS);
    if (!Array.isArray(hashtagGroups) || !hashtagGroups.length) hashtagGroups = [...DEFAULT_HASHTAG_GROUPS];

    function renderHashtagGroups() {
      const list = $('#hashtag-groups-list');
      if (!list) return;
      list.innerHTML = hashtagGroups.map(g => `
        <div class="hashtag-group-chip" data-hg-id="${escapeHtml(g.id)}">
          <button type="button" class="hashtag-insert-btn" data-tags="${escapeHtml(g.tags)}" title="Insert ${escapeHtml(g.tags)}">
            <strong>${escapeHtml(g.name)}</strong>
            <span>${escapeHtml(g.tags)}</span>
          </button>
          <button type="button" class="hashtag-del-btn" data-hg-del="${escapeHtml(g.id)}" aria-label="Delete ${escapeHtml(g.name)}">
            <i data-lucide="x" style="width:12px;height:12px;"></i>
          </button>
        </div>
      `).join('');
      $$('.hashtag-insert-btn', list).forEach(b => {
        b.addEventListener('click', () => {
          const ta = $('#compose-text');
          if (!ta) return;
          const tags = b.getAttribute('data-tags') || '';
          ta.value = ta.value ? `${ta.value.trimEnd()}\n\n${tags}` : tags;
          updateCharCounter(ta.value, false);
          showToast('Inserted hashtag group into Composer', 'success');
        });
      });
      $$('.hashtag-del-btn', list).forEach(b => {
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-hg-del');
          hashtagGroups = hashtagGroups.filter(x => x.id !== id);
          storage.set(STORAGE_KEYS.HASHTAG_GROUPS, hashtagGroups);
          renderHashtagGroups();
        });
      });
      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
    }

    const btnHashtagMgr = $('#btn-hashtag-manager');
    const hashtagDrawer = $('#hashtag-manager-drawer');
    if (btnHashtagMgr && hashtagDrawer) {
      btnHashtagMgr.addEventListener('click', () => {
        const nextHidden = !hashtagDrawer.hidden;
        hashtagDrawer.hidden = nextHidden;
        btnHashtagMgr.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
        if (!nextHidden) renderHashtagGroups();
      });
    }
    const btnAddHg = $('#btn-add-hashtag-group');
    if (btnAddHg) {
      btnAddHg.addEventListener('click', () => {
        const name = ($('#new-hashtag-group-name')?.value || '').trim();
        const tags = ($('#new-hashtag-group-tags')?.value || '').trim();
        if (!name || !tags) {
          showToast('Enter both a group name and hashtags.', 'warning');
          return;
        }
        hashtagGroups.unshift({ id: 'hg-' + Date.now(), name, tags });
        storage.set(STORAGE_KEYS.HASHTAG_GROUPS, hashtagGroups);
        if ($('#new-hashtag-group-name')) $('#new-hashtag-group-name').value = '';
        if ($('#new-hashtag-group-tags')) $('#new-hashtag-group-tags').value = '';
        renderHashtagGroups();
        showToast(`Saved hashtag group "${name}"`, 'success');
      });
    }

    // ------------------------------------------------------------------------
    // 6c. Start Page (Link in Bio) Builder
    // ------------------------------------------------------------------------
    const DEFAULT_START_PAGE = {
      name: 'NovaTech Official',
      handle: '@novatech',
      tagline: 'Manage every social channel, launch ads & prove real revenue ROI.',
      accent: '#3b82f6',
      links: [
        { id: 'sp-1', label: 'Start 14-Day Free Trial', url: 'https://socialpulse.io/signup' },
        { id: 'sp-2', label: 'Read Q4 Social Benchmarks', url: 'https://socialpulse.io/report' },
        { id: 'sp-3', label: 'Watch 2-Min Product Demo', url: 'https://socialpulse.io/demo' }
      ]
    };
    let startPageData = storage.get(STORAGE_KEYS.START_PAGE, DEFAULT_START_PAGE);
    if (!startPageData || !Array.isArray(startPageData.links)) startPageData = structuredClone(DEFAULT_START_PAGE);

    function renderStartPage() {
      const nameIn = $('#sp-bio-name');
      const handleIn = $('#sp-bio-handle');
      const tagIn = $('#sp-bio-tagline');
      const accIn = $('#sp-bio-accent');
      if (nameIn && document.activeElement !== nameIn) nameIn.value = startPageData.name || '';
      if (handleIn && document.activeElement !== handleIn) handleIn.value = startPageData.handle || '';
      if (tagIn && document.activeElement !== tagIn) tagIn.value = startPageData.tagline || '';
      if (accIn) accIn.value = startPageData.accent || '#3b82f6';

      const edList = $('#sp-links-editor-list');
      if (edList) {
        edList.innerHTML = startPageData.links.map(l => `
          <div class="sp-link-editor-row">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:600;font-size:0.86rem;">${escapeHtml(l.label)}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(l.url)}</div>
            </div>
            <button type="button" class="btn-icon btn-xs sp-del-link" data-sp-del="${escapeHtml(l.id)}" aria-label="Remove link">
              <i data-lucide="trash-2" style="width:14px;height:14px;"></i>
            </button>
          </div>
        `).join('');
        $$('.sp-del-link', edList).forEach(b => {
          b.addEventListener('click', () => {
            const id = b.getAttribute('data-sp-del');
            startPageData.links = startPageData.links.filter(x => x.id !== id);
            storage.set(STORAGE_KEYS.START_PAGE, startPageData);
            renderStartPage();
          });
        });
      }

      const preview = $('#sp-phone-preview');
      if (preview) {
        const initials = (startPageData.name || 'SP').slice(0, 2).toUpperCase();
        const accent = startPageData.accent || '#3b82f6';
        preview.innerHTML = `
          <div class="sp-phone-notch"></div>
          <div class="sp-phone-avatar" style="background:${accent};">${escapeHtml(initials)}</div>
          <div class="sp-phone-name">${escapeHtml(startPageData.name || 'Your Brand')}</div>
          <div class="sp-phone-handle">${escapeHtml(startPageData.handle || '@brand')}</div>
          <p class="sp-phone-bio">${escapeHtml(startPageData.tagline || '')}</p>
          <div class="sp-phone-links">
            ${startPageData.links.map(l => `
              <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener" class="startpage-link-btn" style="border-color:${accent}66;">
                <span>${escapeHtml(l.label)}</span>
                <i data-lucide="arrow-up-right" style="width:14px;height:14px;"></i>
              </a>
            `).join('')}
          </div>
        `;
      }
      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
    }
    _renderStartPage = renderStartPage;

    ['#sp-bio-name', '#sp-bio-handle', '#sp-bio-tagline', '#sp-bio-accent'].forEach(sel => {
      const el = $(sel);
      if (!el) return;
      el.addEventListener('input', () => {
        startPageData.name = $('#sp-bio-name')?.value || '';
        startPageData.handle = $('#sp-bio-handle')?.value || '';
        startPageData.tagline = $('#sp-bio-tagline')?.value || '';
        startPageData.accent = $('#sp-bio-accent')?.value || '#3b82f6';
        storage.set(STORAGE_KEYS.START_PAGE, startPageData);
        renderStartPage();
      });
    });

    const btnSpAddLink = $('#btn-sp-add-link');
    if (btnSpAddLink) {
      btnSpAddLink.addEventListener('click', () => {
        const label = ($('#sp-new-link-label')?.value || '').trim();
        const url = ($('#sp-new-link-url')?.value || '').trim();
        if (!label || !url) {
          showToast('Enter both a button label and URL.', 'warning');
          return;
        }
        startPageData.links.push({ id: 'sp-' + Date.now(), label, url });
        storage.set(STORAGE_KEYS.START_PAGE, startPageData);
        if ($('#sp-new-link-label')) $('#sp-new-link-label').value = '';
        if ($('#sp-new-link-url')) $('#sp-new-link-url').value = '';
        renderStartPage();
        showToast('Added link to Start Page', 'success');
      });
    }

    const btnCopySpUrl = $('#btn-copy-startpage-url');
    if (btnCopySpUrl) {
      btnCopySpUrl.addEventListener('click', () => {
        const slug = (startPageData.handle || 'brand').replace(/^@/, '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
        const publicUrl = `${window.location.origin}/?startpage=${encodeURIComponent(slug)}`;
        if (navigator.clipboard) navigator.clipboard.writeText(publicUrl).catch(() => { });
        showToast(`Copied Start Page link: ${publicUrl}`, 'success');
      });
    }

    // ------------------------------------------------------------------------
    // 7. Composer: Edit / Delete Drafts & Cancel Scheduled
    // ------------------------------------------------------------------------
    document.addEventListener('click', (e) => {
      // Edit Draft
      const loadBtn = e.target.closest('.btn-load-draft');
      if (loadBtn) {
        const draftId = loadBtn.getAttribute('data-draft-id');
        const draft = state.posts.find(p => p.id === draftId);
        if (draft) {
          const txt = $('#compose-text');
          if (txt) {
            txt.value = draft.text;
            updateCharCounter(txt.value, false);
          }
          if (draft.platform) {
            state.selectedPlatforms = [draft.platform];
            renderComposer();
          }
          showToast('Draft loaded into composer!', 'info');
        }
        return;
      }

      // Delete Draft
      const deleteBtn = e.target.closest('.btn-delete-draft');
      if (deleteBtn) {
        const draftId = deleteBtn.getAttribute('data-draft-id');
        state.posts = state.posts.filter(p => p.id !== draftId);
        renderDraftsList();
        showToast('Draft removed.', 'info');
        return;
      }

      // Cancel Scheduled
      const cancelBtn = e.target.closest('.btn-cancel-scheduled');
      if (cancelBtn) {
        const postId = cancelBtn.getAttribute('data-post-id');
        const post = state.posts.find(p => p.id === postId);
        const removeLocal = () => {
          state.posts = state.posts.filter(p => p.id !== postId);
          storage.set(STORAGE_KEYS.USER_POSTS, state.posts.filter(p => p.id.length === 36));
          renderScheduledList();
          renderDashboard();
          showToast('Scheduled publication cancelled.', 'info');
        };
        if (post && post.social && post.social.jobId) {
          // Live LinkedIn / X / TikTok / YouTube post: cancel on the server first.
          cancelBtn.disabled = true;
          socialApi(`/posts/${post.social.jobId}`, { method: 'DELETE' })
            .then(removeLocal)
            .catch(err => { cancelBtn.disabled = false; showToast(`Couldn't cancel the scheduled post: ${err.message}`, 'error'); });
        } else if (post && post.meta && post.meta.jobId) {
          // Live Facebook/Instagram post: cancel on the server first.
          cancelBtn.disabled = true;
          metaApi(`/posts/${post.meta.jobId}`, { method: 'DELETE' })
            .then(removeLocal)
            .catch(err => { cancelBtn.disabled = false; showToast(`Couldn't cancel the scheduled post: ${err.message}`, 'error'); });
        } else if (post && post.bsky && post.bsky.jobId) {
          // Live Bluesky post: cancel it on the server first, or the worker would still publish it.
          cancelBtn.disabled = true;
          bskyApi(`/posts/${post.bsky.jobId}`, { method: 'DELETE' })
            .then(removeLocal)
            .catch(err => { cancelBtn.disabled = false; showToast(`Couldn't cancel the Bluesky post: ${err.message}`, 'error'); });
        } else {
          removeLocal();
        }
      }
    });

    // ------------------------------------------------------------------------
    // 8. Calendar Controls: Prev / Next / Today & Platform Filter
    // ------------------------------------------------------------------------
    const btnCalPrev = $('#cal-prev');
    if (btnCalPrev) {
      btnCalPrev.addEventListener('click', () => {
        state.calendar.currentMonth--;
        if (state.calendar.currentMonth < 0) {
          state.calendar.currentMonth = 11;
          state.calendar.currentYear--;
        }
        renderCalendar();
      });
    }

    const btnCalNext = $('#cal-next');
    if (btnCalNext) {
      btnCalNext.addEventListener('click', () => {
        state.calendar.currentMonth++;
        if (state.calendar.currentMonth > 11) {
          state.calendar.currentMonth = 0;
          state.calendar.currentYear++;
        }
        renderCalendar();
      });
    }

    const btnCalToday = $('#cal-today');
    if (btnCalToday) {
      btnCalToday.addEventListener('click', () => {
        const now = new Date();
        state.calendar.currentMonth = now.getMonth();
        state.calendar.currentYear = now.getFullYear();
        renderCalendar();
      });
    }

    const calPlatformFilter = $('#cal-platform-filter');
    if (calPlatformFilter) {
      calPlatformFilter.addEventListener('change', () => {
        state.calendar.platformFilter = calPlatformFilter.value;
        renderCalendar();
      });
    }

    // ------------------------------------------------------------------------
    // 9. Analytics Controls: Date Presets, Custom Range, Comparison & Platform Filter
    // ------------------------------------------------------------------------
    document.addEventListener('click', (e) => {
      const presetBtn = e.target.closest('.analytics-preset-btn, [data-preset]');
      if (presetBtn) {
        const presetKey = presetBtn.getAttribute('data-preset');
        if (presetKey) {
          state.analytics.preset = presetKey;
          const range = getDateRange(presetKey);
          state.analytics.startDate = range.start;
          state.analytics.endDate = range.end;
          if (state.analytics.comparePreset !== 'custom') {
            state.analytics.compareStartDate = null;
            state.analytics.compareEndDate = null;
          }
          renderAnalytics();
        }
        return;
      }

      const compareBtn = e.target.closest('.compare-btn[data-compare]');
      if (compareBtn) {
        const compareKey = compareBtn.getAttribute('data-compare');
        if (compareKey) {
          state.analytics.comparePreset = compareKey;
          state.analytics.comparisonEnabled = true;
          if (compareKey === 'custom') {
            if (!state.analytics.compareStartDate || !state.analytics.compareEndDate) {
              const fallbackRange = getComparisonDateRange(
                state.analytics.startDate || getDateRange(state.analytics.preset).start,
                state.analytics.endDate || getDateRange(state.analytics.preset).end,
                'wow'
              );
              state.analytics.compareStartDate = fallbackRange.start;
              state.analytics.compareEndDate = fallbackRange.end;
            }
          } else {
            state.analytics.compareStartDate = null;
            state.analytics.compareEndDate = null;
          }
          renderAnalytics();
        }
      }
    });

    const btnApplyDates = $('#btn-apply-range') || $('#btn-apply-dates');
    if (btnApplyDates) {
      btnApplyDates.addEventListener('click', () => {
        const sVal = ($('#analytics-date-start') || $('#analytics-start-date') || {}).value;
        const eVal = ($('#analytics-date-end') || $('#analytics-end-date') || {}).value;
        if (!sVal || !eVal) {
          showToast('Please select both From and To dates', 'warning');
          return;
        }
        const sDate = new Date(`${sVal}T00:00:00`);
        const eDate = new Date(`${eVal}T23:59:59`);
        if (sDate > eDate) {
          showToast('Start date must be before or equal to end date', 'warning');
          return;
        }
        state.analytics.startDate = sDate;
        state.analytics.endDate = eDate;
        state.analytics.preset = 'custom';
        if (state.analytics.comparePreset !== 'custom') {
          state.analytics.compareStartDate = null;
          state.analytics.compareEndDate = null;
        }
        renderAnalytics();
        showToast(`Analytics updated: ${formatDate(sDate)} – ${formatDate(eDate)}`, 'success');
      });
    }

    const compToggle = $('#comparison-toggle');
    if (compToggle) {
      compToggle.addEventListener('change', () => {
        state.analytics.comparisonEnabled = compToggle.checked;
        if (compToggle.checked && state.analytics.comparePreset !== 'custom') {
          state.analytics.compareStartDate = null;
          state.analytics.compareEndDate = null;
        }
        renderAnalytics();
      });
    }

    const btnApplyCompare = $('#btn-apply-compare');
    if (btnApplyCompare) {
      btnApplyCompare.addEventListener('click', () => {
        const sVal = ($('#compare-date-start') || {}).value;
        const eVal = ($('#compare-date-end') || {}).value;
        if (!sVal || !eVal) {
          showToast('Please select both comparison From and To dates', 'warning');
          return;
        }
        const csDate = new Date(`${sVal}T00:00:00`);
        const ceDate = new Date(`${eVal}T23:59:59`);
        if (csDate > ceDate) {
          showToast('Comparison start date must be before or equal to end date', 'warning');
          return;
        }
        state.analytics.comparisonEnabled = true;
        state.analytics.comparePreset = 'custom';
        state.analytics.compareStartDate = csDate;
        state.analytics.compareEndDate = ceDate;
        renderAnalytics();
        showToast(`Comparing vs ${formatDate(csDate)} – ${formatDate(ceDate)}`, 'success');
      });
    }

    // Platform Filter in Analytics: Populates analytics of selected platform
    const analyticsPlatformSelect = $('#analytics-platform-filter') || $('#analytics-platform-select');
    if (analyticsPlatformSelect) {
      analyticsPlatformSelect.addEventListener('change', () => {
        state.analytics.selectedPlatform = analyticsPlatformSelect.value;
        renderAnalytics();
        const pName = state.analytics.selectedPlatform === 'all'
          ? 'All Platforms'
          : (PLATFORMS[state.analytics.selectedPlatform]?.name || state.analytics.selectedPlatform);
        showToast(`Analytics updated for ${pName}`, 'info');
      });
    }

    // Top posts table column sorting
    document.addEventListener('click', (e) => {
      const th = e.target.closest('th[data-sort]');
      if (th) {
        const field = th.getAttribute('data-sort');
        const curr = state.analytics.tableSort;
        if (curr.field === field) {
          curr.direction = curr.direction === 'asc' ? 'desc' : 'asc';
        } else {
          curr.field = field;
          curr.direction = 'desc';
        }
        renderTopPostsTable(state.analytics.startDate, state.analytics.endDate, state.analytics.selectedPlatform);
      }
    });

    // ------------------------------------------------------------------------
    // 10. Best Times: Platform & Optimization Goal Selectors
    // ------------------------------------------------------------------------
    document.addEventListener('click', (e) => {
      // Platform selector
      const platformBtn = e.target.closest('#bt-platform-selector .platform-btn, .bt-platform-btn, [data-bt-platform]');
      if (platformBtn) {
        const p = platformBtn.getAttribute('data-platform') || platformBtn.getAttribute('data-bt-platform');
        if (p && PLATFORMS[p]) {
          state.bestTimes.selectedPlatform = p;
          renderBestTimes();
        }
        return;
      }

      // Goal selector (All Engagement, Viral Reach, Clicks & Shares)
      const goalBtn = e.target.closest('.bt-goal-btn, [data-goal]');
      if (goalBtn) {
        const g = goalBtn.getAttribute('data-goal');
        if (g) {
          state.bestTimes.goal = g;
          renderBestTimes();
          showToast(`Optimizing schedule for: ${goalBtn.textContent.trim()}`, 'info');
        }
        return;
      }
    });

    // ------------------------------------------------------------------------
    // 10B. Streams Toolbar: Real-time Search, Category Filter Chips & Refresh
    // ------------------------------------------------------------------------
    const streamSearchInput = $('#stream-search-input');
    if (streamSearchInput) {
      streamSearchInput.addEventListener('input', debounce(() => {
        state.streamsFilter.searchQuery = streamSearchInput.value;
        renderStreams();
      }, 150));
    }

    document.addEventListener('click', (e) => {
      const chip = e.target.closest('.stream-filter-chip, [data-stream-filter]');
      if (chip) {
        const filterType = chip.getAttribute('data-stream-filter');
        if (filterType) {
          state.streamsFilter.filterType = filterType;
          renderStreams();
        }
      }
    });

    const btnRefreshStreams = $('#btn-refresh-streams');
    if (btnRefreshStreams) {
      btnRefreshStreams.addEventListener('click', () => {
        const icon = btnRefreshStreams.querySelector('svg');
        if (icon) icon.classList.add('spin-animation');
        setTimeout(() => {
          if (icon) icon.classList.remove('spin-animation');
          renderStreams();
          showToast('Streams refreshed with live monitoring data', 'success');
        }, 350);
      });
    }

    // ------------------------------------------------------------------------
    // 11. Content Intelligence: Regenerate All
    // ------------------------------------------------------------------------
    // The button in index.html is #btn-regenerate-all (this used to look for a non-existent ID).
    const btnRegenAll = $('#btn-regenerate-all') || $('#btn-regenerate-suggestions');
    if (btnRegenAll) {
      btnRegenAll.addEventListener('click', () => {
        state.contentIntel.suggestions = generateSuggestions(6);
        renderSuggestionsList();
        showToast('Generated fresh content suggestions!', 'success');
      });
    }

    // ------------------------------------------------------------------------
    // 12. Floating Action Button (FAB) & Modals
    // ------------------------------------------------------------------------
    const fab = $('#fab-compose') || $('.fab-compose') || $('#btn-fab-compose') || $('.btn-fab');
    if (fab) {
      fab.addEventListener('click', (e) => {
        e.preventDefault();
        openComposeModal();
      });
    }

    // Delegated listener to guarantee the dashboard lower-right plus button always opens Compose
    document.addEventListener('click', (e) => {
      const fabBtn = e.target.closest('#fab-compose, .fab-compose, #btn-fab-compose, .btn-fab');
      if (fabBtn) {
        e.preventDefault();
        openComposeModal();
      }
    });

    const modalCloseBtn = $('#close-compose-modal') || $('.modal-close');
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeComposeModal);
    }

    const backdrop = $('#modal-backdrop') || $('.modal-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', closeComposeModal);
    }

    // ------------------------------------------------------------------------
    // 13. Theme Mode Switcher (Dark / Light / Auto) & Sidebar Collapse
    // ------------------------------------------------------------------------
    $$('#theme-mode-switcher .theme-mode-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const mode = btn.getAttribute('data-theme-mode') || 'dark';
        applyTheme(mode);
        storage.set(STORAGE_KEYS.SETTINGS, state.settings);
        const label = mode === 'auto'
          ? `Auto Mode (System: ${state.settings.darkMode ? 'Dark' : 'Light'})`
          : (mode === 'dark' ? 'Dark Mode' : 'Light Mode');
        showToast(`Switched to ${label}`, 'info');
      });
    });

    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const onSystemThemeChange = () => {
        if (state.settings.themeMode === 'auto') {
          applyTheme('auto');
        }
      };
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', onSystemThemeChange);
      } else if (typeof mediaQuery.addListener === 'function') {
        mediaQuery.addListener(onSystemThemeChange);
      }
    }

    const sidebarToggle = $('#sidebar-toggle');
    if (sidebarToggle) {
      sidebarToggle.addEventListener('click', () => {
        state.settings.sidebarCollapsed = !state.settings.sidebarCollapsed;
        const sidebar = $('#sidebar') || $('.sidebar');
        if (sidebar) sidebar.classList.toggle('collapsed', state.settings.sidebarCollapsed);
        storage.set(STORAGE_KEYS.SETTINGS, state.settings);
      });
    }

    // Mobile Navigation Drawer Toggle & Backdrop
    const mobileMenuToggle = $('#mobile-menu-toggle');
    const mobileComposeBtn = $('#mobile-compose-btn');
    const sidebarBackdrop = $('#sidebar-backdrop');
    const sidebar = $('#sidebar');

    if (mobileMenuToggle && sidebar) {
      mobileMenuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        sidebar.classList.toggle('mobile-open');
        if (sidebarBackdrop) sidebarBackdrop.classList.toggle('active');
      });
    }

    if (mobileComposeBtn) {
      mobileComposeBtn.addEventListener('click', () => {
        openComposeModal();
      });
    }

    if (sidebarBackdrop && sidebar) {
      sidebarBackdrop.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        sidebarBackdrop.classList.remove('active');
      });
    }

    // RSS Feed Management Listeners
    const btnAddRss = $('#btn-add-rss');
    if (btnAddRss) {
      btnAddRss.addEventListener('click', (e) => {
        e.preventDefault();
        handleAddRssFeed();
      });
    }

    const rssUrlInput = $('#rss-url-input');
    if (rssUrlInput) {
      rssUrlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAddRssFeed();
        }
      });
    }

    // ------------------------------------------------------------------------
    // 13B. Connect Accounts & KPI Breakdown Listeners
    // ------------------------------------------------------------------------
    // Open Connect Modal
    const btnOpenConnectModal = $('#btn-open-connect-modal');
    if (btnOpenConnectModal) {
      btnOpenConnectModal.addEventListener('click', (e) => {
        e.preventDefault();
        openConnectAccountModal();
      });
    }

    // Close Connect Modal
    const btnCloseConnectModal = $('#close-connect-modal');
    if (btnCloseConnectModal) {
      btnCloseConnectModal.addEventListener('click', closeConnectAccountModal);
    }

    const connectBackdrop = $('#connect-account-backdrop');
    if (connectBackdrop) {
      connectBackdrop.addEventListener('click', closeConnectAccountModal);
    }

    // Cancel in auth flow drawer
    const btnCancelAuthFlow = $('#btn-cancel-auth-flow');
    if (btnCancelAuthFlow) {
      btnCancelAuthFlow.addEventListener('click', () => {
        const authFlow = $('#connect-auth-flow');
        if (authFlow) authFlow.classList.add('hidden');
        activeConnectingPlatform = null;
      });
    }

    const btnCancelAuth = $('#btn-cancel-auth');
    if (btnCancelAuth) {
      btnCancelAuth.addEventListener('click', () => {
        const authFlow = $('#connect-auth-flow');
        if (authFlow) authFlow.classList.add('hidden');
        activeConnectingPlatform = null;
      });
    }

    // Toggle Password Visibility in Connect Auth Flow
    const btnToggleAuthPwd = $('#btn-toggle-auth-password');
    if (btnToggleAuthPwd) {
      btnToggleAuthPwd.addEventListener('click', (e) => {
        e.preventDefault();
        const pwdInput = $('#auth-input-password');
        if (!pwdInput) return;
        const isPassword = pwdInput.type === 'password';
        pwdInput.type = isPassword ? 'text' : 'password';
        const icon = btnToggleAuthPwd.querySelector('[data-lucide]') || $('#icon-toggle-password');
        if (icon) {
          icon.setAttribute('data-lucide', isPassword ? 'eye-off' : 'eye');
          if (window.lucide && typeof lucide.createIcons === 'function') {
            lucide.createIcons();
          }
        }
      });
    }

    // Confirm Connect & Historical Sync button
    const btnConfirmConnect = $('#btn-confirm-connect');
    if (btnConfirmConnect) {
      btnConfirmConnect.addEventListener('click', (e) => {
        e.preventDefault();
        executeConnectAccountWithHistoricalSync();
      });
    }

    // Close KPI Platform Breakdown Modal
    const btnCloseKpiModal = $('#close-kpi-breakdown-modal');
    if (btnCloseKpiModal) {
      btnCloseKpiModal.addEventListener('click', closeKpiBreakdownModal);
    }

    const btnCloseKpiFooter = $('#btn-close-kpi-modal');
    if (btnCloseKpiFooter) {
      btnCloseKpiFooter.addEventListener('click', closeKpiBreakdownModal);
    }

    const kpiBackdrop = $('#kpi-breakdown-backdrop');
    if (kpiBackdrop) {
      kpiBackdrop.addEventListener('click', closeKpiBreakdownModal);
    }

    // Master Delegated Click Dispatcher for Cards, Info Buttons, Modal Actions
    document.addEventListener('click', (e) => {
      // 1. KPI info button click
      const infoBtn = e.target.closest('.kpi-info-btn');
      if (infoBtn) {
        e.preventDefault();
        e.stopPropagation();
        const kpiId = infoBtn.getAttribute('data-kpi-info');
        if (kpiId) openKpiBreakdownModal(kpiId);
        return;
      }

      // 2. Interactive KPI Card click -> open platform breakdown
      const kpiCard = e.target.closest('.interactive-kpi-card');
      if (kpiCard) {
        e.preventDefault();
        const kpiId = kpiCard.getAttribute('data-kpi-id');
        if (kpiId) openKpiBreakdownModal(kpiId);
        return;
      }

      // 3. View platform analytics button inside KPI breakdown modal
      const btnPlatformAnalytics = e.target.closest('.btn-view-platform-analytics');
      if (btnPlatformAnalytics) {
        e.preventDefault();
        const targetView = btnPlatformAnalytics.getAttribute('data-breakdown-target') || 'analytics';
        const pKey = btnPlatformAnalytics.getAttribute('data-platform');
        closeKpiBreakdownModal();

        if (targetView === 'calendar') {
          state.calendar.platformFilter = pKey || 'all';
          navigateTo('calendar');
        } else {
          state.analytics.selectedPlatform = pKey || 'all';
          navigateTo('analytics');
        }

        if (pKey && PLATFORMS[pKey]) {
          showToast(`Filtered ${targetView === 'calendar' ? 'Calendar' : 'Analytics'} by ${PLATFORMS[pKey].name}`, 'info');
        }
        return;
      }

      // 4. Connect platform button inside modal
      const btnModalConnect = e.target.closest('.btn-modal-connect');
      if (btnModalConnect) {
        e.preventDefault();
        const pKey = btnModalConnect.getAttribute('data-platform');
        if (pKey) startConnectPlatformAuthFlow(pKey);
        return;
      }

      // 5. Disconnect platform button inside modal
      const btnModalDisconnect = e.target.closest('.btn-modal-disconnect');
      if (btnModalDisconnect) {
        e.preventDefault();
        const pKey = btnModalDisconnect.getAttribute('data-platform');
        if (pKey) disconnectSocialAccount(pKey);
        return;
      }

      // 6. Disconnect platform button in sidebar list
      const btnSidebarDisconnect = e.target.closest('.btn-disconnect-account');
      if (btnSidebarDisconnect) {
        e.preventDefault();
        e.stopPropagation();
        const pKey = btnSidebarDisconnect.getAttribute('data-platform');
        if (pKey) disconnectSocialAccount(pKey);
        return;
      }

      // 7. Connect button in stream column
      const btnReconnectStream = e.target.closest('.btn-reconnect-stream');
      if (btnReconnectStream) {
        e.preventDefault();
        const pKey = btnReconnectStream.getAttribute('data-platform');
        openConnectAccountModal(pKey);
        return;
      }

      // 8. Connect button in sidebar empty state
      const btnSidebarConnect = e.target.closest('#btn-sidebar-connect');
      if (btnSidebarConnect) {
        e.preventDefault();
        openConnectAccountModal();
        return;
      }

      // 9. Collapsible sidebar section toggle buttons
      const sectionToggleBtn = e.target.closest('[data-section-toggle]');
      if (sectionToggleBtn) {
        if (e.target.closest('#btn-open-connect-modal')) return;
        e.preventDefault();
        const sectionKey = sectionToggleBtn.getAttribute('data-section-toggle');
        if (sectionKey) toggleSidebarSection(sectionKey);
        return;
      }
    });

    // Keyboard accessibility for interactive KPI cards and collapsible sidebar sections
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const toggleBtn = e.target.closest('[data-section-toggle]');
        if (toggleBtn && !e.target.closest('#btn-open-connect-modal')) {
          e.preventDefault();
          const sectionKey = toggleBtn.getAttribute('data-section-toggle');
          if (sectionKey) toggleSidebarSection(sectionKey);
          return;
        }

        const card = e.target.closest('.interactive-kpi-card');
        if (card) {
          const kpiId = card.getAttribute('data-kpi-id');
          if (kpiId) {
            e.preventDefault();
            openKpiBreakdownModal(kpiId);
          }
        }
      }
    });

    // ------------------------------------------------------------------------
    // 14. Keyboard Shortcuts
    // ------------------------------------------------------------------------
    document.addEventListener('keydown', (e) => {
      // Escape closes modals
      if (e.key === 'Escape') {
        closeComposeModal();
        closeConnectAccountModal();
        closeKpiBreakdownModal();
      }
      // 'c' opens composer modal if not focusing inside an input/textarea
      if (e.key.toLowerCase() === 'c' && !['input', 'textarea'].includes((document.activeElement.tagName || '').toLowerCase())) {
        e.preventDefault();
        openComposeModal();
      }
    });

    // ------------------------------------------------------------------------
    // 15. Debounced Window Resize for Responsive Charts
    // ------------------------------------------------------------------------
    window.addEventListener('resize', debounce(() => {
      Object.keys(chartRegistry).forEach(k => {
        if (chartRegistry[k]) {
          try { chartRegistry[k].resize(); } catch (err) { }
        }
      });
    }, 200));

    // ------------------------------------------------------------------------
    // 16. Calendar: Sync Platforms button & Compose button
    // ------------------------------------------------------------------------
    const btnSyncCal = $('#btn-sync-calendar');
    if (btnSyncCal) {
      btnSyncCal.addEventListener('click', () => syncCalendarContents(true));
    }

    const btnCalCompose = $('#btn-cal-compose');
    if (btnCalCompose) {
      btnCalCompose.addEventListener('click', () => openComposeModal());
    }

    // ------------------------------------------------------------------------
    // 17. Notable Dates Toggle, Add Event Modals & Dashboard Notifications
    // ------------------------------------------------------------------------
    const btnToggleNotable = $('#btn-toggle-notable');
    if (btnToggleNotable) {
      btnToggleNotable.classList.toggle('active', state.calendar.showNotableDates !== false);
      btnToggleNotable.addEventListener('click', () => {
        state.calendar.showNotableDates = state.calendar.showNotableDates === false;
        btnToggleNotable.classList.toggle('active', state.calendar.showNotableDates);
        renderCalendar();
        showToast(state.calendar.showNotableDates ? 'Notable dates & holidays shown' : 'Notable dates hidden', 'info');
      });
    }

    const btnAddEvent = $('#btn-add-event');
    if (btnAddEvent) {
      btnAddEvent.addEventListener('click', () => openAddEventModal());
    }

    const btnAddEventDash = $('#btn-open-add-event-dash');
    if (btnAddEventDash) {
      btnAddEventDash.addEventListener('click', () => openAddEventModal());
    }

    const btnMarkAllRead = $('#btn-mark-all-read');
    if (btnMarkAllRead) {
      btnMarkAllRead.addEventListener('click', () => {
        (state.notifications.items || []).forEach(n => { n.read = true; });
        state.notifications.unreadCount = 0;
        storage.set(STORAGE_KEYS.NOTIFICATIONS, state.notifications.items || []);
        renderDashboardNotifications();
        showToast('All reminders marked as read', 'info');
      });
    }

    // ------------------------------------------------------------------------
    // 18. RSS Auto-Post Toggle & Automation Controls
    // ------------------------------------------------------------------------
    const rssAutoPostToggle = $('#rss-autopost-toggle');
    if (rssAutoPostToggle) {
      rssAutoPostToggle.addEventListener('change', () => {
        state.rssAutoPost.enabled = rssAutoPostToggle.checked;
        storage.set(STORAGE_KEYS.RSS_AUTOPOST, state.rssAutoPost);
        updateRssAutoPostUI();
        if (state.rssAutoPost.enabled) {
          showToast('RSS Auto-Post turned ON! New articles will post with images & snippets.', 'success');
          runRssAutoPost(false);
        } else {
          showToast('RSS Auto-Post turned OFF.', 'info');
        }
      });
    }

    const btnRunRssAutoPost = $('#btn-run-rss-autopost');
    if (btnRunRssAutoPost) {
      btnRunRssAutoPost.addEventListener('click', () => {
        runRssAutoPost(true);
      });
    }

    const rssAutoPostMode = $('#rss-autopost-mode');
    if (rssAutoPostMode) {
      rssAutoPostMode.addEventListener('change', () => {
        state.rssAutoPost.mode = rssAutoPostMode.value;
        storage.set(STORAGE_KEYS.RSS_AUTOPOST, state.rssAutoPost);
      });
    }

    const rssIncludeImage = $('#rss-include-image');
    if (rssIncludeImage) {
      rssIncludeImage.addEventListener('change', () => {
        state.rssAutoPost.includeImage = rssIncludeImage.checked;
        storage.set(STORAGE_KEYS.RSS_AUTOPOST, state.rssAutoPost);
      });
    }

    const rssIncludeSnippet = $('#rss-include-snippet');
    if (rssIncludeSnippet) {
      rssIncludeSnippet.addEventListener('change', () => {
        state.rssAutoPost.includeSnippet = rssIncludeSnippet.checked;
        storage.set(STORAGE_KEYS.RSS_AUTOPOST, state.rssAutoPost);
      });
    }

    $$('#rss-autopost-platforms .rss-platform-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-platform');
        if (!p) return;
        const list = Array.isArray(state.rssAutoPost.platforms) ? [...state.rssAutoPost.platforms] : ['twitter', 'linkedin'];
        const idx = list.indexOf(p);
        if (idx >= 0) {
          if (list.length === 1) {
            showToast('Select at least one target platform for RSS Auto-Post', 'warning');
            return;
          }
          list.splice(idx, 1);
        } else {
          list.push(p);
        }
        state.rssAutoPost.platforms = list;
        storage.set(STORAGE_KEYS.RSS_AUTOPOST, state.rssAutoPost);
        updateRssAutoPostUI();
      });
    });

    // ------------------------------------------------------------------------
    // 19. Social Listening & Dashboard Buzz Notification Popover
    // ------------------------------------------------------------------------
    const btnDashBuzz = $('#btn-dashboard-buzz');
    const buzzPopover = $('#buzz-notif-popover');
    if (btnDashBuzz && buzzPopover) {
      btnDashBuzz.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = buzzPopover.hasAttribute('hidden');
        if (isHidden) {
          renderBuzzPopover();
          buzzPopover.removeAttribute('hidden');
          if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
        } else {
          buzzPopover.setAttribute('hidden', '');
        }
      });

      document.addEventListener('click', (e) => {
        if (!buzzPopover.hasAttribute('hidden') && !e.target.closest('#buzz-notif-popover') && !e.target.closest('#btn-dashboard-buzz')) {
          buzzPopover.setAttribute('hidden', '');
        }
      });
    }

    const btnBuzzClose = $('#btn-buzz-close');
    if (btnBuzzClose && buzzPopover) {
      btnBuzzClose.addEventListener('click', () => buzzPopover.setAttribute('hidden', ''));
    }

    const btnBuzzMarkSeen = $('#btn-buzz-mark-seen');
    if (btnBuzzMarkSeen) {
      btnBuzzMarkSeen.addEventListener('click', () => {
        const { matching } = getBuzzNotifications();
        state.socialListening.seenIds = Array.from(new Set([...(state.socialListening.seenIds || []), ...matching.map(m => m.id)]));
        storage.set(STORAGE_KEYS.BUZZ_SEEN, state.socialListening.seenIds);
        updateBuzzBadges();
        renderBuzzPopover();
        showToast('All buzz alerts marked as seen', 'info');
      });
    }

    const btnOpenListening = $('#btn-open-social-listening');
    if (btnOpenListening) {
      btnOpenListening.addEventListener('click', () => {
        if (buzzPopover) buzzPopover.setAttribute('hidden', '');
        navigateTo('socialListening');
      });
    }

    // Platform filter tabs
    $$('#listening-platform-tabs .listening-platform-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.socialListening.selectedPlatform = tab.getAttribute('data-platform') || 'all';
        renderSocialListening();
      });
    });

    // Search input
    const listeningSearch = $('#listening-search-input');
    if (listeningSearch) {
      listeningSearch.addEventListener('input', () => {
        state.socialListening.searchQuery = listeningSearch.value;
        renderSocialListening();
      });
    }

    // Add custom topic
    const btnAddTopic = $('#btn-add-listening-topic');
    const customTopicInput = $('#listening-custom-topic-input');
    const addCustomListeningTopic = () => {
      if (!customTopicInput) return;
      const raw = customTopicInput.value.trim();
      if (!raw) {
        showToast('Enter a topic name to follow', 'warning');
        return;
      }
      const id = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const existsInCatalog = LISTENING_TOPICS_CATALOG.some(t => t.id === id || t.label.toLowerCase() === raw.toLowerCase());
      const existsInCustom = (state.socialListening.customTopics || []).some(t => t.id === id);

      if (!existsInCatalog && !existsInCustom) {
        state.socialListening.customTopics.push({ id, label: raw, emoji: '📌', color: '#38bdf8' });
      }
      if (!state.socialListening.followedTopics.includes(id)) {
        state.socialListening.followedTopics.push(id);
      }
      storage.set(STORAGE_KEYS.LISTENING_TOPICS, {
        followedTopics: state.socialListening.followedTopics,
        customTopics: state.socialListening.customTopics
      });
      customTopicInput.value = '';
      renderSocialListening();
      showToast(`Now following "${raw}" for buzz alerts!`, 'success');
    };
    if (btnAddTopic) btnAddTopic.addEventListener('click', addCustomListeningTopic);
    if (customTopicInput) {
      customTopicInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addCustomListeningTopic();
        }
      });
    }

    // Refresh trends
    const btnRefreshBuzz = $('#btn-refresh-buzz');
    if (btnRefreshBuzz) {
      btnRefreshBuzz.addEventListener('click', () => {
        getSocialListeningTrends().forEach(t => {
          t.mentions += Math.floor(Math.random() * 1400) + 150;
          t.growthPct += Math.floor(Math.random() * 14) + 2;
        });
        renderSocialListening();
        showToast('Refreshed live buzz & trending conversations!', 'success');
      });
    }

    // ------------------------------------------------------------------------
    // 20. Ad Manager: Platform Tabs, Status Filter, Run Ad & Sync Metrics
    // ------------------------------------------------------------------------
    $$('#ads-platform-tabs .ads-platform-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.ads.selectedPlatform = tab.getAttribute('data-platform') || 'all';
        renderAdsManager();
      });
    });

    const adsStatusFilter = $('#ads-status-filter');
    if (adsStatusFilter) {
      adsStatusFilter.addEventListener('change', () => {
        state.ads.statusFilter = adsStatusFilter.value;
        renderAdsManager();
      });
    }

    const btnOpenRunAd = $('#btn-open-run-ad');
    if (btnOpenRunAd) {
      btnOpenRunAd.addEventListener('click', () => openRunAdModal());
    }

    const btnAdsRefresh = $('#btn-ads-refresh');
    if (btnAdsRefresh) {
      btnAdsRefresh.addEventListener('click', () => {
        (state.ads.campaigns || []).forEach(c => {
          if (c.status === 'active') {
            const extraSpend = Math.round(c.dailyBudget * 0.12);
            c.spent = Math.min(c.totalBudget, (c.spent || 0) + extraSpend);
            c.impressions += Math.round(extraSpend * 135);
            c.clicks += Math.round(extraSpend * 3.4);
            c.conversions += Math.max(1, Math.round(extraSpend * 0.14));
            c.revenue += Math.round(extraSpend * 3.8);
          }
        });
        saveAdsState();
        renderAdsManager();
        showToast('Synced live ad spend & conversion metrics across connected ad platforms!', 'success');
      });
    }

    // ------------------------------------------------------------------------
    // 21. Unified Inbox, Approvals, Evergreen Library, Bulk CSV & Exec Report
    // ------------------------------------------------------------------------
    $$('.inbox-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.inbox.activeTab = btn.getAttribute('data-inbox-tab') || 'messages';
        renderInboxView();
      });
    });

    const inboxPlat = $('#inbox-filter-platform');
    if (inboxPlat) inboxPlat.addEventListener('change', () => { state.inbox.platformFilter = inboxPlat.value; renderInboxView(); });
    const inboxType = $('#inbox-filter-type');
    if (inboxType) inboxType.addEventListener('change', () => { state.inbox.typeFilter = inboxType.value; renderInboxView(); });
    const inboxStatus = $('#inbox-filter-status');
    if (inboxStatus) inboxStatus.addEventListener('change', () => { state.inbox.statusFilter = inboxStatus.value; renderInboxView(); });
    const inboxSearch = $('#inbox-search');
    if (inboxSearch) inboxSearch.addEventListener('input', () => { state.inbox.searchQuery = inboxSearch.value; renderInboxView(); });

    const btnInboxResolveAll = $('#btn-inbox-mark-all-read');
    if (btnInboxResolveAll) {
      btnInboxResolveAll.addEventListener('click', () => {
        state.inbox.messages.forEach(m => { m.status = 'resolved'; });
        saveInboxState();
        renderInboxView();
        showToast('All inbox items marked resolved', 'success');
      });
    }

    const btnInboxCompose = $('#btn-inbox-compose');
    if (btnInboxCompose) btnInboxCompose.addEventListener('click', () => navigateTo('composer'));

    // Content Library & Bulk CSV
    $$('.library-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.library.activeTab = btn.getAttribute('data-library-tab') || 'evergreen';
        renderLibraryView();
      });
    });

    const autoRecycleToggle = $('#evergreen-auto-recycle-toggle');
    if (autoRecycleToggle) {
      autoRecycleToggle.addEventListener('change', () => {
        state.library.autoRecycleEnabled = autoRecycleToggle.checked;
        showToast(`Global Evergreen Auto-Recycle ${autoRecycleToggle.checked ? 'enabled' : 'paused'}`, 'info');
      });
    }

    const btnAddLib = $('#btn-add-library-item');
    const libDrawer = $('#library-add-drawer');
    if (btnAddLib && libDrawer) {
      btnAddLib.addEventListener('click', () => {
        state.library.activeTab = 'evergreen';
        renderLibraryView();
        libDrawer.hidden = !libDrawer.hidden;
      });
    }
    const btnCloseLibDrawer = $('#btn-close-library-drawer');
    if (btnCloseLibDrawer && libDrawer) {
      btnCloseLibDrawer.addEventListener('click', () => { libDrawer.hidden = true; });
    }

    const btnSaveLibItem = $('#btn-save-library-item');
    if (btnSaveLibItem) {
      btnSaveLibItem.addEventListener('click', () => {
        const title = ($('#lib-new-title') || {}).value?.trim();
        const content = ($('#lib-new-content') || {}).value?.trim();
        const category = ($('#lib-new-category') || {}).value || 'Evergreen Tip';
        const platform = ($('#lib-new-platform') || {}).value || 'linkedin';
        const intervalDays = parseInt(($('#lib-new-interval') || {}).value || '14', 10) || 14;
        if (!title || !content) {
          showToast('Please enter a title and post caption', 'warning');
          return;
        }
        state.library.items.unshift({
          id: 'evg-' + Date.now(),
          title,
          category,
          platform,
          intervalDays,
          recycleEnabled: true,
          timesRecycled: 0,
          avgEngagement: 'New',
          content
        });
        saveLibraryState();
        if ($('#lib-new-title')) $('#lib-new-title').value = '';
        if ($('#lib-new-content')) $('#lib-new-content').value = '';
        if (libDrawer) libDrawer.hidden = true;
        renderLibraryView();
        showToast(`Saved "${title}" to Evergreen Library!`, 'success');
      });
    }

    const csvTextarea = $('#bulk-csv-textarea');
    const csvFileInput = $('#bulk-csv-file-input');
    if (csvFileInput && csvTextarea) {
      csvFileInput.addEventListener('change', () => {
        const f = csvFileInput.files && csvFileInput.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          csvTextarea.value = ev.target.result || '';
          parseBulkCsvText(csvTextarea.value);
        };
        reader.readAsText(f);
      });
    }

    const btnSampleCsv = $('#btn-load-sample-csv');
    if (btnSampleCsv && csvTextarea) {
      btnSampleCsv.addEventListener('click', () => {
        // Sample dates start tomorrow so the sample batch never contains past (invalid) rows.
        const day = (n) => formatLocalDateInput(new Date(Date.now() + n * 86400000));
        csvTextarea.value = [
          'date,time,platform,content,campaign',
          `${day(1)},09:30,linkedin,How B2B teams cut social reporting time by 70% using automated executive briefs.,Q4-Efficiency`,
          `${day(2)},13:15,twitter,Evergreen content queues > one-off posts. Here is our 14-day recycling playbook.,Evergreen-Playbook`,
          `${day(3)},17:00,instagram,Behind the scenes of our Q4 product sprint + creator workflow tips.,Creator-Sprint`,
          `${day(4)},11:00,tiktok,3 hooks that doubled our organic watch time this month.,Video-Hooks`
        ].join('\n');
        parseBulkCsvText(csvTextarea.value);
      });
    }

    const btnDownloadSampleCsv = $('#btn-download-csv-template');
    if (btnDownloadSampleCsv) {
      btnDownloadSampleCsv.addEventListener('click', () => {
        const csv = 'date,time,platform,content,campaign\n2026-12-02,09:30,linkedin,Sample LinkedIn post with #hashtags,Launch-Q4\n';
        const blob = new Blob([csv], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'socialpulse-bulk-template.csv';
        a.click();
      });
    }

    const btnParseCsv = $('#btn-parse-bulk-csv');
    if (btnParseCsv && csvTextarea) {
      btnParseCsv.addEventListener('click', () => parseBulkCsvText(csvTextarea.value));
    }

    const btnScheduleBulk = $('#btn-schedule-bulk-csv');
    if (btnScheduleBulk) {
      btnScheduleBulk.addEventListener('click', () => {
        const valid = (state.library.parsedBatch || []).filter(r => r.isValid);
        if (!valid.length) return;
        valid.forEach(r => {
          state.posts.unshift({
            id: crypto.randomUUID ? crypto.randomUUID() : 'post-' + Date.now() + Math.random(),
            platform: r.platform,
            platforms: [r.platform],
            text: r.content,
            status: 'scheduled',
            scheduledFor: `${r.date}T${r.time}:00`,
            date: r.date,
            time: r.time,
            likes: 0, comments: 0, shares: 0, impressions: 0,
            createdAt: new Date().toISOString()
          });
        });
        storage.set(STORAGE_KEYS.USER_POSTS, state.posts.filter(p => p.id.length === 36));
        state.library.parsedBatch = [];
        if (csvTextarea) csvTextarea.value = '';
        if ($('#bulk-csv-preview')) $('#bulk-csv-preview').innerHTML = '';
        btnScheduleBulk.disabled = true;
        showToast(`Scheduled ${valid.length} posts into Calendar!`, 'success');
      });
    }

    // Executive Report Modal
    const btnOpenExecReport = $('#btn-open-exec-report');
    if (btnOpenExecReport) btnOpenExecReport.addEventListener('click', openExecutiveReportModal);

    const execModal = $('#exec-report-modal');
    const closeExecModal = () => {
      if (execModal) { execModal.setAttribute('hidden', ''); execModal.style.display = 'none'; }
    };
    const btnCloseExec = $('#close-exec-report-modal');
    if (btnCloseExec) btnCloseExec.addEventListener('click', closeExecModal);
    if (execModal) execModal.addEventListener('click', (e) => { if (e.target === execModal || e.target.classList.contains('modal-backdrop')) closeExecModal(); });

    const btnExecPrint = $('#btn-exec-print');
    if (btnExecPrint) btnExecPrint.addEventListener('click', () => window.print());

    const btnExecCsv = $('#btn-exec-download-csv');
    if (btnExecCsv) {
      btnExecCsv.addEventListener('click', () => {
        const leads = state.inbox.leads || [];
        const rows = [['Name', 'Handle', 'Platform', 'Campaign', 'Stage', 'PipelineValue']];
        leads.forEach(l => rows.push([l.name, l.handle, l.platform, l.campaign, l.stage, l.value]));
        const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `socialpulse-executive-report-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        showToast('Downloaded Executive Report CSV', 'success');
      });
    }
  }

  /* ==========================================================================
     SECTION 16: APPLICATION BOOTSTRAP (DOMContentLoaded)
     ========================================================================== */

  document.addEventListener('DOMContentLoaded', () => {
    console.info('[SocialPulse] Initializing application core...');

    // 1. Load persisted settings and initialize visual theme
    const savedSettings = storage.get(STORAGE_KEYS.SETTINGS, null);
    if (savedSettings) {
      Object.assign(state.settings, savedSettings);
    }
    const initialMode = state.settings.themeMode || (state.settings.darkMode === false ? 'light' : 'dark');
    applyTheme(initialMode);

    // 1B. Load Connected Social Accounts (scoped per logged-in user & synced to server)
    const custSess = window.SocialPulseAuth && window.SocialPulseAuth.getCustomerSession();
    if (custSess && custSess.email) {
      const scopedKey = `${STORAGE_KEYS.CONNECTED_ACCOUNTS}_${custSess.email.toLowerCase()}`;
      const scopedSaved = storage.get(scopedKey, null);
      if (Array.isArray(scopedSaved)) {
        state.connectedAccounts = scopedSaved;
      } else {
        state.connectedAccounts = custSess.email.toLowerCase() === 'elena@cloudscale.io'
          ? [...DEFAULT_CONNECTED_ACCOUNTS]
          : [];
        storage.set(scopedKey, state.connectedAccounts);
      }
      if (window.SocialPulseAuth.fetchUserSocialAccounts) {
        window.SocialPulseAuth.fetchUserSocialAccounts(custSess.email).then(serverAccts => {
          if (Array.isArray(serverAccts) && serverAccts.length) {
            state.connectedAccounts = serverAccts;
            storage.set(scopedKey, serverAccts);
            renderConnectedAccountsList();
          }
        });
      }
    } else {
      state.connectedAccounts = storage.get(STORAGE_KEYS.CONNECTED_ACCOUNTS, DEFAULT_CONNECTED_ACCOUNTS);
      if (!storage.get(STORAGE_KEYS.CONNECTED_ACCOUNTS, null)) {
        storage.set(STORAGE_KEYS.CONNECTED_ACCOUNTS, state.connectedAccounts);
      }
    }

    // 2. Configure global Chart.js aesthetic defaults
    configureChartDefaults();

    // 3. Generate procedural 730-day time-series and 550+ posts
    state.dailyData = generateDailyData();
    const historicalPosts = generateHistoricalPosts();
    const { scheduledPosts, drafts } = generateScheduledAndDraftPosts();

    // 4. Merge user-created posts from localStorage with demo data (rehydrating Date objects)
    const savedUserPosts = storage.get(STORAGE_KEYS.USER_POSTS, []).map(p => ({
      ...p,
      date: p.date ? new Date(p.date) : new Date()
    }));
    state.posts = [...savedUserPosts, ...scheduledPosts, ...drafts, ...historicalPosts];

    // 5. Generate platform stream items
    state.streams = generateStreamItems();

    // 6. Check for cached brand profile
    const cachedProfile = storage.get(STORAGE_KEYS.BRAND_PROFILE, null);
    if (cachedProfile) {
      state.contentIntel.brandProfile = cachedProfile;
      state.contentIntel.scanned = true;
    }

    // 6b. Load RSS Feeds & Auto-Post Config from localStorage or seed with defaults
    const savedRssFeeds = storage.get(STORAGE_KEYS.RSS_FEEDS, null);
    if (savedRssFeeds && Array.isArray(savedRssFeeds) && savedRssFeeds.length) {
      state.rssFeeds = savedRssFeeds;
    } else {
      state.rssFeeds = DEFAULT_RSS_FEEDS;
      storage.set(STORAGE_KEYS.RSS_FEEDS, state.rssFeeds);
    }
    const savedRssAutoPost = storage.get(STORAGE_KEYS.RSS_AUTOPOST, null);
    if (savedRssAutoPost && typeof savedRssAutoPost === 'object') {
      Object.assign(state.rssAutoPost, savedRssAutoPost);
    }

    // 6c. Load Custom Events & Notifications from localStorage
    const savedCustomEvents = storage.get(STORAGE_KEYS.CUSTOM_EVENTS, []);
    if (Array.isArray(savedCustomEvents)) {
      state.calendar.customEvents = savedCustomEvents;
    }
    const savedNotifications = storage.get(STORAGE_KEYS.NOTIFICATIONS, []);
    if (Array.isArray(savedNotifications)) {
      state.notifications.items = savedNotifications;
      state.notifications.unreadCount = savedNotifications.filter(n => !n.read).length;
    }

    // 6d. Load Social Listening Followed Topics & Seen Buzz IDs
    const savedListeningTopics = storage.get(STORAGE_KEYS.LISTENING_TOPICS, null);
    if (savedListeningTopics && typeof savedListeningTopics === 'object') {
      if (Array.isArray(savedListeningTopics.followedTopics)) {
        state.socialListening.followedTopics = savedListeningTopics.followedTopics;
      }
      if (Array.isArray(savedListeningTopics.customTopics)) {
        state.socialListening.customTopics = savedListeningTopics.customTopics;
      }
    }
    const savedBuzzSeen = storage.get(STORAGE_KEYS.BUZZ_SEEN, []);
    if (Array.isArray(savedBuzzSeen)) {
      state.socialListening.seenIds = savedBuzzSeen;
    }

    // 6e. Load Ad Platform Connections & Campaigns from localStorage or seed defaults
    const savedAdConns = storage.get(STORAGE_KEYS.AD_CONNECTIONS, null);
    state.ads.connections = (savedAdConns && typeof savedAdConns === 'object')
      ? savedAdConns
      : { ...DEFAULT_AD_CONNECTIONS };

    const savedAdCamps = storage.get(STORAGE_KEYS.AD_CAMPAIGNS, null);
    state.ads.campaigns = (Array.isArray(savedAdCamps) && savedAdCamps.length)
      ? savedAdCamps
      : [...DEFAULT_AD_CAMPAIGNS];

    // 6f. Load Unified Inbox, Approval Queue, CRM Leads & Evergreen Library
    const savedMsgs = storage.get(STORAGE_KEYS.INBOX_MESSAGES, null);
    state.inbox.messages = (Array.isArray(savedMsgs) && savedMsgs.length) ? savedMsgs : [...DEFAULT_INBOX_MESSAGES];

    const savedApprs = storage.get(STORAGE_KEYS.APPROVAL_QUEUE, null);
    state.inbox.approvals = (Array.isArray(savedApprs) && savedApprs.length) ? savedApprs : [...DEFAULT_APPROVAL_QUEUE];

    const savedLeads = storage.get(STORAGE_KEYS.CRM_LEADS, null);
    state.inbox.leads = (Array.isArray(savedLeads) && savedLeads.length) ? savedLeads : [...DEFAULT_CRM_LEADS];

    const savedLib = storage.get(STORAGE_KEYS.EVERGREEN_LIBRARY, null);
    state.library.items = (Array.isArray(savedLib) && savedLib.length) ? savedLib : [...DEFAULT_EVERGREEN_LIBRARY];

    updateInboxSidebarBadge();

    // 6g. Hydrate Customer Session & Plan Sync (connected to Landing & Admin)
    const renderSidebarUserCard = () => {
      const auth = window.SocialPulseAuth;
      const sess = auth ? auth.getCustomerSession() : null;
      const nameEl = $('#sidebar-user-name');
      const emailEl = $('#sidebar-user-email');
      const avEl = $('#sidebar-user-avatar');
      const planEl = $('#sidebar-plan-badge');
      if (sess) {
        if (nameEl) nameEl.textContent = sess.name || 'Customer';
        if (emailEl) emailEl.textContent = sess.email || '';
        if (avEl) avEl.textContent = (sess.name || 'SP').slice(0, 2).toUpperCase();
        if (planEl) planEl.textContent = (auth.getTierInfo(sess.plan).name || sess.plan || 'Standard');
      } else {
        if (nameEl) nameEl.textContent = 'Demo Sandbox';
        if (emailEl) emailEl.textContent = 'Not signed in';
        if (avEl) avEl.textContent = 'DM';
        if (planEl) planEl.textContent = 'Demo';
      }
    };

    const openCustomerAuthOrUpgradeModal = (mode = 'login') => {
      const modal = $('#customer-auth-modal');
      const body = $('#cust-auth-body');
      const title = $('#cust-auth-title');
      const sub = $('#cust-auth-sub');
      const auth = window.SocialPulseAuth;
      if (!modal || !body || !auth) return;

      if (mode === 'upgrade') {
        const sess = auth.getCustomerSession();
        if (!sess) { openCustomerAuthOrUpgradeModal('login'); return; }
        const tiers = auth.getTiers();
        const geoCurr = auth.getActiveCurrency ? auth.getActiveCurrency() : 'USD';
        const currTier = auth.getTierInfo(sess.plan);
        const currPrice = auth.formatTierPrice ? auth.formatTierPrice(currTier, 'monthly', geoCurr) : `$${currTier.monthlyPrice}`;
        const statusLabel = sess.status === 'trialing' ? `14-day Trial · ${currPrice}/mo after trial` : `${currPrice}/mo`;
        if (title) title.textContent = 'Manage & Upgrade Plan';
        if (sub) sub.textContent = `Current plan: ${currTier.name} (${statusLabel}) · ${sess.email}`;
        body.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${tiers.map(t => {
          const tierPrice = auth.formatTierPrice ? auth.formatTierPrice(t, 'monthly', geoCurr) : `$${t.monthlyPrice}`;
          return `
              <div class="card" style="padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid ${sess.plan === t.id ? 'var(--accent-blue)' : 'var(--border-color)'};">
                <div>
                  <strong>${escapeHtml(t.name)}</strong>
                  <div style="font-size:0.78rem;color:var(--text-muted);">${tierPrice}/mo (${geoCurr})</div>
                </div>
                ${sess.plan === t.id
              ? '<span class="user-plan-badge">Current</span>'
              : `<button type="button" class="btn-primary btn-xs btn-choose-upgrade" data-tier="${t.id}">Switch to ${escapeHtml(t.name)}</button>`}
              </div>
            `;
        }).join('')}
          </div>
        `;
        $$('.btn-choose-upgrade', body).forEach(b => {
          b.addEventListener('click', () => {
            const res = auth.upgradeCustomerPlan(b.getAttribute('data-tier'));
            if (res.ok) {
              if (window.SocialPulseAuth && window.SocialPulseAuth.detectGeoCurrency) {
                window.SocialPulseAuth.detectGeoCurrency().then(() => renderSidebarUserCard());
              }
              renderSidebarUserCard();
              modal.setAttribute('hidden', '');
              modal.style.display = 'none';
              showToast(`Upgraded to ${auth.getTierInfo(res.session.plan).name} (${res.formattedAmount}/mo)! Receipt ${res.invoiceId} logged.`, 'success');
            }
          });
        });
      } else {
        if (title) title.textContent = 'Customer Sign In';
        if (sub) sub.textContent = 'Sign in to sync your plan, billing & workspace';
        body.innerHTML = `
          <form id="app-cust-login-form" style="display:flex;flex-direction:column;gap:10px;">
            <div class="form-group">
              <label class="form-label" for="app-login-email">Work Email</label>
              <input type="email" id="app-login-email" class="form-control" placeholder="elena@cloudscale.io" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="app-login-pwd">Password</label>
              <input type="password" id="app-login-pwd" class="form-control" placeholder="Enter password">
            </div>
            <div id="app-login-err" style="display:none;color:#ef4444;font-size:0.8rem;"></div>
            <button type="submit" class="btn-primary">Sign In to Workspace</button>
            <button type="button" id="btn-app-demo-login" class="btn-secondary">Quick Demo Login (Elena · Platinum)</button>
            <a href="landing.html" class="btn-secondary" style="text-align:center;text-decoration:none;">Go to Landing Page / Sign Up</a>
          </form>
        `;
        $('#btn-app-demo-login', body).addEventListener('click', () => {
          auth.loginCustomer({ email: 'elena@cloudscale.io', provider: 'demo' });
          if (window.SocialPulseAuth && window.SocialPulseAuth.detectGeoCurrency) {
            window.SocialPulseAuth.detectGeoCurrency().then(() => renderSidebarUserCard());
          }
          renderSidebarUserCard();
          modal.setAttribute('hidden', '');
          modal.style.display = 'none';
          showToast('Signed in as Elena Vance (Platinum)', 'success');
        });
        $('#app-cust-login-form', body).addEventListener('submit', (e) => {
          e.preventDefault();
          const res = auth.loginCustomer({
            email: $('#app-login-email', body).value.trim(),
            password: $('#app-login-pwd', body).value,
            provider: 'email'
          });
          if (!res.ok) {
            const err = $('#app-login-err', body);
            err.style.display = 'block';
            err.textContent = res.error;
            return;
          }
          if (window.SocialPulseAuth && window.SocialPulseAuth.detectGeoCurrency) {
            window.SocialPulseAuth.detectGeoCurrency().then(() => renderSidebarUserCard());
          }
          renderSidebarUserCard();
          modal.setAttribute('hidden', '');
          modal.style.display = 'none';
          showToast(`Welcome back, ${res.session.name}!`, 'success');
        });
      }
      modal.removeAttribute('hidden');
      modal.style.display = 'flex';
      if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
    };

    if (window.SocialPulseAuth && window.SocialPulseAuth.detectGeoCurrency) {
      window.SocialPulseAuth.detectGeoCurrency().then(() => renderSidebarUserCard());
    }
    renderSidebarUserCard();
    const closeCustAuth = $('#close-cust-auth-modal');
    if (closeCustAuth) {
      closeCustAuth.addEventListener('click', () => {
        const m = $('#customer-auth-modal');
        if (m) { m.setAttribute('hidden', ''); m.style.display = 'none'; }
      });
    }
    if ($('#btn-open-upgrade-plan')) {
      $('#btn-open-upgrade-plan').addEventListener('click', () => openCustomerAuthOrUpgradeModal('upgrade'));
    }
    if ($('#btn-customer-logout')) {
      $('#btn-customer-logout').addEventListener('click', () => {
        if (window.SocialPulseAuth) window.SocialPulseAuth.logoutCustomer();
        window.location.href = 'landing.html';
      });
    }
    const urlParams = new URLSearchParams(window.location.search);
    if (window.SocialPulseAuth && !window.SocialPulseAuth.getCustomerSession() && urlParams.get('demo') !== '1') {
      openCustomerAuthOrUpgradeModal('login');
    }

    // 7. Register all event listeners
    initEventListeners();

    // 7B. Render Connected Accounts in sidebar
    renderConnectedAccountsList();

    // 7B-2. Real integrations (Bluesky, Meta): load connection, scheduled-post status and stats,
    // then refresh every minute while the tab is visible.
    // If the server has ended this session (signed out elsewhere, suspended or closed account),
    // leave the workspace instead of showing an app where every action fails.
    async function checkServerSession() {
      try {
        const res = await fetch('/api/public/me', { credentials: 'same-origin', cache: 'no-store' });
        if (res.ok) return;
        const data = await res.json().catch(() => ({}));
        if (data.code === 'session_expired' || data.code === 'account_inactive') {
          if (window.SocialPulseAuth) window.SocialPulseAuth.logoutCustomer();
          window.location.href = `/landing.html?oauth_error=${data.code === 'account_inactive' ? 'suspended' : 'session_expired'}`;
        }
      } catch { /* offline: try again next time */ }
    }
    checkServerSession();
    syncBluesky();
    handleMetaReturnParams();
    syncMeta();
    handleSocialReturnParams();
    syncSocial();
    setInterval(() => { if (!document.hidden) { checkServerSession(); syncBluesky(); syncMeta(); syncSocial(); } }, 60_000);

    // TikTok / YouTube visibility picker in the Connected Accounts list
    document.addEventListener('change', (e) => {
      const sel = e.target.closest && e.target.closest('.social-privacy-select');
      if (!sel) return;
      const platform = sel.getAttribute('data-social-platform');
      socialApi(`/${platform}/settings`, { method: 'POST', body: JSON.stringify({ privacy: sel.value }) })
        .then(({ account }) => {
          state.social.accounts[platform] = account;
          renderConnectedAccountsList();
          showToast(`${socialName(platform)} visibility updated.`, 'success');
        })
        .catch(err => showToast(err.message, 'error'));
    });

    // Facebook Page / Instagram account picker in the Connected Accounts list
    document.addEventListener('change', (e) => {
      const sel = e.target.closest && e.target.closest('.meta-target-select');
      if (!sel) return;
      const body = sel.getAttribute('data-meta-target') === 'ig' ? { igPageId: sel.value } : { pageId: sel.value };
      metaApi('/select', { method: 'POST', body: JSON.stringify(body) })
        .then(({ account }) => {
          state.meta.account = account;
          state.connectedAccounts = (state.connectedAccounts || []).filter(a => !META_PLATFORMS.includes(a.platform));
          persistConnectedAccounts();
          return syncMeta({ quiet: false });
        })
        .then(() => showToast('Posting target updated.', 'success'))
        .catch(err => showToast(err.message, 'error'));
    });

    // 7C. Initialize Collapsible Sidebar Sections from saved state
    initSidebarSections();

    // 7D. Pre-populate calendar with platform content (silent sync)
    syncCalendarContents(false);

    // 7E. Initialize Content Intelligence tabs & studios
    initContentIntelTabs();

    // 8. Render default landing view (Dashboard)
    navigateTo('dashboard');

    // 9. Initialize Lucide icons
    if (window.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }

    console.info(`[SocialPulse] Ready. Loaded ${state.dailyData.length} daily metric records, ${state.posts.length} posts across 5 platforms.`);
  });

  // Expose public API for console debugging and testing
  window.SocialPulse = {
    state,
    PLATFORMS,
    navigateTo,
    openComposeModal,
    closeComposeModal,
    openConnectAccountModal,
    closeConnectAccountModal,
    disconnectSocialAccount,
    renderConnectedAccountsList,
    initSidebarSections,
    toggleSidebarSection,
    applyTheme,
    openKpiBreakdownModal,
    closeKpiBreakdownModal,
    showToast,
    calculateBestTimes,
    analyzeBrandProfile,
    generateSuggestions,
    generateVideoScript,
    renderScriptStudio,
    generateAlgorithmicCaptions,
    renderAlgorithmicCaptions,
    switchContentIntelTab,
    initContentIntelTabs,
    syncCalendarContents,
    renderRssFeed,
    handleAddRssFeed
  };

})();
