
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bookmark as BookmarkIcon, Sparkles, Target, Timer as TimerIcon, Zap, Wind, 
  BookOpen, Flame as FlameIcon, Smile, Calendar, Lightbulb, ChevronRight, Quote 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassCard, ViewHeader } from '@/components/ui/GlassComponents';

export const GuideView = ({ setActiveTab }: { setActiveTab: (t: string) => void }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  const guideSections = [
    {
      id: 'what-is',
      title: "🚀 StudyOS কী?",
      icon: <Sparkles className="w-5 h-5 text-cyan-400" />,
      content: [
        { bold: "Productivity Hub:", text: "StudyOS হলো শিক্ষার্থীদের জন্য একটি অল-ইন-ওয়ান ডিজিটাল স্টাডি ওএস, যা তোমার পড়ালেখাকে আরো সহজ ও কার্যকর করে তুলবে।" },
        { bold: "Core Focus:", text: "এটি তোমাকে ডেইলি রুটিন ম্যানেজ করা, ফোকাস বাড়ানো, রিভিশন ট্র্যাক করা এবং বোর্ড পরীক্ষার জন্য প্রস্তুত করতে সাহায্য করে।" },
        { bold: "Gamification:", text: "পড়ালেখাকে গেমের মতো আনন্দদায়ক করতে এখানে আছে XP system, Level up এবং Achievement সিস্টেম।" }
      ]
    },
    {
      id: 'best-use',
      title: "🎯 Best Way To Use StudyOS",
      icon: <Target className="w-5 h-5 text-purple-400" />,
      content: [
        { bold: "Step 1:", text: "প্রতিদিন সকালে অ্যাপটি খুলে তোমার আজকের মাইক্রো-লক্ষ্যগুলো (Quests) সেট করো।" },
        { bold: "Step 2:", text: "পড়ার সময় Pomodoro Timer ব্যবহার করে নিখুঁতভাবে ফোকাস করো।" },
        { bold: "Step 3:", text: "যেকোনো চ্যাপ্টার বা বিষয় পড়া শেষ হলে সিলেবাস সেকশনে গিয়ে তা মার্ক করো।" },
        { bold: "Step 4:", text: "অ্যাপের স্মার্ট রিভিশন ডায়েরি ফলো করে পড়াটি পুনরায় ঝালাই করো।" },
        { bold: "Step 5:", text: "প্রতিদিন লগইন করে তোমার Streak এবং XP ধরে রাখো।" },
        { bold: "Step 6:", text: "Analytics সেকশনে গিয়ে তোমার প্রোফাইল এবং দুর্বলতাগুলো যাচাই করো।" }
      ]
    },
    {
      id: 'pomodoro',
      title: "🍅 Pomodoro Guide",
      icon: <TimerIcon className="w-5 h-5 text-red-400" />,
      content: [
        { bold: "২৫ মিনিট ফোকাস:", text: "একনাগাড়ে এইটুকু সময় শুধু একটি টপিক নিয়ে ভাবো, কোনো ডিজিটাল ডিস্ট্রাকশন ছাড়া।" },
        { bold: "৫ মিনিট বিরতি:", text: "২৫ মিনিট পর ৫ মিনিট চোখ বন্ধ করে থাকো বা পানি পান করো। ফোন ধরবে না।" },
        { bold: "৪ সেশন রুল:", text: "পরপর ৪টি ২৫ মিনিটের সেশন শেষ করার পর একটি বড় (১৫-৩০ মিনিট) বিরতি নাও।" },
        { bold: "বিরতির কাজ:", text: "বিরতির সময় একটু হাঁটাহাঁটি করা বা গভীর নিঃশ্বাস নেওয়া মস্তিষ্কের কার্যক্ষমতা বাড়ায়।" }
      ]
    },
    {
      id: 'memory',
      title: "🧠 কিভাবে পড়া মনে রাখবে",
      icon: <Zap className="w-5 h-5 text-yellow-400" />,
      content: [
        { bold: "Active Recall:", text: "পড়া শেষ করার পর বই বন্ধ করে যা পড়লে তা মনে করার চেষ্টা করো। এটি দীর্ঘমেয়াদী স্মৃতির জন্য সেরা।" },
        { bold: "Spaced Repetition:", text: "একটি তথ্য ১ দিন, ৩ দিন এবং ৭ দিন পর রিভিউ করার অভ্যাস করো।" },
        { bold: "Practice Writing:", text: "পড়া বিষয়ের মূল পয়েন্টগুলো না দেখে অন্তত একবার খাতায় লেখো।" },
        { bold: "Teaching Others:", text: "পড়াটি কাল্পনিক কাউকে বোঝানোর চেষ্টা করো, এতে তোমার নিজের কনসেপ্ট পরিষ্কার হবে।" },
        { bold: "Mnemonics:", text: "কঠিন ছক বা সংকেত মনে রাখতে মজাদার ছন্দ বা ছোট নাম ব্যবহার করো।" }
      ]
    },
    {
      id: 'focus-tips',
      title: "⚡ মনোযোগ বাড়ানোর উপায়",
      icon: <Wind className="w-5 h-5 text-blue-400" />,
      content: [
        { bold: "Phone Isolation:", text: "পড়ার সময় স্মার্টফোনটি অন্য রুমে বা অন্তত হাতের নাগালের বাইরে রাখো।" },
        { bold: "Deep Focus Mode:", text: "সবচেয়ে কঠিন বিষয়টি সকালে পড়ার চেষ্টা করো যখন মস্তিষ্ক সবচেয়ে ফ্রেশ থাকে।" },
        { bold: "Hydration & Sleep:", text: "পর্যাপ্ত পানি পান করো এবং দিনে অন্তত ৭ ঘণ্টা ঘুমাও, যা নিউরন রিফ্রেশ করে।" },
        { bold: "Clean Environment:", text: "পড়ার টেবিলটি সব সময় গুছিয়ে রাখো। অতিরিক্ত অগোছালো পরিবেশ মনোযোগ নষ্ট করে।" }
      ]
    },
    {
      id: 'subjects',
      title: "📚 Subject Wise Tips",
      icon: <BookOpen className="w-5 h-5 text-pink-400" />,
      content: [
        { bold: "Physics:", text: "সূত্র মুখস্থ না করে এর প্রয়োগ বোঝো এবং নিয়মিত গাাণিতিক সমস্যা সমাধান করো।" },
        { bold: "Chemistry:", text: "বিক্রিয়ার সমীকরণগুলো একটি চার্টে লিখে রিভিশন দাও। পর্যায় সারণী আয়ত্ত করো।" },
        { bold: "Math:", text: "গণিত মুখস্থ করার বিষয় নয়, প্রতিদিন অন্তত ৫টি ভিন্ন টাইপের প্রবলেম প্র্যাকটিস করো।" },
        { bold: "Biology:", text: "চিত্র অঙ্কন করে লেবেলিং প্র্যাকটিস করো। বারবার রিভিশনই এখানে মনে রাখার প্রধান মন্ত্র।" },
        { bold: "ICT:", text: "থিওরি পড়ার পাশাপাশি কোডিং বা লজিকগুলো হাতে-কলমে প্র্যাকটিস করো।" }
      ]
    },
    {
      id: 'gamification',
      title: "🔥 Streak & XP System",
      icon: <FlameIcon className="w-5 h-5 text-orange-400" />,
      content: [
        { bold: "Daily Quests:", text: "প্রতিটি অবজেক্টিভ সম্পূর্ণ করলে তুমি ৫০ XP লাভ করবে।" },
        { bold: "Focus Rewards:", text: "প্রতিটি পমোডোরো সেশন বা স্টপওয়াচ আওয়ারে অতিরিক্ত XP পাওয়া যায়।" },
        { bold: "Level Up:", text: "নির্দিষ্ট XP অর্জনের পর তোমার লেভেল বাড়বে এবং নতুন টাইটেল আনলক হবে।" },
        { bold: "Streak Power:", text: "টানা পড়ালেখা বজায় রাখলে তোমার Streak বাড়বে, যা তোমার ডিসিপ্লিনের চিহ্ন।" }
      ]
    },
    {
      id: 'burnout',
      title: "😴 Burnout Avoid Tips",
      icon: <Smile className="w-5 h-5 text-green-400" />,
      content: [
        { bold: "Avoid Overload:", text: "একদিনে অসম্ভব বড় টার্গেট সেট করবে না। ছোট ছোট লক্ষ্যে স্থির থাকো।" },
        { bold: "Consistency:", text: "একদিন ২০ ঘণ্টা পড়ার চেয়ে প্রতিদিন ৪ ঘণ্টা পড়া অনেক বেশি কার্যকর।" },
        { bold: "Mental Health:", text: "মাঝে মাঝে প্রিয় গান শোনা বা শখের কাজ করা স্ট্রেস কমাতে সাহায্য করে।" },
        { bold: "Sleep Quality:", text: "রাত জেগে পড়ার চেয়ে ভোরে ওঠার অভ্যাস করো, এটি বার্নআউট কমায়।" }
      ]
    },
    {
      id: 'routine',
      title: "📈 Best Daily Routine",
      icon: <Calendar className="w-5 h-5 text-indigo-400" />,
      content: [
        { bold: "ভোর (০৫:০০ - ০৮:০০):", text: "সবচেয়ে কঠিন বিষয় (যেমন: গণিত বা ফিজিক্স) প্র্যাকটিস করো।" },
        { bold: "সকাল (০৯:০০ - ১২:০০):", text: "থিওরি ভিত্তিক বিষয়গুলো এবং রিভিশন সম্পন্ন করো।" },
        { bold: "বিকালে:", text: "একটু বাইরে সময় কাটিয়ে মনকে ফ্রেশ করো।" },
        { bold: "রাত (০৮:০০ - ১১:০০):", text: "পুরো দিনের কাজের ট্র্যাকিং করো এবং আগামীকালকের রুটিন ঠিক করো।" }
      ]
    },
    {
      id: 'motivation',
      title: "💡 Final Motivation",
      icon: <Lightbulb className="w-5 h-5 text-emerald-400" />,
      content: [
        { bold: "সংগ্রামের গল্প:", text: "আজকের কষ্টটিই হবে কালকের সাফল্যের মূল ভিত্তি। হাল ছেড়ো না!" },
        { bold: "ডিসিপ্লিন:", text: "মোটিভেশন তোমাকে শুরু করতে সাহায্য করবে, কিন্তু ডিসিপ্লিনই তোমাকে শেষ পর্যন্ত নিয়ে যাবে।" },
        { bold: "বিজয়:", text: "তুমি একা নও, প্রতিটি চেষ্টার মাধ্যমে তুমি বিজয়ের দিকে এক ধাপ এগিয়ে যাচ্ছো। StudyOS তোমার সাথে আছে।" }
      ]
    }
  ];

  return (
    <div className="space-y-6 pb-32 px-1">
      <div className="relative mb-8 pt-4 px-2">
        <ViewHeader title="ইউজার গাইড ও টিপস" icon={BookmarkIcon} />
        <p className="text-[10px] text-gray-500 uppercase tracking-[0.3em] font-black mt-2 bg-white/5 inline-block px-3 py-1 rounded-full border border-white/5">
          Elite Student Instruction Manual v2.0
        </p>
      </div>
      
      <div className="space-y-4">
        {guideSections.map(section => (
          <GlassCard 
            key={section.id}
            className={cn(
              "transition-all duration-500 group border-white/5 relative overflow-hidden",
              expandedId === section.id ? "bg-white/10 border-cyan-400/30 ring-1 ring-cyan-400/10" : "hover:bg-white/[0.05]"
            )}
            onClick={() => setExpandedId(expandedId === section.id ? null : section.id)}
          >
            {expandedId === section.id && (
              <motion.div 
                layoutId={`glow-${section.id}`}
                className="absolute inset-0 bg-gradient-to-br from-cyan-400/5 via-transparent to-purple-500/5 pointer-events-none" 
              />
            )}
            
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-3 glass rounded-2xl transition-all duration-500",
                  expandedId === section.id ? "scale-110 shadow-[0_0_20px_rgba(34,211,238,0.2)]" : ""
                )}>
                  {section.icon}
                </div>
                <h3 className={cn(
                  "font-black text-sm tracking-tight transition-colors transition-transform duration-500",
                  expandedId === section.id ? "text-cyan-400 translate-x-1" : "text-gray-200"
                )}>
                  {section.title}
                </h3>
              </div>
              <motion.div
                animate={{ rotate: expandedId === section.id ? 90 : 0 }}
                className="p-2"
              >
                <ChevronRight className={cn(
                  "w-5 h-5 transition-colors",
                  expandedId === section.id ? "text-cyan-400" : "text-gray-600"
                )} />
              </motion.div>
            </div>

            <AnimatePresence>
              {expandedId === section.id && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden relative z-10"
                >
                  <div className="pt-6 space-y-5 border-t border-white/10 mt-5">
                    {section.content.map((item, idx) => (
                      <motion.div 
                        key={idx} 
                        initial={{ x: -10, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex gap-4 items-start group/item"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 shrink-0 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                        <p className="text-xs leading-relaxed text-gray-400">
                          <span className="font-black text-white mr-1 block mb-1 uppercase tracking-widest text-[9px] text-cyan-400/80">
                            {item.bold}
                          </span>
                          {item.text}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>
        ))}
      </div>

      <section className="mt-12 mb-10 px-2">
        <GlassCard noHover className="bg-gradient-to-br from-cyan-900/40 via-purple-900/40 to-black/60 border-cyan-400/20 text-center py-10 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
          <Quote className="w-10 h-10 text-cyan-400/20 mx-auto mb-4" />
          <h4 className="text-white font-black italic text-lg mb-2">“লক্ষ্য যদি স্থির থাকে, তবে পথ তোমাকে খুঁজেই নিবে।”</h4>
          <p className="text-[10px] text-cyan-400 font-black uppercase tracking-[0.4em]">Success Protocol Active</p>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('dashboard')}
            className="mt-8 px-8 py-3 neon-bg-cyan text-black font-black uppercase tracking-widest text-[10px] rounded-full shadow-[0_0_30px_rgba(34,211,238,0.4)]"
          >
            Start Mission Now
          </motion.button>
        </GlassCard>
      </section>
    </div>
  );
};
