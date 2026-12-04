import { useState, useEffect } from "react";
import { Star, X } from "lucide-react";
import { Button } from "./ui/button";
import { getSiteData } from "@/lib/siteData";
import { GoogleLogo } from "./GoogleReviewsGrid";

export function ReviewGateModal() {
  const data = getSiteData();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<"rating" | "feedback" | "thanks-negative" | "thanks-positive">("rating");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    feedback: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      setStep("rating");
      setRating(0);
      setHoverRating(0);
      setFormData({ name: "", contact: "", feedback: "" });
    };

    window.addEventListener("open-review-modal", handleOpen);
    return () => window.removeEventListener("open-review-modal", handleOpen);
  }, []);

  if (!isOpen) return null;

  const handleRating = (value: number) => {
    setRating(value);
    setTimeout(() => {
      if (value <= 3) {
        setStep("feedback");
      } else {
        setStep("thanks-positive");
      }
    }, 350);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep("thanks-negative");
    }, 550);
  };

  const closeModal = () => setIsOpen(false);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="absolute inset-0" onClick={closeModal} />
      <div className="relative w-full max-w-[520px] bg-white rounded-[20px] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300">
        <button
          type="button"
          onClick={closeModal}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors z-10 bg-slate-100/70 hover:bg-slate-100 p-2 rounded-full"
          aria-label="Close review modal"
        >
          <X size={20} />
        </button>

        <div className="p-8 md:p-10 text-center">
          {step === "rating" && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <div className="text-5xl mb-4">⭐</div>
              <h3 className="text-2xl font-extrabold text-slate-900 mb-2">How was your experience?</h3>
              <p className="text-slate-600 mb-8">Tap a star to rate {data.businessName}.</p>

              <div className="flex justify-center gap-2 md:gap-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => handleRating(star)}
                    className="p-2 transition-transform hover:scale-110 focus:outline-none"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      size={44}
                      className={`transition-colors duration-200 ${
                        (hoverRating || rating) >= star
                          ? "fill-[#f59e0b] text-[#f59e0b]"
                          : "fill-slate-100 text-slate-200"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "feedback" && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300 text-left">
              <div className="text-center mb-6">
                <div className="text-5xl mb-4">💬</div>
                <h3 className="text-2xl font-extrabold text-slate-900 mb-2">We&apos;re sorry to hear that.</h3>
                <p className="text-slate-600">Please share your feedback privately so {data.businessName} can make it right.</p>
              </div>

              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Your Name</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50 focus:bg-white"
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">Phone or Email</label>
                  <input
                    required
                    type="text"
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50 focus:bg-white"
                    placeholder={`${data.phone} or email@example.com`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">What could we have done better?</label>
                  <textarea
                    required
                    value={formData.feedback}
                    onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
                    rows={4}
                    className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-slate-50 focus:bg-white resize-none"
                    placeholder="Please tell us about your experience..."
                  />
                </div>

                <Button type="submit" disabled={submitting} className="w-full btn-gradient rounded-xl h-12 text-base font-semibold mt-2">
                  {submitting ? "Sending..." : "Send Private Feedback"}
                </Button>
              </form>
            </div>
          )}

          {step === "thanks-negative" && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Feedback received!</h3>
              <p className="text-slate-600 mb-8">
                Thank you for letting {data.businessName} know. On your live site, low ratings are captured privately so you can resolve them before they hit Google.
              </p>
              <Button onClick={closeModal} variant="outline" className="w-full rounded-xl h-12 text-base font-semibold">
                Close
              </Button>
            </div>
          )}

          {step === "thanks-positive" && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <div className="text-5xl mb-4">🎉</div>
              <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Thank you so much!</h3>
              <p className="text-slate-600 mb-8">
                We&apos;re thrilled you had a great experience with {data.businessName}! Would you mind sharing it on Google? It takes less than a minute.
              </p>

              <div className="space-y-3">
                <a
                  href={data.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeModal}
                  className="w-full flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm rounded-xl h-14 px-4 text-base font-semibold transition-all"
                >
                  <GoogleLogo className="w-5 h-5" />
                  Write a Google Review
                </a>
                <Button onClick={closeModal} variant="ghost" className="w-full rounded-xl h-12 text-slate-500 hover:text-slate-700">
                  Maybe later
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
