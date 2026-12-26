import React from 'react';
import { Heart, ShieldCheck, Sparkles, HelpCircle, Mail, Phone, MapPin } from 'lucide-react';

export const AboutPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
    <div className="text-center space-y-3">
      <span className="text-xs font-bold uppercase tracking-wider text-red-800 bg-red-50 px-3 py-1 rounded-full">
        Our Sacred Mission
      </span>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">About Kalyanam Matrimony</h1>
      <p className="text-sm text-slate-600 max-w-2xl mx-auto">
        Preserving cherished South Indian traditions and facilitating auspicious, enduring matrimonial alliances with modern security.
      </p>
    </div>

    <div className="bg-white rounded-3xl p-8 border border-amber-100 shadow-xs space-y-6 text-slate-700 leading-relaxed text-sm">
      <p>
        Founded with the aspiration to unite families with respect to cultural heritage, <strong>Kalyanam Matrimony</strong> caters primarily to the South Indian communities (including Maravar, Devar, Iyer, Iyengar, Mudaliar, Chettiar, Nadar, and fellow communities across Tamil Nadu and South India).
      </p>
      <p>
        Unlike generic dating or matrimonial apps, our platform honors sacred lineage principles such as <strong>Kilai / Gotra exogamy</strong>, authentic <strong>10-Porutham (Dasa Porutham)</strong> astrological matching, and manual profile verification to protect our members from impersonation and fraud.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100">
          <ShieldCheck className="w-6 h-6 text-amber-700 mb-2" />
          <h4 className="font-bold text-slate-900 text-sm mb-1">100% Verified Profiles</h4>
          <p className="text-xs text-slate-500">Every profile is screened by our administration team before publishing.</p>
        </div>
        <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100">
          <Sparkles className="w-6 h-6 text-rose-700 mb-2" />
          <h4 className="font-bold text-slate-900 text-sm mb-1">10-Porutham Matching</h4>
          <p className="text-xs text-slate-500">Authentic calculations including Rajju, Dina, Gana, and Vedha compatibility.</p>
        </div>
        <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100">
          <Heart className="w-6 h-6 text-emerald-700 mb-2" />
          <h4 className="font-bold text-slate-900 text-sm mb-1">Family-Centric Values</h4>
          <p className="text-xs text-slate-500">Designed with family involvement, cultural respect, and privacy at heart.</p>
        </div>
      </div>
    </div>
  </div>
);

export const HowItWorksPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
    <div className="text-center space-y-3">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">How It Works</h1>
      <p className="text-sm text-slate-600 max-w-xl mx-auto">
        Four simple, respectful steps to find your auspicious life companion.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[
        {
          step: '01',
          title: 'Register with Mobile OTP',
          desc: 'Quick passwordless sign-up using your Indian mobile number (+91). Instant secure verification.',
        },
        {
          step: '02',
          title: 'Complete Your Community Profile',
          desc: 'Provide your education, family details, Gotra/Kilai, horoscope star (Nakshatra & Rashi), and partner preferences.',
        },
        {
          step: '03',
          title: 'Admin Verification',
          desc: 'Our moderation team verifies your profile details to ensure authenticity and keep the community secure.',
        },
        {
          step: '04',
          title: 'Connect & Calculate Porutham',
          desc: 'Express interest, review 10-Porutham compatibility, and initiate one-to-one real-time conversation upon mutual acceptance.',
        },
      ].map((item) => (
        <div key={item.step} className="bg-white p-6 rounded-2xl border border-amber-100 shadow-xs space-y-2">
          <span className="text-2xl font-black text-red-800/80">{item.step}</span>
          <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

export const FAQPage: React.FC = () => {
  const faqs = [
    {
      q: 'Why are newly created profiles not visible immediately in search?',
      a: 'To protect our members from fake profiles and scams, all newly registered profiles initially have a PENDING status. Once verified by our administrators, they are published into search.',
    },
    {
      q: 'How does the South Indian 10-Porutham calculation work?',
      a: 'Our horoscope matching engine strictly follows traditional South Indian Vedic astrology principles, checking Dina, Gana, Mahendra, Stree Deerghe, Yoni, Rasi, Rasiyadhipathi, Vashya, Rajju, and Vedha. Results are informational for cultural matchmaking.',
    },
    {
      q: 'Can anyone message me directly?',
      a: 'No. Mutual communication is permitted only after an interest request has been sent and explicitly ACCEPTED by the recipient, ensuring safety and respect.',
    },
    {
      q: 'How do I save profiles to review with my family?',
      a: 'Click the Bookmark icon on any profile card to add them to your private Shortlist.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Frequently Asked Questions</h1>
        <p className="text-sm text-slate-500">Everything you need to know about matchmaking on Kalyanam.</p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-amber-100 shadow-xs space-y-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-red-800 shrink-0 mt-0.5" />
              {faq.q}
            </h3>
            <p className="text-xs text-slate-600 pl-6 leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
    <div className="text-center space-y-2">
      <h1 className="text-3xl font-extrabold text-slate-900">Contact Kalyanam Support</h1>
      <p className="text-sm text-slate-500">We are here to assist your family at every step.</p>
    </div>

    <div className="bg-white rounded-3xl p-8 border border-amber-100 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
      <div className="space-y-2 p-4">
        <Phone className="w-6 h-6 text-red-800 mx-auto" />
        <h4 className="text-xs font-bold text-slate-800 uppercase">Helpline</h4>
        <p className="text-xs text-slate-600">+91 (0452) 234-5678</p>
        <p className="text-[11px] text-slate-400">9:00 AM - 7:00 PM IST</p>
      </div>

      <div className="space-y-2 p-4">
        <Mail className="w-6 h-6 text-red-800 mx-auto" />
        <h4 className="text-xs font-bold text-slate-800 uppercase">Support Email</h4>
        <p className="text-xs text-slate-600">support@kalyanammatrimony.in</p>
        <p className="text-[11px] text-slate-400">24x7 Response</p>
      </div>

      <div className="space-y-2 p-4">
        <MapPin className="w-6 h-6 text-red-800 mx-auto" />
        <h4 className="text-xs font-bold text-slate-800 uppercase">Madurai Center</h4>
        <p className="text-xs text-slate-600">West Masi Street, Madurai</p>
        <p className="text-[11px] text-slate-400">Tamil Nadu, India</p>
      </div>
    </div>
  </div>
);
