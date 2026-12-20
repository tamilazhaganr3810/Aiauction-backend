import { useState, type FormEvent } from 'react';
import { Star, Send } from 'lucide-react';
import { feedbackService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Button, Card, Select, Textarea } from '../../components/ui';

const FEEDBACK_CATEGORIES = [
  { label: 'Car', value: 'car' },
  { label: 'Bike', value: 'bikes' },
  { label: 'Electronics', value: 'electronics' },
  { label: 'Furniture', value: 'furnitures' },
];

export function FeedbackPage() {
  const [category, setCategory] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user?.user_id) {
      showToast('Please sign in to submit feedback', 'error');
      return;
    }
    if (!category) {
      showToast('Please select a category', 'error');
      return;
    }
    if (rating < 1) {
      showToast('Please rate the experience (1–5 stars)', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await feedbackService.addFeedback({
        user_id: user.user_id,
        category,
        rating,
        comment: comment.trim(),
      });
      if (res.status?.toLowerCase() === 'success') {
        showToast('Feedback submitted! Admin notified.', 'success');
        setCategory('');
        setRating(0);
        setComment('');
      } else {
        showToast(res.message || 'Failed to submit feedback', 'error');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Network error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Submit Feedback</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Share your experience across auction categories
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            id="fb-category"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Select Category...</option>
            {FEEDBACK_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Rating
            </span>
            <div className="flex gap-1.5" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  className="p-1 transition-transform hover:scale-110 cursor-pointer"
                >
                  <Star
                    className="h-7 w-7"
                    fill={star <= rating ? '#f5d7a1' : 'transparent'}
                    color={star <= rating ? '#f5d7a1' : '#71717a'}
                  />
                </button>
              ))}
            </div>
          </div>

          <Textarea
            id="fb-comment"
            label="Comments (Optional)"
            placeholder="Write your feedback here..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <Button type="submit" fullWidth loading={loading}>
            <Send className="h-4 w-4" /> Submit Feedback
          </Button>
        </form>
      </Card>
    </div>
  );
}
