import React, { useState } from 'react';
import { format, isBefore, addDays } from 'date-fns';
import { useFirestore } from '../hooks/useFirestore';
import { Deadline, University } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { motion } from 'motion/react';
import { orderBy, Timestamp } from 'firebase/firestore';

export default function Deadlines() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDeadline, setEditingDeadline] = useState<Deadline | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const { data: deadlines, loading: deadlinesLoading, add, update, remove } = useFirestore<Deadline>('deadlines', [
    orderBy('dueDate', 'asc')
  ]);
  const { data: universities, loading: universitiesLoading } = useFirestore<University>('universities');

  if (deadlinesLoading || universitiesLoading) return <LoadingSpinner />;

  const filteredDeadlines = filter === 'all' 
    ? deadlines 
    : deadlines.filter(d => d.universityId === filter);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const universityId = formData.get('universityId') as string;
    const university = universities.find(u => u.id === universityId);

    const deadlineData = {
      title: formData.get('title') as string,
      course: formData.get('course') as string,
      universityId,
      universityName: university?.name || '',
      dueDate: Timestamp.fromDate(new Date(formData.get('dueDate') as string)),
      status: 'pending',
      notes: formData.get('notes') as string,
    };

    if (editingDeadline) {
      await update(editingDeadline.id, deadlineData);
    } else {
      await add(deadlineData);
    }
    setIsModalOpen(false);
    setEditingDeadline(null);
  };

  const toggleStatus = async (deadline: Deadline) => {
    await update(deadline.id, {
      status: deadline.status === 'pending' ? 'submitted' : 'pending'
    });
  };

  const now = new Date();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-12"
    >
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="serif-accent text-4xl md:text-5xl font-bold text-on-surface mb-2 tracking-tight">Deadlines</h1>
          <p className="text-on-surface-variant font-light tracking-widest text-[10px] md:text-sm opacity-80 uppercase">
            Academic Milestones & Tasks
          </p>
        </div>
        <button
          onClick={() => {
            setEditingDeadline(null);
            setIsModalOpen(true);
          }}
          className="w-full md:w-auto bg-primary-container text-primary px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-opacity-80 transition-all border border-primary/20"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          <span className="font-medium text-xs tracking-[2px] uppercase">Add Deadline</span>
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

      {filteredDeadlines.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredDeadlines.map((deadline) => (
            <div
              key={deadline.id}
              className="bg-forest-deep p-8 rounded-2xl border border-outline-variant/10 relative group hover:border-tertiary/30 transition-all shadow-2xl"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="serif-accent text-2xl text-on-surface mb-1">{deadline.title}</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-on-surface-variant text-sm font-light tracking-wide">{deadline.course}</span>
                    <span className="bg-primary-container/30 text-primary text-[9px] px-2 py-0.5 rounded uppercase tracking-[2px] font-semibold border border-primary/10">
                      {deadline.universityName}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setEditingDeadline(deadline);
                      setIsModalOpen(true);
                    }}
                    className="text-on-surface-variant hover:text-primary p-1.5"
                  >
                    <span className="material-symbols-outlined text-base">edit</span>
                  </button>
                  <button
                    onClick={() => remove(deadline.id)}
                    className="text-on-surface-variant hover:text-error p-1.5"
                  >
                    <span className="material-symbols-outlined text-base">delete</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-end pt-6 border-t border-outline-variant/10">
                <div>
                  <p className="text-on-surface-variant text-[10px] uppercase tracking-[2px] mb-1">Due Date</p>
                  <p className={`text-sm font-light tracking-wide ${
                    isBefore(deadline.dueDate.toDate(), now) && deadline.status === 'pending'
                      ? 'text-error'
                      : isBefore(deadline.dueDate.toDate(), addDays(now, 3)) && deadline.status === 'pending'
                      ? 'text-tertiary'
                      : 'text-on-surface'
                  }`}>
                    {format(deadline.dueDate.toDate(), 'EEEE, d MMMM')}
                  </p>
                </div>
                <button
                  onClick={() => toggleStatus(deadline)}
                  className={`px-4 py-1.5 rounded-full text-[9px] font-bold tracking-[2px] uppercase border transition-all ${
                    deadline.status === 'submitted'
                      ? 'bg-primary/10 text-primary border-primary/20'
                      : 'bg-surface-container-high text-on-surface-variant border-outline-variant/20'
                  }`}
                >
                  {deadline.status}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="alarm_off"
          title="No Deadlines Found"
          subtitle="Your academic slate is clean. Add a deadline to begin your curation."
          actionLabel="Add Deadline"
          onAction={() => setIsModalOpen(true)}
        />
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDeadline(null);
        }}
        title={editingDeadline ? 'Edit Deadline' : 'Add New Deadline'}
      >
        <form onSubmit={handleAdd} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Title</label>
            <input
              name="title"
              required
              defaultValue={editingDeadline?.title}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
              placeholder="e.g. Literary Theory Essay"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Course</label>
            <input
              name="course"
              required
              defaultValue={editingDeadline?.course}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
              placeholder="e.g. ENGL301"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">University</label>
            <select
              name="universityId"
              required
              defaultValue={editingDeadline?.universityId}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all appearance-none"
            >
              <option value="" disabled>Select Institution</option>
              {universities.map(uni => (
                <option key={uni.id} value={uni.id}>{uni.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Due Date</label>
            <input
              name="dueDate"
              type="datetime-local"
              required
              defaultValue={editingDeadline ? format(editingDeadline.dueDate.toDate(), "yyyy-MM-dd'T'HH:mm") : ''}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-on-surface-variant uppercase tracking-[2px] block">Notes</label>
            <textarea
              name="notes"
              defaultValue={editingDeadline?.notes}
              className="w-full bg-surface-container-low px-5 py-4 rounded-lg border border-outline-variant/20 text-sm font-light focus:border-tertiary/40 outline-none transition-all min-h-[100px]"
              placeholder="Additional details..."
            />
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-primary-container py-4 rounded-xl text-xs font-bold tracking-[4px] uppercase hover:bg-opacity-90 transition-all shadow-lg"
          >
            {editingDeadline ? 'Update Deadline' : 'Curate Deadline'}
          </button>
        </form>
      </Modal>
    </motion.div>
  );
}
