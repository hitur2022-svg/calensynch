import React, { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useFirestore } from '../hooks/useFirestore';
import { University, UserProfile } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Modal } from '../components/Modal';
import { motion } from 'motion/react';

export default function Universities() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editingUni, setEditingUni] = useState<University | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const { data: universities, loading: unisLoading, add, update, remove } = useFirestore<University>('universities');

  const timezones = [
    'GMT-8 Pacific Time',
    'GMT-5 Eastern Time',
    'GMT+0 London',
    'GMT+1 Paris',
    'GMT+2 Cairo',
    'GMT+3 Moscow',
    'GMT+5:30 India',
    'GMT+8 Singapore',
    'GMT+9 Tokyo',
    'GMT+11 Sydney'
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      const saved = localStorage.getItem('mock_user_profile');
      if (saved) {
        setUserProfile(JSON.parse(saved));
      } else {
        const initialProfile: UserProfile = {
          uid: 'mock-user-123',
          email: 'student@example.com',
          displayName: 'Student',
          photoURL: 'https://picsum.photos/seed/user/200',
          examReminders: true,
          deadlineReminders: true,
          timezone: 'GMT+0 London',
        };
        localStorage.setItem('mock_user_profile', JSON.stringify(initialProfile));
        setUserProfile(initialProfile);
      }
      setProfileLoading(false);
    };
    fetchProfile();
  }, []);

  const handleAddUni = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const uniData = {
      name: formData.get('name') as string,
      country: formData.get('country') as string,
      studentId: formData.get('studentId') as string,
      graduationYear: formData.get('graduationYear') as string,
      isPrimary: formData.get('isPrimary') === 'on',
    };

    if (editingUni) {
      await update(editingUni.id, uniData);
    } else {
      await add(uniData);
    }
    setIsModalOpen(false);
    setEditingUni(null);
  };

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const updates = {
      displayName: formData.get('displayName') as string,
      photoURL: formData.get('photoURL') as string,
    };
    await updateProfile(updates);
    setIsProfileModalOpen(false);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!userProfile) return;
    const newProfile = { ...userProfile, ...updates };
    localStorage.setItem('mock_user_profile', JSON.stringify(newProfile));
    setUserProfile(newProfile);
  };

  const handleLogout = async () => {
    localStorage.removeItem('mock_logged');
    window.location.href = '/login';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-20"
    >
      <section>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
          <div>
            <h1 className="serif-accent text-4xl md:text-5xl font-bold text-on-surface mb-2 tracking-tight">My Universities</h1>
            <p className="text-on-surface-variant font-light tracking-widest text-[10px] md:text-sm opacity-80 uppercase">
              Credentials & Institutional Access
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full md:w-auto bg-primary-container text-primary px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-opacity-80 transition-all border border-primary/20"
          >
            <span className="material-symbols-outlined text-sm">person_add</span>
            <span className="font-medium text-xs tracking-[2px] uppercase">Add Another Account</span>
          </button>
        </div>

        <div className="flex gap-6 md:gap-8 overflow-x-auto no-scrollbar pb-6 -mx-6 px-6 md:-mx-2 md:px-2">
          {universities.map((uni) => (
            <div
              key={uni.id}
              className="min-w-[300px] md:min-w-[360px] bg-forest-deep p-8 md:p-10 rounded-2xl border border-outline-variant/10 relative group hover:border-tertiary/30 transition-all shadow-2xl"
            >
              <div className="flex justify-between items-start mb-8">
                <div className="bg-surface-container-high p-4 rounded-xl">
                  <span className="material-symbols-outlined text-tertiary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                    account_balance
                  </span>
                </div>
                {uni.isPrimary && (
                  <span className="bg-tertiary/10 text-tertiary border border-tertiary/20 px-4 py-1.5 rounded-full text-[10px] font-semibold tracking-[3px] uppercase">
                    Primary
                  </span>
                )}
              </div>
              <h3 className="serif-accent text-2xl text-on-surface mb-2">{uni.name}</h3>
              <p className="text-on-surface-variant text-sm mb-8 flex items-center gap-1.5 font-light">
                <span className="material-symbols-outlined text-xs">location_on</span> {uni.country}
              </p>
              <div className="space-y-4 pt-6 border-t border-outline-variant/10">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant text-[11px] uppercase tracking-[2px]">Student ID</span>
                  <span className="text-on-surface font-light text-sm tracking-wider">#{uni.studentId || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant text-[11px] uppercase tracking-[2px]">Graduation</span>
                  <span className="text-on-surface text-sm font-light">{uni.graduationYear || 'N/A'}</span>
                </div>
              </div>
              <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button
                  onClick={() => {
                    setEditingUni(uni);
                    setIsModalOpen(true);
                  }}
                  className="text-on-surface-variant hover:text-primary p-1.5"
                >
                  <span className="material-symbols-outlined text-base">edit</span>
                </button>
                <button
                  onClick={() => remove(uni.id)}
                  className="text-on-surface-variant hover:text-error p-1.5"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="serif-accent text-4xl font-bold text-on-surface mb-12 tracking-tight">System Settings</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-5 space-y-16">
            <div className="flex items-center gap-8 bg-forest-deep p-8 rounded-2xl border border-outline-variant/10">
              <div className="relative">
                <div className="h-24 w-24 rounded-full overflow-hidden border border-tertiary/40 p-1.5 bg-surface-container-high">
                  <img
                    alt="User avatar"
                    className="h-full w-full object-cover rounded-full grayscale-[10%]"
                    src={userProfile?.photoURL || 'https://picsum.photos/seed/user/200'}
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
              <div>
                <h4 className="serif-accent text-2xl text-on-surface">{userProfile?.displayName}</h4>
                <p className="text-on-surface-variant text-sm font-light mt-1 tracking-wide opacity-80">{userProfile?.email}</p>
                <button 
                  onClick={() => setIsProfileModalOpen(true)}
                  className="mt-4 text-tertiary text-[10px] font-semibold tracking-[3px] uppercase hover:text-white transition-colors"
                >
                  Edit Profile
                </button>
              </div>
            </div>

            <div className="space-y-8">
              <h5 className="text-on-surface-variant text-[11px] font-semibold uppercase tracking-[4px] border-b border-outline-variant/20 pb-4">
                Appearance & Preferences
              </h5>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-5">
                  <span className="material-symbols-outlined text-on-surface-variant">notifications_active</span>
                  <span className="text-sm font-light tracking-wide">Exam Reminders</span>
                </div>
                <div
                  onClick={() => updateProfile({ examReminders: !userProfile?.examReminders })}
                  className={`w-12 h-6 rounded-full relative flex items-center px-1 cursor-pointer border transition-all ${
                    userProfile?.examReminders
                      ? 'bg-primary-container border-primary/20'
                      : 'bg-surface-container-high border-outline-variant/30'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full transition-all ${
                      userProfile?.examReminders ? 'bg-primary ml-auto' : 'bg-on-surface-variant'
                    }`}
                  />
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-5">
                  <span className="material-symbols-outlined text-on-surface-variant">mark_email_unread</span>
                  <span className="text-sm font-light tracking-wide">Deadline Reminders</span>
                </div>
                <div
                  onClick={() => updateProfile({ deadlineReminders: !userProfile?.deadlineReminders })}
                  className={`w-12 h-6 rounded-full relative flex items-center px-1 cursor-pointer border transition-all ${
                    userProfile?.deadlineReminders
                      ? 'bg-primary-container border-primary/20'
                      : 'bg-surface-container-high border-outline-variant/30'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full transition-all ${
                      userProfile?.deadlineReminders ? 'bg-primary ml-auto' : 'bg-on-surface-variant'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-16">
            <div className="bg-forest-deep p-10 rounded-2xl border border-outline-variant/10 space-y-10">
              <h5 className="text-on-surface-variant text-[11px] font-semibold uppercase tracking-[4px]">Regional Configuration</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                  <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Primary Timezone</label>
                  <select
                    value={userProfile?.timezone}
                    onChange={(e) => updateProfile({ timezone: e.target.value })}
                    className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all appearance-none cursor-pointer"
                  >
                    {timezones.map(tz => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-32 flex flex-col items-center">
        <div className="w-24 h-px bg-tertiary/20 mb-16"></div>
        <button
          onClick={handleLogout}
          className="group flex items-center gap-6 px-16 py-5 rounded-full border border-tertiary/20 hover:bg-forest-deep hover:border-tertiary/40 transition-all duration-500 shadow-xl"
        >
          <span className="material-symbols-outlined text-tertiary group-hover:-translate-x-1 transition-transform">logout</span>
          <span className="text-xs font-semibold tracking-[6px] uppercase text-on-surface">Terminate Session</span>
        </button>
        <p className="mt-10 text-[9px] text-on-surface-variant/30 tracking-[4px] uppercase font-light">CalenSync v1.0.0</p>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingUni(null);
        }}
        title={editingUni ? 'Edit Institution' : 'Connect Institution'}
      >
        <form onSubmit={handleAddUni} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">University Name</label>
            <input
              name="name"
              required
              defaultValue={editingUni?.name}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
              placeholder="e.g. University of Reading"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Country</label>
            <input
              name="country"
              required
              defaultValue={editingUni?.country}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
              placeholder="e.g. United Kingdom"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Student ID</label>
              <input
                name="studentId"
                defaultValue={editingUni?.studentId}
                className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
                placeholder="#ID"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Graduation Year</label>
              <input
                name="graduationYear"
                defaultValue={editingUni?.graduationYear}
                className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
                placeholder="2026"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              name="isPrimary"
              id="isPrimary"
              defaultChecked={editingUni?.isPrimary}
              className="h-4 w-4 rounded border-outline-variant bg-surface-container-low text-primary focus:ring-primary"
            />
            <label htmlFor="isPrimary" className="text-sm font-light text-on-surface-variant tracking-wide">
              Mark as Primary Institution
            </label>
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-primary-container py-4 rounded-xl text-xs font-bold tracking-[4px] uppercase hover:bg-opacity-90 transition-all shadow-lg"
          >
            {editingUni ? 'Update Institution' : 'Connect Institution'}
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        title="Edit Profile"
      >
        <form onSubmit={handleUpdateProfile} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Display Name</label>
            <input
              name="displayName"
              required
              defaultValue={userProfile?.displayName}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Photo URL</label>
            <input
              name="photoURL"
              defaultValue={userProfile?.photoURL}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-primary-container py-4 rounded-xl text-xs font-bold tracking-[4px] uppercase hover:bg-opacity-90 transition-all shadow-lg"
          >
            Save Changes
          </button>
        </form>
      </Modal>
    </motion.div>
  );
}
