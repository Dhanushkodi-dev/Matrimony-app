import React from 'react';
import { Sparkles, CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { PoruthamResult } from '../types';

export interface PoruthamResultCardProps {
  result: PoruthamResult;
}

export const PoruthamResultCard: React.FC<PoruthamResultCardProps> = ({ result }) => {
  return (
    <Card className="bg-white rounded-3xl border border-slate-200/80 shadow-lg overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-red-50 to-amber-50/50 p-6 border-b border-red-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#DAA520]" />
            <CardTitle className="font-extrabold text-xl text-slate-900">
              10 Porutham Compatibility Result
            </CardTitle>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Bride: {result.brideNakshatra} • Groom: {result.groomNakshatra}
          </p>
        </div>

        <div className="text-right">
          <div className="text-3xl font-black text-[#B22222]">
            {result.totalScore} / 10
          </div>
          <Badge
            variant={result.percentage >= 60 && result.isRajjuMatching ? 'royal' : 'destructive'}
            className="text-xs font-bold"
          >
            {result.verdict} ({result.percentage}%)
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        <Progress value={result.percentage} className="h-3 bg-slate-100" />

        {/* Rajju alert if critical */}
        {!result.isRajjuMatching && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs text-red-800 space-y-1">
              <span className="font-bold">Rajju Porutham is Not Matching</span>
              <p>{result.rajjuWarning || 'Rajju is considered essential for marital longevity in traditional South Indian Vedic astrology. Consulting a family astrologer is recommended.'}</p>
            </div>
          </div>
        )}

        {/* 10 Porutham Table */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Individual Porutham Breakdown
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {result.poruthams.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{item.name}</span>
                    <span className="text-[10px] text-slate-500 font-medium">({item.tamilName})</span>
                  </div>
                  <p className="text-[11px] text-slate-600">{item.description}</p>
                  <span className="text-[10px] text-slate-400 block">{item.significance}</span>
                </div>
                <div>
                  {item.status === 'Pass' && (
                    <Badge variant="success" className="text-[10px] gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Pass</span>
                    </Badge>
                  )}
                  {item.status === 'Moderate' && (
                    <Badge variant="royal" className="text-[10px] gap-1">
                      <Info className="w-3 h-3" />
                      <span>Moderate</span>
                    </Badge>
                  )}
                  {item.status === 'Fail' && (
                    <Badge variant="destructive" className="text-[10px] gap-1">
                      <XCircle className="w-3 h-3" />
                      <span>Fail</span>
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-slate-400 italic">
          Disclaimer: {result.disclaimer}
        </p>
      </CardContent>
    </Card>
  );
};

export default PoruthamResultCard;
