import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertCircle, Wallet } from 'lucide-react'

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 p-4">
      <Card className="w-full max-w-md shadow-xl border-0 text-center">
        <CardHeader className="space-y-2">
          <div className="mx-auto w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center mb-2">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">เกิดข้อผิดพลาด</CardTitle>
          <CardDescription className="text-base">
            ไม่สามารถยืนยันตัวตนได้ กรุณาลองใหม่อีกครั้ง
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            หากปัญหายังคงอยู่ กรุณาติดต่อผู้ดูแลระบบ
          </p>
        </CardContent>
        <CardFooter className="flex gap-2">
          <Button asChild variant="outline" className="flex-1">
            <Link href="/auth/sign-up">สมัครใหม่</Link>
          </Button>
          <Button asChild className="flex-1 bg-emerald-600 hover:bg-emerald-700">
            <Link href="/auth/login">เข้าสู่ระบบ</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
