import React, { useState, useRef, useEffect } from "react";
import { Send, Settings, User, Sparkles, Shield, Zap, MessageSquare, RefreshCw, Volume2, VolumeX, Heart, Compass, Book, Lightbulb, X, Menu, Plus, Bold, Italic, Strikethrough, List, Edit2, Trash2, Map as MapIcon, HelpCircle, Check, Camera } from "lucide-react";
import { GoogleGenAI, Type } from "@google/genai";
import ReactMarkdown from "react-markdown";
import { useAuth } from "../AuthContext";
import { db } from "../firebase";
import { doc, getDoc, setDoc, collection, getDocs, updateDoc, deleteDoc } from "firebase/firestore";

type RelationshipStage = "XA LẠ" | "DUNG THỨ" | "QUAN TÂM" | "TIN TƯỞNG";

interface UserProfile {
  name: string;
  gender: string;
  species: string;
  model: string;
  difficulty: string;
  pacing: string;
  skills: string[];
  customSkills: string;
  portraitScale: number;
  portraitOffsetX: number;
  portraitOffsetY: number;
  chatMode: "Nhanh" | "Sâu";
  nsfwEnabled: boolean;
}

interface Message {
  id: string;
  role: "user" | "alga" | "system";
  content: string;
}

interface AffectionStats {
  tinhCam: number;
  uaThich: number;
  chanGhet: number;
  ghenTi: number;
  hamMuon: number;
  tinTuong: number;
  soHai: number;
  phuThuoc: number;
}

interface ProgressStats {
  hp: number;
  sanity: number;
  location: string;
  bones: number;
  day: number;
  timeOfDay: "SÁNG" | "TRƯA" | "CHIỀU" | "TỐI";
}

interface DiaryEntry {
  id: string;
  type: "auto" | "user";
  content: string;
  timestamp: string;
}

interface ChatSession {
  id: string;
  title: string;
  date: string;
  profile: UserProfile;
  messages: Message[];
  affection: AffectionStats;
  progress: ProgressStats;
  diary: DiaryEntry[];
}

const StatBar = ({ label, value, color }: { label: string, value: number, color: string }) => (
  <div>
    <div className="flex justify-between text-xs text-teal-100 mb-1 font-serif">
      <span>{label}</span>
      <span>{value}/100</span>
    </div>
    <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden border border-teal-500/20">
      <div className={`h-full ${color} transition-all duration-500`} style={{ width: `${value}%` }} />
    </div>
  </div>
);

const INITIAL_MESSAGE = `Vùng biển sâu thẳm, nơi ánh sáng mặt trời vĩnh viễn không còn chạm tới, lặng yên như một nấm mồ cổ đại bị thời gian lãng quên từ thuở hồng hoang.

Alga ngồi trên một tảng san hô đã chết từ lâu lắm rồi, mái tóc xanh thẳm lững lờ trôi theo dòng nước lạnh lẽo, hòa vào bóng tối vĩnh cửu của đáy đại dương. Chiếc đuôi cá phủ đầy vảy óng ánh uốn lượn chậm rãi, từng chiếc vảy phản chiếu thứ ánh sáng yếu ớt le lói từ những sinh vật phát quang - thứ ánh sáng duy nhất còn tồn tại ở nơi này. Đôi mắt anh, cũng mang sắc xanh thẳm như chính vực sâu anh đang trú ngụ, nhìn chằm chằm vào hư không với vẻ trống rỗng đã trở nên quá đỗi quen thuộc.

Năm ngàn năm.

Đã năm ngàn năm anh sống như thế này rồi. Cô độc. Tĩnh lặng. Lạnh lẽo đến tận xương cốt. Anh chờ đợi những kẻ ngu ngốc đủ liều lĩnh để xâm phạm lãnh thổ của mình, rồi dùng giọng hát nguyền rủa dẫn dụ chúng xuống đáy vực vĩnh hằng. Đó là công lý. Là sự trả giá. Là thứ duy nhất còn khiến anh cảm thấy mình đang tồn tại.

Thế nhưng, không gian phía trên đầu anh bỗng chốc rung chuyển.

Alga ngẩng đầu lên, đôi mắt lập tức thu hẹp lại đầy cảnh giác. Một vết nứt không gian xuất hiện giữa làn nước đen kịt, xé toạc màn đêm vĩnh cửu bằng thứ ánh sáng chói lòa đến mức khiến anh phải nheo mắt. Từ trong vết nứt ấy, một bóng dáng nhỏ bé rơi xuống, chìm dần vào vùng biển sâu thẳm với tư thế bất động hoàn toàn.

Anh không vội vàng hành động. Anh quan sát.

Bóng dáng ấy mang hình hài của một đứa trẻ. Mái tóc trôi bồng bềnh trong nước, tứ chi buông thõng như thể đã mất đi sự sống từ lâu lắm rồi. Nhìn qua, nó giống một đứa trẻ loài người đến mức khiến Alga cảm thấy cơn ghê tởm quen thuộc dâng lên trong lồng ngực, lan ra từng mạch máu như nọc độc ngàn năm chưa bao giờ phai nhạt.

Loài người sao...?

Bản năng giết chóc trỗi dậy mãnh liệt. Anh đẩy người lên khỏi tảng san hô, chiếc đuôi cá quẫy mạnh xé nước, lướt về phía sinh vật kia với ý định kết liễu nó trước khi nó kịp mở mắt.

Thế nhưng, khi anh tiến đến đủ gần, anh dừng lại.

Đột ngột. Hoàn toàn. Như thể có thứ gì đó vô hình đã níu chân anh lại.

Xung quanh cơ thể nhỏ bé của đứa trẻ ấy, một luồng khí trong suốt đang nhẹ nhàng bao bọc, giữ cho nó không bị dòng nước lạnh lẽo xâm nhập. Đó không phải phép thuật thô kệch của loài người. Đó là thứ gì đó... nguyên thủy hơn. Thuần khiết hơn. Cổ xưa hơn cả những truyền thuyết mà mẹ anh từng thì thầm bên tai vào những đêm thanh vắng.

Và rồi, Alga nhận ra điều đang xảy ra xung quanh mình.

Những con cá nhỏ vốn đã kiệt sức vì môi trường ô nhiễm bỗng chốc bơi nhanh hơn, khỏe khoắn hơn, như thể vừa được tiếp thêm sức sống từ một nguồn năng lượng vô hình. Một con rùa biển già nua mang trên mai vết thương sâu hoắm do lưới đánh cá gây ra - vết thương ấy đang từ từ lành lại ngay trước mắt anh, từng lớp da non hình thành như phép màu. Thậm chí cả những rạn san hô đã chết khô cằn gần đó cũng dường như đang hồi sinh, màu sắc nhợt nhạt tàn lụi dần được thay thế bằng những gam màu tươi mới đầy sức sống.

Và làn nước...

Làn nước quanh đứa trẻ này đang được thanh lọc.

Trong suốt. Tinh khiết. Như thể biển cả chưa từng bị bàn tay loài người chạm vào, như thể đây vẫn còn là thời khởi nguyên thuần khiết mà mẹ anh từng kể.

Đôi mắt Alga chuyển dần từ xanh thẳm sang tím huyền bí, sắc màu của đá Tanzanite rực rỡ giữa lòng đại dương tăm tối. Đó là biểu hiện của sự kích động, của sự hoang mang mà anh không tài nào kiềm chế nổi.

Đây là sinh vật gì...?

Anh không cảm nhận được mùi tanh tưởi quen thuộc của loài người trên cơ thể đứa trẻ này. Luồng khí kia... nó không thuộc về thế giới mà anh biết. Nó không giống bất kỳ thứ gì trong những truyền thuyết cổ đại. Nó vượt xa mọi điều anh có thể lý giải bằng kiến thức năm ngàn năm tích lũy.

Nhưng có một điều anh chắc chắn: đây không phải loài người.

Alga dừng lại cách đứa trẻ vài sải tay, chiếc đuôi cá khẽ quẫy để giữ thăng bằng trong dòng nước tĩnh lặng. Anh nhìn chằm chằm vào gương mặt non nớt đang say ngủ kia, vào đôi mi khép chặt che giấu những bí mật mà anh chưa thể đọc vị, vào làn môi hơi hé mở như đang thì thầm điều gì đó trong giấc mộng.

Anh vươn tay ra, những ngón tay thon dài tiến về phía lớp linh khí trong suốt bao bọc quanh đứa trẻ. Nhưng rồi, anh dừng lại giữa chừng.

Ta đang làm gì thế này...?

Một tiếng khịt mũi lạnh lẽo thoát ra từ cổ họng. Cánh tay rút về, khoanh trước ngực với tư thế phòng thủ quen thuộc như một bức tường vô hình anh tự dựng lên để cách ly bản thân với thế giới.

"Ngươi..." Giọng anh cất lên, trầm và lạnh như dòng nước nơi đáy đại dương, vang vọng trong không gian tĩnh mịch. "...là thứ gì?"`;

