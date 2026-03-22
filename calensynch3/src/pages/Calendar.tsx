import { useState } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns';
import { useFirestore } from '../hooks/useFirestore';
import { Deadline, Exam } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { motion } from 'motion/react';

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const { data: deadlines, loading: deadlinesLoading } = useFirestore<Deadline>('deadlines');
  const { data: exams, loading: examsLoading } = useFirestore<Exam>('exams');

  if (deadlinesLoading || examsLoading) return <LoadingSpinner />;

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getEventsForDay = (day: Date) => {
    const dayDeadlines = deadlines.filter((d) => isSameDay(d.dueDate.toDate(), day));
    const dayExams = exams.filter((e) => isSameDay(e.examDate.toDate(), day));
    return { dayDeadlines, dayExams };
  };

  const selectedEvents = selectedDate ? getEventsForDay(selectedDate) : { dayDeadlines: [], dayExams: [] };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 md:space-y-12"
    >
      <header className="flex justify-between items-center">
        <div>
          <h1 className="serif-accent text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
            {format(currentMonth, 'MMMM')}
          </h1>
          <p className="text-on-surface-variant font-light tracking-widest text-[10px] md:text-sm opacity-80 uppercase">
            {format(currentMonth, 'yyyy')}
          </p>
        </div>
        <div className="flex gap-2 md:gap-4">
          <button
            onClick={prevMonth}
            className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors p-2 bg-forest-deep rounded-full border border-outline-variant/10 text-lg md:text-xl"
          >
            chevron_left
          </button>
          <button
            onClick={nextMonth}
            className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors p-2 bg-forest-deep rounded-full border border-outline-variant/10 text-lg md:text-xl"
          >
            chevron_right
          </button>
        </div>
      </header>

      <div className="bg-forest-deep rounded-3xl border border-outline-variant/10 p-4 md:p-8 shadow-2xl">
        <div className="grid grid-cols-7 mb-4 md:mb-8">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
            <div key={idx} className="text-center text-[8px] md:text-[10px] uppercase tracking-[2px] md:tracking-[3px] text-on-surface-variant font-semibold">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 md:gap-2">
          {calendarDays.map((day, idx) => {
            const { dayDeadlines, dayExams } = getEventsForDay(day);
            const isToday = isSameDay(day, new Date());
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isCurrentMonth = isSameMonth(day, monthStart);

            return (
              <div
                key={idx}
                onClick={() => setSelectedDate(day)}
                className={`min-h-[60px] md:min-h-[100px] p-1.5 md:p-3 rounded-xl md:rounded-2xl border transition-all cursor-pointer ${
                  isCurrentMonth ? 'bg-surface-container-low/50' : 'opacity-10'
                } ${
                  isSelected ? 'border-tertiary bg-tertiary/5' : isToday ? 'border-primary/40 bg-primary-container/10' : 'border-outline-variant/10'
                } hover:border-tertiary/30`}
              >
                <div className="flex justify-between items-start mb-1 md:mb-2">
                  <span className={`text-[10px] md:text-sm font-light ${isSelected ? 'text-tertiary font-medium' : isToday ? 'text-primary font-medium' : 'text-on-surface'}`}>
                    {format(day, 'd')}
                  </span>
                </div>
                <div className="flex flex-wrap gap-0.5 md:gap-1">
                  {dayDeadlines.map((d) => (
                    <div key={d.id} className="h-1 w-1 md:h-1.5 md:w-1.5 rounded-full bg-tertiary" title={d.title} />
                  ))}
                  {dayExams.map((e) => (
                    <div key={e.id} className="h-1 w-1 md:h-1.5 md:w-1.5 rounded-full bg-primary" title={e.module} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <h2 className="serif-accent text-3xl font-bold text-on-surface tracking-tight">
            {selectedDate ? format(selectedDate, 'EEEE, d MMMM') : 'Select a date'}
          </h2>
          <p className="text-on-surface-variant text-[10px] uppercase tracking-[3px] font-semibold">Daily Agenda</p>
        </div>
        
        <div className="space-y-4">
          {selectedEvents.dayDeadlines.length === 0 && selectedEvents.dayExams.length === 0 ? (
            <div className="bg-forest-deep/50 rounded-2xl border border-dashed border-outline-variant/20 p-12 text-center">
              <p className="text-on-surface-variant text-sm font-light">No events scheduled for this date.</p>
            </div>
          ) : (
            <>
              {selectedEvents.dayDeadlines.map((d) => (
                <div key={d.id} className="bg-forest-deep p-6 rounded-2xl border border-outline-variant/10 flex justify-between items-center group hover:border-tertiary/30 transition-all">
                  <div>
                    <p className="text-[9px] text-tertiary uppercase tracking-[2px] font-bold mb-1">Deadline</p>
                    <h4 className="serif-accent text-xl text-on-surface mb-1">{d.title}</h4>
                    <span className="text-on-surface-variant text-xs font-light tracking-wide">{d.course}</span>
                  </div>
                  <span className="bg-primary-container/30 text-primary text-[9px] px-2 py-0.5 rounded uppercase tracking-[2px] font-semibold border border-primary/10">
                    {d.universityName}
                  </span>
                </div>
              ))}
              {selectedEvents.dayExams.map((e) => (
                <div key={e.id} className="bg-forest-deep p-6 rounded-2xl border border-outline-variant/10 flex justify-between items-center group hover:border-tertiary/30 transition-all">
                  <div>
                    <p className="text-[9px] text-primary uppercase tracking-[2px] font-bold mb-1">Exam</p>
                    <h4 className="serif-accent text-xl text-on-surface mb-1">{e.module}</h4>
                    <span className="text-on-surface-variant text-xs font-light tracking-wide">{e.location}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-light text-on-surface">{format(e.examDate.toDate(), 'HH:mm')}</p>
                    <span className="bg-secondary-container/30 text-secondary text-[9px] px-2 py-0.5 rounded uppercase tracking-[2px] font-semibold border border-secondary/10">
                      {e.universityName}
                    </span>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </section>
    </motion.div>
  );
}
