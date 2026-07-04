"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import confetti from "canvas-confetti";

// Types
export type UserRole = "Participant" | "Mentor" | "Judge";

export interface UserProfile {
  id: string;
  name: string;
  college: string;
  teamName?: string;
  role: UserRole;
  photoUrl: string;
  skills: string[];
  techStack: string[];
  interests: string[];
}

export type EventStage = "REGISTRATION" | "OPENING" | "HACKING" | "LUNCH" | "JUDGING" | "COMPLETED";

export interface HackathonEvent {
  name: string;
  venue: string;
  date: string;
  countdown: string;
  status: "LIVE" | "COMPLETED" | "UPCOMING";
  stage: EventStage;
  progressPercent: number;
  milestoneText: string;
  stats: {
    teams: number;
    participants: number;
    connections: number;
    posts: number;
  };
}

export interface FeedPost {
  id: string;
  name: string;
  role: string;
  avatar: string;
  timestamp: string;
  text: string;
  image?: string;
  likes: number;
  liked: boolean;
  bookmarked: boolean;
  type: "participant" | "organizer" | "mentor" | "judge";
}

export interface Connection {
  id: string;
  name: string;
  college: string;
  role: UserRole;
  skills: string[];
  techStack: string[];
  interests: string[];
  photoUrl: string;
  status: "connect" | "requested" | "connected";
  aiReason?: string;
}

export interface TeamProject {
  id: string;
  teamName: string;
  projectName: string;
  bannerColor: string;
  members: string[];
  problemStatement: string;
  techStack: string[];
  githubUrl: string;
  demoUrl: string;
  updates: string[];
  likes: number;
  liked: boolean;
  bookmarked: boolean;
}

export interface JuryMentor {
  id: string;
  name: string;
  company: string;
  designation: string;
  photoUrl: string;
  expertise: string[];
  linkedin: string;
  availability: "Available" | "Busy";
  mentoringRequested: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  time: string;
  priority: "High" | "Normal";
}

export interface NotificationItem {
  id: string;
  icon: string;
  title: string;
  message: string;
  time: string;
}

interface MockDbContextType {
  user: UserProfile | null;
  login: (provider: "google" | "github" | "phone", role?: UserRole) => void;
  logout: () => void;
  isOnboarded: boolean;
  completeOnboarding: (data: Omit<UserProfile, "id" | "photoUrl" | "skills" | "techStack" | "interests">) => void;
  eventState: HackathonEvent;
  setEventStage: (stage: EventStage) => void;
  posts: FeedPost[];
  addPost: (text: string, image?: string) => void;
  likePost: (id: string) => void;
  bookmarkPost: (id: string) => void;
  connections: Connection[];
  sendConnectionRequest: (id: string) => void;
  acceptConnectionRequest: (id: string) => void;
  projects: TeamProject[];
  likeProject: (id: string) => void;
  bookmarkProject: (id: string) => void;
  mentors: JuryMentor[];
  requestMentoring: (id: string) => void;
  announcements: Announcement[];
  notifications: NotificationItem[];
  addNotification: (icon: string, title: string, message: string) => void;
  clearNotification: (id: string) => void;
  activityTicker: string[];
  submitFeedback: (stars: number, emoji: string, comments: string) => void;
  feedbackSubmitted: boolean;
  askAI: (query: string) => { reply: string; links?: { label: string; url: string }[] };
  aiHistory: { query: string; reply: string }[];
}

const MockDbContext = createContext<MockDbContextType | undefined>(undefined);

