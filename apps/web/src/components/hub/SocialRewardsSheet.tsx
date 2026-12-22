import React, { useState } from 'react';
import { BottomSheet, Button, Badge } from '@rallypoint/ui';
import { useSocialGamificationStore } from '../../store/socialGamificationStore.js';
import { Award, Users, Gift, Heart } from 'lucide-react';

export interface SocialRewardsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SocialRewardsSheet: React.FC<SocialRewardsSheetProps> = ({ isOpen, onClose }) => {
  const sg = useSocialGamificationStore();
  const [friendInput, setFriendInput] = useState('');
  const [postInput, setPostInput] = useState('');

  const level = Math.floor(sg.xp / 100) + 1;

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Social, Quests & Trophy Cabinet">
      <div className="space-y-4 pt-1 pb-6 max-h-[75vh] overflow-y-auto text-xs" data-testid="social-rewards-sheet">
        {/* XP, Level & Coins (281, 292, 299) */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 to-emerald-500/15 border border-amber-500/30 flex items-center justify-between">
          <div>
            <p className="font-black text-base">Level {level}</p>
            <p className="text-[11px] text-neutral-500">{sg.xp} XP • {sg.coins} Coins</p>
          </div>
          <Badge variant="warning" size="sm">{sg.unlockedBadges.length} Badges</Badge>
        </div>

        {/* Daily Quests & Weekly Challenges (283, 284) */}
        <div className="space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400 flex items-center gap-1">
            <Gift className="w-3.5 h-3.5" /> Quests &amp; Challenges
          </span>
          {sg.quests.map((q) => (
            <div key={q.id} className="flex items-center justify-between p-2.5 rounded-xl bg-black/5 dark:bg-white/5">
              <div>
                <p className="font-semibold">{q.title}</p>
                <p className="text-[10px] text-neutral-400">{q.progress}/{q.target} • +{q.xpReward} XP</p>
              </div>
              <Button
                size="sm"
                variant={q.claimed ? 'secondary' : 'primary'}
                disabled={q.claimed || q.progress < q.target}
                onClick={() => sg.claimQuest(q.id)}
              >
                {q.claimed ? 'Claimed' : 'Claim'}
              </Button>
            </div>
          ))}
        </div>

        {/* Friends System (261, 280) */}
        <div className="space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400 flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> Friends ({sg.friends.length})
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              value={friendInput}
              onChange={(e) => setFriendInput(e.target.value)}
              placeholder="Add friend by name..."
              className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
            />
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                if (!friendInput.trim()) return;
                sg.addFriend(friendInput.trim());
                setFriendInput('');
              }}
            >
              Add
            </Button>
          </div>
          {sg.friends.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {sg.friends.map((f) => (
                <Badge key={f} variant="neutral" size="sm">{f}</Badge>
              ))}
            </div>
          )}
        </div>

        {/* Activity Feed, Reactions & Comments (262, 263, 264) */}
        <div className="space-y-2">
          <span className="font-bold uppercase text-[10px] text-neutral-400 flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-rose-500" /> Community Feed
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              value={postInput}
              onChange={(e) => setPostInput(e.target.value)}
              placeholder="Share a match highlight or banter..."
              className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10"
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                if (!postInput.trim()) return;
                sg.addFeedPost('You', postInput.trim());
                setPostInput('');
              }}
            >
              Post
            </Button>
          </div>
          {sg.feed.map((post) => (
            <div key={post.id} className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-between">
              <div>
                <p className="font-semibold">{post.author}</p>
                <p className="text-neutral-500">{post.text}</p>
              </div>
              <button
                type="button"
                onClick={() => sg.reactToPost(post.id)}
                className="px-2 py-1 rounded-full bg-rose-500/10 text-rose-500 font-bold"
              >
                🔥 {post.reactions}
              </button>
            </div>
          ))}
        </div>

        {/* Trophy Cabinet (290) */}
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 space-y-1.5">
          <span className="font-bold uppercase text-[10px] text-neutral-400 flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-amber-500" /> Trophy Cabinet &amp; Badges
          </span>
          <div className="flex flex-wrap gap-1.5">
            {sg.unlockedBadges.map((b) => (
              <Badge key={b} variant="success" size="sm">🏆 {b}</Badge>
            ))}
          </div>
        </div>
      </div>
    </BottomSheet>
  );
};
