import React, { useState } from 'react';
import { ProgressionState } from '../game/types';
import {
  claimDailyMissionReward,
  claimAchievementReward,
  ACHIEVEMENTS_LIST,
} from '../game/progression';
import { Calendar, Award, Coins, Check, X, ShieldAlert, Sparkles } from 'lucide-react';

interface MissionsModalProps {
  progression: ProgressionState;
  onUpdateProgression: (updated: ProgressionState) => void;
  onClose: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  progression,
  onUpdateProgression,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'achievements'>('daily');

  const handleClaimMission = (missionId: string) => {
    const updated = claimDailyMissionReward(progression, missionId);
    onUpdateProgression(updated);
  };

  const handleClaimAchievement = (achId: string) => {
    const updated = claimAchievementReward(progression, achId);
    onUpdateProgression(updated);
  };

  const unlockedCount = ACHIEVEMENTS_LIST.filter(
    (a) => progression.achievements && progression.achievements[a.id]
  ).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none font-mono">
      <div className="relative w-full max-w-2xl bg-[#090c12] border border-neutral-700/80 rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-red-950/40 via-neutral-900 to-neutral-950 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-red-950/40 border border-red-500/40 flex items-center justify-center text-red-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-wider uppercase">
                OPERATIONS & REWARDS
              </h2>
              <div className="text-[11px] text-neutral-400">
                Complete daily combat orders and career achievements for bonus coins
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md bg-neutral-900 border border-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-neutral-800 bg-neutral-950">
          <button
            onClick={() => setActiveTab('daily')}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'daily'
                ? 'border-red-500 text-red-400 bg-neutral-900/50'
                : 'border-transparent text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Daily Combat Orders</span>
          </button>

          <button
            onClick={() => setActiveTab('achievements')}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeTab === 'achievements'
                ? 'border-red-500 text-red-400 bg-neutral-900/50'
                : 'border-transparent text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>
              Career Achievements ({unlockedCount}/{ACHIEVEMENTS_LIST.length})
            </span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1 text-xs">
          {activeTab === 'daily' ? (
            <div className="space-y-3">
              <div className="p-3 bg-neutral-950/60 border border-neutral-800 rounded-md text-neutral-400 flex items-center justify-between">
                <span>Resets every 24 hours with new tactical requisitions</span>
                <span className="text-amber-400 font-bold">Refreshed Today</span>
              </div>

              {progression.dailyMissions.map((mission) => {
                const progressVal = mission.current ?? mission.progress ?? 0;
                const isComplete = progressVal >= mission.target;
                const percent = Math.min(100, Math.round((progressVal / mission.target) * 100));

                return (
                  <div
                    key={mission.id}
                    className="p-4 bg-neutral-950/80 border border-neutral-800 rounded-md flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-xs tracking-wide">
                          {mission.description}
                        </span>
                        {mission.claimed && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 rounded-xs font-semibold">
                            CLAIMED
                          </span>
                        )}
                      </div>

                      {/* Progress bar */}
                      <div className="flex items-center gap-2 w-full max-w-md">
                        <div className="flex-1 h-2 bg-neutral-900 rounded-xs overflow-hidden border border-neutral-800">
                          <div
                            className="h-full bg-red-500 transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-neutral-400 font-semibold">
                          {progressVal}/{mission.target}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-amber-400 font-bold">
                        <Coins className="w-4 h-4" />
                        <span>+{mission.rewardCoins}</span>
                      </div>

                      <button
                        disabled={!isComplete || mission.claimed}
                        onClick={() => handleClaimMission(mission.id)}
                        className={`px-3.5 py-2 rounded-md font-bold text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                          mission.claimed
                            ? 'bg-neutral-900 border border-neutral-800 text-neutral-600 cursor-not-allowed'
                            : isComplete
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                            : 'bg-neutral-900 border border-neutral-800 text-neutral-500 cursor-not-allowed'
                        }`}
                      >
                        {mission.claimed ? 'Claimed' : isComplete ? 'Claim' : 'In Progress'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {ACHIEVEMENTS_LIST.map((ach) => {
                const isUnlocked = Boolean(
                  progression.achievements && progression.achievements[ach.id]
                );

                return (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-md border flex items-center justify-between gap-4 transition-all ${
                      isUnlocked
                        ? 'bg-neutral-950 border-neutral-800'
                        : 'bg-neutral-950/40 border-neutral-900 opacity-70'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <div
                        className={`w-9 h-9 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                          isUnlocked
                            ? 'border-amber-500/40 bg-amber-950/30 text-amber-400'
                            : 'border-neutral-800 bg-neutral-900 text-neutral-600'
                        }`}
                      >
                        <Award className="w-4 h-4" />
                      </div>

                      <div className="space-y-1 flex-1">
                        <div className="font-bold text-white text-xs">{ach.title}</div>
                        <div className="text-[11px] text-neutral-400">{ach.description}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-amber-400 font-bold text-xs">
                        <Coins className="w-4 h-4" />
                        <span>+{ach.rewardCoins}</span>
                      </div>

                      <button
                        disabled={!isUnlocked}
                        onClick={() => handleClaimAchievement(ach.id)}
                        className={`px-3 py-1.5 rounded-md font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                          isUnlocked
                            ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                            : 'bg-neutral-900 border border-neutral-800 text-neutral-600 cursor-not-allowed'
                        }`}
                      >
                        {isUnlocked ? 'Unlocked' : 'In Progress'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
