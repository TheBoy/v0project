import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mail, Wallet } from 'lucide-react'

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 p-4">
      <Card className="w-full max-w-md shadow-xl border-0 text-center">
        <CardHeader className="space-y-2">
          <div className="mx-auto w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center mb-2">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
            <Mail className="w-8 h-8 text-emerald-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">ตรวจสอบอีเมลของคุณ</CardTitle>
          <CardDescription className="text-base">
            เราได้ส่งลิงก์ยืนยันไปยังอีเมลของคุณแล้ว กรุณาคลิกลิงก์ในอีเมลเพื่อยืนยันบัญชี
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            หากไม่พบอีเมล กรุณาตรวจสอบโฟลเดอร์สแปมของคุณ
          </p>
        </CardContent>
        <CardFooter>
          <Button asChild className="w-full bg-emerald-600 hover:bg-emerald-700">
            <Link href="/auth/login">กลับไปหน้าเข้าสู่ระบบ</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
