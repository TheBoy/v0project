'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import type { Transaction, TransactionFormData, TransactionType } from '@/lib/types'
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X, TrendingUp, TrendingDown, Loader2 } from 'lucide-react'

interface TransactionFormProps {
  onClose: () => void
  onSubmit: (data: TransactionFormData) => Promise<void>
  editingTransaction?: Transaction | null
}

export default function TransactionForm({ onClose, onSubmit, editingTransaction }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(editingTransaction?.type || 'expense')
  const [amount, setAmount] = useState(editingTransaction?.amount.toString() || '')
  const [category, setCategory] = useState(editingTransaction?.category || '')
  const [description, setDescription] = useState(editingTransaction?.description || '')
  const [date, setDate] = useState(
    editingTransaction?.date || format(new Date(), 'yyyy-MM-dd')
  )
  const [loading, setLoading] = useState(false)

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  useEffect(() => {
    if (!editingTransaction) {
      setCategory('')
    }
  }, [type, editingTransaction])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    await onSubmit({
      type,
      amount: parseFloat(amount),
      category,
      description: description || undefined,
      date,
    })

    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md bg-white border-0 shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-bold">
            {editingTransaction ? 'แก้ไขรายการ' : 'เพิ่มรายการใหม่'}
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={type === 'income' ? 'default' : 'outline'}
                className={type === 'income' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                onClick={() => setType('income')}
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                รายรับ
              </Button>
              <Button
                type="button"
                variant={type === 'expense' ? 'default' : 'outline'}
                className={type === 'expense' ? 'bg-red-600 hover:bg-red-700' : ''}
                onClick={() => setType('expense')}
              >
                <TrendingDown className="w-4 h-4 mr-2" />
                รายจ่าย
              </Button>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">จำนวนเงิน (บาท)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="text-lg"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">หมวดหมู่</Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger>
                  <SelectValue placeholder="เลือกหมวดหมู่" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="date">วันที่</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">รายละเอียด (ไม่บังคับ)</Label>
              <Textarea
                id="description"
                placeholder="รายละเอียดเพิ่มเติม..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                ยกเลิก
              </Button>
              <Button
                type="submit"
                disabled={loading || !category}
                className={`flex-1 ${type === 'income' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    กำลังบันทึก...
                  </>
                ) : editingTransaction ? (
                  'บันทึกการแก้ไข'
                ) : (
                  'เพิ่มรายการ'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
