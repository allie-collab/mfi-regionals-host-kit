// Guide content for the host kit's pop-ups, checklist and volunteer guide.
// Taken from MFI's Google Docs (theme guide re-pulled Dec 1, 2026; others Nov 2026). Internal review notes in those docs were left out.
// Edit the words here; the pages build themselves from this file.

window.KIT_GUIDES = {
  theme: {
    label: "MFI Regionals 2027 · Theme and Vision Guide",
    title: "Hearts on Fire",
    lead: "On the road to Emmaus, Jesus didn’t hand two tired disciples a new plan. He opened the Scriptures, and their hearts caught fire.",
    sections: [
      { h: "Why this theme, why now",
        p: ["MFI is built on the Word of God. A Biblical foundation is one of our core values, and it is what holds a leader up when everything else is shaking. Regionals are where the shepherds get to be fed as sheep: a place for pastors to slow down, get built up, and go home ready to lead healthy churches. “Hearts on Fire” puts both together. We want every pastor to leave with a renewed, burning passion for the Word, and a heart that is on fire with it."] },
      { h: "The key passage: Luke 24:13–35",
        p: ["Two disappointed disciples walk away from Jerusalem. Jesus joins them, unrecognized, and walks with them, listens to them, and opens the Scriptures. Their hope comes back before their eyes are opened. Then they turn around and run back to tell the others."],
        quote: { text: "Did not our hearts burn within us while he talked to us on the road, while he opened to us the Scriptures?", ref: "Luke 24:32 (ESV)  ·  Theme verse: Jeremiah 20:9, “a burning fire shut up in my bones”" } },
      { h: "The Word of God is the anchor",
        p: ["Anchor everything in a burning passion for the Word of God. From there, the theme leaves room to go where your region needs it:"],
        cards: [
          ["Burning for the Word", "What happens when Scripture gets deeper into us than our discouragement.", "Luke 24:32 · Jeremiah 20:9"],
          ["How’s your heart?", "An honest check-in for leaders who are good at asking everyone else.", "Luke 24:17"],
          ["Guard your heart", "Tending the flame God lit so it lasts for the long road.", "Proverbs 4:23 · 2 Timothy 1:6"]
        ] },
      { h: "What we hope every regional produces",
        list: [
          "Pastors who meet Jesus in the Word again, not just study it.",
          "Leaders who are stronger than when they came, and know they are not walking alone.",
          "A fire that goes back to the local church, the way the Emmaus disciples ran back to Jerusalem."
        ] }
    ]
  },

  // Sample schedules: [time, what, detail]  (re-pulled Dec 1, 2026; the "Who" column is left out on purpose)
  // Ingredients for a Great Regional (Danny's doc, Dec 1, worded for hosts). Shown in the #guide-ingredients pop-up.
  // Each item: [heading, short paragraph, "Try this" tip or ""].
  ingredients: {
    label: "MFI Regionals 2027 · Ingredients",
    title: "Ingredients for a great regional",
    lead: "As you plan your regional, keep these eight ingredients in mind. They come from what we've seen work, and from what pastors have told us they need.",
    items: [
      ["A Spirit-filled atmosphere with personal ministry",
        "Every pastor who walks in should be prayed for, not just preached to. Personal ministry doesn't happen by accident, so plan for it.",
        "Build dedicated ministry time into your schedule."],
      ["Operate in the prophetic",
        "The prophetic is part of our heritage as a movement. Make room for it at your regional.",
        ""],
      ["Preach the Word",
        "We're a biblically formed movement, so the Word belongs at the center. Think about a variety of voices: men and women, younger and older.",
        "Fill in the gaps with emcees, prophetic ministry and worship."],
      ["Give them leadership practicals",
        "Pastors told us they wanted more of this: tools they can take home and use in their church.",
        "Try panels, breakout sessions and special sessions."],
      ["Make ample room for connection",
        "Pastors told us they wanted more of this too. Let your schedule breathe, with real time for people to talk and build relationships.",
        "Leave open time between sessions."],
      ["Invite every church to bring their team",
        "Some of the best moments come from teams getting ministered to together. Encourage every church to come with their team, not just their pastor.",
        "Design breakout and preaching sessions just for teams."],
      ["Make room for joy, fun and laughter",
        "A regional should be fun. Laughter brings people together and gives everyone room to breathe.",
        "Plan a session built just for fun. One regional had their youth pastor lead games that had everyone laughing."],
      ["Focus on connecting new pastors",
        "New pastors should leave feeling seen, honored and part of the family.",
        "Take pictures, honor them, and set aside special times for them to connect."]
    ]
  },

  schedules: {
    pillars: [
      ["Information", "Gives pastors what they need to know: vision, updates and practical tools."],
      ["Inspiration", "Lifts their eyes and stirs their hearts with scripture and teaching."],
      ["Impartation", "Makes room for the Holy Spirit to minister through prayer and personal ministry, so people leave with more than they brought."]
    ],
    pillarsLead: "Every MFI regional should carry three things:",
    human: "A great schedule also leaves room for the human side of the gathering. Plan time for laughter (fun and engaging stage moments or videos), for connection (meals, breaks and unhurried time with other pastors), and for learning in hands-on app session or workshop settings, not only main sessions.",
    intro: "This sample schedule is a starting point, not a rule. Keep the shape, then change the times, add names, and add or remove rows to fit your region.",
    ideas: [
      "Make time for lead pastors to connect.",
      "Add something fun or funny. Regionals are great when we get people laughing!",
      "Make sure there’s intentional altar ministry where we lay hands on leaders and pray for them.",
      "Prophetic ministry is our heritage. Let’s stir up the gift of God that’s been given to us."
    ],
    days: {
      d1: { title: "Day 1", sub: "Afternoon and evening", rows: [
        ["4:00 PM", "Dinner", "Arrive, eat together and connect before the evening"],
        ["6:30 PM", "Session 1: Evening service", "Inspiration: worship, welcome, the Hearts on Fire vision"],
        ["8:30 PM", "After party", "Food, fun and time to catch up"]
      ] },
      d2: { title: "Day 2", sub: "Morning, plus an optional evening", rows: [
        ["9:00 AM", "Session 2", "Instruction: worship and a speaker"],
        ["10:00 AM", "Break", ""],
        ["10:20 AM", "Session 3: Practical application", "A panel, breakouts or app sessions, practical tools, or Q&A"],
        ["11:00 AM", "Break", ""],
        ["11:15 AM", "Session 4", "Instruction: a speaker"],
        ["12:00 PM", "Lunch", "Honor new MFI members, guests"],
        ["1:00 PM", "Free afternoon", "Fun, relational connection and rest"],
        ["6:30 PM", "Session 5 (optional): Evening service", "Impartation and activation: worship, a speaker and prophetic ministry"],
        ["8:30 PM", "After party (optional)", "Food, fun and time to catch up"]
      ] },
      d3: { title: "Day 3", sub: "Morning", rows: [
        ["9:00 AM", "Session 6", "Inspiration"],
        ["10:15 AM", "Session 7: Practical application", "A panel, breakouts or app sessions, practical tools, prophetic ministry"],
        ["11:30 AM", "Session 8: Closing session", "A send-off: carry the fire home"],
        ["12:30 PM", "Lunch, then head home", ""]
      ] }
    },
    twoDay: ["d1", "d2"],
    threeDay: ["d1", "d2", "d3"]
  },

  // Sermon and message ideas (from MFI's "Sermon Ideas and Resources" doc, Dec 1, 2026).
  sermons: {
    lead: "Starting points for regional speakers, anchored in the Road to Emmaus (Luke 24) and a burning passion for the Word of God. These aren’t scripts. Take one, make it yours, and preach what God puts on your heart.",
    // One simple list of idea cards: [topic, title, idea, [refs]]
    ideas: [
      ["Burning for the Word", "Did Not Our Hearts Burn?", "The fire doesn’t start with a new strategy. It starts when Jesus walks with discouraged people and opens the Scriptures to them.", ["Luke 24:13–35", "Psalm 119:18"]],
      ["Burning for the Word", "Fire Shut Up in My Bones", "Jeremiah was worn out and ready to quit, yet he couldn’t stay quiet because God’s Word burned inside him.", ["Jeremiah 20:7–9", "2 Corinthians 4:7–10"]],
      ["Guard your heart", "Guard Your Heart", "Guarding your heart isn’t hiding it or hardening it; it’s tending it on purpose.", ["Proverbs 4:20–27", "Mark 6:30–32"]],
      ["Emotional health and burnout", "After the Fire", "Elijah’s high point on Carmel, his collapse under the broom tree, and God feeding him.", ["1 Kings 19"]],
      ["Rest and Sabbath", "Burning Without Burning Out", "The bush that burned and wasn’t consumed.", ["Exodus 3"]],
      ["Hurt and offense", "A Hardened Heart", "What betrayal and church hurt do to a leader, and how to heal.", ["Hebrews 3:13", "Proverbs 18:19"]],
      ["Pastors’ kids and passing on faith", "Turning Hearts", "“Turn the hearts of fathers to their children.”", ["Malachi 4:6"]],
      ["Marriage and family", "The Hearth", "Is home where the fire is warmest, or where the leftover embers go?", ["Deuteronomy 6:6–7"]],
      ["Preaching", "Beginning With Moses", "Preaching Christ from all of Scripture. A coal on the lips also works here.", ["Luke 24:27", "Isaiah 6"]],
      ["Prayer", "Prayers Mixed With Fire", "The incense and fire thrown to the earth.", ["Revelation 8:3–5"]],
      ["Vision and focus", "An Undivided Heart", "Saying no so you can say yes.", ["Psalm 86:11"]],
      ["Leading through crisis or cultural pressure", "Another in the Fire", "", ["Daniel 3", "Isaiah 43:2"]],
      ["Discipleship", "On the Road", "Jesus discipled people by walking with them, and their hearts burned along the way.", ["Luke 24:15"]]
    ]
  },

  // The host checklist is now a read-only sample pop-up (guides.js, #guide-checklist); the builder is retired.
  // Kept true so tool.js never opens the old checklist builder.
  checklistComingSoon: true,

  // Host checklist tasks for the sample pop-up (from the "02 - Host Checklist and Timeline" doc, Dec 9, 2026). Hosts can add, edit and remove tasks.
  checklist: [
    { key: "m9", title: "9 months out", tasks: [
      "Confirm your host church and dates, and let the MFI Office know",
      "Build your budget using the example budget tools in the host kit",
      "Invite your speakers (send outside speaker suggestions to the MFI Office for approval)"
    ] },
    { key: "m6", title: "6 months out", tasks: [
      "Set up registration",
      "Start inviting pastors and leaders in your region",
      "Plan your meals",
      "Draft your schedule and agenda (see the Sample Schedules), and send it to the MFI Office"
    ] },
    { key: "m2", title: "2 months out", tasks: [
      "Schedule staff and volunteers (see the Volunteer Guide)",
      "Send individual invite texts to all pastors in your region",
      "Confirm speaker travel and lodging, per your budget",
      "Book catering (if needed)",
      "Schedule worship teams"
    ] },
    { key: "m1", title: "1 month out", tasks: [
      "Finalize the agenda with your speakers, worship team and host church, and send an update to the MFI Office",
      "Text any pastors in your region who are not registered",
      "Print conference material and signage",
      "Send a reminder to everyone who has registered",
      "Confirm that you’ve received other conference materials from the MFI Office"
    ] },
    { key: "after", title: "After your regional", tasks: [
      "Send your registration and attendance data to the MFI Office"
    ], note: "No need to send a feedback survey. MFI sends it to your attendees for you." }
  ],

  // Volunteer guide starting point.
  volunteer: {
    why: "MFI grows healthy pastors and leaders because healthy leaders build healthy churches and healthy churches change the world. Nobody was meant to do ministry alone. During this regional, we get to honor and serve the pastors in our region. We lead with Jesus, we serve every church and every pastor the same, and we do the unseen work as worship.",
    verse: ["Whatever you do, work at it with all your heart.", "Colossians 3:23"],
    how: [
      "One volunteer lead owns the whole team and is the person every team lead goes to.",
      "A team lead for each station gathers their people, assigns posts by name, and covers no-shows.",
      "Every shift starts with a 10-minute huddle: names, the win for today, safety notes, who to ask, then we pray. We pray at the start, not the end."
    ],
    // [station, what they do, the win]
    stations: [
      ["Greeting and check-in", "Welcome at the doors, check people in, hand out name tags and booklets", "Every pastor feels expected, not processed."],
      ["Hospitality and meals", "Food and connect time, lunch, and the New Member Lunch", "Food out on time, and nobody eats alone."],
      ["Room setup and reset", "Chairs, tables, signage; reset between sessions", "Every room ready before anyone walks in."],
      ["App session rooms", "Set up breakout rooms, point people the right way, keep time", "Every breakout starts on time in the right room."],
      ["Prophetic ministry", "Set up the room, manage the flow, keep it quiet and unhurried", "Every person feels cared for, not rushed."],
      ["Tech and production", "Sound, slides, countdown and videos from the host kit", "Nobody notices the tech because it just works."],
      ["Kids (if you offer childcare)", "Check-in, care, and safe pick-up", "Every child safe and every parent at ease."]
    ],
    basics: [
      ["park", "Where to park"], ["checkin", "Where to check in"], ["wear", "What to wear"],
      ["arrive", "When to arrive"], ["late", "Who to text if you’re late"], ["food", "Where to find food and water"]
    ],
    texts: [
      ["2 weeks out", "Hi [name], this is [you], your team lead for [station] at the MFI regional. Your shift is [day, time] at [location]. So glad you said yes. Text me with any questions."],
      ["2 days out", "[Name], we’re almost there! [Day] at [huddle time], [meeting spot]. Park in [lot] and wear [what to wear]. Text me if anything changes."],
      ["Morning of", "Good morning [name]. Huddle at [time] at [meeting spot]. We’ll pray together before doors open. See you soon."],
      ["After", "Thank you [name]. [One specific thing they did well.] Pastors walked into a room you made ready."]
    ],
    help: "Go straight to the volunteer lead for anything involving safety, a child, a guest complaint, a volunteer you can’t replace, or running out of something. Handle everything else and mention it after. In an emergency, call 911 first, then the volunteer lead."
  }
};
