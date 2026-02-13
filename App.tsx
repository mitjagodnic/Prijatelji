import React, { useState, useEffect } from 'react';
import { User, Module, LeaderboardEntry, LayerType, ResourceLink, Notification } from './types';
import { GamificationHeader } from './components/GamificationHeader';
import { Dashboard } from './components/Dashboard';
import { ModuleView } from './components/ModuleView';
import { BookingModal } from './components/BookingModal';
import { ToolsModal } from './components/ToolsModal';
import { DailyRewardModal } from './components/DailyRewardModal';

// Mock Data Translated
const INITIAL_USER: User = {
  id: 'u1',
  name: 'Ana Novak',
  email: 'ana@podjetje.si',
  company: 'Inovativno Podjetje d.o.o.',
  role: 'employee',
  xp: 1250,
  level: 4,
  streakDays: 4, 
  badges: ['Prvi korak', 'Mojster besede', 'Video Star'],
};

const INITIAL_MODULES_DATA: Module[] = [
  // --- OBSTOJEČI MODULI ---
  {
    id: 'm1',
    title: 'Filter "In kaj potem?"',
    description: 'Storytelling vs. Storydoing. Nehajte objavljati "korporativna obvestila" in začnite ustvarjati človeško relevantnost.',
    category: 'Mindset',
    difficulty: 'Beginner',
    isLocked: false,
    progress: 0,
    xpReward: 50,
  },
  {
    id: 'm2',
    title: 'Novinar s prenosnikom',
    description: 'Ne potrebujete filmske ekipe. Naučite se voditi 5-minutni intervju s sodelavcem z uporabo spletne kamere.',
    category: 'Skill',
    difficulty: 'Intermediate',
    isLocked: true,
    progress: 0,
    xpReward: 75,
  },
  {
    id: 'm3',
    title: 'Študija primera: Heroj',
    description: 'Študija primera ni PDF s statistiko. Je herojovo potovanje. Vaša stranka je heroj, vaše podjetje je meč.',
    category: 'Execution',
    difficulty: 'Advanced',
    isLocked: true,
    progress: 0,
    xpReward: 100,
  },
  
  // --- NOVI MODULI IZ BESEDILA (PART 1: STRATEGIJA & MINDSET) ---
  {
    id: 'm8',
    title: 'Strateški Okvir: Bodi-Naredi-Povej',
    description: 'Obrnite marketinški lijak. Najprej definirajte "Kdo ste" (Bodi), nato to dokažite z dejanji (Naredi) in šele nato komunicirajte (Povej).',
    category: 'Strategy',
    difficulty: 'Advanced',
    isLocked: true,
    progress: 0,
    xpReward: 150,
  },
  {
    id: 'm9',
    title: 'Ekonomija Zaupanja & BS Detektor',
    description: 'Zakaj zaupanje v medije pada, zaupanje v zaposlene pa raste? Razumevanje "Trust Economy" in zakaj loščen korporativni govor odbija kupce.',
    category: 'Mindset',
    difficulty: 'Beginner',
    isLocked: true,
    progress: 0,
    xpReward: 50,
  },

  // --- NOVI MODULI IZ BESEDILA (PART 2: EXECUTION & SKILL) ---
  {
    id: 'm10',
    title: 'Novinarski Marketing: Vaš "Beat"',
    description: 'Nehajte biti promotorji, bodite poročevalci. Kako v podjetju vzpostaviti "Beat" sistem: Inovacije, Vpliv in Kultura.',
    category: 'Skill',
    difficulty: 'Intermediate',
    isLocked: true,
    progress: 0,
    xpReward: 100,
  },
  {
    id: 'm11',
    title: '"Laptop-Only" Revolucija',
    description: 'Lo-Fi produkcija premaga Hi-Fi. Kako posneti avtentičen video samo s prenosnikom, oknom in slušalkami. Brez studijske opreme.',
    category: 'Execution',
    difficulty: 'Beginner',
    isLocked: true,
    progress: 0,
    xpReward: 75,
  },
  {
    id: 'm12',
    title: 'Interni Storydoing: Zaposleni kot Heroji',
    description: 'Kako aktivirati zaposlene, da postanejo vaši najboljši vplivneži. Od "Town Hall" sestankov do internih Hackathonov.',
    category: 'Strategy',
    difficulty: 'Intermediate',
    isLocked: true,
    progress: 0,
    xpReward: 100,
  },

  // --- PREJŠNJI ZAPS MODULI ---
  {
    id: 'm4',
    title: 'Ton komunikacije: Hermetično vs. Heretično',
    description: 'Naučite se komunicirati strokovne vsebine različnim ciljnim skupinam. Kdaj biti strog in kdaj poljuden?',
    category: 'Mindset',
    difficulty: 'Beginner',
    isLocked: true,
    progress: 0,
    xpReward: 50,
  },
  {
    id: 'm5',
    title: 'Hierarhija vsebin: Hygiene, Hub, Hero',
    description: 'Razporedite komunikacijske aktivnosti po pomembnosti in pogostosti objav. Googlov model za vašo organizacijo.',
    category: 'Strategy',
    difficulty: 'Intermediate',
    isLocked: true,
    progress: 0,
    xpReward: 100,
  },
  {
    id: 'm6',
    title: 'Komunikacijska matrika',
    description: 'Pregled ključnih prednosti vaših storitev za različne deležnike in kako jih nagovoriti.',
    category: 'Strategy',
    difficulty: 'Advanced',
    isLocked: true,
    progress: 0,
    xpReward: 150,
  },
  {
    id: 'm7',
    title: 'Vizualna infografika strokovnih vsebin',
    description: 'Kako vizualno atraktivno predstaviti suhoparne strokovne podatke na socialnih omrežjih.',
    category: 'Skill',
    difficulty: 'Beginner',
    isLocked: true,
    progress: 0,
    xpReward: 50,
  },
];

