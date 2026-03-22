import { useMemo } from 'react';
import { format, isAfter, isBefore, addDays } from 'date-fns';
import { useFirestore } from '../hooks/useFirestore';
import { Deadline, Exam, University } from '../types';
import { useAuth } from '../hooks/useAuth';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { motion } from 'motion/react';
import { orderBy } from 'firebase/firestore';
import { useNavigate, Link } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const deadlineConstraints = useMemo(() => [orderBy('dueDate', 'asc')], []);
  const examConstraints = useMemo(() => [orderBy('examDate', 'asc')], []);

  const { data: deadlines, loading: deadlinesLoading } = useFirestore<Deadline>('deadlines', deadlineConstraints);
  const { data: exams, loading: examsLoading } = useFirestore<Exam>('exams', examConstraints);
  const { data: universities, loading: universitiesLoading } = useFirestore<University>('universities');

  if (deadlinesLoading || examsLoading || universitiesLoading) return <LoadingSpinner />;

  const now = new Date();
  const next7Days = addDays(now, 7);

  const upcomingDeadlines = deadlines.filter(d => d.status === 'pending' && isAfter(d.dueDate.toDate(), now));
  const examsThisWeek = exams.filter(e => isAfter(e.examDate.toDate(), now) && isBefore(e.examDate.toDate(), next7Days));
  
  const nextExam = exams.find(e => isAfter(e.examDate.toDate(), now));
  const daysUntilNextExam = nextExam 
    ? Math.ceil((nextExam.examDate.toDate().getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const stats = [
    { label: 'Upcoming Deadlines', value: upcomingDeadlines.length, icon: 'alarm', path: '/deadlines' },
    { label: 'Exams This Week', value: examsThisWeek.length, icon: 'assignment', path: '/exams' },
    { label: 'Active Universities', value: universities.length, icon: 'account_balance', path: '/universities' },
    { label: 'Days Until Next Exam', value: daysUntilNextExam ?? '-', icon: 'event', path: '/exams' },
  ];

  const recentDeadlines = upcomingDeadlines.slice(0, 3);
  const recentExams = exams.filter(e => isAfter(e.examDate.toDate(), now)).slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-16"
    >
      <header className="mb-10">
        <h1 className="serif-accent text-4xl md:text-5xl font-bold text-on-surface mb-2 tracking-tight">
          Good morning, {user?.displayName?.split(' ')[0] || 'Student'}
        </h1>
        <p className="text-on-surface-variant font-light tracking-widest text-[10px] md:text-sm opacity-80 uppercase">
          {format(now, 'EEEE, d MMMM yyyy')}
        </p>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, idx) => (
          <Link 
            key={idx} 
            to={stat.path}
            className="bg-forest-deep p-5 md:p-6 rounded-2xl border border-outline-variant/10 shadow-xl transition-all hover:border-primary/50 group relative overflow-hidden block"
          >
            <div className="flex justify-between items-start mb-3 md:mb-4">
              <span className="material-symbols-outlined text-tertiary/60 text-lg md:text-xl">{stat.icon}</span>
            </div>
            <p className="serif-accent text-3xl md:text-4xl text-primary font-bold mb-1">{stat.value}</p>
            <p className="text-on-surface-variant text-[8px] md:text-[10px] tracking-[2px] md:tracking-[3px] uppercase font-medium">
              {stat.label}
            </p>
            <span className="material-symbols-outlined absolute bottom-4 right-4 text-primary opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0 text-lg">
              arrow_forward
            </span>
          </Link>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16">
        <section>
          <div className="flex justify-between items-end mb-8">
            <h2 className="serif-accent text-3xl font-bold text-on-surface tracking-tight">Priority Deadlines</h2>
            <button 
              onClick={() => navigate('/deadlines')}
              className="text-tertiary text-[10px] font-semibold tracking-[3px] uppercase hover:text-white transition-colors"
            >
              View All
            </button>
          </div>
          {recentDeadlines.length > 0 ? (
            <div className="space-y-4">
              {recentDeadlines.map((deadline) => (
                <div key={deadline.id} className="bg-forest-deep p-6 rounded-2xl border border-outline-variant/10 flex justify-between items-center group hover:border-tertiary/30 transition-all">
                  <div>
                    <h3 className="serif-accent text-xl text-on-surface mb-1">{deadline.title}</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-on-surface-variant text-xs font-light tracking-wide">{deadline.course}</span>
                      <span className="bg-primary-container/30 text-primary text-[9px] px-2 py-0.5 rounded uppercase tracking-[2px] font-semibold border border-primary/10">
                        {deadline.universityName || 'University'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-light tracking-wide ${
                      isBefore(deadline.dueDate.toDate(), addDays(now, 3)) ? 'text-tertiary' : 'text-on-surface-variant'
                    }`}>
                      {format(deadline.dueDate.toDate(), 'MMM d')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-forest-deep/50 rounded-2xl border border-dashed border-outline-variant/20 p-12 text-center">
              <p className="text-on-surface-variant text-sm font-light">No upcoming deadlines.</p>
            </div>
          )}
        </section>

        <section>
          <div className="flex justify-between items-end mb-8">
            <h2 className="serif-accent text-3xl font-bold text-on-surface tracking-tight">Upcoming Exams</h2>
            <button 
              onClick={() => navigate('/exams')}
              className="text-tertiary text-[10px] font-semibold tracking-[3px] uppercase hover:text-white transition-colors"
            >
              View All
            </button>
          </div>
          {recentExams.length > 0 ? (
            <div className="space-y-4">
              {recentExams.map((exam) => (
                <div key={exam.id} className="bg-forest-deep p-6 rounded-2xl border border-outline-variant/10 flex justify-between items-center group hover:border-tertiary/30 transition-all">
                  <div>
                    <h3 className="serif-accent text-xl text-on-surface mb-1">{exam.module}</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-on-surface-variant text-xs font-light tracking-wide">{exam.location || 'TBD'}</span>
                      <span className="bg-secondary-container/30 text-secondary text-[9px] px-2 py-0.5 rounded uppercase tracking-[2px] font-semibold border border-secondary/10">
                        {exam.universityName || 'University'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-light tracking-wide text-on-surface">
                      {format(exam.examDate.toDate(), 'MMM d')}
                    </p>
                    <p className="text-[10px] text-on-surface-variant uppercase tracking-[1px]">
                      {format(exam.examDate.toDate(), 'HH:mm')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-forest-deep/50 rounded-2xl border border-dashed border-outline-variant/20 p-12 text-center">
              <p className="text-on-surface-variant text-sm font-light">No upcoming exams.</p>
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
}
