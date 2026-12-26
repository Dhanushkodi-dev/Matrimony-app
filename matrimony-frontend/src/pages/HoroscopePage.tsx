import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Compass,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Calendar,
  Clock,
  MapPin,
  Save,
  RefreshCw,
} from 'lucide-react';
import { horoscopeService } from '@/features/horoscope/api/horoscopeService';
import type { PoruthamResult } from '@/features/horoscope';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Combobox } from '@/components/ui/combobox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const HoroscopePage: React.FC = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'match' | 'myChart'>('match');

  // Master lists
  const [nakshatras, setNakshatras] = useState<string[]>([]);
  const [rashis, setRashis] = useState<string[]>([]);

  // Calculator state
  const [brideNakshatra, setBrideNakshatra] = useState('Rohini');
  const [brideRashi, setBrideRashi] = useState('Vrishabha');
  const [groomNakshatra, setGroomNakshatra] = useState('Mrigashira');
  const [groomRashi, setGroomRashi] = useState('Mithuna');
  const [loadingMatch, setLoadingMatch] = useState(false);
  const [matchResult, setMatchResult] = useState<PoruthamResult | null>(null);

  // My horoscope state
  const [myChart, setMyChart] = useState({
    nakshatra: '',
    rashi: '',
    birthTime: '',
    birthPlace: '',
    gothram: '',
    manglikStatus: 'none',
    doshamDetails: '',
  });
  const [savingChart, setSavingChart] = useState(false);
  const [chartSuccess, setChartSuccess] = useState('');

  // Load master data
  useEffect(() => {
    horoscopeService.getMasterData().then((res) => {
      if (res?.nakshatras) setNakshatras(res.nakshatras);
      if (res?.rashis) setRashis(res.rashis);
    });

    if (user) {
      horoscopeService.getMyHoroscope().then((res) => {
        if (res?.horoscopeDetails) {
          setMyChart({
            nakshatra: res.horoscopeDetails.nakshatra || '',
            rashi: res.horoscopeDetails.rashi || '',
            birthTime: res.horoscopeDetails.birthTime || '',
            birthPlace: res.horoscopeDetails.birthPlace || '',
            gothram: res.horoscopeDetails.gothram || '',
            manglikStatus: res.horoscopeDetails.manglikStatus || 'none',
            doshamDetails: res.horoscopeDetails.doshamDetails || '',
          });
        }
      });
    }

    // Default calculation
    handleCalculate('Rohini', 'Mrigashira', 'Vrishabha', 'Mithuna');
  }, [user]);

  const handleCalculate = async (
    bNak = brideNakshatra,
    gNak = groomNakshatra,
    bRashi = brideRashi,
    gRashi = groomRashi,
  ) => {
    try {
      setLoadingMatch(true);
      const data = await horoscopeService.calculateCustomMatch({
        brideNakshatra: bNak,
        groomNakshatra: gNak,
        brideRashi: bRashi,
        groomRashi: gRashi,
      });
      setMatchResult(data);
    } catch (err) {
      console.error('Failed to calculate Porutham match', err);
    } finally {
      setLoadingMatch(false);
    }
  };

  const handleSaveChart = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingChart(true);
      setChartSuccess('');
      await horoscopeService.updateMyHoroscope(myChart);
      setChartSuccess('Your horoscope details have been saved successfully!');
      setTimeout(() => setChartSuccess(''), 4000);
    } catch (err) {
      console.error('Failed to update horoscope', err);
    } finally {
      setSavingChart(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header banner */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold uppercase tracking-wider mb-2">
            <Compass className="w-4 h-4 text-amber-700" />
            Vedic Matchmaking (ஜாதகப் பொருத்தம்)
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
            South Indian 10-Porutham Compatibility
          </h1>
          <p className="mt-2 text-base text-slate-600 max-w-2xl mx-auto">
            Traditional Dasa Porutham calculations tailored for Tamil & South Indian matrimonial traditions.
          </p>

          {/* Navigation tabs */}
          <div className="flex justify-center mt-6 gap-3">
            <button
              onClick={() => setActiveTab('match')}
              className={`px-5 py-2.5 rounded-full font-medium text-sm transition-all duration-200 ${
                activeTab === 'match'
                  ? 'bg-red-800 text-white shadow-md'
                  : 'bg-amber-50 text-slate-700 hover:bg-amber-100'
              }`}
            >
              Interactive 10-Porutham Matcher
            </button>
            <button
              onClick={() => setActiveTab('myChart')}
              className={`px-5 py-2.5 rounded-full font-medium text-sm transition-all duration-200 ${
                activeTab === 'myChart'
                  ? 'bg-red-800 text-white shadow-md'
                  : 'bg-amber-50 text-slate-700 hover:bg-amber-100'
              }`}
            >
              My Birth Chart & Details
            </button>
          </div>
        </div>

        {activeTab === 'match' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Selection Card */}
            <div className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-sm border border-amber-100/80">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-600" />
                Select Birth Stars
              </h2>

              {/* Bride Star */}
              <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100 mb-4">
                <div className="text-xs font-semibold text-rose-800 uppercase tracking-wide mb-2">
                  Bride (பெண் நட்சத்திரம்)
                </div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nakshatra</label>
                <div className="mb-2">
                  <Combobox
                    options={nakshatras.map((nak) => ({ label: nak, value: nak }))}
                    value={brideNakshatra}
                    onChange={(val) => setBrideNakshatra(val)}
                    placeholder="Select Nakshatra..."
                    searchPlaceholder="Search 27 nakshatras..."
                  />
                </div>

                <label className="block text-xs font-semibold text-slate-700 mb-1">Rashi (Moon Sign)</label>
                <Combobox
                  options={rashis.map((rashi) => ({ label: rashi, value: rashi }))}
                  value={brideRashi}
                  onChange={(val) => setBrideRashi(val)}
                  placeholder="Select Rashi..."
                  searchPlaceholder="Search 12 rashis..."
                />
              </div>

              {/* Groom Star */}
              <div className="bg-sky-50/50 p-4 rounded-xl border border-sky-100 mb-6">
                <div className="text-xs font-semibold text-sky-800 uppercase tracking-wide mb-2">
                  Groom (ஆண் நட்சத்திரம்)
                </div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nakshatra</label>
                <div className="mb-2">
                  <Combobox
                    options={nakshatras.map((nak) => ({ label: nak, value: nak }))}
                    value={groomNakshatra}
                    onChange={(val) => setGroomNakshatra(val)}
                    placeholder="Select Nakshatra..."
                    searchPlaceholder="Search 27 nakshatras..."
                  />
                </div>

                <label className="block text-xs font-semibold text-slate-700 mb-1">Rashi (Moon Sign)</label>
                <Combobox
                  options={rashis.map((rashi) => ({ label: rashi, value: rashi }))}
                  value={groomRashi}
                  onChange={(val) => setGroomRashi(val)}
                  placeholder="Select Rashi..."
                  searchPlaceholder="Search 12 rashis..."
                />
              </div>

              <Button
                onClick={() => handleCalculate()}
                disabled={loadingMatch}
                variant="royal"
                size="lg"
                className="w-full text-xs shadow-lg shadow-red-900/20"
              >
                {loadingMatch ? (
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Compass className="w-4 h-4 mr-2" />
                )}
                Calculate 10-Porutham Match
              </Button>
            </div>

            {/* Results Presentation */}
            <div className="lg:col-span-8 space-y-6">
              {matchResult && (
                <>
                  {/* Score Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl p-6 shadow-sm border border-amber-100 flex flex-col sm:flex-row items-center justify-between gap-6"
                  >
                    <div>
                      <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                        Compatibility Score
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black text-red-800">
                          {matchResult.totalScore}
                        </span>
                        <span className="text-xl font-bold text-slate-400">/ 10</span>
                        <span className="text-sm font-semibold text-slate-600">
                          ({matchResult.percentage}%)
                        </span>
                      </div>
                      <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800">
                        Verdict: {matchResult.verdict}
                      </div>
                    </div>

                    {/* Rajju Porutham Badge */}
                    <div
                      className={`p-4 rounded-xl border text-sm max-w-xs ${
                        matchResult.isRajjuMatching
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5 mb-1">
                        {matchResult.isRajjuMatching ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                        )}
                        Rajju Porutham (ரஜ்ஜு)
                      </div>
                      <p className="text-xs">
                        {matchResult.isRajjuMatching
                          ? 'Passed. Different rajjus protect marital longevity.'
                          : 'Warning: Same Rajju. Traditionally advised to consult an astrologer.'}
                      </p>
                    </div>
                  </motion.div>

                  {/* 10 Poruthams Detailed Table */}
                  <div className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-amber-50/40 flex items-center justify-between">
                      <h3 className="font-bold text-slate-800 text-sm">
                        South Indian 10-Porutham Analysis
                      </h3>
                      <span className="text-xs text-slate-500 font-medium">
                        {matchResult.brideNakshatra} & {matchResult.groomNakshatra}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {matchResult.poruthams.map((item, idx) => (
                        <div
                          key={item.name}
                          className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 transition"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-400">
                                {idx + 1}.
                              </span>
                              <span className="font-semibold text-sm text-slate-900">
                                {item.name}
                              </span>
                              <span className="text-xs text-amber-800 bg-amber-50 px-2 py-0.5 rounded font-medium">
                                {item.tamilName}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">{item.description}</p>
                            <p className="text-[11px] text-slate-400 italic">
                              Focus: {item.significance}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                            {item.status === 'Pass' && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Pass (1)
                              </span>
                            )}
                            {item.status === 'Moderate' && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                                <Info className="w-3.5 h-3.5" /> Moderate ({item.score})
                              </span>
                            )}
                            {item.status === 'Fail' && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">
                                <XCircle className="w-3.5 h-3.5" /> No (0)
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Informational Disclaimer */}
                  <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-4 text-xs text-amber-900 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>{matchResult.disclaimer}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'myChart' && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-amber-100">
            <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-red-800" />
              My Horoscope & Astrological Details
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Enter your birth star and details so prospective matches can calculate compatibility with you.
            </p>

            {chartSuccess && (
              <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {chartSuccess}
              </div>
            )}

            <form onSubmit={handleSaveChart} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nakshatra (நட்சத்திரம்)
                  </label>
                  <Combobox
                    options={nakshatras.map((nak) => ({ label: nak, value: nak }))}
                    value={myChart.nakshatra}
                    onChange={(val) => setMyChart({ ...myChart, nakshatra: val })}
                    placeholder="Select Nakshatra..."
                    searchPlaceholder="Search 27 nakshatras..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rashi (ராசி)
                  </label>
                  <Combobox
                    options={rashis.map((rashi) => ({ label: rashi, value: rashi }))}
                    value={myChart.rashi}
                    onChange={(val) => setMyChart({ ...myChart, rashi: val })}
                    placeholder="Select Rashi..."
                    searchPlaceholder="Search 12 rashis..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> Exact Time of Birth
                  </label>
                  <input
                    type="time"
                    value={myChart.birthTime}
                    onChange={(e) => setMyChart({ ...myChart, birthTime: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> Place of Birth (City)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Madurai, Chennai, Coimbatore"
                    value={myChart.birthPlace}
                    onChange={(e) => setMyChart({ ...myChart, birthPlace: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Gothram / Kilai
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Marapu Kilai, Vettuvan, Shiva"
                    value={myChart.gothram}
                    onChange={(e) => setMyChart({ ...myChart, gothram: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Manglik / Sevvai Dosham
                  </label>
                  <Select
                    value={myChart.manglikStatus}
                    onValueChange={(val) => setMyChart({ ...myChart, manglikStatus: val })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Dosham status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Dosham (செவ்வாய் தோஷம் இல்லை)</SelectItem>
                      <SelectItem value="mild">Mild Sevvai Dosham</SelectItem>
                      <SelectItem value="severe">Severe Dosham</SelectItem>
                      <SelectItem value="dont_know">Don't Know / Unchecked</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Additional Astrological Notes / Dasa Bukthi
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Running Guru Dasa until 2029"
                  value={myChart.doshamDetails}
                  onChange={(e) => setMyChart({ ...myChart, doshamDetails: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:ring-2 focus:ring-red-600"
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={savingChart}
                  variant="royal"
                  size="lg"
                  className="w-full text-xs shadow-md shadow-red-900/20"
                >
                  {savingChart ? (
                    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Horoscope Details
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
