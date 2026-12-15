// The Teenagers' Lens — all briefings live here. Newest first.
// Add a new briefing by copying one block below and pasting it at the TOP of the list.
// Each issue: headline, fact (verified, 1 line), why ("Why it matters" — neutral, 1 line), sources (2+ outlets).
window.BRIEFINGS = [
  {
    date: "2026-12-15",
    title: "G20 Ceasefire Push, Gansu Earthquake, Serbia Blast Fallout, Global Tech Outages & AI at the G20",
    issues: [
      {
        topic: "Diplomacy",
        image: "briefing-20261215-1.jpg",
        imageCaption: "Doral Golf Resort in Miami, Florida (file photo) · Cfmyers / CC0",
        headline: "G20 Leaders Press Putin as Trump Announces a Christmas Ceasefire in Ukraine",
        bullets: [
          "President Trump announced a ceasefire in Ukraine for Dec 24–26, adding to earlier truces for Dec 31–Jan 2 and Jan 6–8.",
          "Vladimir Putin addressed the Miami summit by video link, saying Russia's action was “not an invasion” and that it was ready to work towards a settlement.",
          "UK Prime Minister Andy Burnham and Australia's Anthony Albanese called on Putin to end the war, with Albanese saying any truce should be permanent."
        ],
        fact: "At the G20 summit in Miami on Dec 14, Trump announced a Dec 24–26 Christmas ceasefire in Ukraine while Putin, speaking by video link, rejected the word “invasion” and other leaders urged him to end the war.",
        why: "Short truces can pause the fighting, but leaders such as Albanese argue only a permanent end counts, while Putin's remarks questioning Ukraine's government show how far apart the two sides remain.",
        story: [
          "On the first day of the two-day G20 summit at Trump National Doral Miami, U.S. President Donald Trump said a new ceasefire in Ukraine had been agreed for December 24 to 26, which he called “the more traditional Christmas”. It follows earlier announced truces for December 31 to January 2 and January 6 to 8. Trump said he believes both Russia and Ukraine “want to make a deal”.",
          "Russian President Vladimir Putin, who did not travel to Miami, addressed the leaders by video link. According to the BBC, he argued that Russia's actions in Ukraine were “not an invasion of Russian troops” but about the right to self-determination, questioned the legitimacy of Ukraine's government, and said Russia was “ready to work towards settling the Ukrainian conflict”. He also criticised Western sanctions.",
          "Before he spoke, UK Prime Minister Andy Burnham condemned the “illegal invasion” of Ukraine, and Australian Prime Minister Anthony Albanese told the summit he welcomed the temporary truce but that “we want this to be permanent”."
        ],
        sources: [
          { name: "BBC News", url: "https://www.bbc.co.uk/news/articles/cwe9kepe14mdo" },
          { name: "The Guardian", url: "https://www.theguardian.com/australia-news/2026/dec/15/it-needs-to-end-now-albanese-joins-chorus-of-g20-leaders-demanding-putin-stop-ukraine-war" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/news/liveblog/2026/12/14/live-trump-hosts-world-leaders-near-miami-for-g20-summit" }
        ]
      },
      {
        topic: "Disaster",
        image: "briefing-20261215-2.jpg",
        imageCaption: "Daxue Mountain in Subei, Gansu, China (file photo) · Windmemories / CC BY-SA 4.0",
        headline: "Earthquake in Northwest China Kills More Than 60 as Rescuers Race Through the Cold",
        bullets: [
          "A shallow earthquake struck rural Gansu province early on Dec 14, killing at least 61 people according to Al Jazeera and the BBC, and at least 62 according to the Guardian.",
          "More than 6,300 houses were damaged or destroyed, and dozens of people were trapped under rubble in freezing weather.",
          "Chinese President Xi Jinping, who was in Miami for the G20, ordered all-out rescue efforts."
        ],
        fact: "An earthquake in Gansu province, China, on Dec 14, 2026 killed at least 61 people (62 in the Guardian's count, including two in neighbouring Ningxia) and damaged more than 6,300 houses.",
        why: "Cold weather and damaged rural homes make rescue harder, and reports still differ on the exact magnitude, so early numbers may change.",
        story: [
          "A strong earthquake hit a rural, hilly area of Gansu province in north-west China at 5:13 a.m. local time on Monday, December 14, toppling houses in snowy weather. The Guardian reported at least 62 deaths, 60 in Gansu and two in the neighbouring Ningxia region, with 116 injured in Gansu. Al Jazeera and the BBC reported at least 61 deaths.",
          "Reports give different magnitudes: the U.S. Geological Survey put it at 5.4 at a depth of 10 km, while Al Jazeera reported 5.8. Xinhua said more than 6,300 houses were damaged and more than 1,000 rescue and medical personnel were deployed. Dozens of people were trapped under rubble, with temperatures around -3°C at midday, Al Jazeera reported.",
          "Xi Jinping, who was attending the G20 in Miami, instructed rescuers to carry out search and rescue thoroughly, state broadcaster CCTV said. Al Jazeera's explainer noted that the Gansu region is particularly vulnerable to earthquakes."
        ],
        sources: [
          { name: "The Guardian", url: "https://www.theguardian.com/world/2026/dec/14/china-earthquake-kills-gansu-rescuers-race-to-find-survivors-in-sub-zero-temperatures" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/news/2026/12/14/china-earthquake-kills-at-least-61-why-gansu-region-is-so-vulnerable" },
          { name: "BBC News", url: "https://www.bbc.com/news/live/cq0l3r6kw1kwt" }
        ]
      },
      {
        topic: "Europe",
        image: "briefing-20261215-3.jpg",
        imageCaption: "Belgrade, Serbia, at night (file photo) · Jorge Franganillo / CC BY 4.0",
        headline: "Serbia Searches for Answers After Deadly Explosives Factory Blasts",
        bullets: [
          "A series of explosions at the Prva Iskra explosives plant in Barič, near Belgrade, killed at least 14 people and injured more than 1,700, the Guardian reported.",
          "Nearly 6,000 residents were evacuated, and Serbia is holding three days of national mourning.",
          "The cause is still unknown, and the acting president has urged people not to spread disinformation."
        ],
        fact: "Blasts at the Prva Iskra explosives complex in Barič, near Belgrade, on Dec 12 killed at least 14 people, injured more than 1,700 and forced nearly 6,000 people to evacuate; the cause has not been confirmed.",
        why: "Investigators say it is too early to tell whether this was an accident, human error or sabotage, and a lack of official detail has let rumours spread in a country in the middle of a political transition.",
        story: [
          "Before dawn on Saturday, December 12, a series of blasts hit the Prva Iskra explosives manufacturing complex in Barič, a suburb south-west of Belgrade. The explosions tore roofs, windows and doors off hundreds of buildings and damaged homes kilometres away, according to the Guardian and Al Jazeera.",
          "By Monday, police had sealed off the plant and began escorting some residents back to collect documents and belongings, warning them to wear masks because of dust and asbestos particles. Serbia declared three days of national mourning. An interior ministry official said the situation was “under control”, although smaller detonations had earlier kept investigators away.",
          "No cause has been confirmed. The BBC reports that the lack of answers has fuelled rumours, including sabotage, in a country where a new government has not yet taken office. Acting president Aleksandar Čupić has urged people not to spread disinformation."
        ],
        sources: [
          { name: "BBC News", url: "https://www.bbc.co.uk/news/articles/cm702ly4n49eo" },
          { name: "The Guardian", url: "https://www.theguardian.com/world/2026/dec/14/serbia-explosives-factory-baric-blasts-residents-return" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/news/2026/12/13/sheer-luck-were-still-alive-serbia-blast-survivors-recall-shock-horror" }
        ]
      },
      {
        topic: "Technology",
        image: "briefing-20261215-4.jpg",
        imageCaption: "Meta Platforms headquarters, Menlo Park, California (file photo) · LPS.1 / CC0",
        headline: "Back-to-Back Tech Outages Hit Instagram, WhatsApp and Hundreds of Flights in India",
        bullets: [
          "Instagram, Facebook, WhatsApp and Meta's AI tool Muse went down for tens of thousands of users on Dec 14. Meta said it was a technical issue, not a cyberattack.",
          "A Microsoft Azure outage forced India's IndiGo airline to cancel hundreds of flights (287 according to the Guardian).",
          "Microsoft said it restored Azure and was still investigating a separate disruption to its 365 services in Europe."
        ],
        fact: "On Dec 14, 2026, Meta's apps suffered a widespread outage that the company blamed on an internal technical issue, and a Microsoft Azure outage led IndiGo to cancel 287 flights, about 12% of its schedule.",
        why: "As schools, airlines and banks depend on a few cloud providers, one failure can ripple widely, and Meta said its own outage was a technical issue, not a cyberattack.",
        story: [
          "Meta's network was restored on Monday after a widespread outage left users struggling to access Instagram, Facebook, WhatsApp and its AI agent tool Muse. Meta's communications chief Andy Stone said “a technical issue in an internal system” caused it and that it was not a cyberattack. Downdetector received more than 30,000 reports from Instagram users at the peak, according to Al Jazeera.",
          "Separately, an outage on Microsoft's Azure cloud platform in India forced IndiGo, India's largest airline, to cancel 287 flights, about 12% of its 2,253 scheduled flights, the Guardian reported, citing India's civil aviation ministry. The BBC reported more than 200 cancellations. IndiGo's passenger check-in systems run on Azure.",
          "Microsoft said Azure services were restored, and that it was investigating “network-level issues” affecting Microsoft 365 services, including Word, Teams and Outlook, in Europe."
        ],
        sources: [
          { name: "Al Jazeera", url: "https://www.aljazeera.com/economy/2026/12/14/instagram-facebook-whatsapp-restored-after-a-widespread-outage-hit-users" },
          { name: "The Guardian", url: "https://www.theguardian.com/technology/2026/dec/14/microsoft-outages-cancel-india-flights-disrupt-europe-services" },
          { name: "BBC News", url: "https://www.bbc.com/news/articles/cmlyd4k9gk25o" }
        ]
      },
      {
        topic: "AI",
        image: "hero-skyline.jpg",
        imageCaption: "Symbolic city skyline (placeholder image)",
        headline: "AI Takes a Seat at the G20 as Anthropic's Chief Says Nobody Fully Knows How Models Work",
        bullets: [
          "Leaders of Australia, Canada, Germany and Mexico met the heads of OpenAI, Anthropic and Google on Dec 13 to ask for help against AI-boosted cyber-attacks.",
          "Anthropic CEO Dario Amodei told CBS's 60 Minutes that “we don't know how they work”, comparing AI to “growing a plant” rather than designing a bridge.",
          "Amodei said the chance of AI wiping out humanity is “much lower” than 10%, and that he does not think any Anthropic model is too dangerous to release."
        ],
        fact: "Ahead of the G20, leaders pressed AI company heads such as Sam Altman, Dario Amodei and Sundar Pichai to help stop AI-driven cyber-attacks, and Amodei said on 60 Minutes that AI firms do not fully know how their models work.",
        why: "Supporters of fast AI development stress its benefits and the companies' safety efforts, while critics and some leaders say governments must keep humans in control before the technology outruns anyone's understanding.",
        story: [
          "On Sunday, December 13, the leaders of Australia, Canada, Germany and Mexico met top tech executives, including OpenAI's Sam Altman, Anthropic's Dario Amodei and Google's Sundar Pichai, in Miami. Australian Prime Minister Anthony Albanese, whose country has faced at least 20 cyber-attacks on major businesses and a government department in a week, told them AI companies must “be a solution, not an accelerant” to global hacking, and that “humans must remain in control”.",
          "In an interview broadcast on CBS's 60 Minutes, Amodei said AI models learn “in this self-organising way, we don't know how they work”, adding that it is “a little bit more like growing a plant than it is like designing a bridge”, the BBC reported. He said the risk of AI ending humanity is “much lower” than the 10% figure an Anthropic researcher cited earlier in the year, and that he doesn't think probabilities are the right way to think about it.",
          "The Guardian reported that the unchecked rise of AI was expected to dominate the G20 agenda, with Deloitte projecting nearly 60,000 fewer jobs in Australia over five years as AI replaces white-collar clerical work. Al Jazeera also carried Finland's president warning of an “AI catastrophe” in a video from the summit."
        ],
        sources: [
          { name: "The Guardian", url: "https://www.theguardian.com/us-news/2026/dec/13/ai-leaders-g20-meeting-miami-cyberattacks" },
          { name: "BBC News", url: "https://www.bbc.com/news/articles/cr0qjxl5dkwdo" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/video/newsfeed/2026/12/14/finnish-president-warns-of-ai-catastrophe-at-g20" }
        ]
      }
    ]
  },
  {
    date: "2026-12-14",
    title: "Miami G20 Summit, Gaza Press Appeal, Bondi Remembrance, Black Hole Pair & Ancient Wallabies",
    issues: [
      {
        topic: "Diplomacy",
        image: "briefing-20261214-1.jpg",
        imageCaption: "Doral Golf Resort in Miami, Florida (file photo) · Cfmyers / CC0",
        headline: "21st G20 Leaders' Summit Opens in Miami as Trump, Xi Face Fragile Trade Truce",
        bullets: [
          "The U.S. is hosting the G20 Leaders' Summit on Dec 14–15 at Trump National Doral Miami for the first time in 17 years.",
          "President Donald Trump and Chinese President Xi Jinping are set for talks ahead of a January 2027 trade truce deadline.",
          "Russian President Vladimir Putin is joining via video link, while AI safety, trade, and Ukraine dominate discussions."
        ],
        fact: "U.S. President Donald Trump is hosting the G20 Leaders' Summit on Dec 14–15, 2026, in Miami—the first U.S.-hosted G20 in 17 years—as Trump and Xi Jinping navigate a fragile trade truce expiring in January 2027.",
        why: "Narrowing the summit to trade and economic talks could ease supply-chain friction, while critics warn sidelining climate agendas and hosting at a private resort raise global and ethical concerns.",
        story: [
          "World leaders gathered in Florida on December 14–15 for the 21st G20 Leaders' Summit, hosted by U.S. President Donald Trump at Trump National Doral Miami. It marks the first time the United States has hosted the annual economic forum in 17 years.",
          "Chinese President Xi Jinping arrived with a senior delegation ahead of private bilateral talks with Trump centered on stabilizing a fragile U.S.–China trade truce set to expire in January 2027. Broader discussions are expected to touch on global economic growth, artificial intelligence safety risks, and the ongoing conflict in Ukraine, with Russian President Vladimir Putin participating virtually rather than in person.",
          "Supporters say returning the G20 to core economic and trade priorities helps major powers manage tariff risks directly. Critics argue that scaling back climate and social agendas weakens multilateral cooperation, and note domestic scrutiny over hosting an international summit at the president's private golf resort despite White House assurances that it is operated at cost."
        ],
        sources: [
          { name: "CNN", url: "https://www.cnn.com/2026/12/13/politics/trump-g20-leaders-host-doral" },
          { name: "PBS NewsHour", url: "https://www.pbs.org/newshour/world/latest-trump-xi-meeting-comes-as-nvidia-fallout-leaves-a-rockier-path-for-u-s-china-relations" },
          { name: "CBS News", url: "https://www.cbsnews.com/news/trump-g20-summit-doral-xi-jinping-vladimir-putin/" }
        ]
      },
      {
        topic: "World",
        image: "hero-skyline.jpg",
        imageCaption: "Symbolic city skyline (placeholder image)",
        headline: "Foreign Press Association Urges Israel's New PM to Restore Gaza Media Access",
        bullets: [
          "Following Gadi Eisenkot's swearing-in as Israel's prime minister, the FPA issued a renewed appeal on Dec 13.",
          "Independent foreign journalists have been barred from entering Gaza for more than three years (over 1,160 days).",
          "Israeli officials have historically cited security risks while allowing only rare, military-escorted visits."
        ],
        fact: "On Dec 13, 2026, the Foreign Press Association urged newly sworn-in Israeli Prime Minister Gadi Eisenkot to lift a more-than-three-year ban on independent foreign media access to Gaza.",
        why: "International newsrooms view unescorted reporting as vital for accountability and relieving local Palestinian journalists, while Israeli authorities point to ongoing security risks on the ground.",
        story: [
          "After Gadi Eisenkot took office as Israel's new prime minister, the Foreign Press Association (FPA)—representing international journalists working in Israel and the Palestinian territories—renewed its public appeal on December 13 to reopen Gaza to independent foreign reporting.",
          "The association noted that international correspondents have largely been barred from entering Gaza independently for over 1,160 days since October 2023. Despite a ceasefire taking effect in October 2025, authorities have continued restricting access to occasional, tightly controlled military-escorted visits.",
          "Press freedom advocates and major global news organizations argue that independent verification is indispensable in conflict zones and eases the intense danger shouldered solely by local Palestinian reporters. Israeli officials have maintained that persistent security threats justify strict limits on entry."
        ],
        sources: [
          { name: "The Times of Israel", url: "https://www.timesofisrael.com/israels-foreign-press-association-urges-eisenkot-to-restore-gaza-access/" },
          { name: "Arab News", url: "https://www.arabnews.com/middle-east/eisenkot-urged-to-restore-gaza-access-to-foreign-journalists-3016347" },
          { name: "CNN", url: "https://edition.cnn.com/2026/12/13/middleeast/israel-foreign-minister-gaza-intl" }
        ]
      },
      {
        topic: "Society",
        image: "briefing-20261214-3.jpg",
        imageCaption: "Bondi Beach, Sydney (file photo) · Ank Kumar / CC BY-SA 4.0",
        headline: "Australia Marks One Year Since Bondi Beach Hanukkah Attack",
        bullets: [
          "Flags flew at half-mast across Australia on Dec 14 ahead of a nationwide minute of silence at 6:42 p.m. local time.",
          "Communities gathered at Bondi Beach and an official memorial was scheduled at the Sydney Opera House.",
          "The Dec 2025 shooting killed 15 people initially, with a 16th victim later dying from related complications."
        ],
        fact: "Australia lowered flags to half-mast and held nationwide tributes on Dec 14, 2026, marking one year since the Bondi Beach Hanukkah mass shooting that claimed 16 lives in total.",
        why: "Beyond honoring victims and standing against antisemitism, the anniversary highlights ongoing debates over how nations sustain long-term social cohesion and prevent violent extremism.",
        story: [
          "Crowds, survivors, lifesavers, and civic leaders gathered along Sydney's Bondi Beach on December 14 to mark one year since a deadly mass shooting targeted a Hanukkah celebration. Flags flew at half-mast nationwide ahead of a coordinated minute of silence at 6:42 p.m. local time—the exact moment the first shots rang out in 2025.",
          "An official remembrance service was also held at the Sydney Opera House, honoring the 15 victims killed initially and a 16th person who later died from related complications. Legal proceedings against the surviving co-accused remain underway, while a Royal Commission on Antisemitism and Social Cohesion is expected to deliver its final report on December 18.",
          "Government leaders reiterated pledges to protect the Jewish community and stamp out antisemitism. Community advocates stressed that solemn anniversaries must be paired with sustained education, policing reforms, and everyday efforts to strengthen multicultural trust."
        ],
        sources: [
          { name: "The Guardian", url: "https://www.theguardian.com/australia-news/live/2026/dec/14/bondi-beach-terror-attack-one-year-anniversary-ntwnfb" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/news/2026/12/14/australia-remembers-bondi-beach-mass-shooting-a-year-after-tragedy" }
        ]
      },
      {
        topic: "Science",
        image: "briefing-20261214-4.jpg",
        imageCaption: "Chandra X-ray Observatory illustration · NASA/CXC & J. Vaughan / CC BY 4.0",
        headline: "NASA's Chandra Confirms Tightest Early-Universe Pair of Supermassive Black Holes",
        bullets: [
          "Astronomers used Chandra X-ray data and VLT MUSE observations to study distant system MG B2016+112.",
          "Located 11.8 billion light-years away, the two supermassive black holes are separated by just 570 light-years.",
          "A natural cosmic magnifying effect called gravitational lensing made the record-breaking detection possible."
        ],
        fact: "Using NASA's Chandra X-ray Observatory and gravitational lensing, astronomers confirmed two supermassive black holes 11.8 billion light-years away separated by just 570 light-years.",
        why: "The finding gives scientists a rare look at galaxy mergers in the early universe, while showing how natural gravitational lenses extend the reach of modern telescopes.",
        story: [
          "NASA announced that astronomers combining data from the Chandra X-ray Observatory and the Very Large Telescope's MUSE instrument confirmed a record-breaking pair of supermassive black holes in the early universe. The system, known as MG B2016+112, lies roughly 11.8 billion light-years from Earth—capturing light from when the universe was only about 2 billion years old.",
          "The two black holes are separated by just 570 light-years, the tightest confirmed spacing ever measured at such an extreme cosmic distance. Each black hole weighs at least millions of times the mass of the Sun, suggesting they once anchored two separate galaxies that collided and merged.",
          "Researchers relied on gravitational lensing—where a massive foreground object bends and magnifies light from behind it—to resolve the pair. Scientists say the result sheds new light on how black holes grew rapidly in the early cosmos, though larger surveys will be needed to tell how common such close pairs truly were."
        ],
        sources: [
          { name: "NASA Science", url: "https://science.nasa.gov/missions/chandra/nasas-chandra-confirms-record-breaking-black-hole-pair/" },
          { name: "ScienceDaily", url: "https://www.sciencedaily.com/releases/2026/12/261209235644.htm" }
        ]
      },
      {
        topic: "Science",
        image: "briefing-20261214-5.jpg",
        imageCaption: "Agile wallaby (file photo) · Ron Knight / CC BY 2.0",
        headline: "Ancient Humans Ferried Live Wallabies 100 km by Sea 42,000 Years Ago",
        bullets: [
          "A December 2026 study in Science analyzed bones excavated on Fordata Island in eastern Indonesia.",
          "Remains of agile wallabies and pademelons dated to 42,000 years ago—species not native to the island.",
          "The discovery pushes back evidence of humans moving live animals across the sea by about 20,000 years."
        ],
        fact: "Archaeologists reported in Science that ancient humans deliberately carried live wallabies over more than 100 km of open ocean to Fordata Island 42,000 years ago.",
        why: "The find pushes back human maritime animal transport by 20,000 years, showing both early planning for food security and the ancient roots of human-altered island ecosystems.",
        story: [
          "An international team reported in the journal Science in December 2026 that excavations at the Elivavan rock shelter on Fordata Island in eastern Indonesia uncovered pulverized bone fragments and teeth from agile wallabies and pademelons dated to 42,000 years ago.",
          "Because neither marsupial is native to the island and wallabies are poor swimmers unable to cross deep ocean channels on their own, researchers concluded that Ice Age seafarers deliberately ferried live animals over more than 100 kilometers (62 miles) of open sea. The finding pushes back the earliest known record of sea transport of animals by roughly 20,000 years.",
          "Archaeologists suggest the migrants may have introduced breeding populations as a 'living larder' to secure fresh meat on resource-poor islands—long before farming began. Environmental historians note it also marks an early chapter in humanity's long pattern of reshaping isolated island ecosystems."
        ],
        sources: [
          { name: "SciTechDaily", url: "https://scitechdaily.com/wallabies-were-the-first-known-animals-humans-carried-across-the-sea-42000-years-ago/" },
          { name: "ScienceAlert", url: "https://www.sciencealert.com/wallabies-simply-dont-belong-there-scientists-discover-42000-year-old-evidence-that-humans-ferried-live-animals-across-the-sea" }
        ]
      }
    ]
  },
  {
    date: "2026-12-13",
    title: "Serbia Factory Blasts, US Shutdown Averted, UK–India Deal, Geminids & More",
    issues: [
      {
        topic: "World",
        image: "briefing-20261213-1.jpg",
        imageCaption: "Barič, Serbia (file photo) · Dungodung / CC BY-SA 3.0",
        headline: "Explosions at Serbian Munitions Plant Kill 11, Injure Over 1,700",
        bullets: [
          "Chain-reaction blasts leveled Serbia's state-owned Prva Iskra explosives plant near Belgrade on Dec 12.",
          "At least 11 people were killed and over 1,700 injured; tremors reached magnitude 2.8.",
          "Serbia declared three days of mourning and said sabotage has not been ruled out."
        ],
        fact: "Chain-reaction blasts leveled Serbia's state-owned Prva Iskra explosives plant near Belgrade on Dec 12, killing at least 11 people and injuring over 1,700 as officials said sabotage was not ruled out.",
        why: "Whether caused by aging safety lapses or foul play, the disaster exposes the human toll and security risks surrounding industrial arms facilities situated near residential towns.",
        story: [
          "Multiple chain-reaction explosions tore through Serbia's state-owned Prva Iskra explosives and munitions plant in Barič, roughly 30 kilometers southwest of Belgrade, early on December 12. Local officials confirmed at least 11 deaths and more than 1,700 injuries, overwhelming nearby hospitals and forcing evacuations over toxic smoke concerns.",
          "The blasts generated tremors measured at magnitude 2.8 and shattered windows across surrounding neighborhoods. Serbia's government declared three days of national mourning while defense officials stated that investigators were examining every possible cause, including sabotage.",
          "Safety advocates point to the risks of operating aging explosive manufacturing sites close to residential communities, calling for stricter industrial audits. Security analysts note that Europe's heightened defense production means any major munitions plant disaster also raises urgent questions about infrastructure protection and sabotage."
        ],
        sources: [
          { name: "The Guardian", url: "https://www.theguardian.com/world/gallery/2026/dec/12/scenes-of-devastation-after-huge-blast-at-serbian-explosives-factory-in-pictures" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/news/2026/12/12/serbia-factory-blast-what-we-know-about-the-disaster-and-its-implications" },
          { name: "PBS NewsHour", url: "https://www.pbs.org/newshour/world/huge-blast-levels-serbian-explosives-factory-killing-at-least-11-and-injuring-over-1700" }
        ]
      },
      {
        topic: "Politics",
        image: "briefing-20261213-2.jpg",
        imageCaption: "United States Capitol at night · Diliff / Public domain",
        headline: "US Congress Passes Stopgap Funding Bill, Averting Shutdown Until March",
        bullets: [
          "The US Senate voted 82–14 late Dec 11 to pass a stopgap funding measure hours before the deadline.",
          "President Trump signed the bill on Dec 12, funding most federal agencies through March 19, 2027.",
          "Several departments, including military construction and veterans' affairs, received full-year budgets."
        ],
        fact: "The US Senate voted 82–14 late Dec 11 to pass a stopgap funding bill through March 19, 2027, which President Trump signed on Dec 12 to avert a government shutdown.",
        why: "The bipartisan deal preserves vital services over the holidays, yet punts a deeper fiscal showdown to next spring after a newly elected Congress takes office.",
        story: [
          "Hours before federal agencies were set to halt non-essential operations, the US Senate voted 82–14 late on December 11 to approve a bipartisan stopgap funding bill. President Donald Trump signed the legislation on December 12, averting a year-end government shutdown.",
          "The continuing resolution keeps most federal agencies funded at current levels through March 19, 2027, while finalizing full-year appropriations for a subset of departments including military construction, veterans' affairs, and the legislative branch.",
          "Supporters praised lawmakers for preventing disruptions to public services, travel, and federal workers during the holiday season. Critics argue that relying on repeated short-term patches delays tough decisions on long-term spending priorities and weakens policy predictability."
        ],
        sources: [
          { name: "The Guardian", url: "https://www.theguardian.com/us-news/2026/dec/11/us-senate-passes-bill-avoid-government-shutdown" },
          { name: "PBS NewsHour", url: "https://www.pbs.org/newshour/politics/trump-signs-bill-that-keeps-the-government-open-and-averts-shutdown" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/news/2026/12/12/trump-signs-spending-bill-averting-last-minute-government-shutdown" }
        ]
      },
      {
        topic: "Economy",
        image: "briefing-20261213-3.jpg",
        imageCaption: "UK–India diplomatic meeting in New Delhi (file photo) · 10 Downing Street / OGL 3",
        headline: "UK and India Unveil £550m Trade Package Amid Scotch Whisky Talks",
        bullets: [
          "UK Chancellor John Healey and Indian Finance Minister Nirmala Sitharaman co-chaired the 14th EFD in New Delhi.",
          "The two nations announced over £550m ($714m) in trade and investment deals across AI, clean energy, and health.",
          "Authorities also released 50,000 litres of withheld Scotch whisky while tariff talks continue."
        ],
        fact: "At the 14th India–UK Economic and Financial Dialogue in New Delhi, the two countries unveiled a £550m-plus investment package and freed 50,000 litres of withheld Scotch whisky amid tariff talks.",
        why: "Closer UK–India ties show nations hedging against global trade friction, though recurring customs disputes highlight how hard trade pledges are to turn into smooth real-world commerce.",
        story: [
          "UK Chancellor John Healey met Indian Finance Minister Nirmala Sitharaman in New Delhi for the 14th India–UK Economic and Financial Dialogue, unveiling more than £550 million (about $714 million) in new trade and investment commitments.",
          "The deals span artificial intelligence, clean energy, healthcare, and education — including plans supporting thousands of jobs in the UK. Alongside the announcements, officials confirmed the release of 50,000 litres of withheld Scotch whisky as both governments continued working through customs and tariff disagreements.",
          "Backers say deeper ties between London's financial hub and India's fast-growing economy help both countries diversify supply chains amid wider global trade tensions. Skeptics point out that persistent tariff friction shows headline investment figures still face steep practical hurdles before turning into everyday trade."
        ],
        sources: [
          { name: "Anadolu Agency", url: "https://aa.com.tr/en/asia-pacific/uk-india-announce-over-714m-in-trade-investment-deals/4154707" },
          { name: "Business Standard", url: "https://www.business-standard.com/economy/news/uk-chancellor-healey-calls-for-full-india-uk-fta-rollout-amid-scotch-row-126121001399_1.html" }
        ]
      },
      {
        topic: "Science",
        image: "briefing-20261213-4.jpg",
        imageCaption: "Geminid meteor shower over Kitt Peak National Observatory · KPNO/NOIRLab/NSF/AURA/R. Sparks / CC BY 4.0",
        headline: "2026 Geminid Meteor Shower Peaks Tonight Under Dark Moonless Skies",
        bullets: [
          "The annual Geminid meteor shower peaks overnight from Dec 13 into Dec 14 with minimal moonlight.",
          "Dark-sky observers could see roughly 50 to 120 meteors per hour, peaking around 2–3 a.m. local time.",
          "Unlike most showers from comets, Geminids come from debris shed by asteroid 3200 Phaethon."
        ],
        fact: "The 2026 Geminid meteor shower peaks overnight from Dec 13 into Dec 14, promising up to 50–120 meteors per hour in dark skies after an early crescent moonset.",
        why: "While it offers a rare naked-eye stargazing show worldwide, growing urban light pollution highlights how fewer people can still witness a truly dark night sky.",
        story: [
          "Skywatchers around the world are gearing up for the peak of the 2026 Geminid meteor shower overnight from December 13 into December 14. Because a thin crescent moon sets early in the evening, viewing conditions are among the best of the year for spotting bright streaks without lunar glare.",
          "Under dark skies away from city lights, astronomers estimate viewers could catch 50 to 120 meteors per hour without needing a telescope or binoculars. Unlike most meteor showers triggered by icy comets, the Geminids originate from rocky debris left behind by the near-Earth asteroid 3200 Phaethon.",
          "Science educators celebrate the shower as an accessible moment to spark curiosity about astronomy and space weather among teenagers and families. At the same time, environmental researchers note that expanding urban light pollution means a growing share of people can only glimpse the faintest fraction of the night sky."
        ],
        sources: [
          { name: "NASA", url: "https://www.nasa.gov/blogs/watch-the-skies/2026/12/08/dark-skies-dazzling-streaks-your-guide-to-the-2026-geminids/" },
          { name: "Space.com", url: "https://www.space.com/stargazing/meteor-showers/the-geminid-meteor-shower-peaks-dec-13-14-with-up-to-150-meteors-per-hour-heres-how-to-see-it" },
          { name: "ScienceDaily", url: "https://www.sciencedaily.com/releases/2026/12/261210215139.htm" }
        ]
      },
      {
        topic: "Society",
        image: "briefing-20261213-5.jpg",
        imageCaption: "Vintage pocket watch (symbolic photo) · Tamorlan / CC BY 3.0",
        headline: "American Naomi Whitehead, 116, Named World's Oldest Living Person",
        bullets: [
          "Naomi Whitehead, born Sept 26, 1910, became the world's oldest living person after Ethel Caterham died at 117.",
          "She is the first American to hold the recognized title since 2016.",
          "Her lifetime spans both world wars, the 1918 flu pandemic, and the COVID-19 era."
        ],
        fact: "Naomi Whitehead, a 116-year-old Pennsylvania resident born in 1910, was officially recognized as the world's oldest living person following the death of 117-year-old Ethel Caterham.",
        why: "Beyond a remarkable personal milestone spanning two world wars and two pandemics, rising longevity spotlights the growing challenge of funding dignified elder care worldwide.",
        story: [
          "Following the passing of 117-year-old Ethel Caterham on December 10, Guinness World Records and longevity researchers recognized 116-year-old Naomi Whitehead of Greenville, Pennsylvania, as the world's oldest living person. Whitehead is the first American to hold the title since 2016.",
          "Born in Georgia on September 26, 1910, Whitehead has lived through more than a century of modern history — from the sinking of the Titanic and two world wars to the 1918 flu and COVID-19 pandemics. She has credited her longevity to genetics, faith, creative hobbies like baking and painting, and avoiding smoking and alcohol.",
          "Stories of supercentenarians resonate widely as a reminder of how much medical progress and daily habits can extend human life. Demographers also note that growing populations of older adults push governments and families to rethink sustainable long-term healthcare and elder support systems."
        ],
        sources: [
          { name: "The Guardian", url: "https://www.theguardian.com/us-news/2026/dec/12/naomi-whitehead-oldest-person" },
          { name: "Times of India", url: "https://timesofindia.indiatimes.com/world/us/who-is-naomi-whitehead-116-year-old-american-woman-becomes-worlds-oldest-living-person/articleshow/136683332.cms" },
          { name: "PennWatch", url: "https://pennwatch.org/116-year-old-pennsylvania-woman-naomi-whitehead-named-worlds-oldest-living-person/" }
        ]
      }
    ]
  },
  {
    date: "2026-12-11",
    title: "Fed Rate Hike, Iran Energy Shutdown, Congo Ebola Truce & More",
    issues: [
      {
        topic: "Economy",
        image: "briefing-1.jpg",
        imageCaption: "Federal Reserve Eccles Building, Washington · Public domain",
        headline: "Fed Hikes Rates to 4–4.25% and Signals It Isn't Done",
        bullets: [
          "US Federal Reserve raised its benchmark rate by 0.25 percentage points to 4.00–4.25% on Dec 9.",
          "Policymakers signaled possible hikes in 2027, pushing back against White House calls for cuts.",
          "Economists polled by Reuters also expect an ECB rate hike on Dec 17."
        ],
        fact: "The US Federal Reserve raised its benchmark rate by 0.25 percentage points to 4.00–4.25% on Dec 9 and signaled possible hikes in 2027, despite White House calls for cuts.",
        why: "Higher rates aim to cool inflation, though they also raise borrowing costs for families, students and businesses — and central banks in Europe now face similar trade-offs.",
        story: [
          "The US Federal Reserve raised its benchmark interest rate by 0.25 percentage points to a target range of 4.00–4.25% at its final policy meeting of the year on December 9. Officials also signaled that further increases remain possible in 2027, despite public pressure from the White House to cut borrowing costs.",
          "Central banks across Europe are weighing similar pressure. In Reuters polls ahead of December 17 decisions, a majority of economists expected the European Central Bank to raise rates again, while forecasts for the Bank of England remained closely split between holding steady and another hike.",
          "Higher interest rates are meant to bring inflation down, though their immediate effect falls on mortgages, business credit, and student or household loans. Supporters say firm policy keeps long-term prices stable, while critics warn tighter credit slows growth and hits borrowers and younger households first."
        ],
        sources: [
          { name: "Federal Reserve", url: "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a1.htm" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/economy/2026/12/9/us-federal-reserve-raises-interest-rates-in-final-meeting-of-the-year" },
          { name: "CNBC", url: "https://www.cnbc.com/2026/12/09/fed-rate-decision-december-2026-live-updates.html" }
        ]
      },
      {
        topic: "World",
        image: "briefing-2.jpg",
        imageCaption: "Tehran in winter (file photo) · Asadi s / CC BY-SA 4.0",
        headline: "Iran Shuts Offices, Sends Schools Online as Fuel Runs Short",
        bullets: [
          "Iran closed government offices on Dec 9 and moved schools and universities online.",
          "Shutdowns continued across at least five provinces on Dec 10 amid gas shortages and flu cases.",
          "Damaged energy sites and US oil sanctions have deepened the winter supply crunch."
        ],
        fact: "Iran closed government offices on Dec 9 and shifted schools and universities online across multiple provinces, citing gas shortages and a flu outbreak amid damaged energy sites and US oil sanctions.",
        why: "Supporters of sanctions say pressure limits military funding, while critics warn energy and vaccine shortages hit students and ordinary households hardest during winter.",
        story: [
          "Iran's government declared a public holiday on December 9, closing state offices and shifting schools and universities to online classes. By December 10, school and campus closures continued across at least five provinces, according to Al Jazeera and The Washington Post.",
          "Authorities cited severe natural gas shortages alongside a spreading winter flu outbreak. Health officials also noted difficulties securing flu vaccines, while damaged energy infrastructure and US oil export sanctions have strained domestic fuel supplies.",
          "Supporters of US sanctions say sustained economic pressure restricts state funding for military operations. Critics argue that shortages of heating fuel and medicine fall hardest on students, hospitals, and ordinary families during peak winter months."
        ],
        sources: [
          { name: "Washington Post", url: "https://www.washingtonpost.com/world/2026/12/09/iran-declares-public-holiday-save-gas-thwart-flu-outbreak/" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/news/2026/12/10/iran-closes-some-schools-to-save-energy-as-rubio-defends-us-pressure" },
          { name: "CBS News", url: "https://www.cbsnews.com/live-updates/iran-war-energy-crisis-shutdown-trump-us-sanctions/" }
        ]
      },
      {
        topic: "Education",
        image: "briefing-3.jpg",
        imageCaption: "Secondary school in Nigeria (file photo) · Musaddam Idriss / CC BY-SA 4.0",
        headline: "Gunmen Kill Teacher, Abduct 25 Students in Central Nigeria",
        bullets: [
          "Gunmen raided a secondary school in Nigeria's north-central Kogi State on Dec 8.",
          "Police confirmed one teacher was killed and 25 students (14 girls, 11 boys) were abducted.",
          "Security forces are searching the area; no group has claimed responsibility."
        ],
        fact: "Police said gunmen raided a secondary school in Nigeria's north-central Kogi State on Dec 8, killing one teacher and abducting 25 students as security forces search the area.",
        why: "Repeated school kidnappings keep thousands of rural teenagers out of class and have renewed debate over balancing tighter security with long-term investment in local jobs and schools.",
        story: [
          "Armed attackers stormed a secondary school in Nigeria's north-central Kogi State on December 8, killing a teacher and abducting 25 students — 14 girls and 11 boys — local police confirmed in statements reported by AP, Premium Times, and Daily Trust.",
          "Police and military units launched search operations across surrounding communities, though no group had claimed responsibility and officials have not confirmed whether the attackers were ransom-seeking gangs or armed militants. Amnesty International criticized authorities for failing to prevent repeated school attacks.",
          "Ongoing abductions have forced families in rural regions to pull teenagers out of classrooms. Security analysts and educators remain divided between prioritizing stronger armed school patrols and addressing root economic gaps through local jobs, public services, and safe school infrastructure."
        ],
        sources: [
          { name: "AP (ABC News)", url: "https://abcnews.com/International/wireStory/gunmen-kill-teacher-kidnap-25-students-north-central-138798254" },
          { name: "Premium Times", url: "https://www.premiumtimesng.com/news/headlines/931383-kogi-school-attack-police-confirm-25-students-abducted.html" },
          { name: "Daily Trust", url: "https://dailytrust.com/teacher-killed-25-students-abducted-in-kogi-school-attack-police/" }
        ]
      },
      {
        topic: "Health",
        image: "briefing-4.jpg",
        imageCaption: "Ebola treatment unit responder (file photo) · CDC Global / CC BY 2.0",
        headline: "WHO Urges Six-Month Truce in Congo to Stop Ebola",
        bullets: [
          "WHO chief Tedros urged the UN Security Council on Dec 9 to back a six-month truce.",
          "The appeal covers all armed groups in Ebola-affected eastern DR Congo.",
          "Ongoing fighting and attacks on clinics continue to block outbreak tracking."
        ],
        fact: "WHO chief Tedros Adhanom Ghebreyesus asked the UN Security Council on Dec 9 to back a six-month humanitarian truce across eastern DR Congo so health workers can contain Ebola safely.",
        why: "Fighting and attacks on clinics make outbreak tracking nearly impossible — and UN officials warn an unchecked epidemic can quickly spill beyond national borders.",
        story: [
          "World Health Organization chief Tedros Adhanom Ghebreyesus urged the UN Security Council on December 9 to demand a six-month humanitarian truce across eastern Democratic Republic of the Congo, applying to all armed groups and active conflict zones.",
          "Health officials warned that active clashes and confirmed attacks on clinics and medical staff are preventing teams from tracing contacts and containing Ebola. The UN special envoy in Congo backed calls for a halt in fighting, though the Security Council has not yet held a vote.",
          "Epidemiologists stress that infectious diseases do not stop at conflict lines or national borders. Humanitarian agencies argue that pausing violence must go hand in hand with sustained global funding so clinics can operate safely as neutral public goods."
        ],
        sources: [
          { name: "UN News", url: "https://news.un.org/en/story/2026/12/1168970" },
          { name: "AP (Washington Post)", url: "https://www.washingtonpost.com/world/2026/12/09/un-congo-ebola-who-epidemic-security/7e299ca2-f40e-11f1-86fa-1c77a3d526b5_story.html" },
          { name: "Al Jazeera", url: "https://www.aljazeera.com/news/2026/12/10/who-calls-for-six-month-truce-to-contain-dr-congo-ebola-outbreak" }
        ]
      },
      {
        topic: "Global Affairs",
        image: "briefing-5.jpg",
        imageCaption: "Navi Pillay at 2026 Nobel Peace Prize · Jonathan Mazin / CC BY-SA 4.0",
        headline: "Navi Pillay Accepts Nobel Peace Prize in Oslo",
        bullets: [
          "South African jurist Navi Pillay received the 2026 Nobel Peace Prize in Oslo on Dec 10.",
          "The Nobel Committee cited her decades advancing international law and human rights.",
          "Pillay previously served as UN High Commissioner for Human Rights."
        ],
        fact: "South African jurist and former UN human rights chief Navi Pillay received the 2026 Nobel Peace Prize in Oslo on Dec 10 for her work advancing international law and human rights.",
        why: "The prize spotlights the role of international courts at a time when countries remain sharply divided over how — and how evenly — global legal rules are enforced.",
        story: [
          "South African jurist and former UN High Commissioner for Human Rights Navi Pillay formally accepted the 2026 Nobel Peace Prize at Oslo City Hall on December 10.",
          "In its citation, the Norwegian Nobel Committee praised her decades of work strengthening international law, war-crimes accountability, and universal human rights standards.",
          "The award puts global legal institutions back at the center of international debate at a time when governments remain sharply divided over how — and how consistently — international rulings and human rights norms are enforced."
        ],
        sources: [
          { name: "Washington Post", url: "https://www.washingtonpost.com/world/2026/12/10/navi-pillay-receives-nobel-peace-prize-oslo/" },
          { name: "Euronews", url: "https://www.euronews.com/video/2026/12/10/south-africas-navi-pillay-receives-2026-nobel-peace-prize-in-oslo" },
          { name: "Nobel Committee", url: "https://www.nobelpeaceprize.org/articles/announcement-of-the-nobel-peace-prize-2026" }
        ]
      }
    ]
  }
];
