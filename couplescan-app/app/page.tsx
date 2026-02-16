'use client';

import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// Supabase config - these will come from environment variables
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

// Zodiac calculator
const getZodiacSign = (birthdate: string) => {
  const date = new Date(birthdate);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Aries';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taurus';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gemini';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Cancer';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Leo';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Virgo';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Libra';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Scorpio';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagittarius';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorn';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Aquarius';
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'Pisces';
  return 'Unknown';
};

interface Person {
  name: string;
  birthdate: string;
  photo: File | null;
  photoUrl: string;
}

interface Analysis {
  compatibility_score: number;
  summary_template: string;
  strengths: string[];
  challenges: string[];
  career_match_template: string;
  communication_template: string;
  gift_suggestions: string[];
  influence_tactics: string[];
  bonus_content: any;
  zodiac1: string;
  zodiac2: string;
  person1_name: string;
  person2_name: string;
}

export default function CoupleScan() {
  const [step, setStep] = useState<string>('landing');
  const [person1, setPerson1] = useState<Person>({ name: '', birthdate: '', photo: null, photoUrl: '' });
  const [person2, setPerson2] = useState<Person>({ name: '', birthdate: '', photo: null, photoUrl: '' });
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [ritualProgress, setRitualProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Upload photo to Supabase Storage
  const uploadPhoto = async (file: File, personNum: number) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_person${personNum}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('couple-photos')
        .upload(fileName, file);
      
      if (error) {
        console.error('Upload error:', error);
        setError('Failed to upload photo. Please try again.');
        return null;
      }
      
      const { data: urlData } = supabase.storage
        .from('couple-photos')
        .getPublicUrl(fileName);
      
      return urlData.publicUrl;
    } catch (err) {
      console.error('Upload error:', err);
      setError('Failed to upload photo. Please try again.');
      return null;
    }
  };

  // Handle photo selection
  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>, person: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setLoading(true);
    const url = await uploadPhoto(file, person === 'person1' ? 1 : 2);
    setLoading(false);
    
    if (url) {
      if (person === 'person1') {
        setPerson1({ ...person1, photo: file, photoUrl: url });
      } else {
        setPerson2({ ...person2, photo: file, photoUrl: url });
      }
    }
  };

  // Run analysis ritual
  const runAnalysis = async () => {
    setStep('ritual');
    setError(null);
    
    const duration = 8000;
    const interval = 100;
    let elapsed = 0;
    
    const timer = setInterval(() => {
      elapsed += interval;
      setRitualProgress((elapsed / duration) * 100);
      
      if (elapsed >= duration) {
        clearInterval(timer);
        fetchResults();
      }
    }, interval);
  };

  // Fetch compatibility from database
  const fetchResults = async () => {
    setLoading(true);
    
    try {
      const zodiac1 = getZodiacSign(person1.birthdate);
      const zodiac2 = getZodiacSign(person2.birthdate);
      
      const { data: compatibility, error: compatError } = await supabase
        .from('zodiac_compatibility')
        .select('*')
        .eq('zodiac1', zodiac1)
        .eq('zodiac2', zodiac2)
        .single();
      
      if (compatError) {
        console.error('Error fetching compatibility:', compatError);
        setError('Failed to fetch compatibility data. Please try again.');
        setLoading(false);
        return;
      }
      
      const { data: user, error: userError } = await supabase
        .from('users')
        .insert({ email, phone })
        .select()
        .single();
      
      let userId = user?.id;
      if (userError && userError.code === '23505') {
        const { data: existingUser } = await supabase
          .from('users')
          .select('id')
          .eq('email', email)
          .single();
        userId = existingUser?.id;
      }
      
      const { data: analysisData, error: analysisError } = await supabase
        .from('analyses')
        .insert({
          user_id: userId,
          person1_name: person1.name,
          person1_birthdate: person1.birthdate,
          person1_zodiac: zodiac1,
          person1_photo_url: person1.photoUrl,
          person2_name: person2.name,
          person2_birthdate: person2.birthdate,
          person2_zodiac: zodiac2,
          person2_photo_url: person2.photoUrl,
          compatibility_score: compatibility.compatibility_score,
          summary: compatibility.summary_template,
          strengths: compatibility.strengths,
          challenges: compatibility.challenges,
          career_match: compatibility.career_match_template,
          communication_guide: compatibility.communication_template,
          gift_suggestions: compatibility.gift_suggestions,
          influence_tactics: compatibility.influence_tactics,
          bonus_content: compatibility.bonus_content
        })
        .select()
        .single();
      
      if (analysisError) {
        console.error('Analysis error:', analysisError);
      }
      
      setAnalysis({
        ...compatibility,
        zodiac1,
        zodiac2,
        person1_name: person1.name,
        person2_name: person2.name
      });
      
      setLoading(false);
      setStep('results');
    } catch (err) {
      console.error('Fetch results error:', err);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const getRitualMessage = () => {
    if (ritualProgress < 25) return "scanning vibes ✨";
    if (ritualProgress < 50) return "analyzing energy patterns 🔮";
    if (ritualProgress < 75) return "checking compatibility fr 💕";
    return "generating your report no cap 🔥";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FF6B9D] via-[#C44569] to-[#1A1A2E] text-white overflow-x-hidden">
      {error && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-4 rounded-xl shadow-lg z-50">
          <p>{error}</p>
          <button onClick={() => setError(null)} className="underline mt-2">dismiss</button>
        </div>
      )}

      {loading && step !== 'ritual' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 text-center">
            <div className="text-6xl mb-4 animate-pulse">⏳</div>
            <p className="text-xl">loading...</p>
          </div>
        </div>
      )}

      {step === 'landing' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 left-10 w-64 h-64 bg-pink-300 rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-300 rounded-full blur-3xl"></div>
          </div>
          
          <div className="relative z-10 max-w-2xl">
            <div className="text-8xl mb-6 animate-float">💑</div>
            <h1 className="text-6xl md:text-7xl font-bold mb-4 font-mono">
              couple<span className="text-[#FFC371]">scan</span>
            </h1>
            <p className="text-2xl mb-8 text-pink-100">
              discover your vibe together ✨
            </p>
            <p className="text-lg mb-12 text-pink-200 max-w-md mx-auto">
              upload your pics, get the full tea on your compatibility fr no cap 💯
            </p>
            <button
              onClick={() => setStep('photos')}
              className="bg-white text-[#C44569] px-12 py-4 rounded-full text-xl font-bold hover:scale-105 transition-transform animate-pulse-glow"
            >
              start the vibe check 🔥
            </button>
          </div>
        </div>
      )}

      {step === 'photos' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-6">
          <div className="max-w-4xl w-full">
            <h2 className="text-4xl font-bold mb-8 text-center font-mono">
              drop your pics bestie 📸
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border-2 border-white/20">
                <h3 className="text-2xl font-bold mb-4">you 💕</h3>
                <label className="block">
                  <div className={`border-4 border-dashed border-white/30 rounded-2xl p-8 aspect-square text-center cursor-pointer hover:border-white/50 transition-colors ${person1.photoUrl ? 'bg-cover bg-center' : 'flex items-center justify-center'}`}
                       style={person1.photoUrl ? {backgroundImage: `url(${person1.photoUrl})`, backgroundSize: 'cover'} : {}}>
                    {!person1.photoUrl && (
                      <div>
                        <div className="text-6xl mb-4">📷</div>
                        <p className="text-lg">click to upload</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoChange(e, 'person1')}
                      className="hidden"
                    />
                  </div>
                </label>
              </div>
              
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border-2 border-white/20">
                <h3 className="text-2xl font-bold mb-4">your person 💘</h3>
                <label className="block">
                  <div className={`border-4 border-dashed border-white/30 rounded-2xl p-8 aspect-square text-center cursor-pointer hover:border-white/50 transition-colors ${person2.photoUrl ? 'bg-cover bg-center' : 'flex items-center justify-center'}`}
                       style={person2.photoUrl ? {backgroundImage: `url(${person2.photoUrl})`, backgroundSize: 'cover'} : {}}>
                    {!person2.photoUrl && (
                      <div>
                        <div className="text-6xl mb-4">📷</div>
                        <p className="text-lg">click to upload</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoChange(e, 'person2')}
                      className="hidden"
                    />
                  </div>
                </label>
              </div>
            </div>
            
            <button
              onClick={() => setStep('details')}
              disabled={!person1.photoUrl || !person2.photoUrl}
              className="w-full bg-white text-[#C44569] px-8 py-4 rounded-full text-xl font-bold hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              next: details →
            </button>
          </div>
        </div>
      )}

      {step === 'details' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-6">
          <div className="max-w-2xl w-full bg-white/10 backdrop-blur-lg rounded-3xl p-8 border-2 border-white/20">
            <h2 className="text-4xl font-bold mb-8 text-center font-mono">
              spill the tea ☕
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white/5 rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-4">your info</h3>
                <input
                  type="text"
                  placeholder="your name"
                  value={person1.name}
                  onChange={(e) => setPerson1({...person1, name: e.target.value})}
                  className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 py-3 mb-4 text-white placeholder-white/50"
                />
                <input
                  type="date"
                  value={person1.birthdate}
                  onChange={(e) => setPerson1({...person1, birthdate: e.target.value})}
                  className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 py-3 text-white"
                />
              </div>
              
              <div className="bg-white/5 rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-4">their info</h3>
                <input
                  type="text"
                  placeholder="their name"
                  value={person2.name}
                  onChange={(e) => setPerson2({...person2, name: e.target.value})}
                  className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 py-3 mb-4 text-white placeholder-white/50"
                />
                <input
                  type="date"
                  value={person2.birthdate}
                  onChange={(e) => setPerson2({...person2, birthdate: e.target.value})}
                  className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 py-3 text-white"
                />
              </div>
              
              <div className="bg-white/5 rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-2">contact info</h3>
                <p className="text-sm text-pink-200 mb-4">we&apos;ll send your results here fr 💌</p>
                <input
                  type="email"
                  placeholder="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 py-3 mb-4 text-white placeholder-white/50"
                />
                <input
                  type="tel"
                  placeholder="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white/10 border-2 border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50"
                />
              </div>
            </div>
            
            <button
              onClick={runAnalysis}
              disabled={!person1.name || !person1.birthdate || !person2.name || !person2.birthdate || !email || !phone}
              className="w-full mt-8 bg-white text-[#C44569] px-8 py-4 rounded-full text-xl font-bold hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              analyze our vibe 🔮
            </button>
          </div>
        </div>
      )}

      {step === 'ritual' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-400 rounded-full blur-3xl opacity-30 animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-400 rounded-full blur-3xl opacity-30 animate-pulse" style={{animationDelay: '1s'}}></div>
          </div>
          
          <div className="relative z-10 max-w-2xl w-full text-center">
            <div className="text-8xl mb-8 animate-float">🔮</div>
            <h2 className="text-4xl font-bold mb-4 font-mono">
              {getRitualMessage()}
            </h2>
            
            <div className="w-full bg-white/20 rounded-full h-4 mb-8 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-[#FFC371] to-white h-full transition-all duration-300 rounded-full"
                style={{width: `${ritualProgress}%`}}
              ></div>
            </div>
            
            <div className="relative w-64 h-64 mx-auto mb-8 bg-white/5 rounded-3xl overflow-hidden">
              <div className="absolute inset-0 scan-line bg-gradient-to-b from-transparent via-white/30 to-transparent h-32"></div>
            </div>
            
            <p className="text-xl text-pink-200">
              hold tight, this is about to hit different... 💯
            </p>
          </div>
        </div>
      )}

      {step === 'results' && analysis && (
        <div className="min-h-screen py-12 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <div className="text-6xl mb-4">💕</div>
              <h2 className="text-5xl font-bold mb-4 font-mono">
                {analysis.person1_name} + {analysis.person2_name}
              </h2>
              <p className="text-2xl text-pink-200">
                {analysis.zodiac1} × {analysis.zodiac2}
              </p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8 text-center border-2 border-white/20">
              <h3 className="text-3xl font-bold mb-4">compatibility score</h3>
              <div className="text-8xl font-bold mb-4 text-[#FFC371]">
                {analysis.compatibility_score}%
              </div>
              <div className="w-full bg-white/20 rounded-full h-6 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-[#FFC371] to-white h-full rounded-full transition-all duration-1000"
                  style={{width: `${analysis.compatibility_score}%`}}
                ></div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8 border-2 border-white/20">
              <h3 className="text-3xl font-bold mb-4">the vibe ✨</h3>
              <p className="text-lg leading-relaxed">{analysis.summary_template}</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8 border-2 border-white/20">
              <h3 className="text-3xl font-bold mb-4">what&apos;s working 💪</h3>
              <ul className="space-y-3">
                {analysis.strengths.map((strength, i) => (
                  <li key={i} className="flex items-start text-lg">
                    <span className="mr-3">✓</span>
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8 border-2 border-white/20">
              <h3 className="text-3xl font-bold mb-4">growth areas 🌱</h3>
              <ul className="space-y-3">
                {analysis.challenges.map((challenge, i) => (
                  <li key={i} className="flex items-start text-lg">
                    <span className="mr-3">→</span>
                    <span>{challenge}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-[#FFC371] to-[#FF6B9D] rounded-3xl p-8 text-center border-4 border-white/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
              <div className="relative z-10">
                <div className="text-6xl mb-4">🔒</div>
                <h3 className="text-4xl font-bold mb-4">want the full tea? ☕</h3>
                <p className="text-xl mb-6">
                  unlock premium for the real insights fr
                </p>
                
                <div className="bg-white/20 rounded-2xl p-6 mb-6 text-left">
                  <h4 className="text-2xl font-bold mb-4">premium includes:</h4>
                  <ul className="space-y-2 text-lg">
                    <li>💼 career compatibility analysis</li>
                    <li>💬 communication secrets</li>
                    <li>🎁 personalized gift suggestions</li>
                    <li>💘 how to influence them (ethically lol)</li>
                    <li>🌹 bonus: flower, movie, gesture picks</li>
                    <li>📄 downloadable PDF report</li>
                  </ul>
                </div>
                
                <button className="bg-white text-[#C44569] px-12 py-4 rounded-full text-2xl font-bold hover:scale-105 transition-transform">
                  unlock for $12.99 🔥
                </button>
                <p className="text-sm mt-4 text-white/70">
                  one-time payment • instant access • worth it fr
                </p>
              </div>
            </div>
            
            <div className="text-center mt-12">
              <button
                onClick={() => {
                  setStep('landing');
                  setPerson1({ name: '', birthdate: '', photo: null, photoUrl: '' });
                  setPerson2({ name: '', birthdate: '', photo: null, photoUrl: '' });
                  setEmail('');
                  setPhone('');
                  setAnalysis(null);
                }}
                className="text-lg underline hover:text-[#FFC371] transition-colors"
              >
                analyze another couple →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