// Initial Data
const INITIAL_POSTS: FeedPost[] = [
  {
    id: "post-1",
    name: "Aarav Sharma",
    role: "Organizer",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
    timestamp: "2 mins ago",
    text: "📢 Hey everyone! The WiFi SSID has been updated. Please connect to 'CrewSpace_5G' using the password 'hackfest2026'. Happy hacking! 🚀",
    likes: 42,
    liked: false,
    bookmarked: false,
    type: "organizer",
  },
  {
    id: "post-2",
    name: "Sophia Patel",
    role: "Mentor",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
    timestamp: "15 mins ago",
    text: "Stuck on Firebase real-time database listeners or Framer Motion transitions? Catch me near the Mentor Desk at Hall B. Free for reviews! 💻✨",
    likes: 18,
    liked: false,
    bookmarked: false,
    type: "mentor",
  },
  {
    id: "post-3",
    name: "Team TechVanguards",
    role: "Participant",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    timestamp: "45 mins ago",
    text: "Just finalized our project architecture! We're building a decentralised logistics dashboard with Apple UI styling. Shoutout to the organizers for the amazing coffee. ☕🔥",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80",
    likes: 54,
    liked: false,
    bookmarked: false,
    type: "participant",
  },
  {
    id: "post-4",
    name: "Dr. Vikram Seth",
    role: "Judge",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
    timestamp: "1 hour ago",
    text: "A friendly reminder to all participants: when presenting to judges, focus on the user problem and live demo, not slide decks. Good luck!",
    likes: 29,
    liked: false,
    bookmarked: false,
    type: "judge",
  },
];

const INITIAL_CONNECTIONS: Connection[] = [
  {
    id: "user-c1",
    name: "Rohan Verma",
    college: "IIT Bombay",
    role: "Participant",
    skills: ["React", "Node.js", "GraphQL"],
    techStack: ["Next.js", "Tailwind", "PostgreSQL"],
    interests: ["EdTech", "SaaS"],
    photoUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    status: "connect",
    aiReason: "You both use React & build AI tools.",
  },
  {
    id: "user-c2",
    name: "Priya Nair",
    college: "BITS Pilani",
    role: "Participant",
    skills: ["Python", "TensorFlow", "FastAPI"],
    techStack: ["React", "PyTorch", "MongoDB"],
    interests: ["Healthcare AI", "BioTech"],
    photoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    status: "connect",
    aiReason: "You both build AI applications.",
  },
  {
    id: "user-c3",
    name: "Kabir Mehta",
    college: "Delhi Technological University",
    role: "Participant",
    skills: ["Solidity", "Rust", "TypeScript"],
    techStack: ["Web3.js", "Ethereum", "Next.js"],
    interests: ["DeFi", "Smart Contracts"],
    photoUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    status: "connect",
    aiReason: "You both know Next.js & TypeScript.",
  },
  {
    id: "user-c4",
    name: "Ananya Iyer",
    college: "VIT Vellore",
    role: "Participant",
    skills: ["Framer Motion", "TailwindCSS", "UI Design"],
    techStack: ["Figma", "React", "Next.js"],
    interests: ["Design Systems", "Web Apps"],
    photoUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80",
    status: "connect",
    aiReason: "You both focus on high-fidelity Apple-like UI.",
  },
];

const INITIAL_PROJECTS: TeamProject[] = [
  {
    id: "proj-1",
    teamName: "Alpha Crew",
    projectName: "EcoTrace AI",
    bannerColor: "from-green-500/20 to-emerald-500/5",
    members: ["Priya Nair", "Rohan Verma"],
    problemStatement: "Tracking carbon emissions in complex supply chain logistics using real-time IoT and predictive AI.",
    techStack: ["Python", "TensorFlow", "React", "Firebase"],
    githubUrl: "https://github.com/crewspace/ecotrace-ai",
    demoUrl: "https://ecotrace-demo.vercel.app",
    updates: ["Uploaded core model architecture", "Finalized dashboard components"],
    likes: 35,
    liked: false,
    bookmarked: false,
  },
  {
    id: "proj-2",
    teamName: "DeFi Wizards",
    projectName: "Sovereign Pay",
    bannerColor: "from-blue-500/20 to-violet-500/5",
    members: ["Kabir Mehta", "Anish Sen"],
    problemStatement: "A gasless micropayment gateway using Account Abstraction and stablecoins for content creators.",
    techStack: ["Solidity", "Rust", "Next.js", "Tailwind"],
    githubUrl: "https://github.com/crewspace/sovereign-pay",
    demoUrl: "https://sovereign-pay.vercel.app",
    updates: ["Deployed smart contracts on testnet", "Hooked up wallet login"],
    likes: 24,
    liked: false,
    bookmarked: false,
  },
  {
    id: "proj-3",
    teamName: "Pixel Pioneers",
    projectName: "CrewSpace OS",
    bannerColor: "from-purple-500/20 to-pink-500/5",
    members: ["Ananya Iyer", "Self"],
    problemStatement: "A premium social operating system that unites physical hackathon participants in real-time.",
    techStack: ["Next.js", "Framer Motion", "TailwindCSS", "Firebase"],
    githubUrl: "https://github.com/crewspace/crewspace",
    demoUrl: "https://crewspace.vercel.app",
    updates: ["Completed design tokens", "Implemented animated feed ticker"],
    likes: 88,
    liked: false,
    bookmarked: false,
  },
];

