"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { Header, SiteFooter, SkipLink, type Locale } from "@/components/calendar/calendar-app";
import FaqAccordion from "@/components/site/faq-accordion";
import Reveal from "@/components/site/reveal";

const localeKey = "daywise-calendar-locale";
type PageId = "about" | "how" | "contact" | "faq" | "blog";

function readLocale(): Locale {
  return window.localStorage.getItem(localeKey) === "bn" ? "bn" : "en";
}

function subscribeLocale(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("daywise-locale-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("daywise-locale-change", callback);
  };
}

const posts = [
  {
    slug: "turn-a-big-goal-into-a-manageable-week",
    en: {
      title: "Turn a big goal into a manageable week",
      excerpt: "A simple way to connect what you want this year with the next steps you can take now.",
      paragraphs: [
        "A large goal can feel distant when it has no next step. Start by describing the outcome you want, then identify one milestone that would show meaningful progress this month.",
        "From that milestone, choose a small number of actions for the coming week. Include the time you already owe to work, study, family, and rest before deciding what else can fit.",
        "At the end of the week, look at what happened. Keep what helped, adjust what proved unrealistic, and let the next plan reflect the week you actually had.",
      ],
    },
    bn: {
      title: "বড় লক্ষ্যকে গুছিয়ে নিন একটি সপ্তাহে",
      excerpt: "এই বছরের লক্ষ্যকে আজকের বাস্তব পদক্ষেপের সঙ্গে যুক্ত করার একটি সহজ উপায়।",
      paragraphs: [
        "পরের পদক্ষেপ জানা না থাকলে বড় লক্ষ্য অনেক দূরের মনে হতে পারে। আপনি কী অর্জন করতে চান তা লিখুন, তারপর এই মাসে অগ্রগতি বোঝাবে এমন একটি মাইলফলক ঠিক করুন।",
        "সেখান থেকে সামনের সপ্তাহের জন্য অল্প কয়েকটি কাজ বেছে নিন। নতুন কিছু যোগ করার আগে কাজ, পড়াশোনা, পরিবার ও বিশ্রামের সময় হিসাব করুন।",
        "সপ্তাহ শেষে কী হয়েছে তা দেখুন। যা কাজে লেগেছে রাখুন, যা বাস্তবসম্মত ছিল না তা বদলান, আর পরের পরিকল্পনায় বাস্তব অভিজ্ঞতা কাজে লাগান।",
      ],
    },
  },
  {
    slug: "plan-around-your-real-capacity",
    en: {
      title: "Plan around your real capacity",
      excerpt: "A useful plan makes room for fixed commitments, transitions, breaks, and the unexpected.",
      paragraphs: [
        "Start with the commitments that already shape your week. Classes, shifts, caregiving, travel, meals, and rest all take real time and belong in the picture.",
        "Estimate how much focused time remains, then leave some space between tasks. A plan with room to move is easier to revise when a day changes.",
        "If the week becomes busy, reduce or defer work deliberately. The plan is there to support your choices, not to measure your worth.",
      ],
    },
    bn: {
      title: "নিজের বাস্তব সময় অনুযায়ী পরিকল্পনা করুন",
      excerpt: "কার্যকর পরিকল্পনায় থাকে নির্দিষ্ট দায়িত্ব, যাতায়াত, বিরতি এবং অপ্রত্যাশিত কাজের জায়গা।",
      paragraphs: [
        "সপ্তাহকে যেসব দায়িত্ব আগে থেকেই ভাগ করে রেখেছে, সেগুলো দিয়ে শুরু করুন। ক্লাস, কাজ, পরিবারের যত্ন, যাতায়াত, খাওয়া ও বিশ্রাম—সবই সময় নেয়।",
        "এরপর মনোযোগ দিয়ে কাজ করার জন্য কতটা সময় বাকি থাকে তা ভাবুন এবং কাজের মাঝে কিছুটা বিরতি রাখুন। পরিকল্পনায় জায়গা থাকলে দিন বদলালেও মানিয়ে নেওয়া সহজ হয়।",
        "সপ্তাহ ব্যস্ত হয়ে উঠলে বুঝে কাজ কমান বা পিছিয়ে দিন। পরিকল্পনা আপনার সিদ্ধান্তকে সহায়তা করবে, আপনার মূল্যায়ন করবে না।",
      ],
    },
  },
  {
    slug: "review-your-week-without-judging-it",
    en: {
      title: "Review your week without judging it",
      excerpt: "Use a short reflection to notice progress, friction, and one adjustment for next week.",
      paragraphs: [
        "A weekly review does not need to be a scorecard. Give yourself a few minutes to notice what moved forward and what took more time or energy than expected.",
        "Name the conditions around unfinished work. A task may need a smaller scope, a different time, more information, or a decision to let it go.",
        "Choose one adjustment for the next week. Small, clear changes are easier to evaluate than rebuilding the whole plan at once.",
      ],
    },
    bn: {
      title: "নিজেকে দোষ না দিয়ে সপ্তাহ পর্যালোচনা করুন",
      excerpt: "অগ্রগতি, বাধা এবং আগামী সপ্তাহের একটি পরিবর্তন খুঁজে নিতে ছোট্ট একটি পর্যালোচনা করুন।",
      paragraphs: [
        "সাপ্তাহিক পর্যালোচনা নম্বর দেওয়ার কাজ নয়। কয়েক মিনিট নিয়ে দেখুন কী এগিয়েছে এবং কোন কাজটি প্রত্যাশার চেয়ে বেশি সময় বা শক্তি নিয়েছে।",
        "অসমাপ্ত কাজের পরিস্থিতিটিও বুঝুন। কাজটি ছোট করতে হতে পারে, সময় বদলাতে হতে পারে, আরও তথ্য লাগতে পারে, অথবা সেটি বাদ দেওয়াই ঠিক হতে পারে।",
        "আগামী সপ্তাহের জন্য একটি পরিবর্তন বেছে নিন। পুরো পরিকল্পনা নতুন করে সাজানোর চেয়ে ছোট ও স্পষ্ট পরিবর্তনের ফল বোঝা সহজ।",
      ],
    },
  },
  {
    slug: "eisenhower-matrix",
    en: {
      title: "Use the Eisenhower Matrix to choose your next task",
      excerpt: "Sort work by urgency and importance, then protect time for the work that supports your longer-term goals.",
      paragraphs: [
        "The Eisenhower Matrix is a practical way to review a task list. It asks two separate questions: does this need attention soon, and does it meaningfully support an important responsibility or goal? Treat it as a decision aid, not a scientific score or a rule that decides for you.",
        "Important and urgent work needs a timely response. Important work that is not urgent often deserves a place on the calendar before a deadline makes it urgent. Urgent work that is less important may be delegated when that is realistic and appropriate. Work that is neither can be reduced, postponed, or removed.",
        "Start by writing down the tasks competing for your attention. Place each one in a quadrant, check whether your judgment matches your responsibilities, and choose one important, non-urgent action to schedule this week. Revisit the list when circumstances change.",
        "The matrix cannot create more capacity or resolve every competing demand. Use it alongside a realistic view of your commitments, available time, and need for rest. Your priorities and context remain yours to define.",
      ],
    },
    bn: {
      title: "পরবর্তী কাজ বাছতে আইজেনহাওয়ার ম্যাট্রিক্স ব্যবহার করুন",
      excerpt: "জরুরি ও গুরুত্বপূর্ণ কাজ আলাদা করুন, তারপর দীর্ঘমেয়াদি লক্ষ্যে সহায়তা করে এমন কাজের জন্য সময় রাখুন।",
      paragraphs: [
        "আইজেনহাওয়ার ম্যাট্রিক্স কাজের তালিকা পর্যালোচনার একটি ব্যবহারিক পদ্ধতি। এটি দুটি আলাদা প্রশ্ন করে: কাজটি কি দ্রুত করা দরকার, আর এটি কি গুরুত্বপূর্ণ দায়িত্ব বা লক্ষ্যে অর্থবহ অগ্রগতি আনে? একে সিদ্ধান্তের সহায়ক হিসেবে দেখুন—বৈজ্ঞানিক স্কোর বা আপনার হয়ে সিদ্ধান্ত নেওয়ার নিয়ম হিসেবে নয়।",
        "গুরুত্বপূর্ণ ও জরুরি কাজ সময়মতো করুন। গুরুত্বপূর্ণ কিন্তু জরুরি নয়—এমন কাজ সময়সূচিতে আগেই রাখুন, যাতে শেষ সময়ের চাপে তা জরুরি না হয়ে ওঠে। জরুরি কিন্তু তুলনামূলক কম গুরুত্বপূর্ণ কাজ বাস্তবসম্মত ও উপযুক্ত হলে অন্যকে দেওয়া যায়। কোনোটিই গুরুত্বপূর্ণ বা জরুরি না হলে কাজটি কমানো, পিছিয়ে দেওয়া বা বাদ দেওয়া যায়।",
        "মনোযোগ দাবি করা কাজগুলো লিখে শুরু করুন। প্রতিটি কাজকে একটি বিভাগে রাখুন, আপনার দায়িত্বের সঙ্গে সিদ্ধান্ত মিলিয়ে দেখুন, তারপর এই সপ্তাহে গুরুত্বপূর্ণ কিন্তু জরুরি নয় এমন একটি কাজের সময় ঠিক করুন। পরিস্থিতি বদলালে তালিকাটিও পর্যালোচনা করুন।",
        "এই ম্যাট্রিক্স সময় বা সামর্থ্য বাড়াতে পারে না, আর প্রতিটি দ্বন্দ্বের সমাধানও নয়। বাস্তব দায়িত্ব, হাতে থাকা সময় এবং বিশ্রামের প্রয়োজনের সঙ্গে মিলিয়ে এটি ব্যবহার করুন। কোনটি আপনার কাছে গুরুত্বপূর্ণ, সেই সিদ্ধান্ত আপনারই।",
      ],
    },
  },
];