const LEADERBOARD_DATA: LeaderboardEntry[] = [
  { id: 'u2', name: 'Sara J.', xp: 2400, avatar: 'https://picsum.photos/100/100?random=1', highFives: 12 },
  { id: 'u3', name: 'Miha T.', xp: 1850, avatar: 'https://picsum.photos/100/100?random=2', highFives: 8 },
  { id: 'u1', name: 'Ana Novak', xp: 1250, avatar: 'https://picsum.photos/100/100?random=3', highFives: 4 },
  { id: 'u4', name: 'Ema R.', xp: 900, avatar: 'https://picsum.photos/100/100?random=4', highFives: 1 },
];

const INITIAL_RESOURCES: ResourceLink[] = [
  {
    id: 'r1',
    title: 'Storytelling is Dead. Long Live Storydoing.',
    url: 'https://www.forbes.com',
    type: 'article',
    source: 'Forbes',
    duration: '5 min read',
    isNew: true
  },
  {
    id: 'r2',
    title: 'How Red Bull Became a Media Company',
    url: 'https://www.youtube.com',
    type: 'video',
    source: 'YouTube / Marketing Dive',
    duration: '12:40'
  },
  {
    id: 'r3',
    title: 'The Trust Economy: Why B2B needs human faces',
    url: 'https://hbr.org',
    type: 'article',
    source: 'Harvard Business Review',
    duration: '8 min read'
  }
];

