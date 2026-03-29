import { Link } from "wouter";
import { motion } from "motion/react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center ocean-bg text-white relative z-10 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-teal-400/10 blur-xl"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: window.innerHeight + 100,
              scale: Math.random() * 2 + 1,
              opacity: 0
            }}
            animate={{ 
              y: -200,
              opacity: [0, 0.5, 0],
              x: `calc(${Math.random() * 100}vw + ${Math.sin(i) * 50}px)`
            }}
            transition={{ 
              duration: Math.random() * 10 + 10, 
              repeat: Infinity, 
              ease: "linear",
              delay: Math.random() * 10
            }}
            style={{ width: `${Math.random() * 100 + 50}px`, height: `${Math.random() * 100 + 50}px` }}
          />
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center glass-deep p-12 rounded-3xl border border-teal-500/20 shadow-2xl relative z-20 backdrop-blur-xl"
      >
        <motion.h1 
          animate={{ textShadow: ["0 0 10px #2dd4bf", "0 0 20px #2dd4bf", "0 0 10px #2dd4bf"] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="font-display text-8xl text-teal-400 mb-4"
        >
          404
        </motion.h1>
        <h2 className="font-serif text-2xl text-teal-200/80 tracking-widest mb-6">VỰC THẲM VÔ TẬN</h2>
        <p className="text-teal-100/60 max-w-md mx-auto mb-8 leading-relaxed">
          Bạn đã bơi quá xa khỏi lãnh thổ của Alga. Nơi này chỉ có bóng tối, áp suất nghiền nát và sự im lặng vĩnh hằng.
        </p>
        <Link href="/">
          <motion.button 
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(45, 212, 191, 0.4)" }}
            whileTap={{ scale: 0.95 }}
            className="px-10 py-4 rounded-full border border-teal-500/30 font-serif tracking-widest text-sm uppercase text-teal-300 bg-teal-500/5 hover:bg-teal-500/10 hover:border-teal-400/60 transition-all duration-300"
          >
            Trở Về Khởi Nguyên
          </motion.button>
        </Link>
      </motion.div>

      {/* Subtle light rays */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-0 left-1/4 w-1 bg-gradient-to-b from-teal-400/40 to-transparent h-screen blur-2xl transform -rotate-12" />
        <div className="absolute top-0 left-1/2 w-2 bg-gradient-to-b from-teal-400/30 to-transparent h-screen blur-3xl transform -rotate-6" />
        <div className="absolute top-0 left-3/4 w-1 bg-gradient-to-b from-teal-400/40 to-transparent h-screen blur-2xl transform -rotate-15" />
      </div>
    </div>
  );
}
