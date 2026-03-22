import React, { useState } from 'react';
import { format, isBefore } from 'date-fns';
import { useFirestore } from '../hooks/useFirestore';
import { Exam, University } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { motion } from 'motion/react';
import { orderBy, Timestamp } from 'firebase/firestore';

export default function Exams() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const { data: exams, loading: examsLoading, add, update, remove } = useFirestore<Exam>('exams', [
    orderBy('examDate', 'asc')
  ]);
  const { data: universities, loading: universitiesLoading } = useFirestore<University>('universities');

  if (examsLoading || universitiesLoading) return <LoadingSpinner />;

  const filteredExams = filter === 'all' 
    ? exams 
    : exams.filter(e => e.universityId === filter);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const universityId = formData.get('universityId') as string;
    const university = universities.find(u => u.id === universityId);

    const examData = {
      module: formData.get('module') as string,
      universityId,
      universityName: university?.name || '',
      examDate: Timestamp.fromDate(new Date(formData.get('examDate') as string)),
      location: formData.get('location') as string,
      status: 'upcoming',
      notes: formData.get('notes') as string,
    };

    if (editingExam) {
      await update(editingExam.id, examData);
    } else {
      await add(examData);
    }
    setIsModalOpen(false);
    setEditingExam(null);
  };

  const toggleStatus = async (exam: Exam) => {
    await update(exam.id, {
      status: exam.status === 'upcoming' ? 'completed' : 'upcoming'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-12"
    >
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="serif-accent text-4xl md:text-5xl font-bold text-on-surface mb-2 tracking-tight">Exams</h1>
          <p className="text-on-surface-variant font-light tracking-widest text-[10px] md:text-sm opacity-80 uppercase">
            Academic Assessments & Evaluations
          </p>
        </div>
        <button
          onClick={() => {
            setEditingExam(null);
            setIsModalOpen(true);
          }}
          className="w-full md:w-auto bg-primary-container text-primary px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-opacity-80 transition-all border border-primary/20"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          <span className="font-medium text-xs tracking-[2px] uppercase">Add Exam</span>
        </button>
      </header>

      <section className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-6 py-2 rounded-full text-[10px] font-semibold tracking-[2px] uppercase transition-all border ${
            filter === 'all'
              ? 'bg-primary-container text-primary border-primary/20'
              : 'bg-forest-deep text-on-surface-variant border-outline-variant/20'
          }`}
        >
          All
        </button>
        {universities.map((uni) => (
          <button
            key={uni.id}
            onClick={() => setFilter(uni.id)}
            className={`px-6 py-2 rounded-full text-[10px] font-semibold tracking-[2px] uppercase transition-all border whitespace-nowrap ${
              filter === uni.id
                ? 'bg-primary-container text-primary border-primary/20'
                : 'bg-forest-deep text-on-surface-variant border-outline-variant/20'
            }`}
          >
            {uni.name}
          </button>
        ))}
      </section>

      {filteredExams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredExams.map((exam) => (
            <div
              key={exam.id}
              className="bg-forest-deep p-8 rounded-2xl border border-outline-variant/10 relative group hover:border-tertiary/30 transition-all shadow-2xl"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="serif-accent text-2xl text-on-surface mb-1">{exam.module}</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-on-surface-variant text-sm font-light tracking-wide">{exam.location || 'TBD'}</span>
                    <span className="bg-secondary-container/30 text-secondary text-[9px] px-2 py-0.5 rounded uppercase tracking-[2px] font-semibold border border-secondary/10">
                      {exam.universityName}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setEditingExam(exam);
                      setIsModalOpen(true);
                    }}
                    className="text-on-surface-variant hover:text-primary p-1.5"
                  >
                    <span className="material-symbols-outlined text-base">edit</span>
                  </button>
                  <button
                    onClick={() => remove(exam.id)}
                    className="text-on-surface-variant hover:text-error p-1.5"
                  >
                    <span className="material-symbols-outlined text-base">delete</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-end pt-6 border-t border-outline-variant/10">
                <div>
                  <p className="text-on-surface-variant text-[10px] uppercase tracking-[2px] mb-1">Exam Date</p>
                  <p className="text-sm font-light tracking-wide text-on-surface">
                    {format(exam.examDate.toDate(), 'EEEE, d MMMM')}
                  </p>
                  <p className="text-[10px] text-tertiary uppercase tracking-[1px] mt-1">
                    {format(exam.examDate.toDate(), 'HH:mm')}
                  </p>
                </div>
                <button
                  onClick={() => toggleStatus(exam)}
                  className={`px-4 py-1.5 rounded-full text-[9px] font-bold tracking-[2px] uppercase border transition-all ${
                    exam.status === 'completed'
                      ? 'bg-secondary/10 text-secondary border-secondary/20'
                      : 'bg-surface-container-high text-on-surface-variant border-outline-variant/20'
                  }`}
                >
                  {exam.status}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="assignment_late"
          title="No Exams Scheduled"
          subtitle="Your academic calendar is clear. Add an exam to begin your curation."
          actionLabel="Add Exam"
          onAction={() => setIsModalOpen(true)}
        />
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingExam(null);
        }}
        title={editingExam ? 'Edit Exam' : 'Add New Exam'}
      >
        <form onSubmit={handleAdd} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Module Name</label>
            <input
              name="module"
              required
              defaultValue={editingExam?.module}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
              placeholder="e.g. Data Structures Lab"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">University</label>
            <select
              name="universityId"
              required
              defaultValue={editingExam?.universityId}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all appearance-none"
            >
              <option value="" disabled>Select Institution</option>
              {universities.map(uni => (
                <option key={uni.id} value={uni.id}>{uni.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Exam Date & Time</label>
            <input
              name="examDate"
              type="datetime-local"
              required
              defaultValue={editingExam ? format(editingExam.examDate.toDate(), "yyyy-MM-dd'T'HH:mm") : ''}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Location</label>
            <input
              name="location"
              defaultValue={editingExam?.location}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
              placeholder="e.g. Tech Wing 4"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Notes</label>
            <textarea
              name="notes"
              defaultValue={editingExam?.notes}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all min-h-[100px]"
              placeholder="Additional details..."
            />
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-primary-container py-4 rounded-xl text-xs font-bold tracking-[4px] uppercase hover:bg-opacity-90 transition-all shadow-lg"
          >
            {editingExam ? 'Update Exam' : 'Curate Exam'}
          </button>
        </form>
      </Modal>
    </motion.div>
  );
}
