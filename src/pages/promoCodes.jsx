import PromoManager from "../components/promo-manager"
import { RefreshCcw } from 'lucide-react'

export const metadata = {
  title: "Promocode Manager",
}

export default function PromoPage() {
  return (
    <main className="container max-w-5xl px-4 py-8 mx-auto space-y-6">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">{"Promocode Manager"}</h1>
          <p className="text-muted-foreground">
            {"Create, view, edit, and delete promocodes associated with stores."}
          </p>
        </div>
    <button
  type="button"
  onClick={() => window.location.reload()}
  className="flex items-center px-3 py-1 transition border border-gray-300 rounded hover:bg-gray-100"
>
  <RefreshCcw className="w-4 h-4 mr-2" />
  Refresh
</button>

      </header>

      <PromoManager />
    </main>
  )
}
