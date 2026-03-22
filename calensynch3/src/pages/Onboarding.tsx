import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFirestore } from '../hooks/useFirestore';
import { University } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function Onboarding() {
  const navigate = useNavigate();
  const { add } = useFirestore<University>('universities');
  const [showSecondForm, setShowSecondForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    const uni1 = {
      name: formData.get('name1') as string,
      country: formData.get('country1') as string,
      studentId: formData.get('studentId1') as string,
      isPrimary: true,
    };

    try {
      await add(uni1);
      
      if (showSecondForm) {
        const uni2 = {
          name: formData.get('name2') as string,
          country: formData.get('country2') as string,
          studentId: formData.get('studentId2') as string,
          isPrimary: false,
        };
        if (uni2.name && uni2.country) {
          await add(uni2);
        }
      }
      
      navigate('/');
    } catch (error) {
      console.error('Error saving universities:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full space-y-12"
      >
        <div className="text-center space-y-4">
          <h1 className="serif-accent text-5xl md:text-6xl font-bold text-on-surface tracking-tight">
            Set Up Your Academic Profile
          </h1>
          <p className="text-on-surface-variant font-light tracking-widest text-sm uppercase opacity-80">
            Add your universities to get started
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-forest-deep p-8 md:p-10 rounded-3xl border border-outline-variant/10 shadow-2xl space-y-8">
            <div className="space-y-6">
              <h3 className="text-tertiary text-[10px] font-semibold tracking-[4px] uppercase border-b border-outline-variant/10 pb-4">
                Primary Institution
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">University Name</label>
                  <input
                    name="name1"
                    required
                    className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
                    placeholder="e.g. University of Oxford"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Country</label>
                  <input
                    name="country1"
                    required
                    className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
                    placeholder="e.g. United Kingdom"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Student ID (Optional)</label>
                <input
                  name="studentId1"
                  className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
                  placeholder="#ID"
                />
              </div>
            </div>

            <AnimatePresence>
              {showSecondForm && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-6 pt-8 border-t border-outline-variant/10"
                >
                  <h3 className="text-tertiary text-[10px] font-semibold tracking-[4px] uppercase border-b border-outline-variant/10 pb-4">
                    Secondary Institution
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">University Name</label>
                      <input
                        name="name2"
                        className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
                        placeholder="e.g. Stanford University"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Country</label>
                      <input
                        name="country2"
                        className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
                        placeholder="e.g. USA"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Student ID (Optional)</label>
                    <input
                      name="studentId2"
                      className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
                      placeholder="#ID"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!showSecondForm && (
              <button
                type="button"
                onClick={() => setShowSecondForm(true)}
                className="w-full py-4 border border-dashed border-outline-variant/30 rounded-xl text-[10px] font-semibold tracking-[3px] uppercase text-on-surface-variant hover:border-tertiary/40 hover:text-tertiary transition-all"
              >
                + Add Another University
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-primary-container py-5 rounded-2xl text-xs font-bold tracking-[6px] uppercase hover:bg-opacity-90 transition-all shadow-2xl disabled:opacity-50"
          >
            {loading ? 'Saving Profile...' : 'Get Started'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
