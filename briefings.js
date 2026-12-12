// The Teenagers' Lens — all briefings live here. Newest first.
// Add a new briefing by copying one block below and pasting it at the TOP of the list.
// Each issue: headline, fact (verified, 1 line), why ("Why it matters" — neutral, 1 line), sources (2+ outlets).
window.BRIEFINGS = [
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
