import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Camera,
  User,
  GraduationCap,
  Users,
  Compass,
  FileText,
  Heart,
  Eye,
  ArrowLeft,
  Plus,
  Trash2,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Combobox } from '@/components/ui/combobox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '../store/useAuthStore';
import { profilesService } from '@/features/profiles/api/profilesService';
import { useProfileCompletion } from '@/features/profiles/hooks/useProfileCompletion';
import {
  PROFILE_FOR_OPTIONS,
  GENDER_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  RELIGION_OPTIONS,
  TAMIL_CASTES,
  MARAVAR_SUB_CASTES,
  MARAVAR_KILAIS,
  MOTHER_TONGUES,
  EMPLOYED_IN_OPTIONS,
  FAMILY_TYPE_OPTIONS,
  FAMILY_STATUS_OPTIONS,
  FAMILY_VALUES_OPTIONS,
  NAKSHATRAS,
  RASHIS,
  MANGLIK_STATUS_OPTIONS,
} from '@/constants/profileOptions';
import type { BackendProfile } from '@/types';

export const ProfileEditPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, login } = useAuthStore();
  const { percentage, refetch: refetchCompletion } = useProfileCompletion();

  const tabParam = searchParams.get('tab') || 'personal';
  const [activeTab, setActiveTab] = useState(tabParam);

  useEffect(() => {
    if (searchParams.get('tab')) {
      setActiveTab(searchParams.get('tab')!);
    }
  }, [searchParams]);

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    setSearchParams({ tab: val });
  };

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    profileFor: 'self',
    fullName: '',
    gender: 'female',
    dateOfBirth: '1998-06-12',
    maritalStatus: 'never_married',
    height: 165,
    weight: 58,
    complexion: 'Fair',
    motherTongue: 'Tamil',
    // Community & Religion
    religion: 'Hindu',
    caste: 'Maravar',
    subCaste: 'Kondayamkottai',
    gotra: 'Marapu Kilai',
    kilai: 'Marapu Kilai',
    // Horoscope
    nakshatra: 'Rohini',
    rashi: 'Vrishabha (Taurus)',
    manglik: 'none',
    // Education & Career
    education: '',
    employedIn: 'private',
    occupation: '',
    annualIncome: 1200000,
    // Family
    fatherName: '',
    fatherOccupation: '',
    motherName: '',
    motherOccupation: '',
    siblings: '',
    familyType: 'nuclear',
    familyStatus: 'upper_middle_class',
    familyValues: 'moderate',
    nativeCity: '',
    // Location
    city: 'Madurai',
    state: 'Tamil Nadu',
    country: 'India',
    // Photos
    photos: [] as string[],
    newPhotoUrl: '',
    // About Me & Partner Preferences
    aboutMe: '',
    prefMinAge: 23,
    prefMaxAge: 32,
    prefMinHeight: 155,
    prefMaxHeight: 185,
    prefReligions: ['Hindu'],
    prefCastes: ['Maravar'],
    prefMinIncome: 600000,
  });

  // Load existing profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await profilesService.getMyProfile();
        if (res?.profile) {
          const p = res.profile;
          let dobFormatted = '1998-06-12';
          if (p.dateOfBirth) {
            try {
              dobFormatted = new Date(p.dateOfBirth).toISOString().split('T')[0];
            } catch {
              // fallback
            }
          }

          setFormData({
            profileFor: p.profileFor || 'self',
            fullName: p.fullName || user?.name || '',
            gender: (p.gender as any) || user?.gender || 'female',
            dateOfBirth: dobFormatted,
            maritalStatus: p.maritalStatus || 'never_married',
            height: p.height || 165,
            weight: p.weight || 58,
            complexion: p.complexion || 'Fair',
            motherTongue: p.motherTongue || 'Tamil',
            religion: p.religion || 'Hindu',
            caste: p.caste || 'Maravar',
            subCaste: p.subCaste || 'Kondayamkottai',
            gotra: p.gotra || 'Marapu Kilai',
            kilai: p.kilai || 'Marapu Kilai',
            nakshatra: p.horoscopeDetails?.nakshatra || 'Rohini',
            rashi: p.horoscopeDetails?.rashi || 'Vrishabha (Taurus)',
            manglik: p.horoscopeDetails?.manglik ? 'mild' : 'none',
            education: p.education || '',
            employedIn: p.employedIn || 'private',
            occupation: p.occupation || '',
            annualIncome: p.annualIncome || 1200000,
            fatherName: p.fatherName || '',
            fatherOccupation: p.fatherOccupation || '',
            motherName: p.motherName || '',
            motherOccupation: p.motherOccupation || '',
            siblings: p.siblings || '',
            familyType: p.familyType || 'nuclear',
            familyStatus: p.familyStatus || 'upper_middle_class',
            familyValues: p.familyValues || 'moderate',
            nativeCity: p.city || 'Madurai',
            city: p.city || 'Madurai',
            state: p.state || 'Tamil Nadu',
            country: p.country || 'India',
            photos: p.photos && p.photos.length > 0 ? p.photos : (user?.photoUrl ? [user.photoUrl] : []),
            newPhotoUrl: '',
            aboutMe: p.aboutMe || '',
            prefMinAge: p.partnerPreferences?.minAge || 23,
            prefMaxAge: p.partnerPreferences?.maxAge || 32,
            prefMinHeight: p.partnerPreferences?.minHeight || 155,
            prefMaxHeight: p.partnerPreferences?.maxHeight || 185,
            prefReligions: p.partnerPreferences?.religions || ['Hindu'],
            prefCastes: p.partnerPreferences?.castes || ['Maravar'],
            prefMinIncome: p.partnerPreferences?.minIncome || 600000,
          });
        }
      } catch (err) {
        console.error('Failed to load profile details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handleAddPhoto = () => {
    if (!formData.newPhotoUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      photos: [...prev.photos, prev.newPhotoUrl.trim()],
      newPhotoUrl: '',
    }));
  };

  const handleRemovePhoto = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleSetPrimaryPhoto = (index: number) => {
    if (index === 0) return;
    setFormData((prev) => {
      const selected = prev.photos[index];
      const rest = prev.photos.filter((_, i) => i !== index);
      return {
        ...prev,
        photos: [selected, ...rest],
      };
    });
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const payload: Partial<BackendProfile> = {
        profileFor: formData.profileFor as any,
        fullName: formData.fullName.trim(),
        gender: formData.gender as any,
        dateOfBirth: new Date(formData.dateOfBirth),
        maritalStatus: formData.maritalStatus,
        height: Number(formData.height),
        weight: Number(formData.weight),
        complexion: formData.complexion,
        motherTongue: formData.motherTongue,
        religion: formData.religion,
        caste: formData.caste,
        subCaste: formData.subCaste,
        gotra: formData.gotra,
        kilai: formData.kilai,
        education: formData.education,
        employedIn: formData.employedIn,
        occupation: formData.occupation,
        annualIncome: Number(formData.annualIncome),
        fatherName: formData.fatherName,
        fatherOccupation: formData.fatherOccupation,
        motherName: formData.motherName,
        motherOccupation: formData.motherOccupation,
        siblings: formData.siblings,
        familyType: formData.familyType as any,
        familyStatus: formData.familyStatus,
        familyValues: formData.familyValues,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        photos: formData.photos,
        horoscopeDetails: {
          nakshatra: formData.nakshatra,
          rashi: formData.rashi,
          manglik: formData.manglik === 'mild' || formData.manglik === 'severe',
        },
        aboutMe: formData.aboutMe,
        partnerPreferences: {
          minAge: Number(formData.prefMinAge),
          maxAge: Number(formData.prefMaxAge),
          minHeight: Number(formData.prefMinHeight),
          maxHeight: Number(formData.prefMaxHeight),
          religions: formData.prefReligions,
          castes: formData.prefCastes,
          minIncome: Number(formData.prefMinIncome),
        },
      };

      const res = await profilesService.saveMyProfile(payload);
      await refetchCompletion();

      // Sync auth state if user's name or photo updated
      if (user) {
        login(
          {
            ...user,
            name: formData.fullName,
            photoUrl: formData.photos[0] || user.photoUrl,
            occupation: formData.occupation,
            location: formData.city,
            religion: formData.religion,
            caste: formData.caste,
          },
          localStorage.getItem('token') || '',
        );
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err: any) {
      console.error('Failed to save profile changes', err);
      setSaveError(err.response?.data?.message || 'Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9F5]/70 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#B22222] animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-600">Loading your profile details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9F5]/70 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Breadcrumb & Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-2xs hover:bg-slate-50 transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-0.5">
                <Link to="/dashboard" className="hover:text-[#B22222]">Dashboard</Link>
                <span>/</span>
                <Link to="/profile/completion" className="hover:text-[#B22222]">Completion</Link>
                <span>/</span>
                <span className="text-slate-800">Edit Profile</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Edit My Matrimony Profile
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/profile/completion">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs bg-white">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Completion Status ({percentage}%)</span>
              </Button>
            </Link>
            {user?.id && (
              <Link to={`/profile/${user.id}`}>
                <Button variant="outline" size="sm" className="gap-1.5 text-xs bg-white">
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                  <span>View Public Profile</span>
                </Button>
              </Link>
            )}
            <Button
              onClick={() => handleSave()}
              disabled={saving}
              variant="royal"
              size="sm"
              className="gap-1.5 text-xs shadow-md shadow-red-900/15"
            >
              {saving ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save Changes</span>
            </Button>
          </div>
        </div>

        {/* Feedback Notifications */}
        {saveSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-semibold flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>All profile changes have been saved and synced successfully to the server!</span>
            </div>
            <Link to={`/profile/${user?.id}`} className="text-emerald-700 underline font-bold">
              Preview Profile →
            </Link>
          </motion.div>
        )}

        {saveError && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {/* Tabbed Editor Container */}
        <Card className="rounded-3xl border border-slate-200/90 shadow-md bg-white overflow-hidden">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <div className="border-b border-slate-100 bg-slate-50/70 p-2 sm:px-4">
              <TabsList className="bg-transparent h-auto p-0 flex flex-wrap gap-1">
                <TabsTrigger
                  value="personal"
                  className="data-[state=active]:bg-white data-[state=active]:text-[#B22222] data-[state=active]:shadow-xs rounded-xl px-3 py-2 text-xs font-bold gap-1.5"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Personal</span>
                </TabsTrigger>

                <TabsTrigger
                  value="community"
                  className="data-[state=active]:bg-white data-[state=active]:text-[#B22222] data-[state=active]:shadow-xs rounded-xl px-3 py-2 text-xs font-bold gap-1.5"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Community & Astro</span>
                </TabsTrigger>

                <TabsTrigger
                  value="career"
                  className="data-[state=active]:bg-white data-[state=active]:text-[#B22222] data-[state=active]:shadow-xs rounded-xl px-3 py-2 text-xs font-bold gap-1.5"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Education & Career</span>
                </TabsTrigger>

                <TabsTrigger
                  value="family"
                  className="data-[state=active]:bg-white data-[state=active]:text-[#B22222] data-[state=active]:shadow-xs rounded-xl px-3 py-2 text-xs font-bold gap-1.5"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Family</span>
                </TabsTrigger>

                <TabsTrigger
                  value="photos"
                  className="data-[state=active]:bg-white data-[state=active]:text-[#B22222] data-[state=active]:shadow-xs rounded-xl px-3 py-2 text-xs font-bold gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Photos ({formData.photos.length})</span>
                </TabsTrigger>

                <TabsTrigger
                  value="about"
                  className="data-[state=active]:bg-white data-[state=active]:text-[#B22222] data-[state=active]:shadow-xs rounded-xl px-3 py-2 text-xs font-bold gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>About & Bio</span>
                </TabsTrigger>

                <TabsTrigger
                  value="partner"
                  className="data-[state=active]:bg-white data-[state=active]:text-[#B22222] data-[state=active]:shadow-xs rounded-xl px-3 py-2 text-xs font-bold gap-1.5"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Partner Expectations</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <CardContent className="p-6 sm:p-8">
              {/* TAB 1: PERSONAL DETAILS */}
              <TabsContent value="personal" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Personal & Physical Attributes</h3>
                  <p className="text-xs text-slate-500">Provide accurate details to ensure genuine matches and horoscope compatibility.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Profile Created For</label>
                    <Select
                      value={formData.profileFor}
                      onValueChange={(val) => setFormData({ ...formData, profileFor: val })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {PROFILE_FOR_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name *</label>
                    <Input
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. Soundharya Thevar"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Gender *</label>
                    <Select
                      value={formData.gender}
                      onValueChange={(val) => setFormData({ ...formData, gender: val })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                      <SelectContent>
                        {GENDER_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Date of Birth *</label>
                    <Input
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Marital Status</label>
                    <Select
                      value={formData.maritalStatus}
                      onValueChange={(val) => setFormData({ ...formData, maritalStatus: val })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {MARITAL_STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Mother Tongue</label>
                    <Combobox
                      options={MOTHER_TONGUES.map((l) => ({ label: l, value: l }))}
                      value={formData.motherTongue}
                      onChange={(val) => setFormData({ ...formData, motherTongue: val })}
                      placeholder="Select mother tongue..."
                      searchPlaceholder="Search language..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Height (cm)</label>
                    <Input
                      type="number"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: Number(e.target.value) })}
                      placeholder="e.g. 165"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Weight (kg)</label>
                    <Input
                      type="number"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
                      placeholder="e.g. 58"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Complexion</label>
                    <Input
                      value={formData.complexion}
                      onChange={(e) => setFormData({ ...formData, complexion: e.target.value })}
                      placeholder="e.g. Fair, Wheatish, Dusky"
                      className="text-xs"
                    />
                  </div>
                </div>
              </TabsContent>

              {/* TAB 2: COMMUNITY & ASTRO */}
              <TabsContent value="community" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Community, Kilai & Astrological Chart</h3>
                  <p className="text-xs text-slate-500">
                    Auspicious Tamil and Maravar gotra/kilai details for exogamy and 10-porutham horoscope matching.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Religion</label>
                    <Select
                      value={formData.religion}
                      onValueChange={(val) => setFormData({ ...formData, religion: val })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Religion" />
                      </SelectTrigger>
                      <SelectContent>
                        {RELIGION_OPTIONS.map((rel) => (
                          <SelectItem key={rel} value={rel}>{rel}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Caste</label>
                    <Combobox
                      options={TAMIL_CASTES.map((c) => ({ label: c, value: c }))}
                      value={formData.caste}
                      onChange={(val) => setFormData({ ...formData, caste: val })}
                      placeholder="Select Caste..."
                      searchPlaceholder="Search caste..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Sub-Caste</label>
                    <Combobox
                      options={MARAVAR_SUB_CASTES.map((sc) => ({ label: sc, value: sc }))}
                      value={formData.subCaste}
                      onChange={(val) => setFormData({ ...formData, subCaste: val })}
                      placeholder="Select Sub-Caste..."
                      searchPlaceholder="Search sub-caste..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Kilai / Clan (கிளை)</label>
                    <Combobox
                      options={MARAVAR_KILAIS.map((k) => ({ label: k, value: k }))}
                      value={formData.kilai}
                      onChange={(val) => setFormData({ ...formData, kilai: val, gotra: val })}
                      placeholder="Select Kilai..."
                      searchPlaceholder="Search kilai..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Birth Star / Nakshatra</label>
                    <Combobox
                      options={NAKSHATRAS.map((nak) => ({ label: nak, value: nak }))}
                      value={formData.nakshatra}
                      onChange={(val) => setFormData({ ...formData, nakshatra: val })}
                      placeholder="Select Nakshatra..."
                      searchPlaceholder="Search 27 nakshatras..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Moon Sign / Rashi</label>
                    <Combobox
                      options={RASHIS.map((r) => ({ label: r, value: r }))}
                      value={formData.rashi}
                      onChange={(val) => setFormData({ ...formData, rashi: val })}
                      placeholder="Select Rashi..."
                      searchPlaceholder="Search 12 rashis..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Manglik / Sevvai Dosham</label>
                    <Select
                      value={formData.manglik}
                      onValueChange={(val) => setFormData({ ...formData, manglik: val })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Dosham status" />
                      </SelectTrigger>
                      <SelectContent>
                        {MANGLIK_STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>

              {/* TAB 3: EDUCATION & CAREER */}
              <TabsContent value="career" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Education & Professional Details</h3>
                  <p className="text-xs text-slate-500">Accurate career information inspires confidence in prospective families.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Highest Qualification *</label>
                    <Input
                      value={formData.education}
                      onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                      placeholder="e.g. B.E. Computer Science, Anna University"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Employed Sector</label>
                    <Select
                      value={formData.employedIn}
                      onValueChange={(val) => setFormData({ ...formData, employedIn: val })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select sector" />
                      </SelectTrigger>
                      <SelectContent>
                        {EMPLOYED_IN_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Profession / Designation</label>
                    <Input
                      value={formData.occupation}
                      onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                      placeholder="e.g. Senior Software Architect, Civil Judge"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Annual Income (₹ INR)</label>
                    <Input
                      type="number"
                      value={formData.annualIncome}
                      onChange={(e) => setFormData({ ...formData, annualIncome: Number(e.target.value) })}
                      placeholder="e.g. 1400000"
                      className="text-xs"
                    />
                  </div>
                </div>
              </TabsContent>

              {/* TAB 4: FAMILY DETAILS */}
              <TabsContent value="family" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Family Background & Heritage</h3>
                  <p className="text-xs text-slate-500">Share your parents' background, family values, and native town roots.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Father's Name</label>
                    <Input
                      value={formData.fatherName}
                      onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                      placeholder="e.g. Rajendran Thevar"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Father's Occupation</label>
                    <Input
                      value={formData.fatherOccupation}
                      onChange={(e) => setFormData({ ...formData, fatherOccupation: e.target.value })}
                      placeholder="e.g. Business / Retired Govt Officer"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Mother's Name</label>
                    <Input
                      value={formData.motherName}
                      onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                      placeholder="e.g. Meenakshi Ammal"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Mother's Occupation</label>
                    <Input
                      value={formData.motherOccupation}
                      onChange={(e) => setFormData({ ...formData, motherOccupation: e.target.value })}
                      placeholder="e.g. Homemaker / School Teacher"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Brothers & Sisters</label>
                    <Input
                      value={formData.siblings}
                      onChange={(e) => setFormData({ ...formData, siblings: e.target.value })}
                      placeholder="e.g. 1 Elder Sister (Married), 1 Younger Brother"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Family Type</label>
                    <Select
                      value={formData.familyType}
                      onValueChange={(val) => setFormData({ ...formData, familyType: val })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {FAMILY_TYPE_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Family Status</label>
                    <Select
                      value={formData.familyStatus}
                      onValueChange={(val) => setFormData({ ...formData, familyStatus: val })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {FAMILY_STATUS_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Family Values</label>
                    <Select
                      value={formData.familyValues}
                      onValueChange={(val) => setFormData({ ...formData, familyValues: val })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select values" />
                      </SelectTrigger>
                      <SelectContent>
                        {FAMILY_VALUES_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Current City / Location</label>
                    <Input
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="e.g. Madurai, Chennai, Coimbatore"
                      className="text-xs"
                    />
                  </div>
                </div>
              </TabsContent>

              {/* TAB 5: PHOTOS */}
              <TabsContent value="photos" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Photos & Gallery</h3>
                  <p className="text-xs text-slate-500">
                    Profiles with 3 or more clear photos receive 500% more interaction. The first photo is your main portrait.
                  </p>
                </div>

                {/* Add new photo input */}
                <div className="flex gap-2 max-w-xl">
                  <Input
                    placeholder="Paste high-res image URL (e.g. https://images.unsplash.com/...)"
                    value={formData.newPhotoUrl}
                    onChange={(e) => setFormData({ ...formData, newPhotoUrl: e.target.value })}
                    className="text-xs"
                  />
                  <Button
                    type="button"
                    onClick={handleAddPhoto}
                    disabled={!formData.newPhotoUrl.trim()}
                    variant="royal"
                    size="sm"
                    className="gap-1.5 shrink-0 text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Photo</span>
                  </Button>
                </div>

                {/* Photos Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-2">
                  {formData.photos.map((url, idx) => (
                    <div
                      key={idx}
                      className="group relative rounded-2xl overflow-hidden border border-slate-200 aspect-[3/4] bg-slate-100 shadow-xs"
                    >
                      <img
                        src={url}
                        alt={`Photo ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      {/* Primary badge */}
                      {idx === 0 && (
                        <div className="absolute top-2 left-2">
                          <Badge className="bg-[#B22222] text-white text-[10px] font-bold shadow-md">
                            Main Portrait
                          </Badge>
                        </div>
                      )}

                      {/* Actions overlay */}
                      <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 gap-2">
                        {idx !== 0 && (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => handleSetPrimaryPhoto(idx)}
                            className="text-[11px] h-8 bg-white/90 hover:bg-white text-slate-800"
                          >
                            Set as Main
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => handleRemovePhoto(idx)}
                          className="text-[11px] h-8 gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </Button>
                      </div>
                    </div>
                  ))}

                  {formData.photos.length === 0 && (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 rounded-3xl p-6 text-slate-400">
                      <Camera className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p className="text-xs font-semibold">No photos uploaded yet.</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Paste an image URL above to add your first portrait.</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* TAB 6: ABOUT ME */}
              <TabsContent value="about" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">About Me & Personal Bio</h3>
                  <p className="text-xs text-slate-500">
                    A warm, honest summary of who you are, your family background, and your outlook on life.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">Detailed Bio *</label>
                  <textarea
                    rows={6}
                    value={formData.aboutMe}
                    onChange={(e) => setFormData({ ...formData, aboutMe: e.target.value })}
                    placeholder="Write a few paragraphs about your personality, your childhood in Madurai, educational journey, current job role, values, hobbies, and what marriage means to you..."
                    className="w-full text-xs rounded-2xl border border-slate-200 p-4 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B22222] leading-relaxed"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 px-1">
                    <span>Minimum 50 characters recommended for high trust score.</span>
                    <span>{formData.aboutMe.length} characters</span>
                  </div>
                </div>
              </TabsContent>

              {/* TAB 7: PARTNER PREFERENCES */}
              <TabsContent value="partner" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Partner Expectations & Criteria</h3>
                  <p className="text-xs text-slate-500">
                    These filters guide our matchmaking algorithm to recommend your most compatible profiles.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Preferred Age Range</label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="number"
                        placeholder="Min Age"
                        value={formData.prefMinAge}
                        onChange={(e) => setFormData({ ...formData, prefMinAge: Number(e.target.value) })}
                        className="text-xs"
                      />
                      <Input
                        type="number"
                        placeholder="Max Age"
                        value={formData.prefMaxAge}
                        onChange={(e) => setFormData({ ...formData, prefMaxAge: Number(e.target.value) })}
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Preferred Height Range (cm)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="number"
                        placeholder="Min cm"
                        value={formData.prefMinHeight}
                        onChange={(e) => setFormData({ ...formData, prefMinHeight: Number(e.target.value) })}
                        className="text-xs"
                      />
                      <Input
                        type="number"
                        placeholder="Max cm"
                        value={formData.prefMaxHeight}
                        onChange={(e) => setFormData({ ...formData, prefMaxHeight: Number(e.target.value) })}
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Expected Minimum Annual Income (₹)</label>
                    <Input
                      type="number"
                      value={formData.prefMinIncome}
                      onChange={(e) => setFormData({ ...formData, prefMinIncome: Number(e.target.value) })}
                      placeholder="e.g. 600000"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Preferred Community</label>
                    <Input
                      value={formData.prefCastes.join(', ')}
                      onChange={(e) => setFormData({ ...formData, prefCastes: e.target.value.split(',').map(s => s.trim()) })}
                      placeholder="e.g. Maravar, Thevar, Nadar"
                      className="text-xs"
                    />
                  </div>
                </div>
              </TabsContent>

              {/* Bottom Save Trigger */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Changes are instantly saved to your verified profile in MongoDB Atlas.</span>
                </div>

                <div className="flex items-center gap-3">
                  <Link to="/dashboard">
                    <Button variant="outline" size="sm" className="text-xs">
                      Cancel
                    </Button>
                  </Link>
                  <Button
                    onClick={() => handleSave()}
                    disabled={saving}
                    variant="royal"
                    size="default"
                    className="text-xs gap-2 px-6 shadow-md shadow-red-900/15"
                  >
                    {saving ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>Save All Changes</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default ProfileEditPage;