const faq = {
  en: [
    ["What is A Big Calendar?", "A Big Calendar is a time-management advisor in development. Its aim is to help people understand their time, connect goals to practical actions, and adapt plans through reflection."],
    ["What can I use today?", "Browse the 2026 and 2027 Bangladesh calendars, then create long-term goals and next actions in a private plan. It saves in your browser first and syncs to your account when you sign in. The Eisenhower Matrix guide can help you choose what to do next."],
    ["Are the 2027 holiday dates final?", "The calendar follows the Ministry of Public Administration notice dated 5 November 2026. Dates that depend on moon sighting remain subject to confirmation."],
    ["Who is A Big Calendar for?", "It is being designed for people with different routines and responsibilities, including students, professionals, job seekers, freelancers, and people building personal projects."],
    ["Does A Big Calendar make a schedule for me?", "The product direction is to help you build and revise a plan around your goals and available time. Recommendations should remain editable and under your control."],
    ["How much does A Big Calendar cost?", "No paid plans or prices are published at this stage. Any future pricing will be shown clearly before a paid feature is offered."],
    ["Can I use A Big Calendar in Bangla?", "Yes. Use the language control in the site header to switch between English and Bangla."],
  ],
  bn: [
    ["A Big Calendar কী?", "A Big Calendar তৈরি হচ্ছে একটি সময়-পরিকল্পনা সহায়ক হিসেবে। সময়ের ব্যবহার বুঝতে, লক্ষ্যকে বাস্তব কাজে যুক্ত করতে এবং পর্যালোচনার মাধ্যমে পরিকল্পনা মানিয়ে নিতে এটি সাহায্য করবে।"],
    ["এখন কী ব্যবহার করা যাবে?", "বাংলাদেশের ২০২৬ ও ২০২৭ সালের ক্যালেন্ডার দেখুন, তারপর দীর্ঘমেয়াদি লক্ষ্য ও পরবর্তী কাজ লিখুন। পরিকল্পনা প্রথমে ব্রাউজারে সংরক্ষিত হয়; সাইন ইন করলে অ্যাকাউন্টে সিঙ্ক হয়। কোন কাজ আগে করবেন তা বাছতে আইজেনহাওয়ার ম্যাট্রিক্স গাইডটি পড়তে পারেন।"],
    ["২০২৭ সালের ছুটির তারিখগুলো কি চূড়ান্ত?", "ক্যালেন্ডারটি ৫ নভেম্বর ২০২৬ তারিখের জনপ্রশাসন মন্ত্রণালয়ের প্রজ্ঞাপন অনুসরণ করে। চাঁদ দেখার ওপর নির্ভরশীল তারিখ নিশ্চিত হওয়া সাপেক্ষ।"],
    ["A Big Calendar কার জন্য?", "শিক্ষার্থী, পেশাজীবী, চাকরিপ্রার্থী, ফ্রিল্যান্সার এবং ব্যক্তিগত প্রকল্পে কাজ করা মানুষসহ বিভিন্ন রুটিন ও দায়িত্বের মানুষের জন্য এটি তৈরি হচ্ছে।"],
    ["A Big Calendar কি আমার জন্য সময়সূচি বানাবে?", "পণ্যের লক্ষ্য হলো আপনার লক্ষ্য ও হাতে থাকা সময় অনুযায়ী পরিকল্পনা তৈরি ও পরিমার্জনে সাহায্য করা। যেকোনো পরামর্শ সম্পাদনাযোগ্য থাকবে এবং সিদ্ধান্ত আপনারই হবে।"],
    ["A Big Calendar ব্যবহার করতে কত খরচ?", "এই পর্যায়ে কোনো মূল্যযুক্ত প্যাকেজ বা দাম প্রকাশ করা হয়নি। ভবিষ্যতে কোনো সুবিধার জন্য মূল্য নেওয়া হলে তা আগে স্পষ্টভাবে জানানো হবে।"],
    ["A Big Calendar কি বাংলায় ব্যবহার করা যাবে?", "হ্যাঁ। সাইটের হেডারের ভাষা নিয়ন্ত্রণ থেকে বাংলা ও ইংরেজির মধ্যে বদলাতে পারবেন।"],
  ],
} as const;

