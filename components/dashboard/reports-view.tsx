'use client'

import { useMemo, useState } from 'react'
import { format, startOfMonth, endOfMonth, subMonths, isWithinInterval, parseISO } from 'date-fns'
import { th } from 'date-fns/locale'
import type { Transaction } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts'
import { TrendingUp, TrendingDown, Calendar, PieChartIcon, BarChart3, LineChartIcon } from 'lucide-react'

interface ReportsViewProps {
  transactions: Transaction[]
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function ReportsView({ transactions }: ReportsViewProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('3')
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar')

  const periodMonths = parseInt(selectedPeriod)

  const filteredTransactions = useMemo(() => {
    const now = new Date()
    const startDate = startOfMonth(subMonths(now, periodMonths - 1))
    const endDate = endOfMonth(now)

    return transactions.filter(t => {
      const transactionDate = parseISO(t.date)
      return isWithinInterval(transactionDate, { start: startDate, end: endDate })
    })
  }, [transactions, periodMonths])

  const monthlyData = useMemo(() => {
    const now = new Date()
    const months: { name: string; income: number; expense: number; month: Date }[] = []

    for (let i = periodMonths - 1; i >= 0; i--) {
      const month = subMonths(now, i)
      const monthStart = startOfMonth(month)
      const monthEnd = endOfMonth(month)

      const monthTransactions = transactions.filter(t => {
        const transactionDate = parseISO(t.date)
        return isWithinInterval(transactionDate, { start: monthStart, end: monthEnd })
      })

      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0)

      const expense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0)

      months.push({
        name: format(month, 'MMM', { locale: th }),
        income,
        expense,
        month,
      })
    }

    return months
  }, [transactions, periodMonths])

  const categoryData = useMemo(() => {
    const expenseByCategory: Record<string, number> = {}
    const incomeByCategory: Record<string, number> = {}

    filteredTransactions.forEach(t => {
      if (t.type === 'expense') {
        expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + Number(t.amount)
      } else {
        incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + Number(t.amount)
      }
    })

    const expenseData = Object.entries(expenseByCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    const incomeData = Object.entries(incomeByCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    return { expenseData, incomeData }
  }, [filteredTransactions])

  const periodStats = useMemo(() => {
    const totalIncome = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0)

    const totalExpense = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0)

    const balance = totalIncome - totalExpense
    const transactionCount = filteredTransactions.length

    return { totalIncome, totalExpense, balance, transactionCount }
  }, [filteredTransactions])

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-lg">
          <p className="font-medium text-foreground mb-1">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name === 'income' ? 'รายรับ' : 'รายจ่าย'}: {formatCurrency(entry.value)} บาท
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const PieTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { percent: number } }> }) => {
    if (active && payload && payload.length) {
      const data = payload[0]
      return (
        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-lg">
          <p className="font-medium text-foreground">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            {formatCurrency(data.value)} บาท ({(data.payload.percent * 100).toFixed(1)}%)
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-muted-foreground" />
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[180px] bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 เดือน</SelectItem>
              <SelectItem value="3">3 เดือน</SelectItem>
              <SelectItem value="6">6 เดือน</SelectItem>
              <SelectItem value="12">12 เดือน</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={chartType === 'bar' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setChartType('bar')}
            className={chartType === 'bar' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
          >
            <BarChart3 className="w-4 h-4 mr-1" />
            แท่ง
          </Button>
          <Button
            variant={chartType === 'line' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setChartType('line')}
            className={chartType === 'line' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
          >
            <LineChartIcon className="w-4 h-4 mr-1" />
            เส้น
          </Button>
        </div>
      </div>

      {/* Period Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-white border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              รายรับ
            </div>
            <p className="text-xl font-bold text-emerald-600">{formatCurrency(periodStats.totalIncome)}</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <TrendingDown className="w-4 h-4 text-red-600" />
              รายจ่าย
            </div>
            <p className="text-xl font-bold text-red-600">{formatCurrency(periodStats.totalExpense)}</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              ยอดคงเหลือ
            </div>
            <p className={`text-xl font-bold ${periodStats.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatCurrency(periodStats.balance)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              จำนวนรายการ
            </div>
            <p className="text-xl font-bold text-foreground">{periodStats.transactionCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Chart */}
      <Card className="bg-white border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
            รายรับ-รายจ่ายรายเดือน
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    formatter={(value) => value === 'income' ? 'รายรับ' : 'รายจ่าย'}
                  />
                  <Bar dataKey="income" name="income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <LineChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    formatter={(value) => value === 'income' ? 'รายรับ' : 'รายจ่าย'}
                  />
                  <Line type="monotone" dataKey="income" name="income" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
                  <Line type="monotone" dataKey="expense" name="expense" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Category Pie Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense by Category */}
        <Card className="bg-white border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-red-600" />
              รายจ่ายตามหมวดหมู่
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.expenseData.length > 0 ? (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData.expenseData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {categoryData.expenseData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                    <Legend 
                      layout="vertical" 
                      align="right" 
                      verticalAlign="middle"
                      formatter={(value) => <span className="text-sm text-foreground">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                ไม่มีข้อมูลรายจ่าย
              </div>
            )}
          </CardContent>
        </Card>

        {/* Income by Category */}
        <Card className="bg-white border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-emerald-600" />
              รายรับตามหมวดหมู่
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.incomeData.length > 0 ? (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData.incomeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {categoryData.incomeData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                    <Legend 
                      layout="vertical" 
                      align="right" 
                      verticalAlign="middle"
                      formatter={(value) => <span className="text-sm text-foreground">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                ไม่มีข้อมูลรายรับ
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Expenses Table */}
      {categoryData.expenseData.length > 0 && (
        <Card className="bg-white border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-bold">หมวดหมู่ที่จ่ายมากที่สุด</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {categoryData.expenseData.slice(0, 5).map((category, index) => {
                const totalExpense = categoryData.expenseData.reduce((sum, c) => sum + c.value, 0)
                const percentage = totalExpense > 0 ? (category.value / totalExpense) * 100 : 0
                return (
                  <div key={category.name} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="font-medium text-foreground">{category.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-300"
                          style={{ 
                            width: `${percentage}%`,
                            backgroundColor: COLORS[index % COLORS.length]
                          }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground w-12 text-right">
                        {percentage.toFixed(0)}%
                      </span>
                      <span className="font-bold text-red-600 w-28 text-right">
                        {formatCurrency(category.value)} บาท
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
