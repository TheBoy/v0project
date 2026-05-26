import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Wallet, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <h1 className="font-bold text-lg text-foreground">บันทึกรายรับรายจ่าย</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost">
                <Link href="/auth/login">เข้าสู่ระบบ</Link>
              </Button>
              <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
                <Link href="/auth/sign-up">สมัครสมาชิก</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4 text-balance">
            จัดการเงินของคุณ
            <br />
            <span className="text-emerald-600">ง่าย รวดเร็ว มีประสิทธิภาพ</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 text-pretty">
            บันทึกรายรับรายจ่ายส่วนตัว ติดตามการใช้จ่าย และวิเคราะห์พฤติกรรมทางการเงินของคุณด้วยรีพอร์ทที่เข้าใจง่าย
          </p>
          <Button asChild size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-lg px-8 py-6">
            <Link href="/auth/sign-up">เริ่มต้นใช้งานฟรี</Link>
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white border-0 shadow-lg">
            <CardHeader>
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-emerald-600" />
              </div>
              <CardTitle className="text-xl">บันทึกรายรับ</CardTitle>
              <CardDescription>
                บันทึกรายได้จากทุกแหล่งที่มา พร้อมจัดหมวดหมู่อัตโนมัติ
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white border-0 shadow-lg">
            <CardHeader>
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-4">
                <TrendingDown className="w-6 h-6 text-red-600" />
              </div>
              <CardTitle className="text-xl">ติดตามรายจ่าย</CardTitle>
              <CardDescription>
                ติดตามการใช้จ่ายทุกหมวดหมู่ รู้ว่าเงินไปไหน
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white border-0 shadow-lg">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle className="text-xl">รีพอร์ทอัจฉริยะ</CardTitle>
              <CardDescription>
                วิเคราะห์ข้อมูลทางการเงินด้วยกราฟและรีพอร์ทที่เข้าใจง่าย
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/50 border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-muted-foreground">
            สร้างด้วย Next.js และ Supabase
          </p>
        </div>
      </footer>
    </div>
  )
}