const content = {
  about: {
    en: {
      eyebrow: "ABOUT A BIG CALENDAR",
      title: <>Make time for<br /><i>what matters.</i></>,
      intro: "A Big Calendar is a planning and time-management advisor for people with meaningful goals and full lives. It is being built to bring time awareness, goal planning, everyday action, and reflection into one thoughtful process.",
      label: "A calmer way to make progress",
      cards: [
        ["Start with reality", "Understand the time and responsibilities you already have before adding more to the plan."],
        ["Choose with intention", "Connect the next task to a goal that matters, while leaving space for the rest of life."],
        ["Adjust without blame", "Treat a missed plan as useful information. Revise the next step instead of judging the person."],
      ],
      close: "The Bangladesh 2027 calendar is available today. The personal planning and review experience is in development.",
      cta: "Explore the calendar",
    },
    bn: {
      eyebrow: "A BIG CALENDAR সম্পর্কে",
      title: <>গুরুত্বপূর্ণ কাজের<br /><i>জন্য সময় রাখুন।</i></>,
      intro: "A Big Calendar তৈরি হচ্ছে অর্থবহ লক্ষ্য ও ব্যস্ত জীবনের জন্য একটি পরিকল্পনা সহায়ক হিসেবে। সময় সম্পর্কে সচেতনতা, লক্ষ্য, দৈনন্দিন কাজ ও পর্যালোচনাকে একটি সহজ প্রক্রিয়ায় যুক্ত করাই এর উদ্দেশ্য।",
      label: "অগ্রগতির আরও বাস্তব উপায়",
      cards: [
        ["বাস্তবতা দিয়ে শুরু", "পরিকল্পনায় নতুন কাজ যোগ করার আগে আপনার সময় ও দায়িত্বগুলো বুঝে নিন।"],
        ["ভেবে বেছে নিন", "জীবনের অন্য দিকগুলোর জন্য জায়গা রেখেই পরের কাজটিকে গুরুত্বপূর্ণ লক্ষ্যের সঙ্গে যুক্ত করুন।"],
        ["দোষ না দিয়ে বদলান", "পরিকল্পনা না মেলা মানে শেখার তথ্য। নিজেকে বিচার না করে পরের পদক্ষেপটি ঠিক করুন।"],
      ],
      close: "বাংলাদেশের ২০২৭ সালের ক্যালেন্ডার এখন দেখা যাবে। ব্যক্তিগত পরিকল্পনা ও পর্যালোচনার সুবিধাগুলো তৈরি হচ্ছে।",
      cta: "ক্যালেন্ডার দেখুন",
    },
  },
  how: {
    en: {
      eyebrow: "HOW IT WORKS",
      title: <>From a goal to<br /><i>a workable plan.</i></>,
      intro: "A Big Calendar is being designed around a repeatable loop: understand your time, choose a direction, make a realistic plan, then learn from how it went.",
      steps: [
        ["01", "Understand your week", "Map fixed commitments, responsibilities, routines, and the time you can realistically use."],
        ["02", "Define a meaningful outcome", "Describe what you want to change or complete, then choose a suitable planning horizon."],
        ["03", "Break it into next actions", "Shape a monthly milestone, weekly objective, and a few daily actions that fit your capacity."],
        ["04", "Review and revise", "Compare the plan with what happened. Keep what works and adjust what does not."],
      ],
      note: "You stay in control. Plans are meant to be edited, and significant changes should be approved by you.",
      cta: "See the 2027 calendar",
    },
    bn: {
      eyebrow: "যেভাবে কাজ করে",
      title: <>লক্ষ্য থেকে<br /><i>বাস্তব পরিকল্পনায়।</i></>,
      intro: "A Big Calendar তৈরি হচ্ছে একটি পুনরাবৃত্ত পরিকল্পনা-চক্র ঘিরে: সময় বুঝুন, দিক ঠিক করুন, বাস্তবসম্মত পরিকল্পনা করুন, তারপর অভিজ্ঞতা থেকে শিখুন।",
      steps: [
        ["০১", "সপ্তাহটি বুঝুন", "নির্দিষ্ট দায়িত্ব, কাজ, রুটিন ও বাস্তবে ব্যবহার করা সম্ভব এমন সময় চিহ্নিত করুন।"],
        ["০২", "অর্থবহ ফল ঠিক করুন", "কী বদলাতে বা শেষ করতে চান তা লিখুন, তারপর উপযুক্ত পরিকল্পনার সময়সীমা বেছে নিন।"],
        ["০৩", "পরের কাজগুলো ভাগ করুন", "সময়ের সামর্থ্য অনুযায়ী মাসিক মাইলফলক, সাপ্তাহিক লক্ষ্য ও দৈনিক কাজ সাজান।"],
        ["০৪", "পর্যালোচনা করে বদলান", "পরিকল্পনার সঙ্গে বাস্তবে কী হয়েছে মিলিয়ে দেখুন। যা কাজে দেয় রাখুন, যা দেয় না তা বদলান।"],
      ],
      note: "সিদ্ধান্ত আপনার। পরিকল্পনা সম্পাদনা করা যাবে এবং গুরুত্বপূর্ণ পরিবর্তনের অনুমোদন আপনিই দেবেন।",
      cta: "২০২৭ সালের ক্যালেন্ডার দেখুন",
    },
  },
} as const;

