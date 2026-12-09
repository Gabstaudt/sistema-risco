'use client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RiskLevelBadge } from '@/components/shared/badges'
import { cn } from '@/lib/utils'
import type { CardiologyAssessment, Patient, ScoreRiskLevel } from '@/lib/types'

export const CARDIOLOGY_SCORE_LABELS = { rcri: 'RCRI', vsgcri: 'VSG-CRI', emapo: 'EMAPO', acp: 'ACP / Detsky' } as const
export type CardiologyScores = NonNullable<CardiologyAssessment['riskScores']>

const SCORE_LEVELS: { value: ScoreRiskLevel; label: string; activeClass: string }[] = [
  { value: 'baixo', label: 'Baixo', activeClass: 'clinical-success' },
  { value: 'moderado', label: 'Moderado', activeClass: 'clinical-warning' },
  { value: 'alto', label: 'Alto', activeClass: 'clinical-danger' },
]

/** Registros antigos do ACP guardavam o nível apenas no texto da interpretação. */
function legacyLevel(interpretation?: string): ScoreRiskLevel | undefined {
  if (interpretation === 'Baixo risco') return 'baixo'
  if (interpretation === 'Intermediário') return 'moderado'
  if (interpretation === 'Alto risco') return 'alto'
  return undefined
}

export function getCardiologyScores(patient?: Patient): CardiologyScores {
  const legacy = patient?.clinicalEvaluation
  return { ...(legacy?.rcriScore ? { rcri: { result: String(legacy.rcriScore.score), interpretation: legacy.rcriScore.riskPercentage } } : {}), ...(legacy?.vsgcriScore ? { vsgcri: { result: String(legacy.vsgcriScore.score), interpretation: legacy.vsgcriScore.riskClass } } : {}), ...patient?.cardiologyAssessment?.riskScores }
}

export function CardiologyRiskScores({ value, onChange }: { value: CardiologyScores; onChange?: (value: CardiologyScores) => void }) {
  return <Card>
    <CardHeader><CardTitle>Scores de risco — Cardiologia</CardTitle></CardHeader>
    <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Object.entries(CARDIOLOGY_SCORE_LABELS).map(([key, label]) => {
        const score = key as keyof CardiologyScores
        const current = value[score] || { result: '', interpretation: '' }
        const level = current.level || legacyLevel(current.interpretation)
        const update = (patch: Partial<typeof current>) => onChange?.({ ...value, [score]: { ...current, ...patch } })
        return <div key={key} className="space-y-3 rounded-lg border p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold">{label}</p>
            {!onChange && level && <RiskLevelBadge level={level} />}
          </div>
          {onChange ? <>
            <div className="space-y-2"><Label htmlFor={`cardio-${key}-result`}>Resultado / pontuação</Label><Input id={`cardio-${key}-result`} className="h-12" value={current.result} onChange={(event) => update({ result: event.target.value })} placeholder="Não informado" /></div>
            <div className="space-y-2">
              <Label id={`cardio-${key}-level`}>Classificação do risco</Label>
              <div role="radiogroup" aria-labelledby={`cardio-${key}-level`} className="grid grid-cols-3 gap-1.5">
                {SCORE_LEVELS.map((option) => {
                  const selected = level === option.value
                  return <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => update({ level: selected ? undefined : option.value, ...(legacyLevel(current.interpretation) ? { interpretation: '' } : {}) })}
                    className={cn(
                      'h-11 rounded-md border px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      selected ? option.activeClass : 'bg-background text-muted-foreground hover:bg-muted',
                    )}
                  >{option.label}</button>
                })}
              </div>
            </div>
            <div className="space-y-2"><Label htmlFor={`cardio-${key}-interpretation`}>Interpretação</Label><Input id={`cardio-${key}-interpretation`} className="h-12" value={legacyLevel(current.interpretation) ? '' : current.interpretation} onChange={(event) => update({ interpretation: event.target.value })} placeholder="Classe / % de risco segundo o protocolo" /></div>
          </> : <><p className="text-lg font-semibold">{current.result || 'Não registrado'}</p>{current.interpretation && !legacyLevel(current.interpretation) && <p className="break-words text-sm text-muted-foreground">{current.interpretation}</p>}</>}
        </div>
      })}
    </CardContent>
  </Card>
}