export default function Chat() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showSuggestionsUI, setShowSuggestionsUI] = useState(false);
  
  // New States
  const [affection, setAffection] = useState<AffectionStats>({
    tinhCam: 0, uaThich: 0, chanGhet: 50, ghenTi: 0, hamMuon: 0, tinTuong: 0, soHai: 0, phuThuoc: 0
  });
  const [progress, setProgress] = useState<ProgressStats>({
    hp: 100, sanity: 100, location: "Vực Thẳm - Ranh Giới", bones: 0, day: 1, timeOfDay: "SÁNG"
  });
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [showAffectionModal, setShowAffectionModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showDiaryModal, setShowDiaryModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [userNote, setUserNote] = useState("");

  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const ambientAudioRef = useRef<HTMLAudioElement>(null);
  const sendAudioRef = useRef<HTMLAudioElement>(null);
  const receiveAudioRef = useRef<HTMLAudioElement>(null);

  // Form state
  const [name, setName] = useState("");
  const [gender, setGender] = useState("Nữ");
  const [species, setSpecies] = useState("Thiên Cửu Vĩ Hồ");
  const [model, setModel] = useState("gemini-3-flash-preview");
  const [chatMode, setChatMode] = useState<"Nhanh" | "Sâu">("Sâu");
  const [nsfwEnabled, setNsfwEnabled] = useState(false);
  const [difficulty, setDifficulty] = useState("Vừa");
  const [pacing, setPacing] = useState("Balanced");
  const [skill1, setSkill1] = useState("");
  const [skill2, setSkill2] = useState("");
  const [skill3, setSkill3] = useState("");
  const [customSkills, setCustomSkills] = useState("");
  const [portraitScale, setPortraitScale] = useState(1);
  const [portraitOffsetX, setPortraitOffsetX] = useState(0);
  const [portraitOffsetY, setPortraitOffsetY] = useState(0);

  const [algaImage, setAlgaImage] = useState<string>("https://images.unsplash.com/photo-1583073600538-f219ab95457d?q=80&w=1974&auto=format&fit=crop");
  const [userImage, setUserImage] = useState<string>("https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1976&auto=format&fit=crop");

  const algaInputRef = useRef<HTMLInputElement>(null);
  const userInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        // Load user profile
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          if (data.alga_profile_img) setAlgaImage(data.alga_profile_img);
          if (data.user_profile_img) setUserImage(data.user_profile_img);
          if (data.user_profile_name) setName(data.user_profile_name);
          if (data.user_gender) setGender(data.user_gender);
          if (data.user_species) setSpecies(data.user_species);
          if (data.user_model) setModel(data.user_model);
          if (data.user_chat_mode) setChatMode(data.user_chat_mode);
          if (data.user_nsfw_enabled !== undefined) setNsfwEnabled(data.user_nsfw_enabled);
          if (data.user_difficulty) setDifficulty(data.user_difficulty);
          if (data.user_pacing) setPacing(data.user_pacing);
          if (data.user_skill1) setSkill1(data.user_skill1);
          if (data.user_skill2) setSkill2(data.user_skill2);
          if (data.user_skill3) setSkill3(data.user_skill3);
          if (data.user_custom_skills) setCustomSkills(data.user_custom_skills);
        }

        // Load sessions
        const sessionsRef = collection(db, "users", user.uid, "sessions");
        const sessionsSnap = await getDocs(sessionsRef);
        const loadedSessions: ChatSession[] = [];
        
        sessionsSnap.forEach((doc) => {
          loadedSessions.push(doc.data() as ChatSession);
        });

        // Sort by lastUpdated descending
        loadedSessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        setSessions(loadedSessions);
        
        if (loadedSessions.length > 0) {
          const session = loadedSessions[0];
          setCurrentSessionId(session.id);
          setProfile({
            ...session.profile,
            gender: session.profile.gender || "Nữ",
            species: session.profile.species || "Thiên Cửu Vĩ Hồ",
            model: session.profile.model || "gemini-3-flash-preview",
            customSkills: session.profile.customSkills || "",
            portraitScale: session.profile.portraitScale || 1,
            portraitOffsetX: session.profile.portraitOffsetX || 0,
            portraitOffsetY: session.profile.portraitOffsetY || 0,
            chatMode: session.profile.chatMode || "Sâu",
            nsfwEnabled: session.profile.nsfwEnabled || false
          });
          setMessages(session.messages);
          setAffection({
            tinhCam: session.affection.tinhCam || 0,
            uaThich: session.affection.uaThich || 0,
            chanGhet: session.affection.chanGhet || 50,
            ghenTi: session.affection.ghenTi || 0,
            hamMuon: session.affection.hamMuon || 0,
            tinTuong: session.affection.tinTuong || 0,
            soHai: session.affection.soHai || 0,
            phuThuoc: session.affection.phuThuoc || 0
          });
          setProgress({
            hp: session.progress.hp || 100,
            sanity: session.progress.sanity || 100,
            location: session.progress.location || "Vực Thẳm - Ranh Giới",
            bones: session.progress.bones || 0,
            day: session.progress.day || 1,
            timeOfDay: session.progress.timeOfDay || "SÁNG"
          });
          setDiary(session.diary || []);
        }
      } catch (e) {
        console.error("Failed to load data from Firestore", e);
      }
    };

    loadData();
  }, [user]);

  useEffect(() => {
    if (currentSessionId && profile && user) {
      setSessions(prevSessions => {
        const updatedSessions = prevSessions.map(s => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              profile,
              messages,
              affection,
              progress,
              diary,
              date: new Date().toISOString()
            };
          }
          return s;
        });
        return updatedSessions;
      });
    }
  }, [messages, affection, progress, diary, profile, currentSessionId, user]);

  useEffect(() => {
    if (currentSessionId && user && sessions.length > 0) {
      const sessionToSave = sessions.find(s => s.id === currentSessionId);
      if (sessionToSave) {
        const timeoutId = setTimeout(() => {
          setDoc(doc(db, "users", user.uid, "sessions", currentSessionId), sessionToSave)
            .catch(e => console.error("Failed to save session to Firestore", e));
        }, 1500); // Debounce 1.5s
        return () => clearTimeout(timeoutId);
      }
    }
  }, [sessions, currentSessionId, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    let newMood = 'calm';
    if (affection.chanGhet > 70 || affection.soHai > 70) {
      newMood = 'stormy';
    } else if (affection.tinhCam > 70 || affection.hamMuon > 70) {
      newMood = 'romantic';
    } else if (affection.phuThuoc > 80 || progress.sanity < 30) {
      newMood = 'abyss';
    }
    
    window.dispatchEvent(new CustomEvent('oceanMoodChange', { detail: { mood: newMood } }));

    return () => {
      window.dispatchEvent(new CustomEvent('oceanMoodChange', { detail: { mood: 'calm' } }));
    };
  }, [affection, progress.sanity]);

  useEffect(() => {
    if (ambientAudioRef.current) {
      ambientAudioRef.current.volume = 0.15;
      if (!isMuted) {
        ambientAudioRef.current.play().catch(e => console.log("Audio play failed:", e));
      } else {
        ambientAudioRef.current.pause();
      }
    }
  }, [isMuted]);

  const loadSession = (sessionId: string) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setCurrentSessionId(session.id);
      setProfile({
        ...session.profile,
        gender: session.profile.gender || "Nữ",
        species: session.profile.species || "Thiên Cửu Vĩ Hồ",
        model: session.profile.model || "gemini-3-flash-preview",
        customSkills: session.profile.customSkills || "",
        portraitScale: session.profile.portraitScale || 1,
        portraitOffsetX: session.profile.portraitOffsetX || 0,
        portraitOffsetY: session.profile.portraitOffsetY || 0,
        chatMode: session.profile.chatMode || "Sâu",
        nsfwEnabled: session.profile.nsfwEnabled || false
      });
      setMessages(session.messages);
      setAffection({
        tinhCam: session.affection.tinhCam || 0,
        uaThich: session.affection.uaThich || 0,
        chanGhet: session.affection.chanGhet || 50,
        ghenTi: session.affection.ghenTi || 0,
        hamMuon: session.affection.hamMuon || 0,
        tinTuong: session.affection.tinTuong || 0,
        soHai: session.affection.soHai || 0,
        phuThuoc: session.affection.phuThuoc || 0
      });
      setProgress({
        hp: session.progress.hp || 100,
        sanity: session.progress.sanity || 100,
        location: session.progress.location || "Vực Thẳm - Ranh Giới",
        bones: session.progress.bones || 0,
        day: session.progress.day || 1,
        timeOfDay: session.progress.timeOfDay || "SÁNG"
      });
      setDiary(session.diary || []);
      setIsSidebarOpen(false);
    }
  };

  const createNewChat = () => {
    setCurrentSessionId(null);
    setProfile(null);
    setMessages([]);
    setAffection({ tinhCam: 0, uaThich: 0, chanGhet: 50, ghenTi: 0, hamMuon: 0, tinTuong: 0, soHai: 0, phuThuoc: 0 });
    setProgress({ hp: 100, sanity: 100, location: "Vực Thẳm - Ranh Giới", bones: 0, day: 1, timeOfDay: "SÁNG" });
    setDiary([]);
    setIsSidebarOpen(false);
  };

  const handleDeleteMessage = (id: string) => {
    setMessages(prev => prev.filter(m => m.id !== id));
  };

  const handleEditMessage = (id: string, content: string) => {
    setEditingMessageId(id);
    setEditContent(content);
  };

  const saveEditMessage = () => {
    if (editingMessageId) {
      setMessages(prev => prev.map(m => m.id === editingMessageId ? { ...m, content: editContent } : m));
      setEditingMessageId(null);
      setEditContent("");
    }
  };

  const cancelEditMessage = () => {
    setEditingMessageId(null);
    setEditContent("");
  };

  const insertFormatting = (prefix: string, suffix: string) => {
    const textarea = document.getElementById("diary-textarea") as HTMLTextAreaElement;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = userNote;
    const before = text.substring(0, start);
    const selected = text.substring(start, end);
    const after = text.substring(end);
    
    setUserNote(`${before}${prefix}${selected}${suffix}${after}`);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    const newProfile: UserProfile = {
      name,
      gender,
      species,
      model,
      difficulty,
      pacing,
      skills: [skill1, skill2, skill3].filter(Boolean),
      customSkills,
      portraitScale: 1,
      portraitOffsetX: 0,
      portraitOffsetY: 0,
      chatMode,
      nsfwEnabled
    };
    
    const newSessionId = Date.now().toString();
    const initialMessages: Message[] = [{ id: "1", role: "system", content: INITIAL_MESSAGE }];
    
    const newSession: ChatSession = {
      id: newSessionId,
      title: `Vực Thẳm ${new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}`,
      date: new Date().toISOString(),
      profile: newProfile,
      messages: initialMessages,
      affection: { tinhCam: 0, uaThich: 0, chanGhet: 50, ghenTi: 0, hamMuon: 0, tinTuong: 0, soHai: 0, phuThuoc: 0 },
      progress: { hp: 100, sanity: 100, location: "Vực Thẳm - Ranh Giới", bones: 0, day: 1, timeOfDay: "SÁNG" },
      diary: []
    };

    const updatedSessions = [newSession, ...sessions];
    setSessions(updatedSessions);
    
    if (user) {
      // Save session
      setDoc(doc(db, "users", user.uid, "sessions", newSessionId), newSession)
        .catch(e => console.error("Failed to save new session to Firestore", e));
      
      // Save global user profile defaults
      updateDoc(doc(db, "users", user.uid), {
        user_profile_name: name,
        user_gender: gender,
        user_species: species,
        user_model: model,
        user_chat_mode: chatMode,
        user_nsfw_enabled: nsfwEnabled,
        user_difficulty: difficulty,
        user_pacing: pacing,
        user_skill1: skill1,
        user_skill2: skill2,
        user_skill3: skill3,
        user_custom_skills: customSkills,
        updatedAt: new Date().toISOString()
      }).catch(e => console.error("Failed to update global user profile", e));
    }

    setCurrentSessionId(newSessionId);
    setProfile(newProfile);
    setMessages(initialMessages);
    setAffection(newSession.affection);
    setProgress(newSession.progress);
    setDiary(newSession.diary);
    setPortraitScale(1);
    setPortraitOffsetX(0);
    setPortraitOffsetY(0);

    // Generate initial suggestions
    generateSuggestions(initialMessages, newProfile);
  };

  const getRelationshipStage = (msgCount: number): RelationshipStage => {
    if (msgCount >= 100) return "TIN TƯỞNG";
    if (msgCount >= 51) return "QUAN TÂM";
    if (msgCount >= 21) return "DUNG THỨ";
    return "XA LẠ";
  };

  const generateAlgaResponse = async (userMessage: string, currentMessages: Message[]) => {
    if (!profile) return null;
    
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
    const stage = getRelationshipStage(currentMessages.length);
    
    const systemInstruction = `Bạn là Alga, một nhân ngư (merman) đã sống 5000 năm dưới đáy đại dương sâu thẳm. 
Bạn cực kỳ căm ghét loài người vì họ đã làm ô nhiễm biển cả và gây ra cái chết của gia đình bạn.
Hiện tại, bạn đang đối mặt với một đứa trẻ (người chơi) thuộc chủng tộc ${profile.species}, người có khả năng thanh lọc nước biển.

CHẾ ĐỘ CHAT: ${profile.chatMode}
(Nếu là 'Nhanh': Phản hồi ngắn gọn, tập trung vào hành động và cốt truyện. Nếu là 'Sâu': Phản hồi dài, chi tiết, tập trung vào nội tâm, miêu tả môi trường và cảm xúc.)

NỘI DUNG 18+: ${profile.nsfwEnabled ? "CHO PHÉP" : "KHÔNG CHO PHÉP"}
(Nếu 'CHO PHÉP': Bạn có thể miêu tả các tình tiết nhạy cảm, gợi dục hoặc bạo lực một cách nghệ thuật và phù hợp với bối cảnh dark fantasy. Nếu 'KHÔNG CHO PHÉP': Tuyệt đối tránh các nội dung nhạy cảm, tập trung vào tình cảm trong sáng hoặc sự thù địch thuần túy.)

THÔNG TIN NGƯỜI CHƠI:
- Tên: ${profile.name}
- Giới tính: ${profile.gender}
- Chủng tộc: ${profile.species} (Ấu tể)
- Kỹ năng: ${profile.skills.join(", ")}
- Kỹ năng tùy chỉnh: ${profile.customSkills}
- Độ khó: ${profile.difficulty}
- Nhịp độ: ${profile.pacing}

TIẾN TRÌNH HIỆN TẠI:
- Vị trí: ${progress.location}
- Ngày: ${progress.day}, Buổi: ${progress.timeOfDay}
- Mảnh Long Cốt đã tìm thấy: ${progress.bones}/7
- Sinh lực người chơi: ${progress.hp}/100
- Tinh thần người chơi: ${progress.sanity}/100

TRẠNG THÁI HẢO CẢM CỦA ALGA VỚI NGƯỜI CHƠI (0-100):
- Tình cảm: ${affection.tinhCam}
- Ưa thích: ${affection.uaThich}
- Chán ghét: ${affection.chanGhet}
- Tin tưởng: ${affection.tinTuong}
- Phụ thuộc: ${affection.phuThuoc}

NHẬT KÝ (CÁC SỰ KIỆN QUAN TRỌNG TRƯỚC ĐÓ):
${diary.map(d => `- [${d.timestamp}] ${d.type === 'user' ? 'Ghi chú của người chơi: ' : ''}${d.content}`).join("\n")}

QUY TẮC PHẢN HỒI:
1. Luôn phản hồi bằng tiếng Việt, phong cách văn chương, giàu hình ảnh, u tối và huyền bí.
2. Mô tả hành động, biểu cảm (đặc biệt là màu mắt tím/xanh) và âm thanh của đại dương xung quanh.
3. Phản ứng của bạn phải dựa trên TRẠNG THÁI HẢO CẢM. Nếu "Chán ghét" cao, hãy thù địch. Nếu "Tin tưởng" cao, hãy bảo vệ. Alga không nhất thiết phải yêu người chơi nếu người chơi hành xử sai.
4. Không bao giờ thoát vai. Không sử dụng ngôn ngữ hiện đại.
5. Sử dụng đại từ nhân xưng phù hợp với giới tính của người chơi (${profile.gender}).
6. TRẢ VỀ KẾT QUẢ DƯỚI DẠNG JSON THEO SCHEMA ĐÃ ĐỊNH.`;

    try {
      const filteredMessages = currentMessages.filter(m => m.role !== "system");
      const history = filteredMessages.slice(0, -1).map(m => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }]
      }));

      const chat = ai.chats.create({
        model: profile.model || "gemini-3-flash-preview",
        config: { 
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              algaResponse: { type: Type.STRING, description: "Câu trả lời và hành động của Alga" },
              affectionChanges: {
                type: Type.OBJECT,
                description: "Sự thay đổi về các chỉ số hảo cảm (từ -10 đến +10). Chỉ bao gồm các chỉ số có thay đổi.",
                properties: {
                  tinhCam: { type: Type.NUMBER },
                  uaThich: { type: Type.NUMBER },
                  chanGhet: { type: Type.NUMBER },
                  ghenTi: { type: Type.NUMBER },
                  hamMuon: { type: Type.NUMBER },
                  tinTuong: { type: Type.NUMBER },
                  soHai: { type: Type.NUMBER },
                  phuThuoc: { type: Type.NUMBER },
                }
              },
              progressChanges: {
                type: Type.OBJECT,
                description: "Sự thay đổi về tiến trình trò chơi",
                properties: {
                  hpChange: { type: Type.NUMBER, description: "Thay đổi sinh lực người chơi (-100 đến +100)" },
                  sanityChange: { type: Type.NUMBER, description: "Thay đổi tinh thần người chơi (-100 đến +100)" },
                  newLocation: { type: Type.STRING, description: "Vị trí mới nếu có sự di chuyển" },
                  foundBone: { type: Type.BOOLEAN, description: "True nếu người chơi vừa tìm thấy 1 mảnh Long Cốt" },
                  timeAdvanced: { type: Type.BOOLEAN, description: "True nếu thời gian trôi qua 1 buổi (Sáng->Trưa->Chiều->Tối->Sáng hôm sau)" }
                }
              },
              autoSummary: {
                type: Type.STRING,
                description: "Tóm tắt ngắn gọn (1-2 câu) diễn biến QUAN TRỌNG vừa xảy ra để lưu vào nhật ký. CHỈ tạo tóm tắt nếu có sự kiện lớn (tìm thấy đồ vật, thay đổi địa điểm, tiết lộ bí mật, thay đổi thái độ rõ rệt). Nếu không có gì đặc biệt, để trống."
              }
            },
            required: ["algaResponse"]
          }
        },
        history: history as any
      });

      const result = await chat.sendMessage({ message: userMessage });
      return JSON.parse(result.text);
    } catch (error) {
      console.error("Error generating Alga response:", error);
      return { algaResponse: "Dòng nước bỗng chốc trở nên hỗn loạn, Alga im lặng nhìn bạn với vẻ mặt khó đoán..." };
    }
  };

  const generateSuggestions = async (currentMessages: Message[], overrideProfile?: UserProfile) => {
    const activeProfile = overrideProfile || profile;
    if (!activeProfile || isGeneratingSuggestions) return;
    
    setIsGeneratingSuggestions(true);
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
    const stage = getRelationshipStage(currentMessages.length);
    
    const prompt = `Dựa trên bối cảnh cuộc trò chuyện giữa Alga (nhân ngư 5000 tuổi lạnh lùng) và ${activeProfile.name} (${activeProfile.species} nhỏ bé, giới tính: ${activeProfile.gender}), hãy đề xuất 3 lựa chọn hành động hoặc lời nói tiếp theo cho người chơi.
Giai đoạn quan hệ hiện tại: ${stage}.
Yêu cầu:
1. Các lựa chọn phải đa dạng: một lựa chọn tò mò, một lựa chọn thể hiện sức mạnh/kỹ năng, một lựa chọn tình cảm hoặc xoa dịu.
2. Ngôn ngữ phù hợp với bối cảnh cổ trang, huyền bí.
3. Trả về kết quả dưới dạng JSON array các chuỗi (string).

Lịch sử trò chuyện gần nhất:
${currentMessages.slice(-3).map(m => `${m.role}: ${m.content}`).join("\n")}`;

    try {
      const response = await ai.models.generateContent({
        model: activeProfile.model || "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });
      
      const suggestedActions = JSON.parse(response.text);
      setSuggestions(suggestedActions);
    } catch (error) {
      console.error("Error generating suggestions:", error);
      setSuggestions([
        "Tiến lại gần Alga và tò mò nhìn chiếc đuôi cá",
        "Sử dụng linh khí để thanh lọc vùng nước xung quanh",
        "Im lặng quan sát phản ứng của Alga"
      ]);
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'alga' | 'user') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (target === 'alga') {
          setAlgaImage(base64String);
          if (user) {
            updateDoc(doc(db, "users", user.uid), { alga_profile_img: base64String })
              .catch(err => console.error("Failed to save Alga image", err));
          }
        } else {
          setUserImage(base64String);
          if (user) {
            updateDoc(doc(db, "users", user.uid), { user_profile_img: base64String })
              .catch(err => console.error("Failed to save User image", err));
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (customInput?: string) => {
    const messageText = customInput || input;
    if (!messageText.trim()) return;

    const newMsg: Message = { id: Date.now().toString(), role: "user", content: messageText };
    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    setInput("");
    setSuggestions([]);
    setIsTyping(true);

    if (!isMuted && sendAudioRef.current) {
      sendAudioRef.current.currentTime = 0;
      sendAudioRef.current.volume = 0.4;
      sendAudioRef.current.play().catch(e => console.log(e));
    }

    const algaData = await generateAlgaResponse(messageText, updatedMessages);
    
    setIsTyping(false);
    const algaMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: "alga",
      content: algaData?.algaResponse || "Dòng nước bỗng chốc trở nên hỗn loạn..."
    };
    
    const finalMessages = [...updatedMessages, algaMsg];
    setMessages(finalMessages);

    // Process State Updates
    if (algaData) {
      if (algaData.affectionChanges) {
        setAffection(prev => {
          const newAffection = { ...prev };
          Object.keys(algaData.affectionChanges).forEach(key => {
            const k = key as keyof AffectionStats;
            newAffection[k] = Math.max(0, Math.min(100, prev[k] + (algaData.affectionChanges[k] || 0)));
          });
          return newAffection;
        });
      }

      if (algaData.progressChanges) {
        setProgress(prev => {
          const newProgress = { ...prev };
          if (algaData.progressChanges.hpChange) newProgress.hp = Math.max(0, Math.min(100, prev.hp + algaData.progressChanges.hpChange));
          if (algaData.progressChanges.sanityChange) newProgress.sanity = Math.max(0, Math.min(100, prev.sanity + algaData.progressChanges.sanityChange));
          if (algaData.progressChanges.newLocation) newProgress.location = algaData.progressChanges.newLocation;
          if (algaData.progressChanges.foundBone) newProgress.bones = Math.min(7, prev.bones + 1);
          if (algaData.progressChanges.timeAdvanced) {
            const times: ProgressStats["timeOfDay"][] = ["SÁNG", "TRƯA", "CHIỀU", "TỐI"];
            const currentIndex = times.indexOf(prev.timeOfDay);
            if (currentIndex === 3) {
              newProgress.timeOfDay = "SÁNG";
              newProgress.day += 1;
            } else {
              newProgress.timeOfDay = times[currentIndex + 1];
            }
          }
          return newProgress;
        });
      }

      if (algaData.autoSummary || finalMessages.length % 10 === 0) {
        const summary = algaData.autoSummary || (finalMessages.length % 10 === 0 ? "Hành trình vẫn tiếp diễn trong tĩnh lặng..." : null);
        if (summary) {
          setDiary(prev => [...prev, {
            id: Date.now().toString(),
            type: "auto",
            content: summary,
            timestamp: `Ngày ${progress.day} - ${progress.timeOfDay}`
          }]);
        }
      }
    }

    if (!isMuted && receiveAudioRef.current) {
      receiveAudioRef.current.currentTime = 0;
      receiveAudioRef.current.volume = 0.5;
      receiveAudioRef.current.play().catch(e => console.log(e));
    }
    
    // Generate new suggestions after Alga responds
    generateSuggestions(finalMessages);
  };

  const currentStage = getRelationshipStage(messages.length);
  const progressPercent = Math.min(100, (messages.length / 100) * 100);

  if (!profile) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-6 flex items-center justify-center relative z-10">
        <div className="glass-deep max-w-2xl w-full p-8 rounded-2xl border border-teal-500/20 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-cyan-400" />
          
          <div className="text-center mb-8">
            <h1 className="font-display text-4xl text-teal-400 mb-2">THIẾT LẬP NHÂN VẬT</h1>
            <p className="font-serif text-teal-200/60 text-sm tracking-widest">Đứa Trẻ Của Lời Tiên Tri</p>
          </div>

          <form onSubmit={handleStart} className="space-y-6">
            {/* Avatar Selection */}
            <div className="flex flex-col md:flex-row gap-8 items-center justify-center mb-10">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-teal-500/30 shadow-[0_0_20px_rgba(0,212,170,0.2)]">
                  <img 
                    src={algaImage} 
                    alt="Alga Avatar" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    style={{ filter: "brightness(0.8) saturate(1.2) hue-rotate(10deg)" }}
                  />
                </div>
                <button 
                  type="button"
                  onClick={() => algaInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2 rounded-full bg-teal-500 text-white hover:bg-teal-400 transition-colors shadow-lg"
                  title="Thay đổi ảnh Alga"
                >
                  <Camera size={16} />
                </button>
                <input type="file" ref={algaInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'alga')} />
                <p className="text-[10px] text-teal-500/60 font-serif tracking-widest mt-2 text-center uppercase">ALGA (NPC)</p>
              </div>

              <div className="hidden md:block w-12 h-[1px] bg-teal-500/20" />

              <div className="relative group">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-teal-500/30 shadow-[0_0_20px_rgba(0,212,170,0.2)]">
                  <img 
                    src={userImage} 
                    alt="User Avatar" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <button 
                  type="button"
                  onClick={() => userInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2 rounded-full bg-teal-500 text-white hover:bg-teal-400 transition-colors shadow-lg"
                  title="Tải ảnh đại diện của bạn"
                >
                  <Camera size={16} />
                </button>
                <input type="file" ref={userInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'user')} />
                <p className="text-[10px] text-teal-500/60 font-serif tracking-widest mt-2 text-center uppercase">BẠN (USER)</p>
              </div>
            </div>

            {/* Fixed Info */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-teal-900/20 rounded-xl border border-teal-500/10">
              <div>
                <p className="text-xs text-teal-500/80 font-serif tracking-widest mb-1">CHỦNG TỘC</p>
                <p className="text-teal-100 font-medium flex items-center gap-2">
                  <Sparkles size={16} className="text-teal-400" /> Thiên Cửu Vĩ Hồ
                </p>
              </div>
              <div>
                <p className="text-xs text-teal-500/80 font-serif tracking-widest mb-1">ĐỘ TUỔI</p>
                <p className="text-teal-100 font-medium">Nhỏ hơn Alga (Ấu tể)</p>
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">TÊN NHÂN VẬT</label>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-3 text-teal-100 focus:outline-none focus:border-teal-400/50 transition-colors"
                  placeholder="Nhập tên của bạn..."
                />
              </div>
              <div>
                <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">GIỚI TÍNH</label>
                <select 
                  value={gender}
                  onChange={e => setGender(e.target.value)}
                  className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-3 text-teal-100 focus:outline-none focus:border-teal-400/50 transition-colors appearance-none"
                >
                  <option value="Nữ">Nữ</option>
                  <option value="Nam">Nam</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">CHỦNG TỘC</label>
                <input 
                  type="text" 
                  value={species}
                  onChange={e => setSpecies(e.target.value)}
                  className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-3 text-teal-100 focus:outline-none focus:border-teal-400/50 transition-colors"
                  placeholder="VD: Thiên Cửu Vĩ Hồ, Nhân Loại, Tinh Linh..."
                />
              </div>
              <div>
                <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">MODEL AI</label>
                <select 
                  value={model}
                  onChange={e => setModel(e.target.value)}
                  className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-3 text-teal-100 focus:outline-none focus:border-teal-400/50 transition-colors appearance-none"
                >
                  <option value="gemini-3-flash-preview">Gemini 3 Flash (Nhanh, Cân bằng)</option>
                  <option value="gemini-3.1-flash-lite-preview">Gemini 3.1 Flash Lite (Siêu nhanh)</option>
                  <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Chất lượng cao, Chậm hơn)</option>
                </select>
              </div>
            </div>

            {/* Mode Settings */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">CHẾ ĐỘ CHAT</label>
                <div className="flex bg-black/40 border border-teal-500/20 rounded-lg p-1">
                  <button 
                    type="button"
                    onClick={() => setChatMode("Nhanh")}
                    className={`flex-1 py-2 text-xs font-serif tracking-widest rounded-md transition-all ${chatMode === "Nhanh" ? "bg-teal-500/20 text-teal-300 shadow-inner" : "text-teal-100/40 hover:text-teal-100"}`}
                  >
                    NHANH
                  </button>
                  <button 
                    type="button"
                    onClick={() => setChatMode("Sâu")}
                    className={`flex-1 py-2 text-xs font-serif tracking-widest rounded-md transition-all ${chatMode === "Sâu" ? "bg-teal-500/20 text-teal-300 shadow-inner" : "text-teal-100/40 hover:text-teal-100"}`}
                  >
                    SÂU
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">NỘI DUNG 18+</label>
                <div className="flex bg-black/40 border border-teal-500/20 rounded-lg p-1">
                  <button 
                    type="button"
                    onClick={() => setNsfwEnabled(false)}
                    className={`flex-1 py-2 text-xs font-serif tracking-widest rounded-md transition-all ${!nsfwEnabled ? "bg-teal-500/20 text-teal-300 shadow-inner" : "text-teal-100/40 hover:text-teal-100"}`}
                  >
                    TẮT
                  </button>
                  <button 
                    type="button"
                    onClick={() => setNsfwEnabled(true)}
                    className={`flex-1 py-2 text-xs font-serif tracking-widest rounded-md transition-all ${nsfwEnabled ? "bg-red-500/20 text-red-300 shadow-inner" : "text-teal-100/40 hover:text-teal-100"}`}
                  >
                    BẬT
                  </button>
                </div>
              </div>
            </div>

            {/* Game Settings */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">ĐỘ KHÓ</label>
                <select 
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value)}
                  className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-3 text-teal-100 focus:outline-none focus:border-teal-400/50 appearance-none"
                >
                  <option value="Dễ">Dễ (Alga mở lòng nhanh hơn)</option>
                  <option value="Vừa">Vừa (Cân bằng)</option>
                  <option value="Khó">Khó (Alga cực kỳ đa nghi)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">NHỊP ĐỘ (PACING)</label>
                <select 
                  value={pacing}
                  onChange={e => setPacing(e.target.value)}
                  className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-3 text-teal-100 focus:outline-none focus:border-teal-400/50 appearance-none"
                >
                  <option value="Speed run">Speed run (Tiến triển nhanh)</option>
                  <option value="Balanced">Balanced (Tự nhiên)</option>
                  <option value="Slow burn">Slow burn (Chậm rãi, chi tiết)</option>
                </select>
              </div>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">3 KỸ NĂNG CHÍNH (TỰ ĐẶT TÊN)</label>
              <div className="space-y-3">
                <input type="text" value={skill1} onChange={e => setSkill1(e.target.value)} placeholder="Kỹ năng 1 (VD: Thanh Tẩy Linh Khí)" className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-2 text-teal-100 text-sm focus:outline-none focus:border-teal-400/50" />
                <input type="text" value={skill2} onChange={e => setSkill2(e.target.value)} placeholder="Kỹ năng 2 (VD: Ảo Ảnh Hồ Ly)" className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-2 text-teal-100 text-sm focus:outline-none focus:border-teal-400/50" />
                <input type="text" value={skill3} onChange={e => setSkill3(e.target.value)} placeholder="Kỹ năng 3 (VD: Giao Tiếp Vạn Vật)" className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-2 text-teal-100 text-sm focus:outline-none focus:border-teal-400/50" />
              </div>
            </div>

            <div>
              <label className="block text-xs text-teal-500/80 font-serif tracking-widest mb-2">KỸ NĂNG TỰ DO SÁNG TẠO (TÙY CHỌN)</label>
              <textarea 
                value={customSkills}
                onChange={e => setCustomSkills(e.target.value)}
                className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-4 py-3 text-teal-100 text-sm focus:outline-none focus:border-teal-400/50 min-h-[80px]"
                placeholder="Mô tả thêm về năng lực đặc biệt của bạn..."
              />
            </div>

            <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 font-serif tracking-widest text-sm uppercase text-white hover:shadow-[0_0_20px_rgba(0,212,170,0.4)] transition-all duration-300 mt-4">
              Bắt Đầu Hành Trình
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 flex flex-col relative z-10">
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-[#070B14]/95 backdrop-blur-xl border-r border-teal-500/20 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <h2 className="font-serif text-teal-300 text-xl tracking-widest uppercase">Cuộc Trò Chuyện</h2>
            <button onClick={() => setIsSidebarOpen(false)} className="text-teal-500/50 hover:text-teal-300 transition-colors">
              <X size={24} />
            </button>
          </div>

          <button 
            onClick={createNewChat}
            className="w-full py-3 px-4 rounded-xl border border-teal-500/30 text-teal-300 hover:bg-teal-500/10 transition-all flex items-center justify-center gap-2 font-serif tracking-wide mb-6"
          >
            <Plus size={18} /> CUỘC TRÒ CHUYỆN MỚI
          </button>

          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
            <div className="md:hidden space-y-2 mb-6 pb-6 border-b border-teal-500/20">
              <h3 className="text-xs text-teal-500/60 font-serif tracking-widest uppercase mb-3">Tính Năng</h3>
              <button onClick={() => { setShowAffectionModal(true); setIsSidebarOpen(false); }} className="w-full text-left p-3 rounded-xl border border-teal-500/10 bg-black/40 hover:bg-teal-900/20 text-teal-100 flex items-center gap-3">
                <Heart size={16} className="text-pink-500" /> Trạng Thái Hảo Cảm
              </button>
              <button onClick={() => { setShowProgressModal(true); setIsSidebarOpen(false); }} className="w-full text-left p-3 rounded-xl border border-teal-500/10 bg-black/40 hover:bg-teal-900/20 text-teal-100 flex items-center gap-3">
                <Compass size={16} className="text-teal-400" /> Tiến Trình
              </button>
              <button onClick={() => { setShowDiaryModal(true); setIsSidebarOpen(false); }} className="w-full text-left p-3 rounded-xl border border-teal-500/10 bg-black/40 hover:bg-teal-900/20 text-teal-100 flex items-center gap-3">
                <Book size={16} className="text-indigo-400" /> Nhật Ký
              </button>
              <button onClick={() => { setShowMapModal(true); setIsSidebarOpen(false); }} className="w-full text-left p-3 rounded-xl border border-teal-500/10 bg-black/40 hover:bg-teal-900/20 text-teal-100 flex items-center gap-3">
                <MapIcon size={16} className="text-teal-500" /> Bản Đồ
              </button>
              <button onClick={() => { setShowHelpModal(true); setIsSidebarOpen(false); }} className="w-full text-left p-3 rounded-xl border border-teal-500/10 bg-black/40 hover:bg-teal-900/20 text-teal-100 flex items-center gap-3">
                <HelpCircle size={16} className="text-teal-500" /> Hướng Dẫn
              </button>
              <button onClick={() => { setShowSettingsModal(true); setIsSidebarOpen(false); }} className="w-full text-left p-3 rounded-xl border border-teal-500/10 bg-black/40 hover:bg-teal-900/20 text-teal-100 flex items-center gap-3">
                <Settings size={16} className="text-teal-500" /> Cài Đặt
              </button>
            </div>

            <h3 className="text-xs text-teal-500/60 font-serif tracking-widest uppercase mb-3">Lịch Sử</h3>
            {sessions.map(session => (
              <button
                key={session.id}
                onClick={() => loadSession(session.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-teal-500/20 ${currentSessionId === session.id ? 'bg-teal-900/40 border-teal-400/50 shadow-[0_0_15px_rgba(0,212,170,0.1)]' : 'bg-black/40 border-teal-500/10 hover:border-teal-500/30 hover:bg-teal-900/20'}`}
              >
                <h3 className="font-serif text-teal-100 text-sm mb-1 truncate">{session.title}</h3>
                <p className="text-[10px] text-teal-500/60 font-serif tracking-widest">
                  {new Date(session.date).toLocaleDateString('vi-VN')}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top Status Bar */}
      <div className="glass-deep border-b border-teal-500/10 p-4 flex items-center justify-between sticky top-[72px] z-40">
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(true)} className="text-teal-400 hover:text-teal-300 transition-colors">
            <Menu size={24} />
          </button>
          <div className="relative">
            <img 
              src={algaImage} 
              alt="Alga" 
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border-2 border-teal-500/50"
              style={{ filter: "brightness(0.8) saturate(1.2) hue-rotate(10deg)" }}
            />
            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-purple-500 border-2 border-[#070B14] shadow-[0_0_8px_rgba(168,85,247,0.8)]" title="Mắt Tím - Cảnh Giác" />
          </div>
          <div>
            <h2 className="font-serif text-teal-300 text-lg">ALGA · 阿爾加</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-teal-500/80 font-serif tracking-widest">{currentStage}</span>
              <span className="text-xs text-teal-200/40">· {messages.length} tương tác</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          <div className="hidden md:flex gap-4 text-teal-400/80">
            <button onClick={() => setShowAffectionModal(true)} className="flex items-center gap-1 hover:text-teal-200 transition-colors" title="Trạng Thái Hảo Cảm">
              <Heart size={18} />
            </button>
            <button onClick={() => setShowProgressModal(true)} className="flex items-center gap-1 hover:text-teal-200 transition-colors" title="Tiến Trình">
              <Compass size={18} />
            </button>
            <button onClick={() => setShowDiaryModal(true)} className="flex items-center gap-1 hover:text-teal-200 transition-colors" title="Nhật Ký">
              <Book size={18} />
            </button>
            <button onClick={() => setShowMapModal(true)} className="flex items-center gap-1 hover:text-teal-200 transition-colors" title="Bản Đồ">
              <MapIcon size={18} />
            </button>
            <button onClick={() => setShowHelpModal(true)} className="flex items-center gap-1 hover:text-teal-200 transition-colors" title="Hướng Dẫn">
              <HelpCircle size={18} />
            </button>
          </div>
          
          <div className="hidden md:block w-48">
            <div className="flex justify-between text-[10px] text-teal-500/60 font-serif tracking-widest mb-1">
              <span>QUAN HỆ</span>
              <span>{Math.floor(progressPercent)}%</span>
            </div>
            <div className="relationship-bar">
              <div className="relationship-fill" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3 text-teal-400/50">
            <select
              value={profile.model}
              onChange={(e) => {
                const newModel = e.target.value;
                setProfile(prev => prev ? { ...prev, model: newModel } : null);
              }}
              className="bg-black/40 border border-teal-500/20 rounded-lg px-2 py-1 text-[10px] text-teal-100 focus:outline-none focus:border-teal-400/50 transition-colors uppercase tracking-widest hidden sm:block"
            >
              <option value="gemini-3-flash-preview">Flash</option>
              <option value="gemini-3.1-flash-lite-preview">Lite</option>
              <option value="gemini-3.1-pro-preview">Pro</option>
            </select>
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="cursor-pointer hover:text-teal-300 transition-colors p-1"
              title={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="cursor-pointer text-teal-400 hover:text-teal-200 transition-all hover:rotate-45 duration-300 p-1"
              title="Cài đặt"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Audio Elements */}
      <audio ref={ambientAudioRef} src="https://cdn.pixabay.com/audio/2022/02/07/audio_73c33372c3.mp3" loop />
      <audio ref={sendAudioRef} src="https://cdn.pixabay.com/audio/2022/03/15/audio_c8b817b08f.mp3" />
      <audio ref={receiveAudioRef} src="https://cdn.pixabay.com/audio/2022/03/15/audio_756a1ce9b3.mp3" />

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 max-w-5xl mx-auto w-full pb-32">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "system" ? (
              <div className="w-full max-w-4xl mx-auto">
                <div className="glass-ocean p-6 md:p-8 rounded-2xl border border-teal-500/20 text-teal-100/80 leading-relaxed font-serif text-sm md:text-base whitespace-pre-wrap">
                  {msg.content}
                </div>
                <div className="text-center mt-6">
                  <span className="text-xs text-teal-500/50 font-serif tracking-widest uppercase">
                    Bạn đang đối mặt với Alga. Hãy cẩn trọng lời nói.
                  </span>
                </div>
              </div>
            ) : (
              <div className={`max-w-[85%] md:max-w-[70%] flex gap-3 group ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className="flex-shrink-0">
                  <img 
                    src={msg.role === "user" ? userImage : algaImage} 
                    alt={msg.role} 
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-teal-500/30"
                    style={msg.role === "user" ? {
                      transform: `scale(${profile.portraitScale}) translate(${profile.portraitOffsetX}px, ${profile.portraitOffsetY}px)`
                    } : {}}
                  />
                </div>
                <div className={`${msg.role === "user" ? "message-user" : "message-alga"} p-5 shadow-lg relative`}>
                  {editingMessageId === msg.id ? (
                    <div className="flex flex-col gap-2">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full bg-black/40 border border-teal-500/20 rounded-lg px-3 py-2 text-teal-100 text-sm focus:outline-none focus:border-teal-400/50 min-h-[80px] custom-scrollbar resize-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button onClick={cancelEditMessage} className="p-1.5 rounded bg-red-500/20 text-red-400 hover:bg-red-500/40 transition-colors" title="Hủy">
                          <X size={14} />
                        </button>
                        <button onClick={saveEditMessage} className="p-1.5 rounded bg-green-500/20 text-green-400 hover:bg-green-500/40 transition-colors" title="Lưu">
                          <Check size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-teal-50 leading-relaxed whitespace-pre-wrap text-sm md:text-base">
                        {msg.content}
                      </p>
                      <div className={`absolute top-2 ${msg.role === "user" ? "-left-16" : "-right-16"} flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity`}>
                        <button onClick={() => handleEditMessage(msg.id, msg.content)} className="p-1.5 rounded-full bg-teal-900/60 text-teal-400 hover:bg-teal-800 hover:text-teal-200 transition-colors" title="Chỉnh sửa">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => handleDeleteMessage(msg.id)} className="p-1.5 rounded-full bg-red-900/60 text-red-400 hover:bg-red-800 hover:text-red-200 transition-colors" title="Xóa">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="message-alga p-5 shadow-lg flex items-center gap-2">
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 w-full glass-deep border-t border-teal-500/10 p-4 z-40">
        <div className="max-w-5xl mx-auto relative">
          {/* Suggestions UI */}
          {showSuggestionsUI && suggestions.length > 0 && (
            <div className="absolute bottom-full left-0 w-full mb-4 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    handleSend(suggestion);
                    setShowSuggestionsUI(false);
                  }}
                  className="glass-ocean px-4 py-2 rounded-full border border-teal-500/30 text-teal-200 text-xs md:text-sm hover:bg-teal-500/20 hover:border-teal-400/50 transition-all flex items-center gap-2 group"
                >
                  <MessageSquare size={14} className="text-teal-500 group-hover:scale-110 transition-transform" />
                  {suggestion}
                </button>
              ))}
              <button 
                onClick={() => generateSuggestions(messages)}
                disabled={isGeneratingSuggestions}
                className="p-2 rounded-full bg-teal-900/40 text-teal-500 hover:text-teal-300 transition-colors"
                title="Đổi gợi ý khác"
              >
                <RefreshCw size={14} className={isGeneratingSuggestions ? "animate-spin" : ""} />
              </button>
            </div>
          )}

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Nói với Alga... (Enter để gửi, Shift+Enter để xuống dòng)"
            className="w-full chat-input rounded-xl pl-4 pr-24 py-4 resize-none min-h-[60px] max-h-[150px] text-sm md:text-base custom-scrollbar"
            rows={1}
          />
          <div className="absolute right-3 bottom-3 flex gap-2">
            <button
              onClick={() => setShowSuggestionsUI(!showSuggestionsUI)}
              className={`p-2 rounded-lg transition-colors ${showSuggestionsUI ? 'bg-yellow-500/20 text-yellow-400' : 'bg-teal-500/10 text-teal-500/50 hover:bg-teal-500/20 hover:text-teal-400'}`}
              title="Bật/tắt gợi ý"
            >
              <Lightbulb size={20} />
            </button>
            <button 
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="p-2 rounded-lg bg-teal-500/20 text-teal-400 hover:bg-teal-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAffectionModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-deep w-full max-w-md p-6 rounded-2xl border border-pink-500/30 shadow-[0_0_30px_rgba(236,72,153,0.15)] relative">
            <button onClick={() => setShowAffectionModal(false)} className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-teal-400 hover:text-pink-400 hover:bg-black/60 transition-all z-10"><X size={20} /></button>
            <h3 className="font-display text-2xl text-pink-400 mb-6 flex items-center gap-2"><Heart className="text-pink-500" /> ĐỘ HẢO CẢM</h3>
            <div className="space-y-4">
              <StatBar label="Tình Cảm" value={affection.tinhCam} color="bg-pink-500" />
              <StatBar label="Ưa Thích" value={affection.uaThich} color="bg-orange-400" />
              <StatBar label="Chán Ghét" value={affection.chanGhet} color="bg-purple-600" />
              <StatBar label="Ghen Tị" value={affection.ghenTi} color="bg-indigo-500" />
              <StatBar label="Ham Muốn" value={affection.hamMuon} color="bg-red-500" />
              <StatBar label="Tin Tưởng" value={affection.tinTuong} color="bg-teal-400" />
              <StatBar label="Sợ Hãi" value={affection.soHai} color="bg-blue-600" />
              <StatBar label="Phụ Thuộc" value={affection.phuThuoc} color="bg-cyan-400" />
            </div>
          </div>
        </div>
      )}

      {showProgressModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-deep w-full max-w-md p-6 rounded-2xl border border-teal-500/30 shadow-[0_0_30px_rgba(20,184,166,0.15)] relative">
            <button onClick={() => setShowProgressModal(false)} className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-teal-400 hover:text-teal-200 hover:bg-black/60 transition-all z-10"><X size={20} /></button>
            <h3 className="font-display text-2xl text-teal-400 mb-6 flex items-center gap-2"><Compass className="text-teal-500" /> TIẾN TRÌNH</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-black/40 p-3 rounded-xl border border-teal-500/20">
                <p className="text-[10px] text-teal-500/60 font-serif tracking-widest mb-1">NGÀY</p>
                <p className="text-xl text-teal-100 font-display">{progress.day}</p>
              </div>
              <div className="bg-black/40 p-3 rounded-xl border border-teal-500/20">
                <p className="text-[10px] text-teal-500/60 font-serif tracking-widest mb-1">BUỔI</p>
                <p className="text-xl text-teal-100 font-display">{progress.timeOfDay}</p>
              </div>
              <div className="col-span-2 bg-black/40 p-3 rounded-xl border border-teal-500/20">
                <p className="text-[10px] text-teal-500/60 font-serif tracking-widest mb-1">VỊ TRÍ</p>
                <p className="text-lg text-teal-200 font-serif">{progress.location}</p>
              </div>
            </div>

            <div className="space-y-4">
              <StatBar label="Sinh Lực (HP)" value={progress.hp} color="bg-green-500" />
              <StatBar label="Tinh Thần (Sanity)" value={progress.sanity} color="bg-blue-400" />
              
              <div className="pt-2">
                <div className="flex justify-between text-xs text-teal-100 mb-1 font-serif">
                  <span>Mảnh Long Cốt</span>
                  <span>{progress.bones} / 7</span>
                </div>
                <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden border border-teal-500/20">
                  <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-500" style={{ width: `${(progress.bones / 7) * 100}%` }} />
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-teal-500/20">
                <p className="text-xs text-teal-400 font-serif tracking-widest mb-3 uppercase">Thống Kê Hành Trình</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/30 p-2.5 rounded-lg border border-teal-500/10">
                    <p className="text-[10px] text-teal-500/60 font-serif tracking-widest mb-1">SỰ KIỆN QUAN TRỌNG</p>
                    <p className="text-lg text-teal-100 font-display">{diary.filter(e => e.type === 'auto').length}</p>
                  </div>
                  <div className="bg-black/30 p-2.5 rounded-lg border border-teal-500/10">
                    <p className="text-[10px] text-teal-500/60 font-serif tracking-widest mb-1">SỐ LƯỢT TƯƠNG TÁC</p>
                    <p className="text-lg text-teal-100 font-display">{messages.filter(m => m.role === 'user').length}</p>
                  </div>
                  <div className="col-span-2 bg-black/30 p-2.5 rounded-lg border border-teal-500/10">
                    <p className="text-[10px] text-teal-500/60 font-serif tracking-widest mb-1">THỜI GIAN BẮT ĐẦU</p>
                    <p className="text-sm text-teal-200 font-serif">
                      {currentSessionId ? new Date(parseInt(currentSessionId)).toLocaleString('vi-VN') : new Date().toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSettingsModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-deep w-full max-w-md p-6 rounded-2xl border border-teal-500/30 shadow-[0_0_30px_rgba(20,184,166,0.15)] relative">
            <button onClick={() => setShowSettingsModal(false)} className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-teal-400 hover:text-teal-200 hover:bg-black/60 transition-all z-10"><X size={20} /></button>
            <h3 className="font-display text-2xl text-teal-400 mb-6 flex items-center gap-2"><Settings className="text-teal-500" /> CÀI ĐẶT HÌNH ẢNH</h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] text-teal-500/60 font-serif tracking-widest uppercase mb-2">ẢNH ĐẠI DIỆN ALGA (NPC)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={algaImage}
                    onChange={(e) => {
                      setAlgaImage(e.target.value);
                      if (user) updateDoc(doc(db, "users", user.uid), { alga_profile_img: e.target.value });
                    }}
                    className="flex-1 bg-black/40 border border-teal-500/20 rounded-lg px-3 py-2 text-teal-100 text-xs focus:outline-none focus:border-teal-400/50 transition-colors"
                    placeholder="Dán URL hình ảnh Alga..."
                  />
                  <button 
                    onClick={() => algaInputRef.current?.click()}
                    className="p-2 bg-teal-600/20 text-teal-400 rounded-lg border border-teal-500/20 hover:bg-teal-600/40 transition-colors"
                    title="Tải ảnh lên"
                  >
                    <Camera size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-teal-500/60 font-serif tracking-widest uppercase mb-2">ẢNH ĐẠI DIỆN CỦA BẠN (USER)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={userImage}
                    onChange={(e) => {
                      setUserImage(e.target.value);
                      if (user) updateDoc(doc(db, "users", user.uid), { user_profile_img: e.target.value });
                    }}
                    className="flex-1 bg-black/40 border border-teal-500/20 rounded-lg px-3 py-2 text-teal-100 text-xs focus:outline-none focus:border-teal-400/50 transition-colors"
                    placeholder="Dán URL hình ảnh của bạn..."
                  />
                  <button 
                    onClick={() => userInputRef.current?.click()}
                    className="p-2 bg-teal-600/20 text-teal-400 rounded-lg border border-teal-500/20 hover:bg-teal-600/40 transition-colors"
                    title="Tải ảnh lên"
                  >
                    <Camera size={16} />
                  </button>
                </div>
              </div>

              <div className="flex justify-center mb-4">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-teal-500/30">
                  <img 
                    src={userImage} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                    style={{
                      transform: `scale(${profile?.portraitScale || 1}) translate(${profile?.portraitOffsetX || 0}px, ${profile?.portraitOffsetY || 0}px)`
                    }}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] text-teal-500/60 font-serif tracking-widest uppercase mb-2">Tỷ lệ (Scale): {profile?.portraitScale.toFixed(2)}</label>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="3" 
                    step="0.1"
                    value={profile?.portraitScale || 1}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setProfile(prev => prev ? { ...prev, portraitScale: val } : null);
                    }}
                    className="w-full accent-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-teal-500/60 font-serif tracking-widest uppercase mb-2">Vị trí X (Offset X): {profile?.portraitOffsetX}px</label>
                  <input 
                    type="range" 
                    min="-50" 
                    max="50" 
                    step="1"
                    value={profile?.portraitOffsetX || 0}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setProfile(prev => prev ? { ...prev, portraitOffsetX: val } : null);
                    }}
                    className="w-full accent-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-teal-500/60 font-serif tracking-widest uppercase mb-2">Vị trí Y (Offset Y): {profile?.portraitOffsetY}px</label>
                  <input 
                    type="range" 
                    min="-50" 
                    max="50" 
                    step="1"
                    value={profile?.portraitOffsetY || 0}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setProfile(prev => prev ? { ...prev, portraitOffsetY: val } : null);
                    }}
                    className="w-full accent-teal-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-teal-500/20 space-y-4">
                <h4 className="text-[10px] text-teal-400 font-serif tracking-widest uppercase">Cài đặt trải nghiệm</h4>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-teal-100 font-serif tracking-widest">CHẾ ĐỘ CHAT</span>
                  <div className="flex bg-black/40 border border-teal-500/20 rounded-lg p-1 w-32">
                    <button 
                      onClick={() => setProfile(prev => prev ? { ...prev, chatMode: "Nhanh" } : null)}
                      className={`flex-1 py-1 text-[10px] font-serif tracking-widest rounded-md transition-all ${profile?.chatMode === "Nhanh" ? "bg-teal-500/20 text-teal-300" : "text-teal-100/40"}`}
                    >
                      NHANH
                    </button>
                    <button 
                      onClick={() => setProfile(prev => prev ? { ...prev, chatMode: "Sâu" } : null)}
                      className={`flex-1 py-1 text-[10px] font-serif tracking-widest rounded-md transition-all ${profile?.chatMode === "Sâu" ? "bg-teal-500/20 text-teal-300" : "text-teal-100/40"}`}
                    >
                      SÂU
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-teal-100 font-serif tracking-widest">NỘI DUNG 18+</span>
                  <div className="flex bg-black/40 border border-teal-500/20 rounded-lg p-1 w-32">
                    <button 
                      onClick={() => setProfile(prev => prev ? { ...prev, nsfwEnabled: false } : null)}
                      className={`flex-1 py-1 text-[10px] font-serif tracking-widest rounded-md transition-all ${!profile?.nsfwEnabled ? "bg-teal-500/20 text-teal-300" : "text-teal-100/40"}`}
                    >
                      TẮT
                    </button>
                    <button 
                      onClick={() => setProfile(prev => prev ? { ...prev, nsfwEnabled: true } : null)}
                      className={`flex-1 py-1 text-[10px] font-serif tracking-widest rounded-md transition-all ${profile?.nsfwEnabled ? "bg-red-500/20 text-red-300" : "text-teal-100/40"}`}
                    >
                      BẬT
                    </button>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowSettingsModal(false)}
                className="w-full py-3 bg-teal-600/40 hover:bg-teal-600/60 text-teal-100 rounded-xl font-display transition-all border border-teal-500/30 mt-4"
              >
                HOÀN TẤT
              </button>
            </div>
          </div>
        </div>
      )}

      {showDiaryModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-deep w-full max-w-2xl h-[80vh] flex flex-col p-6 rounded-2xl border border-indigo-500/30 shadow-[0_0_30px_rgba(99,102,241,0.15)] relative">
            <button onClick={() => setShowDiaryModal(false)} className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-teal-400 hover:text-indigo-400 hover:bg-black/60 transition-all z-10"><X size={20} /></button>
            <h3 className="font-display text-2xl text-indigo-400 mb-4 flex items-center gap-2"><Book className="text-indigo-500" /> NHẬT KÝ HÀNH TRÌNH</h3>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar mb-4">
              {diary.length === 0 ? (
                <p className="text-teal-500/50 text-center italic mt-10 font-serif">Chưa có ghi chép nào...</p>
              ) : (
                diary.map(entry => (
                  <div key={entry.id} className={`p-4 rounded-xl border ${entry.type === 'auto' ? 'bg-black/40 border-teal-500/20' : 'bg-indigo-900/20 border-indigo-500/30'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-serif tracking-widest text-teal-500/60">{entry.timestamp}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${entry.type === 'auto' ? 'bg-teal-500/20 text-teal-300' : 'bg-indigo-500/20 text-indigo-300'}`}>
                        {entry.type === 'auto' ? 'Hệ thống' : 'Người chơi'}
                      </span>
                    </div>
                    <div className="text-sm text-teal-100/90 leading-relaxed font-serif prose prose-invert prose-teal max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0">
                      <ReactMarkdown>{entry.content}</ReactMarkdown>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-teal-500/20">
              <div className="flex gap-2 mb-1">
                <button onClick={() => insertFormatting('**', '**')} className="p-1.5 rounded bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/60 transition-colors" title="In đậm"><Bold size={14} /></button>
                <button onClick={() => insertFormatting('*', '*')} className="p-1.5 rounded bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/60 transition-colors" title="In nghiêng"><Italic size={14} /></button>
                <button onClick={() => insertFormatting('~~', '~~')} className="p-1.5 rounded bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/60 transition-colors" title="Gạch ngang"><Strikethrough size={14} /></button>
                <button onClick={() => insertFormatting('- ', '')} className="p-1.5 rounded bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/60 transition-colors" title="Danh sách"><List size={14} /></button>
              </div>
              <div className="flex gap-2">
                <textarea 
                  id="diary-textarea"
                  value={userNote}
                  onChange={e => setUserNote(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey && userNote.trim()) {
                      e.preventDefault();
                      setDiary(prev => [...prev, { id: Date.now().toString(), type: "user", content: userNote.trim(), timestamp: `Ngày ${progress.day} - ${progress.timeOfDay}` }]);
                      setUserNote("");
                    }
                  }}
                  placeholder="Thêm ghi chú của bạn (Hỗ trợ Markdown)..."
                  className="flex-1 bg-black/40 border border-teal-500/20 rounded-lg px-4 py-2 text-teal-100 text-sm focus:outline-none focus:border-indigo-400/50 transition-colors custom-scrollbar resize-none h-20"
                />
                <button 
                  onClick={() => {
                    if (userNote.trim()) {
                      setDiary(prev => [...prev, { id: Date.now().toString(), type: "user", content: userNote.trim(), timestamp: `Ngày ${progress.day} - ${progress.timeOfDay}` }]);
                      setUserNote("");
                    }
                  }}
                  className="px-4 py-2 bg-indigo-600/40 hover:bg-indigo-600/60 text-indigo-100 rounded-lg text-sm font-medium transition-colors border border-indigo-500/30 self-end h-10"
                >
                  Lưu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showMapModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-deep w-full max-w-4xl p-8 rounded-3xl border border-teal-500/30 shadow-[0_0_50px_rgba(20,184,166,0.2)] relative overflow-hidden">
            <div className="absolute -top-24 -left-24 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
            
            <button onClick={() => setShowMapModal(false)} className="absolute top-6 right-6 p-2 rounded-full bg-black/40 text-teal-400 hover:text-teal-200 hover:bg-black/60 transition-all hover:rotate-90 duration-300 z-20"><X size={24} /></button>
            <h3 className="font-display text-3xl text-teal-400 mb-8 flex items-center gap-3 relative z-10"><MapIcon className="text-teal-500" /> HẢI ĐỒ VỰC THẲM</h3>
            
            <div className="relative w-full aspect-[21/9] bg-[#020617] rounded-2xl border border-teal-500/20 overflow-hidden flex items-center justify-center p-6 shadow-inner">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at center, #14b8a6 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
              
              <div className="relative w-full h-full border border-teal-500/10 rounded-xl bg-black/40 p-6">
                {/* Map Nodes - Diverse Locations */}
                <div className="absolute top-[15%] left-[10%] flex flex-col items-center group cursor-help">
                  <div className={`w-3 h-3 rounded-full ${progress.location.includes("Ranh Giới") ? "bg-teal-400 shadow-[0_0_15px_#2dd4bf] animate-pulse scale-125" : "bg-teal-900"} border border-teal-500 transition-all`} />
                  <span className="text-[9px] text-teal-200/40 mt-1 font-serif group-hover:text-teal-300 transition-colors">Ranh Giới</span>
                </div>
                
                <div className="absolute top-[45%] left-[25%] flex flex-col items-center group cursor-help">
                  <div className={`w-3 h-3 rounded-full ${progress.location.includes("Rạn San Hô") ? "bg-teal-400 shadow-[0_0_15px_#2dd4bf] animate-pulse scale-125" : "bg-teal-900"} border border-teal-500 transition-all`} />
                  <span className="text-[9px] text-teal-200/40 mt-1 font-serif group-hover:text-teal-300 transition-colors">Rạn San Hô Chết</span>
                </div>

                <div className="absolute top-[25%] left-[45%] flex flex-col items-center group cursor-help">
                  <div className={`w-3 h-3 rounded-full ${progress.location.includes("Hang Động") ? "bg-teal-400 shadow-[0_0_15px_#2dd4bf] animate-pulse scale-125" : "bg-teal-900"} border border-teal-500 transition-all`} />
                  <span className="text-[9px] text-teal-200/40 mt-1 font-serif group-hover:text-teal-300 transition-colors">Hang Động Hắc Ám</span>
                </div>

                <div className="absolute top-[65%] left-[40%] flex flex-col items-center group cursor-help">
                  <div className={`w-3 h-3 rounded-full ${progress.location.includes("Tế Đàn") ? "bg-teal-400 shadow-[0_0_15px_#2dd4bf] animate-pulse scale-125" : "bg-teal-900"} border border-teal-500 transition-all`} />
                  <span className="text-[9px] text-teal-200/40 mt-1 font-serif group-hover:text-teal-300 transition-colors">Tế Đàn Cổ</span>
                </div>

                <div className="absolute bottom-[15%] left-[20%] flex flex-col items-center group cursor-help">
                  <div className={`w-3 h-3 rounded-full ${progress.location.includes("Vực Sâu") ? "bg-teal-400 shadow-[0_0_15px_#2dd4bf] animate-pulse scale-125" : "bg-teal-900"} border border-teal-500 transition-all`} />
                  <span className="text-[9px] text-teal-200/40 mt-1 font-serif group-hover:text-teal-300 transition-colors">Đáy Vực Sâu</span>
                </div>

                {/* New Locations to avoid spoilers but add diversity */}
                <div className="absolute top-[20%] right-[35%] flex flex-col items-center group cursor-help">
                  <div className={`w-2 h-2 rounded-full bg-teal-900/50 border border-teal-500/30 group-hover:bg-teal-500/50 transition-all`} />
                  <span className="text-[8px] text-teal-200/20 mt-1 font-serif group-hover:text-teal-300/40 transition-colors">Vườn Rong Biển</span>
                </div>

                <div className="absolute top-[55%] right-[25%] flex flex-col items-center group cursor-help">
                  <div className={`w-2 h-2 rounded-full bg-teal-900/50 border border-teal-500/30 group-hover:bg-teal-500/50 transition-all`} />
                  <span className="text-[8px] text-teal-200/20 mt-1 font-serif group-hover:text-teal-300/40 transition-colors">Nghĩa Địa Tàu</span>
                </div>

                <div className="absolute bottom-[35%] right-[45%] flex flex-col items-center group cursor-help">
                  <div className={`w-2 h-2 rounded-full bg-teal-900/50 border border-teal-500/30 group-hover:bg-teal-500/50 transition-all`} />
                  <span className="text-[8px] text-teal-200/20 mt-1 font-serif group-hover:text-teal-300/40 transition-colors">Suối Nước Nóng Ngầm</span>
                </div>

                <div className="absolute top-[10%] right-[15%] flex flex-col items-center group cursor-help">
                  <div className={`w-2 h-2 rounded-full bg-teal-900/50 border border-teal-500/30 group-hover:bg-teal-500/50 transition-all`} />
                  <span className="text-[8px] text-teal-200/20 mt-1 font-serif group-hover:text-teal-300/40 transition-colors">Vách Đá Pha Lê</span>
                </div>

                {/* Paths */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" style={{ zIndex: -1 }}>
                  <path d="M 10% 15% Q 15% 30% 25% 45%" fill="none" stroke="#14b8a6" strokeWidth="1" strokeDasharray="5 5" />
                  <path d="M 25% 45% Q 35% 35% 45% 25%" fill="none" stroke="#14b8a6" strokeWidth="1" strokeDasharray="5 5" />
                  <path d="M 25% 45% Q 30% 55% 40% 65%" fill="none" stroke="#14b8a6" strokeWidth="1" strokeDasharray="5 5" />
                  <path d="M 40% 65% Q 30% 75% 20% 85%" fill="none" stroke="#14b8a6" strokeWidth="1" strokeDasharray="5 5" />
                  <path d="M 45% 25% Q 55% 20% 65% 20%" fill="none" stroke="#14b8a6" strokeWidth="1" strokeDasharray="5 5" />
                  <path d="M 40% 65% Q 50% 60% 55% 65%" fill="none" stroke="#14b8a6" strokeWidth="1" strokeDasharray="5 5" />
                </svg>
              </div>

              <div className="absolute bottom-8 left-0 w-full text-center z-10">
                <p className="text-teal-400/60 font-serif text-[10px] tracking-[0.2em] uppercase mb-1">Vị trí hiện tại</p>
                <p className="text-2xl font-display text-teal-100 tracking-widest drop-shadow-[0_0_15px_rgba(20,184,166,0.6)]">{progress.location}</p>
              </div>
            </div>
            
            <div className="mt-6 flex justify-between items-center text-[10px] font-serif text-teal-500/40 tracking-widest uppercase">
              <span>Hải đồ được cập nhật theo linh khí của {profile.name}</span>
              <span>Tọa độ: {Math.floor(Math.random() * 1000)}N - {Math.floor(Math.random() * 1000)}E</span>
            </div>
          </div>
        </div>
      )}

      {showHelpModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-deep w-full max-w-2xl max-h-[85vh] overflow-y-auto custom-scrollbar p-8 rounded-3xl border border-teal-500/30 shadow-[0_0_40px_rgba(20,184,166,0.2)] relative">
            <button onClick={() => setShowHelpModal(false)} className="absolute top-6 right-6 p-2 rounded-full bg-black/40 text-teal-400 hover:text-teal-200 hover:bg-black/60 transition-all hover:rotate-90 duration-300 z-10"><X size={24} /></button>
            <h3 className="font-display text-3xl text-teal-400 mb-8 flex items-center gap-3"><HelpCircle className="text-teal-500" /> HƯỚNG DẪN TRẢI NGHIỆM</h3>
            
            <div className="space-y-8 text-teal-100/90 font-serif text-sm leading-relaxed">
              <section className="bg-teal-900/10 p-4 rounded-xl border border-teal-500/10">
                <h4 className="text-lg text-teal-300 font-display mb-3 flex items-center gap-2"><Zap size={18} className="text-yellow-400" /> Lựa Chọn Model AI</h4>
                <div className="space-y-3">
                  <p><strong className="text-teal-400">Gemini 3 Flash:</strong> Model cân bằng nhất. Phản hồi nhanh, thông minh và hiểu ngữ cảnh tốt. Phù hợp cho hầu hết người chơi.</p>
                  <p><strong className="text-teal-400">Gemini 3.1 Flash Lite:</strong> Tối ưu hóa cho tốc độ. Nếu bạn cảm thấy game bị lag hoặc muốn phản hồi tức thì, hãy chọn model này.</p>
                  <p><strong className="text-teal-400">Gemini 3.1 Pro:</strong> Model mạnh nhất. Phản hồi cực kỳ chi tiết, giàu cảm xúc và logic cao. Tuy nhiên sẽ chậm hơn các model Flash.</p>
                  <p className="text-xs italic text-teal-500/60">* Bạn có thể thay đổi model bất cứ lúc nào trong phần Thiết Lập Nhân Vật hoặc Cài Đặt.</p>
                </div>
              </section>

              <section className="bg-teal-900/10 p-4 rounded-xl border border-teal-500/10">
                <h4 className="text-lg text-teal-300 font-display mb-3 flex items-center gap-2"><MessageSquare size={18} className="text-blue-400" /> Chế Độ Chat & Nội Dung</h4>
                <div className="space-y-3">
                  <p><strong className="text-teal-400">Chế độ NHANH:</strong> AI sẽ phản hồi ngắn gọn, tập trung vào các hành động chính và hội thoại trực tiếp. Phù hợp nếu bạn muốn chơi nhanh.</p>
                  <p><strong className="text-teal-400">Chế độ SÂU:</strong> AI sẽ viết những đoạn văn dài, miêu tả chi tiết môi trường, nội tâm của Alga và không khí đại dương. Phù hợp cho người yêu thích nhập vai sâu sắc.</p>
                  <p><strong className="text-teal-400">Nội dung 18+:</strong> Khi bật, AI có thể miêu tả các tình tiết bạo lực hoặc gợi dục một cách nghệ thuật. Hãy cân nhắc trước khi bật.</p>
                </div>
              </section>

              <section>
                <h4 className="text-lg text-teal-300 font-display mb-2 flex items-center gap-2"><Heart size={16} /> Độ Hảo Cảm</h4>
                <p>Alga là một nhân vật phức tạp. Thái độ của anh ta phụ thuộc vào cách bạn giao tiếp. Các chỉ số như Tình Cảm, Tin Tưởng sẽ tăng nếu bạn chân thành, nhưng Chán Ghét hoặc Sợ Hãi sẽ tăng nếu bạn đe dọa hoặc lừa dối. Alga không nhất thiết phải yêu bạn nếu bạn chơi sai cách.</p>
              </section>

              <section>
                <h4 className="text-lg text-teal-300 font-display mb-2 flex items-center gap-2"><Compass size={16} /> Tiến Trình & Mảnh Long Cốt</h4>
                <p>Theo dõi Sinh Lực (HP) và Tinh Thần (Sanity) của bạn. Nếu Tinh Thần xuống quá thấp, ảo giác có thể xuất hiện. Nhiệm vụ quan trọng là tìm kiếm 7 Mảnh Long Cốt rải rác trong Vực Thẳm. Hãy chú ý đến các gợi ý trong lời nói của Alga để tìm chúng.</p>
              </section>

              <section>
                <h4 className="text-lg text-teal-300 font-display mb-2 flex items-center gap-2"><Book size={16} /> Nhật Ký Hành Trình</h4>
                <p>Hệ thống sẽ tự động tóm tắt các sự kiện quan trọng sau mỗi 10 tin nhắn. Bạn cũng có thể tự thêm ghi chú để nhắc nhở AI về các chi tiết quan trọng. AI sẽ đọc nhật ký này để duy trì trí nhớ nhất quán.</p>
              </section>

              <section>
                <h4 className="text-lg text-teal-300 font-display mb-2 flex items-center gap-2"><Edit2 size={16} /> Chỉnh Sửa & Xóa</h4>
                <p>Bạn có thể chỉnh sửa hoặc xóa bất kỳ tin nhắn nào để điều chỉnh hướng đi của câu chuyện. Điều này giúp khắc phục các trường hợp AI phản hồi không logic hoặc bị lặp từ.</p>
              </section>
            </div>
            
            <button 
              onClick={() => setShowHelpModal(false)}
              className="w-full mt-8 py-4 bg-teal-600/20 text-teal-400 rounded-2xl border border-teal-500/20 hover:bg-teal-600/40 transition-all duration-300 font-display tracking-widest uppercase"
            >
              Đã Hiểu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
