import React, { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Camera, User, Sparkles, Trash2, Maximize2, LogOut } from "lucide-react";
import { useAuth } from "../AuthContext";
import { db } from "../firebase";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const BONES = [
  { id: 1, name: "THỦY TÂM", kanji: "水心", desc: "Trái Tim Nước", ocean: "Thái Bình Dương", loc: "Rãnh Mariana, ~8,000m", element: "Nước thuần khiết", power: "Chữa lành vết thương, thanh lọc nước ô nhiễm", stars: 1 },
  { id: 2, name: "TRIỀU NGUYỆT", kanji: "潮月", desc: "Trăng Thủy Triều", ocean: "Ấn Độ Dương", loc: "Vịnh Bengal, ~3,000m", element: "Ánh trăng + Thủy triều", power: "Điều khiển thủy triều, phát sáng đêm trăng tròn", stars: 2 },
  { id: 3, name: "BĂNG TĨNH", kanji: "冰靜", desc: "Băng Vĩnh Cửu", ocean: "Bắc Băng Dương", loc: "Dưới tảng băng Bắc Cực", element: "Băng + Tĩnh lặng", power: "Đóng băng cảm xúc tiêu cực, làm lạnh nước", stars: 3 },
  { id: 4, name: "PHONG BA", kanji: "風波", desc: "Bão Tố", ocean: "Đại Tây Dương", loc: "Tam Giác Bermuda, ~5,000m", element: "Gió + Sóng dữ", power: "Điều khiển sóng gió, mở cánh cổng không gian", stars: 4 },
  { id: 5, name: "HỒI ỨC", kanji: "回憶", desc: "Ký Ức Biển", ocean: "Thái Bình Dương (phía Nam)", loc: "Great Barrier Reef, Úc", element: "Ký ức + Thời gian", power: "Lưu giữ ký ức, khôi phục ký ức đã mất", stars: 3 },
  { id: 6, name: "CUỒNG NỘ", kanji: "狂怒", desc: "Cơn Thịnh Nộ", ocean: "Nam Đại Dương", loc: "Gần Nam Cực, núi lửa ngầm", element: "Sấm sét + Giận dữ", power: "Sức mạnh hủy diệt, kiểm soát sấm sét dưới nước", stars: 5 },
  { id: 7, name: "HỒI SINH", kanji: "回生", desc: "Sự Tái Sinh", ocean: "Rãnh Mariana", loc: "Challenger Deep, ~11,000m", element: "Sự sống + Hy vọng", power: "Chữa lành Đại Dương hoàn toàn, khôi phục Âm Ngân Biển Cả", stars: 5 },
];

