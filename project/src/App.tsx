import React, { useState } from "react";

interface Plan {
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  desc: string;
  features: string[];
  highlight: boolean;
}

interface FaqItem {
  question: string;
  answer: string;
}

export function App() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const plans: Plan[] = [
    {
      name: "Starter",
      monthlyPrice: 9,
      yearlyPrice: 7,
      desc: "Perfect for students and hobbyists starting their coding journey.",
      features: ["5 AI Prompts / day", "Basic templates", "Community support"],
      highlight: false,
    },
    {
      name: "Pro Builder",
      monthlyPrice: 29,
      yearlyPrice: 23,
      desc: "Ideal for professional developers building dynamic web applications.",
      features: ["Unlimited AI Prompts", "Advanced file tools", "Priority support", "Custom domains"],
      highlight: true,
    },
    {
      name: "Enterprise",
      monthlyPrice: 99,
      yearlyPrice: 79,
      desc: "For teams and institutions scaling prompt-driven development.",
      features: ["Everything in Pro", "Dedicated workspace", "Team collaboration", "24/7 Phone support"],
      highlight: false,
    },
  ];

  const faqs: FaqItem[] = [
    {
      question: "Is there a free trial available?",
      answer: "Yes! You can explore the Starter plan for free indefinitely, or test out Pro Builder with a 14-day free trial. No credit card required to start.",
    },
    {
      question: "Can I switch plans or billing cycles later?",
      answer: "Absolutely. You can upgrade, downgrade, or switch between monthly and yearly billing at any time from your account settings with prorated adjustments.",
    },
    {
      question: "What is your refund policy?",
      answer: "We offer a 30-day money-back guarantee on all paid plans. If you are not completely satisfied with our platform, contact support for a full refund.",
    },
    {
      question: "Do you offer team seats and volume discounts?",
      answer: "Yes, our Enterprise plan includes robust team collaboration features and centralized billing. Contact our sales team for custom volume pricing.",
    },
  ];

  const handleGetStarted = (plan: Plan) => {
    setSelectedPlan(plan);
    setEmailInput("");
    setIsConfirmed(false);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setIsConfirmed(true);
  };

  const closeModal = () => {
    setSelectedPlan(null);
    setIsConfirmed(false);
  };

  return (
    <main className="project-page">
      <div className="container">
        {/* Header / Hero Section */}
        <section className="hero">
          <p className="kicker">Flexible Pricing</p>
          <h1>Plans built for every creator & developer.</h1>
          <p className="lede">
            Choose the right plan to supercharge your React development with AI prompt-driven edits and instant live previews.
          </p>

          {/* Billing Toggle */}
          <div className="billing-toggle-wrapper">
            <div className="billing-toggle">
              <button
                type="button"
                className={`toggle-btn ${billingCycle === "monthly" ? "active" : ""}`}
                onClick={() => setBillingCycle("monthly")}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                className={`toggle-btn ${billingCycle === "yearly" ? "active" : ""}`}
                onClick={() => setBillingCycle("yearly")}
              >
                Yearly Billing
                <span className="save-badge">Save 20%</span>
              </button>
            </div>
          </div>
        </section>

        {/* Pricing Grid */}
        <section className="pricing-grid">
          {plans.map((plan) => {
            const currentPrice = billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
            return (
              <div key={plan.name} className={`pricing-card ${plan.highlight ? "highlight" : ""}`}>
                {plan.highlight && <div className="badge">Most Popular</div>}
                <h3>{plan.name}</h3>
                <p className="plan-desc">{plan.desc}</p>
                <div className="price-tag">
                  <span className="amount">${currentPrice}</span>
                  <span className="period">/{billingCycle === "yearly" ? "month, billed yearly" : "month"}</span>
                </div>
                <ul className="feature-list">
                  {plan.features.map((feat) => (
                    <li key={feat}>✓ {feat}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`plan-btn ${plan.highlight ? "primary" : ""}`}
                  onClick={() => handleGetStarted(plan)}
                >
                  Get Started
                </button>
              </div>
            );
          })}
        </section>

        {/* FAQ Accordion Section */}
        <section className="faq-section">
          <div className="faq-header">
            <h2>Frequently Asked Questions</h2>
            <p>Got questions about plans, billing, or features? We've got answers.</p>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={faq.question} className={`faq-item ${isOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="faq-question-btn"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  >
                    <span>{faq.question}</span>
                    <span className="faq-icon">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && <div className="faq-answer">{faq.answer}</div>}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Interactive Plan Selection Modal */}
      {selectedPlan && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={closeModal}>
              ×
            </button>
            {!isConfirmed ? (
              <>
                <div className="modal-tag">Confirm Your Selection</div>
                <h2>{selectedPlan.name} Plan</h2>
                <p className="modal-subtitle">
                  You selected the <strong>{selectedPlan.name}</strong> plan billed{" "}
                  <strong>{billingCycle}</strong> at{" "}
                  <span className="modal-highlight-price">
                    ${billingCycle === "yearly" ? selectedPlan.yearlyPrice : selectedPlan.monthlyPrice}/mo
                  </span>
                  .
                </p>
                <form onSubmit={modalSubmit => handleModalSubmit(modalSubmit)} className="modal-form">
                  <label htmlFor="user-email">Enter your work email to get started:</label>
                  <input
                    id="user-email"
                    type="email"
                    placeholder="developer@example.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    required
                  />
                  <button type="submit" className="plan-btn primary modal-submit-btn">
                    Continue to Checkout →
                  </button>
                </form>
              </>
            ) : (
              <div className="modal-success">
                <div className="success-icon">🎉</div>
                <h2>You're in!</h2>
                <p>
                  We've sent a magic activation link and instructions to <strong>{emailInput}</strong>. Check your inbox to set up your workspace.
                </p>
                <button type="button" className="plan-btn primary" onClick={closeModal}>
                  Got it, Thanks!
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
