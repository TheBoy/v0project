'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Transaction, TransactionFormData } from '@/lib/types'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { 
  Wallet, 
  LogOut, 
  PlusCircle,
  LayoutDashboard,
  List,
  BarChart3
} from 'lucide-react'
import TransactionForm from './transaction-form'
import TransactionList from './transaction-list'
import OverviewCards from './overview-cards'
import ReportsView from './reports-view'

interface DashboardClientProps {
  initialTransactions: Transaction[]
  userEmail: string
}

export default function DashboardClient({ initialTransactions, userEmail }: DashboardClientProps) {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [showForm, setShowForm] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [activeTab, setActiveTab] = useState('overview')
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  const handleAddTransaction = async (formData: TransactionFormData) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        type: formData.type,
        amount: formData.amount,
        category: formData.category,
        description: formData.description || null,
        date: formData.date,
      })
      .select()
      .single()

    if (!error && data) {
      setTransactions(prev => [data as Transaction, ...prev].sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      ))
      setShowForm(false)
    }
  }

  const handleUpdateTransaction = async (formData: TransactionFormData) => {
    if (!editingTransaction) return

    const { data, error } = await supabase
      .from('transactions')
      .update({
        type: formData.type,
        amount: formData.amount,
        category: formData.category,
        description: formData.description || null,
        date: formData.date,
      })
      .eq('id', editingTransaction.id)
      .select()
      .single()

    if (!error && data) {
      setTransactions(prev => 
        prev.map(t => t.id === editingTransaction.id ? data as Transaction : t)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      )
      setEditingTransaction(null)
      setShowForm(false)
    }
  }

  const handleDeleteTransaction = async (id: string) => {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)

    if (!error) {
      setTransactions(prev => prev.filter(t => t.id !== id))
    }
  }

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingTransaction(null)
  }

  const stats = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0)
    
    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0)
    
    const balance = totalIncome - totalExpense

    return { totalIncome, totalExpense, balance }
  }, [transactions])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-foreground">บันทึกรายรับรายจ่าย</h1>
                <p className="text-xs text-muted-foreground">{userEmail}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowForm(true)}
                className="bg-emerald-600 hover:bg-emerald-700 gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden sm:inline">เพิ่มรายการ</span>
              </Button>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white/80 backdrop-blur-sm border border-slate-200 p-1">
            <TabsTrigger value="overview" className="gap-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">ภาพรวม</span>
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">รายการทั้งหมด</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">รีพอร์ท</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <OverviewCards stats={stats} />
            <TransactionList 
              transactions={transactions.slice(0, 5)} 
              onEdit={handleEdit}
              onDelete={handleDeleteTransaction}
              title="รายการล่าสุด"
              showViewAll
              onViewAll={() => setActiveTab('transactions')}
            />
          </TabsContent>

          <TabsContent value="transactions">
            <TransactionList 
              transactions={transactions} 
              onEdit={handleEdit}
              onDelete={handleDeleteTransaction}
              title="รายการทั้งหมด"
            />
          </TabsContent>

          <TabsContent value="reports">
            <ReportsView transactions={transactions} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Transaction Form Modal */}
      {showForm && (
        <TransactionForm
          onClose={handleCloseForm}
          onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
          editingTransaction={editingTransaction}
        />
      )}
    </div>
  )
}
