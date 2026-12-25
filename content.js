/* Everything the site says lives here. Edit this file, save, refresh. */
window.CONTENT = {
  name: 'Ankur Giri',
  role: 'Associate product manager',
  tagline: 'I find where a process breaks, then ship the fix.',
  intro: 'I ship fintech product journeys, dig through the data behind them, and automate the slow parts of the job. This is my room. Click anything that glows.',
  email: 'ankurgiri76555@gmail.com',
  linkedin: 'https://linkedin.com/in/ankur-giri',
  github: 'https://github.com/20ankur07',
  resume: 'resume/Ankur-Giri-Resume-web.pdf',

  /* The first song starts when someone opens the music. id is the number after "i=" in the song's
     Apple Music link; preview and art come from https://itunes.apple.com/lookup?id=THAT_NUMBER */
  songs: [
    { id: 1842957386, title: 'Loser', artist: 'Tame Impala', link: 'https://music.apple.com/in/album/loser/1842957385?i=1842957386',
      preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4c/fd/bc/4cfdbc05-8385-dcca-13d7-c15b0b81d644/mzaf_343675252092765252.plus.aac.p.m4a',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/57/6f/a2/576fa272-91c5-658d-9d05-88d9787c0f1d/196873662978.jpg/300x300bb.jpg' },
    { id: 1738257931, title: 'Earrings', artist: 'Malcolm Todd', link: 'https://music.apple.com/in/album/earrings/1738257523?i=1738257931',
      preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d4/97/06/d4970622-b87b-9af3-b375-21af92396852/mzaf_1443470814230920096.plus.aac.p.m4a',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/d0/06/1f/d0061f04-bcae-f9a1-8126-830c04fa32db/196871971188.jpg/300x300bb.jpg' },
    { id: 1811213884, title: 'We On Go', artist: 'BIA', link: 'https://music.apple.com/in/album/we-on-go/1811213882?i=1811213884',
      preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/5a/db/da/5adbdad7-e3fb-8cf4-8ebc-22287e63fe98/mzaf_15694245522362884266.plus.aac.p.m4a',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/5f/bf/e8/5fbfe875-27cf-4f4d-0478-d824db66f843/196872918403.jpg/300x300bb.jpg' },
    { id: 1877803360, title: 'Self Aware', artist: 'Temper City', link: 'https://music.apple.com/in/album/self-aware/1877803357?i=1877803360',
      preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/48/89/4d/48894def-36b6-0085-9184-b28a200cf47a/mzaf_6109765307626823795.plus.aac.p.m4a',
      art: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/ba/63/6e/ba636e4b-5c9a-e89c-87d3-1a9ab7773644/1084252.jpg/300x300bb.jpg' }
    // for the built-in lo-fi beat, add: { id: 'beat', beat: true, title: 'After hours beat', artist: 'Made live in your browser' }
  ],

  /* The whole playlist: the src="..." address from Apple Music > Share > Copy Embed Code */
  appleMusicEmbed: 'https://embed.music.apple.com/in/playlist/favourite-songs/pl.u-9DU1vZ17Ke',

  /* Clicking a film plays its card on the cinema screen. Lines are my own, not quotes. */
  films: [
    { name: 'Good Will Hunting', bg: '#1d3a2f', fg: '#f3f1e4', line: 'Some problems wait on the board for someone to pick up the chalk' },
    { name: 'The Pursuit of Happyness', bg: '#efc14a', fg: '#1c1512', line: 'Keep showing up. Then show up again.' },
    { name: 'Marvel movies', bg: '#a92f2f', fg: '#fff3d6', line: 'Ankur Giri will return in your next sprint' }
  ],

  /* big + label are drawn on the 3D monitor when a case is open */
  cases: [
    {
      id: 'pitchdeck', group: 'AI automation tools', demo: 'deck', title: 'Pitch deck evaluation',
      where: 'Inflection Point Ventures', big: '7', label: 'parameters checked before anyone opens the deck',
      problem: 'Pitch decks kept reaching the evaluation team incomplete, with gaps in areas such as financials or founder details. Reviewers lost time finding what was missing and chasing it.',
      did: 'Designed and built an AI screening workflow with Claude. I wrote the rulebook it follows: 7 parameters, broken into specific scored fields. It picks up new decks from Dropbox four times a day and scores each one. A deck moves to the team only when all 7 parameters reach their pass mark. For the rest, the founder automatically gets an email listing what to add. A dashboard tracks it all.',
      result: 'Reviewers start with decks that are ready to evaluate, and founders learn what is missing without anyone on the team writing to them.'
    },
    {
      id: 'audit', group: 'AI automation tools', demo: 'audit', title: 'Contribution agreement audit',
      where: 'Inflection Point Ventures', big: '4,200+', label: 'CRM mismatches found across 2,600+ agreements',
      problem: 'Investor records in Salesforce had to match the signed contribution agreements (CAs) and their addendums. Checking them field by field was slow, manual work.',
      did: 'Connected Claude to Dropbox and Salesforce and defined the rulebook for what counts as a match. The workflow collects documents for three funds, reads each CA and addendum, and compares them with the matching CRM entry. A dashboard shows every mismatch.',
      result: '2,600+ agreements audited so far, out of 3,500+ in scope, and 4,200+ mismatched fields surfaced. The team now has a clear list and is working through the corrections.'
    },
    {
      id: 'commitments', group: 'Product work', title: 'Investor commitments, moved into the app',
      where: 'Inflection Point Ventures', big: '83%', label: 'of commitments now come through the app',
      problem: 'Investor commitments were collected through Google Forms, so every one needed manual follow-up and handling by the team.',
      did: 'Drove the design of a native in-app commitment journey and ran UAT end to end.',
      result: 'Live in the app, handling INR 15.5+ Cr across 548 transactions, up 149% year on year.'
    },
    {
      id: 'referrals', group: 'Product work', title: 'Fixing a referral funnel nobody finished',
      where: 'Inflection Point Ventures', big: '421', label: 'referral prospects generated',
      problem: 'Members entered the referral journey but did not act. An SQL funnel from entry to share to prospect to paid showed an 87% drop-off.',
      did: 'Launched referral nudges and a membership-extension referral journey.',
      result: '421 prospects, converting from prospect to paid at 18%.'
    },
    {
      id: 'portal', group: 'Product work', title: 'One view of every member',
      where: 'Inflection Point Ventures', big: '17%', label: 'faster team turnaround',
      problem: 'Relationship managers pieced together profiles, portfolios, points and referrals through manual lookups and screenshots.',
      did: 'Owned the workstream end to end: a read-only, CRM-integrated web portal that reuses the existing app APIs instead of building new ones.',
      result: 'Member data in one unified view, with team turnaround time down 17%.'
    },
    {
      id: 'analytics', group: 'Product work', title: 'What 114K investor journeys revealed',
      where: 'SQL, Python, Excel', big: '3x', label: 'conversion when 5+ startups are viewed',
      problem: 'The app had plenty of events and few answers about engagement, retention, feature adoption and conversion.',
      did: 'Analysed 390K+ events across 114K+ journeys and 5.5K members, segmented by how many startups people viewed, and audited tracking quality.',
      result: 'Journeys with 5+ startups viewed reached the commitment link at 2.1%, against 0.6% for single-view journeys. I recommended in-app commitment prompts and similar-startup suggestions. The audit also found 131K orphan clicks in 2025.'
    },
    {
      id: 'copilot', group: 'Exploring', title: 'PM Copilot',
      where: 'Open-source project I forked', big: 'FORK', label: 'an open-source PRD and roadmap generator',
      summary: 'An open-source tool I forked on GitHub. It turns raw user feedback into a RICE-prioritised backlog, a three-horizon roadmap and a draft PRD, with a critic loop that flags missing success metrics and weak acceptance criteria.'
    }
  ],

  /* Each skill is a pair of plates on the barbell */
  skills: [
    { name: 'Product craft', kg: 25, color: '#e2564a', proof: 'BRDs, PRDs, user journeys and acceptance criteria, taken from definition through release.' },
    { name: 'SQL and analytics', kg: 20, color: '#3f7fd0', proof: '390K+ app events analysed. Also Mixpanel, Looker, Power BI and funnel analysis.' },
    { name: 'Automation and AI', kg: 20, color: '#efc14a', proof: 'Two Claude-powered workflows built for my team, connected to Dropbox and Salesforce and run on rulebooks I wrote. Also prompting and AI evaluation.' },
    { name: 'UAT and release', kg: 15, color: '#4fa36c', proof: '900+ UAT scenarios run across app and CRM workflows.' },
    { name: 'Full-stack code', kg: 15, color: '#f2ede2', proof: 'JavaScript, Python, C++, React, Next.js, Node and MongoDB. 300+ LeetCode problems.' },
    { name: 'Working with teams', kg: 10, color: '#8d6bb8', proof: 'Coordinates Engineering, Design and Operations. Jira, Confluence, Figma and Salesforce.' }
  ],

  /* Ship or cut: ship = the right answer, why = shown after the visitor picks */
  board: [
    { card: 'Replace the Google Form for investor commitments with a native in-app journey', ship: true, why: 'Shipped. 83% of commitments now come through the app.' },
    { card: 'Give the Leaderboard a bigger slot on the home screen', ship: false, why: 'Cut for now. It had zero tracked activity after April 2025, so check the tracking and the demand first.' },
    { card: 'Nudge members who open the referral journey and stop', ship: true, why: 'Shipped. The funnel showed an 87% drop-off, and the referral work brought in 421 prospects.' },
    { card: 'Send every pitch deck straight to the review team, complete or not', ship: false, why: 'Cut. My screening tool checks each deck on 7 parameters first and emails the founder about anything missing.' },
    { card: 'Suggest similar startups while someone is browsing', ship: true, why: 'Ship. Journeys with 5+ startups viewed converted at 3x the rate of single-view ones. That is a correlation, so I would test it.' }
  ],

  /* Prepared answers. words = what triggers each one */
  answers: [
    { q: 'Why product management?', words: 'why product pm career switch engineer motivation', a: 'I like finding the problem more than I like any one tool for solving it. I studied computer science, so I can build. Product lets me decide what is worth building, then help get it out of the door.' },
    { q: 'What is your biggest result?', words: 'biggest best result impact achievement proud metric number', a: 'Moving investor commitments out of Google Forms and into the app. It has handled INR 15.5+ Cr across 548 transactions, and 83% of commitments now come through it.' },
    { q: 'What have you built with AI?', words: 'ai llm built copilot tool automation pitch deck audit claude model', a: 'Two Claude-powered workflows for my team, each following a rulebook I wrote. One screens pitch decks on 7 parameters, four times a day, and emails founders about anything missing. The other compares signed contribution agreements with Salesforce: 2,600+ audited so far, 4,200+ mismatched fields found.' },
    { q: 'How technical are you?', words: 'technical code coding engineer developer sql python stack skills', a: 'B.Tech in Computer Science, 8.71 CGPA. I write SQL and Python for analysis, and I have worked in React as a developer intern, where I cut page load time by 20%.' },
    { q: 'What roles are you looking for?', words: 'role roles job hire hiring looking open available apm position', a: 'AI product manager, technical product manager and associate product manager roles.' },
    { q: 'What do you do outside work?', words: 'outside hobby hobbies gym workout movie movies film music fun free time car cars drive driving porsche 911 travel travelling mountain mountains trek', a: 'I like travelling and the mountains, I love cars (the dream is a Porsche 911 Turbo S), I work out, I keep music on and I watch films: Good Will Hunting, The Pursuit of Happyness and anything Marvel. Most of that is somewhere in this room.' },
    { q: 'How do I reach you?', words: 'contact email reach call linkedin talk hello hi message', a: 'Email ankurgiri76555@gmail.com or find me on LinkedIn. Both are under Contact at the top.' }
  ],

  /* Captions for the scroll film. big + label also appear on the 3D monitor. */
  film: {
    work: [
      { big: '87%', label: 'drop-off in the referral funnel', text: 'Members opened the referral journey and stopped. SQL showed me an 87% drop-off.' },
      { big: '421', label: 'referral prospects generated', text: 'Nudges and a membership-extension referral journey brought in 421 prospects, and 18% went on to pay.' },
      { big: '83%', label: 'of commitments now come through the app', text: 'Investor commitments lived in Google Forms. Now 83% of them come through the app.' }
    ],
    ai: [
      'Signed agreements and addendums sat in Dropbox, spread across three funds.',
      'I connected Claude to Dropbox and Salesforce, and wrote the rulebook for what counts as a match.',
      '4,200+ mismatched fields found across 2,600+ agreements so far. The team is now correcting them.'
    ]
  },

  /* Put new pictures in the photos folder and list them here */
  travel: {
    title: 'Out of office',
    text: 'I like travelling, and I like mountains. Ideally both at once.',
    photos: [
      { file: 'valley.jpg', w: 700, h: 752, alt: 'Ankur in a white polo and sunglasses, sitting on a stone wall above a green mountain valley' },
      { file: 'temple.jpg', w: 378, h: 540, alt: 'Ankur in a tan jacket and knitted headband in front of a stone temple under a cloudy sky' }
    ]
  },

  /* The five stops on the test drive, in order */
  stops: [
    { when: '2022', title: 'Computer science', text: 'Started a B.Tech at Maharaja Surajmal Institute of Technology, New Delhi.' },
    { when: '2024', title: 'First internship', text: 'Software developer intern at Clumoss. Made a legacy React app load 20% faster.' },
    { when: 'January 2026', title: 'Into product', text: 'Joined Inflection Point Ventures as a product management intern.' },
    { when: '2026', title: 'Full-time offer', text: 'Earned it within six months and became an associate product manager.' },
    { when: 'Now', title: 'AI workflows', text: '2,600+ agreements audited and pitch decks screened four times a day.' }
  ],

  about: {    text: 'Computer science engineer turned product manager. I joined Inflection Point Ventures as a product intern in January 2026 and earned a full-time offer within six months.',
    items: [
      ['Associate Product Manager', 'Inflection Point Ventures, Gurugram. Jan 2026 to present, starting as an intern. Also built the Accreditation Consent journey across app and web, capturing 313 member consents.'],
      ['Software Developer Intern', 'Clumoss, remote. May to Jun 2024. Refactored a legacy React codebase: 10% fewer runtime errors, 20% faster page loads.'],
      ['Winner, SpaceHack Ideathon', 'IIIT Delhi. Led a cross-functional team from problem framing to final presentation.'],
      ['Hackathon mentor', 'Inter-college hackathons. Finalist in multiple coding competitions.'],
      ['B.Tech, Computer Science', 'Maharaja Surajmal Institute of Technology, New Delhi. 2022 to 2026. CGPA 8.71.']
    ]
  }
};