export default function MarketingPage({ page }: { page: PageId }) {
  const locale = useSyncExternalStore<Locale>(subscribeLocale, readLocale, () => "en");
  const setLocale = (next: Locale) => {
    window.localStorage.setItem(localeKey, next);
    window.dispatchEvent(new Event("daywise-locale-change"));
  };
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const isBn = locale === "bn";
  return <div className={`daywise-calendar ${isBn ? "daywise-bangla" : ""}`}>
    <SkipLink locale={locale} />
    <Header locale={locale} setLocale={setLocale} active={page} />
    <main id="main-content">
      {page === "about" || page === "how" ? <StoryPage page={page} locale={locale} /> : null}
      {page === "contact" ? <ContactPage locale={locale} /> : null}
      {page === "faq" ? <FaqPage locale={locale} /> : null}
      {page === "blog" ? <BlogPage locale={locale} /> : null}
    </main>
    <SiteFooter locale={locale} />
  </div>;
}

function StoryPage({ page, locale }: { page: "about" | "how"; locale: Locale }) {
  const isBn = locale === "bn";
  const copy = content[page][locale];
  const cards: readonly (readonly [string, string, string])[] = page === "about"
    ? content.about[locale].cards.map(([title, body], index) => [String(index + 1).padStart(2, "0"), title, body])
    : content.how[locale].steps.map(([number, title, body]) => [number, title, body]);
  const note = page === "about" ? content.about[locale].close : content.how[locale].note;
  const actionLabel = page === "about" ? content.about[locale].cta : content.how[locale].cta;
  const sectionTitle = page === "about" ? content.about[locale].label : (isBn ? "ছোট ধাপে, নিজের গতিতে." : "Small steps, at your pace.");
  return <>
    <Reveal><section className="daywise-marketing-hero">
      <div><p className="daywise-eyebrow"><span>A BIG CALENDAR</span>{copy.eyebrow}</p><h1>{copy.title}</h1></div>
      <p className="daywise-marketing-intro">{copy.intro}</p>
    </section></Reveal>
    <Reveal delay={70}><section className="daywise-marketing-body">
      <div className="daywise-section-heading"><div><p className="daywise-eyebrow"><span>{page === "about" ? "01—03" : "01—04"}</span>{page === "about" ? (isBn ? "কেন A Big Calendar" : "WHY A BIG CALENDAR") : (isBn ? "পরিকল্পনার ধাপ" : "THE PLANNING LOOP")}</p><h2>{sectionTitle}<i>.</i></h2></div></div>
      <div className={`daywise-step-grid ${page === "how" ? "daywise-step-grid-four" : ""}`}>{cards.map(([number, title, body]) => <article className="daywise-step-card" key={number}><span>{number}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
      <div className="daywise-story-note"><p>{note}</p><Link className="button button-dark" href="/2027">{actionLabel}<span aria-hidden="true">↗</span></Link></div>
    </section></Reveal>
  </>;
}

function ContactPage({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  return <>
    <Reveal><section className="daywise-marketing-hero">
      <div><p className="daywise-eyebrow"><span>A BIG CALENDAR</span>{isBn ? "যোগাযোগ" : "CONTACT"}</p><h1>{isBn ? <>আপনার কথা<br /><i>জানান।</i></> : <>Let’s make<br /><i>time to talk.</i></>}</h1></div>
      <p className="daywise-marketing-intro">{isBn ? "A Big Calendar-এর উন্নয়নে ব্যবহারকারীদের বাস্তব অভিজ্ঞতা গুরুত্বপূর্ণ। কোন পরিকল্পনার সমস্যা আপনার সময় নেয়, বা কোন সুবিধাটি আপনার কাজে আসবে—তা ভেবে দেখুন।" : "A Big Calendar should be shaped around real planning challenges. Think about what makes it hard to use your time as you intend, or what would make a planning tool more useful to you."}</p>
    </section></Reveal>
    <Reveal delay={70}><section className="daywise-contact-grid">
      <article><span className="daywise-section-number">01</span><div><h2>{isBn ? "ক্যালেন্ডার দিয়ে শুরু করুন" : "Start with the calendar"}</h2><p>{isBn ? "বাংলাদেশের ২০২৭ সালের মাস, দিন ও সরকারি ছুটির পাতা দেখুন।" : "Browse the Bangladesh 2027 month, day, and government holiday pages."}</p><Link className="daywise-text-link" href="/2027">{isBn ? "ক্যালেন্ডার দেখুন" : "Explore the calendar"}<span>↗</span></Link></div></article>
      <article><span className="daywise-section-number">02</span><div><h2>{isBn ? "পরিকল্পনার পদ্ধতি জানুন" : "Learn about the approach"}</h2><p>{isBn ? "A Big Calendar কীভাবে লক্ষ্য ও দৈনন্দিন কাজকে যুক্ত করার পরিকল্পনা করছে, তা পড়ুন।" : "Read how A Big Calendar is designed to connect goals with everyday actions."}</p><Link className="daywise-text-link" href="/how-it-works">{isBn ? "যেভাবে কাজ করে" : "How it works"}<span>↗</span></Link></div></article>
      <article className="daywise-contact-note"><span className="daywise-section-number">03</span><div><h2>{isBn ? "সরাসরি সহায়তা" : "Direct support"}</h2><p>{isBn ? "সরাসরি যোগাযোগের ঠিকানা এখনও প্রকাশ করা হয়নি। চালু না থাকা ইমেইল ঠিকানা দেওয়ার বদলে, যোগাযোগের মাধ্যম প্রস্তুত হলে এখানে যুক্ত করা হবে।" : "A direct support address has not been published yet. We’ll add a working contact channel here when one is ready."}</p><Link className="daywise-text-link" href="/faq">{isBn ? "সাধারণ প্রশ্ন দেখুন" : "Read the FAQs"}<span>↗</span></Link></div></article>
    </section></Reveal>
  </>;
}

function FaqPage({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  return <>
    <Reveal><section className="daywise-marketing-hero daywise-marketing-hero-compact">
      <div><p className="daywise-eyebrow"><span>A BIG CALENDAR</span>{isBn ? "সাধারণ প্রশ্ন" : "FREQUENTLY ASKED QUESTIONS"}</p><h1>{isBn ? <>জানুন, তারপর<br /><i>পরিকল্পনা করুন।</i></> : <>A few things<br /><i>to know.</i></>}</h1></div>
      <p className="daywise-marketing-intro">{isBn ? "A Big Calendar এখন কী দেয়, আর কোন সুবিধাগুলো তৈরি হচ্ছে—তার স্পষ্ট উত্তর এখানে।" : "Clear answers about what A Big Calendar offers today and what is still being built."}</p>
    </section></Reveal>
    <Reveal delay={70}><FaqAccordion items={faq[locale]} /></Reveal>
  </>;
}

function BlogPage({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  return <>
    <Reveal><section className="daywise-marketing-hero daywise-marketing-hero-compact">
      <div><p className="daywise-eyebrow"><span>A BIG CALENDAR</span>{isBn ? "পড়ুন ও ভাবুন" : "THE JOURNAL"}</p><h1>{isBn ? <>ভাবনার জন্য<br /><i>কিছু সময়।</i></> : <>Notes for a<br /><i>more considered week.</i></>}</h1></div>
      <p className="daywise-marketing-intro">{isBn ? "লক্ষ্য, সময় ও বাস্তব জীবনের পরিকল্পনা নিয়ে ব্যবহারিক লেখা—কোনো দ্রুত সমাধানের প্রতিশ্রুতি নয়।" : "Practical notes on goals, time, and planning around real life—without quick-fix promises."}</p>
    </section></Reveal>
    <Reveal delay={70}><section className="daywise-blog-grid">{posts.map((post, index) => { const article = post[locale]; return <Link className="daywise-blog-card" href={`/blog/${post.slug}`} key={post.slug}><span>{String(index + 1).padStart(2, "0")} <i>·</i> {isBn ? "পরিকল্পনার নোট" : "PLANNING NOTES"}</span><h2>{article.title}</h2><p>{article.excerpt}</p><b>{isBn ? "লেখাটি পড়ুন" : "Read the article"}<i>↗</i></b></Link>; })}</section></Reveal>
  </>;
}

export function BlogArticlePage({ slug }: { slug: string }) {
  const locale = useSyncExternalStore<Locale>(subscribeLocale, readLocale, () => "en");
  const setLocale = (next: Locale) => { window.localStorage.setItem(localeKey, next); window.dispatchEvent(new Event("daywise-locale-change")); };
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const isBn = locale === "bn";
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) return null;
  const article = post[locale];
  return <div className={`daywise-calendar ${isBn ? "daywise-bangla" : ""}`}>
    <SkipLink locale={locale} />
    <Header locale={locale} setLocale={setLocale} active="blog" />
    <main id="main-content"><Reveal><article className="daywise-article">
      <Link className="daywise-text-link daywise-article-back" href="/blog">{isBn ? "সব লেখা" : "All journal notes"}<span>↗</span></Link>
      <p className="daywise-eyebrow"><span>A BIG CALENDAR</span>{isBn ? "পরিকল্পনার নোট" : "PLANNING NOTES"}</p>
      <h1>{article.title}<i>.</i></h1>
      <p className="daywise-article-intro">{article.excerpt}</p>
      <div className="daywise-article-body">{article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      <div className="daywise-article-cta"><p>{isBn ? "সামনের বছরটি এক নজরে দেখুন।" : "Start with the year ahead."}</p><Link className="button button-dark" href="/2027">{isBn ? "২০২৭ সালের ক্যালেন্ডার" : "Explore the 2027 calendar"}<span aria-hidden="true">↗</span></Link><Link className="daywise-text-link" href="/plan">{isBn ? "লক্ষ্য ও পরবর্তী কাজ লিখুন" : "Turn this into a goal and next action"}<span aria-hidden="true">↗</span></Link></div>
    </article></Reveal></main>
    <SiteFooter locale={locale} />
  </div>;
}

