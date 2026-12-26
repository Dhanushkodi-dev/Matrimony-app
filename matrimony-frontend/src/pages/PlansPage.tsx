import React from 'react';
import { Check, Sparkles, Shield } from 'lucide-react';
import { MEMBERSHIP_PLANS } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';

export const PlansPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-100 text-rose-700 text-xs font-semibold rounded-full">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Unlock Full Matchmaking Powers</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          Find Your Soulmate Faster With Premium
        </h1>
        <p className="text-sm text-slate-600">
          Connect directly via phone, video call, and direct chat. Premium members get 5x more responses!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {MEMBERSHIP_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 relative ${
              plan.popular
                ? 'bg-gradient-to-b from-rose-600 to-pink-700 text-white shadow-xl shadow-rose-200 scale-105 border-2 border-rose-400'
                : 'bg-white border border-slate-200/90 text-slate-800 shadow-xs hover:shadow-lg'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-900 text-[10px] font-extrabold tracking-wider uppercase px-3 py-1 rounded-full shadow-sm">
                Most Popular Choice
              </div>
            )}

            <div>
              <h2 className="text-lg font-bold">{plan.name}</h2>
              <div className="mt-4 mb-6">
                <span className="text-3xl font-black">
                  {plan.price === 0 ? 'Free' : formatCurrency(plan.price)}
                </span>
                <span className={`text-xs ml-1 ${plan.popular ? 'text-rose-200' : 'text-slate-400'}`}>
                  / {plan.period}
                </span>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100/20 text-xs">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.popular ? 'text-rose-200' : 'text-rose-600'}`} />
                    <span className={plan.popular ? 'text-rose-50' : 'text-slate-600'}>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              className={`mt-8 w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${
                plan.popular
                  ? 'bg-white text-rose-600 hover:bg-rose-50 shadow-sm'
                  : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
              }`}
            >
              {plan.price === 0 ? 'Current Plan' : 'Select Plan'}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-slate-100 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto text-xs text-slate-600">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-rose-600 shrink-0" />
          <p>
            All online transactions are 100% encrypted and secured with bank-grade 256-bit SSL protocols.
            Need assistance choosing? Contact our Relationship Manager.
          </p>
        </div>
      </div>
    </div>
  );
};