const INITIAL_MENTORS: JuryMentor[] = [
  {
    id: "mentor-1",
    name: "Sophia Patel",
    company: "Google",
    designation: "Senior Staff Developer Advocate",
    photoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80",
    expertise: ["Firebase", "Google Cloud", "System Design"],
    linkedin: "https://linkedin.com/in/sophia-patel-mock",
    availability: "Available",
    mentoringRequested: false,
  },
  {
    id: "mentor-2",
    name: "David Kim",
    company: "Vercel",
    designation: "Principal Design Engineer",
    photoUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80",
    expertise: ["Next.js", "Tailwind CSS", "Animations"],
    linkedin: "https://linkedin.com/in/david-kim-mock",
    availability: "Available",
    mentoringRequested: false,
  },
  {
    id: "mentor-3",
    name: "Dr. Vikram Seth",
    company: "Sequoia India",
    designation: "Managing Partner & AI Lead",
    photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80",
    expertise: ["Pitching", "AI Models", "Scaling"],
    linkedin: "https://linkedin.com/in/vikram-seth-mock",
    availability: "Busy",
    mentoringRequested: false,
  },
];

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann-1",
    title: "🍕 Lunch is Served!",
    description: "Head over to the main dining hall. We have classic woodfired pizza (with vegan/gluten-free options) and cold brew coffee. Grab a bite and recharge!",
    time: "1:15 PM",
    priority: "High",
  },
  {
    id: "ann-2",
    title: "💡 Mentor Checkpoint",
    description: "Mentors are now roaming around Hall A and B. Look out for the purple tags if you need pitch practice or code debugging.",
    time: "3:00 PM",
    priority: "Normal",
  },
];

const TICKER_POOL = [
  "🔥 Team Alpha uploaded their MVP draft",
  "🤝 Rahul connected with Priya Nair",
  "👨‍🏫 Mentor Sophia Patel is now Available",
  "🚀 18 new participants checked in at Hall A",
  "🍕 Pizza delivery has arrived in the dining lounge",
  "🔥 Team DeFi Wizards deployed their first contract",
  "🏆 Jury Vikram Seth started code reviews",
  "📢 Venue announcement: workshop in Hall B starting in 15 mins",
  "✨ Ananya bookmarked Sovereign Pay",
];

// Helper to format date relative to current year
const getHackathonDate = () => {
  return "Oct 24-25, 2026";
};