export default function Profile() {
  const { user, logout } = useAuth();
  const [algaImage, setAlgaImage] = useState<string>("https://images.unsplash.com/photo-1583073600538-f219ab95457d?q=80&w=1974&auto=format&fit=crop");
  const [userImage, setUserImage] = useState<string>("https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1976&auto=format&fit=crop");
  const [userName, setUserName] = useState<string>("Bạch Hồ");
  const [algaScale, setAlgaScale] = useState(1);
  const [userScale, setUserScale] = useState(1);
  const [algaOffset, setAlgaOffset] = useState({ x: 0, y: 0 });
  const [userOffset, setUserOffset] = useState({ x: 0, y: 0 });
  const [hasUploadedAlga, setHasUploadedAlga] = useState(false);
  const [hasUploadedUser, setHasUploadedUser] = useState(false);
  
  const algaInputRef = useRef<HTMLInputElement>(null);
  const userInputRef = useRef<HTMLInputElement>(null);

  // Load from Firestore
  useEffect(() => {
    if (!user) return;
    
    const loadProfile = async () => {
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.alga_profile_img) {
            setAlgaImage(data.alga_profile_img);
            setHasUploadedAlga(true);
          }
          if (data.user_profile_img) {
            setUserImage(data.user_profile_img);
            setHasUploadedUser(true);
          }
          if (data.user_profile_name) setUserName(data.user_profile_name);
          if (data.alga_scale) setAlgaScale(parseFloat(data.alga_scale));
          if (data.user_scale) setUserScale(parseFloat(data.user_scale));
          if (data.alga_offset) setAlgaOffset(JSON.parse(data.alga_offset));
          if (data.user_offset) setUserOffset(JSON.parse(data.user_offset));
        } else {
          // Initialize user document if it doesn't exist
          await setDoc(docRef, {
            user_profile_name: "Bạch Hồ",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      }
    };
    
    loadProfile();
  }, [user]);

  const saveToFirestore = async (updates: any) => {
    if (!user) return;
    try {
      const docRef = doc(db, "users", user.uid);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error saving to Firestore:", error);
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
          setHasUploadedAlga(true);
          saveToFirestore({ alga_profile_img: base64String });
        } else {
          setUserImage(base64String);
          setHasUploadedUser(true);
          saveToFirestore({ user_profile_img: base64String });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const resetImage = (target: 'alga' | 'user') => {
    if (target === 'alga') {
      const defaultAlga = "https://images.unsplash.com/photo-1583073600538-f219ab95457d?q=80&w=1974&auto=format&fit=crop";
      setAlgaImage(defaultAlga);
      setAlgaScale(1);
      setAlgaOffset({ x: 0, y: 0 });
      setHasUploadedAlga(false);
      saveToFirestore({ 
        alga_profile_img: "", 
        alga_scale: "1", 
        alga_offset: JSON.stringify({ x: 0, y: 0 }) 
      });
    } else {
      const defaultUser = "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1976&auto=format&fit=crop";
      setUserImage(defaultUser);
      setUserScale(1);
      setUserOffset({ x: 0, y: 0 });
      setHasUploadedUser(false);
      saveToFirestore({ 
        user_profile_img: "", 
        user_scale: "1", 
        user_offset: JSON.stringify({ x: 0, y: 0 }) 
      });
    }
  };

  const updateScale = (val: number, target: 'alga' | 'user') => {
    if (target === 'alga') {
      setAlgaScale(val);
      saveToFirestore({ alga_scale: val.toString() });
    } else {
      setUserScale(val);
      saveToFirestore({ user_scale: val.toString() });
    }
  };

  const updateOffset = (axis: 'x' | 'y', val: number, target: 'alga' | 'user') => {
    if (target === 'alga') {
      const newOffset = { ...algaOffset, [axis]: val };
      setAlgaOffset(newOffset);
      saveToFirestore({ alga_offset: JSON.stringify(newOffset) });
    } else {
      const newOffset = { ...userOffset, [axis]: val };
      setUserOffset(newOffset);
      saveToFirestore({ user_offset: JSON.stringify(newOffset) });
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 text-white relative z-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-5xl font-display text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-blue-500">
            HỒ SƠ HÀNH TRÌNH
          </h1>
          <button 
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-all"
          >
            <LogOut size={18} />
            <span className="font-serif text-sm">Đăng xuất</span>
          </button>
        </div>
        
        {/* Info Grid */}
        <div className="grid lg:grid-cols-12 gap-10 mb-24">
          {/* Left: Image */}
          <div className="lg:col-span-4">
            <div className="glass-deep rounded-2xl p-2 h-full border border-teal-500/40 relative overflow-hidden group shadow-[0_0_30px_rgba(0,212,170,0.15)]">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
              
              {/* Image Container with Scale */}
              <div className="w-full h-full min-h-[500px] lg:min-h-[600px] overflow-hidden rounded-xl">
                <img 
                  src={algaImage} 
                  alt="Alga Portrait" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-90 transition-all duration-700"
                  style={{ 
                    filter: "brightness(0.7) saturate(1.1) hue-rotate(10deg) contrast(1.1)",
                    transform: `scale(${algaScale}) translate(${algaOffset.x}%, ${algaOffset.y}%)`
                  }}
                />
              </div>

              {/* Upload Controls Overlay */}
              <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
                <button 
                  onClick={() => algaInputRef.current?.click()}
                  className="p-3 rounded-full bg-teal-500/20 backdrop-blur-md border border-teal-400/30 text-teal-300 hover:bg-teal-500/40 transition-all"
                  title="Tải ảnh Alga mới"
                >
                  <Camera size={20} />
                </button>
                <button 
                  onClick={() => resetImage('alga')}
                  className="p-3 rounded-full bg-red-500/20 backdrop-blur-md border border-red-400/30 text-red-300 hover:bg-red-500/40 transition-all"
                  title="Đặt lại ảnh mặc định"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              {/* Scale & Position Control Overlay */}
              {hasUploadedAlga && (
                <div className="absolute bottom-6 left-6 right-6 z-20 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
                  <div className="glass-ocean p-4 rounded-xl border border-teal-500/30 space-y-3">
                    <div className="flex items-center gap-4">
                      <Maximize2 size={16} className="text-teal-400" />
                      <input 
                        type="range" 
                        min="1" 
                        max="3" 
                        step="0.1" 
                        value={algaScale}
                        onChange={(e) => updateScale(parseFloat(e.target.value), 'alga')}
                        className="flex-1 accent-teal-500 h-1 bg-teal-900/50 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-[10px] font-serif text-teal-300 min-w-[30px]">{algaScale.toFixed(1)}x</span>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex-1 flex items-center gap-2">
                        <span className="text-[10px] font-serif text-teal-500">X</span>
                        <input 
                          type="range" min="-50" max="50" step="1" value={algaOffset.x}
                          onChange={(e) => updateOffset('x', parseInt(e.target.value), 'alga')}
                          className="flex-1 accent-teal-500 h-1 bg-teal-900/50 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                      <div className="flex-1 flex items-center gap-2">
                        <span className="text-[10px] font-serif text-teal-500">Y</span>
                        <input 
                          type="range" min="-50" max="50" step="1" value={algaOffset.y}
                          onChange={(e) => updateOffset('y', parseInt(e.target.value), 'alga')}
                          className="flex-1 accent-teal-500 h-1 bg-teal-900/50 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <input 
                type="file" 
                ref={algaInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'alga')}
              />
            </div>
          </div>

          {/* Right: Info */}
          <div className="lg:col-span-8 flex flex-col justify-center">
            {/* Header moved here */}
            <div className="mb-10">
              <span className="font-serif text-teal-500/70 text-sm tracking-[0.4em] uppercase">Hồ Sơ Nhân Vật</span>
              <h1 className="font-display text-6xl md:text-8xl text-teal-400 mt-2 mb-2 text-glow">ALGA</h1>
              <h2 className="font-serif text-3xl text-teal-200/80 tracking-widest mb-4">阿爾加</h2>
              <p className="font-serif text-teal-300/60 tracking-[0.2em] uppercase text-sm md:text-base">
                Sóng Biển Vĩnh Cửu · Hoàng Tử Nhân Ngư Cuối Cùng
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6 mb-6">
              <div className="stat-card p-6 rounded-2xl">
                <p className="font-serif text-teal-500/60 text-xs tracking-widest mb-2">TUỔI THỰC</p>
                <p className="font-serif text-xl text-teal-100">~1.200 NĂM</p>
              </div>
              <div className="stat-card p-6 rounded-2xl">
                <p className="font-serif text-teal-500/60 text-xs tracking-widest mb-2">THÂN PHẬN</p>
                <p className="font-serif text-xl text-teal-100">THÁI TỬ NHÂN NGƯ</p>
              </div>
              <div className="stat-card p-6 rounded-2xl">
                <p className="font-serif text-teal-500/60 text-xs tracking-widest mb-2">VƯƠNG QUỐC</p>
                <p className="font-serif text-xl text-teal-100">THANH THỦY</p>
              </div>
              <div className="stat-card p-6 rounded-2xl">
                <p className="font-serif text-teal-500/60 text-xs tracking-widest mb-2">NƠI Ở HIỆN TẠI</p>
                <p className="font-serif text-xl text-teal-100">VỰC THẲM</p>
              </div>
              <div className="stat-card p-6 rounded-2xl">
                <p className="font-serif text-teal-500/60 text-xs tracking-widest mb-2">TÌNH TRẠNG</p>
                <p className="font-serif text-xl text-teal-100">NGƯỜI SỐNG SÓT CUỐI CÙNG</p>
              </div>
              <div className="stat-card p-6 rounded-2xl">
                <p className="font-serif text-teal-500/60 text-xs tracking-widest mb-2">MỤC TIÊU</p>
                <p className="font-serif text-xl text-teal-100">THU THẬP 7 MẢNH LONG CỐT</p>
              </div>
            </div>
            
            <div className="stat-card p-6 rounded-2xl">
              <p className="font-serif text-teal-500/60 text-xs tracking-widest mb-4">MÀU MẮT THEO CẢM XÚC</p>
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]" />
                  <span className="text-sm text-teal-100/80 uppercase">Xanh Lam — Bình Tĩnh</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
                  <span className="text-sm text-teal-100/80 uppercase">Tím — Tức Giận</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-slate-300 shadow-[0_0_10px_rgba(203,213,225,0.8)]" />
                  <span className="text-sm text-teal-100/80 uppercase">Bạc — Buồn/Xúc Động</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-gray-900 shadow-[0_0_10px_rgba(17,24,39,0.8)] border border-gray-700" />
                  <span className="text-sm text-teal-100/80 uppercase">Đen — Ý Định Giết Chóc</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Powers & Weaknesses */}
        <div className="grid md:grid-cols-2 gap-12 mb-24">
          <div>
            <h3 className="font-serif text-3xl text-teal-300 mb-8 flex items-center gap-3">
              <span className="text-teal-500">✦</span> Sức Mạnh
            </h3>
            <div className="space-y-4">
              {[
                { name: "Giọng Hát Nguyền Rủa", desc: "Dẫn dụ kẻ thù vào ảo giác, có thể giết chết sinh vật nếu hát hết lòng." },
                { name: "Phép Ảo Ảnh", desc: "Tạo ảo ảnh chân thực tra tấn tinh thần kẻ thù." },
                { name: "Điều Khiển Hải Lưu", desc: "Triệu hồi sóng dữ, tạo xoáy nước, nhấn chìm tàu thuyền." },
                { name: "Giao Tiếp Sinh Vật Biển", desc: "Hiểu và ra lệnh cho mọi sinh vật dưới đại dương." },
                { name: "Nước Mắt Hóa Ngọc", desc: "Đặc tính hoàng tộc, mỗi giọt nước mắt kết tinh thành ngọc quý." }
              ].map((p, i) => (
                <div key={i} className="glass-ocean p-5 rounded-xl border-l-2 border-l-teal-400">
                  <h4 className="font-serif text-lg text-teal-200 mb-1">{p.name}</h4>
                  <p className="text-teal-100/60 text-sm">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="font-serif text-3xl text-red-400/80 mb-8 flex items-center gap-3">
              <span className="text-red-500/80">⚠</span> Điểm Yếu
            </h3>
            <div className="space-y-4">
              {[
                { name: "Linh Khí Thuần Khiết", desc: "Gây châm chích, khó chịu như axit, nhưng lại giúp bình tĩnh." },
                { name: "Trên Cạn", desc: "Sức mạnh giảm 50%, không duy trì hình dạng người lâu, da khô nhanh." },
                { name: "Ánh Sáng Mặt Trời", desc: "Rất khó chịu, giảm khả năng ảo ảnh và phép thuật." },
                { name: "Oán Hận Ăn Mòn", desc: "Dùng giọng hát nguyền rủa nhiều có nguy cơ biến thành ác quỷ biển." },
                { name: "Sự Cô Đơn", desc: "Kiệt quệ tinh thần, sợ tin tưởng rồi bị phản bội." }
              ].map((w, i) => (
                <div key={i} className="glass-deep p-5 rounded-xl border-l-2 border-l-red-500/50">
                  <h4 className="font-serif text-lg text-red-200/80 mb-1">{w.name}</h4>
                  <p className="text-red-100/50 text-sm">{w.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* User Profile Section */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <span className="font-serif text-teal-500/70 text-sm tracking-[0.4em] uppercase">Người Chơi</span>
            <h2 className="font-serif text-4xl text-teal-200 mt-2">Hồ Sơ Của Bạn</h2>
            <div className="divider-ornament w-32 mx-auto mt-4" />
          </div>

          <div className="glass-deep p-8 rounded-3xl border border-teal-500/20 max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row gap-10 items-center">
              {/* User Avatar */}
              <div className="relative group">
                <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-teal-500/30 shadow-[0_0_20px_rgba(0,212,170,0.2)]">
                  <img 
                    src={userImage} 
                    alt="User Avatar" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500"
                    style={{ transform: `scale(${userScale}) translate(${userOffset.x}%, ${userOffset.y}%)` }}
                  />
                </div>
                
                {/* User Controls */}
                <div className="absolute inset-0 flex items-center justify-center opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300 bg-black/30 lg:bg-black/40 rounded-full">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => userInputRef.current?.click()}
                      className="p-2 rounded-full bg-teal-500 text-white hover:bg-teal-400 transition-colors"
                    >
                      <Camera size={18} />
                    </button>
                    <button 
                      onClick={() => resetImage('user')}
                      className="p-2 rounded-full bg-red-500 text-white hover:bg-red-400 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <input 
                  type="file" 
                  ref={userInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'user')}
                />
              </div>

              {/* User Info */}
              <div className="flex-1 space-y-6 w-full">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="stat-card p-4 rounded-xl">
                    <p className="font-serif text-teal-500/60 text-[10px] tracking-widest mb-1">DANH XƯNG</p>
                    <input 
                      type="text" 
                      value={userName}
                      onChange={(e) => {
                        setUserName(e.target.value);
                        saveToFirestore({ user_profile_name: e.target.value });
                      }}
                      className="bg-transparent border-none outline-none font-serif text-xl text-teal-100 w-full focus:text-teal-400 transition-colors"
                    />
                  </div>
                  <div className="stat-card p-4 rounded-xl">
                    <p className="font-serif text-teal-500/60 text-[10px] tracking-widest mb-1">CHỦNG TỘC</p>
                    <p className="font-serif text-xl text-teal-100 uppercase">Thiên Cửu Vĩ Hồ</p>
                  </div>
                </div>

                {hasUploadedUser && (
                  <div className="stat-card p-4 rounded-xl">
                    <p className="font-serif text-teal-500/60 text-[10px] tracking-widest mb-2">ĐIỀU CHỈNH ẢNH (ZOOM & VỊ TRÍ)</p>
                    <div className="space-y-3">
                      <div className="flex items-center gap-4">
                        <input 
                          type="range" min="1" max="2" step="0.05" value={userScale}
                          onChange={(e) => updateScale(parseFloat(e.target.value), 'user')}
                          className="flex-1 accent-teal-500 h-1 bg-teal-900/50 rounded-lg appearance-none cursor-pointer"
                        />
                        <span className="text-xs font-serif text-teal-300">{userScale.toFixed(2)}x</span>
                      </div>
                      <div className="flex gap-4">
                        <div className="flex-1 flex items-center gap-2">
                          <span className="text-[10px] font-serif text-teal-500">X</span>
                          <input 
                            type="range" min="-50" max="50" step="1" value={userOffset.x}
                            onChange={(e) => updateOffset('x', parseInt(e.target.value), 'user')}
                            className="flex-1 accent-teal-500 h-1 bg-teal-900/50 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                        <div className="flex-1 flex items-center gap-2">
                          <span className="text-[10px] font-serif text-teal-500">Y</span>
                          <input 
                            type="range" min="-50" max="50" step="1" value={userOffset.y}
                            onChange={(e) => updateOffset('y', parseInt(e.target.value), 'user')}
                            className="flex-1 accent-teal-500 h-1 bg-teal-900/50 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 text-teal-400/60 italic text-sm">
                  <Sparkles size={14} />
                  <span>"Kẻ đồng hành cùng hoàng tử nhân ngư trong vực thẳm..."</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 7 Dragon Bones */}
        <div className="mb-20">
          <div className="text-center mb-16">
            <span className="font-serif text-teal-500/70 text-sm tracking-[0.4em] uppercase">Sứ Mệnh</span>
            <h2 className="font-serif text-4xl md:text-5xl text-teal-200 mt-3 mb-6">7 Mảnh Long Cốt Thanh Thủy</h2>
            <div className="divider-ornament w-1/2 mx-auto" />
            <p className="text-teal-100/60 max-w-2xl mx-auto mt-6">
              Long Cốt là "Linh hồn của biển cả", giúp Âm Ngân Biển Cả vang lên. Mất hết, biển rơi vào hỗn loạn. 
              Thu thập đủ 7 mảnh, đúc thành Thiên Sáo Long Cốt để chữa lành đại dương.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BONES.map((bone) => (
              <div key={bone.id} className="fragment-card p-6 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20 text-6xl font-display text-teal-300 pointer-events-none">
                  {bone.id}
                </div>
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div>
                    <p className="font-serif text-teal-500/80 text-xs tracking-widest mb-1">MẢNH {bone.id}</p>
                    <h3 className="font-serif text-2xl text-teal-300">{bone.name}</h3>
                    <p className="text-teal-200/50 text-sm">{bone.kanji} · {bone.desc}</p>
                  </div>
                  <div className="flex text-teal-400/50 text-xs">
                    {"★".repeat(bone.stars)}{"☆".repeat(5 - bone.stars)}
                  </div>
                </div>
                
                <div className="space-y-3 mt-6 relative z-10 text-sm">
                  <div className="flex gap-2">
                    <span className="text-teal-500/60 font-serif text-xs min-w-[80px]">ĐẠI DƯƠNG</span>
                    <span className="text-teal-100/80">{bone.ocean}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-teal-500/60 font-serif text-xs min-w-[80px]">VỊ TRÍ</span>
                    <span className="text-teal-100/80">{bone.loc}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-teal-500/60 font-serif text-xs min-w-[80px]">NGUYÊN TỐ</span>
                    <span className="text-teal-100/80">{bone.element}</span>
                  </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-teal-500/20 relative z-10">
                  <p className="text-teal-300/90 font-serif text-sm uppercase tracking-wide">
                    {bone.power}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center py-12">
          <Link href="/chat">
            <button className="px-10 py-4 rounded-full bg-gradient-to-r from-teal-600 to-cyan-600 font-serif tracking-widest text-sm uppercase text-white hover:shadow-[0_0_30px_rgba(0,212,170,0.4)] transition-all duration-300">
              ✦ Tiến Vào Vực Thẳm
            </button>
          </Link>
        </div>

      </div>
    </div>
  );
}