const App: React.FC = () => {
  const [user, setUser] = useState<User>(INITIAL_USER);
  const [modules, setModules] = useState<Module[]>(INITIAL_MODULES_DATA);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isToolsModalOpen, setIsToolsModalOpen] = useState(false);
  const [isDailyRewardOpen, setIsDailyRewardOpen] = useState(false);
  
  // Notification State
  const [notifications, setNotifications] = useState<Notification[]>([
    {
       id: 'n0',
       title: 'Dobrodošli v Storydoing Akademiji!',
       message: 'Raziščite nove module in si prislužite prve značke.',
       type: 'info',
       timestamp: new Date(),
       isRead: false
    }
  ]);

  // Simulate incoming notifications for demo purposes
  useEffect(() => {
    // Simulate a High Five from a colleague after 8 seconds
    const highFiveTimer = setTimeout(() => {
       addNotification(
         'Sara J. ti je poslala "High Five"!', 
         'Čestitke za napredek pri modulu "Bodi-Naredi-Povej".', 
         'reward'
       );
    }, 8000);

    // Simulate new curated content
    const contentTimer = setTimeout(() => {
        addNotification(
          'Nova vsebina v Uredniškem izboru',
          'Preverite članek: "Zakaj B2B kupci sovražijo stock fotografije".',
          'info'
        );
    }, 25000);

    return () => {
        clearTimeout(highFiveTimer);
        clearTimeout(contentTimer);
    };
  }, []);

  // Show daily reward on "mount" (simulated login)
  useEffect(() => {
    const timer = setTimeout(() => {
        setIsDailyRewardOpen(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Simple view navigation logic (SPA style)
  const activeModule = activeModuleId ? modules.find(m => m.id === activeModuleId) : null;

  const handleModuleSelect = (moduleId: string) => {
    setActiveModuleId(moduleId);
  };

  const handleBackToDashboard = () => {
    setActiveModuleId(null);
  };

  const handleClaimReward = () => {
      setIsDailyRewardOpen(false);
      setUser(prev => ({...prev, xp: prev.xp + 10 }));
  };

  // --- NOTIFICATION HELPERS ---
  const addNotification = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'reward') => {
     setNotifications(prev => [
       {
         id: Math.random().toString(36).substr(2, 9),
         title,
         message,
         type,
         timestamp: new Date(),
         isRead: false
       },
       ...prev
     ]);
  };

  const markAllRead = () => {
     setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const clearNotification = (id: string) => {
      setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleCompleteLayer = (moduleId: string, layer: LayerType, xpEarned: number) => {
    // 1. Update User XP
    setUser(prev => ({
      ...prev,
      xp: prev.xp + xpEarned,
    }));

    // 2. Update Module Progress & Unlock Next Module Logic
    setModules(prevModules => {
      const updatedModules = [...prevModules];
      const moduleIndex = updatedModules.findIndex(m => m.id === moduleId);
      
      if (moduleIndex !== -1) {
        const currentModule = updatedModules[moduleIndex];
        
        // If "LEARN" (Layer 1) is completed:
        // - Set progress to at least 33% (this unlocks Layer 2 and 3 visually in ModuleView)
        // - Unlock the NEXT module in the list
        if (layer === LayerType.LEARN) {
          // Update current module progress if it was 0
          if (currentModule.progress < 33) {
            updatedModules[moduleIndex] = { ...currentModule, progress: 33 };
          }

          // Unlock next module
          if (moduleIndex + 1 < updatedModules.length) {
            updatedModules[moduleIndex + 1] = { 
              ...updatedModules[moduleIndex + 1], 
              isLocked: false 
            };
            
            // Notify about unlock
            addNotification(
                'Nov modul odklenjen!', 
                `Odklenili ste modul: "${updatedModules[moduleIndex + 1].title}".`, 
                'success'
            );
          }
        } 
        // Logic for other layers (Visual progress only)
        else if (layer === LayerType.ASSIST) {
           if (currentModule.progress < 66) {
             updatedModules[moduleIndex] = { ...currentModule, progress: 66 };
           }
        } else if (layer === LayerType.DELEGATE) {
             updatedModules[moduleIndex] = { ...currentModule, progress: 100 };
        }
      }

      return updatedModules;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {!activeModuleId && (
        <GamificationHeader 
          user={user} 
          notifications={notifications}
          onOpenTools={() => setIsToolsModalOpen(true)}
          onMarkAllRead={markAllRead}
          onClearNotification={clearNotification}
        />
      )}
      
      <main>
        {activeModuleId && activeModule ? (
          <ModuleView 
            module={activeModule} 
            onBack={handleBackToDashboard}
            onCompleteLayer={(layer, xp) => handleCompleteLayer(activeModule.id, layer, xp)}
            onNotify={addNotification}
          />
        ) : (
          <Dashboard 
            user={user}
            modules={modules}
            leaderboard={LEADERBOARD_DATA}
            resources={INITIAL_RESOURCES}
            onModuleSelect={handleModuleSelect}
            onBookConsultation={() => setIsBookingModalOpen(true)}
          />
        )}
      </main>

      <BookingModal 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)}
        userEmail={user.email}
      />

      <ToolsModal 
        isOpen={isToolsModalOpen} 
        onClose={() => setIsToolsModalOpen(false)} 
      />

      <DailyRewardModal 
        isOpen={isDailyRewardOpen}
        streakDays={user.streakDays}
        onClaim={handleClaimReward}
      />
    </div>
  );
};

export default App;