export const MockDbProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Authentication State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isOnboarded, setIsOnboarded] = useState(false);

  const [eventState, setEventState] = useState<HackathonEvent>({
    name: "Talent Hunt 2K26 Vynedam",
    venue: "Mallareddy University",
    date: "July 4, 2026",
    countdown: "31:00:00",
    status: "LIVE",
    stage: "HACKING",
    progressPercent: 64.5,
    milestoneText: "🚀 Talent Hunt in progress!",
    stats: {
      teams: 24,
      participants: 120,
      connections: 45,
      posts: 4,
    },
  });

  // Pages States
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_POSTS);
  const [connections, setConnections] = useState<Connection[]>(INITIAL_CONNECTIONS);
  const [projects, setProjects] = useState<TeamProject[]>(INITIAL_PROJECTS);
  const [mentors, setMentors] = useState<JuryMentor[]>(INITIAL_MENTORS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activityTicker, setActivityTicker] = useState<string[]>([
    "🔥 Rohan connected with Kabir Mehta",
    "✨ Pixel Pioneers uploaded their design preview",
    "📢 Pitch guidelines published",
  ]);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [aiHistory, setAiHistory] = useState<{ query: string; reply: string }[]>([]);

  // Load state on mount
  useEffect(() => {
    const cachedUser = localStorage.getItem("cs_user");
    const cachedOnboard = localStorage.getItem("cs_onboarded");
    const cachedFeedback = localStorage.getItem("cs_feedback_submitted");

    if (cachedUser) {
      setUser(JSON.parse(cachedUser));
    }
    if (cachedOnboard === "true") {
      setIsOnboarded(true);
    }
    if (cachedFeedback === "true") {
      setFeedbackSubmitted(true);
    }
  }, []);

  // Timer Countdown Simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setEventState((prev) => {
        if (prev.stage === "COMPLETED") return prev;

        const parts = prev.countdown.split(":");
        let h = parseInt(parts[0]);
        let m = parseInt(parts[1]);
        let s = parseInt(parts[2]);

        s--;
        if (s < 0) {
          s = 59;
          m--;
          if (m < 0) {
            m = 59;
            h--;
            if (h < 0) {
              h = 0;
              m = 0;
              s = 0;
            }
          }
        }

        const totalSecs = 36 * 3600; // 36 hours total duration
        const remainingSecs = h * 3600 + m * 60 + s;

        // Auto complete when reaches 0
        let stage: EventStage = prev.stage;
        let status = prev.status;
        if (remainingSecs <= 0 && prev.status !== "COMPLETED") {
          stage = "COMPLETED";
          status = "COMPLETED";
          // Trigger confetti
          setTimeout(() => {
            confetti({
              particleCount: 200,
              spread: 100,
              origin: { y: 0.5 },
            });
          }, 100);
        }

        // Calculate milestone text
        let milestoneText = "🚀 Let the hacking begin!";
        const hoursRemaining = remainingSecs / 3600;
        if (remainingSecs <= 0) {
          milestoneText = "🏁 Hackathon Completed!";
        } else if (hoursRemaining <= 0.25) {
          milestoneText = "🔥 Submission closes soon.";
        } else if (hoursRemaining <= 1) {
          milestoneText = "⏰ Final Hour — Prepare your demo.";
        } else if (hoursRemaining <= 12) {
          milestoneText = "⚡ Final Sprint!";
        } else if (hoursRemaining <= 24) {
          milestoneText = "💡 Keep building!";
        }

        // Calculate progress percentage
        const elapsed = totalSecs - remainingSecs;
        const progressPercent = Math.min(Math.max(parseFloat(((elapsed / totalSecs) * 100).toFixed(1)), 0), 100);

        const pad = (num: number) => String(num).padStart(2, "0");
        return {
          ...prev,
          stage,
          status,
          countdown: `${pad(h)}:${pad(m)}:${pad(s)}`,
          progressPercent,
          milestoneText,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Simulated background activity (Live Ticker and Random Notification Updates)
  useEffect(() => {
    if (!isOnboarded) return;

    const interval = setInterval(() => {
      // 1. Ticker Update
      const randomTickerIndex = Math.floor(Math.random() * TICKER_POOL.length);
      const action = TICKER_POOL[randomTickerIndex];
      setActivityTicker((prev) => [action, ...prev.slice(0, 10)]);

      // 2. Stats increments
      setEventState((prev) => {
        const connInc = Math.random() > 0.7 ? 1 : 0;
        const partInc = Math.random() > 0.85 ? 1 : 0;
        return {
          ...prev,
          stats: {
            ...prev.stats,
            connections: prev.stats.connections + connInc,
            participants: prev.stats.participants + partInc,
          },
        };
      });

      // 3. Random Notifications sometimes
      if (Math.random() > 0.85) {
        const names = ["Aarav", "Tanya", "Kabir", "Meera", "Vikram"];
        const randName = names[Math.floor(Math.random() * names.length)];
        const alerts = [
          { icon: "🍕", title: "Snacks Ready!", message: "Cold drinks and cookies are available at the cafeteria." },
          { icon: "👨‍🏫", title: "Mentor Available", message: `Mentor ${randName} is now free in Hall A.` },
          { icon: "🔥", title: "New Project", message: "Team ByteSized posted their project details." },
        ];
        const alert = alerts[Math.floor(Math.random() * alerts.length)];
        addNotification(alert.icon, alert.title, alert.message);
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [isOnboarded]);

  // Auth Operations
  const login = (provider: "google" | "github" | "phone", selectedRole: UserRole = "Participant") => {
    const mockUser: UserProfile = {
      id: "user-self",
      name: provider === "google" ? "Alex Rivera" : provider === "github" ? "alex_rivera" : "Alex Mobile",
      college: "",
      role: selectedRole,
      photoUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
      skills: [],
      techStack: [],
      interests: [],
    };
    setUser(mockUser);
    localStorage.setItem("cs_user", JSON.stringify(mockUser));
  };

  const logout = () => {
    setUser(null);
    setIsOnboarded(false);
    setFeedbackSubmitted(false);
    localStorage.removeItem("cs_user");
    localStorage.removeItem("cs_onboarded");
    localStorage.removeItem("cs_feedback_submitted");
  };

  const completeOnboarding = (data: Omit<UserProfile, "id" | "photoUrl" | "skills" | "techStack" | "interests">) => {
    if (!user) return;
    
    // Assign typical skills/stacks depending on onboarding inputs
    let skills: string[] = ["React", "TypeScript", "TailwindCSS"];
    let techStack: string[] = ["Next.js", "Framer Motion", "CSS"];
    let interests: string[] = ["Hackathons", "Design Systems"];

    if (data.role === "Mentor") {
      skills = ["Architecture", "Scalability", "Firebase"];
      techStack = ["Google Cloud", "PostgreSQL", "React"];
      interests = ["Mentoring", "Investing"];
    } else if (data.role === "Judge") {
      skills = ["Product Strategy", "Pitching", "UX Review"];
      techStack = ["AI Models", "SaaS Infrastructure"];
      interests = ["Seed Funding", "Incubators"];
    }

    const updatedUser: UserProfile = {
      ...user,
      name: data.name,
      college: data.college,
      teamName: data.teamName,
      role: data.role,
      skills,
      techStack,
      interests,
    };

    setUser(updatedUser);
    setIsOnboarded(true);
    localStorage.setItem("cs_user", JSON.stringify(updatedUser));
    localStorage.setItem("cs_onboarded", "true");

    // Success Confetti!
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ["#8B5CF6", "#A855F7", "#22C55E"],
    });

    addNotification("🎉", "Joined Event!", `Welcome to ${eventState.name}, ${data.name}! You are in.`);
  };

  // Event State Changes
  const setEventStage = (stage: EventStage) => {
    setEventState((prev) => {
      let status = prev.status;
      let progressPercent = prev.progressPercent;
      let milestoneText = prev.milestoneText;
      let countdown = prev.countdown;

      if (stage === "COMPLETED") {
        status = "COMPLETED";
        progressPercent = 100;
        milestoneText = "🏁 Hackathon Completed!";
        countdown = "00:00:00";
      } else if (stage === "REGISTRATION") {
        progressPercent = 0;
        milestoneText = "🚀 Registration is now OPEN!";
        countdown = "36:00:00";
      } else if (stage === "OPENING") {
        progressPercent = 5;
        milestoneText = "🎬 Opening Ceremony underway!";
        countdown = "35:30:00";
      } else if (stage === "HACKING") {
        progressPercent = 10;
        milestoneText = "🚀 Let the hacking begin!";
        countdown = "32:00:00";
      } else if (stage === "LUNCH") {
        progressPercent = 50;
        milestoneText = "🍕 Lunch is served!";
        countdown = "18:00:00";
      } else if (stage === "JUDGING") {
        progressPercent = 90;
        milestoneText = "🏆 Judging is starting!";
        countdown = "01:30:00";
      }

      return {
        ...prev,
        stage,
        status,
        progressPercent,
        milestoneText,
        countdown,
      };
    });

    // Notify user of timeline advance
    const messages: Record<EventStage, string> = {
      REGISTRATION: "Registration is now OPEN!",
      OPENING: "Opening Ceremony has commenced in Auditorium A!",
      HACKING: "Hacking has officially started! 36 Hours remaining.",
      LUNCH: "Lunch is being served in the dining hall.",
      JUDGING: "Judging has started. Prepare your Github links!",
      COMPLETED: "Event is completed! Certificates are now available in your Profile.",
    };

    addNotification("📢", "Timeline Update", messages[stage]);

    if (stage === "COMPLETED") {
      // Big confetti drop
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.5 },
      });
    }
  };

  // Feed Operations
  const addPost = (text: string, image?: string) => {
    if (!user) return;
    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      name: user.name,
      role: user.role,
      avatar: user.photoUrl,
      timestamp: "Just now",
      text,
      image,
      likes: 0,
      liked: false,
      bookmarked: false,
      type: user.role.toLowerCase() as FeedPost["type"],
    };

    setPosts((prev) => [newPost, ...prev]);
    setEventState((prev) => ({
      ...prev,
      stats: { ...prev.stats, posts: prev.stats.posts + 1 },
    }));

    addNotification("✍️", "Post Published", "Your update is live on the CrewSpace feed.");
  };

  const likePost = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          return {
            ...p,
            likes: p.liked ? p.likes - 1 : p.likes + 1,
            liked: !p.liked,
          };
        }
        return p;
      })
    );
  };

  const bookmarkPost = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, bookmarked: !p.bookmarked } : p))
    );
  };

  // Connection Requests & Acceptance simulation
  const sendConnectionRequest = (id: string) => {
    setConnections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "requested" } : c))
    );

    addNotification("🤝", "Request Sent", "Connection request sent successfully.");

    // Simulation: Target user accepts after 4 seconds
    setTimeout(() => {
      setConnections((prev) => {
        const target = prev.find((c) => c.id === id);
        if (target && target.status === "requested") {
          // Trigger confetti for match
          confetti({
            particleCount: 50,
            spread: 40,
            colors: ["#8B5CF6", "#A855F7"],
            origin: { y: 0.8 },
          });

          // Add notification
          addNotification("🤝", "Connected!", `You and ${target.name} are now connected!`);

          // Increment connections stats
          setEventState((eventPrev) => ({
            ...eventPrev,
            stats: {
              ...eventPrev.stats,
              connections: eventPrev.stats.connections + 1,
            },
          }));

          return prev.map((c) => (c.id === id ? { ...c, status: "connected" } : c));
        }
        return prev;
      });
    }, 4000);
  };

  const acceptConnectionRequest = (id: string) => {
    setConnections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "connected" } : c))
    );
    setEventState((prev) => ({
      ...prev,
      stats: { ...prev.stats, connections: prev.stats.connections + 1 },
    }));

    addNotification("🤝", "Connection Approved", "You accepted the connection request.");
  };

  // Projects Operations
  const likeProject = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          return {
            ...p,
            likes: p.liked ? p.likes - 1 : p.likes + 1,
            liked: !p.liked,
          };
        }
        return p;
      })
    );
  };

  const bookmarkProject = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, bookmarked: !p.bookmarked } : p))
    );
  };

  // Mentors Operations
  const requestMentoring = (id: string) => {
    setMentors((prev) => {
      const isRequested = prev.find((m) => m.id === id)?.mentoringRequested;
      
      if (!isRequested) {
        addNotification("👨‍🏫", "Request Submitted", "Your mentoring slot request has been sent to the Jury.");
      }

      return prev.map((m) =>
        m.id === id ? { ...m, mentoringRequested: !m.mentoringRequested } : m
      );
    });
  };

  // Notifications Operations
  const addNotification = (icon: string, title: string, message: string) => {
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random()}`,
      icon,
      title,
      message,
      time: "Just now",
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // Automatically remove after 5 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== newNotif.id));
    }, 5000);
  };

  const clearNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Feedback Operations
  const submitFeedback = (stars: number, emoji: string, comments: string) => {
    setFeedbackSubmitted(true);
    localStorage.setItem("cs_feedback_submitted", "true");
    addNotification("⭐", "Feedback Received", "Thank you for reviewing CrewSpace!");
    
    confetti({
      particleCount: 70,
      spread: 60,
      colors: ["#22C55E", "#8B5CF6"],
    });
  };

  // AI Assistant Engine
  const askAI = (query: string) => {
    const q = query.toLowerCase().trim();
    let reply = "";
    let links: { label: string; url: string }[] = [];

    if (q.includes("lunch") || q.includes("food") || q.includes("eat")) {
      reply = "🍕 Lunch is currently being served in the Main Dining lounge. Organizers announced delicious woodfired pizza and cold brew is available! You can find the map in the Map tab.";
      links = [{ label: "View Event Map", url: "/space?tab=map" }];
    } else if (q.includes("hall") || q.includes("map") || q.includes("venue") || q.includes("restroom") || q.includes("toilet")) {
      reply = "📍 CrewSpace includes a static event map. Hall A hosts hacking tables, Hall B has the Mentor desk and restrooms, while the Entrance and Help Desk are at the south side.";
      links = [{ label: "View Map", url: "/space?tab=map" }];
    } else if (q.includes("react") || q.includes("next.js") || q.includes("javascript") || q.includes("typescript")) {
      reply = "💻 There are several participants matching React/Next.js! Priya Nair (BITS Pilani) and Rohan Verma (IIT Bombay) both specialize in Next.js development. Tap below to connect with them.";
      links = [{ label: "Find Connections", url: "/space?tab=network" }];
    } else if (q.includes("ai") || q.includes("artificial intelligence") || q.includes("model") || q.includes("python")) {
      reply = "🤖 Team Alpha is currently building 'EcoTrace AI', an IoT/AI supply-carbon emissions tracker. You can also connect with Priya Nair, who is building machine learning algorithms.";
      links = [
        { label: "View Team Showcase", url: "/space?tab=showcase" },
        { label: "Network suggestions", url: "/space?tab=network" }
      ];
    } else if (q.includes("announcement") || q.includes("miss") || q.includes("happen")) {
      reply = "📢 You missed: '🍕 Lunch is Served!' (1:15 PM) and '💡 Mentor Checkpoint' (3:00 PM). Pinned updates can be found in the Live Feed.";
      links = [{ label: "Go to Live Feed", url: "/space?tab=feed" }];
    } else if (q.includes("certificate") || q.includes("pdf") || q.includes("winner")) {
      if (eventState.stage === "COMPLETED") {
        reply = "🏆 The hackathon has completed! Your custom participation certificate is generated and ready to download under your Profile.";
        links = [{ label: "Get Certificate", url: "/space?tab=profile" }];
      } else {
        reply = "⏳ Certificates will automatically generate as soon as the event status is updated to 'COMPLETED' by organizers. Tap the timeline to simulate ending the event!";
        links = [{ label: "Check Profile", url: "/space?tab=profile" }];
      }
    } else if (q.includes("mentor") || q.includes("help") || q.includes("stuck")) {
      reply = "👨‍🏫 Sophia Patel (Google) and David Kim (Vercel) are currently 'Available' for mentoring requests. Tap below to invite a mentor to your table.";
      links = [{ label: "View Jury & Mentors", url: "/space?tab=jury" }];
    } else {
      reply = "✨ I am CrewSpace AI, your digital hackathon guide. Ask me questions about: \n- WiFi passwords or Lunch schedules\n- Where Hall B or restrooms are located\n- Who knows React/Flutter\n- Active AI projects in the showcase\n- Requesting mentors.";
    }

    const item = { query, reply };
    setAiHistory((prev) => [...prev, item]);
    return { reply, links };
  };

  return (
    <MockDbContext.Provider
      value={{
        user,
        login,
        logout,
        isOnboarded,
        completeOnboarding,
        eventState,
        setEventStage,
        posts,
        addPost,
        likePost,
        bookmarkPost,
        connections,
        sendConnectionRequest,
        acceptConnectionRequest,
        projects,
        likeProject,
        bookmarkProject,
        mentors,
        requestMentoring,
        announcements,
        notifications,
        addNotification,
        clearNotification,
        activityTicker,
        submitFeedback,
        feedbackSubmitted,
        askAI,
        aiHistory,
      }}
    >
      {children}
    </MockDbContext.Provider>
  );
};

export const useMockDb = () => {
  const context = useContext(MockDbContext);
  if (!context) {
    throw new Error("useMockDb must be used within a MockDbProvider");
  }
  return context;
};
