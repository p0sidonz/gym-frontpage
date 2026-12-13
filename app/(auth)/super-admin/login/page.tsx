import { LoginForm } from '@/components/auth/login-form'

export const metadata = {
  title: 'Super Admin Log in — Fetch Fitness',
}

export default function SuperAdminLoginPage() {
  return <LoginForm mode="super_admin" />
}
