import { Activity, Clock3, UserRound, Sparkles } from 'lucide-react'
const icon = { History: Clock3, Insights: Activity, Profile: UserRound }
export function SimplePage({ page }: { page: keyof typeof icon }) {
  const Icon = icon[page]
  return <section className="simple-page"><div className="eyebrow"><span className="eyebrow-dot"/> YOUR FOOD, DECODED</div><div className="simple-card"><span className="state-icon"><Icon size={22}/></span><span className="eyebrow muted-eyebrow">COMING UP NEXT</span><h1>{page}</h1><p>This space is getting ready. Scan a product to start building your FoodScan shelf.</p><Sparkles size={17} className="simple-spark"/></div></section>
}
